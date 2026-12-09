<script lang="ts">
	import ToolCard from '$lib/components/ToolCard.svelte';
	import Button from '$lib/components/ui/button/button.svelte';
	import {
		categoryById,
		categoryHref,
		relatedTools,
		toolsInCategory,
		type Tool
	} from '$lib/toolRegistry';

	let { current }: { current: Tool } = $props();

	const category = $derived(categoryById(current.category));
	const siblings = $derived(relatedTools(current));
	const totalInCategory = $derived(toolsInCategory(current.category).length);
	const moreCount = $derived(Math.max(0, totalInCategory - 1 - siblings.length));
</script>

{#if category && siblings.length > 0}
	<section class="mx-auto mt-14 max-w-5xl text-left" aria-labelledby="related-tools-heading">
		<div class="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
			<h2 id="related-tools-heading" class="text-sm font-bold tracking-wider uppercase">
				More in {category.name}
			</h2>
			<a
				href={categoryHref(current.category)}
				class="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
			>
				{#if moreCount > 0}
					See all {totalInCategory} in {category.short}
				{:else}
					Browse {category.name}
				{/if}
			</a>
		</div>
		<ul class="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-2">
			{#each siblings as tool (tool.href)}
				<li><ToolCard {tool} /></li>
			{/each}
		</ul>
		{#if moreCount > 0}
			<p class="mt-3 text-center sm:text-left">
				<Button variant="link" class="px-0 text-muted-foreground" href={categoryHref(current.category)}>
					+{moreCount} more in {category.name}
				</Button>
			</p>
		{/if}
	</section>
{/if}
