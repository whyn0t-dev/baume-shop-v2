import React from "react";

// Charge une page seulement quand elle est visitée.
// Après une mise en ligne, un onglet resté ouvert peut demander un fichier qui
// n'existe plus : dans ce cas on recharge la page une seule fois.
const RELOAD_KEY = "baume_chunk_reload";

function session(action) {
	try {
		return action(window.sessionStorage);
	} catch {
		return null;
	}
}

export function lazyPage(load, exportName = "default") {
	return React.lazy(async () => {
		try {
			const mod = await load();
			session((s) => s.removeItem(RELOAD_KEY));
			return { default: mod[exportName] };
		} catch (error) {
			const storageOk = session((s) => {
				if (s.getItem(RELOAD_KEY)) return false;
				s.setItem(RELOAD_KEY, "1");
				return true;
			});
			if (storageOk) {
				window.location.reload();
				return new Promise(() => {});
			}
			throw error;
		}
	});
}

// Exécute une tâche secondaire quand le navigateur est disponible.
export function whenIdle(task, timeout = 3000) {
	if (typeof window.requestIdleCallback === "function") {
		const id = window.requestIdleCallback(task, { timeout });
		return () => window.cancelIdleCallback(id);
	}
	const id = setTimeout(task, 1200);
	return () => clearTimeout(id);
}
