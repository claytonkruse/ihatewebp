<script lang="ts">
	import * as Tooltip from '$lib/components/ui/tooltip/index.js';
	import { toolSlug, type Tool } from '$lib/toolRegistry';

	let { tool }: { tool: Tool } = $props();
</script>

<Tooltip.Root delayDuration={250}>
	<Tooltip.Trigger>
		{#snippet child({ props })}
			<a
				{...props}
				href={tool.href}
				class="group flex h-full items-center gap-2.5 rounded-lg border bg-card/60 px-3 py-2.5 text-left text-sm font-semibold backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-primary/60 hover:bg-card hover:shadow-[0_6px_24px_-8px_var(--glow)] focus-visible:border-primary focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:translate-y-0"
			>
				<span
					class="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground group-focus-visible:bg-primary group-focus-visible:text-primary-foreground"
					style:view-transition-name="tool-{toolSlug(tool)}"
				>
					<tool.icon class="size-4" />
				</span>
				<span class="leading-tight">{tool.name}</span>
			</a>
		{/snippet}
	</Tooltip.Trigger>
	<Tooltip.Content side="top" sideOffset={6}>{tool.description}</Tooltip.Content>
</Tooltip.Root>
