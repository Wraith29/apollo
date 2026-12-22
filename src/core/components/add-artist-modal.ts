import type { HandleSubmitFn } from "@/types/modal.ts";
import { type App, Modal, Setting } from "obsidian";

export class AddArtistModal extends Modal {
	private _input: string | undefined;
	private _onSubmit: HandleSubmitFn<string>;

	constructor(app: App, handleSubmit: HandleSubmitFn<string>) {
		super(app);
		this._onSubmit = handleSubmit;

		this.configureLayout();
	}

	private configureLayout(): void {
		this.setTitle("Add artist");

		const description = new DocumentFragment();
		const link = description.createEl("a");
		link.innerText = "Musicbrainz website";
		link.href = "https://musicbrainz.org/";

		new Setting(this.contentEl)
			.setName("Musicbrainz ID")
			.setDesc(description)
			.addText((inp) =>
				inp.onChange((val: string) => (this._input = val)),
			);

		new Setting(this.contentEl)
			.addButton((btn) => {
				btn
					.setButtonText("Submit")
					.setCta()
					.onClick(async () => {
						if (this._input) {
							btn.setButtonText("Gathering info...");
							await this._onSubmit(this._input);

							this.close();
						}
					});
			});
	}
}
