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
**Vorher:** Bei Papa unter **⚙️ (oben rechts) → Backup teilen** ein Backup an dich schicken (Sicherheit).

**Papa:**
1. App **zweimal mit Internet** öffnen. Beim zweiten Mal erscheint *„Neu: Hühnerbuch auf mehreren Handys“*.
2. **Konto erstellen**: seine E-Mail-Adresse und ein neues Passwort (zweimal). Aufschreiben!
3. Seine bisherigen Einträge werden automatisch übernommen. Kurz prüfen, ob alles da ist.
4. **⚙️ (oben rechts) → Gemeinsam nutzen → Jemanden einladen** → per WhatsApp an Oma schicken.

**Oma:**
1. In WhatsApp auf den Link tippen. Öffnet er sich in WhatsApp selbst: **⋮ → In Chrome öffnen**.
2. *„Du bist eingeladen!“* → **Konto erstellen** mit **ihrer** E-Mail-Adresse und einem eigenen Passwort.
3. Danach sieht sie alle Eier. Jetzt noch **⋮ → App installieren** (Symbol auf den Startbildschirm).
4. Test: Oma trägt ein Ei ein → bei Papa taucht es nach ein paar Sekunden auf.

Der Link gilt **7 Tage** und nur **für eine Person**. Für weitere Personen einfach einen neuen Link erstellen.
Wer das Hühnerbuch angelegt hat (Papa), kann unter **⚙️ → Gemeinsam nutzen** jemanden wieder **entfernen**.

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
   anmelden. Alle Daten sind sofort wieder da. (Ohne Konto: **⚙️ → Backup wiederherstellen**.)
5. Zum Testen den **Flugmodus** einschalten und die App öffnen. Sie läuft trotzdem.
6. Erst dann (wenn gewünscht) wieder auf **privat** stellen.

Immer über das Symbol öffnen, nicht über den Link in Chrome. Beides teilt sich dieselben Daten,
aber das Symbol fühlt sich wie eine richtige App an. Im Browser zeigt die App oben einen Knopf
**„Installieren“**, solange sie noch nicht installiert ist.

### App ist nach einem Neustart oder nach dem Schließen des Tabs „weg“
Dann war sie meist nicht richtig installiert, sondern nur in einem Chrome-Tab offen.
Die Hilfe steht auch in der App unter **⚙️ → App auf dem Handy**.
1. Link in **Chrome** öffnen – nicht im WhatsApp-Browser (dann **⋮ → In Chrome öffnen**), nicht im Inkognito-Tab.
2. **⋮ → App installieren** (oder „Zum Startbildschirm hinzufügen“ → **Installieren**) und warten,
   bis Chrome meldet, dass die App installiert ist.
3. **Xiaomi/Redmi/Poco, Huawei/Honor, Oppo/Realme, Vivo:** Einstellungen → Apps → Chrome → Berechtigungen →
   **„Verknüpfungen auf dem Startbildschirm“** erlauben, dann nochmal installieren.
4. Auch in der **App-Übersicht** (vom Startbildschirm nach oben wischen) nach „Hühnerbuch“ suchen.
5. **Samsung:** Links aus WhatsApp öffnen sich dort oft im **Samsung-Browser (Samsung Internet)** statt in Chrome.
   Dort installiert man über **☰ → „Seite hinzufügen zu“ → „Startbildschirm“**. Samsung Internet und Chrome speichern
   getrennt – immer dasselbe Symbol benutzen (mit Konto egal: einfach anmelden). Steht das Symbol nur in der
   App-Übersicht: lange auf den Startbildschirm drücken → Einstellungen → „Neue Apps zum Startbildschirm hinzufügen“.
6. **iPhone:** in Safari **Teilen → „Zum Home-Bildschirm“**.

Die App zeigt im Browser oben automatisch den passenden Hinweis für den jeweiligen Browser.

---

## Was die App kann
- **Eintragen:** Eier pro Tag nach Farbe mit +/−. Der Korb oben füllt sich mit Eiern in den
  eingetragenen Farben (bei mehr als 10 Eiern anteilig). Mit ‹ › lassen sich auch vergessene Tage
  nachtragen. Dazu gibt es eine Notiz pro Tag (Mauser, Glucke, Windei …). Alles wird sofort gespeichert.
