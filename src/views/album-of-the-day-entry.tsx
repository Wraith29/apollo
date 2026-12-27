import { AlbumOfTheDay } from "@/types/album";
import { Platform } from "obsidian";
import { JSX } from "react/jsx-runtime";
import Star from "lucide-react/icons/star";
import StarHalf from "lucide-react/icons/star-half";

type AlbumOfTheDayEntryProps = {
	album: AlbumOfTheDay;
};

export function AlbumOfTheDayEntry({
	album,
}: AlbumOfTheDayEntryProps): JSX.Element {
	const imgClass = Platform.isDesktop ? "desktop-image" : "mobile-image";

	return (
		<div className="aotd-entry">
			<h4>{album.date}</h4>
			<div className="aotd-columns">
				<img
					className={`cover-art ${imgClass}`}
					src={`https://coverartarchive.org/release-group/${album.albumId}/front-250`}
				></img>

				<div className="aotd-right-col">
					<span className="data-span">
						<p className="pre-text">Artist:</p>
						<a
							href={`https://musicbrainz.org/artist/${album.artistId}`}
						>
							{album.artistName}
						</a>
					</span>

					<span className="data-span">
						<p className="pre-text">Album:</p>
						<a
							href={`https://musicbrainz.org/release-group/${album.albumId}`}
						>
							{album.albumTitle}
						</a>
					</span>

					<span className="data-span">
						<p className="pre-text">Rating:</p>
						<p>{album.rating} / 10</p>
					</span>
				</div>
			</div>
		</div>
	);
}
