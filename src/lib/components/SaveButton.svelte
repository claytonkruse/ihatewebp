<script lang="ts">
	import { Button } from './ui/button';
	import { Save } from '$lib/icons';
	import { ImageUtils } from '$lib/imageUtils';
	import Check from '@lucide/svelte/icons/check';
	let { dataURL, thing = 'Image', filename, promise = new Promise(() => {}) } = $props();

	let saved = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	function onclick() {
		if (!dataURL) return;
		ImageUtils.save(dataURL, filename);
		saved = true;
		clearTimeout(timer);
		timer = setTimeout(() => (saved = false), 1500);
	}
</script>

<Button
	{onclick}
	disabled={!dataURL}
	class="gap-1 bg-green-700 text-primary-foreground transition-transform active:scale-95"
	>{#if saved}<Check class="animate-in zoom-in-50" /> Saved!{:else}<Save /> Save {thing}{/if}</Button
>
