# 📱 Kostentracker – Mobile Web-App (PWA) für Google Sheets

Eine minimalistische, blitzschnelle Progressive Web App (PWA) zur Erfassung von Haushaltsausgaben direkt in Google Sheets (Reiter: **„Familie Variable Kosten“**).

---

## 🆕 Version 3.39 (App) / 3.33 (Backend) – Dezember 2026
- **Sparrate im Topf erst ab Eintrag:** Solange die Sparrate im Finanzplan (Blatt „Monate“) fehlt, steht im Topf-Block 0, damit der Topf-Stand zum Tagesgeld passt. Der Hinweis aus 3.38 entfällt.
- Die App rechnet auch mit älterem Backend richtig, neu bereitstellen ist nicht eilig.

## Version 3.38 (App) – Dezember 2026
- **Netto im Topf** zählt die geparkten beruflichen Reisekosten nicht mehr mit, wie im Dashboard Finanzplan. Im Topf-Stand bleiben sie als eigene Zeile sichtbar.
- Hinweis am Topf-Stand, solange die Sparrate schon eingerechnet, aber noch nicht abgebucht ist. Kein Backend-Update nötig.

## Version 3.37 (App) / 3.32 (Backend) – Dezember 2026
- **Reisen zählen nicht mehr in die Monatsbilanz**, weil sie aus dem Topf bezahlt werden. Sie stehen als Info unter der Bilanz und beim Girokonto unter „Aus dem Topf bezahlt“. „Veränderung Girokonto“ bleibt gleich.
- Die App rechnet auch mit Backend v3.31 richtig, neu bereitstellen ist nicht eilig.

## Version 3.36 (App) / 3.31 (Backend) – Dezember 2026
- **Haken „💳 Kreditkarte“** bei allen Typen, gespeichert in **Spalte L „Kreditkarte“** und **Spalte M „Abgebucht am“**. Der Kauf steht sofort mit Kaufdatum im Verlauf, zählt im Finanzplan aber erst im Budgetmonat der Abbuchung. Monatssummen in der App und Reisen bleiben beim Kaufdatum.
- **Verlauf → „Offene Kreditkartenkäufe“:** Käufe der Abrechnung auswählen, Abbuchungsdatum eintragen, speichern.
- **Backend (`Code.gs`) neu bereitstellen**, erst dann erscheint der Haken.

## Version 3.35 (App) – Dezember 2026
- Einheitliche Reihenfolge beim Erfassen: Betrag, Wofür mit Schnellwahl, Datum, darunter die Haken „⭐ Persönliche Anschaffung“ und „💶 Bar bezahlt“. Kein Backend-Update nötig.

## Version 3.34 (App) – Dezember 2026
- Girokonto: Erstattung der Firma und Kreditkartenabbuchung stehen in zwei eigenen Zeilen. Kein Backend-Update nötig (ab v3.30).

## Version 3.33 (App) / 3.30 (Backend) – Dezember 2026
- **Rücklage berufliche Reisekosten:** Die Finanzplan-Karte zeigt geparkte Firmenerstattungen getrennt: Einzahlung, Entnahme und Stand im Topf. Beim Girokonto stehen sie als durchlaufender Posten und verfälschen die Veränderung nicht mehr.
- Gebucht wird weiter im Finanzplan („Einzahlungen Topf“, „Entnahmen Topf“). **Backend (`Code.gs`) neu bereitstellen**, erst dann erscheinen die Zeilen.

## Version 3.32 (App) / 3.29 (Backend) – Dezember 2026
- **Haken „💶 Bar bezahlt“** bei allen Typen, gespeichert in **Spalte K „Bar“** (Checkbox), auch im Bearbeiten-Dialog änderbar. Rein informativ: Bar bezahlte Einträge zählen nicht in Monatssummen und Finanzplan, weil schon die Bargeld-Abhebung zählt. Die Übersicht zeigt sie als Info-Zeile. Reise-Summen enthalten sie weiter (Ausgleich mit Sonja).
- **Backend (`Code.gs`) neu bereitstellen**, erst dann erscheint der Haken.

