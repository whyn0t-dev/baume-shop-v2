import { applyConsent, getConsent } from "./consent";

// PostHog n'est téléchargé que si la visiteuse a accepté les cookies analytiques.
let loading = null;
let waiting = [];

function loadPosthog() {
	if (loading || !process.env.REACT_APP_POSTHOG_KEY) return;
	loading = import("posthog-js")
		.then(({ default: posthog }) => {
			posthog.init(process.env.REACT_APP_POSTHOG_KEY, {
				api_host:
					process.env.REACT_APP_POSTHOG_HOST || "https://us.posthog.com",
				capture_pageview: true,
				capture_pageleave: true,
				opt_out_capturing_by_default: !getConsent()?.choices?.analytics,
			});
			// Utilisée par le bandeau de consentement et le suivi des bannières.
			window.posthog = posthog;
			// Le choix a pu changer pendant le téléchargement.
			if (getConsent()?.choices?.analytics) posthog.opt_in_capturing();
			else posthog.opt_out_capturing();
			waiting.forEach(([name, data]) => posthog.capture(name, data));
			waiting = [];
		})
		.catch(() => {
			loading = null;
			waiting = [];
		});
}

// Envoie un événement, ou le garde en attente pendant le téléchargement.
export function capture(name, data) {
	if (window.posthog?.capture) window.posthog.capture(name, data);
	else if (loading) waiting.push([name, data]);
}

export function initAnalytics() {
	window.addEventListener("baume:consent", (event) => {
		if (event.detail?.analytics) loadPosthog();
	});
	const consent = getConsent();
	if (consent) applyConsent(consent.choices);
}
