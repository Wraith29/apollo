import { AlbumOfTheDay } from "@/types/album";
import { formatDate } from "date-fns";
import { JSX } from "react/jsx-runtime";
import { AlbumOfTheDayEntry } from "./album-of-the-day-entry";

type AlbumOfTheDayGroupProps = {
	month: string;
	entries: AlbumOfTheDay[];
};

const DISPLAY_FMT = "MMMM yyyy";

export function AlbumOfTheDayGroup({
	month,
	entries,
}: AlbumOfTheDayGroupProps): JSX.Element {
	const parsed = formatDate(new Date(month), DISPLAY_FMT);

	return (
		<>
			<h4>{parsed}</h4>
			{entries.map((entry) => (
				<AlbumOfTheDayEntry album={entry} />
			))}
		</>
	);
}
