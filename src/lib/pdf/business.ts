import { PDFDocument, StandardFonts, rgb } from '@cantoo/pdf-lib';

export type LineItem = {
	description: string;
	quantity: number;
	unitPrice: number;
};

export type InvoiceInput = {
	fromName: string;
	fromAddress?: string;
	toName: string;
	toAddress?: string;
	invoiceNumber: string;
	issueDate: string;
	dueDate?: string;
	notes?: string;
	currency?: string;
	items: LineItem[];
};

export type ReceiptInput = {
	businessName: string;
	businessAddress?: string;
	receiptNumber: string;
	date: string;
	customerName?: string;
	paymentMethod?: string;
	notes?: string;
	currency?: string;
	items: LineItem[];
};

export type ExpenseRow = {
	date: string;
	category: string;
	description: string;
	amount: number;
};

export type ExpenseReportInput = {
	title: string;
	employeeName: string;
	department?: string;
	periodStart?: string;
	periodEnd?: string;
	currency?: string;
	expenses: ExpenseRow[];
	notes?: string;
};

export function lineTotal(item: LineItem): number {
	return roundMoney((item.quantity || 0) * (item.unitPrice || 0));
}

export function sumLines(items: LineItem[]): number {
	return roundMoney(items.reduce((sum, item) => sum + lineTotal(item), 0));
}

export function sumExpenses(rows: ExpenseRow[]): number {
	return roundMoney(rows.reduce((sum, row) => sum + (row.amount || 0), 0));
}

