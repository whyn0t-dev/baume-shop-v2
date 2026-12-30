import { useLayoutEffect } from "react";
import { prefersReducedMotion } from "./shapes";

// Tout élément portant `data-reveal` apparaît en douceur en entrant à l'écran.
// Un seul observateur sert pour tout le site. Sans lui, rien n'est masqué.
export default function RevealObserver() {
	useLayoutEffect(() => {
		if (!("IntersectionObserver" in window) || prefersReducedMotion()) return undefined;
		const root = document.documentElement;
		root.classList.add("baume-motion");

		const visible = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (!entry.isIntersecting) return;
					entry.target.setAttribute("data-revealed", "");
					visible.unobserve(entry.target);
				});
			},
			{ rootMargin: "0px 0px -8% 0px" },
		);
		const watch = (node) => {
			if (node.nodeType !== 1) return;
			if (node.matches("[data-reveal]:not([data-revealed])")) visible.observe(node);
			node
				.querySelectorAll("[data-reveal]:not([data-revealed])")
				.forEach((el) => visible.observe(el));
		};
		watch(document.body);
		const added = new MutationObserver((records) =>
			records.forEach((r) => r.addedNodes.forEach(watch)),
		);
		added.observe(document.body, { childList: true, subtree: true });

		return () => {
			visible.disconnect();
			added.disconnect();
			root.classList.remove("baume-motion");
		};
	}, []);
	return null;
}
