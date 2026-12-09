<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import SaveButton from '$lib/components/SaveButton.svelte';
	import CopyButton from '$lib/components/CopyButton.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { ImageUtils } from '$lib/imageUtils';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Eraser from '@lucide/svelte/icons/eraser';
	import Undo2 from '@lucide/svelte/icons/undo-2';
	import Redo2 from '@lucide/svelte/icons/redo-2';
	import RotateCw from '@lucide/svelte/icons/rotate-cw';
	import FlipHorizontal2 from '@lucide/svelte/icons/flip-horizontal-2';
	import FlipVertical2 from '@lucide/svelte/icons/flip-vertical-2';

	type Tool = 'brush' | 'eraser';

	let files: FileList | undefined = $state();
	let canvas: HTMLCanvasElement | undefined = $state();
	let tool: Tool = $state('brush');
	let color = $state('#e11d48');
	let brushSize = $state(12);
	let out = $state('');
	let history: ImageData[] = $state([]);
	let historyIndex = $state(-1);
	let drawing = $state(false);
	let last: { x: number; y: number } | null = null;

	const canUndo = $derived(historyIndex > 0);
	const canRedo = $derived(historyIndex >= 0 && historyIndex < history.length - 1);

	$effect(() => {
		(async () => {
			if (!files?.length) {
				out = '';
				history = [];
				historyIndex = -1;
				return;
			}
			if (!canvas) return;
			const img = await ImageUtils.loadFile(files[0]);
			const ctx = canvas.getContext('2d');
			if (!ctx) return;
			canvas.width = img.width;
			canvas.height = img.height;
			ctx.clearRect(0, 0, canvas.width, canvas.height);
			ctx.drawImage(img, 0, 0);
			history = [];
			historyIndex = -1;
			pushHistory();
			syncOut();
		})();
	});

	function pushHistory() {
		if (!canvas) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
		history = [...history.slice(0, historyIndex + 1), snapshot].slice(-24);
		historyIndex = history.length - 1;
	}

	function restore(index: number) {
		if (!canvas || !history[index]) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		ctx.putImageData(history[index], 0, 0);
		historyIndex = index;
		syncOut();
	}

	function syncOut() {
		if (!canvas) {
			out = '';
			return;
		}
		out = canvas.toDataURL('image/png');
	}

	function canvasPoint(e: PointerEvent) {
		if (!canvas) return { x: 0, y: 0 };
		const rect = canvas.getBoundingClientRect();
		const scaleX = canvas.width / rect.width;
		const scaleY = canvas.height / rect.height;
		return {
			x: (e.clientX - rect.left) * scaleX,
			y: (e.clientY - rect.top) * scaleY
		};
	}

	function strokeTo(point: { x: number; y: number }) {
		if (!canvas || !last) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		ctx.lineCap = 'round';
		ctx.lineJoin = 'round';
		const displayWidth = Math.max(canvas.getBoundingClientRect().width, 1);
		const size = Number(brushSize) || 12;
		ctx.lineWidth = size * (canvas.width / displayWidth);
		if (tool === 'eraser') {
			ctx.globalCompositeOperation = 'destination-out';
			ctx.strokeStyle = 'rgba(0,0,0,1)';
		} else {
			ctx.globalCompositeOperation = 'source-over';
			ctx.strokeStyle = color;
		}
		ctx.beginPath();
		ctx.moveTo(last.x, last.y);
		ctx.lineTo(point.x, point.y);
		ctx.stroke();
		ctx.globalCompositeOperation = 'source-over';
		last = point;
	}

	function onpointerdown(e: PointerEvent) {
		if (!canvas || e.button !== 0) return;
		canvas.setPointerCapture(e.pointerId);
		drawing = true;
		last = canvasPoint(e);
		strokeTo(last);
	}

	function onpointermove(e: PointerEvent) {
		if (!drawing) return;
		strokeTo(canvasPoint(e));
	}

	function onpointerup(e: PointerEvent) {
		if (!drawing) return;
		drawing = false;
		last = null;
		try {
			canvas?.releasePointerCapture(e.pointerId);
		} catch {
			/* already released */
		}
		pushHistory();
		syncOut();
	}

	async function rotate() {
		if (!out) return;
		out = await ImageUtils.rotate(out);
		await loadFromDataUrl(out);
	}

	async function flipH() {
		if (!out) return;
		out = await ImageUtils.flipYaw(out);
		await loadFromDataUrl(out);
	}

	async function flipV() {
		if (!out) return;
		out = await ImageUtils.flipPitch(out);
		await loadFromDataUrl(out);
	}

	async function loadFromDataUrl(dataUrl: string) {
		if (!canvas) return;
		const img = await ImageUtils.loadURL(dataUrl);
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		canvas.width = img.width;
		canvas.height = img.height;
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		ctx.drawImage(img, 0, 0);
		pushHistory();
		syncOut();
	}
