import { useCallback, useRef } from "react";
import { hasFinePointer, prefersReducedMotion } from "./shapes";

// Incline un élément vers la souris. À utiliser avec la classe `baume-tilt`.
export default function useTilt(max = 7) {
	const frame = useRef(0);

	const onPointerMove = useCallback(
		(event) => {
			if (event.pointerType !== "mouse" || !hasFinePointer() || prefersReducedMotion()) return;
			const el = event.currentTarget;
			const { clientX, clientY } = event;
			cancelAnimationFrame(frame.current);
			frame.current = requestAnimationFrame(() => {
				const box = el.getBoundingClientRect();
				const x = Math.min(1, Math.max(0, (clientX - box.left) / box.width));
				const y = Math.min(1, Math.max(0, (clientY - box.top) / box.height));
				el.style.setProperty("--tilt-x", `${((0.5 - y) * max).toFixed(2)}deg`);
				el.style.setProperty("--tilt-y", `${((x - 0.5) * max).toFixed(2)}deg`);
				el.style.setProperty("--glow-x", `${(x * 100).toFixed(1)}%`);
				el.style.setProperty("--glow-y", `${(y * 100).toFixed(1)}%`);
			});
		},
		[max],
	);

	const onPointerLeave = useCallback((event) => {
		cancelAnimationFrame(frame.current);
		event.currentTarget.style.setProperty("--tilt-x", "0deg");
		event.currentTarget.style.setProperty("--tilt-y", "0deg");
	}, []);

	return { onPointerMove, onPointerLeave };
}
