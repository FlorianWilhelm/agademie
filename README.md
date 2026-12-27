# AGAdemie

**Die AGA für Zivis.** Bundeswehr-Grundwissen spielerisch lernen.

AGA steht für Allgemeine Grundausbildung. AGAdemie ist die zivile Variante:
für alle, die mit der Bundeswehr zusammenarbeiten und ihre Sprache und
Strukturen verstehen wollen.

> **Hinweis:** Privates Projekt. **Kein Angebot der Bundeswehr oder des BMVg**
> und mit diesen in keiner Verbindung. Verbindlich sind allein die offiziellen Quellen.

## Inhalte

* Strukturen: Teilstreitkräfte, Unterstützungsbereich, Bundeswehrverwaltung, Karrierecenter
* Ministerium und Verwaltung: Leitung und Abteilungen des BMVg, Referate, Amtsbezeichnungen, Erlass und Weisung, Versetzung und Kommandierung
* Bundeswehr im Staat: Parlamentsarmee, Befehlsgewalt, Innere Führung, Soldatenpflichten, Wehrbeauftragte, Statusgruppen, Wehrdienst
* Von der Strategie zum Befehl: Nationale Sicherheitsstrategie bis Militärstrategie, Führungsebenen, Doktrin, Führen mit Auftrag und Befehlsschema
* Bündnis: NATO, Artikel 5, Brigade Litauen, Drehscheibe Deutschland, Heimatschutz, EU
* Dienstgrade, Abzeichen und Anreden
* Waffenfarben (Litze, Kragenspiegel) und Barettfarben
* Gliederung vom Trupp zur Division, Großverbände, NATO-Größenzeichen
* Truppenteile, Kurzbezeichnungen wie 1./ArtLehrBtl 345 und Angaben zur Einheit einordnen
* Stabsabteilungen (J1 bis J9)
* Führungsbegriffe: Raum, Bewegung, Verzögern, Ausweichen, Lösen, dazu wirken und andere Umschreibungen
* Abkürzungen, Buchstabieralphabet und Datum-Zeit-Gruppe
* Beschaffung und Haushalt: Bedarfsträger, BAAINBw, BWI, Einzelplan 14, Sondervermögen
* Beschaffungsverfahren PBN: Phasen, Auswahlentscheidung, vereinfachtes Vorgehen, Clusterlogik, Sofortinitiative für den Einsatz
* Digitalisierung: C4ISR, Multi-Domain Operations, Wirkkette (Sensor-to-Shooter), Core, Fog, Edge, offene Architekturen
* Orden, Auszeichnungen und Abzeichen an der Uniform
* Anrede, ungeschriebene Regeln, Gelöbnis und Zeremonien

Lektionen, Lernkarten mit Karteikasten-System, Quiz und Nachschlagetabellen.
Der Lernstand wird nur lokal im Browser gespeichert.

## Quellen

Alle Inhalte basieren auf öffentlich zugänglichen Quellen (u. a. bundeswehr.de,
NATO STANAG 2116, NATO APP-6). Fehler gefunden? Gern ein Issue aufmachen.

## Technik

Eine einzelne statische `index.html`, ausgeliefert über GitHub Pages.
Ein Service Worker (`sw.js`) und das Manifest (`icons/site.webmanifest`) machen
daraus eine installierbare PWA, die nach dem ersten Aufruf auch offline läuft.
Die Schriften (Barlow Condensed, Source Sans 3, beide SIL Open Font License)
liegen in `fonts/`, es werden also keine Daten an Dritte wie Google Fonts übertragen.

Die App nutzt Adressen mit `#`, die Suchmaschinen nicht als eigene Seiten lesen. Deshalb erzeugt
`node pages.mjs` (Node.js nötig) aus den Lektionen in `index.html` für jede Lektion eine statische Seite unter
`grundlagen/<id>/`, eine Übersicht unter `grundlagen/` und die `sitemap.xml`. Diese Dateien nie von Hand ändern.

Änderungen kommen in [CHANGELOG.md](CHANGELOG.md) unter „Unveröffentlicht“.
Neue Versionen erscheinen über `./release.sh 0.2`: Das Skript setzt Version und
Datum (YYYY-MM-DD) in `index.html` und im Changelog, erzeugt per `pages.mjs` die Lektionsseiten und `sitemap.xml`, committet, legt den Tag `v0.2`
an und pusht. Die Hilfe-Seite zeigt so immer die Version des aktuellen Tags und
die letzten Einträge aus dem Changelog.

## Lizenz

Code: MIT (siehe [LICENSE](LICENSE)). Inhalte: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
