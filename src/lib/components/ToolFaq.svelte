<script lang="ts">
	import ChevronDown from '@lucide/svelte/icons/chevron-down';

	export type FaqItem = { q: string; a: string };

	let { items }: { items: FaqItem[] } = $props();
</script>

{#if items.length}
	<section class="mx-auto mt-10 max-w-2xl text-left" aria-labelledby="tool-faq-heading">
		<h2 id="tool-faq-heading" class="mb-4 text-center text-sm font-bold tracking-wider uppercase">
			FAQ
		</h2>
		<div class="divide-y overflow-hidden rounded-xl border bg-card/60 backdrop-blur-sm">
			{#each items as item, i (item.q)}
				<details class="group" open={i === 0}>
					<summary
						class="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold hover:bg-muted/50 [&::-webkit-details-marker]:hidden"
					>
						{item.q}
						<ChevronDown
							class="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
						/>
					</summary>
					<p class="px-5 pb-5 text-muted-foreground">{item.a}</p>
				</details>
			{/each}
		</div>
	</section>
{/if}
