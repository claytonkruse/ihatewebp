// Returns a uniformly random integer from 1 to sides, inclusive. Values from
// crypto.getRandomValues that would make some faces more likely than others are
// rejected, so the rejection sampling avoids modulo bias.
export function rollDie(sides: number): number {
	if (!Number.isInteger(sides) || sides < 2) throw new RangeError('A die needs at least 2 sides.');

	const range = 0x100000000;
	const maxValidValue = range - (range % sides);
	const randomValue = new Uint32Array(1);

	while (true) {
		crypto.getRandomValues(randomValue);
		if (randomValue[0] < maxValidValue) return (randomValue[0] % sides) + 1;
	}
}

export function rollDice(count: number, sides: number): number[] {
	return Array.from({ length: count }, () => rollDie(sides));
}
