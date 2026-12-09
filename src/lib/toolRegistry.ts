/** Every tool on the site, in the order the home page lists them. */

import type { Component } from 'svelte';

import ArrowLeftRight from '@lucide/svelte/icons/arrow-left-right';
import AudioLines from '@lucide/svelte/icons/audio-lines';
import Binary from '@lucide/svelte/icons/binary';
import Blend from '@lucide/svelte/icons/blend';
import Braces from '@lucide/svelte/icons/braces';
import Calculator from '@lucide/svelte/icons/calculator';
import Camera from '@lucide/svelte/icons/camera';
import Captions from '@lucide/svelte/icons/captions';
import Clapperboard from '@lucide/svelte/icons/clapperboard';
import CodeXml from '@lucide/svelte/icons/code-xml';
import Combine from '@lucide/svelte/icons/combine';
import Contrast from '@lucide/svelte/icons/contrast';
import Crop from '@lucide/svelte/icons/crop';
import Database from '@lucide/svelte/icons/database';
import Dice5 from '@lucide/svelte/icons/dice-5';
import Diff from '@lucide/svelte/icons/diff';
import Eraser from '@lucide/svelte/icons/eraser';
import FileArchive from '@lucide/svelte/icons/file-archive';
import FileCode from '@lucide/svelte/icons/file-code';
import FileImage from '@lucide/svelte/icons/file-image';
import FileKey from '@lucide/svelte/icons/file-key';
import FileOutput from '@lucide/svelte/icons/file-output';
import FileQuestionMark from '@lucide/svelte/icons/file-question-mark';
import FileText from '@lucide/svelte/icons/file-text';
import FileType from '@lucide/svelte/icons/file-type';
import FileVideoCamera from '@lucide/svelte/icons/file-video-camera';
import Film from '@lucide/svelte/icons/film';
import FingerprintPattern from '@lucide/svelte/icons/fingerprint-pattern';
import FlipHorizontal2 from '@lucide/svelte/icons/flip-horizontal-2';
import FolderArchive from '@lucide/svelte/icons/folder-archive';
import FolderOpen from '@lucide/svelte/icons/folder-open';
import Frame from '@lucide/svelte/icons/frame';
import GitCompare from '@lucide/svelte/icons/git-compare';
import Hash from '@lucide/svelte/icons/hash';
import ImageIcon from '@lucide/svelte/icons/image';
import ImagePlay from '@lucide/svelte/icons/image-play';
import Images from '@lucide/svelte/icons/images';
import Info from '@lucide/svelte/icons/info';
import KeyRound from '@lucide/svelte/icons/key-round';
import Layers2 from '@lucide/svelte/icons/layers-2';
import Link2 from '@lucide/svelte/icons/link-2';
import Lock from '@lucide/svelte/icons/lock';
import Mail from '@lucide/svelte/icons/mail';
import Music from '@lucide/svelte/icons/music';
import PaintBucket from '@lucide/svelte/icons/paint-bucket';
import Palette from '@lucide/svelte/icons/palette';
import PenTool from '@lucide/svelte/icons/pen-tool';
import Pipette from '@lucide/svelte/icons/pipette';
import QrCode from '@lucide/svelte/icons/qr-code';
import Ratio from '@lucide/svelte/icons/ratio';
import Receipt from '@lucide/svelte/icons/receipt';
import RectangleHorizontal from '@lucide/svelte/icons/rectangle-horizontal';
import Regex from '@lucide/svelte/icons/regex';
import RotateCw from '@lucide/svelte/icons/rotate-cw';
import Ruler from '@lucide/svelte/icons/ruler';
import Scaling from '@lucide/svelte/icons/scaling';
import ScanEye from '@lucide/svelte/icons/scan-eye';
import ScanQrCode from '@lucide/svelte/icons/scan-qr-code';
import ScanSearch from '@lucide/svelte/icons/scan-search';
import Scissors from '@lucide/svelte/icons/scissors';
import ShieldCheck from '@lucide/svelte/icons/shield-check';
import ShieldOff from '@lucide/svelte/icons/shield-off';
import Shrink from '@lucide/svelte/icons/shrink';
import Signature from '@lucide/svelte/icons/signature';
import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal';
import Split from '@lucide/svelte/icons/split';
import Square from '@lucide/svelte/icons/square';
import SquareRoundCorner from '@lucide/svelte/icons/square-round-corner';
import Stamp from '@lucide/svelte/icons/stamp';
import SwatchBook from '@lucide/svelte/icons/swatch-book';
import Table2 from '@lucide/svelte/icons/table-2';
import TextCursorInput from '@lucide/svelte/icons/text-cursor-input';
import TextSearch from '@lucide/svelte/icons/text-search';
import TrendingUp from '@lucide/svelte/icons/trending-up';
import Type from '@lucide/svelte/icons/type';
import Video from '@lucide/svelte/icons/video';
import Wallet from '@lucide/svelte/icons/wallet';
import WandSparkles from '@lucide/svelte/icons/wand-sparkles';

