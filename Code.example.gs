/**
 * =========================================================================
 * Kostentracker Google Apps Script Backend  (v3.32 – Dez. 2026)
 * Tabellenblatt: "Familie Variable Kosten"
 * Spalten: A Position | B Betrag | C Datum | D Bezahlt von | E Kommentar | F Typ | G Reise | H ID | I Sonder | J Aus Topf | K Bar
 *          | L Kreditkarte | M Abgebucht am
 *
 * Neu in v3.32 (baut auf v3.31 auf):
 *  - Reisen kommen aus dem Topf und belasten die Monatsbilanz nicht mehr. Sie stehen dafür in stmt.giro.ausTopf.reisen
 *    (Gegenstück zur Entnahme mit Bezug „Reise“), „veraenderung“ bleibt dadurch gleich.
 *
 * Neu in v3.31 (baut auf v3.30 auf):
 *  - Neue Spalten L „Kreditkarte“ (Kästchen) und M „Abgebucht am“ (Datum). Der Kauf steht sofort mit Kaufdatum in der
 *    Liste, zählt im Finanzplan aber erst im Budgetmonat der Abbuchung („Quelle Variable Kosten“ Spalte J macht das im Sheet).
 *    Monatssummen (months[]) und Reisen bleiben beim Kaufdatum.
 *  - Aktion "cardPaid": setzt „Abgebucht am“ für mehrere Einträge auf einmal ({ ids: [..], date }).
 *  - Antwort-Feld openCards: alle Kreditkartenkäufe ohne Abbuchung, auch ältere als der Verlauf.
 *  - stmt.karteOffen: Kreditkartenkäufe von dir, die am Ende des Budgetmonats noch nicht abgebucht waren (nur Info).
 *  - Kreditkarte und Bar schließen sich aus (Bar gewinnt).
 *
 * Neu in v3.30 (baut auf v3.29 auf):
 *  - Topf-Kategorie „Rücklage berufliche Reisekosten“ (Firmenerstattung, bis zur Kreditkartenabbuchung geparkt):
 *    stmt.topf.reisekosten = { einzahlung, entnahme, stand } pro Budgetmonat. Einzahlung über Ziel-Topf (Spalte E) oder,
 *    wenn der leer ist, Quelle (Spalte C) in „Einzahlungen Topf“; Entnahme über „Bezug“ in „Entnahmen Topf“.
 *  - stmt.giro.reisekosten (Einzahlung minus Entnahme) neutralisiert die Buchungen in „veraenderung“, wie Zeile 78 im
 *    „Dashboard Finanzplan“. Der Stand stimmt auch, solange die Sparrate des Monats noch fehlt.
 *  - Entnahmen mit Bezug „Sonstiges“ zählen in stmt.topf.anschaffung („Anschaffung & Sonstiges“), wie im Dashboard.
 *
 * Neu in v3.29:
 *  - Neue Spalte K „Bar“ (Kästchen, alle Typen): bar bezahlt, nur zur Information. Solche Einträge zählen nicht in die
 *    Monatssummen (months[].family/personal/trip/shared), weil schon die Bargeld-Abhebung als Ausgabe erfasst ist.
 *    Sie stehen getrennt in months[].cash. Reise-Summen (trips) enthalten sie weiter, damit Reisekosten und Ausgleich stimmen.
 *  - Bar schließt „Aus Topf“ aus. Den Finanzplan filtert schon das Sheet („Quelle Variable Kosten“ ohne bar bezahlte Zeilen).
 *
 * Neu in v3.28 (zuerst als v3.26 nummeriert; plan.echterFreiraum aus v3.27 ist entfallen, die App nutzt es nicht mehr):
 *  - Girokonto wie „Dashboard Finanzplan“ Zeilen 63–79: stmt.giro enthält „Aus dem Topf bezahlt“ (Rücklage-Fixkosten,
 *    ⭐-Käufe, Rücklage-Käufe, gemeinsame Anschaffungen und Sonderzahlungen je in voller Höhe), den Ausgleich von Sonja
 *    („Monate“, Spalte „Ausgleich von Sonja aufs Giro“) und den Kontostand. „veraenderung“ rechnet damit.
 *
 * Neu in v3.25:
 *  - Kaffee: „Quelle Variable Kosten“ Spalte N (Happycoffee oder Betrag im Kommentar, z. B. „Kaffee 8,99“) wird
 *    pro Budgetmonat summiert und als stmt.famVar.kaffee geliefert (in Lebensmittel enthalten, nur Typ Familie, von dir bezahlt).
 *
 * Neu in v3.24:
 *  - Topf-Entnahmen tragen den Budgetmonat aus „Entnahmen Topf“ Spalte F (withdrawals[].month) und werden danach
 *    den Monaten zugeordnet (vorher Kalendermonat des Datums). Zusatzeinnahmen und Einzahlungen kommen schon über „Monate“.
 *
 * Neu in v3.23:
 *  - Budgetmonat = Gehaltszyklus: Der Finanzplan führt im Blatt „Monate“ den Gehaltseingang (Spalte „Gehaltseingang“,
 *    leer = Standardtag aus den Einstellungen). „Laufender Monat“ ist jetzt der laufende Budgetmonat
 *    (Einstellungen „Laufender Budgetmonat“), nicht mehr der Kalendermonat.
 *  - months[].start / months[].end (ISO) und months[].gehalt (true, wenn der Gehaltseingang eingetragen ist);
 *    plan.budget = { current, start, end, defaultDay } für die App (Übersicht → Finanzplan).
 *  - Ø 12 Monate „Anschaffungen aus dem Topf“ zählt ab dem laufenden Budgetmonat.
 *
 * Neu in v3.22:
 *  - Haken „Aus Topf“ gilt jetzt auch für Typ Anschaffung (ganz oder gar nicht). Solche gemeinsamen Anschaffungen
 *    (mein Anteil ½) stehen in stmt.gemeinsamTopf und belasten stmt.gemeinsam / die Monatsbilanz nicht mehr.
 *  - plan.anschaffungenTopf enthält persSchnitt12 + gemSchnitt12; schnitt12 ist die Summe (Dashboard Sascha K5).
 *
 * Neu in v3.21:
 *  - Monatsabschluss trennt „aus dem Topf bezahlt“: stmt.sonderTopf (⭐-Käufe mit Haken Aus Topf) und stmt.ruecklageFix
 *    (Rücklage-Fixkosten wie Räderwechsel). stmt.ruecklage bleibt die Summe aus beidem (ältere App-Versionen).
 *  - plan.anschaffungenTopf: Ø 12 Monate ⭐ aus dem Topf (inkl. laufendem Monat), Topf-Zufluss „Anschaffungen & Sonstiges“
 *    und Rest (wie „Dashboard Sascha“ K4:M6). Sheet, Backend und App müssen im Sync bleiben.
 *
 * Neu in v3.20:
 *  - Finanzplan liefert pro Monat den kompletten Monatsabschluss (months[].stmt) mit der gleichen Struktur
 *    und denselben Rechenwegen wie „Dashboard Finanzplan“: Einnahmen, feste Kosten & Sparen, variable Kosten,
 *    Anschaffungen, Monatsbilanz, Topf-Bewegungen, Girokonto.
 *
 * Neu in v3.19:
 *  - Zusatzeinnahmen ohne „davon in den Topf“: Der Topf wird nur über „Einzahlungen Topf“ geführt.
 *
 * Neu in v3.18:
 *  - Der Finanzplan liefert pro Monat auch Zusatzeinnahmen (gesamt) und „Aus Topf bezahlt“
 *    (Kategorie Rücklage) aus dem Blatt Monate. Die App zeigt sie in der Karte „Finanzplan“.
 *
 * Neu in v3.17:
 *  - Die Finanzplan-Reiter heißen jetzt „Entnahmen Topf“ und „Einzahlungen Topf“ (neu: Reiter „Zusatzeinnahmen“).
 *    Die Entnahmen-Abfrage findet den neuen Namen, der alte „Entnahmen“ wird weiter erkannt.
 *
 * Neu in v3.16:
 *  - Neue Spalte J „Aus Topf“ (Kästchen, nur Typ Persönlich): Der Kauf wurde aus dem Topf bezahlt. Unabhängig vom
 *    Sonder-Haken (Spalte I). Features enthalten jetzt „topf“. Der Finanzplan liest die Spalte über einen eigenen
 *    IMPORTRANGE (Blatt „Quelle Variable Kosten“, Spalte M).
 *
 * Neu in v3.15:
 *  - Fix: Die Reiter im Finanzplan haben jetzt Emojis vor dem Namen („🟠 Monate“, „🟢 Entnahmen“ …).
 *    Die Finanzplan-Abfrage findet Reiter deshalb über den Namen ohne führendes Emoji (findSheet),
 *    sonst kam „Blatt „Monate“ im Finanzplan nicht gefunden“.
 *
 * Neu in v3.14:
 *  - Fix: Die Überschrift „Alltagspuffer & Anschaffungen“ wurde statt der Zeile „Alltagspuffer“ gefunden,
 *    der Alltagspuffer stand deshalb in der App auf 0,00 €. Zeilen ohne Wert werden jetzt übersprungen.
 *
 * Neu in v3.13:
 *  - Finanzplan liefert Alltagspuffer (Ø 3 / 6 Monate), Anschaffungen (Ø 6 / 12 Monate, persönlich ⭐ und
 *    ½ gemeinsam) und den Restpuffer (Alltagspuffer Ø 3 Mon. − Anschaffungen Ø 12 Mon.). Der Block
 *    „Spielraum für Sonderausgaben“ entfällt. Namen wie in „Sascha Monats-Fixkostenübersicht“.
 *
 * Neu in v3.12:
 *  - Finanzplan liefert den Block „Spielraum für Sonderausgaben“ (Ø 3 und 6 Monate):
 *    Freiraum aus dem Gehalt + Topf-Rest = Spielraum, minus Ø tatsächlich = Puffer.
 *
 * Neu in v3.9:
 *  - Reiter im Finanzplan heißt „Gemeinsame Sonderzahlungen“ (alter Name „Gemeinsame Anschaffungen“
 *    wird weiter erkannt); Saldo wird über die Beschriftung „Saldo gesamt“ gefunden.
 *  - Der Typ heißt in der App „Gemeinsam einmalig“, gespeichert wird weiter „Anschaffung“.
 *
 * Neu in v3.8:
 *  - Finanzplan-Spalten heißen jetzt „Persönlich laufend“ und „Persönlich Sonderausgaben“;
 *    alte Namen werden weiterhin erkannt.
 *
 * Neu in v3.7:
 *  - Reisen in der App zeigen den offenen Ausgleich aus dem Sheet „Reisen“ (Dashboard Reisen,
 *    Spalte „Ausgleich offen“), also inkl. bereits erstatteter Posten. Ohne REISEN_ID wie bisher.
 *  - PRIVATE_TOKEN ist optional: leer lassen = Finanzplan mit dem normalen Token.
 *    Sobald jemand anderes die App nutzt, ein eigenes PRIVATE_TOKEN setzen.
 *
 * Neu in v3.6:
 *  - Aktion "plan": liest Saschas privaten Finanzplan (eigenes Google Sheet) und liefert
 *    Freiraum, Topf und Monatswerte an die App (Übersicht → Finanzplan).
 *    Nur mit zusätzlichem PRIVATE_TOKEN – den bekommt nur Saschas Handy, nicht der Setup-Link.
 *  - Nach dem Einfügen einmal im Editor "testFinanzplan" ausführen und den Zugriff
 *    auf das Finanzplan-Sheet erlauben.
 *
 * Neu in v3.5:
 *  - Spalte I "Sonder" (Checkbox): Persönlich Sonderausgabe (z. B. Hanteln,
 *    großes Geschenk). Nur bei Typ "Persönlich" möglich. Der Finanzplan zählt solche
 *    Einträge nicht in die Alltagskosten, sondern separat als Sonderausgabe.
 *  - Ältere App-Versionen ohne Sonder-Feld lassen einen gesetzten Haken beim Bearbeiten unverändert.
 *
 * Neu in v3.3:
 *  - Typ "Anschaffung" für gemeinsame Anschaffungen (Möbel, TV, Haushaltsgeräte …):
 *    zählt NICHT im monatlichen Familien-Ausgleich, wird aber je zur Hälfte den
 *    Monatskosten von Sascha und Sonja zugerechnet (Antwort-Feld months[].shared)
 *
 * Neu in v3.2:
 *  - Spalte H "ID": feste, fortlaufende Nummer je Eintrag. Bearbeiten und Löschen
 *    finden die Zeile über die ID statt über die Zeilennummer (sortieren/einfügen
 *    im Sheet ist damit unkritisch). Zeilen ohne ID (z. B. von Hand im Sheet
 *    ergänzt) bekommen beim nächsten Laden automatisch eine.
 *
 * Neu in v3.1:
 *  - Typ "Reise" mit Reisename in Spalte G (z. B. "2026-10 Teneriffa")
 *  - Reise-Kosten zählen NICHT in den monatlichen Familien-Ausgleich,
 *    sondern werden pro Reise summiert (Antwort-Feld "trips")
 *  - Verlauf liefert mindestens die Einträge der letzten 3 Monate
 *    (für den Monatsabschluss in der App)
 *
 * Neu in v3:
 *  - Spalte F "Typ": "Familie" (geteilte Kosten) oder "Persönlich"
 *    (leere Zellen in alten Zeilen zählen als "Familie")
 *  - Lesen: Verlauf, Monatsübersicht inkl. Ausgleich, Positions-Vorschläge
 *  - Bearbeiten & Löschen von Einträgen (mit Prüfung, ob die Zeile noch passt)
 *  - Vereinheitlichung der Positionsnamen beim Speichern
 *  - Pflicht-Token für alle Lese- und Schreibzugriffe
 *  - Robuster Betragsparser (1.234,56 / 1234.56 / 12,5)
 *  - Schutz vor Doppelbuchungen aus der Offline-Warteschlange
 *
 * WICHTIG nach dem Einfügen: Bereitstellen ➔ Bereitstellungen verwalten ➔
 * Bearbeiten (Stift) ➔ Version: "Neue Version" ➔ Bereitstellen.
 * So bleibt die bisherige Web-App-URL gültig.
 * =========================================================================
 */

