<script lang="ts">
	import * as Card from '$lib/components/ui/card/index.js';
	import * as Select from '$lib/components/ui/select/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Switch } from '$lib/components/ui/switch/index.js';
	import { Slider } from '$lib/components/ui/slider/index.js';
	import LockIcon from '@lucide/svelte/icons/lock';
	import LockOpenIcon from '@lucide/svelte/icons/lock-open';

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

	// One pool entry is picked per call. An entry can hold several words, such as "ab initio".
	function pickRandomEntry(pool: string[]): string {
		const arr = new Uint32Array(1);
		crypto.getRandomValues(arr);
		return pool[arr[0] % pool.length];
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

	// A pick is one choice from the pool. It can hold several words. Locked picks keep
	// their value when the passphrase is regenerated.
	type Pick = { entry: string; locked: boolean };
	type Passphrase = { picks: Pick[]; punctuation: string };

	// Each pick adds one word per space in its entry. "ab initio" adds two words.
	const wordsIn = (entry: string) => entry.split(' ').length;

	// Draws picks until the passphrase has at least `target` words. A locked slot is
	// filled with its locked entry, and the other slots are drawn again.
	function buildPicks(locks: (string | undefined)[], target: number, pool: string[]): Pick[] {
		const picks: Pick[] = [];
		let words = 0;
		for (let j = 0; j < locks.length || words < target; j++) {
			const locked = locks[j];
			const entry = locked ?? pickRandomEntry(pool);
			picks.push({ entry, locked: locked !== undefined });
			words += wordsIn(entry);
		}
		return picks;
	}

	function applyCapitalization(words: string[], cap: Capitalization): string[] {
		if (cap === 'lowercase' || cap === 'first_only') return words.map((w) => w.toLowerCase());
		if (cap === 'uppercase') return words.map((w) => w.toUpperCase());
		if (cap === 'all') return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1));
		return words;
	}

	function capitalizeStart(text: string, cap: Capitalization): string {
		if (cap === 'first' || cap === 'first_only') {
			return text.charAt(0).toUpperCase() + text.slice(1);
		}
		return text;
	}

	// The spaces inside each pick become the separator, so "ab initio" reads as two words.
	function formatPassphrase(
		phrase: Passphrase,
		cap: Capitalization,
		usePunctuation: boolean,
		separator: string
	): string {
		const words = applyCapitalization(
			phrase.picks.flatMap((pick) => pick.entry.split(' ')),
			cap
		);

		let result = capitalizeStart(words.join(separator), cap);

		if (usePunctuation) {
			result += phrase.punctuation;
		}

		return result;
	}

	// The text shown on a pick's lock button. `first` is true for the first pick of the
	// passphrase, so the start can be capitalized the same way as the full passphrase.
	function formatPick(
		entry: string,
		cap: Capitalization,
		separator: string,
		first: boolean
	): string {
		const text = applyCapitalization(entry.split(' '), cap).join(separator);
		return first ? capitalizeStart(text, cap) : text;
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
		lockWords: false,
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
	let lockWords = $state(prefs.lockWords);
	let includePokemon = $state(prefs.includePokemon);
	let includeMemes = $state(prefs.includeMemes);
	let otaku = $state(prefs.otaku);
	let includeTaboo = $state(prefs.includeTaboo);

	$effect(() => {
		savePrefs(PREFS_KEY, {
			count,
			wordCount,
			capitalization,
			wordSeparator,
			includePunctuation,
			lockWords,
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

	// Dragged word position, set while a word chip is being dragged.
	let dragFrom: number | undefined;

	function moveItem<T>(items: T[], from: number, to: number): T[] {
		const copy = [...items];
		const [item] = copy.splice(from, 1);
		copy.splice(to, 0, item);
		return copy;
	}

	// Positions are shared by every passphrase, so the move applies to all of them, and
	// each locked slot moves with its word.
	function movePosition(from: number, to: number) {
		if (from === to) return;
		for (const phrase of phrases) {
			if (from < phrase.picks.length && to < phrase.picks.length) {
				phrase.picks = moveItem(phrase.picks, from, to);
			}
		}
		const slots = [...lockedSlots];
		while (slots.length <= Math.max(from, to)) slots.push(undefined);
		lockedSlots = moveItem(slots, from, to);
	}

	function buildPassphrase(locks: (string | undefined)[]): Passphrase {
		return {
			picks: buildPicks(locks, wordCount, wordPool),
			punctuation: pickPunctuation()
		};
	}

	// Locks are kept by position, so a locked word appears in the same spot in every
	// passphrase, including after a reroll.
	let lockedSlots = $state<(string | undefined)[]>([]);

	// Passphrases are only rebuilt when the count, word count, word pool or regenerate
	// changes. Separator, capitalization and punctuation just reformat them.
	let phrases = $state<Passphrase[]>(
		Array.from({ length: prefs.count }, () => buildPassphrase([]))
	);

	function regenerate() {
		const locks = lockWords ? lockedSlots : [];
		phrases = Array.from({ length: count }, () => buildPassphrase(locks));
	}

	function toggleLock(i: number, j: number) {
		const entry = phrases[i].picks[j].entry;
		const locking = lockedSlots[j] === undefined;

		const slots = [...lockedSlots];
		slots[j] = locking ? entry : undefined;
		lockedSlots = slots;

		for (const phrase of phrases) {
			const pick = phrase.picks[j];
			if (!pick) continue;
			if (locking) pick.entry = entry;
			pick.locked = locking;
		}
	}

	function clearLocks() {
		lockedSlots = [];
		for (const phrase of phrases) for (const pick of phrase.picks) pick.locked = false;
	}

	async function copy(text: string) {
		await navigator.clipboard.writeText(text);
	}

	let passphrases = $derived(
		phrases.map((phrase) =>
			formatPassphrase(phrase, capitalization, includePunctuation, wordSeparator)
		)
	);

	function setSeparator(value: string) {
		wordSeparator = value;
	}

	// Each pick is one random choice from the pool, so the entropy depends on the number
	// of picks, not on the number of words.
	let entropy = $derived(Math.floor((phrases[0]?.picks.length ?? 0) * Math.log2(wordPool.length)));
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
				<Label for="otaku">Include Otaku</Label>
			</div>

			<div class="flex gap-3">
				<Switch id="taboo" bind:checked={includeTaboo} onCheckedChange={() => regenerate()} />
				<Label for="taboo">Include Taboo</Label>
			</div>

			<div class="flex gap-3">
				<Switch
					id="lock-words"
					bind:checked={lockWords}
					onCheckedChange={(on) => {
						if (!on) clearLocks();
					}}
				/>
				<Label for="lock-words">Word Locks</Label>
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
		<GeneratedList values={passphrases} onRegenerate={regenerate}>
			{#snippet above(i: number)}
				{#if lockWords}
					<div class="flex flex-wrap gap-1">
						{#each phrases[i].picks as pick, j (j)}
							<div
								draggable="true"
								class="cursor-grab"
								ondragstart={() => (dragFrom = j)}
								ondragover={(e) => e.preventDefault()}
								ondrop={(e) => {
									e.preventDefault();
									if (dragFrom !== undefined) movePosition(dragFrom, j);
									dragFrom = undefined;
								}}
								ondragend={() => (dragFrom = undefined)}
								role="listitem"
							>
								<Button
									variant={pick.locked ? 'default' : 'outline'}
									size="sm"
									aria-pressed={pick.locked}
									title={pick.locked ? 'Unlock this word' : 'Lock this word'}
									onclick={() => toggleLock(i, j)}
								>
									{#if pick.locked}
										<LockIcon class="size-3" />
									{:else}
										<LockOpenIcon class="size-3" />
									{/if}
									{formatPick(pick.entry, capitalization, wordSeparator, j === 0)}
								</Button>
							</div>
						{/each}
					</div>
				{/if}
			{/snippet}
			{#snippet text(i: number)}
				{#if lockWords}
					<div
						class="flex h-8 min-w-0 flex-1 items-center overflow-x-auto whitespace-pre rounded-lg border border-input bg-transparent px-2.5 text-base md:text-sm"
					>
						{#each phrases[i].picks as pick, j (j)}
							{#if j > 0}{wordSeparator}{/if}<span class={pick.locked ? 'bg-primary/50' : ''}
								>{formatPick(pick.entry, capitalization, wordSeparator, j === 0)}</span
							>
						{/each}
						{#if includePunctuation}{phrases[i].punctuation}{/if}
					</div>
				{:else}
					<Input value={passphrases[i]} readonly />
				{/if}
			{/snippet}
		</GeneratedList>
		<small>
			Entropy: <span class:text-pink-300={entropy < 80} class:text-green-700={entropy > 128}>
				{entropy}
			</span> (&gt;128 is good)
		</small>
	</Card.Footer>
</Card.Root>
