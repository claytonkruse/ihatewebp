export type Compounding = 'annually' | 'semiannually' | 'quarterly' | 'monthly' | 'daily';

const FREQ: Record<Compounding, number> = {
	annually: 1,
	semiannually: 2,
	quarterly: 4,
	monthly: 12,
	daily: 365
};

export type CompoundInput = {
	principal: number;
	annualRatePercent: number;
	years: number;
	compounding: Compounding;
	contributionPerPeriod?: number;
};

export type CompoundResult = {
	futureValue: number;
	totalContributions: number;
	interestEarned: number;
	periods: number;
	ratePerPeriod: number;
};

/** Compound interest with optional recurring contribution at each compounding period. */
export function calculateCompoundInterest(input: CompoundInput): CompoundResult | null {
	const { principal, annualRatePercent, years, compounding } = input;
	const contribution = input.contributionPerPeriod ?? 0;
	if (
		!Number.isFinite(principal) ||
		!Number.isFinite(annualRatePercent) ||
		!Number.isFinite(years) ||
		!Number.isFinite(contribution) ||
		principal < 0 ||
		years < 0
	) {
		return null;
	}

	const n = FREQ[compounding];
	const r = annualRatePercent / 100 / n;
	const periods = Math.round(years * n);

	let balance = principal;
	for (let i = 0; i < periods; i++) {
		balance = balance * (1 + r) + contribution;
	}

	const totalContributions = principal + contribution * periods;
	return {
		futureValue: balance,
		totalContributions,
		interestEarned: balance - totalContributions,
		periods,
		ratePerPeriod: r
	};
}

export function formatMoney(n: number, currency = 'USD'): string {
	try {
		return new Intl.NumberFormat(undefined, {
			style: 'currency',
			currency,
			maximumFractionDigits: 2
		}).format(n);
	} catch {
		return n.toFixed(2);
	}
}

export { FREQ as COMPOUNDING_FREQ };
