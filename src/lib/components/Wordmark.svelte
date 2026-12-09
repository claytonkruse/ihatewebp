<script lang="ts">
	let { class: className = '', href }: { class?: string; href?: string } = $props();
</script>

<svelte:element
	this={href ? 'a' : 'span'}
	{href}
	class="wordmark inline-block {className}"
	style:view-transition-name="wordmark"
	>i<span class="hate">HATE</span><span class="webp">WebP</span></svelte:element
>
