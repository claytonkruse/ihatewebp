export type UnitCategory = 'length' | 'mass' | 'temperature' | 'volume' | 'speed' | 'data';

export type UnitDef = { id: string; label: string; toBase: (n: number) => number; fromBase: (n: number) => number };

const length: UnitDef[] = [
	{ id: 'm', label: 'Meters', toBase: (n) => n, fromBase: (n) => n },
	{ id: 'km', label: 'Kilometers', toBase: (n) => n * 1000, fromBase: (n) => n / 1000 },
	{ id: 'cm', label: 'Centimeters', toBase: (n) => n / 100, fromBase: (n) => n * 100 },
	{ id: 'mm', label: 'Millimeters', toBase: (n) => n / 1000, fromBase: (n) => n * 1000 },
	{ id: 'mi', label: 'Miles', toBase: (n) => n * 1609.344, fromBase: (n) => n / 1609.344 },
	{ id: 'yd', label: 'Yards', toBase: (n) => n * 0.9144, fromBase: (n) => n / 0.9144 },
	{ id: 'ft', label: 'Feet', toBase: (n) => n * 0.3048, fromBase: (n) => n / 0.3048 },
	{ id: 'in', label: 'Inches', toBase: (n) => n * 0.0254, fromBase: (n) => n / 0.0254 }
];

const mass: UnitDef[] = [
	{ id: 'kg', label: 'Kilograms', toBase: (n) => n, fromBase: (n) => n },
	{ id: 'g', label: 'Grams', toBase: (n) => n / 1000, fromBase: (n) => n * 1000 },
	{ id: 'mg', label: 'Milligrams', toBase: (n) => n / 1e6, fromBase: (n) => n * 1e6 },
	{ id: 'lb', label: 'Pounds', toBase: (n) => n * 0.45359237, fromBase: (n) => n / 0.45359237 },
	{ id: 'oz', label: 'Ounces', toBase: (n) => n * 0.028349523125, fromBase: (n) => n / 0.028349523125 },
	{ id: 't', label: 'Metric tons', toBase: (n) => n * 1000, fromBase: (n) => n / 1000 }
];

const temperature: UnitDef[] = [
	{
		id: 'C',
		label: 'Celsius',
		toBase: (n) => n,
		fromBase: (n) => n
	},
	{
		id: 'F',
		label: 'Fahrenheit',
		toBase: (n) => ((n - 32) * 5) / 9,
		fromBase: (n) => (n * 9) / 5 + 32
	},
	{
		id: 'K',
		label: 'Kelvin',
		toBase: (n) => n - 273.15,
		fromBase: (n) => n + 273.15
	}
];

const volume: UnitDef[] = [
	{ id: 'L', label: 'Liters', toBase: (n) => n, fromBase: (n) => n },
	{ id: 'mL', label: 'Milliliters', toBase: (n) => n / 1000, fromBase: (n) => n * 1000 },
	{ id: 'gal', label: 'US gallons', toBase: (n) => n * 3.785411784, fromBase: (n) => n / 3.785411784 },
	{ id: 'qt', label: 'US quarts', toBase: (n) => n * 0.946352946, fromBase: (n) => n / 0.946352946 },
	{ id: 'cup', label: 'US cups', toBase: (n) => n * 0.2365882365, fromBase: (n) => n / 0.2365882365 },
	{ id: 'fl_oz', label: 'US fl oz', toBase: (n) => n * 0.0295735295625, fromBase: (n) => n / 0.0295735295625 }
];

const speed: UnitDef[] = [
	{ id: 'mps', label: 'm/s', toBase: (n) => n, fromBase: (n) => n },
	{ id: 'kmh', label: 'km/h', toBase: (n) => n / 3.6, fromBase: (n) => n * 3.6 },
	{ id: 'mph', label: 'mph', toBase: (n) => n * 0.44704, fromBase: (n) => n / 0.44704 },
	{ id: 'knot', label: 'Knots', toBase: (n) => n * 0.514444, fromBase: (n) => n / 0.514444 }
];

const data: UnitDef[] = [
	{ id: 'B', label: 'Bytes', toBase: (n) => n, fromBase: (n) => n },
	{ id: 'KB', label: 'Kilobytes (1024)', toBase: (n) => n * 1024, fromBase: (n) => n / 1024 },
	{ id: 'MB', label: 'Megabytes', toBase: (n) => n * 1024 ** 2, fromBase: (n) => n / 1024 ** 2 },
	{ id: 'GB', label: 'Gigabytes', toBase: (n) => n * 1024 ** 3, fromBase: (n) => n / 1024 ** 3 },
	{ id: 'TB', label: 'Terabytes', toBase: (n) => n * 1024 ** 4, fromBase: (n) => n / 1024 ** 4 }
];

export const UNIT_CATEGORIES: Record<UnitCategory, { label: string; units: UnitDef[] }> = {
	length: { label: 'Length', units: length },
	mass: { label: 'Mass', units: mass },
	temperature: { label: 'Temperature', units: temperature },
	volume: { label: 'Volume', units: volume },
	speed: { label: 'Speed', units: speed },
	data: { label: 'Digital storage', units: data }
};

export function convertUnit(
	value: number,
	fromId: string,
	toId: string,
	category: UnitCategory
): number | null {
	if (!Number.isFinite(value)) return null;
	const units = UNIT_CATEGORIES[category].units;
	const from = units.find((u) => u.id === fromId);
	const to = units.find((u) => u.id === toId);
	if (!from || !to) return null;
	return to.fromBase(from.toBase(value));
}

export function formatUnitValue(n: number): string {
	if (!Number.isFinite(n)) return '—';
	const abs = Math.abs(n);
	if (abs !== 0 && (abs < 1e-4 || abs >= 1e9)) return n.toExponential(6);
	return String(Number(n.toPrecision(12)));
}
