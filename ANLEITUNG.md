# Hühnerbuch: Anleitung

Die App läuft auf dem Handy auch offline. Mit einem **Konto** teilen sich mehrere Handys
(z. B. Papa und Oma) ein Hühnerbuch: Was einer einträgt, sieht der andere. Jeder hat sein eigenes Konto
und meldet sich **nur einmal** an. Die Daten liegen gesichert bei Google Firebase (Rechenzentrum Frankfurt).
Es braucht keinen PC und keine Verbindung zu Claude.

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

> Öffentlich ist nur der App-Code und diese Anleitung. Die Eier-Daten sind davon getrennt und nur für
> angemeldete Mitglieder des Hühnerbuchs sichtbar.

---

## Einmalig: Konten einrichten (Papa + Oma)
**Vorher:** Bei Papa unter **Stall → Backup teilen** ein Backup an dich schicken (Sicherheit).

**Papa:**
1. App **zweimal mit Internet** öffnen. Beim zweiten Mal erscheint *„Neu: Hühnerbuch auf mehreren Handys“*.
2. **Konto erstellen**: seine E-Mail-Adresse und ein neues Passwort (zweimal). Aufschreiben!
3. Seine bisherigen Einträge werden automatisch übernommen. Kurz prüfen, ob alles da ist.
4. **Stall → Gemeinsam nutzen → Jemanden einladen** → per WhatsApp an Oma schicken.

**Oma:**
1. In WhatsApp auf den Link tippen. Öffnet er sich in WhatsApp selbst: **⋮ → In Chrome öffnen**.
2. *„Du bist eingeladen!“* → **Konto erstellen** mit **ihrer** E-Mail-Adresse und einem eigenen Passwort.
3. Danach sieht sie alle Eier. Jetzt noch **⋮ → App installieren** (Symbol auf den Startbildschirm).
4. Test: Oma trägt ein Ei ein → bei Papa taucht es nach ein paar Sekunden auf.

Der Link gilt **7 Tage** und nur **für eine Person**. Für weitere Personen einfach einen neuen Link erstellen.
Wer das Hühnerbuch angelegt hat (Papa), kann unter **Stall → Gemeinsam nutzen** jemanden wieder **entfernen**.

**Passwort vergessen?** Im Anmeldefenster auf *„Ich habe schon ein Konto“* → *„Passwort vergessen?“*.
Google schickt dann eine E-Mail zum Zurücksetzen.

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
1. Repository auf **öffentlich** stellen (falls es privat ist).
2. Die Adresse in **Chrome** öffnen (z. B. per WhatsApp schicken; öffnet sich die Seite in
   WhatsApps eigenem Fenster, über **⋮ → In Chrome öffnen** wechseln. Nur Chrome kann „App installieren“).
3. Menü **⋮** (oben rechts) → **App installieren** bzw. **Zum Startbildschirm hinzufügen**.
4. Die App über das **Hühnerbuch-Symbol** öffnen → **Ich habe schon ein Konto** → mit E-Mail und Passwort
   anmelden. Alle Daten sind sofort wieder da. (Ohne Konto: **Stall → Backup wiederherstellen**.)
5. Zum Testen den **Flugmodus** einschalten und die App öffnen. Sie läuft trotzdem.
6. Erst dann (wenn gewünscht) wieder auf **privat** stellen.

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
  **Gemeinsam nutzen** (wer dabei ist, einladen, entfernen, Abmelden), Datensicherung, Export als Tabelle für Excel.
- **Brutkalender:** Unter *Stall → Neue Brut eintragen* gibt man Glucke, Anzahl Eier und
  Brutbeginn an. Die App zählt die 21 Tage mit und zeigt die Termine zum Schieren
  (Tag 7 und 18) sowie den Schlupf. Solange eine Brut läuft, steht oben beim Eintragen
  ein Hinweis, an wichtigen Tagen gelb. Am Ende trägt man ein, wie viele Küken
  geschlüpft sind. Abgeschlossene Bruten bleiben als Liste erhalten.
- **Schnelleintrag:** **Lange auf das App-Symbol drücken** → *+1 Hellbraun*, *+1 Grün*
  oder *+1 Creme*. Das Ei wird sofort für heute eingetragen. Wer sich vertippt, nimmt es in der App
  mit − wieder weg. Tipp: Den Eintrag kann man aus dem Menü auch direkt als eigenes
  Symbol auf den Startbildschirm ziehen.

## Datensicherung
**Mit Konto** sind die Daten im Konto gesichert: Neues Handy oder gelöschte Chrome-Daten sind kein Problem,
einfach neu anmelden. Ein Backup als Datei (**Stall → Backup teilen**) schadet trotzdem nicht.

**Ohne Konto** liegen die Daten nur im Speicher von Chrome auf dem Handy und gehen verloren, wenn
Website-Daten gelöscht werden oder das Handy gewechselt wird. Dann ab und zu ein Backup verschicken;
die App erinnert daran nach 30 Tagen. Wiederherstellen über **Stall → Backup wiederherstellen**.

⚠️ **„Alle Daten löschen“** und **„Backup wiederherstellen“** wirken mit Konto auf **allen** Handys im Hühnerbuch.

## Kleine Anpassungen
Den Begrüßungstext ändert man ganz oben im `<script>`-Teil von `index.html`
(`GREETING_TITLE` / `GREETING_TEXT`).
