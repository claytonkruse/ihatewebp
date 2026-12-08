<script lang="ts">
	import { Button } from './ui/button';
	import { Label } from './ui/label';
	import { ImageUtils } from '$lib/imageUtils';
	import CopyIcon from '@lucide/svelte/icons/copy';

	const AUTO_COPY_KEY = 'autoCopy';

	let { dataURL }: { dataURL: string } = $props();

	let autoCopy = $state(readAutoCopy());
	let status = $state('');

	function readAutoCopy(): boolean {
		try {
			return localStorage.getItem(AUTO_COPY_KEY) === 'true';
		} catch {
			return false;
		}
	}

	function setAutoCopy(value: boolean) {
		autoCopy = value;
		try {
			localStorage.setItem(AUTO_COPY_KEY, String(value));
		} catch {
			// Storage can be unavailable. The setting then lasts until the page is reloaded.
		}
	}

	async function copy() {
		if (!dataURL) return;
		try {
			await ImageUtils.copy(dataURL);
			status = 'Copied to clipboard.';
		} catch {
			status = 'The browser blocked the copy. Use Copy Image to try again.';
		}
	}

	// Copies each new result once it is ready. Browsers may refuse this when the page
	// has no recent click, in which case the status line says so.
	$effect(() => {
		if (autoCopy && dataURL) copy();
	});
</script>

<div class="flex flex-col items-center gap-1">
	<Button variant="outline" class="gap-1" disabled={!dataURL} onclick={copy}
		><CopyIcon /> Copy Image</Button
	>
	<Label class="font-normal">
		<input
			type="checkbox"
			checked={autoCopy}
			onchange={(e) => setAutoCopy(e.currentTarget.checked)}
		/>
		Copy automatically when the image changes
	</Label>
	{#if status}
		<p class="text-sm text-muted-foreground" role="status">{status}</p>
	{/if}
</div>
