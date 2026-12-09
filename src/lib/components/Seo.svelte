<script lang="ts">
	/**
	 * Shared head helper for titles, descriptions, and JSON-LD.
	 * Layout still owns site-wide canonical / Open Graph defaults so pages
	 * can opt in without duplicating every social tag.
	 */
	import { jsonLdScript, type JsonLd } from '$lib/jsonLd';

	type Props = {
		title?: string;
		description?: string;
		/** One object or an array of independent JSON-LD documents. */
		jsonLd?: JsonLd | JsonLd[];
	};

	let { title, description, jsonLd }: Props = $props();

	const payload = $derived(
		jsonLd === undefined ? undefined : Array.isArray(jsonLd) ? jsonLd : [jsonLd]
	);
</script>

<svelte:head>
	{#if title}
		<title>{title}</title>
	{/if}
	{#if description}
		<meta name="description" content={description} />
	{/if}
	{#if payload}
		{#each payload as block, i (i)}
			{@html `<script type="application/ld+json">${jsonLdScript(block)}</script>`}
		{/each}
	{/if}
</svelte:head>
