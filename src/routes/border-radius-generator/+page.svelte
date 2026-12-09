<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { Label } from '$lib/components/ui/label';
	import { Button } from '$lib/components/ui/button';
	import { Slider } from '$lib/components/ui/slider';
	import { buildBorderRadiusCss } from '$lib/design/cssGenerators';

	let linked = $state(true);
	let tl = $state(16);
	let tr = $state(16);
	let br = $state(16);
	let bl = $state(16);
	let unit = $state<'px' | '%' | 'rem'>('px');

	$effect(() => {
		if (linked) {
			tr = tl;
			br = tl;
			bl = tl;
		}
	});

	const css = $derived(buildBorderRadiusCss({ tl, tr, br, bl, unit }));
	const max = $derived(unit === '%' ? 50 : 100);

	async function copy() {
		try {
			await navigator.clipboard.writeText(`border-radius: ${css};`);
		} catch {
			/* ignore */
		}
	}

	const faqItems = [
		{
			q: 'Can I edit corners independently?',
			a: 'Yes. Unlink the corners to set each radius on its own.'
		},
		{ q: 'Does this upload anything?', a: 'No. The preview and CSS stay on your device.' }
	];
</script>

<svelte:head>
	<title>CSS Border Radius Generator - iHATEWebP</title>
	<meta
		name="description"
		content="Shape CSS border-radius corners visually and copy the code. Free, private, in your browser."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Border Radius Generator</h1>
	<p>Set each corner (or keep them linked) and copy the border-radius CSS.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div class="mx-auto mb-6 flex h-48 w-full max-w-lg items-center justify-center">
	<div
		class="h-36 w-56 border-2 border-primary bg-secondary"
		style:border-radius={css}
		aria-label="Border radius preview"
	></div>
</div>

<div class="mx-auto max-w-md space-y-4 text-left">
	<div class="flex flex-wrap justify-center gap-2">
		{#each ['px', '%', 'rem'] as u (u)}
			<Button variant={unit === u ? 'default' : 'outline'} onclick={() => (unit = u as typeof unit)}
				>{u}</Button
			>
		{/each}
	</div>

	<Label class="flex items-center gap-2 font-normal">
		<input type="checkbox" bind:checked={linked} />
		Link all corners
	</Label>

	{#if linked}
		<div>
			<Label>Radius: {tl}{unit}</Label>
			<Slider type="single" min={0} {max} step={1} bind:value={tl} />
		</div>
	{:else}
		<div>
			<Label>Top left: {tl}{unit}</Label>
			<Slider type="single" min={0} {max} step={1} bind:value={tl} />
		</div>
		<div>
			<Label>Top right: {tr}{unit}</Label>
			<Slider type="single" min={0} {max} step={1} bind:value={tr} />
		</div>
		<div>
			<Label>Bottom right: {br}{unit}</Label>
			<Slider type="single" min={0} {max} step={1} bind:value={br} />
		</div>
		<div>
			<Label>Bottom left: {bl}{unit}</Label>
			<Slider type="single" min={0} {max} step={1} bind:value={bl} />
		</div>
	{/if}

	<div class="flex justify-center">
		<Button onclick={copy}>Copy CSS</Button>
	</div>
	<pre class="overflow-x-auto rounded border bg-muted p-3 text-sm"><code>border-radius: {css};</code
		></pre>
</div>

<ToolFaq items={faqItems} />
