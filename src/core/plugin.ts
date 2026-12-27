import {
	type App,
	Plugin,
	type PluginManifest,
	Notice,
	type WorkspaceLeaf,
	type TFile,
	type TAbstractFile,
} from "obsidian";
import { HttpClient, type IHttpClient } from "@/clients/http";
import {
	type IMusicbrainzClient,
	MusicbrainzClient,
} from "@/clients/musicbrainz";
import { addArtist } from "@/core/commands/add-artist";
import { FileSystem, type IFileSystem } from "@/files/filesystem";
import {
	type ApolloSettings,
	ApolloSettingsTab,
	DEFAULT_SETTINGS,
} from "./settings";
import { updateArtists } from "./commands/update-artists";
import { addGig } from "./commands/add-gig";
import { albumOfTheDay } from "./commands/album-of-the-day";
import {
	ALBUM_OF_THE_DAY_VIEW_TYPE,
	AlbumOfTheDayView,
} from "./components/album-of-the-day-view";

export default class ApolloPlugin extends Plugin {
	public settings: ApolloSettings;
	private readonly _fileSystem: IFileSystem;
	private readonly _httpClient: IHttpClient;
	private _musicbrainzClient: IMusicbrainzClient | null = null;

	constructor(app: App, manifest: PluginManifest) {
		super(app, manifest);

		this.settings = DEFAULT_SETTINGS;
		this._fileSystem = new FileSystem(
			this.app.vault,
			this.app.fileManager,
			this.app.workspace,
		);

		this._httpClient = new HttpClient();
	}

	public async saveSettings() {
		await this.saveData(this.settings);
	}

	public async onload(): Promise<void> {
		await this.loadSettings();
		this._musicbrainzClient = new MusicbrainzClient(
			this._httpClient,
			this.settings,
		);
		if (this._musicbrainzClient === null) {
			new Notice("Something went wrong loading the plugin.");
			throw new Error("Failed to load plugin");
		}

		this.initViews();
		this.initCommands();

		this.addSettingTab(
			new ApolloSettingsTab(this.app, this, this._fileSystem),
		);
	}

	private async loadSettings(): Promise<void> {
		const loaded = (await this.loadData()) as Partial<ApolloSettings>;
		this.settings = { ...DEFAULT_SETTINGS, ...loaded };
	}

	private initViews(): void {
		this.registerView(
			ALBUM_OF_THE_DAY_VIEW_TYPE,
			(leaf) =>
				new AlbumOfTheDayView(leaf, this.settings, this._fileSystem),
		);
		const activateAotd = async (file: TFile | null | TAbstractFile) => {
			if (file?.name !== "Album of the Day.md") {
				return;
			}

			await this.activateAlbumOfTheDayView();
		};

		this.addRibbonIcon(
			"music",
			"Album of the day",
			this.activateAlbumOfTheDayView,
		);

		this.registerEvent(this.app.workspace.on("file-open", activateAotd));
		this.registerEvent(this.app.vault.on("modify", activateAotd));
	}

	private async activateAlbumOfTheDayView(): Promise<void> {
		const { workspace } = this.app;
		let leaf: WorkspaceLeaf | null = null;
		const leaves = workspace.getLeavesOfType(ALBUM_OF_THE_DAY_VIEW_TYPE);

		if (leaves.length > 0 && leaves[0]) {
			leaf = leaves[0];
		} else {
			leaf = workspace.getLeaf();
			await leaf.setViewState({
				type: ALBUM_OF_THE_DAY_VIEW_TYPE,
				active: true,
			});
		}

		workspace.revealLeaf(leaf);
	}

	private initCommands(): void {
		this.addCommand({
			id: "add-artist",
			name: "Add artist",
			callback: async () => {
				await addArtist(
					this.app,
					this.settings,
					this._fileSystem,
					this.musicbrainzClient,
				);
			},
		});

		this.addCommand({
			id: "update-artists",
			name: "Update artists",
			callback: async () => {
				await updateArtists(
					this.settings,
					this._fileSystem,
					this.musicbrainzClient,
				);
			},
		});

		this.addCommand({
			id: "add-gig",
			name: "Add gig",
			callback: async () => {
				await addGig(this.app, this.settings, this._fileSystem);
			},
		});

		this.addCommand({
			id: "album-of-the-day",
			name: "Album of the day",
			callback: async () => {
				await albumOfTheDay(this.settings, this._fileSystem);
			},
		});
	}

	private get musicbrainzClient(): IMusicbrainzClient {
		if (this._musicbrainzClient) {
			return this._musicbrainzClient;
		}

		throw new Error("Musicbrainz client was null");
	}
}
