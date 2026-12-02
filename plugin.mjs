import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import {
	doFetch,
	createSperrungProvider,
	registerPointClosuresNotesProvider,
} from "./providers.mjs";

import { toGeoJSON } from "./geoJsonGenerator.mjs";
import { registerRouterEndpoints } from "./routerEndpoints.mjs";
import { buildApiUrl, clampDays } from "./apiHelpers.mjs";
import { generateRoutesGPX, generateWaypointsGPX } from "./gpxGenerator.mjs";
import { translateText } from "./translation.mjs";

// ⭐ Mapping von Namen auf fmtArea IDs
const AREA_MAP = {
	"Algemeen Nederland": 409359,
	Noordzee: 4577709,
	Eems: 539759,
	Waddenzee: 496785,
	Groningen: 409357,
	Fryslan: 409362,
	Drenthe: 409358,
	Overijssel: 409356,
	Gelderland: 409353,
	Ijsselmeer: 409354,
	Flevoland: 409355,
	Utrecht: 409366,
	"Noord-Holland": 409361,
	"Zuid-Holland": 409360,
	Zeeland: 409363,
	"Noord-Brabant": 409364,
	Limburg: 409365,
};

// ---------------------------------------------------------
// ⭐ Plotter-Erweiterung (z. B. Freeboard-SK ab 3.4)
// ---------------------------------------------------------
// Das Plugin stellt über den Ressourcentyp "plotterExtensions" ein Manifest
// bereit: einen Toolbar-Button mit Zähler, ein Panel mit der Liste der
// Sperrungen und eine Hintergrund-Runtime für den Zähler. Die Seiten liegen in
// public/plotterext/ und werden vom Server als Webapp unter
// /signalk-vaarweginformatie-blocked/ ausgeliefert (kein Admin-Login nötig).
// Chartplotter ohne Extension-Unterstützung ignorieren das Manifest.
//
// Die folgenden Variablen liegen bewusst auf Modulebene: index.js lädt dieses
// Modul nur einmal, ruft aber bei jedem Start des Plugins module.default(app)
// erneut auf. Der Provider darf nur einmal registriert werden.
const PLOTTER_PLUGIN_ID = "signalk-vaarweginformatie-blocked";
const PLOTTER_BASE = `/${PLOTTER_PLUGIN_ID}/plotterext`;
const PLOTTER_DEFAULT_RADIUS_NM = 25;
const PLOTTER_OVERLAY_ID = "vwi-waterways";
let plotterManifest = null; // null = Plugin gestoppt oder Button deaktiviert, nichts anbieten
let plotterContext = null; // { languageIsGerman, resourceSetName, radiusNm, enabled }
let plotterProviderRegistered = false;

/** Umkreis (sm) aus der Konfiguration: ganze Zahl 1–500, sonst Standardwert. */
function normalizePlotterRadius(value) {
	const n = Math.round(Number(value));
	return Number.isFinite(n) && n >= 1 && n <= 500 ? n : PLOTTER_DEFAULT_RADIUS_NM;
}

/** Manifest aus dem aktuellen Kontext neu aufbauen (oder entfernen, wenn deaktiviert). */
function refreshPlotterManifest() {
	plotterManifest =
		plotterContext && plotterContext.enabled ? buildPlotterManifest(plotterContext) : null;
}

/** Wird vom Endpunkt /plotter-radius aufgerufen, wenn der Umkreis in Freeboard geändert wurde. */
function updatePlotterRadius(radius) {
	if (!plotterContext) return;
	plotterContext.radiusNm = normalizePlotterRadius(radius);
	refreshPlotterManifest();
}

function readPackageVersion() {
	try {
		const dir = path.dirname(fileURLToPath(import.meta.url));
		return JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8")).version;
	} catch {
		return "0.0.0";
	}
}

