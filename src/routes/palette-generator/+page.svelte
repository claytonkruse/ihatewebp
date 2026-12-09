<script lang="ts">
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Button } from '$lib/components/ui/button';
	import { parseHex, rgbToHex } from '$lib/design/color';
	import { generatePalette, type PaletteHarmony } from '$lib/design/palette';

	const harmonies: { id: PaletteHarmony; label: string }[] = [
		{ id: 'complementary', label: 'Complementary' },
		{ id: 'analogous', label: 'Analogous' },
		{ id: 'triadic', label: 'Triadic' },
		{ id: 'split-complementary', label: 'Split complementary' },
		{ id: 'tetradic', label: 'Tetradic' },
		{ id: 'shades', label: 'Shades' },
		{ id: 'tints', label: 'Tints' }
	];

	let hex = $state('#3b82f6');
	let harmony = $state<PaletteHarmony>('analogous');

	const base = $derived(parseHex(hex) ?? { r: 59, g: 130, b: 246 });
	const swatches = $derived(generatePalette(base, harmony));

	async function copy(text: string) {
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			/* ignore */
		}
	}

	async function copyAll() {
		await copy(swatches.map((s) => s.hex).join('\n'));
	}
</script>

<svelte:head>
	<title>Palette Generator - iHATEWebP</title>
	<meta
		name="description"
		content="Build a color scheme from one color: complementary, analogous, triadic, and more."
	/>
	<meta name="keywords" content="palette,color scheme,complementary,analogous,triadic" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Palette Generator</h1>
	<p>Pick a base color and a harmony to build a palette.</p>
</hgroup>

<br />
<div class="mx-auto max-w-lg space-y-4 text-left">
	<div>
		<Label for="base">Base color</Label>
		<div class="flex gap-2">
			<Input id="base-color" type="color" value={rgbToHex(base)} oninput={(e) => (hex = e.currentTarget.value)} class="h-10 w-16 p-1" />
			<Input id="base" bind:value={hex} class="font-mono" />
		</div>
	</div>

	<div class="flex flex-wrap justify-center gap-1">
		{#each harmonies as h (h.id)}
			<Button
				size="sm"
				variant={harmony === h.id ? 'default' : 'outline'}
				onclick={() => (harmony = h.id)}>{h.label}</Button
			>
		{/each}
	</div>

	<ul class="grid gap-2 sm:grid-cols-2">
		{#each swatches as swatch (swatch.label + swatch.hex)}
			<li class="overflow-hidden rounded border">
				<div class="h-16" style:background={swatch.hex}></div>
				<div class="flex items-center justify-between gap-2 p-2">
					<div>
						<p class="text-sm font-medium">{swatch.label}</p>
						<code class="text-xs text-muted-foreground">{swatch.hex}</code>
					</div>
					<Button size="sm" variant="outline" onclick={() => copy(swatch.hex)}>Copy</Button>
				</div>
			</li>
		{/each}
	</ul>

	<div class="flex justify-center">
		<Button onclick={copyAll}>Copy all HEX</Button>
	</div>
</div>
