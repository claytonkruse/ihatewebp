<script lang="ts" module>
	// The X over WebP: two curved strokes in a 240 x 90 box. Each is a main stroke that stops short plus thin
	// bristles that run on to the end, so the ends look dry. The second slash is heavier.
	const X_STROKES: [number, number][][] = [
		[
			[-10, 10],
			[120, 46],
			[250, 84]
		],
		[
			[250, 8],
			[118, 50],
			[-10, 86]
		]
	];
	const X_BRISTLES = [
		[-7, 0.1, 1, 3.5, 0.75],
		[-2.5, 0.02, 0.96, 3, 0.6],
		[3, 0.06, 0.99, 4, 0.7],
		[7.5, 0.14, 0.92, 3, 0.65]
	];

	function quad([a, c, b]: [number, number][], t: number): [number, number] {
		const u = 1 - t;
		return [
			u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
			u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]
		];
	}

	function xPath(
		curve: [number, number][],
		t0: number,
		t1: number,
		off: number,
		w: number,
		op: number,
		filter: string
	) {
		const [a, , b] = curve;
		const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
		const nx = -(b[1] - a[1]) / len;
		const ny = (b[0] - a[0]) / len;
		const points: string[] = [];
		for (let i = 0; i <= 16; i++) {
			const [x, y] = quad(curve, t0 + ((t1 - t0) * i) / 16);
			points.push(`${(x + nx * off).toFixed(1)} ${(y + ny * off).toFixed(1)}`);
		}
		return `<path pathLength="1" d="M${points.join(' L')}" style="stroke-width:${w};opacity:${op}" filter="url(#${filter})"/>`;
	}

	function markX(filter: string) {
		return X_STROKES.map((curve, i) => {
			const weight = i === 1 ? 1.2 : 1;
			return (
				'<g>' +
				xPath(curve, 0, 0.84, 0, 13 * weight, 1, filter) +
				X_BRISTLES.map(([off, t0, t1, w, op]) =>
					xPath(curve, t0, t1, off, w * weight, op, filter)
				).join('') +
				'</g>'
			);
		}).join('');
	}
</script>