function buildPlotterManifest({ languageIsGerman, resourceSetName, radiusNm }) {
	const query = new URLSearchParams({
		type: resourceSetName,
		lang: languageIsGerman ? "de" : "en",
		radius: String(radiusNm),
	}).toString();
	const title = languageIsGerman ? "Sperrungen" : "Closures";
	return {
		name: languageIsGerman ? "Sperrungen (vaarweginformatie.nl)" : "Closures (vaarweginformatie.nl)",
		description: languageIsGerman
			? "Gesperrte Wasserwege, Brücken und Schleusen in den Niederlanden: Liste mit Zeitfilter, Suche und Zähler für die Umgebung."
			: "Blocked waterways, bridges and locks in the Netherlands: list with time filter, search and a nearby counter.",
		version: readPackageVersion(),
		apiVersion: "1",
		requires: ["buttons", "panels.iframe"],
		optional: [
			"map",
			"signalk.stream",
			"buttons.decorations",
			"background.iframe",
			"nightMode",
			"display",
			"overlays.data",
			"actions",
			"actions.overlay",
		],
		buttons: [
			{
				id: "vwi-closures",
				title,
				slot: "mapToolbar",
				icon: "block",
				action: { type: "togglePanel", panel: "vwi-closures-panel" },
			},
		],
		panels: [
			{
				id: "vwi-closures-panel",
				title,
				type: "iframe",
				url: `${PLOTTER_BASE}/panel.html?${query}`,
				lifecycle: "keepAlive",
			},
		],
		background: [
			{
				id: "vwi-closures-badge",
				title: languageIsGerman ? "Zähler der Sperrungen in der Umgebung" : "Nearby closures counter",
				type: "iframe",
				url: `${PLOTTER_BASE}/indicator.html?${query}`,
			},
		],
		// Kartenebene mit den gesperrten Wasserwegen. Die Daten setzt die
		// Hintergrund-Runtime (indicator.js) per overlay.setData.
		overlays: [
			{
				id: PLOTTER_OVERLAY_ID,
				title: languageIsGerman
					? "Gesperrte Wasserwege (vaarweginformatie.nl)"
					: "Blocked waterways (vaarweginformatie.nl)",
				type: "data",
				band: "aboveCharts",
				visible: true,
				opacity: 1,
				interactive: true,
				interactiveLayers: ["waterways-today", "waterways-later"],
				titleProperty: "name",
				style: buildPlotterOverlayStyle(),
			},
		],
		// Klick auf einen gesperrten Abschnitt öffnet die Details im Panel
		actions: [
			{
				id: "vwi-closure-details",
				title: languageIsGerman ? "Details der Sperrung" : "Closure details",
				icon: "info",
				default: true,
				targets: [{ kind: "overlayFeature", overlays: [PLOTTER_OVERLAY_ID] }],
				action: { type: "openPanel", panel: "vwi-closures-panel" },
			},
		],
	};
}

/**
 * MapLibre-Stil (Version 8) der Kartenebene: heute gesperrte Abschnitte rot und
 * kräftig, später gesperrte orange gestrichelt. Die Quelle "closures" ist zu
 * Beginn leer und wird von der Hintergrund-Runtime befüllt.
 */
function buildPlotterOverlayStyle() {
	return {
		version: 8,
		sources: {
			closures: {
				type: "geojson",
				data: { type: "FeatureCollection", features: [] },
			},
		},
		layers: [
			{
				id: "waterways-later",
				type: "line",
				source: "closures",
				filter: ["!=", ["get", "today"], true],
				layout: { "line-cap": "round", "line-join": "round" },
				paint: {
					"line-color": "#e67700",
					"line-width": 5,
					"line-opacity": 0.9,
					"line-dasharray": [2, 1.5],
				},
			},
			{
				id: "waterways-today",
				type: "line",
				source: "closures",
				filter: ["==", ["get", "today"], true],
				layout: { "line-cap": "round", "line-join": "round" },
				paint: {
					"line-color": "#d63031",
					"line-width": 5,
					"line-opacity": 0.85,
				},
			},
		],
	};
}

function registerPlotterExtension(app) {
	if (plotterProviderRegistered) return;
	if (typeof app.registerResourceProvider !== "function") {
		app.debug?.("Plotter extension: server has no resource provider registry");
		return;
	}
	app.registerResourceProvider({
		type: "plotterExtensions",
		methods: {
			listResources: async () =>
				plotterManifest ? { [PLOTTER_PLUGIN_ID]: plotterManifest } : {},
			getResource: async (id) => {
				if (!plotterManifest || id !== PLOTTER_PLUGIN_ID) {
					throw new Error(`No such plotterExtensions resource: ${id}`);
				}
				return plotterManifest;
			},
			setResource: async () => {
				throw new Error(`${PLOTTER_PLUGIN_ID} is a read-only provider`);
			},
			deleteResource: async () => {
				throw new Error(`${PLOTTER_PLUGIN_ID} is a read-only provider`);
			},
		},
	});
	plotterProviderRegistered = true;
}