- **Eierfarben bearbeiten:** Beim Eintragen auf **✎ Farben**. Farben umbenennen, Farbton wählen
  (Vorschläge oder eigene Farbe), Reihenfolge ändern (↑), neue Farben hinzufügen oder entfernen.
  Zu jeder Farbe gibt es ein Notizfeld (z. B. welche Rasse sie legt) – die Notiz steht beim Eintragen
  klein unter dem Namen. Entfernte Farben mit bisherigen Eiern bleiben in Kalender und Statistik.
- **Kalender:** Monatsübersicht. Je voller ein Kästchen (grün), desto mehr Hennen haben gelegt –
  ganz voll heißt: jede Henne ein Ei. Ein Punkt bedeutet, dass es zu dem Tag eine Notiz gibt.
  Tippt man auf einen Tag, öffnet er sich.
- **Statistik:** Eier pro Jahr und Monat, Ø pro Tag, Legeleistung in %, bester Tag,
  Anteil der Eierfarben in % (darunter klein die Anzahl Eier) und Eier pro Henne und Jahr.
- **Stall:** Oben stehen Reiter für jeden Stall (*Stall 1 · Stall 2 · … · + Stall*). Alles darunter gilt
  nur für den gewählten Stall: die **Hennen** (mit Namen und/oder Nummer eintragen, ändern, in einen anderen
  Stall verschieben, entfernen; nummerierte Hennen auch auf einmal, z. B. Nr. 1 bis 10). Den **Namen des
  Stalls** ändert man über den Stift *✏️ Name* neben der Überschrift; dort steht auch *Stall löschen*. Gehört eine Henne zu einem Zuchtstamm, steht sein Name klein neben ihr (eingeteilt wird unter
  *Brut → Stämme*). Die Eier werden weiterhin für das ganze Hühnerbuch gezählt, nicht pro Stall.
  Ganz unten steht **Hennen für die Legeleistung** – die Anzahl **dieses Stalls**. Die Legeleistung rechnet mit
  allen Ställen zusammen (steht darunter). Mit − / + ändert man die Anzahl ab heute. Mit **„Auch rückwirkend
  ändern“** sieht man, wie viele Hennen in welchem Zeitraum gezählt haben, kann jeden Zeitraum mit − / +
  korrigieren oder eine Anzahl **von … bis …** eintragen („bis“ leer = bis heute) – z. B. wenn man sich
  verzählt hat oder eine Henne vom 1. bis 20. Mai gebrütet und nicht gelegt hat. Statistik, Kalender und
  Legeleistung rechnen sofort neu. Sind im Stall mehr oder weniger Hennen eingetragen als gezählt werden,
  zeigt ein Hinweis das an und bietet an, die Zahl zu übernehmen.
- **⚙️ Einstellungen** (Zahnrad oben rechts): Name des Hühnerbuchs, **Hennen insgesamt** (Summe aller Ställe,
  geändert wird im Stall), **Hell/Dunkel**-Darstellung (gilt pro Handy),
  unter *Was brauchst du?* die Bereiche **Brut** und **Kasse** ein- und ausschalten (gilt pro Handy, Daten bleiben erhalten),
  **Gemeinsam nutzen** (wer dabei ist, einladen, entfernen, Abmelden), Datensicherung,
  Export als Tabelle für Excel, Hilfe zum Installieren.