<script lang="ts">
	import { onMount, untrack } from 'svelte';

	let {
		class: className = '',
		href,
		playOnLoad = false
	}: { class?: string; href?: string; playOnLoad?: boolean } = $props();

	const uid = $props.id();
	const xHtml = markX(`${uid}-roughx`);

	let pair: HTMLSpanElement | undefined = $state();
	let hate: HTMLSpanElement | undefined = $state();
	let webpText: HTMLSpanElement | undefined = $state();
	let trail: SVGSVGElement | undefined = $state();
	let trailHtml = $state('');
	// The underline is drawn straight (0) or swooping (1), picked at random on each hover.
	let variant = $state(0);

	const pts = (x0: number, x1: number, f: (x: number) => number) => {
		const out: [number, number][] = [];
		for (let x = x0; x < x1; x += 8) out.push([x, f(x)]);
		out.push([x1, f(x1)]);
		return out;
	};
	const toD = (p: [number, number][]) =>
		'M' + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');

	// Draws the dry-brush underline in a 1000 x 60 box spanning HATE and WebP. It is solid under HATE, starts to
	// dry out partway through the E, and is completely gone just before the b of WebP.
	function draw() {
		if (!trail || !hate || !webpText?.firstChild) return;
		const box = trail.getBoundingClientRect();
		if (!box.width) return;
		const toX = (px: number) => ((px - box.left) / box.width) * 1000;

		const range = document.createRange();
		range.setStart(webpText.firstChild, 0);
		range.setEnd(webpText.firstChild, 2);
		const hateEnd = Math.max(60, Math.min(985, toX(hate.getBoundingClientRect().right)));
		const x0 = 2;
		const dry = hateEnd * 0.78;
		const end = Math.max(dry + 60, Math.min(995, toX(range.getBoundingClientRect().right) - 14));
		const rest = end - dry;
		let gradients = 0;

		const version = (bow: number) => {
			const y = (x: number) => 40 - bow * Math.sin((Math.PI * (x - x0)) / (end - x0));
			const at = (k: number) => dry + rest * k;
			const stroke = (p: [number, number][], w: number, paint: string) =>
				`<path d="${toD(p)}" style="fill:none;stroke:${paint};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round" filter="url(#${uid}-rough)"/>`;
			// Most of the ink goes early, the tail is faint, and it reaches zero at x2.
			const gradient = (x1: number, x2: number, op = 1) => {
				const id = `${uid}-g${gradients++}`;
				const stop = (o: number, a: number) =>
					`<stop offset="${o}" style="stop-color:var(--primary);stop-opacity:${a * op}"/>`;
				return [
					`url(#${id})`,
					`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" x2="${x2}" y1="0" y2="0">` +
						stop(0, 1) +
						stop(0.5, 0.5) +
						stop(0.8, 0.18) +
						stop(1, 0) +
						'</linearGradient>'
				];
			};

			// The main stroke runs out of ink first; bristles carry on, thinner and fainter, spreading slightly.
			const [paint, defs] = gradient(dry, at(0.45));
			let out = defs + stroke(pts(x0, at(0.45), y), 17, paint);
			for (const [dy, reach, wf, op] of [
				[-5, 0.85, 0.18, 0.8],
				[1, 1, 0.13, 0.6],
				[6, 0.72, 0.17, 0.7],
				[-1, 0.6, 0.15, 0.9]
			]) {
				const from = x0 + (dry - x0) * 0.85;
				const [bristlePaint, bristleDefs] = gradient(from, at(reach), op);
				const spread = (x: number) => y(x) + dy * (1 + (x > dry ? ((x - dry) / rest) * 0.5 : 0));
				out += bristleDefs + stroke(pts(from, at(reach), spread), 17 * wf * 1.4, bristlePaint);
			}
			return out;
		};

		trailHtml = `<g class="v v0">${version(0)}</g><g class="v v1">${version(7)}</g>`;
	}

	// Picks after the old underline has faded out, so the swap is never visible.
	function onenter() {
		setTimeout(() => (variant = Math.random() < 0.5 ? 0 : 1), 360);
	}

	// True while the animation plays without a hover (playOnLoad).
	let playing = $state(false);
	// With playOnLoad, the underline starts hidden and the intro slashes it in.
	let preload = $state(untrack(() => playOnLoad));

	onMount(() => {
		let timers: ReturnType<typeof setTimeout>[] = [];
		document.fonts.ready.then(() => {
			draw();
			if (!playOnLoad) return;
			if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
				preload = false;
				return;
			}
			// Play once shortly after load, hold the crossed-out pose for a moment, then return to rest.
			timers = [
				setTimeout(() => {
					onenter();
					playing = true;
				}, 400),
				setTimeout(() => {
					playing = false;
					preload = false;
				}, 2600)
			];
		});
		const observer = new ResizeObserver(draw);
		if (pair) observer.observe(pair);
		return () => {
			observer.disconnect();
			timers.forEach(clearTimeout);
		};
	});
</script>

<svelte:element
	this={href ? 'a' : 'span'}
	{href}
	class="wordmark {className}"
	class:playing
	class:preload
	style:view-transition-name="wordmark"
	onpointerenter={onenter}
	onfocus={onenter}
	role={href ? undefined : 'img'}
	aria-label="iHATEWebP"
>
	<span class="i" aria-hidden="true">i</span><span class="pair" bind:this={pair} aria-hidden="true"
		><span class="hate" bind:this={hate}>HATE</span><span class="webp"
			><span class="w" bind:this={webpText}>WebP</span><svg
				class="mx"
				viewBox="0 0 240 90"
				preserveAspectRatio="none">{@html xHtml}</svg
			></span
		><svg
			class="trail"
			bind:this={trail}
			data-v={variant}
			viewBox="0 0 1000 60"
			preserveAspectRatio="none">{@html trailHtml}</svg
		></span
	><svg class="defs" width="0" height="0" aria-hidden="true">
		<filter id="{uid}-rough" filterUnits="userSpaceOnUse" x="-80" y="-80" width="1160" height="240">
			<feTurbulence type="fractalNoise" baseFrequency="0.03 0.25" numOctaves="2" seed="7" />
			<feDisplacementMap in="SourceGraphic" scale="7" />
		</filter>
		<filter id="{uid}-roughx" filterUnits="userSpaceOnUse" x="-60" y="-60" width="360" height="220">
			<feTurbulence type="fractalNoise" baseFrequency="0.06 0.12" numOctaves="2" seed="3" />
			<feDisplacementMap in="SourceGraphic" scale="4" />
		</filter>
	</svg>
</svelte:element>

