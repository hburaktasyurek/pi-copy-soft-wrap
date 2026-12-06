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

test("preserves line breaks inside multi-line shell blocks", () => {
	const loop = [
		"for dir in ~/Dev/projects/*/; do",
		'    if [ -d "$dir/.git" ]; then',
		'        echo "Repo: $dir"',
		'        git -C "$dir" status --short | head -5',
		"    fi",
		"done",
	].join("\n");

	// No joining may happen between any two lines of the block.
	const out = unwrapVisualLines(loop);
	assert.ok(!out.includes("fi done"));
	assert.ok(!out.includes("head -5; fi") && !out.includes('" ;'));
	assert.equal(out.split("\n").length, 6);

	// Selections without the transcript gutter strip one leading space from
	// every line but the first, which must not merge 4-space indented code.
	const stripped = loop.split("\n").map((l, i) => (i === 0 ? l : l.replace(/^ /, ""))).join("\n");
	const outStripped = unwrapVisualLines(stripped);
	assert.equal(outStripped.split("\n").length, 6);
	assert.ok(!outStripped.includes('echo "Repo: $dir" git'));
});

test("still joins soft-wrapped prose that looks like shell fragments", () => {
	assert.equal(
		unwrapVisualLines("The script finished with exit code\nnext it started the deploy step."),
		"The script finished with exit code next it started the deploy step.",
	);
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
