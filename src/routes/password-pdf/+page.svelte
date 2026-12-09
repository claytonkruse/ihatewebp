<script lang="ts">
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { downloadBytes, fileToBytes, stem } from '$lib/pdf/download';
	import { passwordProtectPdf } from '$lib/pdf/ops';
	import { Save } from '$lib/icons';

	let files: FileList | undefined = $state();
	let password = $state('');
	let confirm = $state('');
	let working = $state(false);
	let error = $state('');

	async function run() {
		if (!files?.length) return;
		if (password !== confirm) {
			error = 'Passwords do not match.';
			return;
		}
		working = true;
		error = '';
		try {
			const out = await passwordProtectPdf(await fileToBytes(files[0]), password);
			downloadBytes(out, `${stem(files[0].name)}-protected.pdf`);
		} catch (e) {
			error = e instanceof Error ? e.message : 'Could not protect that PDF.';
		} finally {
			working = false;
		}
	}
</script>

<svelte:head>
	<title>Password-Protect a PDF - iHATEWebP</title>
	<meta
		name="description"
		content="Encrypt a PDF with AES-256 in your browser. Free, no upload."
	/>
	<meta name="keywords" content="password protect pdf,encrypt pdf,lock pdf" />
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Password-Protect a PDF</h1>
	<p class:hidden={files?.length}>Select a PDF and set a password. Encryption uses AES-256.</p>
</hgroup>

<br />
<FileSelector accept="application/pdf,.pdf" bind:files />

{#if files?.length}
	<div class="mx-auto mt-4 max-w-sm space-y-3 text-left">
		<div>
			<Label for="pw">Password</Label>
			<Input id="pw" class="mt-1" type="password" autocomplete="new-password" bind:value={password} />
		</div>
		<div>
			<Label for="pw2">Confirm password</Label>
			<Input
				id="pw2"
				class="mt-1"
				type="password"
				autocomplete="new-password"
				bind:value={confirm}
			/>
		</div>
	</div>

	<br />
	<Button class="gap-1 bg-green-700 text-primary-foreground" disabled={working} onclick={run}>
		<Save />
		{working ? 'Encrypting...' : 'Save Protected PDF'}
	</Button>
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}
