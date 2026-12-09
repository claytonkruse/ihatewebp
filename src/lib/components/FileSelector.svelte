<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { onMount } from 'svelte';
	import { Label } from './ui/label';

	import { ImageUtils } from '$lib/imageUtils';
	import { consumeStashedFile, fileListFromFile } from '$lib/pendingFile';

	let inputMessage = $state('Loading...');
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
		const tokens = acceptAttr.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
		if (!tokens.length) return true;
		const name = file.name.toLowerCase();
		const type = (file.type || '').toLowerCase();
		return tokens.some((token) => {
			if (token.startsWith('.')) return name.endsWith(token);
			if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1));
			return type === token;
		});
	}

	let canvas: HTMLCanvasElement | undefined = $state();

	async function renderPreview() {
		if (!canvas) return console.error('Could not get canvas for selector preview.');
		if (!files?.length) return;
		const ctx = canvas.getContext('2d')!;
		ctx.clearRect(0, 0, canvas.width, canvas.height);

		let num = files.length;
		if (num > 4) num = 4;
		console.log(num);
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

	async function handleChange() {
		inputMessage = multiple ? 'Select Files' : 'Select File';
		document.body.classList.remove('border-zinc-500', 'border-8');
		if (!files?.length) return;

		let filename1 = files[0].name;
		if (filename1.length > 25) filename1 = filename1.slice(0, 10) + '...' + filename1.slice(-6);

		inputMessage = 'Selected ' + filename1;

		if (files.length !== 1) inputMessage += ' +' + (files.length - 1) + ' more';

		if (preview) renderPreview();

		if (pOnChange) pOnChange();
	}

	function changeFiles(newFiles: FileList) {
		if (!fileInput) return;
		files = newFiles;
		handleChange();
	}

	function ondrop(e: DragEvent) {
		e.preventDefault();

		const files = e.dataTransfer?.files;
		if (!files?.length) return;
		changeFiles(files);
	}

	function onpaste(e: ClipboardEvent) {
		const files = e.clipboardData?.files;
		if (!files?.length) return;
		changeFiles(files);
	}

	function ondragenter(e: Event) {
		e.preventDefault();
		document.body.classList.add('border-zinc-500', 'border-8');
	}

	function ondragleave(e: Event) {
		e.preventDefault();
		document.body.classList.remove('border-zinc-500', 'border-8');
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

<Label class="m-auto block w-max" for="file-input">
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
		<Button
			variant="outline"
			class="m-auto hidden h-32 w-48 last:block"
			onclick={() => fileInput?.click()}
		>
			{inputMessage}
		</Button>
	{:else if preview && accept?.startsWith('image/')}
		<!-- It might be worth remaking this with HTML instead of a canvas. -->
		<!-- I don't know why I didn't think of that in the first place. -->
		<figure class="hidden last:block">
			<canvas width="334" height="278" bind:this={canvas}></canvas>
			<figcaption>{inputMessage}</figcaption>
		</figure>
	{:else}
		<h2 class="text-lg font-bold">Selected {files.length} files:</h2>
		<ol class="list-decimal text-left leading-snug">
			{#each files as file}
				<li>{file.name}</li>
			{/each}
		</ol>
	{/if}

	{@render children?.()}
</Label>
