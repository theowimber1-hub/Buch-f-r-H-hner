# Hühnerbuch – Projektstand

Eier-Tagebuch, das Papa (hält Sundheimer Hühner) zum Geburtstag bekommen hat – die Überraschung
hat geklappt, die App ist bei ihm im Einsatz. Eine Progressive Web App (PWA), die einmal über eine
Internetadresse installiert wird und danach komplett offline auf seinem Android-Handy läuft.
Alle Daten bleiben auf dem Handy.

Die Anleitung für Updates und Neuinstallation auf Papas Handy steht in [ANLEITUNG.md](ANLEITUNG.md).
Diese Datei ist der technische Überblick fürs Weiterentwickeln.

## Ein Repo, eine Version
Es gibt **genau ein** Repo: `theowimber1-hub/Buch-f-r-H-hner` auf GitHub.
Es ist gleichzeitig Entwicklungs-Repo und Quelle der Live-Seite
<https://theowimber1-hub.github.io/Buch-f-r-H-hner/> (GitHub Pages, Branch `main`, Ordner `/`).
Auf Windows und Mac wird in einem Klon dieses Repos gearbeitet:

1. Vor dem Arbeiten: `git pull`
2. Ändern, testen, committen
3. `git push` → GitHub Pages veröffentlicht automatisch (1–2 Minuten), **sofern das Repo öffentlich ist**.

## Ziel
- Eier pro Tag nach Farbe zählen (Creme, Hellbraun, Braun, Dunkelbraun, Grün), mit Notiz pro Tag.
- Kalender (Monatsübersicht, Farbe = Legeleistung), Statistik (Jahr/Monat, Legeleistung, Farben,
  Eier pro Henne und Jahr), Brutkalender (21 Tage, Schieren an Tag 7 und 18).
- Backup/Wiederherstellung als JSON, Export als CSV für Excel.
- Schnelleintrag über App-Shortcuts (langes Drücken aufs Symbol → `?add=<farbe>`).
- Kein Server, kein Konto, kein Tracking. Bedienung muss für einen nicht-technischen Nutzer klappen.

## Architektur
```
index.html             ← komplette App: HTML + CSS + JS in einer Datei, kein Framework
sw.js                  ← Service Worker: cacht die App-Dateien für den Offline-Betrieb
manifest.webmanifest   ← PWA-Manifest (Name, Farben, Icons, Shortcuts)
icon-*.png, sc-*.png   ← App-Icons und Shortcut-Icons
_config.yml            ← sagt GitHub Pages, dass die .md-Dateien nicht mit veröffentlicht werden
ANLEITUNG.md           ← Anleitung für Installation/Updates (für Menschen)
CLAUDE.md              ← diese Datei
```
- **Kein Build, keine Abhängigkeiten, keine Tests.** Die Dateien werden 1:1 ausgeliefert.
- **Datenhaltung:** `localStorage`, Schlüssel `huehnerbuch.v1`. Struktur:
  `{ v: 1, settings: { name, welcomed, lastBackup }, hens: [{ from: "YYYY-MM-DD", n }],
  days: { "YYYY-MM-DD": { e: { <farbId>: anzahl }, n: "Notiz" } }, broods: [{ id, name, eggs, start, end, chicks }] }`.
  Hennenanzahl ist zeitabhängig (`hens` gilt jeweils ab `from`), damit alte Statistiken stimmen.
- **Service Worker:** „Cache first, im Hintergrund aktualisieren“. Ein Update ist daher erst beim
  zweiten Öffnen mit Internet sichtbar. Neue Netzantworten werden nur übernommen, wenn sie
  vertrauenswürdig sind (gleicher Origin, kein Redirect, HTML muss den Text `huehnerbuch.v1` enthalten).

## Wichtige Entscheidungen (nicht versehentlich kaputt machen)
- **`huehnerbuch.v1` muss in `index.html` stehen bleiben.** Es ist der `STORE_KEY` und zugleich der
  `MARKER`, an dem `sw.js` erkennt, dass eine Seite wirklich das Hühnerbuch ist. Wird er umbenannt,
  findet die App Papas Daten nicht mehr und der Service Worker übernimmt keine Updates.
  Bei einer Änderung des Datenformats: neuen Schlüssel einführen **und** Migration vom alten schreiben.
