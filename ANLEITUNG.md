# Hühnerbuch: so kommt die App auf Papas Handy

Die App besteht nur aus dem Ordner `huehnerbuch` (bzw. `huehnerbuch.zip`).
Sie muss **einmal** über eine Internetadresse geöffnet werden. Danach läuft sie komplett
offline, und **alle Daten bleiben nur auf Papas Handy**. Es braucht keinen PC, keinen Server
und keine Verbindung zu Claude.

---

## Der Plan in Kürze
1. App kurz **öffentlich** auf GitHub stellen.
2. Papa installiert sie über einen WhatsApp-Link.
3. Repository wieder auf **privat** stellen. Die App läuft auf seinem Handy einfach weiter.

---

## Schritt 1: App kurz online stellen (GitHub Pages, kostenlos)
1. <https://github.com> öffnen und anmelden.
2. Oben rechts auf **+ → New repository** klicken.
3. **Repository name:** `huehnerbuch` · Sichtbarkeit **Public** · sonst nichts ankreuzen →
   **Create repository**.
4. Auf der leeren Seite auf den Link **„uploading an existing file“** klicken.
5. Den Ordner `huehnerbuch` öffnen, **alle 9 Dateien** markieren (Strg+A) und ins
   Browserfenster ziehen: `index.html`, `sw.js`, `manifest.webmanifest`, `icon-192.png`,
   `icon-512.png`, `icon-maskable-512.png`, `sc-hellbraun.png`, `sc-gruen.png`, `sc-creme.png`.
   **Die Dateien hochladen, nicht den Ordner und nicht die ZIP-Datei.**
6. Unten auf **Commit changes** klicken. Die 9 Dateien stehen jetzt direkt in der Liste.
7. Oben auf **Settings**, links auf **Pages** klicken. Unter *Build and deployment* bei
   **Branch** `main` und `/ (root)` wählen und **Save** klicken.
8. 1–2 Minuten warten und die Seite neu laden. Oben steht dann
   **„Your site is live at …“**, z. B. `https://DEINNAME.github.io/huehnerbuch/`.
   Das ist der Link für Papa.
9. Den Link zuerst auf dem **eigenen Handy** in Chrome öffnen und kurz testen.

> Öffentlich ist in dieser Zeit nur der leere App-Code. Papas Eier-Daten landen nie im Internet.

---

## Schritt 2: Auf Papas Android-Handy installieren
1. Die Adresse aus Schritt 1 in **Chrome** öffnen (WLAN oder mobile Daten an).
   Am einfachsten schickt man den Link **per WhatsApp**. Öffnet sich die Seite dort in
   WhatsApps eigenem Fenster, über **⋮ → In Chrome öffnen** zu Chrome wechseln.
   Nur in Chrome gibt es „App installieren“.
2. Es erscheint die Begrüßung. **Noch nichts eintragen**, zuerst installieren:
   Menü **⋮** (oben rechts) → **App installieren** bzw. **Zum Startbildschirm hinzufügen**.
3. Die App über das neue **Hühnerbuch-Symbol** (Ei im Nest) auf dem Startbildschirm öffnen,
   die Anzahl der Hennen einstellen und auf **„Los geht's“** tippen.
4. Zum Testen den **Flugmodus** einschalten und die App öffnen. Sie läuft trotzdem.

Ab jetzt immer über das Symbol öffnen, nicht über den Link in Chrome. Beides teilt sich
zwar dieselben Daten, aber das Symbol fühlt sich wie eine richtige App an.

---

## Schritt 3: Wieder privat stellen

**Vorher unbedingt prüfen**, sonst fehlt der App später etwas:
- [ ] Papa hat die App **mindestens einmal über das Symbol** geöffnet (mit Internet).
- [ ] Bei eingeschaltetem **Flugmodus** öffnet sich die App über das Symbol ganz normal.

Erst wenn beides passt:
1. Auf GitHub im Repository `huehnerbuch` auf **Settings** klicken.
2. Ganz nach unten zur **Danger Zone** scrollen → **Change visibility** → **Change to private**
   und bestätigen.
3. Mit einem kostenlosen Konto nimmt GitHub die Seite damit vom Netz. Der Link funktioniert
   dann nicht mehr, **die installierte App auf Papas Handy läuft aber weiter**, mit allen Daten.

