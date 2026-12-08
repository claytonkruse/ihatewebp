<script lang="ts">
	import * as Card from '$lib/components/ui/card/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Slider } from '$lib/components/ui/slider';

	import GeneratedList from './GeneratedList.svelte';
	import { generatePassword } from './utilts';
	import { loadPrefs, savePrefs } from './prefs';

	const PREFS_KEY = 'password-generators:pin';
	const prefs = loadPrefs(PREFS_KEY, { count: 1, length: 4 });

	let count = $state(prefs.count);
	let length = $state(prefs.length);
	let regenerateKey = $state(0);

	$effect(() => {
		savePrefs(PREFS_KEY, { count, length });
	});

	let pins = $derived.by(() => {
		void regenerateKey;
		return Array.from({ length: count }, () => generatePassword(length, '0123456789'));
	});

	function regenerate() {
		regenerateKey++;
	}
</script>

<Card.Root>
	<Card.Header>
		<Card.Title>PIN</Card.Title>
		<Card.Description>
			<p>Generate a numeric PIN.</p>
			<p>Do not use this for secure applications, as PINs are vulnerable to brute-force attacks.</p>
		</Card.Description>
	</Card.Header>
	<Card.Content class="grid gap-6">
		<div class="grid gap-3">
			<Label for="tabs-demo-name">
				Length
				<Slider id="tabs-demo-name" type="single" bind:value={length} min={4} max={10} step={1} />
				{length}
			</Label>
		</div>

		<div class="grid gap-3">
			<Label for="pin-count">
				Count
				<Slider id="pin-count" type="single" bind:value={count} min={1} max={10} step={1} />
				{count}
			</Label>
		</div>
	</Card.Content>
	<Card.Footer class="block text-left">
		<GeneratedList values={pins} onRegenerate={regenerate} />
	</Card.Footer>
</Card.Root>
