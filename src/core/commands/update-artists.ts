import type { IFileSystem } from "@/files/filesystem.ts";
import type { ApolloSettings } from "@/core/settings.ts";
import type { IMusicbrainzClient } from "@/clients/musicbrainz.ts";
import ArtistDetailsFile from "@/files/markdown/artist-details.ts";
import { joinAndNormalizePath } from "@/utils/path.ts";

export async function updateArtists(
	cfg: ApolloSettings,
	fs: IFileSystem,
	mbClient: IMusicbrainzClient,
): Promise<void> {
	const artistFiles = fs.getFilesInFolder(
		joinAndNormalizePath(cfg.dataRoot, "Artists"),
	);

	for (const file of artistFiles) {
		try {
			await updateArtist(file, fs, mbClient);
		} catch (error) {
			console.error({
				message: "There was an error updating artist at path",
				path: file,
				error,
			});
		}
	}
}

async function updateArtist(
	path: string,
	fs: IFileSystem,
	mbClient: IMusicbrainzClient,
): Promise<void> {
	const props = await fs.parseProperties<{ "musicbrainz-id": string | null }>(
		path,
	);

	if (!props) {
		return;
	}

	const mbid = props["musicbrainz-id"];
	if (!mbid) {
		return;
	}

	const artistDetails = await mbClient.getArtistDetails(mbid);

	const detailsFile = await ArtistDetailsFile.fromDetails(
		path,
		fs,
		artistDetails,
	);

	await detailsFile.save();
}
