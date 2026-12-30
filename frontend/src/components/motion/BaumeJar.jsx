import React, { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./shapes";

// Le moteur 3D n'est téléchargé que lorsque la section approche de l'écran.
export default function BaumeJar({ className = "", fallback = null }) {
	const host = useRef(null);
	const [ready, setReady] = useState(false);

	useEffect(() => {
		const el = host.current;
		if (!el || navigator.connection?.saveData) return undefined;
		let dispose = null;
		let cancelled = false;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				observer.disconnect();
				import("./jarScene")
					.then(({ mountJar }) => {
						if (cancelled) return;
						dispose = mountJar(el, { still: prefersReducedMotion() });
						setReady(true);
					})
					.catch(() => {});
			},
			{ rootMargin: "400px" },
		);
		observer.observe(el);
		return () => {
			cancelled = true;
			observer.disconnect();
			dispose?.();
		};
	}, []);

	return (
		<div className={`relative ${className}`} aria-hidden="true">
			{!ready && <div className="absolute inset-0 grid place-items-center">{fallback}</div>}
			<div ref={host} className="absolute inset-0" />
		</div>
	);
}
