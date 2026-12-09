const EMAIL_RE =
	/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const PHONE_RE =
	/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}\b/g;
const CARD_RE =
	/\b(?:\d[ -]*?){13,19}\b/g;

export type RedactOptions = {
	emails?: boolean;
	phones?: boolean;
	cards?: boolean;
};

export type RedactResult = {
	text: string;
	counts: { emails: number; phones: number; cards: number };
};

function luhnValid(digits: string): boolean {
	let sum = 0;
	let alt = false;
	for (let i = digits.length - 1; i >= 0; i--) {
		let n = Number(digits[i]);
		if (alt) {
			n *= 2;
			if (n > 9) n -= 9;
		}
		sum += n;
		alt = !alt;
	}
	return sum % 10 === 0;
}

export function redactText(input: string, options: RedactOptions = {}): RedactResult {
	const emails = options.emails !== false;
	const phones = options.phones !== false;
	const cards = options.cards !== false;
	const counts = { emails: 0, phones: 0, cards: 0 };
	let text = input;

	if (emails) {
		text = text.replace(EMAIL_RE, () => {
			counts.emails += 1;
			return '[EMAIL]';
		});
	}

	if (cards) {
		text = text.replace(CARD_RE, (match) => {
			const digits = match.replace(/\D/g, '');
			if (digits.length < 13 || digits.length > 19 || !luhnValid(digits)) return match;
			counts.cards += 1;
			return '[CARD]';
		});
	}

	if (phones) {
		text = text.replace(PHONE_RE, (match) => {
			const digits = match.replace(/\D/g, '');
			if (digits.length < 10 || digits.length > 15) return match;
			counts.phones += 1;
			return '[PHONE]';
		});
	}

	return { text, counts };
}
