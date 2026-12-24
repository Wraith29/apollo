import { AlbumOfTheDay } from "@/types/album";
import { AlbumOfTheDayEntry } from "./album-of-the-day-entry";
import { JSX } from "react/jsx-runtime";

type AlbumOfTheDayPageProps = {
	entries: AlbumOfTheDay[];
};

export function AlbumOfTheDayPage({
	entries,
}: AlbumOfTheDayPageProps): JSX.Element {
	return (
		<>
			<h3>Album of the Day</h3>
			{entries.map((entry) => (
				<AlbumOfTheDayEntry key={entry.date} album={entry} />
			))}
		</>
	);
}