export function roundMoney(n: number): number {
	return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatMoney(n: number, currency = 'USD'): string {
	try {
		return new Intl.NumberFormat(undefined, {
			style: 'currency',
			currency
		}).format(roundMoney(n));
	} catch {
		return `${currency} ${roundMoney(n).toFixed(2)}`;
	}
}

function requireText(value: string, label: string) {
	if (!value.trim()) throw new Error(`${label} is required.`);
}

export async function buildInvoicePdf(input: InvoiceInput): Promise<Uint8Array> {
	requireText(input.fromName, 'Your name / business');
	requireText(input.toName, 'Bill-to name');
	requireText(input.invoiceNumber, 'Invoice number');
	requireText(input.issueDate, 'Issue date');
	if (!input.items.length) throw new Error('Add at least one line item.');

	const currency = input.currency || 'USD';
	const doc = await PDFDocument.create();
	const page = doc.addPage([612, 792]);
	const font = await doc.embedFont(StandardFonts.Helvetica);
	const bold = await doc.embedFont(StandardFonts.HelveticaBold);
	const { width, height } = page.getSize();
	let y = height - 54;

	const draw = (text: string, x: number, size = 11, useBold = false) => {
		page.drawText(text, { x, y, size, font: useBold ? bold : font, color: rgb(0.1, 0.1, 0.1) });
	};

	draw('INVOICE', 50, 22, true);
	y -= 28;
	draw(`Invoice #${input.invoiceNumber}`, 50, 12, true);
	y -= 16;
	draw(`Issue date: ${input.issueDate}`, 50);
	if (input.dueDate) {
		y -= 14;
		draw(`Due date: ${input.dueDate}`, 50);
	}

	y -= 28;
	draw('From', 50, 11, true);
	y -= 14;
	draw(input.fromName, 50);
	if (input.fromAddress) {
		for (const line of input.fromAddress.split('\n')) {
			y -= 13;
			draw(line, 50, 10);
		}
	}

	y -= 22;
	draw('Bill to', 50, 11, true);
	y -= 14;
	draw(input.toName, 50);
	if (input.toAddress) {
		for (const line of input.toAddress.split('\n')) {
			y -= 13;
			draw(line, 50, 10);
		}
	}

	y -= 30;
	page.drawRectangle({
		x: 50,
		y: y - 4,
		width: width - 100,
		height: 18,
		color: rgb(0.92, 0.92, 0.94)
	});
	draw('Description', 54, 10, true);
	draw('Qty', 340, 10, true);
	draw('Price', 400, 10, true);
	draw('Amount', 480, 10, true);
	y -= 22;

	for (const item of input.items) {
		if (y < 100) break;
		const amount = lineTotal(item);
		draw(truncate(item.description || 'Item', 42), 54, 10);
		draw(String(item.quantity || 0), 340, 10);
		draw(formatMoney(item.unitPrice || 0, currency), 400, 10);
		draw(formatMoney(amount, currency), 480, 10);
		y -= 16;
	}

	y -= 10;
	page.drawLine({
		start: { x: 50, y },
		end: { x: width - 50, y },
		thickness: 1,
		color: rgb(0.75, 0.75, 0.78)
	});
	y -= 20;
	draw(`Total: ${formatMoney(sumLines(input.items), currency)}`, 400, 13, true);

	if (input.notes?.trim()) {
		y -= 36;
		draw('Notes', 50, 11, true);
		y -= 14;
		for (const line of wrapText(input.notes.trim(), 80)) {
			draw(line, 50, 10);
			y -= 13;
		}
	}

	return doc.save({ useObjectStreams: true });
}

export async function buildReceiptPdf(input: ReceiptInput): Promise<Uint8Array> {
	requireText(input.businessName, 'Business name');
	requireText(input.receiptNumber, 'Receipt number');
	requireText(input.date, 'Date');
	if (!input.items.length) throw new Error('Add at least one line item.');

	const currency = input.currency || 'USD';
	const doc = await PDFDocument.create();
	const page = doc.addPage([400, 600]);
	const font = await doc.embedFont(StandardFonts.Helvetica);
	const bold = await doc.embedFont(StandardFonts.HelveticaBold);
	let y = 560;

	const draw = (text: string, x: number, size = 11, useBold = false) => {
		page.drawText(text, { x, y, size, font: useBold ? bold : font, color: rgb(0.1, 0.1, 0.1) });
	};

	draw(input.businessName, 40, 16, true);
	y -= 16;
	if (input.businessAddress) {
		for (const line of input.businessAddress.split('\n')) {
			draw(line, 40, 9);
			y -= 12;
		}
	}
	y -= 10;
	draw('RECEIPT', 40, 14, true);
	y -= 16;
	draw(`#${input.receiptNumber}`, 40, 10);
	y -= 13;
	draw(`Date: ${input.date}`, 40, 10);
	if (input.customerName) {
		y -= 13;
		draw(`Customer: ${input.customerName}`, 40, 10);
	}
	if (input.paymentMethod) {
		y -= 13;
		draw(`Payment: ${input.paymentMethod}`, 40, 10);
	}

	y -= 20;
	for (const item of input.items) {
		draw(truncate(item.description || 'Item', 28), 40, 10);
		draw(formatMoney(lineTotal(item), currency), 280, 10);
		y -= 14;
		draw(`${item.quantity || 0} × ${formatMoney(item.unitPrice || 0, currency)}`, 48, 8);
		y -= 14;
	}

	y -= 6;
	page.drawLine({
		start: { x: 40, y },
		end: { x: 360, y },
		thickness: 1,
		color: rgb(0.7, 0.7, 0.7)
	});
	y -= 18;
	draw(`Total: ${formatMoney(sumLines(input.items), currency)}`, 40, 13, true);

	if (input.notes?.trim()) {
		y -= 28;
		draw(truncate(input.notes.trim(), 48), 40, 9);
	}

	draw('Thank you!', 40, 10);
	return doc.save({ useObjectStreams: true });
}

export async function buildExpenseReportPdf(input: ExpenseReportInput): Promise<Uint8Array> {
	requireText(input.title, 'Report title');
	requireText(input.employeeName, 'Employee name');
	if (!input.expenses.length) throw new Error('Add at least one expense.');

	const currency = input.currency || 'USD';
	const doc = await PDFDocument.create();
	const page = doc.addPage([612, 792]);
	const font = await doc.embedFont(StandardFonts.Helvetica);
	const bold = await doc.embedFont(StandardFonts.HelveticaBold);
	const { width, height } = page.getSize();
	let y = height - 54;

	const draw = (text: string, x: number, size = 11, useBold = false) => {
		page.drawText(text, { x, y, size, font: useBold ? bold : font, color: rgb(0.1, 0.1, 0.1) });
	};

	draw(input.title, 50, 18, true);
	y -= 22;
	draw(`Employee: ${input.employeeName}`, 50);
	if (input.department) {
		y -= 14;
		draw(`Department: ${input.department}`, 50);
	}
	if (input.periodStart || input.periodEnd) {
		y -= 14;
		draw(`Period: ${input.periodStart || '…'} – ${input.periodEnd || '…'}`, 50);
	}

	y -= 28;
	page.drawRectangle({
		x: 50,
		y: y - 4,
		width: width - 100,
		height: 18,
		color: rgb(0.92, 0.92, 0.94)
	});
	draw('Date', 54, 10, true);
	draw('Category', 130, 10, true);
	draw('Description', 250, 10, true);
	draw('Amount', 480, 10, true);
	y -= 22;

	for (const row of input.expenses) {
		if (y < 90) break;
		draw(row.date || '—', 54, 10);
		draw(truncate(row.category || '—', 14), 130, 10);
		draw(truncate(row.description || '—', 28), 250, 10);
		draw(formatMoney(row.amount || 0, currency), 480, 10);
		y -= 16;
	}

	y -= 12;
	page.drawLine({
		start: { x: 50, y },
		end: { x: width - 50, y },
		thickness: 1,
		color: rgb(0.75, 0.75, 0.78)
	});
	y -= 20;
	draw(`Total: ${formatMoney(sumExpenses(input.expenses), currency)}`, 400, 13, true);

	if (input.notes?.trim()) {
		y -= 36;
		draw('Notes', 50, 11, true);
		y -= 14;
		for (const line of wrapText(input.notes.trim(), 80)) {
			draw(line, 50, 10);
			y -= 13;
		}
	}

	return doc.save({ useObjectStreams: true });
}

function truncate(text: string, max: number): string {
	if (text.length <= max) return text;
	return text.slice(0, Math.max(0, max - 1)) + '…';
}

function wrapText(text: string, widthChars: number): string[] {
	const words = text.split(/\s+/);
	const lines: string[] = [];
	let current = '';
	for (const word of words) {
		const next = current ? `${current} ${word}` : word;
		if (next.length > widthChars && current) {
			lines.push(current);
			current = word;
		} else {
			current = next;
		}
	}
	if (current) lines.push(current);
	return lines;
}
