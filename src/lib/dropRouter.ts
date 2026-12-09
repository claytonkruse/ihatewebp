/** Map a detected file category to tools that can open it. */

import type { DetectedFileType } from './fileType';

export type ToolOption = {
	href: string;
	label: string;
	description: string;
};

const IMAGE_TOOLS: ToolOption[] = [
	{ href: '/convert/png/', label: 'Convert to PNG', description: 'Save as PNG' },
	{ href: '/convert/jpeg/', label: 'Convert to JPEG', description: 'Save as JPEG' },
	{ href: '/compress/', label: 'Compress', description: 'Shrink the file size' },
	{
		href: '/image-editor/',
		label: 'Image Editor',
		description: 'Draw, erase, rotate, and flip'
	},
	{ href: '/crop/', label: 'Crop', description: 'Free-form or fixed-ratio crop' },
	{ href: '/resize/', label: 'Resize', description: 'Set width and height' },
	{ href: '/batch-resize/', label: 'Batch Resize', description: 'Resize many images to a ZIP' },
	{ href: '/adjust/', label: 'Adjustments', description: 'Brightness, contrast, saturation' },
	{ href: '/filters/', label: 'Filters', description: 'Grayscale, sepia, blur, sharpen' },
	{ href: '/annotate/', label: 'Annotate', description: 'Draw text, arrows, and boxes' },
	{
		href: '/screenshot-frame/',
		label: 'Screenshot Framer',
		description: 'Frame a screenshot on a background'
	},
	{
		href: '/compress-compare/',
		label: 'Compression Compare',
		description: 'Compare JPEG qualities and sizes'
	},
	{ href: '/palette/', label: 'Color Palette', description: 'List the main colors' },
	{ href: '/ascii/', label: 'ASCII Art', description: 'Turn the image into ASCII' },
	{ href: '/ela/', label: 'Error Level Analysis', description: 'Highlight recompression differences' },
	{ href: '/export-formats/', label: 'BMP / TIFF / TGA', description: 'Export uncommon formats' },
	{ href: '/flip/', label: 'Flip', description: 'Mirror horizontally or vertically' },
	{ href: '/rotate/', label: 'Rotate', description: 'Rotate in 90° steps' },
	{ href: '/caption/', label: 'Add Caption', description: 'Polaroid or bar caption' },
	{ href: '/round/', label: 'Round', description: 'Round corners or crop to a circle' },
	{ href: '/letterbox/', label: 'Letterbox', description: 'Pad to an aspect ratio' },
	{
		href: '/replace-transparency/',
		label: 'Replace Transparency',
		description: 'Flatten onto a solid color'
	},
	{ href: '/metadata/', label: 'Metadata Viewer', description: 'Show EXIF and GPS' },
	{ href: '/strip-metadata/', label: 'Remove Metadata', description: 'Strip EXIF and GPS' },
	{ href: '/favicon/', label: 'Icon Maker', description: 'Build a favicon pack' },
	{
		href: '/reverse-image-search/',
		label: 'Reverse Image Search',
		description: 'Search with a public image URL'
	}
];

const PDF_TOOLS: ToolOption[] = [
	{ href: '/merge-pdfs/', label: 'Merge PDFs', description: 'Combine PDFs into one' },
	{ href: '/split-pdf/', label: 'Split PDF', description: 'Split pages into files' },
	{ href: '/compress-pdf/', label: 'Compress PDF', description: 'Reduce PDF size' },
	{ href: '/sign-pdf/', label: 'Sign PDF', description: 'Add a signature' },
	{ href: '/watermark-pdf/', label: 'Watermark PDF', description: 'Add a watermark' },
	{ href: '/password-pdf/', label: 'Password-Protect PDF', description: 'Encrypt with a password' },
	{ href: '/pdf-to-images/', label: 'PDF to Images', description: 'Render pages as images' },
	{ href: '/pdf-to-text/', label: 'PDF to Text', description: 'Extract text from a PDF' }
];

const SVG_TOOLS: ToolOption[] = [
	{ href: '/rasterize/', label: 'Rasterize SVG', description: 'Render SVG to PNG' },
	...IMAGE_TOOLS
];

const AUDIO_TOOLS: ToolOption[] = [
	{
		href: '/audio/',
		label: 'Audio Editor',
		description: 'Trim, volume, fade, and waveform'
	}
];

const VIDEO_TOOLS: ToolOption[] = [
	{
		href: '/video-compress/',
		label: 'Compress Video',
		description: 'Lower resolution and bitrate'
	},
	{
		href: '/audio-extract/',
		label: 'Extract Audio',
		description: 'Save the audio track as WAV'
	}
];

const ARCHIVE_TOOLS: ToolOption[] = [
	{ href: '/unzip/', label: 'Unzip', description: 'Open a ZIP and save files inside' }
];

/** Tools that can handle this detected type (may be empty). */
export function toolsForDetectedType(detected: DetectedFileType | undefined): ToolOption[] {
	if (!detected) {
		return [
			{
				href: '/file-type/',
				label: 'File Type Detector',
				description: 'Inspect the first bytes of an unknown file'
			}
		];
	}

	switch (detected.id) {
		case 'svg':
			return SVG_TOOLS;
		case 'zip':
			return ARCHIVE_TOOLS;
		case 'pdf':
			return PDF_TOOLS;
		default:
			break;
	}

	switch (detected.category) {
		case 'image':
			return IMAGE_TOOLS;
		case 'audio':
			return AUDIO_TOOLS;
		case 'video':
			return VIDEO_TOOLS;
		case 'archive':
			return ARCHIVE_TOOLS;
		case 'document':
			return PDF_TOOLS;
		default:
			return [
				{
					href: '/file-type/',
					label: 'File Type Detector',
					description: `Detected ${detected.label}. No editing tool matches yet.`
				}
			];
	}
}
