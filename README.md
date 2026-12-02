# SignalK Vaarweginformatie BLOCKED Plugin

Ein SignalK-Plugin, das gesperrte Wasserwege und Objekte (Schleusen, Brücken, etc.) von [vaarweginformatie.nl](https://vaarweginformatie.nl) abruft und über die SignalK Resource Provider API, als Notes, als GPX-Dateien für OpenCPN sowie als Erweiterung mit eigenem Button und Panel direkt in Freeboard-SK bereitstellt.

<img src="https://raw.githubusercontent.com/formifan2002/signalk-vaarweginformatie-blocked/master/public/icon.png" alt="Icon" width="100" >


## Features

### 🧭 Freeboard-SK Erweiterung (neu in 1.1.0)
- Eigener Button **„Sperrungen“** in der Toolbar von Freeboard-SK (rechte Leiste, ab Freeboard-SK 3.4.0)
- Zähler auf dem Button: Anzahl der heutigen Sperrungen im eingestellten Umkreis um das eigene Schiff; der Button wird hervorgehoben, wenn eine Sperrung näher als 2 sm liegt
- Panel mit Liste aller Sperrungen (Objekte und Wasserwege), sortiert nach Entfernung
  - Filter: **Heute**, **7 Tage**, **Alle** oder **Zeitraum** (von/bis über Kalender)
  - **Nur im Umkreis von … sm** (1–500 sm, per Pfeiltasten oder Mausrad einstellbar)
  - Suche nach Name oder Wasserweg
  - Details je Sperrung: Bericht, Grund, Zeiträume, Einschränkungen (z. B. Durchfahrtshöhe), Hinweise mit niederländischem Original
  - **Auf Karte zeigen** zentriert die Karte auf die Sperrung, **Bericht öffnen** öffnet den Originalbericht auf vaarweginformatie.nl
- **Kartenebene „Gesperrte Wasserwege“** (neu in 1.2.0): heute gesperrte Abschnitte rot, später gesperrte orange gestrichelt; ein Klick auf einen Abschnitt öffnet dessen Details im Panel. Die Ebene lässt sich in Freeboard-SK wie andere Ebenen ein-/ausblenden
- Tag-/Nachtmodus von Freeboard-SK wird übernommen
- Der Button lässt sich in der Plugin-Konfiguration abschalten; der Umkreis wird zwischen Freeboard-SK und der Plugin-Konfiguration abgeglichen

### 🗺️ Interaktive Kartenansicht
- Visualisierung gesperrter Wasserwege und Objekte auf einer interaktiven Karte
- Hintergrundkarte von CARTO (Voyager, basiert auf OpenStreetMap) mit OpenSeaMap-Seezeichen (Voraussetzung für die Karte ohne Wasserzeichen: kostenloser API key von CARTO, siehe [CARTO API Schlüssel](#carto-api-schlüssel))
- Detaillierte Popup-Informationen mit verlinkten Berichten
- Filterung nach Datum/Zeitraum (für Objekte und Wasserwege)
- Suchfunktion für Sperrungen
- Direkter Zoom auf eigenes Schiff (Voraussetzung: Datenpunkt navigation.position in SignalK existiert)
- Ein-/Ausblenden von Wasserwegen und Sperrungen
- Anzeige von AIS Zielen (Voraussetzung: Plugin [signalk-ais-navionics-converter](https://github.com/formifan2002/signalk-ais-navionics-converter) ist installiert und aktiviert)
- Übersetzung von niederländischem Text in Deutsch/Englisch (Voraussetzung: API key von deepl.com vorhanden)
- Nur Kartenanzeige (ohne Plugin-Konfiguration) mit http://<SIGNALK_IP>:<SIGNALK_PORT>/signalk-vaarweginformatie-blocked/?mode=map

<img src="https://raw.githubusercontent.com/formifan2002/signalk-vaarweginformatie-blocked/main/map.png"
     width="75%"
     style="margin-left: 20px;" />

### 📡 SignalK Integration
- Bereitstellung als eigenes SignalK Resource Set „Sperrungen“ bzw. „Closures“: gesperrte Objekte als Punkte, gesperrte Wasserwege als Linien
- Gesperrte Objekte (Brücken, Schleusen,..) zusätzlich als Notes
- Gesperrte Wasserwege werden **nicht** als Signal K Routen bereitgestellt (ab 1.2.0), damit sie nicht in Routenlisten und Routenauswahlen anderer Apps erscheinen
- Bereitstellung als Plotter-Erweiterung (Ressourcentyp `plotterExtensions`) für Freeboard-SK
- Automatische Aktualisierung in konfigurierbaren Intervallen
- Kompatibel mit Freeboard-SK und anderen SignalK-Clients
- RESTful API-Zugriff auf alle Daten

### 🧭 OpenCPN Support
- Automatische Generierung von GPX-Dateien
- Separate Dateien für Routen (Wasserwege) und Waypoints (Objekte) durch z.B. permanente Layer
- Farbcodierung und Symbolik für optimale Sichtbarkeit

### 🌍 Mehrsprachigkeit
- Deutsch und Englisch für alle UI-Elemente (auch in der Freeboard-SK Erweiterung)
- Übersetzung aller niederländischen Beschreibungen in den Daten aus der API von [vaarweginformatie.nl](https://vaarweginformatie.nl) in Deutsch oder Englisch (nur mit vorhandenem API key von deepl.com)
- Speicherung von Übersetzungen in lokalem Cache (wird automatisch nach 30 Tagen gelöscht)
- Füge eigene Übersetzungen über die API hinzu (Details Server → OpenApi, dann oben rechts in "Select definition" das Plugin "plugins/signalk-vaarweginformatie-blocked" auswählen)

### ⚙️ Flexible Konfiguration
- Auswahl spezifischer Regionen in den Niederlanden
- Konfigurierbare Abfrageintervalle
- Anpassbare Zeitspannen (1-n Tage)
- Individuelle Farben und Punktgrößen
- Punktverschiebung zur besseren Kartendarstellung
- Freeboard-SK Button ein-/ausschaltbar, Umkreis für den Zähler einstellbar

## Installation

### Über den SignalK App Store (empfohlen)
1. Öffne SignalK Server
2. Navigiere zu **Appstore** → **Available**
3. Suche nach "vaarweginformatie"
4. Klicke auf **Install**

Nach der Installation starte den SignalK Server neu.

## Konfiguration

### Zugriff auf die Konfiguration
- **Web-Interface**: Öffne `http://<SIGNALK_IP>:<SIGNALK_PORT>/plugins/signalk-vaarweginformatie-blocked/`
- **SignalK Admin**: Server → Plugin Config → Vaarweginformatie BLOCKED
- **SignalK Admin**: Server → WebApps → Vaarweginformatie BLOCKED

### Konfigurationsoptionen

#### Allgemeine Einstellungen
- **Plugin aktiviert**: Ein-/Ausschalten des Plugins
- **Logging aktivieren**: Aktiviert detaillierte Logging-Ausgaben
- **Debug-Modus**: Aktiviert erweiterte Debug-Informationen
- **Sprache**: Deutsch oder Englisch

#### Regionsauswahl
Wähle die zu überwachenden Gebiete:
- **Alle Gebiete**: Überwacht alle Regionen in den Niederlanden
- **Einzelne Regionen**:
  - Algemeen Nederland
  - Noordzee (Nordsee)
  - Eems
  - Waddenzee (Wattenmeer)
  - Groningen
  - Fryslan (Friesland)
  - Drenthe
  - Overijssel
  - Gelderland
  - IJsselmeer
  - Flevoland
  - Utrecht
  - Noord-Holland (Nordholland)
  - Zuid-Holland (Südholland)
  - Zeeland
  - Noord-Brabant (Nordbrabant)
  - Limburg

#### Parameter
- **Abfrageintervall** (Stunden): Wie oft neue Daten abgerufen werden (Standard: 24)
- **Zeitspanne** (Tage): Wie viele Tage in die Zukunft soll geprüft / die Daten von [vaarweginformatie.nl](https://vaarweginformatie.nl) abgerufen werden (Standard: 120)
- **Deepl API Schlüssel**: API Schlüssel von deepl.com für die Übersetzung von erweiternden Texten zu Sperrungen (leer=keine Übersetzung)
- **CARTO API Schlüssel**: API Schlüssel von CARTO für die Hintergrundkarte in der Kartenansicht (leer = Karte mit Wasserzeichen "API key required"), siehe [CARTO API Schlüssel](#carto-api-schlüssel)
- **Punktverschiebung** (Meter): Versetzt Punkte nach Osten für bessere Sichtbarkeit und Vermeidung von Überschneidungen (Standard: 5)
- **Punktgröße**: Radius der Marker auf der Karte (Standard: 10)
- **Farbe**: Hex-Farbcode für Marker in Freeboard-SK und OpenCPN sowie Linien in OpenCPN (Standard: #FF0000)

#### Freeboard-SK
- **Button 'Sperrungen' in Freeboard-SK anzeigen**: Blendet die Plotter-Erweiterung (Button, Zähler und Panel) in Freeboard-SK ein oder aus (Standard: aktiviert). Die Änderung wirkt nach einem Neustart des Plugins und dem Neuladen von Freeboard-SK.
- **Umkreis (Seemeilen)**: Umkreis um das eigene Schiff für den Zähler auf dem Button und den Filter „Nur im Umkreis von“ im Panel (1–500, Standard: 25). Wird der Wert im Panel von Freeboard-SK geändert, übernimmt das Plugin ihn automatisch in seine Konfiguration (Voraussetzung: in Freeboard-SK mit Admin-Rechten angemeldet).

#### CARTO API Schlüssel
Die Hintergrundkarte der Kartenansicht kommt von CARTO. CARTO verlangt seit Herbst 2026 für seine Basemaps einen API key. Ohne Schlüssel liefert CARTO Kacheln mit dem Wasserzeichen **"API key required"**.

1. Schlüssel kostenlos anfordern unter [carto.com/basemaps/apikey](https://carto.com/basemaps/apikey/) (kein CARTO-Konto nötig, der Schlüssel kommt per E-Mail). Für private / nicht-kommerzielle Nutzung ist er bis 5 Mio. Kachelabrufe pro Monat kostenlos.
2. Schlüssel in der Plugin-Konfiguration im Feld **CARTO API Schlüssel** eintragen und speichern.
3. Kartenansicht im Browser neu laden (ggf. mit Strg+F5).

Die Quellenangabe "© OpenStreetMap contributors, © CARTO" wird gemäß den CARTO-Nutzungsbedingungen unten rechts auf der Karte angezeigt.

#### OpenCPN Integration
- **Routen-GPX-Pfad**: Vollständiger Pfad zur GPX-Datei für gesperrte Wasserwege
  - Beispiel: `/home/user/.opencpn/routes_blocked.gpx`
- **Waypoints-GPX-Pfad**: Vollständiger Pfad zur GPX-Datei für gesperrte Objekte
  - Beispiel: `/home/user/.opencpn/waypoints_blocked.gpx`
- Navigiere zu **Werkzeuge** → **Route & Mark-Manager** → **Layer**  → **Dauerhaftes Layer erstellen**

## Nutzung

### Web-Ansicht

#### Konfigurationsansicht
- Ändere Einstellungen über das Formular
- Klicke auf **Speichern** um Änderungen zu übernehmen
- **Neustart**: Startet das Plugin neu (nur wenn Plugin aktiviert ist)
- **Zurück**: Kehrt zur vorherigen Seite zurück (mit Warnung bei ungespeicherten Änderungen)

#### Kartenansicht
- Wechsle über die Toggle-Buttons oben (alternativ direkter Aufruf über den Browser mit http://<SIGNALK_IP>:<SIGNALK_PORT>/signalk-vaarweginformatie-blocked/?mode=map)
- **Wasserwege**: Zeigt/versteckt gesperrte Routen (rote Linien)
- **Sperrungen**: Zeigt/versteckt gesperrte Objekte (rote Punkte)
- **Gruppierte Sperrungen**: Nah beieinander liegende Sperrungen werden zu einem Kreis mit Anzahl zusammengefasst. Ein Klick darauf zoomt hinein (maximal bis Zoomstufe 18); liegen die Punkte dann immer noch übereinander, werden sie aufgefächert
- **Datumsfilter**: Filtere Sperrungen und Wasserwege nach Zeitraum
  - Vordefinierte Filter: Heute, Alle
  - Benutzerdefiniert: Wähle Start- und Enddatum
  - Enthält eine Meldung keine einzelnen Sperrzeiten, gilt der Zeitraum der Meldung selbst
- **Suche**: Suche nach Namen von Sperrungen, Wasserwegen oder MMSI für AIS Ziele (Voraussetzung: Plugin [signalk-ais-navionics-converter](https://github.com/formifan2002/signalk-ais-navionics-converter) ist installiert und aktiviert)
- **Popup-Details**: Klicke auf Marker oder Linien für detaillierte Informationen

### Resource Sets abrufen
- Sperrungen (Objekte als Punkte und Wasserwege als Linien) - je nach Spracheinstellung: http://<SIGNALK_IP>:<SIGNALK_PORT>/signalk/v2/api/resources/Sperrungen oder http://<SIGNALK_IP>:<SIGNALK_PORT>/signalk/v2/api/resources/Closures
  - Jedes Feature hat die Eigenschaft `featureType`: `object` (Brücke, Schleuse, …) oder `waterway` (gesperrter Abschnitt); die Wasserwege haben die ids `blocked-route-<n>`
- Gesperrte Objekte als Notes: http://<SIGNALK_IP>:<SIGNALK_PORT>/signalk/v2/api/resources/notes
- Plotter-Erweiterung (Manifest für Freeboard-SK): http://<SIGNALK_IP>:<SIGNALK_PORT>/signalk/v2/api/resources/plotterExtensions

### Freeboard-SK Integration

#### Button und Panel „Sperrungen“ (ab Freeboard-SK 3.4.0)
1. Plugin aktivieren; die Option **Button 'Sperrungen' in Freeboard-SK anzeigen** ist standardmäßig eingeschaltet
2. Freeboard-SK öffnen bzw. neu laden – rechts in der Toolbar erscheint der Button **Sperrungen** mit dem Zähler der heutigen Sperrungen im eingestellten Umkreis
3. Ein Klick auf den Button öffnet das Panel mit der Liste der Sperrungen
   - Oben die Filter **Heute**, **7 Tage**, **Alle** und **Zeitraum** (Kalender für von/bis)
   - **Nur im Umkreis von … sm**: zeigt nur Sperrungen im angegebenen Umkreis; der Wert gilt auch für den Zähler auf dem Button und wird in der Plugin-Konfiguration gespeichert
   - Ein Klick auf einen Eintrag klappt die Details auf; **Auf Karte zeigen** zentriert die Karte, **Bericht öffnen** öffnet den Originalbericht in einem neuen Tab
4. Hinweis: Der Zähler auf dem Button berücksichtigt immer den Umkreis. Die Liste im Panel zeigt ohne Haken bei „Nur im Umkreis von“ alle Sperrungen – die Zahlen können sich daher unterscheiden

#### Kartenebene „Gesperrte Wasserwege“ (ab Freeboard-SK 3.4.0)
1. Die Ebene erscheint automatisch mit der Erweiterung und ist in der Ebenen-/Kartenliste von Freeboard-SK ein- und ausblendbar
2. Heute gesperrte Abschnitte werden rot, später gesperrte orange gestrichelt gezeichnet
3. Ein Klick auf einen Abschnitt öffnet das Panel mit den Details dieser Sperrung (auch per Rechtsklick/langem Druck: **Details der Sperrung**)

#### Gesperrte Objekte als Notes
- Gesperrte Brücken und Schleusen stehen als Notes zur Verfügung und werden beim Zoomen in der Karte angezeigt (Voraussetzung: "Display Notes" ist in den Freeboard-SK Settings aktiviert)

#### Hinweis zu älteren Freeboard-SK Versionen
- Freeboard-SK bis 3.4.x zeigt eigene Resource Sets unter **Settings → Ressourcen → Custom Resources** an; dort kann „Sperrungen“ bzw. „Closures“ aktiviert werden. Ab Freeboard-SK 3.5.0 gibt es diese Funktion nicht mehr – dafür gibt es die Kartenebene der Erweiterung
- Bis Plugin-Version 1.1.0 standen die gesperrten Wasserwege zusätzlich unter **Routes**. Ab 1.2.0 sind sie dort nicht mehr enthalten

### OpenCPN Integration
1. Konfiguriere die GPX-Dateipfade im Plugin
2. Öffne OpenCPN
3. Importiere die GPX-Dateien:
   - **Routen**: `Datei` → `Route importieren` → Deine Routen-GPX-Datei
   - **Waypoints**: `Datei` → `Wegpunkte importieren` → Deine Waypoints-GPX-Datei
4. **Optional - Permanente Layer**: Speichere die importierten Daten als permanente Layer in OpenCPN, damit sie bei jedem Start automatisch geladen werden:
   - Nach dem Import: Rechtsklick auf die Route/Waypoint-Gruppe → `Als Layer speichern`
   - Oder kopiere die GPX-Dateien in das OpenCPN-Layers-Verzeichnis (z.B. `~/.opencpn/layers/`)
5. Die Sperrungen werden auf der Karte angezeigt

## Fehlerbehebung

### Plugin startet nicht
- Überprüfe die SignalK Server-Logs: `~/.signalk/logs/`
- Stelle sicher, dass alle Abhängigkeiten installiert sind
- Prüfe, ob der Port 3000 verfügbar ist

### Keine Daten werden angezeigt
- Aktiviere Logging in den Plugin-Einstellungen
- Überprüfe die Regionsauswahl
- Prüfe die Internetverbindung zu [vaarweginformatie.nl](https://vaarweginformatie.nl)
- Erhöhe ggf. die Zeitspanne (daysSpan)

### Sperrungen ohne Zeiten oder Grund
- Die Detailberichte werden einzeln von vaarweginformatie.nl abgerufen. Der Server antwortet zeitweise mit Fehlern (HTTP 500/502); ab Version 1.1.0 wird der Abruf bis zu viermal wiederholt
- Scheitert der Abruf trotzdem, zeigt das Plugin den Zeitraum der Meldung und einen Link auf den Originalbericht; beim nächsten Abruf (Abfrageintervall) oder nach einem Neustart des Plugins werden die Details erneut geladen

### Button „Sperrungen“ erscheint nicht in Freeboard-SK
- Freeboard-SK in Version 3.4.0 oder neuer verwenden
- Prüfen, ob in der Plugin-Konfiguration **Button 'Sperrungen' in Freeboard-SK anzeigen** aktiviert ist
- Plugin neu starten und Freeboard-SK neu laden (Strg+F5)
- Prüfen, ob das Manifest unter http://<SIGNALK_IP>:<SIGNALK_PORT>/signalk/v2/api/resources/plotterExtensions geliefert wird

### Gesperrte Wasserwege erscheinen nicht mehr unter Routes
- Gewollt ab Version 1.2.0: Die Wasserwege stehen im Resource Set „Sperrungen“/„Closures“ und in Freeboard-SK als Kartenebene „Gesperrte Wasserwege“
- Von früheren Versionen bleiben keine Routen zurück: Das Plugin hat die Routen nie gespeichert, sondern nur zur Laufzeit angeboten

### Umkreis aus Freeboard-SK wird nicht gespeichert
- Das Speichern in der Plugin-Konfiguration erfordert eine Anmeldung in SignalK mit Admin-Rechten; ohne Anmeldung zeigt das Panel einen Hinweis und der Wert gilt nur in Freeboard-SK

### Karte zeigt überall "API key required"
- Ab Version 1.0.14 einen CARTO API Schlüssel in der Plugin-Konfiguration eintragen (siehe [CARTO API Schlüssel](#carto-api-schlüssel))
- Danach die Kartenansicht im Browser neu laden (Strg+F5)

### Karte wird angezeigt, aber keine Sperrungen
- Auf Version 1.0.14 oder neuer aktualisieren (ältere Versionen laden die Bibliothek leaflet.markercluster ohne feste Version; ab Version 2.0 dieser Bibliothek werden keine Sperrungen mehr gezeichnet)
- Danach die Kartenansicht im Browser neu laden (Strg+F5)

### GPX-Dateien werden nicht erstellt
- Stelle sicher, dass der angegebene Pfad existiert und beschreibbar ist
- Verwende absolute Pfade
- Überprüfe die Dateiberechtigungen

### Kartenansicht lädt nicht
- Überprüfe die Browser-Konsole auf Fehler
- Stelle sicher, dass JavaScript aktiviert ist
- Leere den Browser-Cache

## Lizenz

MIT License - siehe [LICENSE](LICENSE) Datei für Details

## Autor

formifan2002

## Links

- **GitHub**: [https://github.com/formifan2002/signalk-vaarweginformatie-blocked](https://github.com/formifan2002/signalk-vaarweginformatie-blocked)
- **NPM**: [https://www.npmjs.com/package/signalk-vaarweginformatie-blocked](https://www.npmjs.com/package/signalk-vaarweginformatie-blocked)
- **SignalK**: [https://signalk.org](https://signalk.org)
- **Freeboard-SK**: [https://github.com/SignalK/freeboard-sk](https://github.com/SignalK/freeboard-sk)
- **Vaarweginformatie**: [https://vaarweginformatie.nl](https://vaarweginformatie.nl)
- **CARTO API key**: [https://carto.com/basemaps/apikey/](https://carto.com/basemaps/apikey/)

## Changelog

### Version 1.0.0
- Initiales Release
### Version 1.0.1
- Optimization/enhancement of GPX file output
- minor bug corrections
### Version 1.0.2
 - Changed to "Embedded Plugin Configuration Forms"
### Version 1.0.3
 - Minor bugfixes
### Version 1.0.4
 - Adjustments for mobile map view
### Version 1.0.5
 - AIS class A/B differentiation added (prerequisite for AIS feature is the installation and activation of the plugin [signalk-ais-navionics-converter](https://github.com/formifan2002/signalk-ais-navionics-converter))
### Version 1.0.6
 - Closures (not routes) are provided as SignalK notes and can be used by freeboard-sk
 - OpenAPI added
 - Function to translate Dutch text into German or English implemented (prerequisite: Deepl API key available)
 - ROT changed from °/m to °/s
 - Feature to show only vessels with SOG>0 added in map view
 - Optimized detailled view for route closures
 - Minimized API calls
 - Bug corrections:
    - more than 1 entries for the same object were not reported correctly
    - minor bugs corrected
### Version 1.0.7
  - Minor bug correction for generation of links in descriptions
### Version 1.0.8
  - Changed tile server from OpenStreetMap to CARTO
### Version 1.0.9
  - Added authorization process (in case user is not logged in to SignalK)
### Version 1.0.10-1.0.12
  - Adjustments for latest versions of SignalK
### Version 1.0.13
  - remoteEntry.js included
  - Authorization requests optimized
### Version 1.0.14
  - New configuration field "CARTO API key": CARTO now requires an API key for its basemaps; without a key the map shows the watermark "API key required" ([#3](https://github.com/formifan2002/signalk-vaarweginformatie-blocked/issues/3))
  - Map attribution (© OpenStreetMap contributors, © CARTO) is now shown as required by the CARTO terms
  - Fixed: closures were no longer drawn on the map because leaflet.markercluster 2.0 (ES module) was loaded; external libraries are now pinned (leaflet.markercluster 1.5.3, flatpickr 4.6.13)
  - Fixed: clicking a cluster of closures zoomed beyond the available tiles (grey map); maximum zoom is now 18 and overlapping closures are spiderfied
  - Fixed: saving the configuration via the web interface deleted the DeepL API key
### Version 1.1.0
  - New: Freeboard-SK plotter extension (Freeboard-SK 3.4.0 or later) with a "Closures" toolbar button and panel
    - Button badge shows today's closures within a configurable radius around the own vessel; highlighted if a closure is closer than 2 NM
    - Panel lists closures and blocked waterways sorted by distance, with filters Today / 7 days / All / date range (calendar from–to), "only within … NM", search, details, "Show on map" and "Open report"
  - New configuration options "Show 'Closures' button in Freeboard-SK" (default: on) and "Radius (nautical miles)" (default: 25); a radius changed in Freeboard-SK is saved back to the plugin configuration
  - New keywords `signalk-category-plotter-extensions` and `signalk-category-chart-plotters`
  - Detail reports from vaarweginformatie.nl are retried up to four times on server errors (HTTP 429/500/502/503/504) and network errors; previously many closures were shown without times, reason and link
  - If a detail report still cannot be fetched, the period of the message and a link to the original report are shown
  - Map view: closures whose message contains no individual blockage periods are now shown and filtered by the period of the message (previously they were never shown)
  - Map view: the date filter now also applies to blocked waterways
  - Fixed: detail reports were fetched all at once instead of in batches of five
  - Fixed: outdated closures remained in the notes cache
  - Fixed: popup showed "undefined" as reason when no reason was available
### Version 1.2.0
  - Changed: blocked waterways are no longer provided as Signal K routes (`/resources/routes`). They are closures, not planned routes, and appeared in route lists and route pickers of other apps ([#4](https://github.com/formifan2002/signalk-vaarweginformatie-blocked/issues/4))
  - Blocked waterways are now LineString features in the plugin's own resource set ("Sperrungen"/"Closures") next to the blocked objects; every feature carries `featureType` (`object` or `waterway`)
  - New: Freeboard-SK map layer "Blocked waterways" (data overlay of the plotter extension): closures of today in red, later closures dashed in orange; clicking a section opens its details in the panel
  - Map view and Freeboard-SK panel read the waterways from the resource set
  - README: Freeboard-SK 3.5.0 no longer shows custom resource sets; documentation updated
  - Fixed: the Freeboard-SK panel and button counter showed "no own position" when the position is sent rarely (e.g. signalk-fixed-position); the position is now also read from the REST API