const CONFIG = {
  SHEET_NAME: "Familie Variable Kosten",
  SECRET_TOKEN: "HIER_TOKEN_EINTRAGEN", // eigenes Token eintragen (identisch mit ⚙️ in der App) – NIE committen
  PRIVATE_TOKEN: "", // optional: eigenes Token nur für den Finanzplan (⚙️ „Privat-Token“). Leer = normales Token gilt. NIE committen
  FINANZPLAN_ID: "HIER_FINANZPLAN_SHEET_ID_EINTRAGEN", // ID aus der URL des Sheets „Finanzplan“
  REISEN_ID: "HIER_REISEN_SHEET_ID_EINTRAGEN", // ID aus der URL des Sheets „Reisen“ (für den Reise-Ausgleich)
  TYPES: ["Familie", "Persönlich", "Reise", "Anschaffung"],
  DEFAULT_TYPE: "Familie",
  PAYERS: ["Sascha", "Sonja"],
  RECENT_LIMIT: 150,        // mindestens so viele letzte Einträge gehen an den Verlauf …
  RECENT_MONTHS: 7,         // … und zusätzlich alle Einträge des laufenden + der 6 vollen Vormonate (für Verlauf & Analyse)
  SUGGESTION_MONTHS: 24,    // Zeitraum für Positions-Vorschläge
  SUGGESTION_LIMIT: 60,
  TRIP_LIMIT: 12,           // so viele Reisen gehen an die App
  VERSION: "3.32"
};

const COL = { POSITION: 1, AMOUNT: 2, DATE: 3, PAID_BY: 4, COMMENT: 5, TYPE: 6, TRIP: 7, ID: 8, SPECIAL: 9, TOPF: 10, BAR: 11, CARD: 12, CARD_DATE: 13 };
const NUM_COLS = 13;
const REISEKOSTEN_TOPF = "Rücklage berufliche Reisekosten"; // Bezeichnung in „Einzahlungen Topf“, „Entnahmen Topf“ und „Topf-Aufteilung“
const FEATURES = ["special", "plan", "topf", "bar", "card"]; // App blendet den Sonder-Haken nur ein, wenn das Backend ihn kennt

/* ------------------------------------------------------------------ */
/*  Positions-Vereinheitlichung (identische Logik in app.js)           */
/* ------------------------------------------------------------------ */
const POSITION_ALIASES = {
  "bäcker": "Bäckerei",
  "baecker": "Bäckerei",
  "bäckerei": "Bäckerei",
  "backerei": "Bäckerei",
  "edeka": "Edeka",
  "rewe": "Rewe",
  "aldi": "Aldi",
  "lidl": "Lidl",
  "dm": "DM",
  "dm kinder": "DM Kinder",
  "apotheke": "Apotheke",
  "kinderkleidung": "Kleidung Kinder",
  "kleidung kinder": "Kleidung Kinder",
  "mc donalds": "McDonald's",
  "mcdonalds": "McDonald's",
  "mc donald's": "McDonald's",
  "mcdonald's": "McDonald's",
  "frisör": "Friseur",
  "flaschenpost": "Flaschenpost",
  "happycoffee": "Happycoffee",
  "happy coffee": "Happycoffee",
  "baumarkt": "Baumarkt",
  "kiosk": "Kiosk"
};

function normalizePosition(raw) {
  let s = String(raw == null ? "" : raw).replace(/\s+/g, " ").trim();
  if (!s) return "";
  const parts = s.split(/\s*\+\s*|\s+und\s+/i).map(function (p) { return p.trim(); }).filter(Boolean);
  const normalized = parts.map(function (p) {
    const alias = POSITION_ALIASES[p.toLowerCase()];
    if (alias) return alias;
    return p.charAt(0).toUpperCase() + p.slice(1);
  });
  return normalized.join(" + ");
}

/* ------------------------------------------------------------------ */
/*  Parser                                                             */
/* ------------------------------------------------------------------ */
function parseAmount(val) {
  if (typeof val === "number") return val;
  if (val == null) return NaN;
  let s = String(val).replace(/€/g, "").replace(/\s/g, "");
  if (!s) return NaN;
  const hasComma = s.indexOf(",") !== -1;
  const hasDot = s.indexOf(".") !== -1;
  if (hasComma && hasDot) {
    // Das zuletzt stehende Zeichen ist das Dezimaltrennzeichen
    if (s.lastIndexOf(",") > s.lastIndexOf(".")) {
      s = s.replace(/\./g, "").replace(",", ".");
    } else {
      s = s.replace(/,/g, "");
    }
  } else if (hasComma) {
    s = s.replace(",", ".");
  } else if (hasDot && /^\d{1,3}(\.\d{3})+$/.test(s)) {
    // "1.234" → Tausenderpunkt
    s = s.replace(/\./g, "");
  }
  if (!/^-?\d+(\.\d+)?$/.test(s)) return NaN;
  return Math.round(parseFloat(s) * 100) / 100;
}