</script>

<svelte:head>
	<title>Image Editor - iHATEWebP</title>
	<meta
		name="description"
		content="Draw, erase, rotate, and flip images in your browser. Free, private, and no uploads."
	/>
</svelte:head>

<hgroup class="mb-2">
	<h1 class="text-3xl font-bold">Image Editor</h1>
	<p>Sketch on an image, erase mistakes, rotate or flip — all on your device.</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>
<br />

<FileSelector accept="image/*" bind:files />

{#if files?.length}
	<br />
	<div class="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-1">
		<Button
			variant={tool === 'brush' ? 'default' : 'outline'}
			size="sm"
			onclick={() => (tool = 'brush')}
		>
			<Pencil class="size-4" /> Brush
		</Button>
		<Button
			variant={tool === 'eraser' ? 'default' : 'outline'}
			size="sm"
			onclick={() => (tool = 'eraser')}
		>
			<Eraser class="size-4" /> Eraser
		</Button>
		<Button variant="outline" size="sm" disabled={!canUndo} onclick={() => restore(historyIndex - 1)}>
			<Undo2 class="size-4" /> Undo
		</Button>
		<Button variant="outline" size="sm" disabled={!canRedo} onclick={() => restore(historyIndex + 1)}>
			<Redo2 class="size-4" /> Redo
		</Button>
		<Button variant="outline" size="sm" onclick={rotate}>
			<RotateCw class="size-4" /> Rotate
		</Button>
		<Button variant="outline" size="sm" onclick={flipH}>
			<FlipHorizontal2 class="size-4" /> Flip H
		</Button>
		<Button variant="outline" size="sm" onclick={flipV}>
			<FlipVertical2 class="size-4" /> Flip V
		</Button>
	</div>

	<br />
	<div class="mx-auto grid max-w-md grid-cols-2 gap-3 text-left">
		<div>
			<Label for="editor-color">Color</Label>
			<Input id="editor-color" type="color" bind:value={color} disabled={tool === 'eraser'} />
		</div>
		<div>
			<Label for="editor-size">Brush size</Label>
			<Input id="editor-size" type="range" min="2" max="64" bind:value={brushSize} />
		</div>
	</div>

	<br />
	<div class="checkerboard mx-auto w-fit max-w-full overflow-auto outline-dotted outline-1">
		<canvas
			bind:this={canvas}
			class="block max-h-[70vh] max-w-full touch-none"
			class:cursor-crosshair={tool === 'brush'}
			class:cursor-cell={tool === 'eraser'}
			{onpointerdown}
			{onpointermove}
			{onpointerup}
			onpointercancel={onpointerup}
		></canvas>
	</div>

	{#if out}
		<br />
		<div class="flex flex-wrap justify-center gap-2">
			<SaveButton dataURL={out} filename="edited.png" />
			<CopyButton dataURL={out} />
		</div>
	{/if}
{/if}
