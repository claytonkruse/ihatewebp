<script lang="ts">
	import * as Card from '$lib/components/ui/card/index.js';
	import * as Select from '$lib/components/ui/select/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Switch } from '$lib/components/ui/switch/index.js';
	import { Slider } from '$lib/components/ui/slider/index.js';

	import GeneratedList from './GeneratedList.svelte';
	import { loadPrefs, savePrefs } from './prefs';
	import wordlistRaw from './words.txt?raw';

	const wordSections: Record<string, string[]> = {};
	let currentSection = 'Base';
	for (const line of wordlistRaw.split('\n')) {
		const word = line.trim();
		if (!word) continue;
		if (word.startsWith('# ')) {
			currentSection = word.slice(2);
		} else {
			(wordSections[currentSection] ??= []).push(word);
		}
	}

	function pickRandomWords(count: number, pool: string[]): string[] {
		const words: string[] = [];
		const arr = new Uint32Array(count);
		crypto.getRandomValues(arr);
		for (let i = 0; i < count; i++) {
			words.push(pool[arr[i] % pool.length]);
		}
		return words;
	}

	const punctuationMarks = ['.', '?', '!'];

	function pickPunctuation(): string {
		const arr = new Uint8Array(1);
		crypto.getRandomValues(arr);
		return punctuationMarks[arr[0] % punctuationMarks.length];
	}

	type Capitalization = 'lowercase' | 'first_only' | 'first' | 'all' | 'uppercase';

	const capitalizationOptions = [
		{ value: 'first', label: 'First & Proper Nouns' },
		{ value: 'first_only', label: 'First Only' },
		{ value: 'all', label: 'Capitalize All' },
		{ value: 'uppercase', label: 'Uppercase' },
		{ value: 'lowercase', label: 'Lowercase' }
	];

	type PassphrasePick = { words: string[]; punctuation: string };

	function pickPassphrase(count: number, pool: string[]): PassphrasePick {
		return { words: pickRandomWords(count, pool), punctuation: pickPunctuation() };
	}

	function formatPassphrase(
		pick: PassphrasePick,
		cap: Capitalization,
		usePunctuation: boolean,
		separator: string
	): string {
		let words = pick.words;

		if (cap === 'lowercase' || cap === 'first_only') {
			words = words.map((w) => w.toLowerCase());
		} else if (cap === 'uppercase') {
			words = words.map((w) => w.toUpperCase());
		} else if (cap === 'all') {
			words = words.map((w) => w.charAt(0).toUpperCase() + w.slice(1));
		}

		let result = words.join(separator);

		if (cap === 'first' || cap === 'first_only') {
			result = result.charAt(0).toUpperCase() + result.slice(1);
		}

		if (usePunctuation) {
			result += pick.punctuation;
		}

		return result;
	}

	const separatorPresets = [
		{ label: 'Space', value: ' ' },
		{ label: '_', value: '_' },
		{ label: '-', value: '-' },
		{ label: ',', value: ',' },
		{ label: ';', value: ';' },
		{ label: 'None', value: '' }
	];

	const PREFS_KEY = 'password-generators:passphrase';
	const prefs = loadPrefs(PREFS_KEY, {
		count: 1,
		wordCount: 5,
		capitalization: 'first',
		wordSeparator: ' ',
		includePunctuation: true,
		includePokemon: false,
		includeMemes: false,
		otaku: false,
		includeTaboo: false
	});

	let count = $state(prefs.count);
	let wordCount = $state(prefs.wordCount);
	let capitalization = $state<Capitalization>(prefs.capitalization as Capitalization);
	let wordSeparator = $state(prefs.wordSeparator);
	let includePunctuation = $state(prefs.includePunctuation);
	let includePokemon = $state(prefs.includePokemon);
	let includeMemes = $state(prefs.includeMemes);
	let otaku = $state(prefs.otaku);
	let includeTaboo = $state(prefs.includeTaboo);
	let regenerateKey = $state(0);

	$effect(() => {
		savePrefs(PREFS_KEY, {
			count,
			wordCount,
			capitalization,
			wordSeparator,
			includePunctuation,
			includePokemon,
			includeMemes,
			otaku,
			includeTaboo
		});
	});

	const triggerContent = $derived(
		capitalizationOptions.find((o) => o.value === capitalization)?.label ?? 'Capitalization'
	);

	// Sections not listed here are always included; the rest are opt-in via toggles.
	let wordPool = $derived.by(() => {
		const optIn: Record<string, boolean> = {
			Pokemon: includePokemon,
			Meme: includeMemes,
			Otaku: otaku,
			Taboo: includeTaboo
		};
		const pool = Object.entries(wordSections)
			.filter(([name]) => !(name in optIn) || optIn[name])
			.flatMap(([, words]) => words);
		return [...new Set(pool)];
	});

	// Words and punctuation are only re-picked when the count, word count, word pool or
	// regenerate changes. Separator, capitalization and punctuation just reformat them.
	let picks = $derived.by(() => {
		void regenerateKey;
		return Array.from({ length: count }, () => pickPassphrase(wordCount, wordPool));
	});

	let passphrases = $derived(
		picks.map((pick) => formatPassphrase(pick, capitalization, includePunctuation, wordSeparator))
	);

	function setSeparator(value: string) {
		wordSeparator = value;
	}

	function evalEntropy(): number {
		return Math.floor(wordCount * Math.log2(wordPool.length));
	}

	let entropy = $derived(evalEntropy());

	function regenerate() {
		regenerateKey++;
	}