- **Brut** (eigener Bereich unten in der Leiste, vor *Stall*): Oben steht wie beim Stall für **jede laufende
  Brut ein eigener Reiter** (*Berta · Tag 10 · Brutkasten · Tag 0 · … · + Brut*); ist der Tag gelb, steht heute
  etwas an. Darunter eine Zeile mit *Sammeln · Frühere · Auswertung · Stämme*.
  - **Sammeln:** Jedes Brutei bekommt eine **laufende Nummer**. Beim Stamm auf *+ Eier eintragen* tippen: Die App
    schlägt die nächste freie Nummer vor, dazu Gewicht und Legetag. Nach *Hinzufügen* kommt gleich das nächste Ei.
    Jeder Stamm hat einen **Buchstaben mit Farbe** und **zählt seine Eier selbst**: A1, A2, A3 … für den ersten, B1, B2 …
    für den zweiten Stamm. Genau so kommt es aufs Ei (ein kleines Ei im Formular zeigt es). Das bleibt auch bei über 100
    Eiern je Brut eindeutig. Buchstabe und Farbe ändert man unter *Stämme → ändern*. Hat ein Stamm noch Nummern ab 101,
    201 oder 301, macht *Kürzen auf A1* daraus A1, A2 …; bereits beschriftete Eier dann bitte neu beschriften. Liegt kein Ei des Stamms mehr in der Sammlung oder einer laufenden Brut, geht es bei 1 los. Doppelte Nummern (z. B. zwei Handys ohne
    Internet) meldet die App. Je Stamm **bis zu 21 Tage** ab dem ältesten Ei; sehr große Eier
    (über 65 g) sind hier und beim Schieren gelb hinterlegt.
    Ein Tipp auf ein Ei ändert oder entfernt es. Eier von vor diesem Update bekommen ihre Nummern über
    *Jetzt nummerieren*. Die Bruteier zählen **nicht** zusätzlich in der Statistik.
  - **Eine Brut:** *Eier einlegen und Brut starten* (oder *+ Brut*) → Glucke oder Brutkasten, Brutbeginn und
    **Tierart** (bestimmt die Brutdauer, bei *andere* selbst eingeben). Alle gesammelten Eier sind ausgewählt;
    was noch nicht hinein soll, antippen – es bleibt in der Sammlung. Ohne Sammlung kann man je Stamm auch nur
    Anzahl und Gewicht eintragen (dann ohne Auswertung nach Eigröße; über *Eier einzeln nummerieren* nachholbar).
    Während der Brut gibt es drei Schritte: **1. Schieren**, **2. Schieren**, **Schlupf** (Huhn: Tag 7, 18, 21).
    Angetippt werden immer nur die Nummern, die **raus** sind (unbefruchtet, abgestorben, nicht geschlüpft).
    *Fertig* trägt alle übrigen als gut ein. Antippen korrigiert einzelne Eier auch später. Darunter stehen die
    Quoten je Stamm. *Eierliste anzeigen* zeigt, nach Stämmen sortiert, jedes Ei (z. B. A12) mit Legetag, Gewicht und Ergebnis; ein Tipp
    darauf ändert die Angaben.
    Solange eine Brut läuft, steht oben beim Eintragen ein Hinweis (an wichtigen Tagen gelb), ein Tipp darauf
    öffnet genau diese Brut. Mit *Brut beenden* wandert sie zu *Frühere*, mit *Brut wieder öffnen* läuft sie weiter.
  - **Frühere:** alle abgeschlossenen Bruten. Antippen öffnet die Brut mit ihren Quoten, auch je Stamm.
  - **Auswertung:** Quoten über alle abgeschlossenen Bruten: **befruchtet** (von den eingelegten Eiern),
    **am Leben** nach dem 2. Schieren (von den befruchteten), **Schlupf** von den befruchteten und von allen
    Eiern. **Eigröße und Lagerdauer** zeigt für nummerierte Eier den Schlupf nach Gewicht (unter 55 g, 55 bis 60 g,
    über 60 bis 65 g, über 65 g; änderbar über *Größenklassen ändern*, gilt je Handy) und nach Alter der Eier beim
    Einlegen, für alle oder einen einzelnen Stamm. Darunter der Vergleich nach Zuchtstamm (mit Durchschnittsgewicht), nach Glucke/Brutkasten, nach
    Tierart und nach Jahr (sobald es mehrere gibt) und jede Brut einzeln.
  - **Stämme:** Drei Zuchtstämme sind vorbereitet (*Stamm A* bis *Stamm C*). Über *ändern* bekommen sie Name,
    **Hahn**, Hennen (aus den Ställen antippen) und Notiz; weitere lassen sich anlegen. Gibt es schon ein oder
    zwei eigene Stämme, füllt *Auf 3 Stämme auffüllen* den Rest auf. Bei jedem Stamm stehen seine Quoten.
  - **Nachzucht (Ringe):** Sobald bei einer Brut geschlüpfte Küken eingetragen sind, steht dort *Küken beringen*. Je Stamm
    trägt man die Ringnummern ein; der nächste Ring wird vorgeschlagen (27 AB 101 → 27 AB 102). Geschlecht, Ei und Notiz
    sind freiwillig – oft weiß man nur den Stamm, nicht das Ei. Ein Tipp auf ein Tier ändert es (auch *abgegeben* oder
    *gestorben*); eine Henne lässt sich mit *Als Henne eintragen* in den Stall übernehmen, dort steht dann ihre Herkunft.
    Alle Tiere mit Suche und Excel-Tabelle stehen unter *Brut → Stämme → Nachzucht* und bleiben auch, wenn die Brut gelöscht wird.
