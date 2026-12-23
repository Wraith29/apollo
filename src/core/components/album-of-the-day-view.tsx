import { ItemView } from "obsidian";
import { StrictMode } from "react";
import { createRoot, Root } from "react-dom/client";
import { AlbumOfTheDayPage } from "../../views/album-of-the-day-page";

export const ALBUM_OF_THE_DAY_VIEW_TYPE = "aotd-view";

export class AlbumOfTheDayView extends ItemView {
	private _rootEl: Root | null = null;

	public getViewType(): string {
		return ALBUM_OF_THE_DAY_VIEW_TYPE;
	}

	public getDisplayText(): string {
		return "Album of the day";
	}

	protected async onOpen(): Promise<void> {
		this._rootEl = createRoot(this.contentEl);
		this._rootEl.render(
			<StrictMode>
				<AlbumOfTheDayPage />
			</StrictMode>,
		);
	}

	protected async onClose(): Promise<void> {
		this._rootEl?.unmount();
	}
}