function parseDateInput(val) {
  if (!val) return null;
  if (Object.prototype.toString.call(val) === "[object Date]") return isNaN(val) ? null : val;
  const s = String(val).trim();
  let m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1], 12, 0, 0);
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3], 12, 0, 0);
  return null;
}

function normalizeType(val) {
  const s = String(val || "").trim().toLowerCase();
  if (s === "persönlich" || s === "persoenlich" || s === "personal" || s === "privat") return "Persönlich";
  if (s === "reise" || s === "urlaub" || s === "trip") return "Reise";
  if (s === "anschaffung" || s === "gemeinsam" || s === "gemeinsame anschaffung" || s === "shared") return "Anschaffung";
  return CONFIG.DEFAULT_TYPE;
}

function normalizeTrip(val) {
  return String(val == null ? "" : val).replace(/\s+/g, " ").trim().slice(0, 80);
}

function parseBool(val) {
  if (val === true) return true;
  const s = String(val == null ? "" : val).trim().toLowerCase();
  return s === "true" || s === "1" || s === "ja" || s === "x" || s === "wahr";
}

function normalizePayer(val) {
  const s = String(val || "").trim();
  const hit = CONFIG.PAYERS.filter(function (p) { return p.toLowerCase() === s.toLowerCase(); })[0];
  return hit || (s || CONFIG.PAYERS[0]);
}

