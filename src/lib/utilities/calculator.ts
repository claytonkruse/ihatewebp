/** Safe arithmetic expression evaluator (no Function/eval). */

const TOKEN =
	/\s*([0-9]*\.?[0-9]+(?:[eE][+-]?[0-9]+)?|\+|\-|\*|\/|%|\^|\(|\))\s*/y;

type Tok = string;

function tokenize(input: string): Tok[] | null {
	const tokens: Tok[] = [];
	TOKEN.lastIndex = 0;
	let matched = 0;
	while (matched < input.length) {
		const m = TOKEN.exec(input);
		if (!m) return null;
		tokens.push(m[1]);
		matched = TOKEN.lastIndex;
	}
	return tokens.length ? tokens : null;
}

function toRpn(tokens: Tok[]): Tok[] | null {
	const output: Tok[] = [];
	const stack: Tok[] = [];
	const prec: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2, '^': 3 };
	const rightAssoc = new Set(['^']);
	let expectUnary = true;

	for (const tok of tokens) {
		if (/^[0-9]/.test(tok) || tok.includes('.')) {
			output.push(tok);
			expectUnary = false;
			continue;
		}
		if (tok === '(') {
			stack.push(tok);
			expectUnary = true;
			continue;
		}
		if (tok === ')') {
			while (stack.length && stack[stack.length - 1] !== '(') {
				output.push(stack.pop()!);
			}
			if (!stack.length) return null;
			stack.pop();
			expectUnary = false;
			continue;
		}
		if ('+-*/%^'.includes(tok)) {
			let op = tok;
			if (expectUnary && (tok === '+' || tok === '-')) {
				// Unary minus as 0 - x
				if (tok === '-') {
					output.push('0');
					op = '-';
				} else {
					expectUnary = true;
					continue;
				}
			}
			while (stack.length) {
				const top = stack[stack.length - 1];
				if (top === '(') break;
				const pTop = prec[top] ?? 0;
				const pOp = prec[op] ?? 0;
				if (pTop > pOp || (pTop === pOp && !rightAssoc.has(op))) {
					output.push(stack.pop()!);
				} else break;
			}
			stack.push(op);
			expectUnary = true;
			continue;
		}
		return null;
	}
	while (stack.length) {
		const op = stack.pop()!;
		if (op === '(' || op === ')') return null;
		output.push(op);
	}
	return output;
}

function evalRpn(rpn: Tok[]): number | null {
	const stack: number[] = [];
	for (const tok of rpn) {
		if (/^[0-9]/.test(tok) || tok.includes('.') || tok.includes('e') || tok.includes('E')) {
			const n = Number(tok);
			if (!Number.isFinite(n)) return null;
			stack.push(n);
			continue;
		}
		if (stack.length < 2) return null;
		const b = stack.pop()!;
		const a = stack.pop()!;
		let result: number;
		switch (tok) {
			case '+':
				result = a + b;
				break;
			case '-':
				result = a - b;
				break;
			case '*':
				result = a * b;
				break;
			case '/':
				if (b === 0) return null;
				result = a / b;
				break;
			case '%':
				if (b === 0) return null;
				result = a % b;
				break;
			case '^':
				result = Math.pow(a, b);
				break;
			default:
				return null;
		}
		if (!Number.isFinite(result)) return null;
		stack.push(result);
	}
	return stack.length === 1 ? stack[0] : null;
}

export type CalcResult = { ok: true; value: number } | { ok: false; error: string };

/** Evaluate a basic arithmetic expression. Supports + - * / % ^ and parentheses. */
export function evaluateExpression(input: string): CalcResult {
	const trimmed = input.trim();
	if (!trimmed) return { ok: false, error: 'Enter an expression' };
	const tokens = tokenize(trimmed);
	if (!tokens) return { ok: false, error: 'Invalid characters' };
	const rpn = toRpn(tokens);
	if (!rpn) return { ok: false, error: 'Invalid expression' };
	const value = evalRpn(rpn);
	if (value === null) return { ok: false, error: 'Could not evaluate' };
	return { ok: true, value };
}

export function formatResult(value: number): string {
	if (Number.isInteger(value) && Math.abs(value) < 1e15) return String(value);
	return String(Number(value.toPrecision(12)));
}
