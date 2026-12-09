export type TextStats = {
	characters: number;
	charactersNoSpaces: number;
	words: number;
	lines: number;
	sentences: number;
};

export function countText(input: string): TextStats {
	const characters = input.length;
	const charactersNoSpaces = input.replace(/\s/g, '').length;
	const lines = input.length === 0 ? 0 : input.replace(/\r\n/g, '\n').split('\n').length;
	const words = (input.trim().match(/[^\s]+/g) ?? []).length;
	const sentences = (input.match(/[^.!?…]+[.!?…]+|[^.!?…]+$/g) ?? []).filter((s) => s.trim())
		.length;
	return { characters, charactersNoSpaces, words, lines, sentences };
}
