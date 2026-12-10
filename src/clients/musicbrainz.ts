import type { ArtistDetails, ReleaseGroup, ReleaseGroupBrowseRequest } from "@/types/musicbrainz";
import type { IHttpClient } from "./http";
import type { RequestUrlParam } from "obsidian";
import { ApolloSettings } from "@/core/settings";

const USER_AGENT = "ObsidianMusicManager/1.0.0 (i.acnaylor@gmail.com)";

const MUSICBRAINZ_DEFAULT_API = "https://musicbrainz.org";

export interface IMusicbrainzClient {
	getArtistDetails(mbid: string): Promise<ArtistDetails>;
}

export class MusicbrainzClient implements IMusicbrainzClient {
	private readonly _baseUrl: string;
	private readonly _minDelayMs: number = 2000;

	// Maximum according to MusicBrainz
	private readonly _pageSize: number = 100;
	private readonly _client: IHttpClient;

	constructor(client: IHttpClient, settings: ApolloSettings) {
		this._client = client;
		this._client.setMinimumDelay(this._minDelayMs);

		const base = settings.musicbrainzUrlOverride.length > 0
			? settings.musicbrainzUrlOverride
			: MUSICBRAINZ_DEFAULT_API;
		this._baseUrl = `${base}/ws/2`;
	}

	public getMinDelay(): number {
		return this._minDelayMs;
	}

	public getBaseUrl(): string {
		return this._baseUrl;
	}

	public async getArtistDetails(mbid: string): Promise<ArtistDetails> {
		const details = await this.getArtistRelations(mbid);
		const releaseGroups = await this.getAllReleaseGroups(mbid);

		return {
			...details,
			"release-groups": releaseGroups,
		};
	}

	private async getArtistRelations(mbid: string): Promise<ArtistDetails> {
		const includes = ["url-rels"].join("+");
		const url = `${this._baseUrl}/artist/${mbid}?inc=${includes}`;

		const request = this.buildRequest(url);

		const result = await this._client.httpGet<ArtistDetails>(request);

		return result;
	}

	private async getAllReleaseGroups(mbid: string): Promise<ReleaseGroup[]> {
		const releaseGroups: ReleaseGroup[] = [];

		let total: number = 0;
		let offset: number = 0;
		let result: ReleaseGroupBrowseRequest;

		do {
			const url = `${this._baseUrl}/release-group?artist=${mbid}&offset=${offset}&limit=${this._pageSize}`
			const request = this.buildRequest(url);

			result = await this._client.httpGet<ReleaseGroupBrowseRequest>(request);

			releaseGroups.push(...result["release-groups"]);
			offset = releaseGroups.length;
			total = result["release-group-count"];
		} while (releaseGroups.length < total);

		return releaseGroups;
	}


	private buildRequest(url: string): RequestUrlParam {
		return {
			url: url,
			headers: {
				"User-Agent": USER_AGENT,
				"Accept": "application/json"
			}
		};
	}
}
