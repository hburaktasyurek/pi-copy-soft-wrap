import { unwrapVisualLines } from "./normalizer.ts";

export interface SelectionPrototype {
	getActiveSelectionText?: (this: unknown) => string | undefined;
}

export function installSelectionNormalizer(prototype: SelectionPrototype): () => void {
	const original = prototype.getActiveSelectionText;
	if (typeof original !== "function") return () => {};

	const patched = function (this: unknown): string | undefined {
		const text = original.call(this);
		return text === undefined ? undefined : unwrapVisualLines(text);
	};

	prototype.getActiveSelectionText = patched;
	return () => {
		if (prototype.getActiveSelectionText === patched) prototype.getActiveSelectionText = original;
	};
}
