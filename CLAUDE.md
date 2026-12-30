# Hühnerbuch – Projektstand

Eier-Tagebuch, das Papa (hält Sundheimer Hühner) zum Geburtstag bekommen hat – die Überraschung
hat geklappt, die App ist bei ihm im Einsatz. Eine Progressive Web App (PWA), die einmal über eine
Internetadresse installiert wird und danach offline auf dem Android-Handy läuft.
Seit Version 5 (sw.js `huehnerbuch-v5`) gibt es Konten: Mehrere Handys (Papa, Oma …) teilen sich ein
Hühnerbuch, abgeglichen über Google Firebase. Jeder hat ein eigenes Konto und meldet sich nur einmal an.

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
- Eier pro Tag nach Farbe zählen, mit Notiz pro Tag. Die Eierfarben sind seit v6 frei bearbeitbar
  (Name, Farbton, Notiz, Reihenfolge); Standard: Creme, Hellbraun, Braun, Dunkelbraun, Grün.
- Kalender (Monatsübersicht, Füllstand = Legeleistung), Statistik (Jahr/Monat, Legeleistung, Farben in %,
  Eier pro Henne und Jahr), eigener Bereich „Brut“ (nummerierte Bruteier mit Gewicht, Brutdauer je Tierart,
  Schieren und Schlupf je Ei, Quoten je Stamm, Eigröße und Lagerdauer, Zuchtstämme).
- Hennenanzahl je Stall mit Verlauf (auch rückwirkend, Zeitraum von–bis), Summe = Legeleistung; Ställe/Gruppen mit Hennen (Name und/oder Nummer).
- Kasse (optional, pro Handy einschaltbar): Einnahmen/Ausgaben, Normalpreis für Eier, Futter in Säcken und kg, Jahresbilanz.
- Hell/Dunkel-Darstellung (pro Handy).
- Backup/Wiederherstellung als JSON, Export als CSV für Excel.
- Schnelleintrag über App-Shortcuts (langes Drücken aufs Symbol → `?add=<farbe>`).
- Gemeinsam nutzen: Konto (E-Mail + Passwort), Einladungslink für weitere Personen, Abgleich zwischen Handys.
  Anmeldung nur **einmal** pro Handy, danach nie wieder (außer Abmelden/neues Handy/Chrome-Daten gelöscht).
- Kein eigener Server, kein Tracking. Bedienung muss für nicht-technische Nutzer (Papa, Oma) klappen.

## Architektur
```
index.html             ← komplette App: HTML + CSS + JS in einer Datei, kein Framework
sync.js                ← Konto, Einladungen, Abgleich mit Firebase (ES-Modul, wird von index.html geladen)
firebase/              ← Firebase JS SDK 13.3.0 (app/auth/firestore), lokal abgelegt, siehe firebase/VERSION.txt
firestore.rules        ← Sicherheitsregeln – müssen von Hand in der Firebase-Konsole veröffentlicht werden!
sw.js                  ← Service Worker: cacht die App-Dateien für den Offline-Betrieb
manifest.webmanifest   ← PWA-Manifest (Name, Farben, Icons, Shortcuts)
icon-*.png, sc-*.png   ← App-Icons und Shortcut-Icons
_config.yml            ← sagt GitHub Pages, welche Dateien nicht mit veröffentlicht werden
ANLEITUNG.md           ← Anleitung für Installation/Updates (für Menschen)
CLAUDE.md              ← diese Datei
```
- **Kein Build, keine npm-Abhängigkeiten, keine Tests.** Die Dateien werden 1:1 ausgeliefert.
  Das Firebase-SDK liegt bewusst im Repo (nicht vom CDN), damit die App offline startet. Beim Aktualisieren:
  `firebase-app/-auth/-firestore.js` von `https://www.gstatic.com/firebasejs/<version>/` laden und in
  auth/firestore den Import von `https://www.gstatic.com/.../firebase-app.js` auf `./firebase-app.js` ändern.
