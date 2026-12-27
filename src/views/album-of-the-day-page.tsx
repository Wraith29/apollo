import { AlbumOfTheDay } from "@/types/album";
import { AlbumOfTheDayGroup } from "./album-of-the-day-group";
import { JSX } from "react/jsx-runtime";
import { compareAsc } from "date-fns";

type AlbumOfTheDayPageProps = {
	entries: AlbumOfTheDay[];
};

export function AlbumOfTheDayPage({
	entries,
}: AlbumOfTheDayPageProps): JSX.Element {
	const items = entries.sort((left, right) =>
		compareAsc(left.date, right.date),
	);

	const months = new Set(
		items.map((item) => {
			const parsed = new Date(item.date);

			return `${parsed.getFullYear()}-${parsed.getMonth() + 1}`;
		}),
	);

	const byMonth = [...months].map((month) => {
		return {
			month: month,
			items: items.filter((item) => item.date.startsWith(month)),
		};
	});

	return (
		<>
			<h3>Album of the Day</h3>
			{byMonth.map(({ month, items }) => (
				<AlbumOfTheDayGroup key={month} month={month} entries={items} />
			))}
		</>
	);
}
