<script lang="ts">
	import { TOOLS, type CategoryId } from '$lib/toolRegistry';
	import { relatedToolsFromList } from '$lib/relatedTools';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';

	type Faq = { q: string; a: string };

	let {
		category,
		currentHref,
		faqs = []
	}: {
		category: CategoryId;
		currentHref: string;
		faqs?: Faq[];
	} = $props();

	const related = $derived(relatedToolsFromList(TOOLS, category, currentHref, 6));
</script>

<section class="mt-14 space-y-8 text-left" aria-label="About this tool">
	<p class="text-sm text-muted-foreground">
		Files never leave your browser — nothing is uploaded.
	</p>

	{#if related.length}
		<div>
			<h2 class="mb-3 text-sm font-bold tracking-wider uppercase">Related tools</h2>
			<ul class="flex flex-wrap gap-x-4 gap-y-2 text-sm">
				{#each related as tool (tool.href)}
					<li>
						<a href={tool.href} class="text-primary underline-offset-4 hover:underline"
							>{tool.name}</a
						>
					</li>
				{/each}
			</ul>
		</div>
	{/if}

	{#if faqs.length}
		<div>
			<h2 class="mb-3 text-sm font-bold tracking-wider uppercase">FAQ</h2>
			<div class="divide-y overflow-hidden rounded-xl border bg-card/60 backdrop-blur-sm">
				{#each faqs as faq, i (faq.q)}
					<details class="group" open={i === 0}>
						<summary
							class="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold hover:bg-muted/50 [&::-webkit-details-marker]:hidden"
						>
							{faq.q}
							<ChevronDown
								class="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
							/>
						</summary>
						<p class="px-5 pb-5 text-muted-foreground">{faq.a}</p>
					</details>
				{/each}
			</div>
		</div>
	{/if}
</section>