## Version 3.14 (App) / 3.14 (Backend) – November 2026
- **Übersicht → Durchschnittsmonat** zeigt jetzt dieselben Zahlen und Namen wie das Dashboard Sascha: **Alltagspuffer** (Ø 3 / 6 Monate), **Anschaffungen** (⭐ persönlich und ½ gemeinsam, Ø 6 / 12 Monate) und **Restpuffer nach Anschaffungen** (Alltagspuffer Ø 3 Mon. − Anschaffungen Ø 12 Mon.). Der Block „Spielraum für Sonderausgaben“ entfällt.
- „Sonderausgabe“ heißt überall **„Anschaffung“**; der Haken heißt **„⭐ Persönliche Anschaffung“** (Spalte I im Sheet bleibt).
- **Backend (`Code.gs`) neu bereitstellen**, sonst zeigt die Karte nur Alltagspuffer ohne Anschaffungen. Das Script liest die neuen Beschriftungen aus „Sascha Monats-Fixkostenübersicht“.

## Version 3.13 (App) / 3.12 (Backend) – November 2026
- Finanzplan-Karte: neuer Block **„Spielraum für Sonderausgaben“** – Freiraum aus dem Gehalt ＋ Topf-Rest = Spielraum, minus Ø tatsächlich ausgegebene Sonderausgaben und ½ gemeinsame Sonderzahlungen = Puffer, jeweils Ø 3 und 6 abgeschlossene Monate.
- Backend liest dafür den gleichnamigen Block aus „Sascha Monats-Fixkostenübersicht“.

## ✨ Features
- **Mobile-First & Schnell:** Öffnet sich in unter 0,3 Sekunden, fühlt sich wie eine native App an.
- **Gerätepersonalisierung:** Merkt sich pro Smartphone den Standard-Erfasser (**Sascha** oder **Sonja**) via `localStorage`.
- **Großes Betragsfeld:** Automatische Öffnung des Ziffernblocks (`inputmode="decimal"`), Komma- und Punkt-Unterstützung.
- **Schnellwahl-Buttons (Chips):** Häufige Ausgaben (*Edeka, Rewe, Bäckerei, Tanken, DM Kinder, Apotheke, Essen, Kiosk, Café*) mit einem Fingertipp auswählen.
- **Datum vorausgefüllt:** Immer das aktuelle Tagesdatum (`DD.MM.YYYY`) mit „Heute“- und „Gestern“-Schnellwahl.
- **Dezentes Kommentarfeld:** Standardmäßig eingeklappt, bei Bedarf mit einem Klick geöffnet.
- **Offline-Fähig:** Einträge ohne Mobilfunknetz (z. B. im Supermarkt-Keller) werden lokal gepuffert und automatisch synchronisiert, sobald wieder Verbindung besteht.
- **Direkt ins Sheet:** Schreibt automatisch an das Ende der Tabelle und formatiert Betrag als Währung (`#,##0.00 €`) sowie Datum als formatiertes Datum.

---

## 🆕 Version 3.12 (November 2026)
- **Übersicht → Finanzplan** in zwei klar getrennte Blöcke geteilt: **„Ist“** (gewählter Monat: Topf, Entnahmen, deine Ausgaben – ändert sich mit der Monatswahl) und **„Plan“** (Durchschnittsmonat: Freiraum und Verteilung der Sparrate – gilt für jeden Monat gleich). Die Kacheln stehen jetzt im jeweils passenden Block. Kein Backend-Update nötig.

## Version 3.11 (November 2026)
- **App:** Mehr Abstand oben, damit der Titel nicht in die iOS-Statusleiste läuft.
- **Backend (`Code.gs`, neu bereitstellen):** Neue Einträge landen direkt unter dem letzten echten Eintrag. Bisher hängte `appendRow` sie hinter die letzte Zeile mit irgendeinem Inhalt, und leere Kästchen in Spalte I („Sonderausgabe“) zählen als Inhalt. Das Kästchen in Spalte I legt das Script jetzt je Eintrag selbst an; vorab gezogene Kästchen in leeren Zeilen sind nicht mehr nötig.

