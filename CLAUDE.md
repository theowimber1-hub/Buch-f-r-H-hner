# Hühnerbuch – Projektstand

Eier-Tagebuch als Geburtstagsgeschenk für Papa, der Sundheimer Hühner hält.
Eine Progressive Web App (PWA), die einmal über eine Internetadresse installiert wird und danach
komplett offline auf seinem Android-Handy läuft. Alle Daten bleiben auf dem Handy.

Die Schritt-für-Schritt-Anleitung für Installation und Updates auf Papas Handy steht in
[ANLEITUNG.md](ANLEITUNG.md). Diese Datei hier ist der technische Überblick fürs Weiterentwickeln.

## Ziel
- Eier pro Tag nach Farbe zählen (Creme, Hellbraun, Braun, Dunkelbraun, Grün), mit Notiz pro Tag.
- Kalender (Monatsübersicht, Farbe = Legeleistung), Statistik (Jahr/Monat, Legeleistung, Farben,
  Eier pro Henne und Jahr), Brutkalender (21 Tage, Schieren an Tag 7 und 18).
- Backup/Wiederherstellung als JSON, Export als CSV für Excel.
- Schnelleintrag über App-Shortcuts (langes Drücken aufs Symbol → `?add=<farbe>`).
- Kein Server, kein Konto, kein Tracking. Bedienung muss für einen nicht-technischen Nutzer klappen.

## Architektur
```
huehnerbuch/                ← die eigentliche App (genau diese 9 Dateien werden veröffentlicht)
  index.html                ← komplette App: HTML + CSS + JS in einer Datei, kein Framework
  sw.js                     ← Service Worker: cacht die App-Dateien für den Offline-Betrieb
  manifest.webmanifest      ← PWA-Manifest (Name, Farben, Icons, Shortcuts)
  icon-*.png, sc-*.png      ← App-Icons und Shortcut-Icons
ANLEITUNG.md                ← Anleitung für Deployment/Installation (für Menschen, auf Deutsch)
CLAUDE.md                   ← diese Datei
```
- **Kein Build, keine Abhängigkeiten, keine Tests.** Was in `huehnerbuch/` liegt, wird 1:1 ausgeliefert.
- **Datenhaltung:** `localStorage`, Schlüssel `huehnerbuch.v1`. Struktur:
  `{ v: 1, settings: { name, welcomed, lastBackup }, hens: [{ from: "YYYY-MM-DD", n }],
  days: { "YYYY-MM-DD": { e: { <farbId>: anzahl }, n: "Notiz" } }, broods: [{ id, name, eggs, start, end, chicks }] }`.
  Hennenanzahl ist zeitabhängig (`hens` gilt jeweils ab `from`), damit alte Statistiken stimmen.
- **Service Worker:** „Cache first, im Hintergrund aktualisieren“. Ein Update ist daher erst beim
  zweiten Öffnen mit Internet sichtbar. Neue Netzantworten werden nur übernommen, wenn sie
  vertrauenswürdig sind (gleicher Origin, kein Redirect, HTML muss den Text `huehnerbuch.v1` enthalten).
- **Hosting:** GitHub Pages, Branch `main`, Ordner `/ (root)` – nur kurz öffentlich zum
  Installieren/Updaten, sonst privat (siehe ANLEITUNG.md). Tatsächlich genutztes Repo:
  `theowimber1-hub/Buch-f-r-H-hner` → <https://theowimber1-hub.github.io/Buch-f-r-H-hner/>
  (ANLEITUNG.md spricht noch vom Namen `huehnerbuch`, das ist veraltet).

## Wichtige Entscheidungen (nicht versehentlich kaputt machen)
- **`huehnerbuch.v1` muss in `index.html` stehen bleiben.** Es ist der `STORE_KEY` und zugleich der
  `MARKER`, an dem `sw.js` erkennt, dass eine Seite wirklich das Hühnerbuch ist. Wird er
  umbenannt, findet die App die alten Daten nicht mehr und der Service Worker übernimmt keine Updates.
  Bei einer Änderung des Datenformats: neuen Schlüssel einführen **und** Migration vom alten schreiben.
- **`CACHE`-Version in `sw.js` hochzählen** (aktuell `huehnerbuch-v4`), wenn sich Dateien oder die
  `ASSETS`-Liste ändern. Neue Dateien auch in `ASSETS` eintragen.
- **Neutraler `<title>` „Überraschung für dich“** im HTML ist Absicht: Die WhatsApp-Link-Vorschau soll
  die Überraschung nicht verraten. Im Skript wird der Titel auf „Hühnerbuch“ gesetzt.
- **Begrüßungstext** steht ganz oben im Skript (`GREETING_TITLE` / `GREETING_TEXT`) und ist auf den
  Geburtstag zugeschnitten.
- **Pages-Repo `Buch-f-r-H-hner` und GitHub-Benutzername `theowimber1-hub` nicht umbenennen.** Sonst
  ändert sich die Adresse (Origin/Pfad), und eine neu installierte App sieht die alten Daten nicht.
