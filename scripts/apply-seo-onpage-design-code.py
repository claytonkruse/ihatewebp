#!/usr/bin/env python3
"""Apply C5+C6+C7 on-page SEO template to owned tool pages."""

from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "src" / "routes"

IMPORT = "\timport ToolOnPageExtras from '$lib/components/ToolOnPageExtras.svelte';\n"

# Each entry: route folder, title, description, h1, intro html (inner of <p>...</p> or full p),
# optional faqs, optional related_hrefs, optional privacy, optional extras_attrs (raw)
PAGES: list[dict] = [
	# C5 Design
	{
		"route": "color-converter",
		"title": "Convert HEX RGB HSL OKLCH Colors - iHATEWebP",
		"description": "Convert colors between HEX, RGB, HSL, and OKLCH in your browser. Free, private, no upload.",
		"h1": "Color Converter",
		"intro": "Convert between HEX, RGB, HSL, and OKLCH with a live preview.",
		"faqs": [
			(
				"Which color formats are supported?",
				"HEX, RGB, HSL, and OKLCH. Changing any field updates the others.",
			),
			(
				"Is my palette uploaded?",
				"No. Color values stay in your browser and are never sent to a server.",
			),
		],
	},
	{
		"route": "palette-generator",
		"title": "Generate a Color Palette - iHATEWebP",
		"description": "Build complementary, analogous, or triadic color schemes from a base HEX in your browser.",
		"h1": "Palette Generator",
		"intro": "Pick a base color and a harmony mode to build a ready-to-use palette.",
		"faqs": [
			(
				"What harmonies can I generate?",
				"Complementary, analogous, triadic, and related schemes from your base color.",
			),
			(
				"Does this tool upload colors?",
				"No. Everything is computed locally in your browser.",
			),
		],
	},
	{
		"route": "gradient-generator",
		"title": "CSS Gradient Generator - iHATEWebP",
		"description": "Build linear or radial CSS gradients with color stops and copy the code. Runs in your browser.",
		"h1": "Gradient Generator",
		"intro": "Build a CSS linear or radial gradient from color stops, then copy the snippet.",
		"faqs": [
			(
				"Can I copy the CSS?",
				"Yes. Use Copy to put a background declaration on your clipboard.",
			),
			(
				"Does anything leave my device?",
				"No. The generator runs entirely in your browser with no uploads.",
			),
		],
	},
	{
		"route": "shadow-generator",
		"title": "CSS Box Shadow Generator - iHATEWebP",
		"description": "Tune offset, blur, spread, and color to generate a CSS box-shadow. Free in your browser.",
		"h1": "CSS Shadow Generator",
		"intro": "Adjust offset, blur, spread, and color, then copy the box-shadow rule.",
		"faqs": [
			(
				"What CSS does this produce?",
				"A standard box-shadow declaration you can paste into your stylesheet.",
			),
			(
				"Is this private?",
				"Yes. No files or values are uploaded — it runs in your browser.",
			),
		],
	},
	{
		"route": "border-radius-generator",
		"title": "CSS Border Radius Generator - iHATEWebP",
		"description": "Shape CSS border-radius corners visually and copy the code. Free, private, in your browser.",
		"h1": "Border Radius Generator",
		"intro": "Set each corner (or keep them linked) and copy the border-radius CSS.",
		"faqs": [
			(
				"Can I edit corners independently?",
				"Yes. Unlink the corners to set each radius on its own.",
			),
			(
				"Does this upload anything?",
				"No. The preview and CSS stay on your device.",
			),
		],
	},
	{
		"route": "contrast-checker",
		"title": "WCAG Contrast Checker - iHATEWebP",
		"description": "Check text and background contrast against WCAG 2 AA and AAA in your browser. No upload.",
		"h1": "Contrast Checker",
		"intro": "Check foreground and background contrast against WCAG 2 AA and AAA thresholds.",
		"faqs": [
			(
				"What do AA and AAA mean?",
				"They are WCAG 2 contrast levels. AAA is stricter than AA for normal and large text.",
			),
			(
				"Are colors sent to a server?",
				"No. Ratios are calculated locally in your browser.",
			),
		],
	},
	# Data
	{
		"route": "csv-viewer",
		"title": "CSV Viewer and Chart Tool - iHATEWebP",
		"description": "Open a CSV to sort, clean empty rows, and chart numbers in your browser. Free, no upload.",
		"h1": "CSV Viewer",
		"intro_html": '<p class:hidden={!!table}>Sort columns, clean empty rows, and chart numeric data from a CSV.</p>',
		"related": ["/json-viewer/", "/json-formatter/", "/yaml-formatter/", "/text-cleaner/", "/extract-contacts/"],
		"faqs": [
			(
				"Can I chart columns?",
				"Yes. Numeric columns can be charted after the file is parsed locally.",
			),
			(
				"Is my spreadsheet uploaded?",
				"No. The CSV is read in your browser and never sent to a server.",
			),
		],
	},
	{
		"route": "json-viewer",
		"title": "JSON Tree Viewer - iHATEWebP",
		"description": "Browse JSON as an expandable tree in your browser. Paste or open a file — nothing is uploaded.",
		"h1": "JSON Viewer",
		"intro": "Open a JSON file or paste JSON and browse it as an expandable tree.",
		"related": ["/json-formatter/", "/yaml-formatter/", "/csv-viewer/", "/jwt-inspector/"],
		"faqs": [
			(
				"Paste or file — which works?",
				"Both. Paste JSON or open a .json file from your device.",
			),
			(
				"Does JSON leave my browser?",
				"No. Parsing and tree rendering happen entirely on your device.",
			),
		],
	},
	# Everyday / utilities
	{
		"route": "calculator",
		"title": "Online Calculator - iHATEWebP",
		"description": "A free in-browser calculator for arithmetic, parentheses, percent, and exponents. No upload.",
		"h1": "Calculator",
		"intro": "Basic arithmetic with parentheses, percent, and exponents — all on-device.",
		"faqs": [
			(
				"What operations are supported?",
				"Addition, subtraction, multiplication, division, percent, exponents, and parentheses.",
			),
			(
				"Does it send expressions anywhere?",
				"No. Evaluation runs locally in your browser.",
			),
		],
	},
	{
		"route": "unit-converter",
		"title": "Unit Converter - iHATEWebP",
		"description": "Convert length, mass, temperature, volume, and more in your browser. Free and private.",
		"h1": "Unit Converter",
		"intro": "Convert common units for length, mass, temperature, volume, and more.",
		"faqs": [
			(
				"Which unit types are included?",
				"Common length, mass, temperature, volume, and related everyday units.",
			),
			(
				"Is conversion done online on a server?",
				"No. All math runs in your browser with nothing uploaded.",
			),
		],
	},
	{
		"route": "compound-interest",
		"title": "Compound Interest Calculator - iHATEWebP",
		"description": "Project savings growth from principal, rate, and compounding in your browser. Free, private.",
		"h1": "Compound Interest Calculator",
		"intro": "Project growth from a principal, rate, and compounding schedule.",
		"faqs": [
			(
				"What inputs do I need?",
				"Principal, interest rate, compounding frequency, and time horizon.",
			),
			(
				"Are my numbers stored?",
				"No. Calculations stay in your browser and are not uploaded.",
			),
		],
	},
	# QR
	{
		"route": "qr-generator",
		"title": "QR Code Generator PNG SVG - iHATEWebP",
		"description": "Generate QR codes as PNG or SVG from any text or URL in your browser. Free, no upload.",
		"h1": "QR Code Generator",
		"intro": "Encode any text or URL as a PNG or SVG QR code with adjustable error correction.",
		"faqs": [
			(
				"Can I download PNG and SVG?",
				"Yes. Generate once, then save either format.",
			),
			(
				"Is the QR content uploaded?",
				"No. Encoding happens entirely in your browser.",
			),
		],
	},
	{
		"route": "qr-reader",
		"title": "QR Code Reader from Image - iHATEWebP",
		"description": "Read a QR code from a PNG, JPEG, or WebP image in your browser. Free, private, no upload.",
		"h1": "QR Code Reader",
		"intro": "Drop in a PNG, JPEG, WebP, or similar image that contains a QR code to decode it.",
		"faqs": [
			(
				"Which image types work?",
				"Common browser-decodable images such as PNG, JPEG, and WebP.",
			),
			(
				"Does the image get uploaded?",
				"No. Decoding runs locally — the file never leaves your device.",
			),
		],
	},
	# Security
	{
		"route": "secret-key",
		"title": "Generate a Secret API Key - iHATEWebP",
		"description": "Create a random 256-bit secret key as hex, Base64, or Base64URL in your browser. No upload.",
		"h1": "Secret Key Generator",
		"intro": "Create a 256-bit key with crypto.getRandomValues, shown as hex, Base64, and Base64URL.",
		"related": ["/password-generators/", "/hash-generator/", "/uuid-generator/", "/nanoid-generator/", "/jwt-inspector/"],
		"faqs": [
			(
				"How is the key generated?",
				"With the Web Crypto API crypto.getRandomValues for strong randomness.",
			),
			(
				"Do you store generated keys?",
				"No. Keys are created in your browser and never uploaded.",
			),
		],
	},
	{
		"route": "text-redactor",
		"title": "Redact Emails Phones Cards - iHATEWebP",
		"description": "Hide emails, phone numbers, and card numbers in pasted text in your browser. Free, no upload.",
		"h1": "Text Redactor",
		"intro": "Paste text and hide emails, phone numbers, and card numbers before you share it.",
		"related": ["/text-cleaner/", "/extract-contacts/", "/word-counter/", "/secret-key/", "/jwt-inspector/"],
		"faqs": [
			(
				"What can be redacted?",
				"Toggle emails, phone numbers, and payment card numbers independently.",
			),
			(
				"Is pasted text uploaded?",
				"No. Redaction runs entirely in your browser.",
			),
		],
	},
	{
		"route": "jwt-inspector",
		"title": "Decode a JWT Token - iHATEWebP",
		"description": "Decode a JSON Web Token to inspect header, claims, and expiry in your browser. No upload.",
		"h1": "JWT Inspector",
		"intro": "Decode a JSON Web Token and inspect its header, claims, and expiry. Signatures are not verified.",
		"faqs": [
			(
				"Does this verify signatures?",
				"No. It decodes and displays claims only — it does not validate signatures.",
			),
			(
				"Is my token uploaded?",
				"No. Decoding happens locally in your browser.",
			),
		],
	},
	# Developer
	{
		"route": "regex-tester",
		"title": "Regex Tester Online - iHATEWebP",
		"description": "Test a regular expression against sample text and see matches live in your browser. No upload.",
		"h1": "Regex Tester",
		"intro": "Try a pattern against sample text and see every match as you type.",
		"faqs": [
			(
				"Are matches updated live?",
				"Yes. Changing the pattern or sample text refreshes matches immediately.",
			),
			(
				"Does my sample text leave the device?",
				"No. Testing runs in your browser with nothing uploaded.",
			),
		],
	},
	{
		"route": "diff-checker",
		"title": "Text Diff Checker - iHATEWebP",
		"description": "Compare two texts line by line in your browser. Free, private, and nothing is uploaded.",
		"h1": "Diff Checker",
		"intro": "Compare two blocks of text line by line to spot additions and removals.",
		"faqs": [
			(
				"How is the diff shown?",
				"Changes are highlighted line by line so you can scan differences quickly.",
			),
			(
				"Is compared text uploaded?",
				"No. Diffing runs entirely in your browser.",
			),
		],
	},
	{
		"route": "hash-generator",
		"title": "SHA Hash and HMAC Generator - iHATEWebP",
		"description": "Generate SHA-1, SHA-256, SHA-512 hashes and HMACs in your browser. Free, private, no upload.",
		"h1": "Hash Generator",
		"intro": "Hash text with SHA-1, SHA-256, or SHA-512. Add a secret for HMAC when you need it.",
		"faqs": [
			(
				"Which algorithms are supported?",
				"SHA-1, SHA-256, SHA-512, plus HMAC variants when you provide a secret.",
			),
			(
				"Is input text uploaded?",
				"No. Hashing uses Web Crypto in your browser.",
			),
		],
	},
	{
		"route": "uuid-generator",
		"title": "UUID Generator v4 and v7 - iHATEWebP",
		"description": "Generate UUID v4 (random) and v7 (time-ordered) identifiers in your browser. Free, no upload.",
		"h1": "UUID Generator",
		"intro": "Create UUID version 4 (random) or version 7 (time-ordered) identifiers.",
		"faqs": [
			(
				"What is the difference between v4 and v7?",
				"v4 is random; v7 is time-ordered, which can sort better in databases.",
			),
			(
				"Are UUIDs logged?",
				"No. They are generated locally and never uploaded.",
			),
		],
	},
	{
		"route": "nanoid-generator",
		"title": "Nano ID Generator - iHATEWebP",
		"description": "Generate short, URL-friendly Nano IDs of any length in your browser. Free and private.",
		"h1": "Nano ID Generator",
		"intro": "Create compact URL-friendly IDs. Optionally override the alphabet and length.",
		"faqs": [
			(
				"Can I change the alphabet?",
				"Yes. Use the default URL-friendly set or supply your own.",
			),
			(
				"Does generation leave my browser?",
				"No. IDs are created on-device with no uploads.",
			),
		],
	},
	{
		"route": "base64",
		"title": "Base64 Encode and Decode - iHATEWebP",
		"description": "Encode or decode Base64 text with UTF-8 support in your browser. Free, private, no upload.",
		"h1": "Base64 Encoder / Decoder",
		"intro": "Convert text to Base64 and back with UTF-8-safe encoding and decoding.",
		"faqs": [
			(
				"Is UTF-8 supported?",
				"Yes. Non-ASCII text is handled safely when encoding and decoding.",
			),
			(
				"Is my text uploaded?",
				"No. Conversion stays in your browser.",
			),
		],
	},
	{
		"route": "url-encoder",
		"title": "URL Encode and Decode - iHATEWebP",
		"description": "Percent-encode or decode URL components in your browser. Free, private, and no upload.",
		"h1": "URL Encoder / Decoder",
		"intro": "Percent-encode or decode text for safe use in URLs and query strings.",
		"faqs": [
			(
				"Encode vs decode — which do I need?",
				"Encode before putting text in a URL; decode to read percent-encoded values.",
			),
			(
				"Does text leave my device?",
				"No. Encoding runs entirely in your browser.",
			),
		],
	},
	{
		"route": "html-entities",
		"title": "HTML Entity Encoder Decoder - iHATEWebP",
		"description": "Escape or unescape HTML entities in your browser. Free, private, and nothing is uploaded.",
		"h1": "HTML Entity Encoder / Decoder",
		"intro": "Escape or unescape common HTML entities such as &amp;, &lt;, &gt;, quotes, and apostrophes.",
		"faqs": [
			(
				"Which entities are handled?",
				"Common ones including ampersand, angle brackets, double quotes, and apostrophes.",
			),
			(
				"Is markup uploaded?",
				"No. Escaping and unescaping happen in your browser.",
			),
		],
	},
	{
		"route": "json-formatter",
		"title": "JSON Formatter and Minifier - iHATEWebP",
		"description": "Pretty-print or minify JSON and catch errors in your browser. Free, private, no upload.",
		"h1": "JSON Formatter",
		"intro": "Pretty-print or minify JSON. Invalid input shows a clear error message.",
		"faqs": [
			(
				"What if my JSON is invalid?",
				"The tool shows a clear error so you can fix the syntax.",
			),
			(
				"Is JSON uploaded?",
				"No. Formatting runs entirely in your browser.",
			),
		],
	},
	{
		"route": "yaml-formatter",
		"title": "YAML Formatter and YAML to JSON - iHATEWebP",
		"description": "Pretty-print YAML or convert YAML to JSON in your browser. Free, private, no upload.",
		"h1": "YAML Formatter",
		"intro": "Pretty-print YAML or convert it to JSON without leaving your browser.",
		"faqs": [
			(
				"Can I convert YAML to JSON?",
				"Yes. Format YAML or emit an equivalent JSON document.",
			),
			(
				"Does YAML leave my device?",
				"No. Parsing and conversion stay local.",
			),
		],
	},
	{
		"route": "sql-formatter",
		"title": "SQL Formatter - iHATEWebP",
		"description": "Pretty-print SQL queries in your browser so they are easier to read. Free, private, no upload.",
		"h1": "SQL Formatter",
		"intro": "Pretty-print SQL so queries are easier to read, share, and review.",
		"faqs": [
			(
				"Does this run my SQL?",
				"No. It only formats the text — nothing is executed against a database.",
			),
			(
				"Is my query uploaded?",
				"No. Formatting happens in your browser.",
			),
		],
	},
	# Text
	{
		"route": "markdown-editor",
		"title": "Markdown Editor with Live Preview - iHATEWebP",
		"description": "Write Markdown with a live HTML preview in your browser. Free, private, and no upload.",
		"h1": "Markdown Editor",
		"intro": "Write Markdown and see a live HTML preview as you type.",
		"faqs": [
			(
				"Is there a live preview?",
				"Yes. The rendered HTML updates as you edit.",
			),
			(
				"Is Markdown uploaded?",
				"No. Editing and preview stay in your browser.",
			),
		],
	},
	{
		"route": "text-cleaner",
		"title": "Clean and Dedupe Text Lines - iHATEWebP",
		"description": "Trim spaces, remove empty or duplicate lines, and sort text in your browser. No upload.",
		"h1": "Text Cleaner",
		"intro": "Trim extra spaces, remove empty or duplicate lines, and optionally sort the result.",
		"faqs": [
			(
				"Can I dedupe and sort?",
				"Yes. Remove duplicates and sort lines after cleaning whitespace.",
			),
			(
				"Is text uploaded?",
				"No. Cleaning runs entirely in your browser.",
			),
		],
	},
	{
		"route": "word-counter",
		"title": "Word and Character Counter - iHATEWebP",
		"description": "Count words, characters, lines, and sentences live in your browser. Free, private, no upload.",
		"h1": "Word and Character Counter",
		"intro": "Live counts for words, characters, lines, and sentences as you type or paste.",
		"faqs": [
			(
				"What is counted?",
				"Words, characters, lines, and sentences update as the text changes.",
			),
			(
				"Does counting upload my draft?",
				"No. Stats are computed locally in your browser.",
			),
		],
	},
	{
		"route": "extract-contacts",
		"title": "Extract Emails and URLs from Text - iHATEWebP",
		"description": "Pull unique emails and URLs out of pasted text in your browser. Free, private, no upload.",
		"h1": "Extract URLs and Emails",
		"intro": "Find unique email addresses and URLs in pasted text and copy what you need.",
		"faqs": [
			(
				"Are results unique?",
				"Yes. Duplicates are removed so you get a clean list.",
			),
			(
				"Is pasted text uploaded?",
				"No. Extraction runs entirely in your browser.",
			),
		],
	},
	# Everyday archives / dice
	{
		"route": "zip",
		"title": "Create a ZIP Archive - iHATEWebP",
		"description": "Put files into a ZIP archive in your browser. Free, private, and nothing is uploaded.",
		"h1": "Create a ZIP Archive",
		"intro_html": '<p class:hidden={files?.length}>Select any files to bundle them into one ZIP archive.</p>',
		"faqs": [
			(
				"Which files can I zip?",
				"Any files your browser can read from disk — images, docs, and more.",
			),
			(
				"Are files uploaded to create the ZIP?",
				"No. Archiving happens locally; files never leave your device.",
			),
		],
	},
	{
		"route": "unzip",
		"title": "Extract a ZIP Archive - iHATEWebP",
		"description": "Open a ZIP and save the files inside, entirely in your browser. Free, private, no upload.",
		"h1": "Extract a ZIP Archive",
		"intro_html": '<p class:hidden={files?.length}>Select a ZIP archive to see the files inside and save them.</p>',
		"faqs": [
			(
				"Can I save individual files?",
				"Yes. Browse the archive contents and save what you need.",
			),
			(
				"Is the ZIP uploaded?",
				"No. Extraction runs in your browser so the archive never leaves your device.",
			),
		],
	},
	{
		"route": "dice",
		"title": "Dice Roller d4 to d100 - iHATEWebP",
		"description": "Roll d4–d100 dice for tabletop games in your browser using secure randomness. Free, no upload.",
		"h1": "Dice Roller",
		"intro": "Roll up to 20 dice at once, from d4 to d100, using your browser's secure random generator.",
		"faqs": [
			(
				"Which dice are supported?",
				"d4, d6, d8, d10, d12, d20, and d100, up to 20 dice per roll.",
			),
			(
				"Is randomness secure?",
				"Yes. Rolls use the browser's cryptographically strong random number generator.",
			),
		],
	},
]