**Nicht ändern:** den Namen des Repositorys (`huehnerbuch`) und deinen GitHub-Benutzernamen.
Sonst ändert sich die Adresse, und eine neu geladene App findet die alten Daten nicht.

---

## Später: Update oder Neuinstallation
Solange das Repository privat ist, ist die App **nicht** aus dem Internet erreichbar.
Kurz wieder öffentlich machen muss man sie nur in diesen Fällen:

**Du hast etwas an der App geändert (Update):**
1. Geänderte Dateien auf GitHub hochladen (**Add file → Upload files**, gleiche Namen überschreiben).
2. **Settings → Danger Zone → Change visibility → Public**, dann **Settings → Pages** prüfen,
   ob dort wieder `main` / `/ (root)` eingestellt ist, sonst neu einschalten und **Save**.
3. Papa öffnet die App **zweimal** mit Internet. Beim zweiten Mal ist das Update da,
   seine Daten bleiben erhalten.
4. Wieder auf **Private** stellen.

**Neues Handy, App gelöscht oder Chrome-Daten gelöscht:**
1. Vorher (wenn möglich) unter **Stall → Backup teilen** ein Backup verschicken.
2. Repository kurz **öffentlich** machen (siehe oben), App wie in Schritt 2 installieren.
3. In der App **Stall → Backup wiederherstellen** und die Backup-Datei auswählen.
4. Wieder auf **Private** stellen.

---

## Was die App kann
- **Eintragen:** Eier pro Tag nach Farbe (Cremefarben, Hellbraun, Braun, Dunkelbraun, Grün) mit +/−.
  Mit ‹ › lassen sich auch vergessene Tage nachtragen. Dazu gibt es eine Notiz pro Tag
  (Mauser, Glucke, Windei …). Alles wird sofort gespeichert.
- **Kalender:** Monatsübersicht. Je dunkler ein Tag, desto mehr Hennen haben gelegt.
  Ein Punkt bedeutet, dass es zu dem Tag eine Notiz gibt. Tippt man auf einen Tag, öffnet er sich.
- **Statistik:** Eier pro Jahr und Monat, Ø pro Tag, Legeleistung in %, bester Tag,
  Verteilung der Eierfarben und Eier pro Henne und Jahr.
- **Stall:** Brutkalender, Name, Anzahl Hennen (gilt ab dem Tag der Änderung),
  Datensicherung, Export als Tabelle für Excel.
- **Brutkalender:** Unter *Stall → Neue Brut eintragen* gibt man Glucke, Anzahl Eier und
  Brutbeginn an. Die App zählt die 21 Tage mit und zeigt die Termine zum Schieren
  (Tag 7 und 18) sowie den Schlupf. Solange eine Brut läuft, steht oben beim Eintragen
  ein Hinweis, an wichtigen Tagen gelb. Am Ende trägt man ein, wie viele Küken
  geschlüpft sind. Abgeschlossene Bruten bleiben als Liste erhalten.
- **Schnelleintrag:** **Lange auf das App-Symbol drücken** → *+1 Hellbraun*, *+1 Grün*
  oder *+1 Creme*. Das Ei wird sofort für heute eingetragen. Wer sich vertippt, nimmt es in der App
  mit − wieder weg. Tipp: Den Eintrag kann man aus dem Menü auch direkt als eigenes
  Symbol auf den Startbildschirm ziehen.

## Wichtig: Datensicherung
Die Daten liegen nur im Speicher von Chrome auf dem Handy. Sie gehen verloren, wenn
- in Chrome die **Website-Daten gelöscht** werden,
- das Handy zurückgesetzt oder gewechselt wird.

Deshalb ab und zu unter **Stall → Backup teilen** ein Backup per WhatsApp oder Mail an sich
selbst schicken. Die App erinnert daran, wenn das letzte Backup länger als 30 Tage her ist.
Wiederherstellen geht über **Stall → Backup wiederherstellen**, auch auf einem neuen Handy.

Wichtig ist das vor allem, weil die Seite meistens privat (offline) ist: Ohne Backup lässt sich
nach einem Handywechsel nichts zurückholen.

## Kleine Anpassungen
Den Begrüßungstext ändert man ganz oben im `<script>`-Teil von `index.html`
(`GREETING_TITLE` / `GREETING_TEXT`).
