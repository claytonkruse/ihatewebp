// Canvas helpers for the image tools. Every transform loads its input, draws it onto
// an off-screen canvas, and returns a data URL.

export type ImageSource = string | File;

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

	private static createCanvas(width: number, height: number) {
		const canvas = document.createElement('canvas');
		canvas.width = width;
		canvas.height = height;
		return { canvas, ctx: canvas.getContext('2d')! };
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
