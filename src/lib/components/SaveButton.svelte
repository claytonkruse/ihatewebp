<script lang="ts">
	import { Button } from './ui/button';
	import { Save } from '$lib/icons';
	import { ImageUtils } from '$lib/imageUtils';
	import Check from '@lucide/svelte/icons/check';

	type Props = {
		/** Saved under `filename`. Not needed when `onsave` or a submit type does the saving. */
		dataURL?: string;
		filename?: string;
		/** The word in "Save {thing}". */
		thing?: string;
		/** Replaces the whole label, for example "Save All". */
		label?: string;
		/** Runs instead of saving `dataURL`. Return true to show "Saved!" afterwards. */
		onsave?: () => unknown;
		disabled?: boolean;
		/** Disables the button and shows `busyLabel` while work is going on. */
		busy?: boolean;
		busyLabel?: string;
		/** Use 'submit' inside a form that does the saving. */
		type?: 'button' | 'submit';
		variant?: 'primary' | 'outline';
		size?: 'default' | 'sm';
	};

	let {
		dataURL,
		filename = 'download',
		thing = 'Image',
		label,
		onsave,
		disabled = false,
		busy = false,
		busyLabel = 'Working...',
		type = 'button',
		variant = 'primary',
		size = 'default'
	}: Props = $props();

	let saved = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	const text = $derived(label ?? `Save ${thing}`);
	const blocked = $derived(disabled || busy || (type === 'button' && !onsave && !dataURL));

	async function onclick() {
		if (blocked || type === 'submit') return;
		if (onsave) {
			// A callback does its own work and may fail, so only a result of true counts as saved.
			if ((await onsave()) !== true) return;
		} else if (dataURL) {
			ImageUtils.save(dataURL, filename);
		}
		saved = true;
		clearTimeout(timer);
		timer = setTimeout(() => (saved = false), 1500);
	}
</script>

<Button
	{type}
	{size}
	{onclick}
	disabled={blocked}
	variant={variant === 'outline' ? 'outline' : 'default'}
	class="gap-1 transition-transform active:scale-95 {variant === 'primary'
		? 'bg-green-700 text-primary-foreground'
		: ''}"
>
	{#if busy}
		{busyLabel}
	{:else if saved}
		<Check class="animate-in zoom-in-50" /> Saved!
	{:else}
		<Save /> {text}
	{/if}
</Button>
