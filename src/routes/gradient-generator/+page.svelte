<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Button } from '$lib/components/ui/button';
	import { Slider } from '$lib/components/ui/slider';
	import {
		buildGradientCss,
		type GradientStop,
		type GradientType
	} from '$lib/design/cssGenerators';

	let type = $state<GradientType>('linear');
	let angle = $state(90);
	let stops = $state<GradientStop[]>([
		{ color: '#3b82f6', position: 0 },
		{ color: '#ec4899', position: 100 }
	]);

	const css = $derived(buildGradientCss(type, angle, stops));

	function addStop() {
		stops = [...stops, { color: '#22c55e', position: 50 }];
	}

	function removeStop(i: number) {
		if (stops.length <= 2) return;
		stops = stops.filter((_, idx) => idx !== i);
	}

	async function copy() {
		try {
			await navigator.clipboard.writeText(`background: ${css};`);
		} catch {
			/* ignore */
		}
	}

	const faqItems = [
		{
			q: 'Can I copy the CSS?',
			a: 'Yes. Use Copy to put a background declaration on your clipboard.'
		},
		{
			q: 'Does anything leave my device?',
			a: 'No. The generator runs entirely in your browser with no uploads.'
		}
	];
</script>

<svelte:head>
	<title>CSS Gradient Generator - iHATEWebP</title>
	<meta
		name="description"
		content="Build linear or radial CSS gradients with color stops and copy the code. Runs in your browser."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Gradient Generator</h1>
	<p>Build a CSS linear or radial gradient from color stops, then copy the snippet.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div
	class="mx-auto mb-4 h-40 w-full max-w-lg rounded-lg border"
	style:background={css}
	aria-label="Gradient preview"
></div>

<div class="mx-auto max-w-lg space-y-4 text-left">
	<div class="flex flex-wrap justify-center gap-2">
		<Button variant={type === 'linear' ? 'default' : 'outline'} onclick={() => (type = 'linear')}
			>Linear</Button
		>
		<Button variant={type === 'radial' ? 'default' : 'outline'} onclick={() => (type = 'radial')}
			>Radial</Button
		>
	</div>

	{#if type === 'linear'}
		<div>
			<Label>Angle: {angle}°</Label>
			<Slider type="single" min={0} max={360} step={1} bind:value={angle} />
		</div>
	{/if}

	{#each stops as stop, i (i)}
		<div class="flex flex-wrap items-end gap-2 rounded border p-2">
			<div>
				<Label for={`c-${i}`}>Color</Label>
				<Input id={`c-${i}`} type="color" bind:value={stop.color} class="h-10 w-16 p-1" />
			</div>
			<div class="min-w-24 flex-1">
				<Label for={`p-${i}`}>Position %</Label>
				<Input id={`p-${i}`} type="number" min="0" max="100" bind:value={stop.position} />
			</div>
			<Button variant="outline" disabled={stops.length <= 2} onclick={() => removeStop(i)}
				>Remove</Button
			>
		</div>
	{/each}

	<div class="flex justify-center gap-2">
		<Button variant="outline" onclick={addStop}>Add stop</Button>
		<Button onclick={copy}>Copy CSS</Button>
	</div>

	<pre class="overflow-x-auto rounded border bg-muted p-3 text-left text-sm"><code
			>background: {css};</code
		></pre>
</div>

<ToolFaq items={faqItems} />