export default function (app) {
	let plugin = {
		id: "signalk-vaarweginformatie-blocked",
		name: "Vaarweginformatie BLOCKED",
		description:
			"Fetches blocked waterways, bridges and sluices from vaarweginformatie.nl for e.g. Freeboard-SK or OpenCPN.",
	};
	let timer = null;
	const pointClosuresCache = new Map();
	let RESOURCESET_NAME = "";
	const RESOURCE_ID = "blocked-waterways-nl";

	const state = {
		cachedResourceSet: null,
	};

	plugin.start = function (options) {
		plugin.lastOptions = options;
		plugin.providers = [];
		const languageIsGerman = options.language !== false;
		RESOURCESET_NAME = languageIsGerman ? "Sperrungen" : "Closures";

		const selectedIds = options["All areas"]
			? []
			: Object.keys(AREA_MAP)
					.filter((name) => options[name])
					.map((name) => AREA_MAP[name]);

		const pollHours = Number(options.pollIntervalHours) || 24;
		const days = clampDays(options.daysSpan ?? 7);
		const colorHex = options.colorHex || "#FF0000";
		const pointSize = options.pointSize || 10;
		const movePointMeters = Number(options.movePointMeters) || 5;

		async function runFetch() {
			const result = await doFetch({
				app,
				days,
				selectedIds,
				movePointMeters,
				languageIsGerman,
				buildApiUrl,
				toGeoJSON,
				generateRoutesGPX,
				generateWaypointsGPX,
				options,
				RESOURCESET_NAME,
				RESOURCE_ID,
				pointSize,
				colorHex,
				state,
				plugin,
				pointClosuresCache,
			});

			if (result) {
				state.cachedResourceSet = result.cachedResourceSet;
			}
		}

		const sperrungProvider = createSperrungProvider({
			RESOURCESET_NAME,
			RESOURCE_ID,
			state,
		});

		try {
			app.registerResourceProvider(sperrungProvider);
			// Gesperrte Wasserwege stehen als Linien im eigenen Resource Set und werden
			// bewusst nicht als Signal-K-Routen angeboten (siehe providers.mjs).
			plugin.providers.push(sperrungProvider);
			registerPointClosuresNotesProvider(
				app,
				plugin,
				pointClosuresCache,
				languageIsGerman,
				options
			);
		} catch (error) {
			app.error?.(`Failed to register resource providers: ${error.message}`);
			return;
		}

		// ⭐ Plotter-Erweiterung anbieten (Fehler hier dürfen das Plugin nicht stoppen).
		// Abschaltbar über plotterExtensionEnabled; Umkreis über plotterRadiusNm.
		try {
			plotterContext = {
				languageIsGerman,
				resourceSetName: RESOURCESET_NAME,
				radiusNm: normalizePlotterRadius(options.plotterRadiusNm),
				enabled: options.plotterExtensionEnabled !== false,
			};
			refreshPlotterManifest();
			registerPlotterExtension(app);
		} catch (error) {
			app.error?.(`Failed to register plotter extension: ${error.message}`);
		}

		// ⭐ Initiales Fetch und dann regelmäßig
		runFetch();
		timer = setInterval(runFetch, pollHours * 60 * 60 * 1000);
	};

	plugin.stop = function () {
		if (timer) {
			clearInterval(timer);
			timer = null;
		}

		// ⭐ Plotter-Erweiterung nicht mehr anbieten
		plotterManifest = null;
		plotterContext = null;

		// ⭐ Provider deregistrieren
		if (plugin.providers && plugin.providers.length > 0) {
			plugin.providers = [];
		}

		// ⭐ Cache leeren
		state.cachedResourceSet = null;
		pointClosuresCache.clear();
	};

	// ⭐ Umkreis der Plotter-Erweiterung zur Laufzeit ändern (ohne Neustart)
	plugin.setPlotterRadius = function (radius) {
		updatePlotterRadius(radius);
	};

	plugin.registerWithRouter = function (router) {
		registerRouterEndpoints(router, plugin, app);
	};

	plugin.translate = async function (text, sourceLang = null, targetLang) {
		try {
			const translatedText = await translateText(
				text,
				sourceLang,
				targetLang,
				app,
				plugin
			);
			return translatedText;
		} catch (err) {
			app.debug("Translation failed:", err.message);
			return text;
		}
	};

	// ⭐ Speichere letzte Optionen
	plugin.lastOptions = null;

	return plugin;
}