## Version 3.10 (November 2026)
- **Einheitlicher App-Standard** mit Trainingslog und Ernährungslog (siehe `docs/APP-STANDARD.md`): hell/dunkel folgt der Systemeinstellung des Geräts, gleiche Schriften, Ecken und Farbvariablen. Die Typfarben bleiben (Familie grün, Persönlich violett, Reise blau, Gemeinsam einmalig gelb).
- **Einstellungen** (Zahnrad) gegliedert in Verbindung, Schnellwahl und App; Dialoge öffnen als Blatt von unten.
- Versionsnummer aufgeräumt: `APP_VERSION` in `app.js`, `CACHE_NAME` in `sw.js`, `?v=` am Script-Tag. Kein Backend-Update nötig.

## Version 3.9 (November 2026)
- Typ **„Gemeinsam einmalig“** (bisher „Anschaffung“) für alle gemeinsamen Einmalzahlungen, die 50/50 geteilt werden: Anschaffungen, Nebenkosten-/BK-Abrechnung, Sonstiges. Im Sheet wird weiter „Anschaffung“ gespeichert – keine Datenumstellung nötig.
- Backend findet den Finanzplan-Reiter „Gemeinsame Sonderzahlungen“ (alter Name weiter gültig).

## Version 3.8 (November 2026)
- Begriffe „Persönlich laufend“ und „⭐ Persönlich Sonderausgabe“.

## Version 3.7 (November 2026)
- **Reisen:** Der Ausgleich je Reise kommt aus dem Sheet „Reisen“ (Dashboard Reisen, „Ausgleich offen“) und berücksichtigt damit bereits erstattete Posten. Ohne `REISEN_ID` rechnet die App wie bisher selbst.
- **Privat-Token optional:** `PRIVATE_TOKEN` leer lassen = der Finanzplan nutzt das normale Token. Sobald eine zweite Person die App nutzt, ein eigenes `PRIVATE_TOKEN` setzen und nur auf dem eigenen Handy eintragen.

## Version 3.6 (November 2026)
- **Übersicht aufgeräumt:** Monatsabschluss mit den Obsidian-Werten und die Kopierknöpfe („Für Obsidian/Reisenotiz kopieren“) sind entfernt. Neue Reihenfolge: Finanzplan, Familie, Persönlich, gemeinsame Anschaffungen, Reisen, 6-Monats-Trends.
- **Karte „💶 Finanzplan“ (privat):** Freiraum, Ø Alltag, Topf des Monats (Sparrate, Extra-Einzahlungen, Entnahmen inkl. ungeplant), eigene Ausgaben gegen Ziele, Planrechnung und Saldo gemeinsame Anschaffungen – direkt aus dem Sheet „Finanzplan“.
- Abgesichert über ein optionales **Privat-Token** (⚙️, `PRIVATE_TOKEN` in Code.gs). Der Setup-Link für Sonja enthält ihn nicht; ohne Token liefert das Backend keine Finanzplan-Daten.
- Persönliche Kosten zeigen „davon ⭐ Sonderausgaben“.

### Update von v3.5 auf v3.6
1. `Code.example.gs` einfügen, `SECRET_TOKEN`, `PRIVATE_TOKEN` (frei wählbar) und `FINANZPLAN_ID` eintragen, speichern.
2. Im Editor einmal **`testFinanzplan`** ausführen und den Zugriff auf das Finanzplan-Sheet erlauben.
3. **Bereitstellen ➔ Bereitstellungen verwalten ➔ Stift ➔ „Neue Version“ ➔ Bereitstellen.**
4. App neu öffnen, ⚙️ → Privat-Token eintragen → Speichern.

