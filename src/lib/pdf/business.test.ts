import { describe, expect, it } from 'vitest';
import {
	buildExpenseReportPdf,
	buildInvoicePdf,
	buildReceiptPdf,
	formatMoney,
	lineTotal,
	sumExpenses,
	sumLines
} from './business';

describe('money helpers', () => {
	it('computes line totals and sums', () => {
		const items = [
			{ description: 'A', quantity: 2, unitPrice: 3.5 },
			{ description: 'B', quantity: 1, unitPrice: 10 }
		];
		expect(lineTotal(items[0])).toBe(7);
		expect(sumLines(items)).toBe(17);
	});

	it('sums expenses', () => {
		expect(
			sumExpenses([
				{ date: '2026-01-01', category: 'Travel', description: 'Taxi', amount: 12.345 },
				{ date: '2026-01-02', category: 'Food', description: 'Lunch', amount: 8.1 }
			])
		).toBe(20.45);
	});

	it('formats currency', () => {
		expect(formatMoney(12.5, 'USD')).toMatch(/12\.50/);
	});
});

describe('PDF builders', () => {
	it('builds an invoice PDF', async () => {
		const bytes = await buildInvoicePdf({
			fromName: 'Acme Co',
			toName: 'Client LLC',
			invoiceNumber: 'INV-1',
			issueDate: '2026-03-01',
			items: [{ description: 'Design', quantity: 2, unitPrice: 100 }]
		});
		expect(bytes.byteLength).toBeGreaterThan(500);
		expect(String.fromCharCode(...bytes.slice(0, 5))).toBe('%PDF-');
	});

	it('builds a receipt PDF', async () => {
		const bytes = await buildReceiptPdf({
			businessName: 'Corner Shop',
			receiptNumber: 'R-9',
			date: '2026-03-02',
			items: [{ description: 'Coffee', quantity: 1, unitPrice: 4.5 }]
		});
		expect(bytes.byteLength).toBeGreaterThan(400);
		expect(String.fromCharCode(...bytes.slice(0, 5))).toBe('%PDF-');
	});

	it('builds an expense report PDF', async () => {
		const bytes = await buildExpenseReportPdf({
			title: 'March expenses',
			employeeName: 'Alex',
			expenses: [
				{ date: '2026-03-01', category: 'Travel', description: 'Train', amount: 42 }
			]
		});
		expect(bytes.byteLength).toBeGreaterThan(400);
		expect(String.fromCharCode(...bytes.slice(0, 5))).toBe('%PDF-');
	});

	it('rejects empty invoices', async () => {
		await expect(
			buildInvoicePdf({
				fromName: 'A',
				toName: 'B',
				invoiceNumber: '1',
				issueDate: '2026-01-01',
				items: []
			})
		).rejects.toThrow(/line item/);
	});
});
