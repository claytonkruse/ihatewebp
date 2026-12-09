<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { detectFileTypeFromFile, type DetectedFileType } from '$lib/fileType';

	let files: FileList | undefined = $state();
	let detected: DetectedFileType | undefined = $state();
	let extension = $state('');
	let claimedMime = $state('');
	let error = $state('');

	async function onchange() {
		error = '';
		detected = undefined;
		extension = '';
		claimedMime = '';
		const file = files?.[0];
		if (!file) return;

		const dot = file.name.lastIndexOf('.');
		extension = dot >= 0 ? file.name.slice(dot).toLowerCase() : '(none)';
		claimedMime = file.type || '(browser did not report one)';

		try {
			detected = await detectFileTypeFromFile(file);
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not read that file.';
		}
	}
</script>

<svelte:head>
	<title>File Type Detector - iHATEWebP</title>
	<meta
		name="description"
		content="Name a file's real type from its first bytes, not its extension. Free, and the file never leaves your device."
	/>
	<meta name="keywords" content="file type detector,magic bytes,file signature,mime type" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">File Type Detector</h1>
	<p class:hidden={files?.length}>
		Name a file's real type from its first bytes, not its extension. The file never leaves your
		device.
	</p>
</hgroup>

<br />
<FileSelector bind:files {onchange} />

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

{#if files?.length}
	<br />
	<div class="mx-auto max-w-md text-left">
		<h2 class="font-bold">Result</h2>
		<dl class="mt-2 flex flex-col gap-2 text-sm">
			<div class="flex justify-between gap-4">
				<dt class="text-muted-foreground">Extension</dt>
				<dd class="font-mono">{extension}</dd>
			</div>
			<div class="flex justify-between gap-4">
				<dt class="text-muted-foreground">Browser MIME</dt>
				<dd class="font-mono">{claimedMime}</dd>
			</div>
			<div class="flex justify-between gap-4">
				<dt class="text-muted-foreground">Detected type</dt>
				<dd class="font-mono">
					{#if detected}
						{detected.label}
					{:else}
						Unknown / unsupported signature
					{/if}
				</dd>
			</div>
			{#if detected}
				<div class="flex justify-between gap-4">
					<dt class="text-muted-foreground">Detected MIME</dt>
					<dd class="font-mono">{detected.mime}</dd>
				</div>
				<div class="flex justify-between gap-4">
					<dt class="text-muted-foreground">Category</dt>
					<dd class="font-mono">{detected.category}</dd>
				</div>
			{/if}
		</dl>
	</div>
{/if}
