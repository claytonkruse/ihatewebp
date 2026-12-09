<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Button } from '$lib/components/ui/button';
	import {
		formatHsl,
		formatOklch,
		formatRgb,
		hslToRgb,
		oklchToRgb,
		parseHex,
		rgbToHex,
		rgbToHsl,
		rgbToOklch,
		normalizeRgb,
		type RGB
	} from '$lib/design/color';

	let hex = $state('#3b82f6');
	let r = $state(59);
	let g = $state(130);
	let b = $state(246);
	let h = $state(217.2);
	let s = $state(91.2);
	let l = $state(59.8);
	let ol = $state(62.79);
	let oc = $state(0.1403);
	let oh = $state(254.98);
	let source = $state<'hex' | 'rgb' | 'hsl' | 'oklch'>('hex');

	function round(n: number, digits: number): number {
		const f = 10 ** digits;
		return Math.round(n * f) / f;
	}

	function applyRgb(rgb: RGB, from: typeof source) {
		source = from;
		r = rgb.r;
		g = rgb.g;
		b = rgb.b;
		hex = rgbToHex(rgb);
		const hsl = rgbToHsl(rgb);
		h = round(hsl.h, 1);
		s = round(hsl.s, 1);
		l = round(hsl.l, 1);
		const oklch = rgbToOklch(rgb);
		ol = round(oklch.l, 2);
		oc = round(oklch.c, 4);
		oh = round(oklch.h, 2);
	}

	function fromHex() {
		const rgb = parseHex(hex);
		if (rgb) applyRgb(rgb, 'hex');
	}

	function fromRgb() {
		applyRgb(normalizeRgb(r, g, b), 'rgb');
	}

	function fromHsl() {
		applyRgb(hslToRgb({ h: Number(h), s: Number(s), l: Number(l) }), 'hsl');
	}

	function fromOklch() {
		applyRgb(oklchToRgb({ l: Number(ol), c: Number(oc), h: Number(oh) }), 'oklch');
	}

	const preview = $derived(hex);
	const rgbCss = $derived(formatRgb({ r, g, b }));
	const hslCss = $derived(formatHsl({ h, s, l }));
	const oklchCss = $derived(formatOklch({ l: ol, c: oc, h: oh }));

	async function copy(text: string) {
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			/* ignore */
		}
	}

	const faqItems = [
		{
			q: 'Which color formats are supported?',
			a: 'HEX, RGB, HSL, and OKLCH. Changing any field updates the others.'
		},
		{
			q: 'Is my palette uploaded?',
			a: 'No. Color values stay in your browser and are never sent to a server.'
		}
	];
</script>

<svelte:head>
	<title>Convert HEX RGB HSL OKLCH Colors - iHATEWebP</title>
	<meta
		name="description"
		content="Convert colors between HEX, RGB, HSL, and OKLCH in your browser. Free, private, no upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Color Converter</h1>
	<p>Convert between HEX, RGB, HSL, and OKLCH with a live preview.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div
	class="mx-auto mb-4 h-24 w-full max-w-md rounded-lg border"
	style:background={preview}
	aria-label="Color preview"
></div>

<div class="mx-auto grid max-w-md gap-4 text-left">
	<div>
		<Label for="hex">HEX</Label>
		<div class="flex gap-2">
			<Input id="hex" bind:value={hex} oninput={fromHex} class="font-mono" />
			<Button variant="outline" onclick={() => copy(hex)}>Copy</Button>
		</div>
	</div>

	<div>
		<Label>RGB</Label>
		<div class="grid grid-cols-3 gap-2">
			<Input type="number" min="0" max="255" bind:value={r} oninput={fromRgb} />
			<Input type="number" min="0" max="255" bind:value={g} oninput={fromRgb} />
			<Input type="number" min="0" max="255" bind:value={b} oninput={fromRgb} />
		</div>
		<div class="mt-1 flex items-center justify-between gap-2">
			<code class="text-sm text-muted-foreground">{rgbCss}</code>
			<Button variant="outline" size="sm" onclick={() => copy(rgbCss)}>Copy</Button>
		</div>
	</div>

	<div>
		<Label>HSL (h, s%, l%)</Label>
		<div class="grid grid-cols-3 gap-2">
			<Input type="number" step="0.1" bind:value={h} oninput={fromHsl} />
			<Input type="number" step="0.1" bind:value={s} oninput={fromHsl} />
			<Input type="number" step="0.1" bind:value={l} oninput={fromHsl} />
		</div>
		<div class="mt-1 flex items-center justify-between gap-2">
			<code class="text-sm text-muted-foreground">{hslCss}</code>
			<Button variant="outline" size="sm" onclick={() => copy(hslCss)}>Copy</Button>
		</div>
	</div>

	<div>
		<Label>OKLCH (L%, C, H)</Label>
		<div class="grid grid-cols-3 gap-2">
			<Input type="number" step="0.01" bind:value={ol} oninput={fromOklch} />
			<Input type="number" step="0.0001" bind:value={oc} oninput={fromOklch} />
			<Input type="number" step="0.01" bind:value={oh} oninput={fromOklch} />
		</div>
		<div class="mt-1 flex items-center justify-between gap-2">
			<code class="text-sm text-muted-foreground">{oklchCss}</code>
			<Button variant="outline" size="sm" onclick={() => copy(oklchCss)}>Copy</Button>
		</div>
	</div>
</div>

<ToolFaq items={faqItems} />
