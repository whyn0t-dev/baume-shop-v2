import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { hasFinePointer, prefersReducedMotion } from "./shapes";

const EXCLUDED = ["/admin", "/caisse", "/checkout"];

// Défilement fluide à la souris. Désactivé sur mobile (déjà fluide), dans
// l'administration, à la caisse, au paiement et quand un panneau est ouvert.
export default function SmoothScroll() {
	const { pathname } = useLocation();
	const excluded = EXCLUDED.some((p) => pathname === p || pathname.startsWith(`${p}/`));

	useEffect(() => {
		if (excluded || !hasFinePointer() || prefersReducedMotion()) return undefined;
		let lenis = null;
		let Lenis = null;
		let cancelled = false;

		const isLocked = () =>
			document.body.hasAttribute("data-scroll-locked") ||
			document.body.style.overflow === "hidden";
		const stop = () => {
			lenis?.destroy();
			lenis = null;
			delete window.__lenis;
		};
		const sync = () => {
			if (!Lenis || cancelled) return;
			if (isLocked()) stop();
			else if (!lenis) {
				lenis = new Lenis({ lerp: 0.12, autoRaf: true, allowNestedScroll: true });
				window.__lenis = lenis;
			}
		};

		const observer = new MutationObserver(sync);
		observer.observe(document.body, {
			attributes: true,
			attributeFilter: ["style", "data-scroll-locked"],
		});
		import("lenis")
			.then((mod) => {
				Lenis = mod.default;
				sync();
			})
			.catch(() => {});

		return () => {
			cancelled = true;
			observer.disconnect();
			stop();
		};
	}, [excluded]);

	return null;
}
