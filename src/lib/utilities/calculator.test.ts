import { describe, expect, it } from 'vitest';
import { evaluateExpression, formatResult } from './calculator';

describe('calculator', () => {
	it('adds and multiplies with precedence', () => {
		expect(evaluateExpression('2+3*4')).toEqual({ ok: true, value: 14 });
	});

	it('handles parentheses and unary minus', () => {
		expect(evaluateExpression('-(2+3)')).toEqual({ ok: true, value: -5 });
	});

	it('supports exponentiation', () => {
		expect(evaluateExpression('2^3')).toEqual({ ok: true, value: 8 });
	});

	it('rejects divide by zero', () => {
		expect(evaluateExpression('1/0').ok).toBe(false);
	});

	it('formats integers cleanly', () => {
		expect(formatResult(42)).toBe('42');
	});
});