/* ------------------------------------------------------------------ */
/*  Endpunkte                                                          */
/* ------------------------------------------------------------------ */
function doGet(e) {
  const params = (e && e.parameter) || {};
  const action = params.action || "ping";
  try {
    if (action === "ping") {
      return createJsonResponse({
        status: "ok",
        message: "Kostentracker Web App API ist online.",
        sheet: CONFIG.SHEET_NAME,
        version: CONFIG.VERSION,
        types: CONFIG.TYPES,
        features: FEATURES,
        authRequired: isTokenRequired(),
        authOk: isAuthorized(params.token),
        timestamp: new Date().toISOString()
      });
    }
    if (!isAuthorized(params.token)) {
      return createJsonResponse({ success: false, error: "Ungültiges Sicherheits-Token.", code: "AUTH" });
    }
    if (action === "data") {
      // IDs für neue/manuelle Zeilen vergeben (nur mit Sperre, sonst beim nächsten Mal)
      const lock = LockService.getScriptLock();
      if (lock.tryLock(5000)) {
        try { ensureIds(getSheet()); } finally { lock.releaseLock(); }
      }
      return createJsonResponse(buildDataResponse());
    }
    if (action === "plan") {
      if (!isPrivateAuthorized(params.ptoken)) {
        return createJsonResponse({ success: false, error: "Privat-Token fehlt oder ist falsch.", code: "PRIVATE_AUTH" });
      }
      return createJsonResponse(buildPlanResponse());
    }
    return createJsonResponse({ success: false, error: "Unbekannte Aktion: " + action });
  } catch (err) {
    return createJsonResponse({ success: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    let data = {};
    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (jsonErr) {
        data = (e && e.parameter) || {};
      }
    } else if (e && e.parameter) {
      data = e.parameter;
    }

    if (!isAuthorized(data.token)) {
      return createJsonResponse({ success: false, error: "Ungültiges Sicherheits-Token.", code: "AUTH" });
    }

    const action = data.action || "add";
    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      if (action === "add") return createJsonResponse(handleAdd(data));
      if (action === "update") return createJsonResponse(handleUpdate(data));
      if (action === "delete") return createJsonResponse(handleDelete(data));
      if (action === "cardPaid") return createJsonResponse(handleCardPaid(data));
      return createJsonResponse({ success: false, error: "Unbekannte Aktion: " + action });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return createJsonResponse({ success: false, error: String(err) });
  }
}

/* ------------------------------------------------------------------ */
/*  Schreiben                                                          */
/* ------------------------------------------------------------------ */
function validateEntry(data) {
  const position = normalizePosition(data.position);
  if (!position) return { error: "Position/Thema fehlt." };
  const amount = parseAmount(data.amount);
  if (isNaN(amount) || amount <= 0) return { error: "Ungültiger Betrag." };
  const date = parseDateInput(data.date) || new Date();
  const type = normalizeType(data.type);
  const trip = type === "Reise" ? normalizeTrip(data.trip) : "";
  const bar = parseBool(data.bar);
  const card = parseBool(data.card) && !bar;
  if (type === "Reise" && !trip) return { error: "Bitte eine Reise auswählen oder anlegen." };
  return {
    entry: {
      position: position,
      amount: amount,
      date: date,
      paidBy: normalizePayer(data.paidBy),
      comment: String(data.comment || "").trim(),
      type: type,
      trip: trip,
      special: type === "Persönlich" && parseBool(data.special),
      topf: (type === "Persönlich" || type === "Anschaffung") && parseBool(data.topf) && !bar,
      bar: bar,
      card: card,
      cardDate: card ? parseDateInput(data.cardDate) : null
    }
  };
}

function entryToRow(entry) {
  return [entry.position, entry.amount, entry.date, entry.paidBy, entry.comment, entry.type, entry.trip || "", entry.id || "", !!entry.special, !!entry.topf, !!entry.bar, !!entry.card, entry.cardDate || ""];
}

/* ------------------------------------------------------------------ */
/*  IDs                                                                */
/* ------------------------------------------------------------------ */
function parseId(val) {
  const n = Number(val);
  return n > 0 && Math.floor(n) === n ? n : 0;
}

function readIds(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  return sheet.getRange(2, COL.ID, lastRow - 1, 1).getValues().map(function (r) { return parseId(r[0]); });
}

function nextId(sheet) {
  return readIds(sheet).reduce(function (m, id) { return Math.max(m, id); }, 0) + 1;
}

/** Vergibt fehlende oder doppelte IDs (Zeilen mit Inhalt), schreibt Spalte H nur bei Änderungen. */
function ensureIds(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 0;
  const data = sheet.getRange(2, 1, lastRow - 1, NUM_COLS).getValues();
  let max = 0;
  data.forEach(function (r) { max = Math.max(max, parseId(r[COL.ID - 1])); });
  const seen = {};
  let changed = 0;
  const ids = data.map(function (r) {
    const hasContent = String(r[0] || "").trim() !== "" || String(r[1] || "").trim() !== "";
    let id = parseId(r[COL.ID - 1]);
    if (hasContent && (!id || seen[id])) { id = ++max; changed++; }
    if (id) seen[id] = true;
    return [hasContent ? id : (r[COL.ID - 1] === "" ? "" : r[COL.ID - 1])];
  });
  if (changed) sheet.getRange(2, COL.ID, ids.length, 1).setValues(ids);
  return changed;
}

/** Findet die Zeile zu einer ID; ohne ID (ältere App) wird die übergebene Zeilennummer genutzt. */
function resolveRow(sheet, data) {
  const id = parseId(data.id);
  if (id) {
    const ids = readIds(sheet);
    const idx = ids.indexOf(id);
    if (idx === -1) return { error: "Eintrag nicht mehr vorhanden – bitte Verlauf neu laden." };
    const row = idx + 2;
    if (data.expected) {
      const problem = checkExpected(sheet, row, data.expected);
      if (problem) return { error: problem };
    }
    return { row: row, id: id };
  }
  const problem = checkExpected(sheet, data.row, data.expected);
  if (problem) return { error: problem };
  const row = Number(data.row);
  return { row: row, id: parseId(sheet.getRange(row, COL.ID).getValue()) };
}

function formatRow(sheet, row) {
  sheet.getRange(row, COL.AMOUNT).setNumberFormat('#,##0.00 "€"');
  sheet.getRange(row, COL.DATE).setNumberFormat("dd.MM.yyyy");
  // Kästchen in Spalte I nur für diese Zeile anlegen (Wert bleibt erhalten). So braucht das Blatt
  // keine vorab gezogenen Kästchen in leeren Zeilen.
  sheet.getRange(row, COL.SPECIAL).setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
  // Spalte J „Aus Topf“ (v3.15): ebenfalls Kästchen je Zeile
  sheet.getRange(row, COL.TOPF).setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
  // Spalte K „Bar“ (v3.29): ebenfalls Kästchen je Zeile
  sheet.getRange(row, COL.BAR).setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
  // Spalten L „Kreditkarte“ und M „Abgebucht am“ (v3.31)
  sheet.getRange(row, COL.CARD).setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
  sheet.getRange(row, COL.CARD_DATE).setNumberFormat("dd.MM.yyyy");
}

/** Letzte Zeile mit echtem Eintrag (Position oder Betrag in Spalte A/B); leere Kästchen-Zeilen zählen nicht. */
function lastDataRow(sheet) {
  const last = sheet.getLastRow();
  if (last < 2) return 1;
  const vals = sheet.getRange(2, 1, last - 1, 2).getValues();
  for (let i = vals.length - 1; i >= 0; i--) {
    if (String(vals[i][0]).trim() !== "" || String(vals[i][1]).trim() !== "") return i + 2;
  }
  return 1;
}

function handleAdd(data) {
  // Doppelbuchungs-Schutz: gleiche clientId innerhalb von 6 h wird nicht erneut geschrieben
  const cache = CacheService.getScriptCache();
  if (data.clientId) {
    const seen = cache.get("cid_" + data.clientId);
    if (seen) {
      const parts = String(seen).split(":");
      return { success: true, duplicate: true, row: Number(parts[0]), id: Number(parts[1]) || null, message: "Eintrag war bereits gespeichert." };
    }
  }

  const v = validateEntry(data);
  if (v.error) return { success: false, error: v.error };

  const sheet = getSheet();
  v.entry.id = nextId(sheet);
  // Nicht appendRow: Das hängt hinter der letzten Zeile mit irgendeinem Inhalt an. Leere Kästchen
  // in Spalte I (FALSE) zählen dabei als Inhalt, der Eintrag landet dann weit unten.
  const lastRow = lastDataRow(sheet) + 1;
  if (lastRow > sheet.getMaxRows()) sheet.insertRowAfter(sheet.getMaxRows());
  sheet.getRange(lastRow, 1, 1, NUM_COLS).setValues([entryToRow(v.entry)]);
  formatRow(sheet, lastRow);

  if (data.clientId) cache.put("cid_" + data.clientId, lastRow + ":" + v.entry.id, 21600);

  return {
    success: true,
    row: lastRow,
    id: v.entry.id,
    message: "Eintrag erfolgreich in Zeile " + lastRow + " gespeichert.",
    data: serializeEntry(v.entry, lastRow)
  };
}

function checkExpected(sheet, row, expected) {
  row = Number(row);
  if (!row || row < 2 || row > sheet.getLastRow()) {
    return "Zeile nicht gefunden – bitte Verlauf neu laden.";
  }
  const current = sheet.getRange(row, 1, 1, NUM_COLS).getValues()[0];
  expected = expected || {};
  const curPos = String(current[0] || "").replace(/\s+/g, " ").trim().toLowerCase();
  const expPos = String(expected.position || "").replace(/\s+/g, " ").trim().toLowerCase();
  const curAmt = parseAmount(current[1]);
  const expAmt = parseAmount(expected.amount);
  if (curPos !== expPos || Math.abs(curAmt - expAmt) > 0.005) {
    return "Der Eintrag wurde zwischenzeitlich verändert – bitte Verlauf neu laden.";
  }
  return null;
}

function handleUpdate(data) {
  const sheet = getSheet();
  const target = resolveRow(sheet, data);
  if (target.error) return { success: false, error: target.error, code: "CONFLICT" };

  const row = target.row;
  const incoming = data.entry || {};
  // Ältere App-Versionen kennen kein Reise-Feld: vorhandenen Reisenamen beibehalten
  if (incoming.trip === undefined && normalizeType(incoming.type) === "Reise") {
    incoming.trip = sheet.getRange(row, COL.TRIP).getValue();
  }
  // Ältere App-Versionen kennen kein Sonder-Feld: vorhandenen Haken beibehalten
  if (incoming.special === undefined) {
    incoming.special = sheet.getRange(row, COL.SPECIAL).getValue();
  }
  // Ältere App-Versionen kennen kein Topf-Feld: vorhandenen Haken beibehalten
  if (incoming.topf === undefined) {
    incoming.topf = sheet.getRange(row, COL.TOPF).getValue();
  }
  // Ältere App-Versionen kennen kein Bar-Feld: vorhandenen Haken beibehalten
  if (incoming.bar === undefined) {
    incoming.bar = sheet.getRange(row, COL.BAR).getValue();
  }
  // Ältere App-Versionen kennen keine Kreditkarten-Felder: vorhandene Werte beibehalten
  if (incoming.card === undefined) {
    incoming.card = sheet.getRange(row, COL.CARD).getValue();
  }
  if (incoming.cardDate === undefined) {
    incoming.cardDate = sheet.getRange(row, COL.CARD_DATE).getValue();
  }
  const v = validateEntry(incoming);
  if (v.error) return { success: false, error: v.error };
  v.entry.id = target.id || nextId(sheet);

  sheet.getRange(row, 1, 1, NUM_COLS).setValues([entryToRow(v.entry)]);
  formatRow(sheet, row);
  return { success: true, row: row, message: "Eintrag aktualisiert.", data: serializeEntry(v.entry, row) };
}

function handleDelete(data) {
  const sheet = getSheet();
  const target = resolveRow(sheet, data);
  if (target.error) return { success: false, error: target.error, code: "CONFLICT" };
  sheet.deleteRow(target.row);
  return { success: true, row: target.row, id: target.id, message: "Eintrag gelöscht." };
}

/** Kreditkartenabrechnung: trägt das Abbuchungsdatum bei allen übergebenen offenen Käufen ein. */
function handleCardPaid(data) {
  const date = parseDateInput(data.date);
  if (!date) return { success: false, error: "Abbuchungsdatum fehlt." };
  const wanted = (Array.isArray(data.ids) ? data.ids : []).map(parseId).filter(Boolean);
  if (!wanted.length) return { success: false, error: "Keine Einträge ausgewählt." };

  const sheet = getSheet();
  const tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
  const day = function (d) { return Utilities.formatDate(d, tz, "yyyy-MM-dd"); };
  const ids = readIds(sheet);
  const updated = [], skipped = [];
  wanted.forEach(function (id) {
    const idx = ids.indexOf(id);
    if (idx === -1) { skipped.push(id); return; }
    const r = sheet.getRange(idx + 2, 1, 1, NUM_COLS).getValues()[0];
    const bought = parseDateInput(r[COL.DATE - 1]);
    // Nur offene Kreditkartenkäufe, und nie vor dem Kaufdatum
    if (!parseBool(r[COL.CARD - 1]) || parseDateInput(r[COL.CARD_DATE - 1]) || (bought && day(date) < day(bought))) { skipped.push(id); return; }
    sheet.getRange(idx + 2, COL.CARD_DATE).setValue(date).setNumberFormat("dd.MM.yyyy");
    updated.push(id);
  });
  if (!updated.length) return { success: false, error: "Kein Eintrag geändert – bitte Verlauf neu laden.", code: "CONFLICT" };
  return { success: true, updated: updated, skipped: skipped, date: Utilities.formatDate(date, tz, "dd.MM.yyyy"), iso: day(date) };
}

/* ------------------------------------------------------------------ */
/*  Lesen                                                              */
/* ------------------------------------------------------------------ */
function buildDataResponse() {
  const sheet = getSheet();
  const tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
  const lastRow = sheet.getLastRow();
  const rows = lastRow >= 2 ? sheet.getRange(2, 1, lastRow - 1, NUM_COLS).getValues() : [];

  const entries = [];
  const months = {};
  const trips = {};
  const suggestionCounts = { "Familie": {}, "Persönlich": {}, "Reise": {}, "Anschaffung": {} };
  const now = new Date();
  const suggestionCutoff = new Date(now.getFullYear(), now.getMonth() - CONFIG.SUGGESTION_MONTHS, 1);
  const recentCutoffIso = Utilities.formatDate(
    new Date(now.getFullYear(), now.getMonth() - (CONFIG.RECENT_MONTHS - 1), 1, 12), tz, "yyyy-MM-dd");

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const position = String(r[0] || "").trim();
    const amount = parseAmount(r[1]);
    if (!position && (isNaN(amount) || !amount)) continue; // Leerzeile

    const date = parseDateInput(r[2]);
    const type = normalizeType(r[5]);
    const entry = {
      position: position,
      amount: isNaN(amount) ? 0 : amount,
      date: date,
      paidBy: normalizePayer(r[3]),
      comment: String(r[4] || "").trim(),
      type: type,
      trip: type === "Reise" ? normalizeTrip(r[6]) : "",
      id: parseId(r[COL.ID - 1]) || null,
      special: type === "Persönlich" && parseBool(r[COL.SPECIAL - 1]),
      topf: (type === "Persönlich" || type === "Anschaffung") && parseBool(r[COL.TOPF - 1]),
      bar: parseBool(r[COL.BAR - 1]),
      card: parseBool(r[COL.CARD - 1]) && !parseBool(r[COL.BAR - 1]),
      cardDate: parseDateInput(r[COL.CARD_DATE - 1])
    };
    entries.push(serializeEntry(entry, i + 2, tz));

    if (entry.type === "Reise" && !isNaN(amount)) {
      const name = entry.trip || "Ohne Namen";
      const iso = date ? Utilities.formatDate(date, tz, "yyyy-MM-dd") : "";
      if (!trips[name]) trips[name] = { name: name, total: 0, byPayer: {}, count: 0, from: iso, to: iso };
      const t = trips[name];
      t.total = round2(t.total + amount);
      t.byPayer[entry.paidBy] = round2((t.byPayer[entry.paidBy] || 0) + amount);
      t.count++;
      if (iso && (!t.from || iso < t.from)) t.from = iso;
      if (iso && (!t.to || iso > t.to)) t.to = iso;
    }

    if (date && !isNaN(amount)) {
      const key = Utilities.formatDate(date, tz, "yyyy-MM");
      if (!months[key]) months[key] = { month: key, family: {}, personal: {}, trip: {}, shared: {}, cash: { family: {}, personal: {}, trip: {}, shared: {} }, count: 0 };
      // Bar bezahlt: nur informativ in „cash“, sonst doppelt zur Bargeld-Abhebung
      const target = entry.bar ? months[key].cash : months[key];
      const bucket = entry.type === "Persönlich" ? target.personal
        : entry.type === "Reise" ? target.trip
        : entry.type === "Anschaffung" ? target.shared
        : target.family;
      bucket[entry.paidBy] = round2((bucket[entry.paidBy] || 0) + amount);
      months[key].count++;

      if (date >= suggestionCutoff && position) {
        const norm = normalizePosition(position);
        const counts = suggestionCounts[entry.type];
        counts[norm] = (counts[norm] || 0) + 1;
      }
    }
  }

  // Verlauf: alle Einträge der letzten RECENT_MONTHS Monate, mindestens RECENT_LIMIT Stück
  let recent = entries.filter(function (e) { return e.iso && e.iso >= recentCutoffIso; });
  if (recent.length < CONFIG.RECENT_LIMIT) {
    const seen = {};
    recent.forEach(function (e) { seen[e.row] = true; });
    recent = recent.concat(entries.slice(-CONFIG.RECENT_LIMIT).filter(function (e) { return !seen[e.row]; }));
  }
  recent.sort(function (a, b) {
    if (a.iso !== b.iso) return a.iso < b.iso ? 1 : -1;
    return b.row - a.row;
  });

  const monthList = Object.keys(months).sort().reverse().map(function (k) { return months[k]; });
  const tripList = Object.keys(trips)
    .map(function (k) { return trips[k]; })
    .sort(function (a, b) { return (a.to || "") < (b.to || "") ? 1 : -1; })
    .slice(0, CONFIG.TRIP_LIMIT);

  function topList(counts) {
    return Object.keys(counts)
      .map(function (k) { return { position: k, count: counts[k] }; })
      .sort(function (a, b) { return b.count - a.count; })
      .slice(0, CONFIG.SUGGESTION_LIMIT);
  }

  return {
    success: true,
    version: CONFIG.VERSION,
    generatedAt: new Date().toISOString(),
    types: CONFIG.TYPES,
    features: FEATURES,
    tripSettlements: readTripSettlements(),
    totalRows: entries.length,
    recentFrom: recentCutoffIso,
    entries: recent,
    openCards: entries.filter(function (e) { return e.card && !e.cardIso; }),
    months: monthList,
    trips: tripList,
    suggestions: {
      "Familie": topList(suggestionCounts["Familie"]),
      "Persönlich": topList(suggestionCounts["Persönlich"]),
      "Reise": topList(suggestionCounts["Reise"]),
      "Anschaffung": topList(suggestionCounts["Anschaffung"])
    }
  };
}