## Version 3.5 (November 2026)
- **Haken „⭐ Sonderausgabe (einmalig)“** bei Typ „Persönlich“ (z. B. Hanteln, Waage, großes Geschenk). Wird in **Spalte I „Sonder“** (Checkbox) gespeichert, auch im Bearbeiten-Dialog änderbar.
- Der Finanzplan zählt Sonderausgaben nicht zu den Alltagskosten, sondern als eigenen Posten. Im Verlauf erscheinen sie mit „⭐ Sonder“, im Monatsabschluss als eigene Zeile (`sonderausgaben`).
- Abwärtskompatibel: Der Haken erscheint erst mit Backend v3.5. Ältere App-Versionen lassen einen gesetzten Haken beim Bearbeiten unverändert.

### Update von v3.4 auf v3.5
1. `Code.example.gs` in den Apps-Script-Editor kopieren, bei `SECRET_TOKEN` dein Token eintragen, speichern.
2. **Bereitstellen ➔ Bereitstellungen verwalten ➔ Stift ➔ „Neue Version“ ➔ Bereitstellen.**
3. App schließen und neu öffnen – ⚙️ „Verbindung testen“ meldet „Backend v3.5“, bei „Persönlich“ erscheint der Haken.

## Version 3.3 (Oktober 2026)
- **Typ „Anschaffung“** (vierter Umschalter, orange) für gemeinsame Anschaffungen wie Möbel, TV oder Haushaltsgeräte. Einmal mit dem Gesamtbetrag erfassen.
- Zählt **nicht** im monatlichen Familien-Ausgleich und nicht in der Familien-Pivot, wird aber **je 50 %** den Monatskosten von Sascha und Sonja zugerechnet (Übersicht → „Persönliche Kosten“ und „Monatsabschluss“ → `anschaffungen_gemeinsam`).
- Übersicht: neue Karte „Gemeinsame Anschaffungen“ (Monat, je Person, letzte 12 Monate).
- Sheet: Dropdown für Spalte F „Typ“ und neuer Reiter **„Gemeinsame Anschaffungen“** (automatische Liste und Monatssummen per `QUERY`).
- Abwärtskompatibel: Der Umschalter erscheint erst mit Backend v3.3.

## Version 3.2 (Oktober 2026)
- **Feste ID je Eintrag (Spalte H „ID“):** Bearbeiten und Löschen finden den Eintrag über die ID, nicht mehr über die Zeilennummer. Sortieren, Filtern oder Zeilen-Einfügen im Sheet ist damit unkritisch.
- Bestehende Einträge sind fortlaufend nummeriert (1 = ältester Eintrag). Neue Einträge bekommen automatisch die nächste Nummer; von Hand im Sheet ergänzte Zeilen (ohne ID) erhalten beim nächsten Laden der App eine ID, doppelte IDs werden korrigiert.
- **Bitte Spalte H nicht von Hand ändern.** Abwärtskompatibel: Mit Backend v3.1 arbeitet die App weiter über die Zeilennummer.

### Update von v3.1 auf v3.2
1. `Code.example.gs` (bzw. deine lokale `Code.gs` mit Token) in Apps Script einfügen, Token prüfen, speichern.
2. **Bereitstellen ➔ Bereitstellungen verwalten ➔ Stift ➔ „Neue Version“ ➔ Bereitstellen.**
3. App neu öffnen – ⚙️ „Verbindung testen“ meldet „Backend v3.2“.

