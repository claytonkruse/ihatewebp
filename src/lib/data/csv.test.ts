import { describe, expect, it } from 'vitest';
import { chartPoints, cleanCsv, parseCsv, sortCsv } from './csv';

describe('parseCsv', () => {
	it('parses quoted commas', () => {
		const table = parseCsv('name,city\n"Doe, Jane",Austin\n');
		expect(table.headers).toEqual(['name', 'city']);
		expect(table.rows[0]).toEqual(['Doe, Jane', 'Austin']);
	});

	it('cleans empty rows and trims', () => {
		const table = cleanCsv(parseCsv('a,b\n 1 , 2 \n,\n3,4\n'));
		expect(table.rows).toEqual([
			['1', '2'],
			['3', '4']
		]);
	});

	it('sorts numeric columns', () => {
		const table = sortCsv(
			{ headers: ['n'], rows: [['10'], ['2'], ['3']] },
			0,
			'asc'
		);
		expect(table.rows.map((r) => r[0])).toEqual(['2', '3', '10']);
	});

	it('builds chart points', () => {
		const points = chartPoints(
			{
				headers: ['label', 'value'],
				rows: [
					['a', '10'],
					['b', 'x'],
					['c', '5']
				]
			},
			1,
			0
		);
		expect(points).toEqual([
			{ label: 'a', value: 10 },
			{ label: 'c', value: 5 }
		]);
	});
});