def ensure_import(text: str) -> str:
	if "ToolOnPageExtras" in text:
		return text
	m = re.search(r"(<script lang=\"ts\">\n)", text)
	if not m:
		raise SystemExit("no script tag")
	return text[: m.end()] + IMPORT + text[m.end() :]


def replace_head(text: str, title: str, description: str) -> str:
	new_head = (
		"<svelte:head>\n"
		f"\t<title>{title}</title>\n"
		"\t<meta\n"
		'\t\tname="description"\n'
		f'\t\tcontent="{description}"\n'
		"\t/>\n"
		"</svelte:head>"
	)
	return re.sub(r"<svelte:head>.*?</svelte:head>", new_head, text, count=1, flags=re.S)


def replace_hgroup(text: str, h1: str, intro: str | None, intro_html: str | None) -> str:
	if intro_html:
		inner = f'\n\t<h1 class="text-3xl font-bold">{h1}</h1>\n\t{intro_html}\n'
	else:
		inner = f'\n\t<h1 class="text-3xl font-bold">{h1}</h1>\n\t<p>{intro}</p>\n'
	new_hg = f"<hgroup>{inner}</hgroup>"
	return re.sub(r"<hgroup>.*?</hgroup>", new_hg, text, count=1, flags=re.S)


def faqs_literal(faqs: list[tuple[str, str]]) -> str:
	parts = ["\t\tfaqs={["]
	for q, a in faqs:
		q_esc = q.replace("\\", "\\\\").replace("'", "\\'")
		a_esc = a.replace("\\", "\\\\").replace("'", "\\'")
		parts.append(f"\t\t\t{{ question: '{q_esc}', answer: '{a_esc}' }},")
	parts.append("\t\t]}")
	return "\n".join(parts)


