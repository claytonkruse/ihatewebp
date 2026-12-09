<script lang="ts">
	import SaveButton from '$lib/components/SaveButton.svelte';
	import FileSelector from '$lib/components/FileSelector.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { downloadBytes, fileToBytes, stem } from '$lib/pdf/download';
	import { passwordProtectPdf } from '$lib/pdf/ops';
	import ToolFaq from '$lib/components/ToolFaq.svelte';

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

	const faqItems = [
		{ q: 'What encryption is used?', a: 'AES-256 via a browser-side PDF library.' },
		{ q: 'Do you see my password?', a: 'No. Encryption happens locally; nothing is uploaded.' },
		{
			q: 'Can I open the file later?',
			a: 'Yes, with the same password in any PDF reader that supports the encryption.'
		}
	];
</script>

<svelte:head>
	<title>Password-Protect a PDF - iHATEWebP</title>
	<meta
		name="description"
		content="Encrypt a PDF with AES-256 in your browser. Free, private, and nothing is uploaded."
	/>
</svelte:head>

<hgroup>
	<h1 class="text-3xl font-bold">Password-Protect a PDF</h1>
	<p class:hidden={files?.length}>
		Lock a PDF with a password using AES-256 encryption that never leaves your device.
	</p>
	<p class="mt-1 text-sm text-muted-foreground">Runs in your browser. Nothing is uploaded.</p>
</hgroup>

<br />
<FileSelector accept="application/pdf,.pdf" bind:files />

{#if files?.length}
	<div class="mx-auto mt-4 max-w-sm space-y-3 text-left">
		<div>
			<Label for="pw">Password</Label>
			<Input
				id="pw"
				class="mt-1"
				type="password"
				autocomplete="new-password"
				bind:value={password}
			/>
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
	<SaveButton label="Save Protected PDF" busy={working} busyLabel="Encrypting..." onsave={run} />
{/if}

{#if error}
	<p class="mt-2 text-destructive">{error}</p>
{/if}

<ToolFaq items={faqItems} />