- **CSV-Export mit `;`, `\r\n` und BOM** ist Absicht, damit ein deutsches Excel die Datei direkt richtig öffnet.
- **Nur Chrome auf Android** ist Zielplattform (Installation, Shortcuts, `navigator.share` mit Dateien).

## Repos auf GitHub (Konto `theowimber1-hub`)
| Repo | Sichtbarkeit | Zweck |
|---|---|---|
| `huehnerbuch-projekt` | privat | **Dieses Entwicklungs-Repo** mit Doku. Hier wird gearbeitet. |
| `Buch-f-r-H-hner` | öffentlich (Stand 2026-11-29) | **Live-Seite** auf GitHub Pages, 9 App-Dateien im Wurzelverzeichnis. |
| `H-hnerbuch` | privat | Früherer Versuch (2026-11-11), ohne Pages, älterer Stand. Wird nicht gebraucht. |

Ablauf für ein Update: hier ändern und committen, dann den Inhalt von `huehnerbuch/` ins Pages-Repo
`Buch-f-r-H-hner` hochladen (gleiche Dateinamen überschreiben).

## Lokal starten (Windows und Mac)
Der Service Worker läuft nur über `http://localhost` oder HTTPS, nicht über `file://`
(dann läuft die App trotzdem, nur ohne Offline-Cache).

Mac (Python 3 ist dort meist schon da, sonst `xcode-select --install`):
```sh
cd huehnerbuch
python3 -m http.server 8000
```
Windows: `cd huehnerbuch` und dann `py -m http.server 8000` (oder `python -m http.server 8000`).

Dann `http://localhost:8000/` öffnen. Zum Testen der Handy-Ansicht in Chrome die DevTools-Gerätesimulation
nutzen. Achtung: Der Service Worker cacht hart – nach Änderungen in DevTools unter
*Application → Service Workers* „Update on reload“ aktivieren oder den Cache leeren.

ZIP neu erzeugen (falls gebraucht, wird nicht eingecheckt):
```sh
cd huehnerbuch && zip -r ../huehnerbuch.zip . -x ".*"
```

## Plattform-Check (Windows → Mac)
Geprüft am 2026-11-29. Ergebnis: **Der Code selbst ist plattformunabhängig.**
- Keine festen `C:\`-Pfade, keine `.bat`/`.cmd`/`.ps1`-Skripte, keine Pakete oder Abhängigkeiten.
- **Zeilenenden waren gemischt:** `index.html`, `manifest.webmanifest`, `ANLEITUNG.md` hatten CRLF
  (Windows), `sw.js` LF. `.gitattributes` normalisiert jetzt alles auf LF im Repo.
- **ANLEITUNG.md** nennt Windows-Tastenkürzel („Strg+A“). Auf dem Mac: ⌘+A.
- Der Projektordner auf Windows heißt `Hühnerbuch` (Umlaut) und liegt in OneDrive. Auf dem Mac am besten
  in einen Ordner **ohne Umlaut und außerhalb von iCloud/OneDrive** klonen, z. B. `~/Projekte/huehnerbuch`
  (Cloud-Sync und `.git`-Ordner vertragen sich schlecht).
- Die Schriftliste in CSS enthält „Segoe UI“ (Windows-Schrift) – harmlos, auf anderen Systemen greifen
  `system-ui`/`-apple-system`/Roboto.

## Offene Punkte / Ideen
- **Live-Seite ist nicht auf dem neuesten Stand** (geprüft 2026-11-29): `index.html` in `Buch-f-r-H-hner`
  hat noch nicht den neutralen Titel „Überraschung für dich“ für die WhatsApp-Vorschau (und den
  `document.title`-Wechsel im Skript). Alle anderen Dateien sind identisch. Vor dem Verschicken des
  Links an Papa `index.html` dort aktualisieren.
- `Buch-f-r-H-hner` ist noch **öffentlich**. Laut Plan nach Papas Installation (und Flugmodus-Test)
  auf privat stellen.
- ANLEITUNG.md nennt noch den Repo-Namen `huehnerbuch`; an `Buch-f-r-H-hner` anpassen.
- Das alte private Repo `H-hnerbuch` kann gelöscht werden, wenn es niemand mehr braucht.
- Keine automatisierten Tests; Änderungen von Hand im Browser und auf einem Android-Handy prüfen
  (inkl. Flugmodus-Test).
- Deployment ist Handarbeit (Dateien ins Pages-Repo hochladen, Sichtbarkeit umschalten). Denkbar:
  GitHub Action, die `huehnerbuch/` aus diesem Repo nach Pages veröffentlicht.
- Kein Datenschema-Migrationspfad vorhanden (`v: 1`); bei Formatänderungen nötig (siehe oben).
- Daten liegen nur in Chrome auf dem Handy – Backups sind die einzige Sicherung.

## Nicht ins Repo
Backups (`huehnerbuch-backup-*.json`) und CSV-Exporte sind Papas echte Daten und sind per
`.gitignore` ausgeschlossen. Es gibt keine `.env` oder sonstigen Secrets in diesem Projekt.
