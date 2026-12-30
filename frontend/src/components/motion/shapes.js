// Formes organiques de Baume. Chaque forme est une liste de rayons mesurés aux
// mêmes angles : passer de l'une à l'autre revient à mélanger deux listes.
const POINTS = 144;
const TAU = Math.PI * 2;

const RADIUS = {
	galet: (a) => 1 + 0.09 * Math.cos(2 * a + 0.7) + 0.05 * Math.cos(3 * a + 1.3),
	fleur: (a) => 1 + 0.1 * Math.cos(6 * a),
	trefle: (a) => 1 + 0.15 * Math.cos(4 * a + Math.PI / 4),
	petale: (a) => 1 + 0.12 * Math.cos(3 * a - 0.6),
	goutte: (a) => 1 + 0.11 * Math.cos(2 * a - 0.9) - 0.04 * Math.sin(5 * a),
	festons: (a) => 1 + 0.035 * Math.cos(14 * a),
};

function toPoints(radius) {
	const raw = Array.from({ length: POINTS }, (_, i) => {
		const a = (i / POINTS) * TAU;
		const r = radius(a);
		return [r * Math.cos(a), r * Math.sin(a)];
	});
	const xs = raw.map((p) => p[0]);
	const ys = raw.map((p) => p[1]);
	const x0 = Math.min(...xs);
	const y0 = Math.min(...ys);
	const w = Math.max(...xs) - x0;
	const h = Math.max(...ys) - y0;
	return raw.map(([x, y]) => [(x - x0) / w, (y - y0) / h]);
}

export const SHAPES = Object.fromEntries(
	Object.entries(RADIUS).map(([name, fn]) => [name, toPoints(fn)]),
);

export function mixShapes(from, to, t) {
	return from.map(([x, y], i) => [
		x + (to[i][0] - x) * t,
		y + (to[i][1] - y) * t,
	]);
}

export function shapeToPath(points, scale = 1) {
	return `M${points
		.map(([x, y]) => `${(x * scale).toFixed(4)} ${(y * scale).toFixed(4)}`)
		.join("L")}Z`;
}

export const prefersReducedMotion = () =>
	window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const hasFinePointer = () =>
	window.matchMedia("(hover: hover) and (pointer: fine)").matches;
