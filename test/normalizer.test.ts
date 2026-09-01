import assert from "node:assert/strict";
import test from "node:test";
import { unwrapVisualLines } from "../extensions/normalizer.ts";
import { installSelectionNormalizer, type SelectionPrototype } from "../extensions/patch.ts";

test("unwraps prose while preserving paragraphs, lists, and code", () => {
	assert.equal(
		unwrapVisualLines("The ownership point is the real dividing line. In a legal-research\nsystem I built, a useful answer was not enough.\n\nNext paragraph."),
		"The ownership point is the real dividing line. In a legal-research system I built, a useful answer was not enough.\n\nNext paragraph.",
	);
	assert.equal(unwrapVisualLines("- first item\n- second item"), "- first item\n- second item");
	assert.equal(unwrapVisualLines("const first = 1;\nconst second = 2;"), "const first = 1;\nconst second = 2;");
	assert.equal(unwrapVisualLines("https://example.com/very/long/\npath"), "https://example.com/very/long/path");
});

test("patches and restores fullscreen selection normalization", () => {
	const prototype: SelectionPrototype = {
		getActiveSelectionText: () => "wrapped prose\ncontinues here",
	};
	const original = prototype.getActiveSelectionText;
	const restore = installSelectionNormalizer(prototype);

	assert.equal(prototype.getActiveSelectionText?.call({}), "wrapped prose continues here");
	restore();
	assert.equal(prototype.getActiveSelectionText, original);
});
