import { AlbumOfTheDay } from "@/types/album";
import { Platform } from "obsidian";
import { JSX } from "react/jsx-runtime";

type AlbumOfTheDayPageProps = {
	entries: AlbumOfTheDay[];
};

export function AlbumOfTheDayPage({
	entries,
}: AlbumOfTheDayPageProps): JSX.Element {
	const imgClass = Platform.isDesktop ? "desktop-image" : "mobile-image";

	return (
		<>
			<h3>Album of the Day</h3>
			{entries.map((entry) => (
				<div key={entry.date}>
					<h4>{entry.date}</h4>
					<img
						className={`cover-art ${imgClass}`}
						src={`https://coverartarchive.org/release-group/${entry.albumId}/front-250`}
					></img>
					<span className="data-span">
						<p className="pre-text">Artist:</p>
						<a
							href={`https://musicbrainz.org/artist/${entry.artistId}`}
						>
							{entry.artistName}
						</a>
					</span>
					<span className="data-span">
						<p className="pre-text">Album:</p>
						<a
							href={`https://musicbrainz.org/release-group/${entry.albumId}`}
						>
							{entry.albumTitle}
						</a>
					</span>
				</div>
			))}
		</>
	);
}
