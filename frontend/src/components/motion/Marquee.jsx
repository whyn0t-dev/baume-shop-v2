import React from "react";

// Bandeau défilant, en CSS seul. La copie est masquée aux lecteurs d'écran.
export default function Marquee({ items, className = "" }) {
	const row = (hidden) => (
		<ul className="baume-marquee__row" aria-hidden={hidden || undefined}>
			{[...items, ...items].map((item, i) => (
				<li
					key={i}
					aria-hidden={i >= items.length || undefined}
					className="flex items-center gap-8 pr-8 font-editorial text-[24px] md:text-[34px] leading-none whitespace-nowrap"
				>
					{item}
					<span className="h-2.5 w-2.5 rounded-full bg-baume-taupe" aria-hidden="true" />
				</li>
			))}
		</ul>
	);
	return (
		<div className={`baume-marquee ${className}`}>
			{row(false)}
			{row(true)}
		</div>
	);
}
