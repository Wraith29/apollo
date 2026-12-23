import { ItemView, WorkspaceLeaf } from "obsidian";
import { StrictMode } from "react";
import { createRoot, Root } from "react-dom/client";
import { AlbumOfTheDayPage } from "../../views/album-of-the-day-page";
import { AlbumOfTheDay } from "@/types/album";
import { readAlbumsOfTheDay } from "@/utils/album";
import { IFileSystem } from "@/files/filesystem";
import { joinAndNormalizePath } from "@/utils/path";
import { ApolloSettings } from "../settings";

export const ALBUM_OF_THE_DAY_VIEW_TYPE = "aotd-view";

export class AlbumOfTheDayView extends ItemView {
	private _rootEl: Root | null = null;

	constructor(
		leaf: WorkspaceLeaf,
		private readonly _settings: ApolloSettings,
		private readonly _fileSystem: IFileSystem,
	) {
		super(leaf);

		this.icon = "disc";
	}

	public getViewType(): string {
		return ALBUM_OF_THE_DAY_VIEW_TYPE;
	}

	public getDisplayText(): string {
		return "Album of the day";
	}

	protected async onOpen(): Promise<void> {
		const aotdPath = joinAndNormalizePath(this._settings.dataRoot, "Album of the Day.md");
		const entries = await readAlbumsOfTheDay(this._fileSystem, aotdPath);

		this._rootEl = createRoot(this.contentEl);
		this._rootEl.render(
			<StrictMode>
				<AlbumOfTheDayPage entries={entries} />
			</StrictMode>,
		);
	}

	protected async onClose(): Promise<void> {
		this._rootEl?.unmount();
	}
}