- **`CACHE`-Version in `sw.js` hochzählen** (aktuell `huehnerbuch-v4`), wenn sich Dateien oder die
  `ASSETS`-Liste ändern. Neue Dateien auch in `ASSETS` eintragen.
- **Repo `Buch-f-r-H-hner` und GitHub-Benutzername `theowimber1-hub` nicht umbenennen.** Sonst ändert
  sich die Adresse, und Papas installierte App bekommt keine Updates mehr.
- **App-Dateien bleiben im Hauptordner** des Repos – GitHub Pages liefert von dort aus.
- **CSV-Export mit `;`, `\r\n` und BOM** ist Absicht, damit ein deutsches Excel die Datei direkt richtig öffnet.
- **Nur Chrome auf Android** ist Zielplattform (Installation, Shortcuts, `navigator.share` mit Dateien).
- Der `<title>` im HTML ist „Überraschung für dich“ (neutrale WhatsApp-Vorschau fürs Geschenk), das
  Skript setzt ihn auf „Hühnerbuch“. Seit die Überraschung gelaufen ist, egal – kann auf „Hühnerbuch“
  zurückgesetzt werden. Begrüßungstext: `GREETING_TITLE` / `GREETING_TEXT` oben im Skript.

## Lokal starten (Windows und Mac)
Der Service Worker läuft nur über `http://localhost` oder HTTPS, nicht über `file://`
(dann läuft die App trotzdem, nur ohne Offline-Cache). Im Repo-Ordner:

- Mac: `python3 -m http.server 8000` (Python 3 ist meist da, sonst `xcode-select --install`)
- Windows: `py -m http.server 8000` (oder `python -m http.server 8000`)

Dann `http://localhost:8000/` öffnen. Handy-Ansicht über die Gerätesimulation der Chrome-DevTools.
Der Service Worker cacht hart: nach Änderungen in DevTools unter *Application → Service Workers*
„Update on reload“ aktivieren oder den Cache leeren.

## Auf dem Mac einrichten
```sh
brew install gh                 # oder Installer von https://cli.github.com
gh auth login
gh repo clone theowimber1-hub/Buch-f-r-H-hner ~/Projekte/huehnerbuch
```
In einen Ordner **ohne Umlaut und außerhalb von iCloud/OneDrive** klonen (Cloud-Sync und `.git`
vertragen sich schlecht). Es müssen keine Dateien von Hand kopiert werden: keine `.env`, keine Secrets.

## Plattform-Check (Windows → Mac)
Geprüft am 2026-11-29. Ergebnis: **Der Code selbst ist plattformunabhängig.**
- Keine festen `C:\`-Pfade, keine `.bat`/`.cmd`/`.ps1`-Skripte, keine Pakete oder Abhängigkeiten.
- **Zeilenenden waren gemischt** (CRLF in `index.html`, `manifest.webmanifest`, `ANLEITUNG.md`,
  LF in `sw.js`). `.gitattributes` normalisiert alles auf LF im Repo.
- Der Windows-Projektordner heißt `Hühnerbuch` (Umlaut) und liegt in OneDrive – siehe Hinweis oben.
- Die Schriftliste in CSS enthält „Segoe UI“ (Windows-Schrift) – harmlos, sonst greifen
  `system-ui`/`-apple-system`/Roboto.

## Offene Punkte / Ideen
- Repo ist (Stand 2026-11-29) **öffentlich**. Privat stellen geht, dann ist die Seite mit kostenlosem
  Konto aber offline; Papas installierte App läuft weiter, bekommt aber erst wieder Updates, wenn das
  Repo kurz öffentlich ist. Solange öffentlich, ist auch die Doku im Repo für alle lesbar
  (enthält nichts Geheimes; auf der Pages-Seite selbst ist sie per `_config.yml` ausgeschlossen).
- Keine automatisierten Tests; Änderungen von Hand im Browser und auf einem Android-Handy prüfen
  (inkl. Flugmodus-Test).
- Kein Migrationspfad für das Datenformat (`v: 1`); bei Formatänderungen nötig (siehe oben).
- Daten liegen nur in Chrome auf Papas Handy – Backups sind die einzige Sicherung.

## Nicht ins Repo
Backups (`huehnerbuch-backup-*.json`) und CSV-Exporte sind Papas echte Daten und per `.gitignore`
ausgeschlossen. Es gibt keine `.env` oder sonstigen Secrets in diesem Projekt.