export type ToolIcon = Component<{ class?: string }>;

export type Tool = {
	href: string;
	name: string;
	description: string;
	category: CategoryId;
	icon: ToolIcon;
	/** Extra search terms that are not in the name or description. */
	keywords?: string;
	/** Shown in the footer. */
	popular?: boolean;
};

export const CATEGORIES = [
	{ id: 'convert', name: 'Convert', short: 'Convert' },
	{ id: 'edit', name: 'Edit Images', short: 'Edit' },
	{ id: 'inspect', name: 'Inspect & Privacy', short: 'Inspect' },
	{ id: 'media', name: 'Video, GIF & Audio', short: 'Media' },
	{ id: 'docs', name: 'PDF & Paperwork', short: 'PDF' },
	{ id: 'design', name: 'Design', short: 'Design' },
	{ id: 'code', name: 'Code & Text', short: 'Code' },
	{ id: 'everyday', name: 'Everyday', short: 'Everyday' }
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];

export const TOOLS: Tool[] = [
	// Convert
	{
		href: '/convert/png/',
		name: 'To PNG',
		description: 'Convert any image to PNG',
		category: 'convert',
		icon: FileImage,
		keywords: 'webp png converter',
		popular: true
	},
	{
		href: '/convert/jpeg/',
		name: 'To JPEG',
		description: 'Convert any image to JPEG',
		category: 'convert',
		icon: ImageIcon,
		keywords: 'jpg jpe converter',
		popular: true
	},
	{
		href: '/convert/webp/',
		name: 'To WebP',
		description: 'Convert to WebP 😭',
		category: 'convert',
		icon: FileOutput,
		keywords: 'converter'
	},
	{
		href: '/convert/avif/',
		name: 'To AVIF',
		description: 'Convert to AVIF if the browser can encode it',
		category: 'convert',
		icon: FileType,
		keywords: 'converter'
	},
	{
		href: '/rasterize/',
		name: 'SVG to PNG',
		description: 'Render an SVG at any resolution',
		category: 'convert',
		icon: FileCode,
		keywords: 'rasterize vector'
	},
	{
		href: '/export-formats/',
		name: 'BMP / TIFF / TGA',
		description: 'Export uncommon image formats',
		category: 'convert',
		icon: Layers2
	},

	// Edit Images
	{
		href: '/compress/',
		name: 'Compress',
		description: 'Shrink the file size with a live readout',
		category: 'edit',
		icon: Shrink,
		keywords: 'smaller optimize',
		popular: true
	},
	{
		href: '/crop/',
		name: 'Crop',
		description: 'Free-form or fixed-ratio crop',
		category: 'edit',
		icon: Crop,
		popular: true
	},
	{
		href: '/resize/',
		name: 'Resize',
		description: 'Set width and height in pixels or percent',
		category: 'edit',
		icon: Scaling,
		keywords: 'scale',
		popular: true
	},
	{
		href: '/batch-resize/',
		name: 'Batch Resize',
		description: 'Resize many images into one ZIP',
		category: 'edit',
		icon: Images
	},
	{
		href: '/flip/',
		name: 'Flip',
		description: 'Mirror horizontally or vertically',
		category: 'edit',
		icon: FlipHorizontal2,
		keywords: 'mirror'
	},
	{
		href: '/rotate/',
		name: 'Rotate',
		description: 'Rotate in 90° steps',
		category: 'edit',
		icon: RotateCw
	},
	{
		href: '/letterbox/?w=1&h=1',
		name: 'Square Image',
		description: 'Pad an image to 1:1',
		category: 'edit',
		icon: Square,
		keywords: 'letterbox instagram'
	},
	{
		href: '/letterbox/',
		name: 'Letterbox',
		description: 'Pad to any aspect ratio with colored bars',
		category: 'edit',
		icon: Ratio,
		keywords: 'aspect ratio'
	},
	{
		href: '/round/',
		name: 'Round Corners',
		description: 'Round corners or crop to a squircle or circle',
		category: 'edit',
		icon: SquareRoundCorner,
		keywords: 'circle squircle'
	},
	{
		href: '/caption/',
		name: 'Add Caption',
		description: 'Polaroid frame or caption bar',
		category: 'edit',
		icon: Captions,
		keywords: 'text polaroid meme'
	},
	{
		href: '/replace-transparency/',
		name: 'Replace Transparency',
		description: 'Flatten onto a solid color',
		category: 'edit',
		icon: PaintBucket,
		keywords: 'background alpha'
	},
	{
		href: '/adjust/',
		name: 'Adjustments',
		description: 'Brightness, contrast and saturation',
		category: 'edit',
		icon: SlidersHorizontal
	},
	{
		href: '/filters/',
		name: 'Filters',
		description: 'Grayscale, sepia, blur and sharpen',
		category: 'edit',
		icon: WandSparkles
	},
	{
		href: '/annotate/',
		name: 'Annotate',
		description: 'Draw text, arrows and boxes',
		category: 'edit',
		icon: PenTool,
		keywords: 'draw markup'
	},
	{
		href: '/screenshot-frame/',
		name: 'Screenshot Framer',
		description: 'Frame a screenshot on a background',
		category: 'edit',
		icon: Frame
	},
	{
		href: '/compress-compare/',
		name: 'Compression Compare',
		description: 'Compare JPEG qualities and sizes side by side',
		category: 'edit',
		icon: GitCompare
	},
	{
		href: '/palette/',
		name: 'Color Palette',
		description: 'List the main colors in an image',
		category: 'edit',
		icon: Palette,
		keywords: 'extract colors'
	},
	{
		href: '/ascii/',
		name: 'ASCII Art',
		description: 'Turn an image into text art',
		category: 'edit',
		icon: Type
	},
	{
		href: '/favicon/',
		name: 'Icon Maker',
		description: 'Build a favicon pack',
		category: 'edit',
		icon: Stamp,
		keywords: 'favicon ico'
	},

	// Inspect & Privacy
	{
		href: '/metadata/',
		name: 'Metadata Viewer',
		description: 'Show EXIF, camera and GPS data',
		category: 'inspect',
		icon: Info,
		keywords: 'exif'
	},
	{
		href: '/strip-metadata/',
		name: 'Remove Metadata',
		description: 'Strip EXIF and GPS before sharing',
		category: 'inspect',
		icon: Eraser,
		keywords: 'exif privacy'
	},
	{
		href: '/file-type/',
		name: 'File Type Detector',
		description: 'Find what a file really is',
		category: 'inspect',
		icon: FileQuestionMark,
		keywords: 'magic bytes extension'
	},
	{
		href: '/ela/',
		name: 'Error Level Analysis',
		description: 'Highlight recompression differences',
		category: 'inspect',
		icon: ScanEye,
		keywords: 'forensics photoshopped'
	},
	{
		href: '/reverse-image-search/',
		name: 'Reverse Image Search',
		description: 'Search with a public image URL',
		category: 'inspect',
		icon: ScanSearch,
		keywords: 'google lens tineye'
	},
	{
		href: '/text-redactor/',
		name: 'Text Redactor',
		description: 'Hide emails, phone and card numbers in text',
		category: 'inspect',
		icon: ShieldOff,
		keywords: 'censor'
	},

	// Video, GIF & Audio
	{
		href: '/video-to-gif/',
		name: 'Video to GIF',
		description: 'Turn a clip into a GIF',
		category: 'media',
		icon: ImagePlay
	},
	{
		href: '/gif-frames/',
		name: 'GIF Frames',
		description: 'Split a GIF into frames',
		category: 'media',
		icon: Film
	},
	{
		href: '/gif-crop/',
		name: 'GIF Cropper',
		description: 'Crop an animated GIF',
		category: 'media',
		icon: Crop
	},
	{
		href: '/gif-optimize/',
		name: 'GIF Optimizer',
		description: 'Make a GIF smaller',
		category: 'media',
		icon: Shrink
	},
	{
		href: '/video-compress/',
		name: 'Compress Video',
		description: 'Shrink a video file',
		category: 'media',
		icon: Video
	},
	{
		href: '/video-trim/',
		name: 'Trim Video',
		description: 'Cut the start and end',
		category: 'media',
		icon: Scissors
	},
	{
		href: '/video-crop/',
		name: 'Crop Video',
		description: 'Crop the video frame',
		category: 'media',
		icon: Clapperboard
	},
	{
		href: '/video-thumbnail/',
		name: 'Thumbnail Grabber',
		description: 'Save a frame as an image',
		category: 'media',
		icon: Camera,
		keywords: 'screenshot still'
	},
	{
		href: '/video-convert/',
		name: 'Video Converter',
		description: 'Change the video format',
		category: 'media',
		icon: FileVideoCamera,
		keywords: 'mp4 webm'
	},
	{
		href: '/audio/',
		name: 'Audio Editor',
		description: 'Trim, fade and change the volume',
		category: 'media',
		icon: AudioLines
	},
	{
		href: '/audio-extract/',
		name: 'Extract Audio',
		description: 'Pull the soundtrack out of a video',
		category: 'media',
		icon: Music,
		keywords: 'mp3'
	},

	// PDF & Paperwork
	{
		href: '/merge-pdfs/',
		name: 'Merge PDFs',
		description: 'Combine PDFs into one',
		category: 'docs',
		icon: Combine
	},
	{
		href: '/split-pdf/',
		name: 'Split PDF',
		description: 'Split pages into files',
		category: 'docs',
		icon: Split
	},
	{
		href: '/compress-pdf/',
		name: 'Compress PDF',
		description: 'Reduce PDF size',
		category: 'docs',
		icon: Shrink
	},
	{
		href: '/sign-pdf/',
		name: 'Sign PDF',
		description: 'Add a signature',
		category: 'docs',
		icon: Signature
	},
	{
		href: '/watermark-pdf/',
		name: 'Watermark PDF',
		description: 'Stamp text across pages',
		category: 'docs',
		icon: Stamp
	},
	{
		href: '/password-pdf/',
		name: 'Lock PDF',
		description: 'Password-protect a PDF',
		category: 'docs',
		icon: FileKey,
		keywords: 'password encrypt'
	},
	{
		href: '/pdf-to-images/',
		name: 'PDF to Images',
		description: 'Save each page as an image',
		category: 'docs',
		icon: Images
	},
	{
		href: '/pdf-to-text/',
		name: 'PDF to Text',
		description: 'Pull the text out of a PDF',
		category: 'docs',
		icon: FileText
	},
	{
		href: '/invoice/',
		name: 'Invoice Generator',
		description: 'Make a PDF invoice',
		category: 'docs',
		icon: Receipt,
		keywords: 'business bill'
	},
	{
		href: '/receipt/',
		name: 'Receipt Generator',
		description: 'Make a PDF receipt',
		category: 'docs',
		icon: Receipt,
		keywords: 'business'
	},
	{
		href: '/expense-report/',
		name: 'Expense Report',
		description: 'Total up expenses as a PDF',
		category: 'docs',
		icon: Wallet,
		keywords: 'business'
	},

	// Design
	{
		href: '/color-converter/',
		name: 'Color Converter',
		description: 'HEX, RGB, HSL and OKLCH',
		category: 'design',
		icon: Pipette
	},
	{
		href: '/palette-generator/',
		name: 'Palette Generator',
		description: 'Build a color scheme',
		category: 'design',
		icon: SwatchBook
	},
	{
		href: '/gradient-generator/',
		name: 'Gradient Generator',
		description: 'Make CSS gradients',
		category: 'design',
		icon: Blend
	},
	{
		href: '/shadow-generator/',
		name: 'Shadow Generator',
		description: 'Make CSS box shadows',
		category: 'design',
		icon: Layers2
	},
	{
		href: '/border-radius-generator/',
		name: 'Border Radius',
		description: 'Shape CSS corners',
		category: 'design',
		icon: RectangleHorizontal
	},
	{
		href: '/contrast-checker/',
		name: 'Contrast Checker',
		description: 'Check WCAG text contrast',
		category: 'design',
		icon: Contrast,
		keywords: 'accessibility a11y'
	},

	// Code & Text
	{
		href: '/json-formatter/',
		name: 'JSON Formatter',
		description: 'Pretty-print and validate JSON',
		category: 'code',
		icon: Braces
	},
	{
		href: '/json-viewer/',
		name: 'JSON Viewer',
		description: 'Browse JSON as a tree',
		category: 'code',
		icon: Braces
	},
	{
		href: '/yaml-formatter/',
		name: 'YAML Formatter',
		description: 'Tidy and convert YAML',
		category: 'code',
		icon: CodeXml
	},
	{
		href: '/sql-formatter/',
		name: 'SQL Formatter',
		description: 'Format SQL queries',
		category: 'code',
		icon: Database
	},
	{
		href: '/csv-viewer/',
		name: 'CSV Viewer',
		description: 'Open a CSV as a table',
		category: 'code',
		icon: Table2,
		keywords: 'spreadsheet'
	},
	{
		href: '/regex-tester/',
		name: 'Regex Tester',
		description: 'Try a regular expression live',
		category: 'code',
		icon: Regex
	},
	{
		href: '/diff-checker/',
		name: 'Diff Checker',
		description: 'Compare two texts',
		category: 'code',
		icon: Diff
	},
	{
		href: '/hash-generator/',
		name: 'Hash Generator',
		description: 'SHA hashes and HMACs',
		category: 'code',
		icon: Hash,
		keywords: 'sha256 sha1 hmac checksum'
	},
	{
		href: '/uuid-generator/',
		name: 'UUID Generator',
		description: 'Random v4 and v7 UUIDs',
		category: 'code',
		icon: FingerprintPattern,
		keywords: 'guid'
	},
	{
		href: '/nanoid-generator/',
		name: 'Nano ID',
		description: 'Short random IDs',
		category: 'code',
		icon: FingerprintPattern
	},
	{
		href: '/secret-key/',
		name: 'Secret Key',
		description: 'Random 256-bit keys in hex or Base64',
		category: 'code',
		icon: KeyRound,
		keywords: 'token api'
	},
	{
		href: '/jwt-inspector/',
		name: 'JWT Inspector',
		description: 'Decode a JSON Web Token',
		category: 'code',
		icon: ShieldCheck
	},
	{
		href: '/base64/',
		name: 'Base64',
		description: 'Encode and decode Base64',
		category: 'code',
		icon: Binary
	},
	{
		href: '/url-encoder/',
		name: 'URL Encoder',
		description: 'Percent-encode text',
		category: 'code',
		icon: Link2
	},
	{
		href: '/html-entities/',
		name: 'HTML Entities',
		description: 'Escape and unescape HTML',
		category: 'code',
		icon: CodeXml
	},
	{
		href: '/markdown-editor/',
		name: 'Markdown Editor',
		description: 'Write with a live preview',
		category: 'code',
		icon: TextCursorInput
	},
	{
		href: '/text-cleaner/',
		name: 'Text Cleaner',
		description: 'Remove extra spaces, dedupe and sort lines',
		category: 'code',
		icon: Eraser
	},
	{
		href: '/word-counter/',
		name: 'Word Counter',
		description: 'Count words and characters',
		category: 'code',
		icon: TextSearch
	},
	{
		href: '/extract-contacts/',
		name: 'Extract URLs & Emails',
		description: 'Pull links and addresses out of text',
		category: 'code',
		icon: Mail
	},

	// Everyday
	{
		href: '/password-generators/',
		name: 'Password Generator',
		description: 'Passphrases, passcodes and PINs',
		category: 'everyday',
		icon: Lock,
		keywords: 'passphrase pin',
		popular: true
	},
	{
		href: '/qr-generator/',
		name: 'QR Generator',
		description: 'Make a QR code',
		category: 'everyday',
		icon: QrCode
	},
	{
		href: '/qr-reader/',
		name: 'QR Reader',
		description: 'Read a QR code from an image',
		category: 'everyday',
		icon: ScanQrCode,
		keywords: 'scan'
	},
	{
		href: '/zip/',
		name: 'File Zipper',
		description: 'Put files into a ZIP',
		category: 'everyday',
		icon: FolderArchive,
		keywords: 'archive compress'
	},
	{
		href: '/unzip/',
		name: 'File Unzipper',
		description: 'Open a ZIP archive',
		category: 'everyday',
		icon: FolderOpen,
		keywords: 'extract archive'
	},
	{
		href: '/calculator/',
		name: 'Calculator',
		description: 'A plain calculator',
		category: 'everyday',
		icon: Calculator,
		keywords: 'math'
	},
	{
		href: '/unit-converter/',
		name: 'Unit Converter',
		description: 'Length, weight, temperature and more',
		category: 'everyday',
		icon: Ruler
	},
	{
		href: '/compound-interest/',
		name: 'Compound Interest',
		description: 'Watch savings grow',
		category: 'everyday',
		icon: TrendingUp,
		keywords: 'finance investing'
	},
	{
		href: '/dice/',
		name: 'Dice Roller',
		description: 'Roll d4 to d100',
		category: 'everyday',
		icon: Dice5,
		keywords: 'random d20'
	},
	{
		href: '/convert/',
		name: 'All Converters',
		description: 'Every format-to-format converter',
		category: 'convert',
		icon: ArrowLeftRight
	}
];