## Version 3.1 (Oktober 2026)
- **Typ „Reise“** (dritter Umschalter, blau) mit Reiseauswahl im Format `JJJJ-MM Name` (z. B. `2026-10 Teneriffa`), gespeichert in **Spalte G „Reise“**. Reisekosten zählen **nicht** im monatlichen Familien-Ausgleich und nicht in der Pivot (Filter `Typ ∈ {leer, Familie}`).
- **Übersicht → Reisen:** Summe pro Reise, wer was bezahlt hat, Ausgleich 50/50 und Button „Für Reisenotiz kopieren“ (`ist_gesamt`, `anteil_sonja` für die Obsidian-Reisenotiz).
- **Übersicht → Monatsabschluss:** Anschaffungen ≥ 100 € (persönlich, ohne Lebensmittel/Kleidung/Gastro), gemeinsame Anschaffungen (deine Hälfte, separat), Kleidung, Bargeld (Ziel ≤ 150 €) und Lebensmittel des gewählten Monats – als Obsidian-Properties zum Kopieren. Kategorien werden automatisch aus Position/Kommentar erkannt (`CATEGORY_RULES` in `app.js`).
- **Abwärtskompatibel:** Der Reise-Umschalter erscheint erst, wenn das Backend v3.1 meldet (`types` enthält „Reise“). Mit Backend v3.0 läuft alles wie bisher.
- Backend liefert jetzt alle Einträge der letzten 3 Monate (mind. 150) für den Monatsabschluss.

### Update von v3.0 auf v3.1
1. `Code.example.gs` in den Apps-Script-Editor kopieren, bei `SECRET_TOKEN` dein Token eintragen und speichern. (Die echte `Code.gs` mit Token ist per `.gitignore` vom Git ausgeschlossen.)
2. **Bereitstellen ➔ Bereitstellungen verwalten ➔ Stift ➔ Version: „Neue Version“ ➔ Bereitstellen.**
3. App schließen und neu öffnen. In ⚙️ → „Verbindung testen“ sollte „Backend v3.1“ melden; dann erscheint „✈️ Reise“.

## Version 3.0 (Oktober 2026)
- **Typ-Umschalter Familie / Persönlich:** Schreibt in Spalte F „Typ“. Persönliche Kosten erscheinen in Lila und zählen **nicht** in der Pivot „Familie Übersicht var. Kosten“ (Filter: `Typ <> Persönlich`, leere Zellen = Familie).
- **Verlauf aus dem Sheet:** Letzte 150 Einträge, filterbar nach Typ, Person und Suchbegriff. Antippen öffnet **Bearbeiten / Löschen** (Zeile wird vorher geprüft, damit nie die falsche Zeile geändert wird).
- **Monatsübersicht:** Familienkosten je Person, Gesamt, **Ausgleich bei 50/50**, persönliche Kosten, Ø der letzten 12 Monate und 6-Monats-Trend.
- **Vorschläge & Chips aus echten Daten:** Die 10 häufigsten Positionen (je Typ, letzte 24 Monate) werden zu Schnellwahl-Chips, alle weiteren als Autovervollständigung.
- **Einheitliche Positionen:** „Edeka und Bäcker“, „Rewe+Bäcker“ usw. werden beim Speichern zu „Edeka + Bäckerei“ / „Rewe + Bäckerei“ (gleiche Regeln in `app.js` und `Code.gs`).
- **Sicherheits-Token Pflicht** für Lesen und Schreiben. **Betragsfix:** „1.234,56“ wird korrekt als 1.234,56 € gespeichert.
- **Doppelbuchungs-Schutz:** Einträge aus der Offline-Warteschlange tragen eine ID und werden nie doppelt geschrieben.

### Update von v2 auf v3
1. `Code.gs` (lokal, nicht im Git) komplett in den Apps-Script-Editor kopieren und speichern.
2. **Bereitstellen ➔ Bereitstellungen verwalten ➔ Stift ➔ Version: „Neue Version“ ➔ Bereitstellen.** (Nicht „Neue Bereitstellung“ – sonst ändert sich die URL.)
3. Frontend pushen (`git push`), GitHub Pages aktualisiert sich nach ~1 Minute.
4. In der App ⚙️ öffnen ➔ Token aus `Code.gs` (`SECRET_TOKEN`) eintragen ➔ „Verbindung testen“ ➔ Speichern.
5. „Setup-Link für Partnerin kopieren“ und an Sonja schicken – der Link enthält URL **und** Token.

---

## 🚀 Schritt-für-Schritt Einrichtung

### Schritt 1: Google Apps Script Backend einrichten
1. Öffne dein Google Sheet im Browser:
   `https://docs.google.com/spreadsheets/d/1eXKinN7XlZgBYFjYWvohMCboojTI4on0tAR-xp1M67U/`
