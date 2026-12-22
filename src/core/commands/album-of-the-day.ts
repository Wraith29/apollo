import type { IFileSystem } from "@/files/filesystem.ts";
import type { ApolloSettings } from "../settings.ts";
import { joinAndNormalizePath } from "@/utils/path.ts";
import { unified } from "unified";
import remarkParse from "remark-parse";
import { formatDate } from "date-fns";
import { DATE_FORMAT_YMD } from "@/consts.ts";
import type { ReleaseGroup } from "@/types/musicbrainz.ts";
import ArtistDetailsFile from "@/files/markdown/artist-details.ts";

type AlbumOfTheDay = {
	date: string;
	artistId: string;
	artistName: string;
	albumId: string;
	albumTitle: string;
};

export async function albumOfTheDay(
	cfg: ApolloSettings,
	fs: IFileSystem,
): Promise<void> {
	const aotdPath = joinAndNormalizePath(cfg.dataRoot, "Album of the Day.md");
	await fs.ensureFileExists(aotdPath);

	// Load existing AOTD entries
	const contents = await fs.readFile(aotdPath);
	const processor = unified().use(remarkParse);
	const ast = processor.parse(contents);

	const entries = ast.children
		.filter((child) => child.type === "code")
		.map((blk) => JSON.parse(blk.value) as AlbumOfTheDay);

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
	let releaseGroup: ReleaseGroup | undefined ;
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
			artistName = artist.slice(0, artist.length - 3);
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
		};

		await fs.appendFile(aotdPath, `\`\`\`\n${JSON.stringify(newAotd)}\n\`\`\`\n`);
	}
}
