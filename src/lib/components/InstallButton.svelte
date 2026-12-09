<script lang="ts">
	import Button from '$lib/components/ui/button/button.svelte';

	// Chromium-based browsers fire beforeinstallprompt when the app can be installed. The
	// event is held until the visitor clicks, so the browser prompt is shown on request.
	type InstallPrompt = Event & { prompt: () => Promise<unknown> };

	let deferred: InstallPrompt | undefined = $state();

	$effect(() => {
		const onBeforeInstall = (e: Event) => {
			e.preventDefault();
			deferred = e as InstallPrompt;
		};
		const onInstalled = () => (deferred = undefined);

		window.addEventListener('beforeinstallprompt', onBeforeInstall);
		window.addEventListener('appinstalled', onInstalled);
		return () => {
			window.removeEventListener('beforeinstallprompt', onBeforeInstall);
			window.removeEventListener('appinstalled', onInstalled);
		};
	});

	async function install() {
		if (!deferred) return;
		const prompt = deferred;
		deferred = undefined;
		await prompt.prompt();
	}
</script>

{#if deferred}
	<Button variant="link" class="px-0 text-muted-foreground" onclick={install}>Install App</Button>
{/if}
