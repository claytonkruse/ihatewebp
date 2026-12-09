<script lang="ts">
	import { formats } from './formats';
	import { Button } from '$lib/components/ui/button';
	import ToolSeoExtras from '$lib/components/ToolSeoExtras.svelte';

	type SC = {
		name: string;
		link: string;
	};
	let scs: Array<SC> = [];
	for (const f1 of formats) {
		const f1_aliases = [f1.name, ...(f1.aliases ?? [])];
		for (const f1a of f1_aliases) {
			for (const f2 of formats) {
				const f2_aliases = [f2.name, ...(f2.aliases ?? [])];
				for (const f2a of f2_aliases) {
					scs = [
						...scs,
						{
							name: `${f1a} to ${f2a} Converter`,
							link: f2.name.toLowerCase()
						}
					];
				}
			}
		}
	}
	scs = scs.sort((a, b) => a.name.localeCompare(b.name)); // sort alphabetically

	const faqs = [
		{
			q: 'Do my images get uploaded when I convert?',
			a: 'No. Conversion runs entirely in your browser. Files never touch a server.'
		},
		{
			q: 'Which formats can I convert between?',
			a: 'PNG, JPEG, WebP, and AVIF (when your browser can encode AVIF). Pick a destination format below.'
		}
	];
</script>

<svelte:head>
	<title>Convert Images - iHATEWebP</title>
	<meta
		name="description"
		content="Convert images to PNG, JPEG, WebP, or AVIF in your browser. Free bulk conversion with no uploads or accounts."
	/>
</svelte:head>

<hgroup class="mb-2">
	<h1 class="text-3xl font-bold">Convert Images</h1>
	<p class="text-muted-foreground">
		Pick a destination format and convert common image types without uploading anything.
	</p>
</hgroup>

<nav>
	<ul>
		{#each formats.sort((a, b) => a.name.localeCompare(b.name)) as format}
			<li>
				<Button variant="link" class="block h-auto py-1" href={format.name.toLowerCase()}
					>{format.name} Converter</Button
				>
			</li>
		{/each}
	</ul>
</nav>

<br />
<section>
	<h2 class="mb-1 text-xl font-bold">Specific Converters</h2>
	<nav>
		<ul>
			{#each scs as converter}
				<li>
					<Button variant="link" class="block h-auto py-1" href={converter.link}
						>{converter.name}</Button
					>
				</li>
			{/each}
		</ul>
	</nav>
</section>

<ToolSeoExtras category="convert" currentHref="/convert/" {faqs} />
