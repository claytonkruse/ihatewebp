<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Button } from '$lib/components/ui/button';
	import { Slider } from '$lib/components/ui/slider';
	import { buildBoxShadowCss } from '$lib/design/cssGenerators';
	import { parseHex } from '$lib/design/color';

	let offsetX = $state(4);
	let offsetY = $state(8);
	let blur = $state(16);
	let spread = $state(0);
	let hex = $state('#000000');
	let opacity = $state(40);
	let inset = $state(false);

	const color = $derived.by(() => {
		const rgb = parseHex(hex) ?? { r: 0, g: 0, b: 0 };
		const a = Math.round((opacity / 100) * 255)
			.toString(16)
			.padStart(2, '0');
		return `#${rgb.r.toString(16).padStart(2, '0')}${rgb.g.toString(16).padStart(2, '0')}${rgb.b.toString(16).padStart(2, '0')}${a}`;
	});

	const css = $derived(
		buildBoxShadowCss({
			offsetX,
			offsetY,
			blur,
			spread,
			color,
			inset
		})
	);

	async function copy() {
		try {
			await navigator.clipboard.writeText(`box-shadow: ${css};`);
		} catch {
			/* ignore */
		}
	}

	const faqItems = [
		{
			q: 'What CSS does this produce?',
			a: 'A standard box-shadow declaration you can paste into your stylesheet.'
		},
		{ q: 'Is this private?', a: 'Yes. No files or values are uploaded — it runs in your browser.' }
	];
</script>

<svelte:head>
	<title>CSS Box Shadow Generator - iHATEWebP</title>
	<meta
		name="description"
		content="Tune offset, blur, spread, and color to generate a CSS box-shadow. Free in your browser."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">CSS Shadow Generator</h1>
	<p>Adjust offset, blur, spread, and color, then copy the box-shadow rule.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div
	class="mx-auto mb-6 flex h-48 w-full max-w-lg items-center justify-center rounded-lg border bg-muted/40"
>
	<div
		class="h-24 w-40 rounded-lg bg-background"
		style:box-shadow={css}
		aria-label="Shadow preview"
	></div>
</div>

<div class="mx-auto max-w-md space-y-4 text-left">
	<div>
		<Label>Offset X: {offsetX}px</Label>
		<Slider type="single" min={-50} max={50} step={1} bind:value={offsetX} />
	</div>
	<div>
		<Label>Offset Y: {offsetY}px</Label>
		<Slider type="single" min={-50} max={50} step={1} bind:value={offsetY} />
	</div>
	<div>
		<Label>Blur: {blur}px</Label>
		<Slider type="single" min={0} max={80} step={1} bind:value={blur} />
	</div>
	<div>
		<Label>Spread: {spread}px</Label>
		<Slider type="single" min={-40} max={40} step={1} bind:value={spread} />
	</div>
	<div>
		<Label for="shadow-color">Color</Label>
		<div class="flex gap-2">
			<Input id="shadow-color" type="color" bind:value={hex} class="h-10 w-16 p-1" />
			<Input bind:value={hex} class="font-mono" />
		</div>
	</div>
	<div>
		<Label>Opacity: {opacity}%</Label>
		<Slider type="single" min={0} max={100} step={1} bind:value={opacity} />
	</div>
	<Label class="flex items-center gap-2 font-normal">
		<input type="checkbox" bind:checked={inset} />
		Inset shadow
	</Label>

	<div class="flex justify-center">
		<Button onclick={copy}>Copy CSS</Button>
	</div>
	<pre class="overflow-x-auto rounded border bg-muted p-3 text-sm"><code>box-shadow: {css};</code
		></pre>
</div>

<ToolFaq items={faqItems} />
