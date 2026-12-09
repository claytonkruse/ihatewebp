import { describe, expect, it } from 'vitest';
import { canonicalPath, collectIndexablePaths } from './seoPaths';

describe('seo path helpers', () => {
	it('normalizes canonical paths', () => {
		expect(canonicalPath('/letterbox/?w=1&h=1')).toBe('/letterbox/');
		expect(canonicalPath('/about')).toBe('/about/');
		expect(canonicalPath('/')).toBe('/');
	});

	it('lists indexable paths without redirect hubs', () => {
		const paths = collectIndexablePaths([
			'/compress/',
			'/convert/png/',
			'/letterbox/?w=1&h=1',
			'/password-generators/'
		]);
		expect(paths[0]).toBe('/');
		expect(paths).toContain('/about/');
		expect(paths).toContain('/analytics/');
		expect(paths).not.toContain('/privacy/');
		expect(paths).toContain('/compress/');
		expect(paths).toContain('/convert/png/');
		expect(paths).toContain('/letterbox/');
		expect(paths).toContain('/password-generators/passphrase/');
		expect(paths).not.toContain('/password-generators/');
		expect(paths.every((path) => path === '/' || path.endsWith('/'))).toBe(true);
		expect(new Set(paths).size).toBe(paths.length);
	});
});
