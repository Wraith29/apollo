import type { IFileSystem } from "@/files/filesystem";
import type { AlbumOfTheDay } from "@/types/album";
import remarkParse from "remark-parse";
import { unified } from "unified";

export async function readAlbumsOfTheDay(fs: IFileSystem, aotdPath: string): Promise<AlbumOfTheDay[]> {
	const contents = await fs.readFile(aotdPath);
	const processor = unified().use(remarkParse);
	const ast = processor.parse(contents);

	const entries = ast.children
		.filter((child) => child.type === "code")
		.map((blk) => JSON.parse(blk.value) as AlbumOfTheDay);

	return entries;
}
