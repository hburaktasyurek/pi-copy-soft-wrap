import assert from "node:assert/strict";
import test from "node:test";
import { unwrapVisualLines } from "../extensions/normalizer.ts";
import { installSelectionNormalizer, type SelectionPrototype } from "../extensions/patch.ts";

test("unwraps prose while preserving paragraphs, lists, and code", () => {
	assert.equal(
		unwrapVisualLines("The ownership point is the real dividing line. In a legal-research\nsystem I built, a useful answer was not enough.\n\nNext paragraph."),
		"The ownership point is the real dividing line. In a legal-research system I built, a useful answer was not enough.\n\nNext paragraph.",
	);
	assert.equal(unwrapVisualLines("- first item\n - second item"), "- first item\n- second item");
	assert.equal(unwrapVisualLines(" - first item\n - second item", true), "- first item\n- second item");
	assert.equal(unwrapVisualLines("- parent\n   - nested"), "- parent\n  - nested");
	assert.equal(unwrapVisualLines("  - parent\n   - nested"), "  - parent\n  - nested");
	assert.equal(unwrapVisualLines("Read the context.\n\n Current status."), "Read the context.\n\nCurrent status.");
	assert.equal(unwrapVisualLines("const first = 1;\n const second = 2;"), "const first = 1;\nconst second = 2;");
	assert.equal(unwrapVisualLines("https://example.com/very/long/\npath"), "https://example.com/very/long/path");
});

test("patches and restores fullscreen selection normalization", () => {
	let selectedText = "wrapped prose\ncontinues here";
	const prototype: SelectionPrototype = {
		getActiveSelectionText: () => selectedText,
	};
	const original = prototype.getActiveSelectionText;
	const restore = installSelectionNormalizer(prototype);

	assert.equal(prototype.getActiveSelectionText?.call({}), "wrapped prose continues here");

	selectedText = " - first\n - second";
	assert.equal(
		prototype.getActiveSelectionText?.call({
			selectionAnchor: { row: 0, col: 0 },
			selectionFocus: { row: 1, col: 9 },
		}),
		"- first\n- second",
	);

	selectedText = "  - nested\n   - child";
	assert.equal(
		prototype.getActiveSelectionText?.call({
			selectionAnchor: { row: 0, col: 1 },
			selectionFocus: { row: 1, col: 11 },
		}),
		"  - nested\n  - child",
	);

	restore();
	assert.equal(prototype.getActiveSelectionText, original);
});
