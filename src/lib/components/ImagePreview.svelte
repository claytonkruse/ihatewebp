<script lang="ts">
	/** Shows `src`. With `before`, a slider compares the original with the result. */
	let { src, before }: { src?: string; before?: File } = $props();

	let beforeURL = $state('');
	let split = $state(50);

	$effect(() => {
		if (!before) return;
		const url = URL.createObjectURL(before);
		beforeURL = url;
		return () => URL.revokeObjectURL(url);
	});
</script>

{#if src && before && beforeURL}
	<figure class="m-auto w-max">
		<div class="checkerboard relative overflow-hidden outline-dotted outline-1 select-none">
			<img {src} alt="After" class="m-auto block h-64" />
			<img
				src={beforeURL}
				alt="Before"
				class="absolute inset-0 h-full w-full"
				style:clip-path="inset(0 {100 - split}% 0 0)"
			/>
			<div
				class="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-primary shadow-[0_0_8px_rgb(0_0_0/50%)]"
				style:left="{split}%"
			>
				<span
					class="absolute top-1/2 left-1/2 grid size-6 -translate-1/2 place-items-center rounded-full bg-primary text-[0.6rem] text-primary-foreground"
					>◀▶</span
				>
			</div>
			<input
				type="range"
				min="0"
				max="100"
				bind:value={split}
				aria-label="Compare before and after"
				class="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
			/>
		</div>
		<figcaption class="mt-1 flex justify-between text-xs text-muted-foreground">
			<span>Before</span><span>After</span>
		</figcaption>
	</figure>
{:else if src}
	<div class="checkerboard m-auto flex w-max outline-dotted outline-1">
		<img {src} alt="Preview" class="m-auto h-64" />
	</div>
{:else}
	<div class="m-auto flex h-48 w-48 animate-pulse items-center justify-center bg-secondary">
		Loading...
	</div>
{/if}
