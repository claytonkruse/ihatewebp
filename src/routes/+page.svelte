<script lang="ts">
	import Button from '$lib/components/ui/button/button.svelte';
	import * as Tooltip from '$lib/components/ui/tooltip/index.js';
</script>

<svelte:head>
	<title>iHATEWebP - Convert .webp to .png for Free</title>
	<meta
		name="description"
		content="A completely free suite of simple and fast image manipulation tools. Convert images, compress images, flip images, rotate images, rasterize SVGs, and more!"
	/>
	<meta name="keywords" content="i,hate,webp,png,convert,compress,flip,rotate" />
</svelte:head>

<div class="flex h-full flex-col justify-center">
	<hgroup class="mb-6 text-center">
		<h1 class="text-5xl font-bold">i<span class="text-red-500">HATE</span>WebP</h1>
		<p class="text-muted-foreground">Convert Unlimited Images for Free</p>
	</hgroup>

	<br />
	<div class="mx-auto max-w-2xl text-center">
		<nav>
			<h2 class="text-xl font-bold">Convert Images</h2>
			<ul class="flex flex-wrap justify-center gap-1">
				<li><Button variant="outline" href="/convert/png/">To PNG</Button></li>
				<li><Button variant="outline" href="/convert/jpeg/">To JPEG</Button></li>
				<li>
					<Tooltip.Root>
						<Tooltip.Trigger>
							<Button variant="outline" href="/convert/webp/">To WebP</Button>
						</Tooltip.Trigger>
						<Tooltip.Content>😭</Tooltip.Content>
					</Tooltip.Root>
				</li>
				<li><Button variant="outline" href="/convert/avif/">To AVIF</Button></li>
				<li>
					<Tooltip.Root>
						<Tooltip.Trigger>
							<Button variant="outline" href="/rasterize/">SVG to PNG</Button>
						</Tooltip.Trigger>

						<Tooltip.Content>Rasterize SVG</Tooltip.Content>
					</Tooltip.Root>
				</li>
			</ul>
			<!-- <ul>
			<li>
				<Button variant="link" class="text-muted-foreground" href="/convert/"
					>All Image Converters</Button
				>
			</li>
		</ul> -->
		</nav>

		<br />
		<nav>
			<h2 class="text-lg font-bold">Edit Images</h2>
			<ul class="flex flex-wrap justify-center gap-1">
				<li><Button variant="outline" href="/flip/">Flip Tool</Button></li>
				<li><Button variant="outline" href="/rotate/">Rotate Tool</Button></li>
				<li><Button variant="outline" href="/caption/">Add Caption</Button></li>
				<li><Button variant="outline" href="/round/">Image Rounder</Button></li>
				<li>
					<Tooltip.Root>
						<Tooltip.Trigger>
							<Button variant="outline" href="/letterbox/?w=1&h=1">Square Image Gen</Button>
						</Tooltip.Trigger>

						<Tooltip.Content>Letterbox 1:1</Tooltip.Content>
					</Tooltip.Root>
				</li>
				<li>
					<Tooltip.Root>
						<Tooltip.Trigger>
							<Button variant="outline" href="/letterbox/">Letterboxing Tool</Button>
						</Tooltip.Trigger>

						<Tooltip.Content>Change Aspect Ratio</Tooltip.Content>
					</Tooltip.Root>
				</li>
				<li>
					<Button variant="outline" href="/replace-transparency/">Replace Transparency</Button>
				</li>
				<li>
					<Tooltip.Root>
						<Tooltip.Trigger>
							<Button variant="outline" href="/rasterize/">Rasterize SVG</Button>
						</Tooltip.Trigger>

						<Tooltip.Content>SVG to PNG</Tooltip.Content>
					</Tooltip.Root>
				</li>
				<li><Button variant="outline" href="/compress/">Compress Image</Button></li>
				<li><Button variant="outline" href="/crop/">Crop</Button></li>
				<li><Button variant="outline" href="/resize/">Resize</Button></li>
				<li><Button variant="outline" href="/batch-resize/">Batch Resize</Button></li>
				<li><Button variant="outline" href="/adjust/">Adjustments</Button></li>
				<li><Button variant="outline" href="/filters/">Filters</Button></li>
				<li><Button variant="outline" href="/annotate/">Annotate</Button></li>
				<li><Button variant="outline" href="/screenshot-frame/">Screenshot Framer</Button></li>
				<li><Button variant="outline" href="/compress-compare/">Compression Compare</Button></li>
				<li><Button variant="outline" href="/palette/">Color Palette</Button></li>
				<li><Button variant="outline" href="/ascii/">ASCII Art</Button></li>
				<li><Button variant="outline" href="/ela/">Error Level Analysis</Button></li>
				<li><Button variant="outline" href="/export-formats/">BMP / TIFF / TGA</Button></li>
				<li><Button variant="outline" href="/video-compress/">Compress Video</Button></li>
			</ul>
		</nav>

		<nav class="mt-4">
			<h2 class="text-lg font-bold">Misc.</h2>
			<ul class="flex flex-wrap justify-center gap-1">
				<li><Button variant="outline" href="/password-generators/">Password Generator</Button></li>
				<li><Button variant="outline" href="/dice/">Dice Roller</Button></li>
				<li><Button variant="outline" href="/metadata/">Metadata Viewer</Button></li>
				<li><Button variant="outline" href="/strip-metadata/">Remove Metadata</Button></li>
				<li><Button variant="outline" href="/favicon/">Icon Maker</Button></li>
			</ul>
		</nav>

		<nav class="mt-4">
			<h2 class="text-lg font-bold">PDF</h2>
			<ul class="flex flex-wrap justify-center gap-1">
				<li><Button variant="outline" href="/merge-pdfs/">Merge PDFs</Button></li>
				<li><Button variant="outline" href="/split-pdf/">Split PDF</Button></li>
				<li><Button variant="outline" href="/compress-pdf/">Compress PDF</Button></li>
				<li><Button variant="outline" href="/sign-pdf/">Sign PDF</Button></li>
				<li><Button variant="outline" href="/watermark-pdf/">Watermark PDF</Button></li>
				<li><Button variant="outline" href="/password-pdf/">Password-Protect PDF</Button></li>
				<li><Button variant="outline" href="/pdf-to-images/">PDF to Images</Button></li>
				<li><Button variant="outline" href="/pdf-to-text/">PDF to Text</Button></li>
			</ul>
		</nav>

		<nav class="mt-4">
			<h2 class="text-lg font-bold">Business</h2>
			<ul class="flex flex-wrap justify-center gap-1">
				<li><Button variant="outline" href="/invoice/">Invoice Generator</Button></li>
				<li><Button variant="outline" href="/receipt/">Receipt Generator</Button></li>
				<li><Button variant="outline" href="/expense-report/">Expense Report</Button></li>
			</ul>
		</nav>

		<nav class="mt-4">
			<h2 class="text-lg font-bold">General Utilities</h2>
			<ul class="flex flex-wrap justify-center gap-1">
				<li><Button variant="outline" href="/zip/">File Zipper</Button></li>
				<li><Button variant="outline" href="/unzip/">File Unzipper</Button></li>
			</ul>
		</nav>

		<nav class="mt-4">
			<h2 class="text-lg font-bold">QR codes</h2>
			<ul class="flex flex-wrap justify-center gap-1">
				<li><Button variant="outline" href="/qr-generator/">QR Generator</Button></li>
				<li><Button variant="outline" href="/qr-reader/">QR Reader</Button></li>
			</ul>
		</nav>

		<nav class="mt-4">
			<h2 class="text-lg font-bold">Security</h2>
			<ul class="flex flex-wrap justify-center gap-1">
				<li><Button variant="outline" href="/secret-key/">Secret Key</Button></li>
				<li><Button variant="outline" href="/text-redactor/">Text Redactor</Button></li>
				<li><Button variant="outline" href="/jwt-inspector/">JWT Inspector</Button></li>
			</ul>
		</nav>

		<nav class="mt-4">
			<h2 class="text-lg font-bold">Developer</h2>
			<ul class="flex flex-wrap justify-center gap-1">
				<li><Button variant="outline" href="/regex-tester/">Regex Tester</Button></li>
				<li><Button variant="outline" href="/diff-checker/">Diff Checker</Button></li>
				<li><Button variant="outline" href="/hash-generator/">Hash Generator</Button></li>
				<li><Button variant="outline" href="/uuid-generator/">UUID Generator</Button></li>
				<li><Button variant="outline" href="/nanoid-generator/">Nano ID</Button></li>
				<li><Button variant="outline" href="/base64/">Base64</Button></li>
				<li><Button variant="outline" href="/url-encoder/">URL Encoder</Button></li>
				<li><Button variant="outline" href="/html-entities/">HTML Entities</Button></li>
				<li><Button variant="outline" href="/json-formatter/">JSON Formatter</Button></li>
				<li><Button variant="outline" href="/yaml-formatter/">YAML Formatter</Button></li>
				<li><Button variant="outline" href="/sql-formatter/">SQL Formatter</Button></li>
			</ul>
		</nav>

		<nav class="mt-4">
			<h2 class="text-lg font-bold">Text</h2>
			<ul class="flex flex-wrap justify-center gap-1">
				<li><Button variant="outline" href="/markdown-editor/">Markdown Editor</Button></li>
				<li><Button variant="outline" href="/text-cleaner/">Text Cleaner</Button></li>
				<li><Button variant="outline" href="/word-counter/">Word Counter</Button></li>
				<li><Button variant="outline" href="/extract-contacts/">Extract URLs & Emails</Button></li>
			</ul>
		</nav>

		<!-- <br /><br />
	<h3 class="mb-0 text-lg font-bold">External Tools (not associated with iHATEWebP)</h3>
	<nav>
		<ul>
			<li>
				<Button
					variant="link"
					rel="nofollow noopener"
					target="_blank"
					class="h-auto p-0 text-muted-foreground"
					href="https://favicon.io/favicon-generator/">Simple Favicon Maker</Button
				>
			</li>
			<li>
				<Button
					variant="link"
					rel="nofollow noopener"
					target="_blank"
					class="h-auto py-0 text-muted-foreground"
					href="https://svgl.app/">svgl</Button
				>
			</li>
		</ul>
	</nav> -->
	</div>
</div>
