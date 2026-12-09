// Canvas helpers for the image tools. Every transform loads its input, draws it onto
// an off-screen canvas, and returns a data URL.

export type ImageSource = string | File;

export type CaptionStyle = 'polaroid' | 'bar';

export type RoundShape = 'rounded' | 'squircle' | 'circle';

export class ImageUtils {
	static loadURL(url: URL | string): Promise<HTMLImageElement> {
		return new Promise((res, rej) => {
			const img = new Image();
			img.addEventListener('error', () => rej());
			img.addEventListener('load', () => res(img));

			img.src = new URL(url).href;
		});
	}

	static readDataURL(file: File): Promise<string> {
		return new Promise((res, rej) => {
			const reader = new FileReader();
			reader.addEventListener('error', () => rej());
			reader.addEventListener('load', () => {
				res(reader.result as string);
			});
			reader.readAsDataURL(file);
		});
	}

	static async loadFile(file: File): Promise<HTMLImageElement> {
		return await ImageUtils.loadURL(await ImageUtils.readDataURL(file));
	}

	static async load(source: ImageSource): Promise<HTMLImageElement> {
		if (source instanceof File) return await ImageUtils.loadFile(source);
		return await ImageUtils.loadURL(source);
	}

	static save(url: string, name: string) {
		const a = document.createElement('a');
		a.href = url;
		a.download = name;
		a.click();
		a.remove();
	}

	static async flipYaw(oldURL: string): Promise<string> {
		const img = await ImageUtils.loadURL(oldURL);
		const { canvas, ctx } = ImageUtils.createCanvas(img.width, img.height);

		ctx.translate(canvas.width, 0);
		ctx.scale(-1, 1);
		ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

		return ImageUtils.finish(canvas, img, 'image/png');
	}

	static async flipPitch(oldURL: string): Promise<string> {
		const img = await ImageUtils.loadURL(oldURL);
		const { canvas, ctx } = ImageUtils.createCanvas(img.width, img.height);

		ctx.translate(0, canvas.height);
		ctx.scale(1, -1);
		ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

		return ImageUtils.finish(canvas, img, 'image/png');
	}

	static async rotate(oldURL: string): Promise<string> {
		const img = await ImageUtils.loadURL(oldURL);
		const { canvas, ctx } = ImageUtils.createCanvas(img.height, img.width);

		ctx.rotate(Math.PI / 2);
		ctx.translate(0, 0 - canvas.width);
		ctx.drawImage(img, 0, 0);

		return ImageUtils.finish(canvas, img, 'image/png');
	}

	static async rmTransparency(old: ImageSource, bgColor: string = '#000'): Promise<string> {
		const img = await ImageUtils.load(old);
		const { canvas, ctx } = ImageUtils.createCanvas(img.width, img.height);

		ImageUtils.fill(ctx, canvas, bgColor);
		ctx.drawImage(img, 0, 0);

		return ImageUtils.finish(canvas, img, 'image/jpeg');
	}

	// Scale Vertically
	static async scaleV(
		old?: ImageSource,
		height: number = 1080,
		bgColor: string = '#00000000',
		fmt: string = 'png'
	): Promise<string> {
		if (!old) return '';
		const img = await ImageUtils.load(old);
		const { canvas, ctx } = ImageUtils.createCanvas((height / img.height) * img.width, height);

		ImageUtils.fill(ctx, canvas, bgColor);
		ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

		return ImageUtils.finish(canvas, img, 'image/' + fmt);
	}

	static async letterbox(oldURL: string, ratio: number, color: string = '#000'): Promise<string> {
		const img = await ImageUtils.loadURL(oldURL);
		const { width, height } =
			img.width / img.height > ratio
				? { width: img.width, height: img.width / ratio }
				: { width: img.height * ratio, height: img.height };
		const { canvas, ctx } = ImageUtils.createCanvas(width, height);

		ImageUtils.fill(ctx, canvas, color);
		ctx.drawImage(img, (canvas.width - img.width) / 2, (canvas.height - img.height) / 2);

		return ImageUtils.finish(canvas, img, 'image/png');
	}