function serializeEntry(entry, row, tz) {
  tz = tz || SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
  const d = entry.date;
  return {
    id: entry.id || null,
    row: row,
    position: entry.position,
    amount: entry.amount,
    date: d ? Utilities.formatDate(d, tz, "dd.MM.yyyy") : "",
    iso: d ? Utilities.formatDate(d, tz, "yyyy-MM-dd") : "",
    paidBy: entry.paidBy,
    comment: entry.comment,
    type: entry.type,
    trip: entry.trip || "",
    special: !!entry.special,
    topf: !!entry.topf,
    bar: !!entry.bar,
    card: !!entry.card,
    cardDate: entry.card && entry.cardDate ? Utilities.formatDate(entry.cardDate, tz, "dd.MM.yyyy") : "",
    cardIso: entry.card && entry.cardDate ? Utilities.formatDate(entry.cardDate, tz, "yyyy-MM-dd") : ""
  };
}

/* ------------------------------------------------------------------ */
/*  Hilfsfunktionen                                                    */
/* ------------------------------------------------------------------ */
function round2(n) { return Math.round(n * 100) / 100; }

function isTokenRequired() {
  return !!(CONFIG.SECRET_TOKEN && CONFIG.SECRET_TOKEN.trim() !== "");
}

function isAuthorized(token) {
  if (!isTokenRequired()) return true;
  return String(token || "") === CONFIG.SECRET_TOKEN;
}

function isPrivateAuthorized(ptoken) {
  const t = String(CONFIG.PRIVATE_TOKEN || "").trim();
  if (t && t.indexOf("HIER_") !== 0) return String(ptoken || "") === t;
  // Kein eigenes Privat-Token gesetzt: normales Token genügt (nur, wenn eins gesetzt ist)
  return isTokenRequired() && isAuthorized(ptoken);
}

/** Offener Ausgleich je Reise aus „Dashboard Reisen“ (+ = Sonja schuldet Sascha). 5 Min. gecacht. */
function readTripSettlements() {
  const id = String(CONFIG.REISEN_ID || "").trim();
  if (!id || id.indexOf("HIER_") === 0) return null;
  const cache = CacheService.getScriptCache();
  const hit = cache.get("trip_settle");
  if (hit) { try { return JSON.parse(hit); } catch (e) { /* neu lesen */ } }
  try {
    const sheet = SpreadsheetApp.openById(id).getSheetByName("Dashboard Reisen");
    if (!sheet) return null;
    const vals = sheet.getRange(1, 1, Math.min(sheet.getLastRow(), 80), 6).getValues();
    let headerRow = -1, colName = 0, colOpen = -1;
    for (let r = 0; r < vals.length && headerRow < 0; r++) {
      const row = vals[r].map(function (v) { return String(v || "").toLowerCase(); });
      if (row[0] === "reise") {
        for (let c = 0; c < row.length; c++) if (row[c].indexOf("ausgleich offen") === 0) colOpen = c;
        if (colOpen >= 0) headerRow = r;
      }
    }
    if (headerRow < 0) return null;
    const out = {};
    for (let r = headerRow + 1; r < vals.length; r++) {
      const name = String(vals[r][colName] || "").trim();
      if (!name) continue;
      if (name.toLowerCase().indexOf("summe") === 0) break;
      out[name] = planNum(vals[r][colOpen]);
    }
    cache.put("trip_settle", JSON.stringify(out), 300);
    return out;
  } catch (err) {
    return null; // Reise-Ausgleich ist optional – App rechnet dann selbst
  }
}

/* ------------------------------------------------------------------ */
/*  Finanzplan (privates Sheet, nur mit PRIVATE_TOKEN)                 */
/* ------------------------------------------------------------------ */
/** Liest einen Wert aus dem Blatt Einstellungen über die Beschriftung in Spalte A (Präfix, ohne Beachtung der Groß-/Kleinschreibung). */
function ein0(ss, prefix) {
  const sheet = findSheet(ss, "Einstellungen");
  if (!sheet) return "";
  const v = sheet.getRange(1, 1, 20, 2).getValues();
  for (let i = 0; i < v.length; i++) {
    if (String(v[i][0] || "").toLowerCase().indexOf(prefix.toLowerCase()) === 0) return v[i][1];
  }
  return "";
}

function planNum(v) {
  if (typeof v === "number") return round2(v);
  const n = parseAmount(v);
  return isNaN(n) ? 0 : n;
}

/** Sucht in einer Spalte die erste Zeile, deren Text mit einem der Präfixe beginnt, und liefert den Wert daneben. */
function findByLabel(values, labelCol, valueCol, prefixes) {
  for (let i = 0; i < values.length; i++) {
    const label = String(values[i][labelCol] || "").replace(/^[−\-＋+\s]+/, "").trim().toLowerCase();
    // Zeilen ohne Wert (z. B. Überschriften wie „Alltagspuffer & Anschaffungen“) überspringen
    if (values[i][valueCol] === "" || values[i][valueCol] == null) continue;
    for (let j = 0; j < prefixes.length; j++) {
      if (label.indexOf(prefixes[j].toLowerCase()) === 0) return planNum(values[i][valueCol]);
    }
  }
  return null;
}

/** Findet einen Reiter im Finanzplan auch dann, wenn dem Namen ein Emoji vorangestellt ist (z. B. "🟠 Monate"). */
function findSheet(ss, name) {
  const exact = ss.getSheetByName(name);
  if (exact) return exact;
  return ss.getSheets().filter(function (s) {
    return s.getName().replace(/^[^A-Za-zÄÖÜäöüß]+/, "").trim() === name;
  })[0] || null;
}

