import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { TuiAltScreen } from "@earendil-works/pi-tui";
import { installSelectionNormalizer, type SelectionPrototype } from "./patch.ts";

export default function copySoftWrap(pi: ExtensionAPI) {
	let restore: (() => void) | undefined;

	pi.on("session_start", (_event, ctx) => {
		restore?.();
		restore = undefined;
		if (ctx.mode !== "tui") return;

		restore = installSelectionNormalizer(TuiAltScreen.prototype as unknown as SelectionPrototype);
	});

	pi.on("session_shutdown", () => {
		restore?.();
		restore = undefined;
	});
}
