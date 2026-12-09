<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import type { PageData } from './$types';
	import * as zip from '@zip.js/zip.js';
	import { page } from '$app/state';
	import { Button } from '$lib/components/ui/button';
	import { Progress } from '$lib/components/ui/progress';
	import { onMount } from 'svelte';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import ToolSeoExtras from '$lib/components/ToolSeoExtras.svelte';
	import { ImageUtils } from '$lib/imageUtils';

	let { data }: { data: PageData } = $props();
	let { name: format, aliases = [], ext = format.toLowerCase() } = data.format;
	const formatPath = $derived(`/convert/${format.toLowerCase()}/`);
	const faqs = $derived([
		{
			q: `Is converting to ${format} private?`,
			a: 'Yes. Images are converted in your browser and are never uploaded.'
		},
		{
			q: 'Can I convert many files at once?',
			a: 'Yes. Select multiple images and optionally download them as a ZIP archive.'
		}
	]);

	let error: string = $state('');
	let prefersArchive = $state(false);

	let files: FileList | undefined = $state();
	let numFiles = $derived(files?.length || 0);
	let numConverted = $state(0);
	let numArchived = $state(0);

	let submitted = $state(false);
	let done = $state(false);

	async function reset() {
		files = undefined;
		submitted = false;
		done = false;
	}

	onMount(() => {
		prefersArchive = localStorage.getItem('prefersArchive') === 'true';
		localStorage.removeItem('prefersArchive');
		localStorage.setItem('prefersArchive', '' + prefersArchive); // refresh any potential expiry
	});

	async function getDataUrl(file: File) {
		const canvas = document.createElement('canvas');
		const ctx = canvas.getContext('2d')!;

		const img = await ImageUtils.loadFile(file);

		canvas.width = img.width;
		canvas.height = img.height;
		ctx.drawImage(img, 0, 0);

		const url = canvas.toDataURL('image/' + format.toLowerCase());

		img.remove();
		canvas.remove();

		numConverted++;

		return url;
	}

	function rename(file: File) {
		return file.name.split('.').slice(0, -1).join('.') + '.' + ext;
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		submitted = true;
		numConverted = 0;
		numArchived = 0;
		if (!files || files.length < 1) return (error = 'You must select files.');

		if (prefersArchive && numFiles > 1) {
			const zipWriter = new zip.ZipWriter(new zip.BlobWriter('application/zip'));
			const promises = [];

			for (const file of files) {
				promises.push(
					getDataUrl(file).then((url) =>
						zipWriter.add(rename(file), new zip.HttpReader(url)).then(() => numArchived++)
					)
				);
			}

			// Thank You Note
			promises.push(
				zipWriter.add(
					'thank_you.txt',
					new zip.TextReader(
						`Thank you for using my image file converter! https://ih8webp.com/convert/${format.toLowerCase()}/` +
							'\n'
					)
				)
			);

			await Promise.all(promises);
			ImageUtils.save(URL.createObjectURL(await zipWriter.close()), `${numFiles}_to_${format}`);
		} else {
			const promises = [];
			for (const file of files) {
				promises.push(getDataUrl(file).then((url) => ImageUtils.save(url, rename(file))));
			}
			await Promise.all(promises);
		}

		done = true;
	}
</script>

<svelte:head>
	<title>Convert to {format} - iHATEWebP</title>
	<meta
		name="description"
		content="Convert images to {format} in your browser. Bulk convert for free with no uploads or accounts."
	/>
</svelte:head>

{#if !submitted}
	<hgroup class="mb-2">
		<h1 class="text-3xl font-bold">Convert to {format}</h1>
		<p>
			Turn common image formats into {format}{#each aliases as alias}/{alias}{/each} without
			uploading a file.
		</p>
	</hgroup>
	<br />
	<form method="GET" action="/no-js/" onsubmit={handleSubmit}>
		<input type="hidden" name="from" value={page.url.href} />

		<FileSelector bind:files accept="image/*" preview multiple />

		{#if numFiles}
			<br />
			{#if numFiles > 1}
				<label for="asarchive" class="mb-2 block">
					<input
						type="checkbox"
						name="asarchive"
						id="asarchive"
						bind:checked={prefersArchive}
						onchange={() => localStorage.setItem('prefersArchive', '' + prefersArchive)}
					/>
					Archive Files
				</label>
				{#if prefersArchive}
					<SaveButton type="submit" label="Save Archive" />
				{:else}
					<SaveButton type="submit" label="Save All" />
				{/if}
			{:else}
				<SaveButton type="submit" label="Save Image" />
			{/if}
		{/if}
		{#if error}
			<div>{error}</div>
		{/if}
	</form>
{:else if !done}
	<p class="text-3xl font-bold" role="status" aria-live="polite">Converting Files...</p>
	<p>Your download should start automatically.</p>
	<p class="uppercase">{numConverted}/{numFiles} Converted</p>
	<Progress value={numConverted} max={numFiles} />
	{#if numFiles > 1 && prefersArchive}
		<p class="uppercase">{numArchived}/{numFiles} Archived</p>
		<Progress value={numArchived} max={numFiles} />
	{/if}
	<p>{error}</p>
{:else}
	<p class="mb-3 text-3xl font-bold">Thank you for using my image converter!</p>
	<Button onclick={reset}>Convert More</Button>
{/if}

{#if !submitted}
	<ToolSeoExtras category="convert" currentHref={formatPath} {faqs} />
{/if}
