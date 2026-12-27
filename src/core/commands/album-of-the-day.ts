import type { IFileSystem } from "@/files/filesystem";
import type { ApolloSettings } from "../settings";
import { joinAndNormalizePath } from "@/utils/path";
import { formatDate } from "date-fns";
import { DATE_FORMAT_YMD } from "@/consts";
import type { ReleaseGroup } from "@/types/musicbrainz";
import ArtistDetailsFile from "@/files/markdown/artist-details";
import type { AlbumOfTheDay } from "@/types/album";
import { readAlbumsOfTheDay } from "@/utils/album";

export async function albumOfTheDay(
	cfg: ApolloSettings,
	fs: IFileSystem,
): Promise<void> {
	const aotdPath = joinAndNormalizePath(cfg.dataRoot, "Album of the Day.md");
	await fs.ensureFileExists(aotdPath);

	// Load existing AOTD entries
	const entries = await readAlbumsOfTheDay(fs, aotdPath);

	// If we have already generated todays AOTD
	const today = formatDate(new Date(), DATE_FORMAT_YMD);
	if (entries.filter((ent) => ent.date === today).length > 0) {
		return;
	}

	// Get a list of artists
	const artists = fs.getFilesInFolder(
		joinAndNormalizePath(cfg.dataRoot, "Artists"),
	);
	artists.shuffle();

	let artistIndex = 0;
	let artistId = "",
		artistName = "";
	let releaseGroup: ReleaseGroup | undefined;
	do {
		const artist = artists[artistIndex];
		if (!artist) {
			continue;
		}

		const alreadyRecommended = entries
			.filter((aotd) => artist.startsWith(aotd.artistName))
			.map((aotd) => aotd.albumId);
		const details = await ArtistDetailsFile.fromFile(artist, fs);
		const albums = details.getReleaseGroupsOfType("Album");
		albums.shuffle();

		for (let albumIndex = 0; albumIndex < albums.length; albumIndex++) {
			const album = albums[albumIndex];
			if (!album || alreadyRecommended.includes(album.id)) {
				continue;
			}

			releaseGroup = album;
			artistId = details.artistId;
			artistName = artist.slice(
				artist.lastIndexOf("/") + 1,
				artist.length - 3,
			);
		}

		artistIndex++;
	} while (releaseGroup === undefined && artistIndex < artists.length);

	if (releaseGroup) {
		const newAotd = <AlbumOfTheDay>{
			date: today,
			artistId,
			artistName,
			albumId: releaseGroup.id,
			albumTitle: releaseGroup.title,
			rating: 0,
			topTrack: null,
		};

		await fs.appendFile(
			aotdPath,
			`\`\`\`\n${JSON.stringify(newAotd)}\n\`\`\`\n`,
		);
	}
}
