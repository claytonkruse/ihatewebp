<script lang="ts">
	import JsonNode from './JsonNode.svelte';
	import type { JsonTreeNode } from '$lib/data/jsonTree';

	let {
		node,
		depth = 0
	}: {
		node: JsonTreeNode;
		depth?: number;
	} = $props();

	// Expand the first two levels by default; user toggles afterward.
	let open = $state(depth < 2);
	const expandable = $derived(node.kind === 'object' || node.kind === 'array');
</script>

<div style:padding-left={`${depth === 0 ? 0 : 12}px`}>
	{#if expandable}
		<button
			type="button"
			class="inline-flex items-center gap-1 hover:underline"
			onclick={() => (open = !open)}
		>
			<span class="w-3">{open ? '▼' : '▶'}</span>
			<span class="text-primary">{node.key}</span>
			<span class="text-muted-foreground">: {node.preview}</span>
		</button>
		{#if open && node.children}
			<ul>
				{#each node.children as child (child.key + child.preview)}
					<li>
						<JsonNode node={child} depth={depth + 1} />
					</li>
				{/each}
			</ul>
		{/if}
	{:else}
		<span class="text-primary">{node.key}</span>
		<span class="text-muted-foreground">: </span>
		<span
			class={node.kind === 'string'
				? 'text-emerald-700 dark:text-emerald-400'
				: node.kind === 'number'
					? 'text-sky-700 dark:text-sky-400'
					: 'text-amber-700 dark:text-amber-400'}>{node.preview}</span
		>
	{/if}
</div>