<style>
	.wordmark {
		display: inline-flex;
		align-items: center;
		white-space: nowrap;
		line-height: 1;
		color: var(--foreground);
		font-weight: 500;
	}
	.i,
	.webp {
		font-family: 'Sora Variable', 'Manrope Variable', sans-serif;
		font-weight: 500;
		letter-spacing: -0.02em;
	}
	.pair {
		position: relative;
		display: inline-flex;
		align-items: center;
	}
	.hate {
		position: relative;
		z-index: 1;
		display: inline-block;
		margin-inline: 0.06em;
		font-family: 'Unbounded Variable', 'Manrope Variable', sans-serif;
		font-size: 0.96em;
		font-weight: 900;
		letter-spacing: -0.03em;
		color: var(--primary);
		transition: transform 0.18s ease-out;
	}
	.webp {
		position: relative;
		display: inline-block;
	}
	.w {
		position: relative;
		z-index: 1;
	}
	.defs {
		position: absolute;
	}

	/* The dry-brush underline. */
	.trail {
		position: absolute;
		left: -0.02em;
		bottom: -0.36em;
		width: calc(100% + 0.06em);
		height: 0.5em;
		overflow: visible;
		pointer-events: none;
	}
	.trail :global(.v) {
		display: none;
	}
	.trail[data-v='0'] :global(.v0),
	.trail[data-v='1'] :global(.v1) {
		display: inline;
	}

	/* The X over WebP, hidden until hover. */
	.mx {
		position: absolute;
		top: 0.06em;
		left: -0.05em;
		z-index: 2;
		width: calc(100% + 0.1em);
		height: 0.92em;
		overflow: visible;
		pointer-events: none;
	}
	.mx :global(path) {
		fill: none;
		stroke: var(--primary);
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		transition: stroke-dashoffset 0.1s ease-in;
	}

	/* On hover: HATE snaps into a small tilt. The old underline fades (0.3s), a short pause (0.15s), then the new
	   one slashes in (0.2s). Two quick slashes cross WebP out, and WebP shudders as each one lands. */
	.wordmark:is(:hover, :focus-visible, .playing) .hate {
		transform: rotate(-3deg) scale(1.03);
		transition: transform 0.07s cubic-bezier(0.3, 0, 0.1, 1);
	}
	.wordmark:is(:hover, :focus-visible, .playing) .trail {
		animation: draw 0.65s both;
	}
	.wordmark:is(:hover, :focus-visible, .playing) .mx :global(path) {
		stroke-dashoffset: 0;
		transition: stroke-dashoffset 0.12s cubic-bezier(0.25, 0, 1, 1) 0.69s;
	}
	.wordmark:is(:hover, :focus-visible, .playing) .mx :global(g + g path) {
		transition-delay: 0.87s;
	}
	.wordmark:is(:hover, :focus-visible, .playing) .webp {
		animation: shudder 0.38s 0.81s linear;
	}

	/* The load intro: the underline starts hidden, so it skips the fade and only slashes in, on the same timing. */
	.wordmark.preload .trail {
		opacity: 0;
	}
	.wordmark.preload.playing .trail {
		animation-name: draw-in;
	}
	@keyframes draw-in {
		0%,
		69.2% {
			opacity: 0;
			clip-path: inset(-400% -10% -400% -10%);
		}
		69.3% {
			opacity: 1;
			clip-path: inset(-400% 100% -400% -10%);
			animation-timing-function: cubic-bezier(0.25, 0, 1, 1);
		}
		100% {
			opacity: 1;
			clip-path: inset(-400% -10% -400% -10%);
		}
	}

	@keyframes draw {
		0% {
			opacity: 1;
			clip-path: inset(-400% -10% -400% -10%);
			animation-timing-function: ease-in-out;
		}
		46.2% {
			opacity: 0;
			clip-path: inset(-400% -10% -400% -10%);
		}
		69.2% {
			opacity: 0;
			clip-path: inset(-400% -10% -400% -10%);
		}
		69.3% {
			opacity: 1;
			clip-path: inset(-400% 100% -400% -10%);
			animation-timing-function: cubic-bezier(0.25, 0, 1, 1);
		}
		100% {
			opacity: 1;
			clip-path: inset(-400% -10% -400% -10%);
		}
	}
	@keyframes shudder {
		0%,
		32%,
		47%,
		80%,
		100% {
			transform: none;
		}
		8% {
			transform: translate(0.03em, 0);
		}
		16% {
			transform: translate(-0.026em, 0.01em);
		}
		24% {
			transform: translate(0.012em, 0);
		}
		55% {
			transform: translate(0.042em, 0);
		}
		63% {
			transform: translate(-0.036em, 0.014em);
		}
		71% {
			transform: translate(0.018em, 0);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.wordmark .trail,
		.wordmark .webp {
			animation: none !important;
		}
		.hate,
		.mx :global(path) {
			transition: none !important;
		}
	}
</style>