2. Klicke im oberen Menü auf **Erweiterungen ➔ Apps Script**.
3. Lösche den vorhandenen Dummy-Code im Editor.
4. Kopiere den gesamten Inhalt aus [`Code.example.gs`](./Code.example.gs), füge ihn ein und ersetze `HIER_TOKEN_EINTRAGEN` durch dein eigenes Token (dasselbe wie in der App unter ⚙️).
5. Klicke auf das **Speichern-Symbol** (Diskette) oder drücke `Cmd + S`.
6. *(Optionaler Test)*: Wähle oben in der Funktionsliste `testReadData` aus und klicke auf **Ausführen**. Bestätige beim ersten Mal die Berechtigungsabfrage deines Google-Kontos. Im Ausführungsprotokoll erscheinen Anzahl Einträge, aktueller Monat und Top-Positionen (es wird nichts geschrieben).

### Schritt 2: Web-App bereitstellen
1. Klicke oben rechts auf den blauen Button **Bereitstellen ➔ Neue Bereitstellung**.
2. Wähle beim Zahnrad-Symbol links als Typ: **Web-App**.
3. Konfiguriere folgende Felder:
   - **Beschreibung:** `Kostentracker API`
   - **Ausführen als:** `Ich (deine E-Mail-Adresse)`
   - **Wer hat Zugriff:** `Jeder` *(Wichtig: Nur so kann deine Frau ohne Google-Login Daten über die Web-App senden!)*
4. Klicke auf **Bereitstellen**.
5. Kopiere die generierte **Web-App-URL** (sieht z. B. so aus: `https://script.google.com/macros/s/AKfycbx.../exec`).

---

### Schritt 3: Web-App mit dem Backend verbinden
Du hast zwei sehr bequeme Möglichkeiten:

- **Option A (Ohne Code-Änderung):** Öffne die Web-App im Browser, tippe oben rechts auf das **Zahnrad-Symbol (⚙️)**, füge die kopierte Web-App-URL ein und klicke auf **Speichern**.
- **Option B (Dauerhaft in der Datei):** Öffne [`config.js`](./config.js) und trage deine Web-App-URL bei `API_URL` ein.

---

### Schritt 4: Auf dem Smartphone installieren (PWA)

#### 🍏 Auf dem iPhone (Safari):
1. Öffne die URL der Web-App in **Safari**.
2. Tippe unten auf das **Teilen-Symbol** (Viereck mit Pfeil nach oben).
3. Scrolle etwas nach unten und wähle: **„Zum Home-Bildschirm“** *(Add to Home Screen)*.
4. Wähle einmalig den Standard-Zahler (z. B. Sascha auf deinem Handy, Sonja auf ihrem). Die App merkt sich das dauerhaft.

#### 🤖 Auf Android (Chrome):
1. Öffne die URL der Web-App in **Google Chrome**.
2. Tippe oben rechts auf das Drei-Punkte-Menü und wähle: **„App installieren“** oder **„Zum Startbildschirm hinzufügen“**.

---

## 🌐 Hosting-Optionen für das Frontend

Da es sich um rein statische Webdateien (`HTML, CSS, JS, SVG`) handelt, kannst du die App kostenlos und ohne Server hosten:

1. **GitHub Pages (Empfohlen):**
   - Lade dieses Repository auf dein GitHub-Konto hoch.
   - Gehe in die Repo-Einstellungen ➔ *Pages* ➔ Branch: `main` ➔ Speichern.
   - Deine persönliche PWA-URL ist sofort weltweit erreichbar.
2. **Cloudflare Pages / Vercel / Netlify:**
   - Einfach den Projektordner per Drag & Drop oder Git verbinden (100% kostenlos).
3. **Lokal im Heimnetzwerk / Desktop:**
   - Zum Testen: `python3 -m http.server 8080` im Projektordner starten und `http://localhost:8080` aufrufen.