/** A stable slug for view-transition names. */
export function toolSlug(tool: Tool): string {
	return tool.href.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home';
}

/** Look up a category by id. */
export function categoryById(id: CategoryId) {
	return CATEGORIES.find((category) => category.id === id);
}

/** Home-page anchor for a category section (`/#convert`). */
export function categoryHref(id: CategoryId): string {
	return `/#${id}`;
}

/** Tools in a category, in registry order. */
export function toolsInCategory(id: CategoryId): Tool[] {
	return TOOLS.filter((tool) => tool.category === id);
}

/**
 * Sibling tools for internal linking. Excludes the current tool.
 * Caps the list so tool pages stay scannable.
 */
export function relatedTools(tool: Tool, limit = 8): Tool[] {
	return toolsInCategory(tool.category)
		.filter((candidate) => candidate.href !== tool.href)
		.slice(0, limit);
}

/** Find the tool whose page contains `pathname`, preferring the longest match. */
export function toolForPath(pathname: string): Tool | undefined {
	let best: Tool | undefined;
	for (const tool of TOOLS) {
		if (tool.href.includes('?') || !pathname.startsWith(tool.href)) continue;
		if (!best || tool.href.length > best.href.length) best = tool;
	}
	return best;
}

/** Score a tool against a search query. Zero means no match. */
export function scoreTool(tool: Tool, query: string): number {
	const q = query.trim().toLowerCase();
	if (!q) return 1;
	const name = tool.name.toLowerCase();
	if (name.startsWith(q)) return 4;
	if (name.includes(q)) return 3;
	const haystack = `${name} ${tool.description} ${tool.keywords ?? ''}`.toLowerCase();
	const words = q.split(/\s+/);
	if (words.every((w) => haystack.includes(w))) return 2;
	return 0;
}

export function searchTools(query: string): Tool[] {
	return TOOLS.map((tool) => ({ tool, score: scoreTool(tool, query) }))
		.filter((r) => r.score > 0)
		.sort((a, b) => b.score - a.score)
		.map((r) => r.tool);
}

/** Same-category neighbors for on-page “Related tools” blocks. */
export function relatedTools(currentHref: string, limit = 6): Tool[] {
	const current = TOOLS.find((tool) => tool.href === currentHref);
	if (!current) return [];
	return TOOLS.filter(
		(tool) => tool.category === current.category && tool.href !== currentHref
	).slice(0, limit);
}
