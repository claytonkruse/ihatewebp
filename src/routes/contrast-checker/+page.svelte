<script lang="ts">
	import ToolFaq from '$lib/components/ToolFaq.svelte';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { parseHex, rgbToHex, type RGB } from '$lib/design/color';
	import { evaluateContrast, formatRatio } from '$lib/design/contrast';

	let fgHex = $state('#111827');
	let bgHex = $state('#ffffff');

	const fg = $derived(parseHex(fgHex) ?? ({ r: 17, g: 24, b: 39 } satisfies RGB));
	const bg = $derived(parseHex(bgHex) ?? ({ r: 255, g: 255, b: 255 } satisfies RGB));
	const result = $derived(evaluateContrast(fg, bg));

	function badge(level: string) {
		if (level === 'AAA') return 'bg-green-700 text-white';
		if (level === 'AA') return 'bg-emerald-600 text-white';
		return 'bg-destructive text-destructive-foreground';
	}

	const faqItems = [
		{
			q: 'What do AA and AAA mean?',
			a: 'They are WCAG 2 contrast levels. AAA is stricter than AA for normal and large text.'
		},
		{ q: 'Are colors sent to a server?', a: 'No. Ratios are calculated locally in your browser.' }
	];
</script>

<svelte:head>
	<title>WCAG Contrast Checker - iHATEWebP</title>
	<meta
		name="description"
		content="Check text and background contrast against WCAG 2 AA and AAA in your browser. No upload."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Contrast Checker</h1>
	<p>Check foreground and background contrast against WCAG 2 AA and AAA thresholds.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<div
	class="mx-auto mb-6 max-w-lg rounded-lg border p-8"
	style:background={rgbToHex(bg)}
	style:color={rgbToHex(fg)}
>
	<p class="text-3xl font-bold">Large sample text</p>
	<p class="mt-2 text-base">Normal body text for reading contrast.</p>
</div>

<div class="mx-auto grid max-w-md gap-4 text-left">
	<div>
		<Label for="fg">Foreground</Label>
		<div class="flex gap-2">
			<Input id="fg-color" type="color" bind:value={fgHex} class="h-10 w-16 p-1" />
			<Input id="fg" bind:value={fgHex} class="font-mono" />
		</div>
	</div>
	<div>
		<Label for="bg">Background</Label>
		<div class="flex gap-2">
			<Input id="bg-color" type="color" bind:value={bgHex} class="h-10 w-16 p-1" />
			<Input id="bg" bind:value={bgHex} class="font-mono" />
		</div>
	</div>

	<p class="text-center text-2xl font-bold">{formatRatio(result.ratio)}</p>

	<ul class="space-y-2">
		<li class="flex items-center justify-between rounded border px-3 py-2">
			<span>Normal text</span>
			<span class={`rounded px-2 py-0.5 text-sm font-semibold ${badge(result.normal)}`}
				>{result.normal.toUpperCase()}</span
			>
		</li>
		<li class="flex items-center justify-between rounded border px-3 py-2">
			<span>Large text</span>
			<span class={`rounded px-2 py-0.5 text-sm font-semibold ${badge(result.large)}`}
				>{result.large.toUpperCase()}</span
			>
		</li>
		<li class="flex items-center justify-between rounded border px-3 py-2">
			<span>UI components</span>
			<span class={`rounded px-2 py-0.5 text-sm font-semibold ${badge(result.ui)}`}
				>{result.ui === 'fail' ? 'FAIL' : 'AA'}</span
			>
		</li>
	</ul>
</div>

<ToolFaq items={faqItems} />
