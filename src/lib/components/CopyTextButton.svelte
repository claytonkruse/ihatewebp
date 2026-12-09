<script lang="ts">
	import { Button } from '$lib/components/ui/button';

	let {
		text,
		label = 'Copy',
		disabled = false
	}: {
		text: string;
		label?: string;
		disabled?: boolean;
	} = $props();

	let status = $state('');

	async function copy() {
		if (!text) return;
		try {
			await navigator.clipboard.writeText(text);
			status = 'Copied.';
		} catch {
			status = 'Copy failed.';
		}
	}
</script>

<div class="inline-flex flex-col items-center gap-1">
	<Button variant="outline" {disabled} onclick={copy}>{label}</Button>
	{#if status}
		<p class="text-sm text-muted-foreground" role="status">{status}</p>
	{/if}
</div>