def related_literal(hrefs: list[str]) -> str:
	inner = ", ".join(f"'{h}'" for h in hrefs)
	return f"\t\trelatedHrefs={{[{inner}]}}"


def ensure_extras(text: str, page: dict) -> str:
	# Strip existing ToolOnPageExtras block if present
	text = re.sub(
		r"\n*<ToolOnPageExtras[\s\S]*?/>\s*$",
		"\n",
		text.rstrip() + "\n",
	)

	attrs = [f'\t\tcurrentHref="/{page["route"]}/"']
	if page.get("related"):
		attrs.append(related_literal(page["related"]))
	if page.get("faqs"):
		attrs.append(faqs_literal(page["faqs"]))
	block = "<ToolOnPageExtras\n" + "\n".join(attrs) + "\n/>\n"
	return text.rstrip() + "\n\n" + block


def apply_page(page: dict) -> None:
	path = ROOT / page["route"] / "+page.svelte"
	text = path.read_text()
	assert len(page["description"]) <= 155, (page["route"], len(page["description"]), page["description"])
	text = ensure_import(text)
	text = replace_head(text, page["title"], page["description"])
	text = replace_hgroup(text, page["h1"], page.get("intro"), page.get("intro_html"))
	text = ensure_extras(text, page)
	path.write_text(text)
	print(f"updated {page['route']} ({len(page['description'])} desc chars)")


