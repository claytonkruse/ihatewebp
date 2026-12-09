<script lang="ts">
	import Button from '$lib/components/ui/button/button.svelte';
	import InstallButton from '$lib/components/InstallButton.svelte';
	import { openCommandPalette } from '$lib/components/CommandPalette.svelte';
	import { TOOLS } from '$lib/toolRegistry';

	const popular = TOOLS.filter((t) => t.popular);
</script>

<footer class="mt-12 border-t pt-4 pb-2 text-center">
	<nav class="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
		<ul class="flex flex-wrap gap-x-4">
			{#each popular as tool (tool.href)}
				<li>
					<Button variant="link" class="px-0 text-muted-foreground" href={tool.href}
						>{tool.name}</Button
					>
				</li>
			{/each}
			<li>
				<Button variant="link" class="px-0 text-muted-foreground" onclick={openCommandPalette}
					>All {TOOLS.length} tools</Button
				>
			</li>
		</ul>

		<ul class="flex flex-wrap items-center gap-x-4">
			<li><InstallButton /></li>
			<li>
				<Button variant="link" class="px-0 text-muted-foreground" href="/about/"
					>About iHATEWebP</Button
				>
			</li>
			<li>
				<Button variant="link" class="px-0 text-muted-foreground" href="https://claytonkruse.com/"
					>Clayton Kruse</Button
				>
			</li>
		</ul>
	</nav>
</footer>