	// Copies the image to the clipboard. Browsers only accept PNG for image clipboard
	// writes, so the image is re-encoded first.
	static async copy(dataURL: string): Promise<void> {
		const img = await ImageUtils.loadURL(dataURL);
		const { canvas, ctx } = ImageUtils.createCanvas(img.width, img.height);

		ctx.drawImage(img, 0, 0);

		const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));

		img.remove();
		canvas.remove();

		if (!blob) throw new Error('Could not encode the image as PNG.');
		await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
	}

	// Adds a caption. The polaroid style adds a white frame with the text below the photo.
	// The bar style puts a dark strip with white text over the bottom of the photo.
	static async caption(oldURL: string, text: string, style: CaptionStyle): Promise<string> {
		const img = await ImageUtils.loadURL(oldURL);
		const short = Math.min(img.width, img.height);

		if (style === 'polaroid') {
			const border = Math.round(short * 0.05);
			const bottom = Math.round(short * 0.22);
			const { canvas, ctx } = ImageUtils.createCanvas(
				img.width + 2 * border,
				img.height + border + bottom
			);

			ImageUtils.fill(ctx, canvas, '#fff');
			ctx.drawImage(img, border, border);

			ImageUtils.fitText(ctx, text, canvas.width - 2 * border, Math.round(bottom * 0.4));
			ctx.fillStyle = '#111';
			ctx.textAlign = 'center';
			ctx.textBaseline = 'middle';
			ctx.fillText(text, canvas.width / 2, img.height + border + bottom / 2);

			return ImageUtils.finish(canvas, img, 'image/png');
		}

		const bar = Math.round(short * 0.14);
		const { canvas, ctx } = ImageUtils.createCanvas(img.width, img.height);

		ctx.drawImage(img, 0, 0);

		ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
		ctx.fillRect(0, canvas.height - bar, canvas.width, bar);

		ImageUtils.fitText(ctx, text, canvas.width - bar, Math.round(bar * 0.5));
		ctx.fillStyle = '#fff';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText(text, canvas.width / 2, canvas.height - bar / 2);

		return ImageUtils.finish(canvas, img, 'image/png');
	}

	// Clips the image to a rounded shape and returns a PNG with transparent corners.
	// The radius is a fraction (0 to 0.5) of the shorter side and only applies to the
	// rounded style.
	static async round(oldURL: string, shape: RoundShape, radius: number = 0.2): Promise<string> {
		const img = await ImageUtils.loadURL(oldURL);
		const { canvas, ctx } = ImageUtils.createCanvas(img.width, img.height);
		const w = canvas.width;
		const h = canvas.height;

		ctx.beginPath();
		if (shape === 'circle') {
			ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 2 * Math.PI);
		} else if (shape === 'squircle') {
			ImageUtils.superellipsePath(ctx, w, h, 5);
		} else {
			ctx.roundRect(0, 0, w, h, Math.min(w, h) * radius);
		}
		ctx.closePath();
		ctx.clip();

		ctx.drawImage(img, 0, 0);

		return ImageUtils.finish(canvas, img, 'image/png');
	}

	// Center-crops the image to a square and scales it to size by size pixels.
	static async squareResize(oldURL: string, size: number): Promise<string> {
		const img = await ImageUtils.loadURL(oldURL);
		const side = Math.min(img.width, img.height);
		const { canvas, ctx } = ImageUtils.createCanvas(size, size);

		ctx.imageSmoothingQuality = 'high';
		ctx.drawImage(
			img,
			(img.width - side) / 2,
			(img.height - side) / 2,
			side,
			side,
			0,
			0,
			size,
			size
		);

		return ImageUtils.finish(canvas, img, 'image/png');
	}

	static async crop(
		oldURL: string,
		x: number,
		y: number,
		width: number,
		height: number
	): Promise<string> {
		const img = await ImageUtils.loadURL(oldURL);
		const { canvas, ctx } = ImageUtils.createCanvas(width, height);
		ctx.drawImage(img, x, y, width, height, 0, 0, width, height);
		return ImageUtils.finish(canvas, img, 'image/png');
	}

	static async resize(
		oldURL: string,
		width: number,
		height: number,
		fmt: string = 'png'
	): Promise<string> {
		const img = await ImageUtils.loadURL(oldURL);
		const { canvas, ctx } = ImageUtils.createCanvas(width, height);
		ctx.imageSmoothingQuality = 'high';
		ctx.drawImage(img, 0, 0, width, height);
		return ImageUtils.finish(canvas, img, 'image/' + fmt);
	}

	static getImageData(canvas: HTMLCanvasElement): ImageData {
		return canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
	}

	static async toCanvas(oldURL: string) {
		const img = await ImageUtils.loadURL(oldURL);
		const { canvas, ctx } = ImageUtils.createCanvas(img.width, img.height);
		ctx.drawImage(img, 0, 0);
		img.remove();
		return { canvas, ctx };
	}

	static canvasToDataURL(canvas: HTMLCanvasElement, type: string = 'image/png'): string {
		const url = canvas.toDataURL(type);
		canvas.remove();
		return url;
	}

	// Rasterize then optionally clip to a squircle before encoding as PNG.
	static async rasterizeSquircle(
		old: ImageSource,
		height: number = 1080,
		bgColor: string = '#00000000'
	): Promise<string> {
		const scaled = await ImageUtils.scaleV(old, height, bgColor, 'png');
		return ImageUtils.round(scaled, 'squircle');
	}

	private static createCanvas(width: number, height: number) {
		const canvas = document.createElement('canvas');
		canvas.width = width;
		canvas.height = height;
		return { canvas, ctx: canvas.getContext('2d')! };
	}

	// Sets the largest font size, up to maxSize, at which the text fits in maxWidth.
	// A superellipse with exponent n fills the box like a rounded rectangle, but its
	// corners curve more gently. Higher n gives a squarer shape. Around 5 is the usual
	// "squircle".
	private static superellipsePath(ctx: CanvasRenderingContext2D, w: number, h: number, n: number) {
		const steps = 360;
		const a = w / 2;
		const b = h / 2;
		for (let i = 0; i <= steps; i++) {
			const t = (i / steps) * 2 * Math.PI;
			const cos = Math.cos(t);
			const sin = Math.sin(t);
			const x = a + a * Math.sign(cos) * Math.abs(cos) ** (2 / n);
			const y = b + b * Math.sign(sin) * Math.abs(sin) ** (2 / n);
			if (i === 0) ctx.moveTo(x, y);
			else ctx.lineTo(x, y);
		}
	}

	private static fitText(
		ctx: CanvasRenderingContext2D,
		text: string,
		maxWidth: number,
		maxSize: number
	) {
		let size = maxSize;
		ctx.font = `${size}px sans-serif`;
		while (size > 8 && ctx.measureText(text).width > maxWidth) {
			size--;
			ctx.font = `${size}px sans-serif`;
		}
	}

	private static fill(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, color: string) {
		ctx.fillStyle = color;
		ctx.fillRect(0, 0, canvas.width, canvas.height);
	}

	// Encodes the canvas and removes the temporary elements.
	private static finish(canvas: HTMLCanvasElement, img: HTMLImageElement, type: string): string {
		const url = canvas.toDataURL(type);

		img.remove();
		canvas.remove();

		return url;
	}
}
