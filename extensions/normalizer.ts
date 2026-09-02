const STRUCTURAL_LINE = /^\s*(?:#{1,6}\s|[-*+]\s|\d+[.)]\s|>\s|```|~~~|\|)/;
const INDENTED_CODE = /^\s{4,}\S/;
const CODE_LINE = /^\s*(?:import|export|const|let|var|function|class|interface|type|if|else|for|while|switch|case|return|throw|try|catch)\b|[{};]\s*$/;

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
