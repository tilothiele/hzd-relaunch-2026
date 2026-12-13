/**
 * Staging- / Testbetrieb.
 *
 * Wird über die Env-Variablen gesteuert:
 *   NEXT_PUBLIC_STAGING=false   (Standard: aus)
 *   NEXT_PUBLIC_STAGING=true    (Testbetrieb: an)
 *
 * Wenn `true`:
 *   1. Die in PRODUCTION_HIDDEN_ROUTES gelisteten Menüpunkte werden in der
 *      Navigation ausgeblendet.
 *   2. Ein rotes diagonales "TEST"-Ribbon erscheint oben rechts
 *      (siehe @/components/StagingRibbon, eingebunden in AppShell).
 *
 * WICHTIG: Die Umgebungsvariablen müssen das Präfix `NEXT_PUBLIC_` tragen,
 * da Navigation + Ribbon Client-Komponenten sind (Wert wird zur Build-Zeit
 * in den Browser-Bundle eingeplant).
 *
 * STEUERUNG DER AUSBLITTELN:
 * Die Liste wird vollständig per Code gepflegt. Einfach die `href`-Ziele der
 * Menüpunkte ergänzen/entfernen, die im Testbetrieb ausgeblendet werden
 * sollen (z. B. '/sepa-lastschriftmandat').
 */
export const PRODUCTION_HIDDEN_ROUTES: string[] = [
	// Standard-Auswahl für den Testbetrieb (nach Belieben anpassen):
	'/og-mitgliedsantrag',
	//'/ausschreibung-hzd-koerung',
	//'/ausschreibungen-hzd-ausstellung',
	//'/hd-beurteilung',
	"/koerungen",
    "Zucht",
    "/hunde",
    "/zuechter",
	"/wurfabnahmen"
];

export function isStagingEnabled(): boolean {
	return process.env.NEXT_PUBLIC_STAGING === 'true';
}

/** true, wenn im Testbetrieb ein bestimmtes Menüziel ausgeblendet werden soll. */
export function isRouteHidden(href: string): boolean {
	if(isStagingEnabled()) {
		return false;
	}
	const rv = PRODUCTION_HIDDEN_ROUTES.includes(href);
	return rv;
}
