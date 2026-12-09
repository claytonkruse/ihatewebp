import { describe, expect, it } from 'vitest';
import { redactText } from './redact';

describe('redactText', () => {
	it('hides emails, phones, and valid card numbers', () => {
		const input =
			'Email me at a@b.co or call 555-123-4567. Card 4539 1488 0343 6467.';
		const result = redactText(input);
		expect(result.text).toContain('[EMAIL]');
		expect(result.text).toContain('[PHONE]');
		expect(result.text).toContain('[CARD]');
		expect(result.counts).toEqual({ emails: 1, phones: 1, cards: 1 });
	});

	it('leaves invalid card-like numbers alone', () => {
		const result = redactText('number 1234 5678 9012 3456');
		expect(result.counts.cards).toBe(0);
		expect(result.text).toContain('1234 5678 9012 3456');
	});
});