- **Datenhaltung lokal:** `localStorage`, Schlüssel `huehnerbuch.v1`. Struktur:
  `{ v: 1, settings: { name, welcomed, lastBackup }, hens: [{ from: "YYYY-MM-DD", n }],
  days: { "YYYY-MM-DD": { e: { <farbId>: anzahl }, n: "Notiz" } }, broods: [{ id, name, eggs, start, end, chicks }],
  colors: [{ id, name, hex, note, off? }], groups: [{ id, name, hens: [{ id, name, nr }], counts?: [{ from, n }] }], stamms: [...],
  cloud?: { uid, stall } }`. `cloud` ist gesetzt, sobald dieses Handy mit einem Konto verbunden ist.
  Hennenanzahl ist zeitabhängig (`hens` gilt jeweils ab `from`, der früheste Eintrag gilt auch „von Anfang an“),
  damit alte Statistiken stimmen. `colors` und `groups` kamen in v6 dazu und sind optional: `normalize()` ergänzt
  sie bei alten Daten/Backups (deshalb kein neuer Speicherschlüssel nötig). `off: true` = Farbe ausgeblendet,
  bleibt aber für Statistik/Kalender erhalten. Die ids `creme`, `hellbraun`, `gruen` nicht ändern (App-Shortcuts).
  Eier werden fürs ganze Hühnerbuch gezählt, **nicht pro Stall** – `groups` ist ein Verzeichnis der Hennen.
  Der Stall-Tab zeigt oben Reiter je Stall, darunter nur die Hennen des gewählten Stalls.
  Bruten gehören zum ganzen Hühnerbuch und stehen im eigenen Tab „Brut“: oben ein Reiter je laufender Brut
  (+ geöffnete frühere Brut) und „+ Brut“, darunter Chips Sammeln · Frühere · Auswertung · Stämme. `UI.brut` ist
  eine Brut-id oder `neu`/`sammeln`/`frueher`/`auswertung`/`staemme` (`brutDefault()`: erste laufende Brut, sonst Sammeln bzw. Frühere). Brut: `{ id, name, eggs, start, end, chicks, clear, dead, art, days?, stamm, lots? }` – `clear`/`dead`
  = beim Schieren aussortiert (unbefruchtet/abgestorben), `art` = Tierart aus `ARTEN` (Brutdauer; `eigen` → `days`),
  **Posten je Stamm (seit v7):** `lots: [{ s: stamm-id|null, n: Stammname, e, g, f, a, c, ei? }]`: e = eingelegt, g = Ø Gewicht,
  f = befruchtet nach dem 1. Schieren, a = am Leben nach dem 2., c = Küken (null = nicht eingetragen), ei = Eier aus der
  Sammlung. Immer über `lotsOf(b)` lesen (macht aus alten Bruten einen Posten) und über `putLots()` schreiben (zieht
  `eggs/clear/dead/chicks/stamm` als Summen für v6 nach). Regel e ≥ f ≥ a ≥ c: `lotError()`. Quoten: `sumLots()`.
  Achtung: v6 kennt `lots` nicht und verwirft es, wenn es die Brut speichert → dann bleiben nur die Summen.
  **Bruteier (seit v7):** `sammel: { <stamm-id>: { <ei-id>: { d, n, g } } }`, höchstens `COLLECT_DAYS` = 21 Tage vom ältesten
  zum neuesten Ei. In Firestore als `broods/sammel-<stamm-id> { sammel: true, stamm, eier }` (deshalb keine neuen Regeln
  nötig; v6 überspringt es, weil `start` fehlt), jedes Ei einzeln per merge. In v7 wanderten sie beim Start der Brut in `lot.ei`.
  **Einzelne Eier (seit v8):** Jedes Ei hat eine Nummer. In der Sammlung ist ein Eintrag = ein Ei (`n: 1`, dazu `nr`); Einträge ohne
  `nr` stammen aus v7 (`unnumbered()`, Knopf „Jetzt nummerieren“). Beim Start der Brut wandern sie nach
  `eier: { <brut-id>: { <ei-id>: { nr, s, d, g, f, a, c } } }` (f/a/c: 1 = gut, 0 = aussortiert, null = offen; strikt der Reihe nach).
  Firestore: eigenes Dokument `broods/eier-<brut-id> { einzeln: true, brut, e }`, je Ei nur geänderte Felder per merge
  (gleichzeitiges Schieren; ältere Versionen überspringen es und können es nicht überschreiben). Hat eine Brut Eier, berechnet
  `lotsOf()` die Posten daraus (`x: true`); `lots` in der Brut ist dann nur eine Kopie für ältere Versionen. Ändern nur über
  `setEggs()`/`syncLots()`. Nummern zählen **je Stamm** (seit v10, vorher über alle): `nextNr(sid)` = höchste
  offene des Stamms + 1 (Sammlung + laufende Bruten), `openNrs(sid)` prüft doppelte. Dieselbe Nummer in zwei Stämmen ist erlaubt.
  Angezeigt und aufs Ei geschrieben wird Buchstabe + Nummer (`eggName()`, z. B. A12), gespeichert nur `nr`. `nrBase()`/`eg-short` kürzt 101, 102 … auf 1, 2 ….
  Schritte: `STEPS`/`stepEggs()`/`stepDone()`. Auswertung: `eggClasses()` mit `sizeClass()` (Grenzen `eggLimits()`, nur dieses
  Handy in `huehnerbuch.ansicht`) und `ageClass()` (Tage vom Legen bis Brutbeginn), nur abgeschlossene Bruten.
  **Nachzucht (seit v12):** `tiere: { <id>: { r, w, v, n, b, s, e, h, sn, bn, en, va, d } }` = beringte Tiere (Felder: siehe `cleanTiere()`).
  Zuordnung bewusst zum **Stamm** einer Brut, das Ei `e` ist freiwillig (welches Küken aus welchem Ei kam, weiß man meist nicht).
  sn/bn/en/va/d sind Kopien von Stammname, Brut, Ei, Hahn und Schlupftag, damit die Herkunft Brut und Stamm überlebt. `h` = Henne in
  `groups` (Verknüpfung liegt am Tier, weil ältere Versionen fremde Felder an Hennen verwerfen). Firestore: ein Dokument `broods/tiere
  { tiere: true, e }`, je Tier per merge mit allen Feldern. Ältere Versionen überspringen es; stellen sie ein Backup wieder her, löschen
  sie es (wie bei der Kasse). Oberfläche: `ringBlock()` in der Brut (nur mit geschlüpften Küken), `tierCard()` unter Stämme.
  **Kasse (seit v9):** `kasse: { <id>: { d, t, k, n, kg, p, c } }` mit t = `e` Einnahme / `a` Ausgabe, k = Kategorie-id aus `KATS`
  (ids nicht ändern), n = Anzahl (Futter: Säcke), kg = kg je Sack (ohne Säcke: gesamt, `kgTotal()`), p = Betrag in **Cent**,
  c = Kommentar. `preis: { z, s }` = Normalpreis für 10 bzw. 6 Eier in Cent (`eggPrice()`). Firestore: `broods/kasse-<jahr>
  { kasse: true, jahr, e }`, je Eintrag per merge mit allen Feldern (auch null), und `broods/kasse-preis { kasse: true, preis }`;
  ältere Versionen überspringen beides. Achtung: Stellt ein Handy mit v8 ein Backup wieder her, löscht es die Kasse im Konto.
  Ein/Aus steht nur je Handy in `huehnerbuch.ansicht` (`kasseOn()`), ausgeschaltet bleiben die Daten erhalten. Formular = `UI.kf`
  (merkt Getipptes, übersteht Neuzeichnen), Bilanz = `renderBilanz()` unter Statistik → Kasse (`UI.statTab`).
  Der Bereich „Brut“ lässt sich seit v11 genauso je Handy ausblenden (`brutOn()`, Standard ein): Reiter, Hinweise auf „Eintragen“ und
  Stamm-Schildchen bei den Hennen verschwinden, die Daten bleiben und werden weiter abgeglichen.
  Ohne eigene Stämme zeigt die App `PREP_STAMMS` (feste ids `stamm1`–`stamm3`); `ensureStamms()` speichert sie beim ersten Benutzen.
  `normalize()` läuft in `load()` ganz am Anfang des Skripts: Hilfen dafür als `function`, nicht als `const` – sonst
  wirft es, und `load()` startet mit leeren Daten.
  `stamm` = id aus `stamms`. Ein altes Feld `stall` (v6-Zwischenstand) wird ignoriert, bleibt aber erhalten.
  `stamms: [{ id, name, hahn, hens: [hennen-id], note, z, f }]` (Zuchtstämme; seit v10 z/f = Kennzeichen auf dem Ei: Buchstabe als Zahl (1 = A, `markLetter()`; v10 zeigte
  die Zahl) und Farbindex in `MARK_COLORS`, null = automatisch; immer über `stammMarks()` lesen, `saveStamms()` hält sie fest. v9 verwirft z/f beim Speichern) wird wie `groups` als Feld im Stall-Dokument
  abgeglichen. Schiertage: `round(Dauer/3)` und `Dauer−3` (Huhn: 7 und 18). Ohne angelegten Stall wird ein virtueller „Stall 1“ gezeigt, der erst beim ersten
  Eintrag wirklich angelegt wird (`ensureGroup()`), damit zwei Handys nicht gleichzeitig Ställe anlegen.
  **Hennenzahl je Stall (seit v7):** `groups[].counts` ist der Verlauf eines Stalls (wie `hens`; 0 erlaubt).
  `hens` ist dann die daraus berechnete Summe (`recomputeTotal()`, mind. 1) – Statistik, Kalender, CSV und
  ältere App-Versionen lesen weiter nur `hens`. Hat noch kein Stall `counts` (Daten von vor v7), gilt `hens`
  als Zahl des ersten Stalls (`stallCounts()`); bei der ersten Änderung bekommen alle Ställe `counts`
  (`putStallCounts()`). Zeitraum ändern: `countRange(list, von, bis, n)`; `BEGIN = "2000-01-01"` = von Anfang an.
  Achtung: v6 kennt `counts` nicht und verwirft es, wenn es Ställe speichert → dann gilt wieder die Gesamtzahl.
  Name des Hühnerbuchs und die Summe stehen in ⚙️; geändert wird unten im Stall-Tab (`stallHensBlock()`). Der Stallname wird nur über den Stift bearbeitet (`UI.gEdit`).
  Nur pro Handy (nicht abgeglichen): `huehnerbuch.theme` (light/dark/auto) und `huehnerbuch.ansicht`
  (gewählter Stall, ausgeblendeter Installations-Hinweis).
