<script lang="ts">
	import * as Card from '$lib/components/ui/card/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Slider } from '$lib/components/ui/slider/index.js';
	import { Switch } from '$lib/components/ui/switch/index.js';

	import GeneratedList from './GeneratedList.svelte';
	import { generatePassword } from './utilts';
	import { loadPrefs, savePrefs } from './prefs';

	const PREFS_KEY = 'password-generators:passcode';
	const prefs = loadPrefs(PREFS_KEY, {
		count: 1,
		lowercase: true,
		uppercase: false,
		numbers: false,
		specialChars: false,
		passwordLength: 30
	});

	let count = $state(prefs.count);
	let lowercase = $state(prefs.lowercase);
	let uppercase = $state(prefs.uppercase);
	let numbers = $state(prefs.numbers);
	let specialChars = $state(prefs.specialChars);
	let passwordLength = $state(prefs.passwordLength);
	let lowercaseClicked = $state<boolean>(false);
	let regenerateKey = $state(0);

	$effect(() => {
		savePrefs(PREFS_KEY, { count, lowercase, uppercase, numbers, specialChars, passwordLength });
	});

	$effect(() => {
		if (!(lowercase || uppercase || numbers || specialChars)) {
			if (lowercaseClicked) {
				uppercase = true;
			} else {
				lowercase = true;
			}
		}
		lowercaseClicked = false;
	});

	const lowercaseChars = 'abcdefghijklmnopqrstuvwxyz';
	const uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
	const numberChars = '0123456789';
	const specialCharList = '!@#$%^&*()_+~|}{[]:;?><,./\\-=';
	const reasonableChars = lowercaseChars + uppercaseChars + numberChars + specialCharList;
	let charPool = $derived(
		[
			...new Set(
				'' +
					(lowercase ? lowercaseChars : '') +
					(uppercase ? uppercaseChars : '') +
					(numbers ? numberChars : '') +
					(specialChars ? specialCharList : '')
			)
		].join('')
	);

	let passwords = $derived.by(() => {
		void regenerateKey;
		return Array.from({ length: count }, () => generatePassword(passwordLength, charPool));
	});

	function evalPass(p: string) {
		const L = p.length;
		if (L === 0) return 0;

		const R = charPool.length;

		// Apply the mathematical formula: H = L * log2(R)
		// Note: Math.log2(R) calculates the log base 2 of R
		const H = Math.floor(L * Math.log2(R));

		return H;
	}

	let entropy = $derived(evalPass(passwords[0] ?? ''));

	function regenerate() {
		regenerateKey++;
	}
</script>

<Card.Root>
	<Card.Header>
		<Card.Title>Password</Card.Title>
		<Card.Description>Generate a traditional password.</Card.Description>
	</Card.Header>
	<Card.Content class="grid gap-6">
		<div class="grid gap-2">
			<div class="flex gap-3">
				<Label for="length">Length</Label>
				<Input type="number" min="1" max="100" id="length" bind:value={passwordLength} />
			</div>

			<div class="flex gap-3">
				<Switch id="lowercase" bind:checked={lowercase} onclick={() => (lowercaseClicked = true)} />
				<Label for="lowercase">Include Lowercase Letters</Label>
			</div>

			<div class="flex gap-3">
				<Switch id="uppercase" bind:checked={uppercase} />
				<Label for="uppercase">Include Uppercase Letters</Label>
			</div>

			<div class="flex gap-3">
				<Switch id="numbers" bind:checked={numbers} />
				<Label for="numbers">Include Numbers</Label>
			</div>

			<div class="flex gap-3">
				<Switch id="special_chars" bind:checked={specialChars} />
				<Label for="special_chars">Special Characters</Label>
			</div>

			<div class="grid gap-3">
				<Label for="count">
					<span class="text-nowrap">Count</span>
					<Slider type="single" id="count" bind:value={count} min={1} max={10} step={1} />
					{count}
				</Label>
			</div>
		</div>

		<!-- {#if specialChars}
			<div class="grid gap-2">
				<Label for="special_chars">Additional Characters</Label>
				<Input id="special_chars" type="text" />
			</div>
		{/if} -->
	</Card.Content>
	<Card.Footer class="block text-left">
		<GeneratedList values={passwords} onRegenerate={regenerate} />
		<small
			>Entropy: <span class:text-pink-300={entropy < 80} class:text-green-700={entropy > 128}
				>{entropy}</span
			> (&gt;128 is good)</small
		>
	</Card.Footer>
</Card.Root>