def patch_password_layout() -> None:
	path = ROOT / "password-generators" / "+layout.svelte"
	text = path.read_text()
	text = ensure_import(text)
	# Improve titles/descriptions already present; enrich body
	text = text.replace(
		"""\t\t{
			href: '/password-generators/passphrase/',
			label: 'Passphrase',
			title: 'Passphrase Generator - iHATEWebP',
			description:
				'Generate strong passphrases from random words in your browser. Free, private, and no uploads.'
		},
		{
			href: '/password-generators/passcode/',
			label: 'Passcode',
			title: 'Passcode Generator - iHATEWebP',
			description:
				'Generate random passcodes in your browser with crypto.getRandomValues. Free and private.'
		},
		{
			href: '/password-generators/pin/',
			label: 'PIN',
			title: 'PIN Generator - iHATEWebP',
			description: 'Generate random PINs in your browser. Free, private, and no uploads.'
		}""",
		"""\t\t{
			href: '/password-generators/passphrase/',
			label: 'Passphrase',
			title: 'Passphrase Generator - iHATEWebP',
			description:
				'Generate strong passphrases from random words in your browser. Free, private, no upload.'
		},
		{
			href: '/password-generators/passcode/',
			label: 'Passcode',
			title: 'Passcode Generator - iHATEWebP',
			description:
				'Generate random passcodes with crypto.getRandomValues in your browser. Free, no upload.'
		},
		{
			href: '/password-generators/pin/',
			label: 'PIN',
			title: 'PIN Generator - iHATEWebP',
			description: 'Generate random numeric PINs in your browser. Free, private, and no upload.'
		}""",
	)

	old_body = """<h1>Password Generator</h1>

<div class="m-auto mt-10 max-w-sm">
	<Tabs.Root value={page.url.pathname} onValueChange={(href) => goto(href)}>
		<Tabs.List>
			{#each types as type (type.href)}
				<Tabs.Trigger value={type.href}>{type.label}</Tabs.Trigger>
			{/each}
		</Tabs.List>
	</Tabs.Root>

	<div class="mt-4">
		{@render children()}
	</div>
</div>
"""
	new_body = """<hgroup>
	<h1 class="text-3xl font-bold">Password Generator</h1>
	<p>
		Create passphrases, passcodes, or PINs with your browser's secure randomness — pick a tab to
		get started.
	</p>
</hgroup>

<div class="m-auto mt-10 max-w-sm">
	<Tabs.Root value={page.url.pathname} onValueChange={(href) => goto(href)}>
		<Tabs.List>
			{#each types as type (type.href)}
				<Tabs.Trigger value={type.href}>{type.label}</Tabs.Trigger>
			{/each}
		</Tabs.List>
	</Tabs.Root>

	<div class="mt-4">
		{@render children()}
	</div>
</div>

<ToolOnPageExtras
	currentHref="/password-generators/"
	relatedHrefs={['/secret-key/', '/hash-generator/', '/uuid-generator/', '/nanoid-generator/', '/qr-generator/', '/dice/']}
	faqs={[
		{
			question: 'Which password type should I use?',
			answer:
				'Passphrases are memorable word sequences; passcodes are random character strings; PINs are numeric-only.'
		},
		{
			question: 'Are passwords uploaded?',
			answer: 'No. Generation uses Web Crypto in your browser and nothing is sent to a server.'
		},
		{
			question: 'Is the randomness secure?',
			answer: 'Yes. Values come from crypto.getRandomValues rather than Math.random.'
		}
	]}
/>
"""
	if old_body not in text:
		raise SystemExit("password layout body mismatch")
	text = text.replace(old_body, new_body)
	path.write_text(text)
	print("updated password-generators layout")


def main() -> None:
	for page in PAGES:
		apply_page(page)
	patch_password_layout()


if __name__ == "__main__":
	main()
