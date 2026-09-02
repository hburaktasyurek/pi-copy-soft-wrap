import { unwrapVisualLines } from "./normalizer.ts";

interface SelectionPoint {
	row: number;
	col: number;
}

interface SelectionInstance {
	selectionAnchor?: SelectionPoint;
	selectionFocus?: SelectionPoint;
}

export interface SelectionPrototype {
	getActiveSelectionText?: (this: unknown) => string | undefined;
}

function startsAtColumnZero(instance: unknown): boolean {
	const { selectionAnchor: anchor, selectionFocus: focus } = instance as SelectionInstance;
	if (!anchor || !focus) return false;
	const start = anchor.row < focus.row || (anchor.row === focus.row && anchor.col < focus.col) ? anchor : focus;
	return start.col === 0;
}

export function installSelectionNormalizer(prototype: SelectionPrototype): () => void {
	const original = prototype.getActiveSelectionText;
	if (typeof original !== "function") return () => {};

	const patched = function (this: unknown): string | undefined {
		const text = original.call(this);
		return text === undefined ? undefined : unwrapVisualLines(text, startsAtColumnZero(this));
	};

	prototype.getActiveSelectionText = patched;
	return () => {
		if (prototype.getActiveSelectionText === patched) prototype.getActiveSelectionText = original;
	};
}