function buildPlanResponse() {
  const ss = SpreadsheetApp.openById(CONFIG.FINANZPLAN_ID);
  const tz = ss.getSpreadsheetTimeZone();
  const sh = function (name) {
    const x = findSheet(ss, name);
    if (!x) throw new Error('Blatt "' + name + '" im Finanzplan nicht gefunden.');
    return x;
  };

  // Monatswerte – Spalten über die Überschriften in Zeile 5 finden (robust gegen neue Spalten)
  const mSheet = sh("Monate");
  const mVals = mSheet.getRange(5, 1, Math.max(mSheet.getLastRow() - 4, 1), mSheet.getLastColumn()).getValues();
  const head = mVals[0].map(function (h) { return String(h || "").toLowerCase(); });
  const col = function () {
    for (let a = 0; a < arguments.length; a++) {
      for (let i = 0; i < head.length; i++) if (head[i].indexOf(arguments[a]) === 0) return i;
    }
    return -1;
  };
  const C = {
    sparrate: col("topf einzahlung"), entnahmen: col("entnahmen gesamt"), ungeplant: col("davon ungeplant"),
    netto: col("netto im topf"), topf: col("topf-stand"), sonstige: col("persönlich laufend", "sonstige anschaffungen"),
    gemeinsam: col("gem. sonderzahlungen", "gem. anschaffungen"), kleidung: col("kleidung"), bargeld: col("bargeld"),
    lebensmittel: col("lebensmittel"), etf: col("etf"), extra: col("extra-einzahlungen"),
    herkunft: col("herkunft"), sonder: col("persönlich sonderausgaben", "sonderausgaben"),
    zusatz: col("zusatzeinnahmen gesamt"), topfBezahlt: col("aus topf bezahlt"),
    gehalt: col("gehaltseingang"), start: col("start budgetmonat"), ende: col("ende budgetmonat"),
    ausgleich: col("ausgleich von sonja"), kontoVor: col("kontostand giro vor gehaltseingang")
  };
  const now = new Date();
  const isDate = function (v) { return Object.prototype.toString.call(v) === "[object Date]" && !isNaN(v); };
  const isoOf = function (v) { return isDate(v) ? Utilities.formatDate(v, tz, "yyyy-MM-dd") : ""; };

  // Laufender Budgetmonat: Monat, den das zuletzt eingegangene Gehalt bezahlt (Einstellungen, berechnet im Sheet).
  // Fallback ohne die Einstellung: Kalendermonat (Verhalten bis v3.22).
  const einAll = sh("Einstellungen").getRange(1, 1, Math.max(sh("Einstellungen").getLastRow(), 1), 2).getValues();
  let nowKey = Utilities.formatDate(now, tz, "yyyy-MM");
  let defaultDay = null;
  for (let i = 0; i < einAll.length; i++) {
    const lbl = String(einAll[i][0] || "").toLowerCase();
    if (lbl.indexOf("laufender budgetmonat") === 0) {
      const v = einAll[i][1];
      if (isDate(v)) nowKey = Utilities.formatDate(v, tz, "yyyy-MM");
      else if (/^\d{4}-\d{2}$/.test(String(v).trim())) nowKey = String(v).trim();
    }
    if (lbl.indexOf("budgetmonat: standard-gehaltstag") === 0 && typeof einAll[i][1] === "number") defaultDay = einAll[i][1];
  }
  const months = [];
  const konto = function (row) {
    const v = C.kontoVor >= 0 && row < mVals.length ? mVals[row][C.kontoVor] : "";
    return typeof v === "number" ? round2(v) : null;
  };
  for (let r = 1; r < mVals.length; r++) {
    const a = mVals[r][0];
    let key = "";
    if (Object.prototype.toString.call(a) === "[object Date]" && !isNaN(a)) key = Utilities.formatDate(a, tz, "yyyy-MM");
    else if (/^\d{4}-\d{2}$/.test(String(a).trim())) key = String(a).trim();
    if (!key || key > nowKey) continue;
    const g = function (k) { return C[k] >= 0 ? mVals[r][C[k]] : ""; };
    const sparrateRaw = g("sparrate");
    months.push({
      month: key,
      start: isoOf(g("start")), end: isoOf(g("ende")), gehalt: isDate(g("gehalt")),
      sparrate: planNum(sparrateRaw),
      hasSparrate: sparrateRaw !== "" && sparrateRaw !== null,
      extra: planNum(g("extra")), herkunft: String(g("herkunft") || ""),
      entnahmen: planNum(g("entnahmen")), ungeplant: planNum(g("ungeplant")),
      netto: planNum(g("netto")), topf: g("topf") === "" ? null : planNum(g("topf")),
      sonstige: planNum(g("sonstige")), sonder: planNum(g("sonder")), gemeinsam: planNum(g("gemeinsam")),
      kleidung: planNum(g("kleidung")), bargeld: planNum(g("bargeld")),
      lebensmittel: planNum(g("lebensmittel")), etf: planNum(g("etf")),
      zusatz: planNum(g("zusatz")), topfBezahlt: planNum(g("topfBezahlt")),
      ausgleich: planNum(g("ausgleich")),
      kontoVor: konto(r), kontoNach: konto(r + 1) // kontoNach = Kontostand vor dem nächsten Gehalt (Zeile des Folgemonats)
    });
  }

  // Monatsbilanz und Topf-Block aus der Fixkostenübersicht (über die Beschriftungen)
  const fx = sh("Sascha Monats-Fixkostenübersicht").getRange(1, 1, 30, 7).getValues();
  const plan = {
    netto: findByLabel(fx, 0, 1, ["Nettogehalt"]),
    kindergeld: findByLabel(fx, 0, 1, ["Kindergeld"]),
    fixkosten: findByLabel(fx, 0, 1, ["Laufende Fixkosten"]),
    familie: findByLabel(fx, 0, 1, ["Variable Familienkosten"]),
    alltag: findByLabel(fx, 0, 1, ["Ø Persönlich Alltag (3", "Ø Persönlich ohne Sonderausgaben", "Ø persönliche Alltagskosten", "Ø persönliche variable"]),
    freiraum: findByLabel(fx, 0, 1, ["Alltagspuffer pro Monat", "Freiraum pro Monat"]),
    anschaffungenSchnitt: findByLabel(fx, 0, 1, ["Ø Anschaffungen pro Monat", "Zum Vergleich"]),
    restpuffer: findByLabel(fx, 0, 1, ["Restpuffer nach Anschaffungen"]),
    ruecklage: findByLabel(fx, 3, 6, ["Rücklage pro Monat"]),
    sparrate: findByLabel(fx, 3, 6, ["Sparrate Topf"]),
    reisebudget: findByLabel(fx, 3, 6, ["Reisebudget"]),
    topfRest: findByLabel(fx, 3, 6, ["Topf-Rest für Anschaffungen"])
  };
  const cur = months.filter(function (m) { return m.month === nowKey; })[0];
  plan.budget = { current: nowKey, start: cur ? cur.start : "", end: cur ? cur.end : "", defaultDay: defaultDay };

  // Alltagspuffer (Ø 3 / 6 Monate) und Anschaffungen (Ø 6 / 12 Monate) aus dem Block ab Zeile 14.
  // Ab Zeile 14, damit „Alltagspuffer“ nicht die Zeile „Alltagspuffer pro Monat“ oben trifft.
  const blk = fx.slice(13);
  const puffer = {};
  [["m3", 1], ["m6", 2]].forEach(function (pair) {
    puffer[pair[0]] = {
      familie: findByLabel(blk, 0, pair[1], ["Ø Familie variabel"]),
      alltag: findByLabel(blk, 0, pair[1], ["Ø Persönlich Alltag"]),
      puffer: findByLabel(blk, 0, pair[1], ["Alltagspuffer"])
    };
  });
  plan.puffer = puffer.m3.puffer === null ? null : puffer;
  const anschaffungen = {};
  [["m6", 1], ["m12", 2]].forEach(function (pair) {
    anschaffungen[pair[0]] = {
      pers: findByLabel(blk, 0, pair[1], ["Ø persönliche Anschaffungen"]),
      gem: findByLabel(blk, 0, pair[1], ["Ø gemeinsame Anschaffungen"])
    };
  });
  plan.anschaffungen = anschaffungen.m6.pers === null ? null : anschaffungen;

  const ein = sh("Einstellungen").getRange(1, 1, 20, 2).getValues();
  const targets = {
    sonstige: findByLabel(ein, 0, 1, ["Budget Persönlich laufend", "Budget sonstige"]),
    sonstigeMax: findByLabel(ein, 0, 1, ["Obergrenze Persönlich laufend", "Obergrenze sonstige"]),
    lebensmittel: findByLabel(ein, 0, 1, ["Ziel Lebensmittel"]),
    bargeld: findByLabel(ein, 0, 1, ["Ziel Bargeld"])
  };

  // Spalte F „Monat (automatisch)“ in „Einzahlungen Topf“ und „Entnahmen Topf“ = Budgetmonat, sonst Kalendermonat
  const budgetMonth = function (bm, d) {
    return isDate(bm) ? Utilities.formatDate(bm, tz, "yyyy-MM")
      : (/^\d{4}-\d{2}$/.test(String(bm).trim()) ? String(bm).trim() : Utilities.formatDate(d, tz, "yyyy-MM"));
  };

  // Geparkte berufliche Reisekosten je Budgetmonat
  const rkMonths = {};
  const reisekosten = function (key) {
    if (!rkMonths[key]) rkMonths[key] = { einzahlung: 0, entnahme: 0 };
    return rkMonths[key];
  };
  const einzSheet = findSheet(ss, "Einzahlungen Topf");
  if (einzSheet && einzSheet.getLastRow() >= 5) {
    einzSheet.getRange(5, 1, einzSheet.getLastRow() - 4, 6).getValues().forEach(function (r) {
      const d = parseDateInput(r[0]);
      const amt = planNum(r[1]);
      if (!d || !amt) return;
      const ziel = String(r[4] || "").trim() || String(r[2] || "").trim(); // Ziel-Topf, sonst Quelle
      if (ziel === REISEKOSTEN_TOPF) reisekosten(budgetMonth(r[5], d)).einzahlung += amt;
    });
  }

  // Topf-Entnahmen der letzten 12 Monate
  const eSheet = (function () {
    try { return sh("Entnahmen Topf"); } catch (e) { return sh("Entnahmen"); } // Reiter heißt seit Dez. 2026 „Entnahmen Topf“
  })();
  const eLast = eSheet.getLastRow();
  const withdrawals = [];
  if (eLast >= 5) {
    const cutoff = new Date(now.getFullYear() - 1, now.getMonth(), 1);
    eSheet.getRange(5, 1, eLast - 4, 6).getValues().forEach(function (r) {
      const d = parseDateInput(r[0]);
      const amt = planNum(r[1]);
      if (!d || !amt) return;
      const month = budgetMonth(r[5], d);
      if (String(r[4] || "").trim() === REISEKOSTEN_TOPF) reisekosten(month).entnahme += amt; // vor der 12-Monats-Grenze, der Stand braucht alle
      if (d < cutoff) return;
      withdrawals.push({
        month: month,
        iso: Utilities.formatDate(d, tz, "yyyy-MM-dd"), date: Utilities.formatDate(d, tz, "dd.MM.yyyy"),
        amount: amt, purpose: String(r[2] || ""), planned: String(r[3] || "").toLowerCase() !== "nein", ref: String(r[4] || "")
      });
    });
    withdrawals.sort(function (a, b) { return a.iso < b.iso ? 1 : -1; });
  }

  // ---- Monatsabschluss pro Monat (gleiche Struktur und Rechenwege wie „Dashboard Finanzplan“) ----
  try {
    const person = String(sh("Einstellungen").getRange("B5").getValue() || "Sascha");
    const fxRows = sh("Sascha Monats-Fixkostenübersicht").getRange(30, 1, 51, 19).getValues();
    const fxSum = function (mIdx, catFn, payFn) {
      let t = 0;
      for (let i = 0; i < fxRows.length; i++) {
        const r = fxRows[i];
        if (!catFn(String(r[1] || ""), String(r[0] || "")) || !payFn(String(r[2] || ""))) continue;
        t += planNum(r[7 + mIdx]);
      }
      return round2(t);
    };
    const isMonthly = function (z) { return z === "Monatlich"; };
    const notMonthly = function (z) { return z !== "Monatlich"; };
    const qSheet = sh("Quelle Variable Kosten");
    const qLast = qSheet.getLastRow();
    const q = qLast >= 3 ? qSheet.getRange(3, 1, qLast - 2, Math.max(13, Math.min(16, qSheet.getLastColumn()))).getValues() : [];
    // Kreditkartenkäufe (Spalten O „Kreditkarte“, P „Abgebucht am“): am Ende des Budgetmonats noch nicht abgebucht
    const cards = q.filter(function (r) { return parseBool(r[14]) && String(r[3] || "") === person && isDate(r[2]) && planNum(r[1]); })
      .map(function (r) { return { iso: isoOf(r[2]), paid: isoOf(r[15]), amount: planNum(r[1]) }; });
    const karteOffen = function (m) {
      return round2(cards.reduce(function (t, c) {
        return m.end && c.iso <= m.end && (!c.paid || c.paid > m.end) ? t + c.amount : t;
      }, 0));
    };
    const buckets = {};
    const bk = function (key) {
      if (!buckets[key]) buckets[key] = { famVar: 0, famCat: {}, kaffee: 0, persAll: 0, persCat: {}, gem: 0, reise: 0, sonder: 0, ruecklage: 0, sonderTopf: 0, gemTopf: 0 };
      return buckets[key];
    };
    q.forEach(function (r) {
      const bm = r[9];
      if (Object.prototype.toString.call(bm) !== "[object Date]" || isNaN(bm)) return;
      const amt = planNum(r[1]);
      if (!amt) return;
      const key = Utilities.formatDate(bm, tz, "yyyy-MM");
      const typ = String(r[10] || ""), cat = String(r[11] || ""), payer = String(r[3] || "");
      const b = bk(key);
      if (typ === "Anschaffung") {
        if (r[12] === true || String(r[12]).toUpperCase() === "TRUE") b.gemTopf += amt; // Haken Aus Topf: Anschaffung komplett aus dem Topf
        else b.gem += amt;
        return;
      }
      if (payer !== person) return;
      if (typ === "Familie") { b.famVar += amt; b.famCat[cat] = (b.famCat[cat] || 0) + amt; b.kaffee += planNum(r[13]) || 0; } // Spalte N: Kaffee
      else if (typ === "Reise") { b.reise += amt; }
      else if (typ === "Persönlich") {
        b.persAll += amt;
        if (cat === "Sonder") b.sonder += amt;
        else if (cat === "Rücklage") {
          b.ruecklage += amt;
          if (r[8] === true || String(r[8]).toUpperCase() === "TRUE") b.sonderTopf += amt; // ⭐ mit Haken Aus Topf
        }
        else b.persCat[cat] = (b.persCat[cat] || 0) + amt;
      }
    });
    const bez = {};
    withdrawals.forEach(function (w) {
      const k = w.month || w.iso.slice(0, 7);
      if (!bez[k]) bez[k] = { reise: 0, ansch: 0, sonder: 0 };
      if (w.ref === "Reise") bez[k].reise += w.amount;
      else if (w.ref === "Anschaffung" || w.ref === "Sonstiges") bez[k].ansch += w.amount;
      else if (w.ref === "Sonderzahlung") bez[k].sonder += w.amount;
    });
    let split = null;
    let zufluss = null;
    try {
      const ta = sh("Topf-Aufteilung").getRange(1, 1, 10, 5).getValues();
      for (let i = 0; i < ta.length; i++) {
        const lbl = String(ta[i][0] || "");
        if (lbl.indexOf("Stand laufender Monat") === 0) split = { reise: planNum(ta[i][1]), ansch: planNum(ta[i][2]), ruecklage: planNum(ta[i][3]) };
        if (lbl.indexOf("Monatlicher Zufluss") === 0) zufluss = planNum(ta[i][2]); // Spalte „Anschaffungen & Sonstiges“
      }
    } catch (e) { /* Topf-Aufteilung optional */ }
    // Stand der geparkten Reisekosten laut „Topf-Aufteilung“ (enthält auch Umbuchungen). Monate ohne Sparrate sind dort leer.
    const rkSheet = {};
    try {
      const taSheet = sh("Topf-Aufteilung");
      const ta = taSheet.getRange(8, 1, Math.max(taSheet.getLastRow() - 7, 2), taSheet.getLastColumn()).getValues();
      const first = ta[0].findIndex(function (h) { return String(h || "").trim().toLowerCase() === REISEKOSTEN_TOPF.toLowerCase(); });
      const cStand = first < 0 ? -1 : ta[1].findIndex(function (h, i) { return i >= first && String(h || "").indexOf("Stand") === 0; });
      if (cStand >= 0) ta.slice(2).forEach(function (r) {
        if (isDate(r[0]) && typeof r[cStand] === "number") rkSheet[Utilities.formatDate(r[0], tz, "yyyy-MM")] = r[cStand];
      });
    } catch (e) { /* Topf-Aufteilung optional */ }
    // Letzter Stand aus dem Sheet plus alle späteren Buchungen bis zum Monat
    const rkStand = function (key) {
      const base = Object.keys(rkSheet).filter(function (k) { return k <= key; }).sort().pop() || "";
      return round2(Object.keys(rkMonths).reduce(function (t, k) {
        return k > base && k <= key ? t + rkMonths[k].einzahlung - rkMonths[k].entnahme : t;
      }, base ? rkSheet[base] : 0));
    };
    // Gemeinsame Sonderzahlungen ohne Anschaffungen (z. B. BK-Abrechnung), von mir bezahlt, Zahlungsdatum im Budgetmonat
    const sonderZahlungen = [];
    const szSheet = findSheet(ss, "Gemeinsame Sonderzahlungen");
    if (szSheet && szSheet.getLastRow() >= 6) {
      const sz = szSheet.getRange(5, 1, szSheet.getLastRow() - 4, szSheet.getLastColumn()).getValues();
      const szCol = function (label) {
        return sz[0].findIndex(function (h) { return String(h || "").toLowerCase().indexOf(label) === 0; });
      };
      const cArt = szCol("art"), cPayer = szCol("bezahlt von");
      const pairs = [[szCol("anzahlung (€)"), szCol("anzahlung am")], [szCol("rest- oder einmalzahlung"), szCol("rest am")]];
      sz.slice(1).forEach(function (r) {
        if (cArt < 0 || cPayer < 0 || r[cPayer] !== person || r[cArt] === "Anschaffung") return;
        pairs.forEach(function (p) {
          if (p[0] >= 0 && p[1] >= 0 && typeof r[p[0]] === "number" && isDate(r[p[1]])) sonderZahlungen.push({ iso: isoOf(r[p[1]]), amount: r[p[0]] });
        });
      });
    }
    const einnahmen = round2((plan.netto || 0) + (plan.kindergeld || 0));
    months.forEach(function (m) {
      const mi = Number(m.month.slice(5, 7)) - 1;
      const b = bk(m.month);
      const famFix = fxSum(mi, function (c) { return c === "Familie"; }, isMonthly);
      const eigFix = fxSum(mi, function (c) { return c !== "Familie" && c !== "Variabel" && c !== "Sparen"; }, isMonthly);
      const auto = fxSum(mi, function (c) { return c === "Auto"; }, isMonthly);
      const vers = fxSum(mi, function (c) { return c === "Versicherung"; }, isMonthly);
      const abos = fxSum(mi, function (c) { return c === "Abos"; }, isMonthly);
      const planTopf = fxSum(mi, function (c, a) { return c === "Sparen" && /tagesgeld/i.test(a); }, function () { return true; });
      const etf = fxSum(mi, function (c, a) { return c === "Sparen" && /etf/i.test(a); }, function () { return true; });
      const sparTopf = m.hasSparrate ? m.sparrate : planTopf;
      const nichtMonatlich = fxSum(mi, function (c) { return c !== "Variabel" && c !== "Sparen"; }, notMonthly);
      const summeFix = round2(famFix + eigFix + sparTopf + etf);
      const frei = round2(einnahmen - summeFix);
      const famRest = function (names) { return round2(b.famVar - names.reduce(function (a, n) { return a + (b.famCat[n] || 0); }, 0)); };
      const fc = b.famCat, pc = b.persCat;
      const persAlltag = round2(b.persAll - b.sonder - b.ruecklage);
      const alltag = round2(b.famVar + persAlltag);
      const bilanzVor = round2(frei - alltag);
      const gem = round2(b.gem / 2);
      const gemTopf = round2(b.gemTopf / 2);
      const bilanz = round2(bilanzVor - gem - b.sonder); // Reisen kommen aus dem Topf, siehe ausTopf
      const gemSonder = round2(sonderZahlungen.reduce(function (t, z) {
        return m.start && m.end && z.iso >= m.start && z.iso <= m.end ? t + z.amount : t;
      }, 0));
      const ruecklageFix = round2(b.ruecklage - b.sonderTopf);
      const ausTopf = round2(nichtMonatlich + b.sonderTopf + ruecklageFix + b.gemTopf + gemSonder + b.reise);
      const rk = rkMonths[m.month] || { einzahlung: 0, entnahme: 0 };
      const rkNetto = round2(rk.einzahlung - rk.entnahme); // Erstattung und Abbuchung laufen nur durch, wie Dashboard Zeile 78
      const veraenderung = round2(bilanz + (m.zusatz || 0) + (m.entnahmen || 0) - (m.extra || 0) - ausTopf + (m.ausgleich || 0) + rkNetto);
      const kontoRechnerisch = m.kontoVor ? round2(m.kontoVor + veraenderung) : null;
      const be = bez[m.month] || { reise: 0, ansch: 0, sonder: 0 };
      m.stmt = {
        einnahmen: { netto: plan.netto || 0, kindergeld: plan.kindergeld || 0, summe: einnahmen, zusatz: m.zusatz || 0 },
        fix: { familie: famFix, eigene: eigFix, auto: auto, versicherung: vers, abos: abos, sonstiges: round2(eigFix - auto - vers - abos),
          sparTopf: sparTopf, sparTopfIst: !!m.hasSparrate, etf: etf, summe: summeFix, frei: frei, nichtMonatlich: nichtMonatlich },
        famVar: { summe: round2(b.famVar), lebensmittel: round2(fc["Lebensmittel"] || 0), gastro: round2(fc["Gastro & Ausgehen"] || 0),
          drogerie: round2(fc["Drogerie & Gesundheit"] || 0), kleidung: round2(fc["Kleidung"] || 0), spende: round2(fc["Spende"] || 0),
          sonstiges: famRest(["Lebensmittel", "Gastro & Ausgehen", "Drogerie & Gesundheit", "Kleidung", "Spende"]), kaffee: round2(b.kaffee) },
        pers: { summe: persAlltag, bargeld: round2(pc["Bargeld"] || 0), kleidung: round2(pc["Kleidung"] || 0), gastro: round2(pc["Gastro & Ausgehen"] || 0),
          drogerie: round2(pc["Drogerie & Gesundheit"] || 0), spende: round2(pc["Spende"] || 0),
          sonstiges: round2(persAlltag - (pc["Bargeld"] || 0) - (pc["Kleidung"] || 0) - (pc["Gastro & Ausgehen"] || 0) - (pc["Drogerie & Gesundheit"] || 0) - (pc["Spende"] || 0)) },
        alltag: alltag, bilanzVor: bilanzVor, gemeinsam: gem, gemeinsamTopf: gemTopf, sonder: round2(b.sonder), reisen: round2(b.reise),
        bilanz: bilanz, ruecklage: round2(b.ruecklage), sonderTopf: round2(b.sonderTopf), ruecklageFix: ruecklageFix,
        karteOffen: karteOffen(m),
        topf: { sparrate: sparTopf, extra: m.extra || 0, herkunft: m.herkunft || "", entnahmen: m.entnahmen || 0,
          reise: round2(be.reise), anschaffung: round2(be.ansch), sonderzahlung: round2(be.sonder), ungeplant: m.ungeplant || 0,
          reisekosten: { einzahlung: round2(rk.einzahlung), entnahme: round2(rk.entnahme), stand: rkStand(m.month) },
          netto: m.netto, stand: m.topf, split: m.month === nowKey ? split : null },
        giro: { bilanz: bilanz, zusatz: m.zusatz || 0, entnahmen: m.entnahmen || 0, extra: m.extra || 0,
          ausTopf: { summe: ausTopf, fixkosten: nichtMonatlich, sonder: round2(b.sonderTopf), ruecklage: ruecklageFix,
            gemeinsam: round2(b.gemTopf), sonderzahlungen: gemSonder, reisen: round2(b.reise) },
          ausgleich: m.ausgleich || 0, reisekosten: rkNetto, veraenderung: veraenderung,
          kontoVor: m.kontoVor, kontoRechnerisch: kontoRechnerisch, kontoNach: m.kontoNach,
          abweichung: kontoRechnerisch !== null && m.kontoNach !== null ? round2(m.kontoNach - kontoRechnerisch) : null }
      };
    });
    // Anschaffungen aus dem Topf: Ø der letzten 12 Monate inkl. laufendem Monat (wie „Dashboard Sascha“ K4:M6)
    let sumTopf = 0, sumGemTopf = 0;
    const nowY = Number(nowKey.slice(0, 4)), nowM = Number(nowKey.slice(5, 7)) - 1;
    for (let i = 0; i < 12; i++) {
      const k = Utilities.formatDate(new Date(nowY, nowM - i, 1, 12), tz, "yyyy-MM");
      sumTopf += buckets[k] ? buckets[k].sonderTopf : 0;
      sumGemTopf += buckets[k] ? buckets[k].gemTopf / 2 : 0;
    }
    const persSchnitt12 = round2(sumTopf / 12), gemSchnitt12 = round2(sumGemTopf / 12);
    const schnitt12 = round2(persSchnitt12 + gemSchnitt12);
    plan.anschaffungenTopf = {
      schnitt12: schnitt12, persSchnitt12: persSchnitt12, gemSchnitt12: gemSchnitt12, zufluss: zufluss,
      rest: zufluss === null ? null : round2(zufluss - schnitt12),
      aktuellerMonat: round2((buckets[nowKey] || { sonderTopf: 0, gemTopf: 0 }).sonderTopf + ((buckets[nowKey] || { gemTopf: 0 }).gemTopf / 2))
    };
  } catch (e) {
    Logger.log("Monatsabschluss nicht berechnet: " + e);
  }

  const gemSheet = findSheet(ss, "Gemeinsame Sonderzahlungen") || findSheet(ss, "Gemeinsame Anschaffungen");
  let saldoSonja = 0;
  if (gemSheet) {
    const top = gemSheet.getRange(1, 1, 4, 6).getValues();
    for (let r = 0; r < top.length; r++) {
      if (String(top[r][0] || "").toLowerCase().indexOf("saldo gesamt") === 0) {
        for (let c = 1; c < top[r].length; c++) {
          if (typeof top[r][c] === "number") { saldoSonja = round2(top[r][c]); break; }
        }
        break;
      }
    }
  }

  return { success: true, version: CONFIG.VERSION, generatedAt: new Date().toISOString(),
    months: months, plan: plan, targets: targets, withdrawals: withdrawals, saldoSonja: saldoSonja };
}

function getSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = spreadsheet.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) throw new Error('Tabellenblatt "' + CONFIG.SHEET_NAME + '" nicht gefunden.');
  return sheet;
}

function createJsonResponse(obj) {
  const output = ContentService.createTextOutput(JSON.stringify(obj));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

/**
 * Einmal im Apps-Script-Editor ausführen: erlaubt den Zugriff auf das Finanzplan-Sheet
 * und zeigt, ob alle Werte gefunden werden. Liest nur, schreibt nichts.
 */
function testFinanzplan() {
  const res = buildPlanResponse();
  Logger.log("Monate: " + res.months.map(function (m) { return m.month + " (" + m.start + "–" + m.end + ")"; }).join(", "));
  Logger.log("Budgetmonat: " + JSON.stringify(res.plan.budget));
  Logger.log("Plan: " + JSON.stringify(res.plan));
  Logger.log("Ziele: " + JSON.stringify(res.targets));
  Logger.log("Entnahmen (12 Mon.): " + res.withdrawals.length + " · Saldo Sonja: " + res.saldoSonja);
}

/**
 * Manueller Test im Apps-Script-Editor (Funktion auswählen ➔ Ausführen).
 * Liest nur, schreibt nichts.
 */
function testReadData() {
  const res = buildDataResponse();
  Logger.log("Einträge: " + res.totalRows);
  Logger.log("Letzter Monat: " + JSON.stringify(res.months[0]));
  Logger.log("Top-Vorschläge Familie: " + JSON.stringify(res.suggestions["Familie"].slice(0, 10)));
  Logger.log("Reisen: " + JSON.stringify(res.trips));
  Logger.log("Backend-Version: " + res.version);
  Logger.log("Einträge ohne ID: " + res.entries.filter(function (e) { return !e.id; }).length + " (von " + res.entries.length + " im Verlauf)");
}
