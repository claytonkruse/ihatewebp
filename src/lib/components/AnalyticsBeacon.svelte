<script lang="ts">
	/**
	 * First-party pageview beacon. Sends allowlisted paths only; no cookies,
	 * no fingerprinting, no file metadata. Failures are silent.
	 */
	import { browser } from '$app/environment';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { env } from '$env/dynamic/public';
	import { onMount } from 'svelte';
	import { resolveAnalyticsPublicConfig } from '$lib/analyticsConfig';
	import { canonicalPath } from '$lib/seoPaths';

	const config = resolveAnalyticsPublicConfig(env);
	let lastSent = '';

	function send(pathname: string) {
		if (!browser || !config.collectEnabled) return;
		const path = canonicalPath(pathname);
		if (!path || path === lastSent) return;
		lastSent = path;

		const body = JSON.stringify({ event: 'pageview', path });
		const url = '/api/analytics/collect';

		try {
			if (navigator.sendBeacon) {
				const blob = new Blob([body], { type: 'application/json' });
				navigator.sendBeacon(url, blob);
				return;
			}
		} catch {
			// fall through to fetch
		}

		void fetch(url, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body,
			credentials: 'omit',
			keepalive: true
		}).catch(() => {
			/* ignore */
		});
	}

	onMount(() => {
		send(page.url.pathname);
	});

	afterNavigate((nav) => {
		const pathname = nav.to?.url.pathname;
		if (pathname) send(pathname);
	});
</script>
