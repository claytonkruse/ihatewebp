<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { buildReverseSearchLinks, isHttpUrl } from '$lib/reverseSearch';

	let imageUrl = $state('');
	let touched = $state(false);

	const valid = $derived(isHttpUrl(imageUrl));
	const links = $derived(valid ? buildReverseSearchLinks(imageUrl) : []);

	function onsubmit(e: Event) {
		e.preventDefault();
		touched = true;
	}
</script>

<svelte:head>
	<title>Reverse Image Search - iHATEWebP</title>
	<meta
		name="description"
		content="Paste an image URL and open reverse searches on Google, Bing, Yandex, TinEye, Baidu, SauceNAO, iqdb, and more. Free, no upload to iHATEWebP."
	/>
	<meta
		name="keywords"
		content="reverse image search,google lens,tineye,yandex,saucenao,iqdb,trace.moe"
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Reverse Image Search</h1>
	<p>
		Paste a public image URL. You get one link per search engine. Nothing is uploaded to iHATEWebP —
		each engine loads the image itself from that URL.
	</p>
</hgroup>

<br />
<form class="mx-auto flex max-w-xl flex-col gap-3 text-left" {onsubmit}>
	<div class="flex flex-col gap-1.5">
		<Label for="image-url">Image URL</Label>
		<Input
			id="image-url"
			type="url"
			placeholder="https://example.com/photo.jpg"
			bind:value={imageUrl}
			oninput={() => (touched = true)}
		/>
	</div>
	{#if touched && imageUrl.trim() && !valid}
		<p class="text-sm text-destructive">Enter a full http:// or https:// URL.</p>
	{/if}
	<p class="text-sm text-muted-foreground">
		A local file cannot be passed to an engine by link. Upload it on the engine's own site, or host
		the image somewhere public and paste that URL here.
	</p>
	{#if !links.length}
		<Button type="submit" disabled>Enter a URL to list engines</Button>
	{/if}
</form>

{#if links.length}
	<br />
	<ul class="mx-auto flex max-w-xl flex-col gap-2 text-left">
		{#each links as link (link.id)}
			<li class="flex flex-wrap items-baseline justify-between gap-2 border-b border-border py-2">
				<div>
					<a
						class="font-medium text-primary underline-offset-4 hover:underline"
						href={link.href}
						target="_blank"
						rel="noopener noreferrer"
					>
						{link.name}
					</a>
					{#if link.note}
						<p class="text-sm text-muted-foreground">{link.note}</p>
					{/if}
				</div>
				<Button
					variant="outline"
					size="sm"
					href={link.href}
					target="_blank"
					rel="noopener noreferrer"
				>
					Open
				</Button>
			</li>
		{/each}
	</ul>
	<br />
	<Button
		onclick={() => {
			for (const link of links) window.open(link.href, '_blank', 'noopener,noreferrer');
		}}
	>
		Open all engines
	</Button>
{/if}
