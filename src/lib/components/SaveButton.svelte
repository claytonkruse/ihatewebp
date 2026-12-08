<script lang="ts">
	import { Button } from './ui/button';
	import { Save } from '$lib/icons';
	import { ImageUtils } from '$lib/imageUtils';
	let { dataURL, thing = 'Image', filename, promise = new Promise(() => {}) } = $props();

	function onclick() {
		if (dataURL) ImageUtils.save(dataURL, filename);
	}
</script>

<Button {onclick} disabled={!dataURL} class="gap-1 bg-green-700 text-primary-foreground "
	><Save /> Save {thing}</Button
>
