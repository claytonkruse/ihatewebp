import { describe, expect, it } from 'vitest';
import { calculateCompoundInterest } from './compoundInterest';

describe('compoundInterest', () => {
	it('grows principal with annual compounding', () => {
		const result = calculateCompoundInterest({
			principal: 1000,
			annualRatePercent: 10,
			years: 1,
			compounding: 'annually'
		});
		expect(result?.futureValue).toBeCloseTo(1100, 5);
		expect(result?.interestEarned).toBeCloseTo(100, 5);
	});

	it('includes recurring contributions', () => {
		const result = calculateCompoundInterest({
			principal: 0,
			annualRatePercent: 0,
			years: 1,
			compounding: 'monthly',
			contributionPerPeriod: 100
		});
		expect(result?.futureValue).toBeCloseTo(1200, 5);
		expect(result?.totalContributions).toBeCloseTo(1200, 5);
	});
});
