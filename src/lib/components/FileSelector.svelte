<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { onMount } from 'svelte';
	import Upload from '@lucide/svelte/icons/upload';
	import FileIcon from '@lucide/svelte/icons/file';
	import ImageIcon from '@lucide/svelte/icons/image';
	import Film from '@lucide/svelte/icons/film';
	import FileText from '@lucide/svelte/icons/file-text';
	import Music from '@lucide/svelte/icons/music';

	import { ImageUtils } from '$lib/imageUtils';
	import { consumeStashedFile, fileListFromFile } from '$lib/pendingFile';

	let dragging = $state(false);
	let dragDepth = 0;
	let fileInput: HTMLInputElement | undefined = $state();

	let {
		files = $bindable(),
		onchange: pOnChange,
		multiple = false,
		preview = false,
		children,
		accept
	}: {
		files?: FileList;
		onchange?: Function;
		multiple?: true | false | undefined | null;
		preview?: boolean;
		children?: any;
		accept?: string;
	} = $props();

	function acceptMatches(file: File, acceptAttr: string | undefined): boolean {
		if (!acceptAttr) return true;
		const tokens = acceptAttr
			.split(',')
			.map((t) => t.trim().toLowerCase())
			.filter(Boolean);
		if (!tokens.length) return true;
		const name = file.name.toLowerCase();
		const type = (file.type || '').toLowerCase();
		return tokens.some((token) => {
			if (token.startsWith('.')) return name.endsWith(token);
			if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1));
			return type === token;
		});
	}

	const KINDS: [RegExp, string, string][] = [
		[/image\/gif|\.gif/, 'a GIF', 'GIFs'],
		[/image\//, 'an image', 'images'],
		[/video\//, 'a video', 'videos'],
		[/audio\//, 'an audio file', 'audio files'],
		[/pdf/, 'a PDF', 'PDFs'],
		[/\.zip|zip/, 'a ZIP file', 'ZIP files'],
		[/\.csv/, 'a CSV file', 'CSV files'],
		[/\.json/, 'a JSON file', 'JSON files']
	];
	const kind = $derived(KINDS.find(([re]) => re.test(accept ?? '')));
	const noun = $derived(multiple ? (kind?.[2] ?? 'files') : (kind?.[1] ?? 'a file'));

	function iconFor(file: File) {
		if (file.type.startsWith('image/')) return ImageIcon;
		if (file.type.startsWith('video/')) return Film;
		if (file.type.startsWith('audio/')) return Music;
		if (file.type === 'application/pdf' || file.type.startsWith('text/')) return FileText;
		return FileIcon;
	}

	function formatSize(bytes: number) {
		if (bytes < 1024) return `${bytes} B`;
		if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
		return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
	}

	const totalSize = $derived(files ? Array.from(files).reduce((n, f) => n + f.size, 0) : 0);

	let canvas: HTMLCanvasElement | undefined = $state();

	async function renderPreview() {
		if (!canvas) return console.error('Could not get canvas for selector preview.');
		if (!files?.length) return;
		const ctx = canvas.getContext('2d')!;
		ctx.clearRect(0, 0, canvas.width, canvas.height);

		let num = files.length;
		if (num > 4) num = 4;
		for (let i = num - 1; i >= 0; i--) {
			const file = files[i];
			const img = await ImageUtils.loadFile(file);

			const nR = 4 / 3;

			const tw = 220;
			const th = tw / nR;

			const oR = img.width / img.height;

			let sx, sy, sw, sh;
			if (oR > nR) {
				sw = nR * img.height;
				sh = img.height;

				sx = (img.width - sw) / 2;
				sy = 0;
			} else {
				sw = img.width;
				sh = img.width / nR;

				sx = 0;
				sy = (img.height - sh) / 2;
			}

			const bw = 8; // border width

			const ox = 60 + i * -10;
			const oy = 30 + i * 23;

			ctx.translate(ox, oy);
			ctx.rotate((-(i - 0.8) * 3.14) / 16);

			ctx.fillStyle = '#FFF';
			ctx.shadowColor = 'rgba(0,0,0,0.5)';
			ctx.shadowBlur = 10;
			ctx.shadowOffsetX = 5;
			ctx.shadowOffsetY = 5;
			ctx.fillRect(0, 0, tw + 2 * bw, th + 2 * bw);

			ctx.shadowColor = '#00000000';
			ctx.drawImage(img, sx, sy, sw, sh, bw, bw, tw, th);

			ctx.resetTransform();
			img.remove();
		}

		ctx.shadowColor = '#000';
		ctx.shadowBlur = 6;
		ctx.shadowOffsetX = 2;
		ctx.shadowOffsetY = 2;
		ctx.fillStyle = 'gold';
		ctx.font = 'bold 54px sans-serif';
		ctx.textAlign = 'right';
		ctx.fillText('' + files.length, 230, 230);
	}

	// Draws the stack of photos once there are files and the canvas is on the page.
	$effect(() => {
		if (preview && files?.length && canvas) renderPreview();
	});

	async function handleChange() {
		if (!files?.length) return;

		if (pOnChange) pOnChange();
	}

	function changeFiles(newFiles: FileList) {
		if (!fileInput) return;
		files = newFiles;
		handleChange();
	}

	function ondrop(e: DragEvent) {
		e.preventDefault();
		dragDepth = 0;
		dragging = false;

		const files = e.dataTransfer?.files;
		if (!files?.length) return;
		changeFiles(files);
	}

	function onpaste(e: ClipboardEvent) {
		const files = e.clipboardData?.files;
		if (!files?.length) return;
		changeFiles(files);
	}

	const hasFiles = (e: DragEvent) => e.dataTransfer?.types.includes('Files') ?? false;

	function ondragenter(e: DragEvent) {
		if (!hasFiles(e)) return;
		e.preventDefault();
		dragDepth++;
		dragging = true;
	}

	function ondragleave(e: DragEvent) {
		if (!hasFiles(e)) return;
		dragDepth = Math.max(0, dragDepth - 1);
		if (dragDepth === 0) dragging = false;
	}

	onMount(() => {
		const stashed = consumeStashedFile();
		if (stashed && acceptMatches(stashed, accept)) {
			files = fileListFromFile(stashed);
		}
		handleChange();
	});
</script>

<svelte:body
	ondragover={(e) => e.preventDefault()}
	{onpaste}
	{ondrop}
	{ondragenter}
	{ondragleave}
/>

<input
	class="hidden"
	id="file-input"
	name="file-input"
	type="file"
	{multiple}
	bind:this={fileInput}
	bind:files
	onchange={handleChange}
	{accept}
/>

{#if !files?.length}
	<div class="drop-ring mx-auto w-full max-w-xl rounded-xl" class:active={dragging}>
		<div class="flex flex-col items-center gap-3 rounded-[inherit] bg-card px-4 py-8 text-center">
			<span class="grid size-11 place-items-center rounded-full bg-primary/15 text-primary">
				<Upload class="size-5" />
			</span>
			<div>
				<p class="font-bold">Drop {noun} here</p>
				<p class="text-sm text-muted-foreground">or paste from your clipboard</p>
			</div>
			<Button type="button" onclick={() => fileInput?.click()}>
				{multiple ? 'Choose files' : 'Choose a file'}
			</Button>
		</div>
	</div>
{:else}
	{#if preview && accept?.startsWith('image/')}
		<!-- It might be worth remaking this with HTML instead of a canvas. -->
		<!-- I don't know why I didn't think of that in the first place. -->
		<canvas class="mx-auto" width="334" height="278" bind:this={canvas}></canvas>
	{/if}
	<div
		class="mx-auto mt-2 w-full max-w-xl rounded-xl border bg-card p-3 text-left transition-colors"
		class:border-primary={dragging}
	>
		{#if files.length === 1}
			{@const Icon = iconFor(files[0])}
			<div class="flex items-center gap-3">
				<span class="grid size-10 shrink-0 place-items-center rounded-md bg-muted">
					<Icon class="size-5" />
				</span>
				<div class="min-w-0 flex-1">
					<p class="truncate font-semibold">{files[0].name}</p>
					<p class="text-sm text-muted-foreground">{formatSize(files[0].size)}</p>
				</div>
				<Button type="button" variant="outline" size="sm" onclick={() => fileInput?.click()}>
					Change
				</Button>
			</div>
		{:else}
			<div class="flex items-center gap-3">
				<span class="grid size-10 shrink-0 place-items-center rounded-md bg-muted">
					<FileIcon class="size-5" />
				</span>
				<div class="min-w-0 flex-1">
					<p class="font-semibold">{files.length} files</p>
					<p class="text-sm text-muted-foreground">{formatSize(totalSize)} in total</p>
				</div>
				<Button type="button" variant="outline" size="sm" onclick={() => fileInput?.click()}>
					Change
				</Button>
			</div>
			<ol class="mt-3 max-h-40 list-decimal space-y-0.5 overflow-auto border-t pt-2 pl-6 text-sm">
				{#each files as file (file.name + file.size)}
					<li class="truncate">{file.name}</li>
				{/each}
			</ol>
		{/if}
	</div>
{/if}

{@render children?.()}
