/** A small burst of confetti from the last place the pointer touched, shown when a file is saved. */

let lastX = -1;
let lastY = -1;

if (typeof window !== 'undefined') {
	window.addEventListener(
		'pointerdown',
		(e) => {
			lastX = e.clientX;
			lastY = e.clientY;
		},
		{ capture: true, passive: true }
	);
}

const COLORS = ['#ef4444', '#f87171', '#fafaf9', '#fb923c', '#1c1917'];

export function celebrate() {
	if (typeof window === 'undefined') return;
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	const x = lastX >= 0 ? lastX : window.innerWidth / 2;
	const y = lastY >= 0 ? lastY : window.innerHeight / 2;

	const layer = document.createElement('div');
	layer.setAttribute('aria-hidden', 'true');
	layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden';
	document.body.append(layer);

	const pieces = 18;
	for (let i = 0; i < pieces; i++) {
		const piece = document.createElement('span');
		const size = 4 + Math.random() * 5;
		piece.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${size * 1.6}px;border-radius:1px;background:${COLORS[i % COLORS.length]}`;
		layer.append(piece);

		const angle = (Math.PI * 2 * i) / pieces + Math.random() * 0.4;
		const distance = 50 + Math.random() * 60;
		const dx = Math.cos(angle) * distance;
		const dy = Math.sin(angle) * distance - 30;
		piece.animate(
			[
				{ transform: 'translate(-50%, -50%) rotate(0deg)', opacity: 1 },
				{
					transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 60}px)) rotate(${Math.random() * 540 - 270}deg)`,
					opacity: 0
				}
			],
			{
				duration: 700 + Math.random() * 300,
				easing: 'cubic-bezier(0.2, 0.6, 0.4, 1)',
				fill: 'forwards'
			}
		);
	}

	setTimeout(() => layer.remove(), 1100);
}
