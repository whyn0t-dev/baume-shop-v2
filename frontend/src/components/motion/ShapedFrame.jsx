import React, { useEffect, useId, useRef } from "react";
import { SHAPES, mixShapes, prefersReducedMotion, shapeToPath } from "./shapes";

const DURATION = 750;
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

// Découpe son contenu dans une forme organique et l'anime quand `shape` change.
export default function ShapedFrame({ shape = "galet", className = "", children }) {
	const id = `baume-forme-${useId().replace(/[^\w-]/g, "")}`;
	const pathRef = useRef(null);
	const points = useRef(SHAPES[shape]);
	const initial = useRef(shapeToPath(SHAPES[shape]));

	useEffect(() => {
		const target = SHAPES[shape];
		const path = pathRef.current;
		if (!path || points.current === target) return undefined;

		if (prefersReducedMotion()) {
			points.current = target;
			path.setAttribute("d", shapeToPath(target));
			return undefined;
		}

		const from = points.current;
		const start = performance.now();
		let frame = requestAnimationFrame(function step(now) {
			const t = Math.min(1, Math.max(0, (now - start) / DURATION));
			points.current = t === 1 ? target : mixShapes(from, target, ease(t));
			path.setAttribute("d", shapeToPath(points.current));
			if (t < 1) frame = requestAnimationFrame(step);
		});
		return () => cancelAnimationFrame(frame);
	}, [shape]);

	return (
		<div className={`relative ${className}`}>
			<svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
				<clipPath id={id} clipPathUnits="objectBoundingBox">
					<path ref={pathRef} d={initial.current} />
				</clipPath>
			</svg>
			<div className="absolute inset-0" style={{ clipPath: `url(#${id})` }}>
				{children}
			</div>
		</div>
	);
}
