const STRUCTURAL_LINE = /^\s*(?:#{1,6}\s|[-*+]\s|\d+[.)]\s|>\s|```|~~~|\|)/;
// unwrapVisualLines strips one transcript-padding space from each line
// before these checks run, so a 4-space code indent would drop below a
// \s{4,} bar; accept 3+ spaces to survive that strip.
const INDENTED_CODE = /^\s{3,}\S/;
// Shell control words on their own line (fi, done, then, do, esac, …) count
// as code lines too, so copying a multi-line shell block never joins e.g.
// "fi" and "done" into one broken line.
const CODE_LINE =
	/^\s*(?:(?:import|export|const|let|var|function|class|interface|type|if|else|for|while|switch|case|return|throw|try|catch)\b|(?:do|done|then|elif|else|fi|esac|until)\s*$)|[{};]\s*$/;

function preserveBreak(left: string, right: string): boolean {
	if (!left.trim() || !right.trim()) return true;
	return (
		STRUCTURAL_LINE.test(left) ||
		STRUCTURAL_LINE.test(right) ||
		INDENTED_CODE.test(right) ||
		CODE_LINE.test(left) ||
		CODE_LINE.test(right)
	);
}

function wrappedJoiner(left: string, right: string): string {
	const tail = left.trimEnd().match(/\S+$/)?.[0] ?? "";
	const head = right.trimStart();
	if (
		/^(?:https?:\/\/|www\.)/.test(tail) ||
		(/[/._?&=#%+-]$/.test(tail) && /^[\w/._?&=#%+-]/.test(head))
	) {
		return "";
	}
	return " ";
}

/** Join likely visual wraps while preserving obvious paragraph, list, and code boundaries. */
export function unwrapVisualLines(text: string, firstLineIncludesGutter = false): string {
	const lines = text.split("\n");
	for (let index = firstLineIncludesGutter ? 0 : 1; index < lines.length; index++) {
		lines[index] = lines[index]?.replace(/^ /, "");
	}
	let result = lines[0] ?? "";

	for (let index = 1; index < lines.length; index++) {
		const left = lines[index - 1] ?? "";
		const right = lines[index] ?? "";
		result += preserveBreak(left, right)
			? `\n${right}`
			: `${wrappedJoiner(left, right)}${right.trimStart()}`;
	}

	return result;
}
