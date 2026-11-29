# Hühnerbuch: Anleitung

Die App läuft auf Papas Handy komplett offline, und **alle Daten bleiben nur auf seinem Handy**.
Es braucht keinen PC, keinen Server und keine Verbindung zu Claude.

Alles liegt in **einem** GitHub-Repository: `theowimber1-hub/Buch-f-r-H-hner`.
Die Adresse der App ist <https://theowimber1-hub.github.io/Buch-f-r-H-hner/>.
Was in diesem Repository auf `main` liegt, ist die App, die Papa bekommt.

**Nicht ändern:** den Namen des Repositorys (`Buch-f-r-H-hner`) und den GitHub-Benutzernamen.
Sonst ändert sich die Adresse, und Papas App bekommt keine Updates mehr.

---

## Öffentlich oder privat?
- **Öffentlich:** Die Adresse funktioniert, Updates kommen bei Papa an.
- **Privat:** Mit einem kostenlosen GitHub-Konto ist die Adresse dann offline.
  **Die installierte App auf Papas Handy läuft trotzdem weiter**, mit allen Daten.

Umschalten: Auf GitHub im Repository **Settings** → ganz unten **Danger Zone** →
**Change visibility**. Nach dem Zurückstellen auf öffentlich unter **Settings → Pages** prüfen,
ob `main` / `/ (root)` eingestellt ist, sonst neu einschalten und **Save** klicken.

> Öffentlich ist nur der App-Code und diese Anleitung. Papas Eier-Daten landen nie im Internet.

---

## Update: Du hast etwas an der App geändert
1. Am PC oder Mac im Projektordner ändern und testen (siehe CLAUDE.md).
2. Committen und `git push`. (Oder einfach Claude bitten: „committe und pushe das“.)
3. Falls das Repository privat ist: kurz auf **öffentlich** stellen (siehe oben).
4. 1–2 Minuten warten. Papa öffnet die App **zweimal** mit Internet. Beim zweiten Mal ist das
   Update da, seine Daten bleiben erhalten.
5. Wenn gewünscht wieder auf **privat** stellen.

---

## Neues Handy, App gelöscht oder Chrome-Daten gelöscht
1. Vorher (wenn möglich) unter **Stall → Backup teilen** ein Backup verschicken.
2. Repository auf **öffentlich** stellen (falls es privat ist).
3. Die Adresse in **Chrome** öffnen (z. B. per WhatsApp schicken; öffnet sich die Seite in
   WhatsApps eigenem Fenster, über **⋮ → In Chrome öffnen** wechseln. Nur Chrome kann „App installieren“).
4. Menü **⋮** (oben rechts) → **App installieren** bzw. **Zum Startbildschirm hinzufügen**.
5. Die App über das **Hühnerbuch-Symbol** öffnen, dann **Stall → Backup wiederherstellen** und die
   Backup-Datei auswählen.
6. Zum Testen den **Flugmodus** einschalten und die App öffnen. Sie läuft trotzdem.
7. Erst dann (wenn gewünscht) wieder auf **privat** stellen.

Immer über das Symbol öffnen, nicht über den Link in Chrome. Beides teilt sich dieselben Daten,
aber das Symbol fühlt sich wie eine richtige App an.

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

## Kleine Anpassungen
Den Begrüßungstext ändert man ganz oben im `<script>`-Teil von `index.html`
(`GREETING_TITLE` / `GREETING_TEXT`).
