import React from "react";
import { SHAPES, shapeToPath } from "./shapes";

const TONES = {
	taupe: "text-baume-taupe [--sticker-ink:#2a1717]",
	ivory: "text-baume-ivory [--sticker-ink:#3d2a2a]",
	burgundy: "text-baume-burgundy [--sticker-ink:#ffffff]",
};

// Autocollant décoratif : le texte répète une information déjà présente.
export default function Sticker({
	children,
	shape = "festons",
	tone = "taupe",
	angle = -8,
	delay = 0,
	className = "",
}) {
	return (
		<span
			aria-hidden="true"
			className={`baume-sticker absolute z-10 grid place-items-center pointer-events-none select-none ${TONES[tone]} ${className}`}
			style={{ "--sticker-angle": `${angle}deg`, animationDelay: `${delay}ms` }}
		>
			<svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
				<path d={shapeToPath(SHAPES[shape], 100)} fill="currentColor" />
			</svg>
			<span
				className="relative px-4 text-center font-editorial font-semibold leading-[1.05] whitespace-pre-line"
				style={{ color: "var(--sticker-ink)" }}
			>
				{children}
			</span>
		</span>
	);
}