- **Abgleich (sync.js):** Firebase-Projekt `huehnerbuch` (Spark-Tarif = kostenlos, Firestore in
  `europe-west3` Frankfurt, Anmeldung per E-Mail/Passwort; Konsole: https://console.firebase.google.com/project/huehnerbuch).
  Firestore:
  `users/{uid} { stall }` · `stalls/{id} { name, hens, colors, groups, stamms, owner, members[], memberInfo{uid:{email,joined}} }` ·
  `stalls/{id}/days/{YYYY-MM-DD} { e, n }` · `stalls/{id}/broods/{id} { name, eggs, start, end, chicks, clear, dead, art, days, stamm, lots }` ·
  `stalls/{id}/invites/{token} { by, expires }`. (Achtung, Namensgleichheit: Firestore-`stalls` = ein ganzes
  Hühnerbuch; die Ställe in der App sind `groups`.)
  Eier werden mit `increment()` gezählt, damit gleichzeitige Einträge von zwei Handys sich nicht überschreiben.
  Firestore läuft mit Offline-Cache (IndexedDB): Einträge ohne Internet werden später automatisch hochgeladen.
  Die App selbst arbeitet weiter mit `S`; `index.html` meldet Änderungen über `Cloud.call("inc"|"note"|"hens"|…)`,
  `sync.js` schreibt Änderungen von anderen Handys über `window.HB` zurück in `S` und zeichnet neu.
  Lädt `sync.js` nicht, läuft die App wie früher nur lokal (`noCloud()`).
  `colors`/`groups`/`stamms` werden als ganze Liste aufs Stall-Dokument geschrieben (800 ms verzögert, `queueField`);
  solange eine eigene Änderung noch nicht gesendet ist, überschreibt ein Snapshot sie nicht. Fehlen die Felder
  (Stall von vor v6), lädt das erste aktualisierte Handy seine lokalen Farben einmal hoch. Die Firestore-Regeln
  mussten dafür nicht geändert werden (`memberEdit` erlaubt beliebige Felder am Stall-Dokument).
- **Ablauf:** Erstes Öffnen ohne Konto → Anmeldefenster. „Konto erstellen“ legt einen neuen Stall an und lädt
  vorhandene lokale Daten hoch (Papa). Einladung: ⚙️ Einstellungen → „Jemanden einladen“ → Link
  `…/?invite=<stallId>~<token>` (7 Tage, einmalig). Wer ihn öffnet, erstellt ein eigenes Konto und wird Mitglied.
  Nur der Ersteller (`owner`) kann Mitglieder entfernen.
- **Service Worker:** „Cache first, im Hintergrund aktualisieren“. Ein Update ist daher erst beim
  zweiten Öffnen mit Internet sichtbar. Neue Netzantworten werden nur übernommen, wenn sie
  vertrauenswürdig sind (gleicher Origin, kein Redirect, HTML muss den Text `huehnerbuch.v1` enthalten).

## Wichtige Entscheidungen (nicht versehentlich kaputt machen)
- **`huehnerbuch.v1` muss in `index.html` stehen bleiben.** Es ist der `STORE_KEY` und zugleich der
  `MARKER`, an dem `sw.js` erkennt, dass eine Seite wirklich das Hühnerbuch ist. Wird er umbenannt,
  findet die App Papas Daten nicht mehr und der Service Worker übernimmt keine Updates.
  Bei einer Änderung des Datenformats: neuen Schlüssel einführen **und** Migration vom alten schreiben.
- **`CACHE`-Version in `sw.js` hochzählen** (aktuell `huehnerbuch-v12`), wenn sich Dateien oder die
  `ASSETS`-Liste ändern. Neue Dateien auch in `ASSETS` eintragen.
- **`firestore.rules` wird nicht automatisch veröffentlicht.** Nach einer Änderung den Inhalt in der
  Firebase-Konsole unter *Firestore Database → Regeln* einfügen und „Veröffentlichen“ klicken.
  Wer Felder im Datenmodell ändert, muss die Regeln mit anpassen (z. B. `days` erlaubt nur `e` und `n`).
- **`firebaseConfig` in `sync.js` ist nicht geheim** (steht in jeder Firebase-Web-App). Geschützt wird über
  Konto + Regeln. Keine Admin-Schlüssel oder Dienstkonten ins Repo!
- **Mitten im Tippen nicht neu zeichnen:** Änderungen von anderen Handys gehen über `refresh()`, das bei
  fokussiertem Eingabefeld wartet. Notizen werden verzögert (800 ms) gesendet, beim Verlassen des Felds sofort.
- **Repo `Buch-f-r-H-hner` und GitHub-Benutzername `theowimber1-hub` nicht umbenennen.** Sonst ändert
  sich die Adresse, und Papas installierte App bekommt keine Updates mehr.
- **App-Dateien bleiben im Hauptordner** des Repos – GitHub Pages liefert von dort aus.
- **CSV-Export mit `;`, `\r\n` und BOM** ist Absicht, damit ein deutsches Excel die Datei direkt richtig öffnet.
- **Nur Chrome auf Android** ist Zielplattform (Installation, Shortcuts, `navigator.share` mit Dateien).
- **Installation:** Läuft die App im Browser statt als installierte App, zeigt „Eintragen“ oben einen
  Installieren-Knopf (`beforeinstallprompt`), nach `appinstalled` einen Hinweis aufs Symbol, und im
  WhatsApp-/WebView-Browser die Bitte, im Browser zu öffnen. Browser ohne `beforeinstallprompt` (Samsung Internet,
  iPhone-Safari) bekommen eine passende Schritt-Anleitung (`manualHow()`). Die App soll in jedem Browser laufen. `related_applications` im Manifest erlaubt
  `getInstalledRelatedApps()` (erkennt, ob die App schon installiert ist). Hintergrund: Papas App war nach
  Neustart/Tab-Schließen „weg“ (Ursache vermutlich: nie richtig installiert – siehe ANLEITUNG.md).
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
Achtung: Lokal läuft die App gegen das **echte** Firebase-Projekt. Zum Testen eigene Test-Konten benutzen
(z. B. Gmail mit `+test`), danach in der Konsole unter *Authentication → Nutzer* und *Firestore → Daten* löschen.
Den Einladungs-Ablauf testet man mit zwei getrennten Browsern (z. B. Chrome + Safari), da sich Tabs
desselben Browsers eine Anmeldung teilen.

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
- Das Firebase-Projekt gehört Theos Google-Konto. Er könnte die Daten technisch in der Konsole sehen;
  bei Bedarf Projekt an Papas Google-Konto übertragen (*Projekteinstellungen → Nutzer und Berechtigungen*).
- Wer entfernt wird, behält die bis dahin geladenen Einträge noch lokal, bis er abgemeldet wird (passiert beim
  nächsten Öffnen mit Internet automatisch).
- Repo ist (Stand 2026-11-29) **öffentlich**. Privat stellen geht, dann ist die Seite mit kostenlosem
  Konto aber offline; Papas installierte App läuft weiter, bekommt aber erst wieder Updates, wenn das
  Repo kurz öffentlich ist. Solange öffentlich, ist auch die Doku im Repo für alle lesbar
  (enthält nichts Geheimes; auf der Pages-Seite selbst ist sie per `_config.yml` ausgeschlossen).
- Keine automatisierten Tests; Änderungen von Hand im Browser und auf einem Android-Handy prüfen
  (inkl. Flugmodus-Test).
- Kein Migrationspfad für das Datenformat (`v: 1`); bei Formatänderungen nötig (siehe oben).
- Mit Konto liegen die Daten zusätzlich in Firestore. Ohne Konto (oder falls `sync.js` nicht lädt) nur in
  Chrome auf dem Handy – dann sind Backups die einzige Sicherung.

## Nicht ins Repo
Backups (`huehnerbuch-backup-*.json`) und CSV-Exporte sind Papas echte Daten und per `.gitignore`
ausgeschlossen. Es gibt keine `.env` oder sonstigen Secrets in diesem Projekt (die Firebase-Web-Konfiguration
in `sync.js` ist öffentlich und gehört so ins Repo).
