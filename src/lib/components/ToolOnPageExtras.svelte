<script lang="ts">
	import { TOOLS, relatedTools, type Tool } from '$lib/toolRegistry';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';

	export type ToolFaq = { question: string; answer: string };

	let {
		currentHref,
		relatedHrefs,
		limit = 6,
		privacy = 'Runs entirely in your browser. Nothing is uploaded.',
		faqs = []
	}: {
		currentHref: string;
		/** Explicit related links when same-category neighbors are a poor fit. */
		relatedHrefs?: string[];
		limit?: number;
		privacy?: string;
		faqs?: ToolFaq[];
	} = $props();

	const related = $derived.by((): Tool[] => {
		if (relatedHrefs?.length) {
			const picked = relatedHrefs
				.map((href) => TOOLS.find((tool) => tool.href === href))
				.filter((tool): tool is Tool => !!tool && tool.href !== currentHref);
			return picked.slice(0, limit);
		}
		return relatedTools(currentHref, limit);
	});
</script>

<p class="mx-auto mt-10 max-w-2xl text-sm text-muted-foreground text-balance">{privacy}</p>

{#if related.length}
	<nav class="mx-auto mt-8 max-w-2xl text-left" aria-label="Related tools">
		<h2 class="mb-3 text-center text-sm font-bold tracking-wider uppercase">Related tools</h2>
		<ul class="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
			{#each related as tool (tool.href)}
				<li>
					<a href={tool.href} class="text-primary underline-offset-4 hover:underline">{tool.name}</a
					>
				</li>
			{/each}
		</ul>
	</nav>
{/if}

{#if faqs.length}
	<section class="mx-auto mt-10 max-w-2xl text-left">
		<h2 class="mb-4 text-center text-sm font-bold tracking-wider uppercase">FAQ</h2>
		<div class="divide-y overflow-hidden rounded-xl border bg-card/60 backdrop-blur-sm">
			{#each faqs as faq (faq.question)}
				<details class="group">
					<summary
						class="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold hover:bg-muted/50 [&::-webkit-details-marker]:hidden"
					>
						{faq.question}
						<ChevronDown
							class="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
						/>
					</summary>
					<p class="px-5 pb-5 text-muted-foreground">{faq.answer}</p>
				</details>
			{/each}
		</div>
	</section>
{/if}