- **Kasse** (Einnahmen und Ausgaben, zunächst ausgeschaltet): Einschalten unter **⚙️ → Was brauchst du? → Kasse → Ein**, gilt nur für dieses
  Handy. Die Einträge selbst sehen alle im Hühnerbuch, die die Kasse eingeschaltet haben.
  - **Eintragen:** Unten auf der Seite *Eintragen* steht die Karte *Kasse* mit **+ Einnahme** (Eier, Bruteier, Tiere,
    Sonstiges) und **+ Ausgabe** (Futter, Tiere, Bruteier, Zusätze & Verbrauch, Anschaffung). Ein Eintrag gilt für den oben
    gewählten Tag. Zu jedem Eintrag gibt es einen Kommentar.
  - **Normalpreis:** Beim Eierverkauf über *Normalpreis hinterlegen* den Preis für 10 Eier (und wenn gewünscht für 6)
    merken. Die App rechnet ihn für 6, 10, 20 … Eier aus, jeder Betrag lässt sich überschreiben (z. B. Freundespreis).
  - **Futter:** Säcke, kg je Sack und Gesamtpreis; die App zeigt die Gesamtmenge und den Preis je kg. Loses Futter:
    *Säcke* leer lassen und die Kilo eintragen.
  - **Jahresbilanz:** *Statistik → Kasse* (oder *Jahresbilanz ›* in der Kasse): was übrig bleibt oder draufgezahlt wurde, auch
    ohne Anschaffungen, dazu verkaufte Eier, Säcke und Kilo Futter usw. Ein Tipp auf einen Eintrag ändert oder löscht ihn.
    Die Kasse eines Jahres lässt sich als Tabelle für Excel speichern.
- **Schnelleintrag:** **Lange auf das App-Symbol drücken** → *+1 Hellbraun*, *+1 Grün*
  oder *+1 Creme*. Das Ei wird sofort für heute eingetragen. Wer sich vertippt, nimmt es in der App
  mit − wieder weg. Tipp: Den Eintrag kann man aus dem Menü auch direkt als eigenes
  Symbol auf den Startbildschirm ziehen.

## Datensicherung
**Mit Konto** sind die Daten im Konto gesichert: Neues Handy oder gelöschte Chrome-Daten sind kein Problem,
einfach neu anmelden. Ein Backup als Datei (**⚙️ → Backup teilen**) schadet trotzdem nicht.

**Ohne Konto** liegen die Daten nur im Speicher von Chrome auf dem Handy und gehen verloren, wenn
Website-Daten gelöscht werden oder das Handy gewechselt wird. Dann ab und zu ein Backup verschicken;
die App erinnert daran nach 30 Tagen. Wiederherstellen über **⚙️ → Backup wiederherstellen**.

⚠️ **„Alle Daten löschen“** und **„Backup wiederherstellen“** wirken mit Konto auf **allen** Handys im Hühnerbuch.

## Kleine Anpassungen
Den Begrüßungstext ändert man ganz oben im `<script>`-Teil von `index.html`
(`GREETING_TITLE` / `GREETING_TEXT`).