</script>

<Card.Root>
	<Card.Header>
		<Card.Title>Passphrase</Card.Title>
		<Card.Description>Generate a custom passphrase.</Card.Description>
	</Card.Header>
	<Card.Content class="grid gap-6">
		<div class="grid gap-2">
			<div class="grid gap-2">
				<Label for="word_separator">Word Separator</Label>
				<div class="flex flex-wrap gap-2 items-center">
					{#each separatorPresets as preset (preset.label)}
						<Button
							variant={wordSeparator === preset.value ? 'default' : 'outline'}
							size="sm"
							onclick={() => setSeparator(preset.value)}
						>
							{preset.label}
						</Button>
					{/each}
					<Input
						id="word_separator"
						type="text"
						bind:value={wordSeparator}
						placeholder="empty"
						class="max-w-20"
					/>
				</div>
			</div>

			<div class="mt-2 grid gap-3">
				<Label for="word_count">
					<span class="text-nowrap">Word Count</span>
					<Slider
						type="single"
						id="word_count"
						bind:value={wordCount}
						min={2}
						max={20}
						onValueChange={() => regenerate()}
					/>
					{wordCount}
				</Label>
			</div>

			<div class="flex gap-3 items-center">
				<Label>Capitalization</Label>
				<Select.Root type="single" bind:value={capitalization}>
					<Select.Trigger class="w-[180px]">
						{triggerContent}
					</Select.Trigger>
					<Select.Content>
						<Select.Group>
							{#each capitalizationOptions as option (option.value)}
								<Select.Item value={option.value} label={option.label}>
									{option.label}
								</Select.Item>
							{/each}
						</Select.Group>
					</Select.Content>
				</Select.Root>
			</div>

			<div class="flex gap-3">
				<Switch id="punctuation" bind:checked={includePunctuation} />
				<Label for="punctuation">Include Punctuation</Label>
			</div>

			<div class="flex gap-3">
				<Switch id="pokemon" bind:checked={includePokemon} onCheckedChange={() => regenerate()} />
				<Label for="pokemon">Include Pokemon</Label>
			</div>

			<div class="flex gap-3">
				<Switch id="memes" bind:checked={includeMemes} onCheckedChange={() => regenerate()} />
				<Label for="memes">Include Memes</Label>
			</div>

			<div class="flex gap-3">
				<Switch id="otaku" bind:checked={otaku} onCheckedChange={() => regenerate()} />
				<Label for="otaku">Otaku</Label>
			</div>

			<div class="flex gap-3">
				<Switch id="taboo" bind:checked={includeTaboo} onCheckedChange={() => regenerate()} />
				<Label for="taboo">Include Taboo</Label>
			</div>

			<div class="mt-2 grid gap-3">
				<Label for="count">
					<span class="text-nowrap">Count</span>
					<Slider
						type="single"
						id="count"
						bind:value={count}
						min={1}
						max={10}
						onValueChange={() => regenerate()}
					/>
					{count}
				</Label>
			</div>
		</div>
	</Card.Content>
	<Card.Footer class="block text-left">
		<GeneratedList values={passphrases} onRegenerate={regenerate} />
		<small>
			Entropy: <span class:text-pink-300={entropy < 80} class:text-green-700={entropy > 128}>
				{entropy}
			</span> (&gt;128 is good)
		</small>
	</Card.Footer>
</Card.Root>
