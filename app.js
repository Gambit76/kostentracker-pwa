/**
 * Kostentracker PWA - Client Logic
 *
 * Neu in v3.39: Die Sparrate zählt im Topf erst, wenn sie im Finanzplan (Blatt Monate) eingetragen ist, vorher steht dort 0.
 *   Der Hinweis aus v3.38 „enthält schon die Sparrate“ entfällt. Kein Backend-Update nötig.
 * Neu in v3.38: „Netto im Topf“ ohne die geparkten beruflichen Reisekosten, wie „Dashboard Finanzplan“ Zeile 61. Hinweis am
 *   Topf-Stand, solange die Sparrate schon eingerechnet, aber noch nicht abgebucht ist (vor dem 1.). Kein Backend-Update nötig.
 * Neu in v3.37: Reisen kommen aus dem Topf und zählen in der Finanzplan-Karte nicht mehr in die Monatsbilanz. Sie stehen als
 *   Info darunter und beim Girokonto unter „Aus dem Topf bezahlt“; „Veränderung Girokonto“ bleibt gleich. Kein Backend-Update nötig.
 * Neu in v3.36: Haken „💳 Kreditkarte“ bei allen Typen (Spalten L/M im Sheet). Der Kauf steht sofort mit Kaufdatum im Verlauf,
 *   zählt im Finanzplan aber erst im Budgetmonat der Abbuchung. Liste „Offene Kreditkartenkäufe“ im Verlauf: Käufe auswählen,
 *   Abbuchungsdatum eintragen, fertig. Monatssummen und Reisen bleiben beim Kaufdatum. Erscheint erst mit Backend v3.31.
 * Neu in v3.35: Einheitliche Reihenfolge beim Erfassen: Wofür, Datum, dann die Haken („Persönliche Anschaffung“ steht jetzt
 *   direkt über „Bar bezahlt“). Kein Backend-Update nötig.
 * Neu in v3.34: Girokonto zeigt berufliche Reisekosten in zwei Zeilen (Erstattung der Firma, Kreditkarte) direkt unter den
 *   Extra-Einzahlungen, wie „Dashboard Finanzplan“ Zeilen 71 und 72. Kein Backend-Update nötig (ab v3.30).
 * Neu in v3.33: Topf-Kategorie „Rücklage berufliche Reisekosten“ in der Finanzplan-Karte: Einzahlung, Entnahme und geparkter
 *   Stand im Topf-Block, „Berufliche Reisekosten (durchlaufend)“ beim Girokonto. Braucht Backend v3.30; mit älterem wie bisher.
 * Neu in v3.32: Haken „💶 Bar bezahlt“ bei allen Typen (Spalte K im Sheet), auch im Bearbeiten-Dialog. Bar bezahlte Einträge
 *   zählen nicht in Monatssummen und Finanzplan (die Bargeld-Abhebung zählt schon), nur als Info-Zeile. Reise-Summen
 *   enthalten sie weiter. Erscheint erst, wenn das Backend v3.29 läuft (features enthält "bar").
 * Neu in v3.31: Im Sheet „Reisen“ (Reiter „Reise anlegen“) angelegte Reisen stehen sofort in der Reise-Auswahl, auch ohne
 *   Ausgaben. Kein Backend-Update nötig (Namen kommen aus tripSettlements).
 * Neu in v3.30: „Girokonto, rechnerisch“ wie im Dashboard Finanzplan: Block „Aus dem Topf bezahlt“, Ausgleich von Sonja und
 *   Kontostand. Braucht Backend v3.26; mit älterem Backend wie bisher.
 * Neu in v3.29: Haken „Aus Topf bezahlt“ entfernt. Die App setzt ihn selbst: ⭐ Persönliche Anschaffung und „Gemeinsam
 *   einmalig“ kommen immer aus dem Topf, Persönlich ohne ⭐ ist Alltag. Beim Bearbeiten bleibt der gespeicherte Wert alter
 *   Einträge erhalten, solange Typ und ⭐ gleich bleiben. Kein Backend-Update nötig.
 * Neu in v3.28: Kennzahl „Echter Freiraum“ aus v3.27 wieder entfernt (zählte den Topf-Zufluss als Freiraum).
 *   Laufender Spielraum = Restpuffer, Topf-Entwicklung = Block „Anschaffungen aus dem Topf“. Kein Backend-Update nötig.
 * Neu in v3.26: Versionsnummer dezent im Kopf neben dem Zahnrad (aus APP_VERSION), wie in Trainingslog/Ernährungslog.
 *   Kein Backend-Update nötig.
 * Neu in v3.25: Finanzplan-Karte zeigt unter „davon Lebensmittel“ den Kaffee-Anteil (Happycoffee oder Betrag im Kommentar,
 *   z. B. „Kaffee 8,99“). Braucht Backend v3.25; mit älterem Backend fehlt nur die Zeile.
 * Neu in v3.24: Topf-Entnahmen erscheinen in der Finanzplan-Karte im Budgetmonat (aus dem Finanzplan), nicht mehr im
 *   Kalendermonat des Datums. Braucht Backend v3.24; mit älterem Backend wie bisher.
 * Neu in v3.23: Budgetmonat = Gehaltszyklus. Die Finanzplan-Karte zeigt den Zeitraum des Budgetmonats (Gehaltseingang bis
 *   Tag vor dem nächsten Gehalt, aus dem Finanzplan „Monate“) und markiert den laufenden Budgetmonat. Nach dem Gehaltseingang
 *   lässt sich schon der neue Monat wählen (Knopf „Zum laufenden Budgetmonat“). Familien-Karten bleiben im Kalendermonat.
 *   Braucht Backend v3.23; mit älterem Backend bleibt alles wie in v3.22.
 * Neu in v3.22: Haken „🪣 Aus Topf bezahlt“ auch bei Typ „Gemeinsam einmalig“ (Anschaffung, ganz oder gar nicht). Solche Käufe
 *   (mein Anteil ½) stehen in der Finanzplan-Karte unter der Monatsbilanz und belasten sie nicht; der Block „Anschaffungen aus dem
 *   Topf“ zeigt persönlich + ½ gemeinsam. Braucht Backend v3.22; mit älterem Backend bleibt alles wie in v3.21.
 * Neu in v3.21: Finanzplan-Karte wie Dashboard Finanzplan und Dashboard Sascha (Stand 09.12.2026): ⭐ Anschaffungen aus dem Topf bezahlt
 *   und Rücklage-Fixkosten getrennt ausgewiesen, neuer Block „Anschaffungen aus dem Topf“ (Ø 12 Mon. gegen Topf-Zufluss).
 *   Braucht Backend v3.21; mit älterem Backend zeigt die Karte wie bisher eine Sammelzeile.
 * Neu in v3.17: Finanzplan-Karte zeigt Zusatzeinnahmen (Bonus usw.) und „Aus Topf bezahlt“; Namen wie im Sheet
 *   („Einzahlungen Topf“, „Entnahmen Topf“); Persönlich-Karte zeigt „davon 🪣 aus Topf“. Braucht Backend v3.18.
 * Neu in v3.16: Zweiter Haken „Aus Topf bezahlt“ (Spalte J im Sheet, nur Typ Persönlich), unabhängig von ⭐ Persönliche
 *   Anschaffung; erscheint erst, wenn das Backend v3.16 läuft (features enthält "topf")
 * Neu in v3.14: Durchschnittsmonat mit Alltagspuffer, Anschaffungen (Ø 6 / 12 Monate) und Restpuffer – gleiche Zahlen
 *   und Namen wie im Dashboard Sascha; „Sonderausgabe“ heißt jetzt „Anschaffung“ (⭐ Persönliche Anschaffung)
 * Neu in v3.13: Finanzplan-Karte mit Block „Spielraum für Sonderausgaben“ (Ø 3 und 6 Monate, Puffer)
 * Neu in v3.10: App-Standard – hell/dunkel nach Systemeinstellung, einheitliche Schrift und Farbvariablen,
 *   Einstellungen wie in Trainingslog/Ernährungslog; Versionsnummer nur noch in APP_VERSION (+ sw.js, index.html)
 * Neu in v3.9: Typ „Anschaffung“ heißt sichtbar „Gemeinsam einmalig“ (Anschaffung, BK-Abrechnung …);
 *   im Sheet bleibt der Wert „Anschaffung“
 * Neu in v3.8: Begriffe „Persönlich laufend“ und „⭐ Persönlich Sonderausgabe“
 * Neu in v3.7: Reisen zeigen den offenen Ausgleich aus dem Sheet „Reisen“ (inkl. Erstattungen);
 *   Privat-Token optional (ohne eigenes Token gilt das normale Token, wenn das Backend es erlaubt)
 * Neu in v3.6: Übersicht aufgeräumt – Karte „Finanzplan“ (privat, nur mit Privat-Token),
 *   Monatsabschluss und Obsidian-Kopierknöpfe entfernt
 *
 * Neu in v3.5: Haken "⭐ Sonderausgabe (einmalig)" bei Typ Persönlich (Spalte I im Sheet);
 *   erscheint erst, wenn das Backend v3.5 läuft (features enthält "special")
 *
 * Neu in v3.4: Euro-Icon; Setup-Link (URL + Token) per Zwischenablage einfügen
 *
 * Neu in v3.3:
 *  - Typ "Anschaffung" für gemeinsame Anschaffungen (Möbel, TV, Haushaltsgeräte):
 *    nicht im Ausgleich, aber je 50 % in den Monatskosten von Sascha und Sonja
 *    (erscheint erst, wenn das Backend v3.3 läuft)
 *
 * Neu in v3.2:
 *  - Einträge werden über eine feste ID (Spalte H) bearbeitet/gelöscht statt über die Zeilennummer
 *    (bei älterem Backend ohne ID weiterhin über die Zeilennummer)
 *
 * Neu in v3.1:
 *  - Typ "Reise" mit Reisename (Spalte G) – erscheint erst, wenn das Backend v3.1 läuft
 *  - Reisen-Saldo pro Reise inkl. 50/50-Ausgleich und Werten für die Obsidian-Reisenotiz
 *  - Monatsabschluss: Anschaffungen ≥ 100 € (persönlich), gemeinsame Anschaffungen (½), Kleidung, Bargeld, Lebensmittel als Obsidian-Properties zum Kopieren
 *
 * Neu in v3:
 *  - Typ-Umschalter Familie / Persönlich (Spalte F im Sheet)
 *  - Verlauf direkt aus dem Sheet inkl. Bearbeiten & Löschen
 *  - Monatsübersicht mit Ausgleich Sascha/Sonja und persönlichen Kosten
 *  - Positions-Vorschläge & Schnellwahl-Chips aus den echten Daten
 *  - Vereinheitlichung der Positionsnamen, robuster Betragsparser
 *  - Sicherheits-Token für alle Zugriffe, Doppelbuchungs-Schutz für die Offline-Warteschlange
 */

// Einzige Stelle für die App-Version in app.js. Bei jeder Änderung auch CACHE_NAME in sw.js
// und ?v= am app.js-Script-Tag in index.html/tracker.html hochzählen.
const APP_VERSION = '3.39';

document.addEventListener('DOMContentLoaded', () => {
  { const v = document.getElementById('app-version'); if (v) v.textContent = APP_VERSION; }
  { const h = document.getElementById('hdr-version'); if (h) h.textContent = 'v' + APP_VERSION; }
  const $ = (id) => document.getElementById(id);

  // ---------- Elements ----------
  const btnSascha = $('btn-sascha');
  const btnSonja = $('btn-sonja');
  const btnTypeFamily = $('btn-type-family');
  const btnTypePersonal = $('btn-type-personal');
  const btnTypeTrip = $('btn-type-trip');
  const btnTypeShared = $('btn-type-shared');
  const tripSelect = $('trip-select');
  const tripNewInput = $('trip-new-input');
  const typeHint = $('type-hint');
  const expenseForm = $('expense-form');
  const amountInput = $('amount-input');
  const positionInput = $('position-input');
  const chipsContainer = $('quick-chips');
  const suggestionList = $('position-suggestions');
  const dateInput = $('date-input');
  const btnToday = $('btn-today');
  const btnYesterday = $('btn-yesterday');
  const toggleCommentBtn = $('toggle-comment-btn');
  const commentBox = $('comment-box');
  const commentInput = $('comment-input');
  const commentIcon = $('comment-toggle-icon');
  const submitBtn = $('submit-btn');
  const btnSpinner = $('btn-spinner');
  const btnLabel = $('btn-label');
  const toast = $('toast');
  const toastIcon = $('toast-icon');
  const toastText = $('toast-text');
  const offlineBanner = $('offline-banner');
  const offlineMessage = $('offline-message');
  const syncNowBtn = $('sync-now-btn');
  const statusDot = $('status-dot');
  const connectionText = $('connection-text');

  // History
  const historyList = $('history-list');
  const historyNote = $('history-note');
  const historySearch = $('history-search');
  const historyRefreshBtn = $('history-refresh-btn');
  const filterTypeSeg = $('filter-type');
  const filterPayerSeg = $('filter-payer');

  // Summary
  const monthLabel = $('month-label');
  const monthPrev = $('month-prev');
  const monthNext = $('month-next');
  const summaryFamily = $('summary-family');
  const summaryPersonal = $('summary-personal');
  const summaryTrend = $('summary-trend');
  const summarySmall = $('summary-small');
  const summaryNote = $('summary-note');
  const planCard = $('plan-card');
  const summaryPlan = $('summary-plan');
  const tripsCard = $('trips-card');
  const summaryTrips = $('summary-trips');
  const sharedCard = $('shared-card');
  const summaryShared = $('summary-shared');

  // Edit dialog
  const editDialog = $('edit-dialog');
  const editAmount = $('edit-amount');
  const editPosition = $('edit-position');
  const editDate = $('edit-date');
  const editPayer = $('edit-payer');
  const editType = $('edit-type');
  const editComment = $('edit-comment');
  const editTripGroup = $('edit-trip-group');
  const editSpecialGroup = $('edit-special-group');
  const editSpecial = $('edit-special');
  const specialInput = $('special-input');
  const editBarGroup = $('edit-bar-group');
  const editBar = $('edit-bar');
  const barInput = $('bar-input');
  const kkInput = $('kk-input');
  const editKkGroup = $('edit-kk-group');
  const editKk = $('edit-kk');
  const editKkDateRow = $('edit-kk-date-row');
  const editKkDate = $('edit-kk-date');
  const kkCard = $('kk-card');
  const kkTotal = $('kk-total');
  const kkList = $('kk-list');
  const kkAllBtn = $('kk-all-btn');
  const kkDate = $('kk-date');
  const kkSaveBtn = $('kk-save-btn');
  const editTrip = $('edit-trip');
  const editTripSelect = $('edit-trip-select');
  const editTypeTripOption = $('edit-type-trip');
  const editTypeSharedOption = $('edit-type-shared');
  const editRowNote = $('edit-row-note');
  const editSaveBtn = $('edit-save-btn');
  const editDeleteBtn = $('edit-delete-btn');
  const closeEditBtn = $('close-edit-btn');

  // Settings
  const settingsDialog = $('settings-dialog');
  const openSettingsBtn = $('open-settings-btn');
  const closeSettingsBtn = $('close-settings-btn');
  const saveSettingsBtn = $('save-settings-btn');
  const testConnectionBtn = $('test-connection-btn');
  const cfgApiUrl = $('cfg-api-url');
  const cfgSecretToken = $('cfg-secret-token');
  const cfgPrivateToken = $('cfg-private-token');
  const shareLinkBtn = $('share-link-btn');
  const pasteClipboardBtn = $('paste-clipboard-btn');
  const forceReloadBtn = $('force-reload-btn');
  const recalcChipsBtn = $('recalc-chips-btn');

  // ---------- Storage helpers ----------
  const store = {
    get(key, fallback = null) {
      try {
        const v = localStorage.getItem(key);
        return v === null ? fallback : v;
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
    },
    getJSON(key, fallback) {
      try {
        const v = localStorage.getItem(key);
        return v ? JSON.parse(v) : fallback;
      } catch (e) { return fallback; }
    },
    setJSON(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
    }
  };

  // ---------- Auto-Setup via URL Parameters ----------
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const apiParam = urlParams.get('api');
    const tokenParam = urlParams.get('token');
    if (apiParam) {
      store.set('kostentracker_api_url', apiParam.trim());
      if (tokenParam !== null) store.set('kostentracker_secret_token', tokenParam.trim());
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  } catch (paramErr) {
    console.warn('URL params parsing failed:', paramErr);
  }

  // ---------- Constants ----------
  const TYPE_FAMILY = 'Familie';
  const TYPE_PERSONAL = 'Persönlich';
  const TYPE_TRIP = 'Reise';
  const TYPE_SHARED = 'Anschaffung';
  const ALL_TYPES = [TYPE_FAMILY, TYPE_PERSONAL, TYPE_TRIP, TYPE_SHARED];
  const NEW_TRIP = '__new__';
  const MONTH_NAMES = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const MONTH_SHORT = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
  const WEEKDAYS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

  const DEFAULT_CHIPS = {
    [TYPE_FAMILY]: ['Edeka', 'Rewe', 'Bäckerei', 'Edeka + Bäckerei', 'Kraus', 'Kleidung Kinder', 'Flaschenpost', 'Happycoffee', 'Baumarkt', 'Apotheke'],
    [TYPE_PERSONAL]: ['Mittagessen', 'Café', 'Tanken', 'Kleidung', 'Sport', 'Bücher', 'Geschenk', 'Parken', 'Friseur', 'Freizeit'],
    [TYPE_TRIP]: ['Flug', 'Unterkunft', 'Mietwagen', 'Restaurant', 'Supermarkt', 'Eintritt', 'Ausflug', 'Taxi', 'Parken', 'Souvenirs'],
    [TYPE_SHARED]: ['Möbel', 'TV', 'Elektrogerät', 'Haushaltsgerät', 'Küche', 'Garten', 'Lampe', 'Teppich', 'IKEA', 'Bauhaus']
  };
  // Immer als erster Schnellwahl-Chip (unabhängig von der Häufigkeit im Sheet)
  const PINNED_CHIPS = {
    [TYPE_PERSONAL]: ['Bargeld']
  };

  // ---------- Kategorien (für den Monatsabschluss) ----------
  // Reihenfolge zählt: erster Treffer gewinnt.
  const CATEGORY_RULES = [
    ['Kleidung', /kleidung|schuh|sohle|zalando|p&c|peek|h&m|zara|uniqlo|jeans|hose|mantel|jacke|pullover|hemd|shirt|pyjama|socken|gorewear|schiesser|shoppen|shopping/i],
    ['Lebensmittel', /edeka|rewe|aldi|lidl|kaufland|netto|penny|supermarkt|bäcker|brot|flaschenpost|kraus|happy ?coffee|kaffeebohnen|bohnen|hähnchen|metzger|wochenmarkt|einkauf|getränke|obst|gemüse/i],
    ['Bargeld', /bargeld|geldautomat|abhebung/i],
    ['Spende', /spende|greenpeace|unicef/i],
    ['Urlaub', /urlaub|\breise\b|hotel|\bflug\b/i],
    ['Gastro & Ausgehen', /restaurant|mittagessen|abendessen|essen|kaffee|café|cafe|eiscafé|\beis\b|pizza|mcdonald|imbiss|strandbude|pfannkuchen|kneipe|döner|sushi|burger|stammtisch|ausgehen|feiern|party|bar\b/i],
    ['Drogerie & Gesundheit', /\bdm\b|dm kinder|rossmann|drogerie|apotheke|arzt|brille/i]
  ];

  function categoryOf(entry) {
    const text = `${entry.position || ''} ${entry.comment || ''}`;
    for (const [cat, re] of CATEGORY_RULES) if (re.test(text)) return cat;
    return 'Sonstiges';
  }

  const ANSCHAFFUNG_MIN = 100;
  const NO_ANSCHAFFUNG = ['Lebensmittel', 'Kleidung', 'Gastro & Ausgehen', 'Bargeld', 'Spende', 'Urlaub'];
  function isAnschaffung(entry) {
    const c = categoryOf(entry);
    return entry.amount >= ANSCHAFFUNG_MIN && !NO_ANSCHAFFUNG.includes(c);
  }

  function normalizeTrip(val) {
    return String(val == null ? '' : val).replace(/\s+/g, ' ').trim().slice(0, 80);
  }

  const CHIP_ICONS = [
    [/möbel|sofa|couch|tisch|stuhl|schrank|regal|bett|ikea|teppich|lampe/i, '🛋️'],
    [/\btv\b|fernseh|elektro|samsung|saturn|media ?markt|beamer/i, '📺'],
    [/küche|kühlschrank|waschmaschine|trockner|spülmaschine|haushaltsgerät/i, '🧊'],
    [/garten|pflanze/i, '🌱'],
    [/edeka|rewe|aldi|lidl|supermarkt|einkauf|kaufland|netto/i, '🛒'],
    [/bäcker|brot|kuchen/i, '🥐'],
    [/flaschenpost|getränk/i, '🥤'],
    [/kaffee|coffee|café|cafe/i, '☕'],
    [/baumarkt|haushalt/i, '🔨'],
    [/kleidung|schuh/i, '👕'],
    [/apotheke|arzt/i, '💊'],
    [/dm|rossmann|drogerie|windel|pampers/i, '🧴'],
    [/tank|benzin|laden/i, '⛽'],
    [/essen|restaurant|mittag|lieferando|mcdonald|pizza|vapiano/i, '🍽️'],
    [/bargeld|geldautomat|abhebung/i, '💶'],
    [/kiosk|zeitung/i, '📰'],
    [/sport|fitness/i, '🏋️'],
    [/buch|bücher/i, '📚'],
    [/geschenk|geburtstag/i, '🎁'],
    [/parken|parkhaus|parkplatz|^park\b/i, '🅿️'],
    [/friseur|frisör/i, '💇'],
    [/kirmes|freizeit|kino|zoo|eintritt|freizeitpark|siam/i, '🎡'],
    [/kraus|gemüse|obst|markt/i, '🥕'],
    [/flug|reise|hotel|urlaub/i, '✈️'],
    [/taxi|bahn|ticket/i, '🚕']
  ];

  // ---------- Positions-Vereinheitlichung (identisch zu Code.gs) ----------
  const POSITION_ALIASES = {
    'bäcker': 'Bäckerei', 'baecker': 'Bäckerei', 'bäckerei': 'Bäckerei', 'backerei': 'Bäckerei',
    'edeka': 'Edeka', 'rewe': 'Rewe', 'aldi': 'Aldi', 'lidl': 'Lidl', 'dm': 'DM', 'dm kinder': 'DM Kinder',
    'apotheke': 'Apotheke', 'kinderkleidung': 'Kleidung Kinder', 'kleidung kinder': 'Kleidung Kinder',
    'mc donalds': "McDonald's", 'mcdonalds': "McDonald's", "mc donald's": "McDonald's", "mcdonald's": "McDonald's",
    'frisör': 'Friseur', 'flaschenpost': 'Flaschenpost', 'happycoffee': 'Happycoffee', 'happy coffee': 'Happycoffee',
    'baumarkt': 'Baumarkt', 'kiosk': 'Kiosk'
  };

  // Nur für die Schnellwahl-Chips: verschiedene Schreibweisen/Läden zu einem Chip zusammenfassen.
  // Schlüssel klein geschrieben, Wert = Anzeigename. Hier nach Belieben erweitern.
  const CHIP_MERGE = {
    'kraus': 'Bäckerei',
    // "Kaffee" und "Café" = auswärts trinken/essen → ein Chip (Bohnen laufen separat unter Happycoffee/Kaffeebohnen)
    'kaffee': 'Café',
    'cafe': 'Café',
    // Baumarktketten → ein Chip
    'bauhaus': 'Baumarkt',
    'obi': 'Baumarkt',
    'hornbach': 'Baumarkt',
    'toom': 'Baumarkt',
    'hagebau': 'Baumarkt',
    'hellweg': 'Baumarkt',
    'globus baumarkt': 'Baumarkt',
    'toom baumarkt': 'Baumarkt'
  };
  const CHIP_HISTORY_SIZE = 100; // so viele letzte Einträge (pro Typ) werden für die Schnellwahl ausgewertet
  const CHIP_COUNT = 10;         // so viele Chips werden daraus gebildet
  const CHIP_MIN_COUNT = 2;      // eine Position muss mind. so oft vorkommen, um ein Chip zu werden
  const PAYERS = ['Sascha', 'Sonja'];

  function normalizePosition(raw) {
    const s = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim();
    if (!s) return '';
    return s.split(/\s*\+\s*|\s+und\s+/i)
      .map(p => p.trim())
      .filter(Boolean)
      .map(p => POSITION_ALIASES[p.toLowerCase()] || (p.charAt(0).toUpperCase() + p.slice(1)))
      .join(' + ');
  }

  // Parse Amount: "14,99", "14.99", "1.234,56", "1,234.56"
  function parseAmount(val) {
    if (typeof val === 'number') return val;
    if (val == null) return NaN;
    let s = String(val).replace(/€/g, '').replace(/\s/g, '');
    if (!s) return NaN;
    const hasComma = s.includes(',');
    const hasDot = s.includes('.');
    if (hasComma && hasDot) {
      if (s.lastIndexOf(',') > s.lastIndexOf('.')) s = s.replace(/\./g, '').replace(',', '.');
      else s = s.replace(/,/g, '');
    } else if (hasComma) {
      s = s.replace(',', '.');
    } else if (hasDot && /^\d{1,3}(\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g, '');
    }
    if (!/^-?\d+(\.\d+)?$/.test(s)) return NaN;
    return Math.round(parseFloat(s) * 100) / 100;
  }

  // ---------- Formatting ----------
  const eurFmt = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
  const fmtEur = (n) => eurFmt.format(Number(n) || 0);

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
  }

  function formatDateForInput(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function isoToGerman(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-');
    return `${d}.${m}.${y}`;
  }

  function germanToIso(de) {
    const m = String(de || '').match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
    return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
  }

  function dayHeader(iso) {
    if (!iso) return 'Ohne Datum';
    const today = formatDateForInput(new Date());
    const y = new Date(); y.setDate(y.getDate() - 1);
    if (iso === today) return 'Heute';
    if (iso === formatDateForInput(y)) return 'Gestern';
    const [yy, mm, dd] = iso.split('-').map(Number);
    const d = new Date(yy, mm - 1, dd);
    return `${WEEKDAYS[d.getDay()]}, ${dd}. ${MONTH_SHORT[mm - 1]} ${yy}`;
  }

  function newClientId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  // ---------- State ----------
  let currentPayer = store.get('kostentracker_payer', 'Sascha');
  let currentType = [TYPE_PERSONAL, TYPE_TRIP, TYPE_SHARED].includes(store.get('kostentracker_type', TYPE_FAMILY))
    ? store.get('kostentracker_type') : TYPE_FAMILY;
  let localTrips = store.getJSON('kostentracker_trips_local', []);
  let offlineQueue = store.getJSON('kostentracker_queue', []);
  let sheetData = store.getJSON('kostentracker_data', null);
  let planData = store.getJSON('kostentracker_plan', null);
  // Per Button berechnete Schnellwahl: { [Typ]: ['Edeka', 'Bäckerei', ...] } – leer = Automatik aus dem Sheet
  let chipOverrides = store.getJSON('kostentracker_chips', {});
  let isSyncing = false;
  let isLoadingData = false;
  let lastDataLoad = 0;
  let historyFilter = { type: 'all', payer: 'all', q: '' };
  let summaryMonth = null; // 'YYYY-MM'
  let editingEntry = null;

  // Migration: alte Offline-Einträge ohne Typ/clientId ergänzen
  offlineQueue = offlineQueue.map(item => ({
    ...item,
    type: item.type || TYPE_FAMILY,
    clientId: item.clientId || newClientId()
  }));
  store.setJSON('kostentracker_queue', offlineQueue);

  // ---------- Toast ----------
  let toastTimer = null;
  function showToast(text, icon = '✅', type = 'success', duration = 3000) {
    clearTimeout(toastTimer);
    toastText.textContent = text;
    toastIcon.textContent = icon;
    toast.className = `toast show ${type}`;
    toastTimer = setTimeout(() => toast.classList.remove('show'), duration);
  }

  // ---------- API ----------
  function getApiConfig() {
    const storedUrl = store.get('kostentracker_api_url');
    const storedToken = store.get('kostentracker_secret_token');
    const windowConfig = window.APP_CONFIG || {};
    return {
      apiUrl: storedUrl || windowConfig.API_URL || '',
      secretToken: storedToken !== null ? storedToken : (windowConfig.SECRET_TOKEN || '')
    };
  }

  async function apiGet(action, extra = {}) {
    const config = getApiConfig();
    if (!config.apiUrl) throw new Error('Keine Web-App-URL hinterlegt.');
    const params = new URLSearchParams({ action, token: config.secretToken || '', ...extra, _: Date.now() });
    const sep = config.apiUrl.includes('?') ? '&' : '?';
    const resp = await fetch(config.apiUrl + sep + params.toString());
    return resp.json();
  }

  async function apiPost(body) {
    const config = getApiConfig();
    if (!config.apiUrl) throw new Error('Keine Web-App-URL hinterlegt.');
    // text/plain vermeidet den CORS-Preflight bei Google Apps Script
    const resp = await fetch(config.apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...body, token: config.secretToken || '' })
    });
    return resp.json();
  }

  function handleAuthError(result) {
    if (result && result.code === 'AUTH') {
      showToast('Sicherheits-Token fehlt oder ist falsch – bitte unter ⚙️ eintragen.', '🔒', 'error', 5000);
      return true;
    }
    return false;
  }

  // ---------- Payer & Type ----------
  function setPayer(payer) {
    currentPayer = payer;
    store.set('kostentracker_payer', payer);
    btnSascha.classList.toggle('active', payer === 'Sascha');
    btnSonja.classList.toggle('active', payer === 'Sonja');
    renderChips();
    if (document.querySelector('#view-summary.active')) renderSummary();
  }

  const TYPE_HINTS = {
    [TYPE_FAMILY]: 'Geteilte Familienkosten – zählt für den Ausgleich',
    [TYPE_PERSONAL]: 'Nur für dich – zählt NICHT für den Familien-Ausgleich',
    [TYPE_TRIP]: 'Reisekosten – werden pro Reise abgerechnet, nicht im Monatsausgleich',
    [TYPE_SHARED]: 'Gemeinsame Einmalzahlung (Anschaffung, BK-Abrechnung …) – je 50 %, nicht im Monatsausgleich'
  };
  const SUBMIT_LABELS = {
    [TYPE_FAMILY]: 'Familienkosten speichern',
    [TYPE_PERSONAL]: 'Persönlich speichern',
    [TYPE_TRIP]: 'Reisekosten speichern',
    [TYPE_SHARED]: 'Gemeinsam einmalig speichern'
  };

  // Läuft im Backend schon v3.1 (kennt Typ "Reise")?
  function typeEnabled(type) {
    return !!(sheetData && Array.isArray(sheetData.types) && sheetData.types.includes(type));
  }
  function tripsEnabled() { return typeEnabled(TYPE_TRIP); }
  function sharedEnabled() { return typeEnabled(TYPE_SHARED); }
  // Läuft im Backend schon v3.5 (kennt Spalte I „Sonder“)?
  // Läuft im Backend schon v3.16 (kennt Spalte J „Aus Topf“)?
  function topfEnabled() {
    return !!(sheetData && Array.isArray(sheetData.features) && sheetData.features.includes('topf'));
  }
  function specialEnabled() {
    return !!(sheetData && Array.isArray(sheetData.features) && sheetData.features.includes('special'));
  }

  // Läuft im Backend schon v3.29 (kennt Spalte K „Bar“)?
  function barEnabled() {
    return !!(sheetData && Array.isArray(sheetData.features) && sheetData.features.includes('bar'));
  }
  // Läuft im Backend schon v3.31 (kennt Spalten L „Kreditkarte“ und M „Abgebucht am“)?
  function cardEnabled() {
    return !!(sheetData && Array.isArray(sheetData.features) && sheetData.features.includes('card'));
  }
  // Bar und Kreditkarte schließen sich aus
  function linkExclusive(a, b, after) {
    a.addEventListener('change', () => { if (a.checked) b.checked = false; if (after) after(); });
    b.addEventListener('change', () => { if (b.checked) a.checked = false; if (after) after(); });
  }
  linkExclusive(barInput, kkInput);
  // Die Abhebung selbst ist der Mittelabfluss vom Konto und darf nie als „bar bezahlt“ aus den Summen fallen
  function isWithdrawal(position) { return /bargeld|geldautomat|abhebung/i.test(position || ''); }

  function setType(type) {
    let persist = true;
    if ((type === TYPE_TRIP || type === TYPE_SHARED) && !typeEnabled(type)) { type = TYPE_FAMILY; persist = false; }
    currentType = ALL_TYPES.includes(type) ? type : TYPE_FAMILY;
    if (persist) store.set('kostentracker_type', currentType);
    document.body.classList.toggle('mode-personal', currentType === TYPE_PERSONAL);
    document.body.classList.toggle('mode-trip', currentType === TYPE_TRIP);
    document.body.classList.toggle('mode-shared', currentType === TYPE_SHARED);
    btnTypeFamily.classList.toggle('active', currentType === TYPE_FAMILY);
    btnTypePersonal.classList.toggle('active', currentType === TYPE_PERSONAL);
    btnTypeTrip.classList.toggle('active', currentType === TYPE_TRIP);
    btnTypeShared.classList.toggle('active', currentType === TYPE_SHARED);
    typeHint.textContent = TYPE_HINTS[currentType];
    btnLabel.textContent = SUBMIT_LABELS[currentType];
    if (currentType === TYPE_TRIP) renderTripSelect();
    renderChips();
    renderSuggestions();
  }

  btnSascha.addEventListener('click', () => setPayer('Sascha'));
  btnSonja.addEventListener('click', () => setPayer('Sonja'));
  btnTypeFamily.addEventListener('click', () => setType(TYPE_FAMILY));
  btnTypePersonal.addEventListener('click', () => setType(TYPE_PERSONAL));
  btnTypeTrip.addEventListener('click', () => setType(TYPE_TRIP));
  btnTypeShared.addEventListener('click', () => setType(TYPE_SHARED));

  // ---------- Reisen ----------
  function knownTrips() {
    const fromSheet = ((sheetData && sheetData.trips) || []).map(t => t.name).filter(n => n && n !== 'Ohne Namen');
    // Im Sheet „Reisen“ angelegte Reisen, auch wenn noch keine Ausgabe gebucht ist
    const planned = Object.keys((sheetData && sheetData.tripSettlements) || {});
    return [...new Set([...localTrips, ...fromSheet, ...planned])]
      .sort((a, b) => (a < b ? 1 : -1)); // "JJJJ-MM Name" → neueste zuerst
  }

  function renderTripSelect() {
    const trips = knownTrips();
    const remembered = store.get('kostentracker_trip', '');
    const prev = tripSelect.value;
    tripSelect.innerHTML = trips.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('') +
      `<option value="${NEW_TRIP}">＋ Neue Reise…</option>`;
    const pick = [prev, remembered].find(v => v && (v === NEW_TRIP || trips.includes(v))) || trips[0] || NEW_TRIP;
    tripSelect.value = pick;
    updateTripNewInput();
  }

  function updateTripNewInput() {
    const isNew = tripSelect.value === NEW_TRIP;
    tripNewInput.style.display = isNew ? 'block' : 'none';
    if (isNew && !tripNewInput.value) tripNewInput.value = currentMonthKey() + ' ';
  }

  tripSelect.addEventListener('change', () => {
    updateTripNewInput();
    if (tripSelect.value !== NEW_TRIP) store.set('kostentracker_trip', tripSelect.value);
    else tripNewInput.focus();
  });

  function currentTrip() {
    if (currentType !== TYPE_TRIP) return '';
    return tripSelect.value === NEW_TRIP ? normalizeTrip(tripNewInput.value) : tripSelect.value;
  }

  function rememberTrip(name) {
    if (!name) return;
    if (!localTrips.includes(name)) {
      localTrips = [name, ...localTrips].slice(0, 20);
      store.setJSON('kostentracker_trips_local', localTrips);
    }
    store.set('kostentracker_trip', name);
    tripNewInput.value = '';
    renderTripSelect();
    tripSelect.value = name;
    updateTripNewInput();
  }

  function applyCapabilities() {
    const on = tripsEnabled();
    const sharedOn = sharedEnabled();
    document.body.classList.toggle('trips-enabled', on);
    document.body.classList.toggle('shared-enabled', sharedOn);
    document.body.classList.toggle('special-enabled', specialEnabled());
    document.body.classList.toggle('topf-enabled', topfEnabled());
    document.body.classList.toggle('bar-enabled', barEnabled());
    document.body.classList.toggle('kk-enabled', cardEnabled());
    // Reihenfolge im Bearbeiten-Dialog: Familie, Persönlich, Reise, Anschaffung
    editTypeTripOption.remove();
    editTypeSharedOption.remove();
    if (on) editType.appendChild(editTypeTripOption);
    if (sharedOn) editType.appendChild(editTypeSharedOption);
    if (!on && currentType === TYPE_TRIP) setType(TYPE_FAMILY);
    if (!sharedOn && currentType === TYPE_SHARED) setType(TYPE_FAMILY);
    const stored = store.get('kostentracker_type');
    if ((stored === TYPE_TRIP && on) || (stored === TYPE_SHARED && sharedOn)) {
      if (currentType !== stored) setType(stored);
    }
    if (on) renderTripSelect();
  }

  // ---------- Date ----------
  function setToday() { dateInput.value = formatDateForInput(new Date()); }
  function setYesterday() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    dateInput.value = formatDateForInput(d);
  }
  btnToday.addEventListener('click', setToday);
  btnYesterday.addEventListener('click', setYesterday);

  // ---------- Chips & Suggestions ----------
  function chipIcon(pos) {
    for (const [re, icon] of CHIP_ICONS) if (re.test(pos)) return icon;
    return '•';
  }

  function topPositions(type, n) {
    const list = (sheetData && sheetData.suggestions && sheetData.suggestions[type]) || [];
    return list.slice(0, n).map(s => s.position);
  }

  // Wendet CHIP_MERGE an und entfernt Duplikate (Groß-/Kleinschreibung egal), Reihenfolge bleibt erhalten.
  function cleanChips(list) {
    const seen = new Set();
    const out = [];
    for (const pos of list) {
      const merged = CHIP_MERGE[String(pos).toLowerCase()] || pos;
      const key = merged.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(merged);
    }
    return out;
  }

  // Zählt die Positionen der letzten CHIP_HISTORY_SIZE Einträge eines Typs.
  // Kombinierte Einträge ("Edeka + Bäckerei") zählen für jeden Teil einzeln.
  // Pro Person (paidBy) und Typ; nur Positionen mit mindestens CHIP_MIN_COUNT Treffern werden Chip.
  function computeChipsFromHistory(payer, type) {
    const entries = (sheetData && sheetData.entries) || [];
    const sorted = entries
      .filter(e => e.type === type && e.paidBy === payer && e.position)
      .sort((a, b) => (a.iso < b.iso ? 1 : a.iso > b.iso ? -1 : 0))
      .slice(0, CHIP_HISTORY_SIZE);
    const counts = new Map();
    for (const e of sorted) {
      const parts = normalizePosition(e.position).split(' + ').filter(Boolean);
      for (const part of cleanChips(parts)) {
        counts.set(part, (counts.get(part) || 0) + 1);
      }
    }
    const top = [...counts.entries()]
      .filter(([, n]) => n >= CHIP_MIN_COUNT)
      .sort((a, b) => b[1] - a[1])
      .slice(0, CHIP_COUNT)
      .map(([pos]) => pos);
    return { top, used: sorted.length };
  }

  function recalcChips() {
    if (!sheetData || !Array.isArray(sheetData.entries) || !sheetData.entries.length) {
      showToast('Noch keine Einträge geladen – bitte erst synchronisieren.', '⚠️', 'error');
      return;
    }
    const next = {};
    let total = 0;
    for (const payer of PAYERS) {
      next[payer] = {};
      for (const type of ALL_TYPES) {
        const { top, used } = computeChipsFromHistory(payer, type);
        total += used;
        if (top.length >= 3) next[payer][type] = top; // zu wenig Daten → Automatik/Standard beibehalten
      }
    }
    chipOverrides = next;
    store.setJSON('kostentracker_chips', chipOverrides);
    renderChips();
    showToast(`Schnellwahl aus ${total} Einträgen neu berechnet`, '✅');
  }

  function renderChips() {
    const override = (chipOverrides[currentPayer] || {})[currentType];
    let chips = cleanChips(override && override.length ? override : topPositions(currentType, CHIP_COUNT));
    if (chips.length < 6) {
      const extra = cleanChips(DEFAULT_CHIPS[currentType]).filter(c => !chips.some(x => x.toLowerCase() === c.toLowerCase()));
      chips = chips.concat(extra).slice(0, CHIP_COUNT);
    }
    const pinned = PINNED_CHIPS[currentType] || [];
    if (pinned.length) {
      const isPinned = c => pinned.some(p => p.toLowerCase() === c.toLowerCase());
      chips = pinned.concat(chips.filter(c => !isPinned(c))).slice(0, 10);
    }
    chipsContainer.innerHTML = chips.map(pos =>
      `<button type="button" class="chip-btn" data-pos="${escapeHtml(pos)}">${chipIcon(pos)} ${escapeHtml(pos)}</button>`
    ).join('');
    syncChipSelection();
  }

  function syncChipSelection() {
    const val = positionInput.value.trim().toLowerCase();
    chipsContainer.querySelectorAll('.chip-btn').forEach(chip => {
      chip.classList.toggle('selected', chip.dataset.pos.toLowerCase() === val);
    });
  }

  chipsContainer.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip-btn');
    if (!chip) return;
    positionInput.value = chip.dataset.pos;
    syncChipSelection();
    if (amountInput.value) submitBtn.focus();
    else amountInput.focus();
  });

  positionInput.addEventListener('input', syncChipSelection);
  positionInput.addEventListener('blur', () => {
    const norm = normalizePosition(positionInput.value);
    if (norm && norm !== positionInput.value) positionInput.value = norm;
    syncChipSelection();
  });

  function renderSuggestions() {
    const s = (sheetData && sheetData.suggestions) || {};
    const primary = (s[currentType] || []).map(x => x.position);
    const other = ALL_TYPES
      .filter(t => t !== currentType)
      .flatMap(t => (s[t] || []).map(x => x.position));
    const all = [...new Set([...primary, ...other])];
    suggestionList.innerHTML = all.map(p => `<option value="${escapeHtml(p)}"></option>`).join('');
  }

  // ---------- Comment ----------
  toggleCommentBtn.addEventListener('click', () => {
    const isOpen = commentBox.classList.toggle('open');
    commentIcon.textContent = isOpen ? '−' : '＋';
    if (isOpen) commentInput.focus();
  });

  // ---------- Connectivity ----------
  function updateConnectionStatus() {
    const isOnline = navigator.onLine;
    statusDot.classList.toggle('offline', !isOnline);
    connectionText.textContent = isOnline ? 'Bereit' : 'Offline';
    updateQueueBanner();
  }

  function updateQueueBanner() {
    if (offlineQueue.length > 0) {
      offlineBanner.classList.add('show');
      offlineMessage.textContent = `⚡ ${offlineQueue.length} ${offlineQueue.length === 1 ? 'Eintrag' : 'Einträge'} in Offline-Warteschlange`;
    } else if (!navigator.onLine) {
      offlineBanner.classList.add('show');
      offlineMessage.textContent = '📡 Offline-Modus (Buchungen werden lokal gepuffert)';
    } else {
      offlineBanner.classList.remove('show');
    }
  }

  window.addEventListener('online', () => {
    updateConnectionStatus();
    showToast('Wieder online! Synchronisiere...', '📶');
    syncOfflineQueue();
  });

  window.addEventListener('offline', () => {
    updateConnectionStatus();
    showToast('Offline-Modus aktiv.', '📡', 'warning');
  });

  syncNowBtn.addEventListener('click', syncOfflineQueue);

  // ---------- Daten aus dem Sheet laden ----------
  async function loadData(force = false) {
    if (isLoadingData) return;
    if (!force && Date.now() - lastDataLoad < 60000) return;
    if (!navigator.onLine || !getApiConfig().apiUrl) return;
    isLoadingData = true;
    historyRefreshBtn.disabled = true;
    historyRefreshBtn.textContent = '↻ Lädt...';
    try {
      const result = await apiGet('data');
      if (result && result.success) {
        sheetData = result;
        lastDataLoad = Date.now();
        store.setJSON('kostentracker_data', sheetData);
        renderAll();
        loadPlan();
      } else if (!handleAuthError(result)) {
        const msg = result && result.error ? result.error : 'Unbekannte Antwort';
        // Ältere Code.gs-Version kennt "data" noch nicht
        historyNote.textContent = 'Daten konnten nicht geladen werden: ' + msg;
      }
    } catch (err) {
      console.warn('Daten laden fehlgeschlagen:', err);
      historyNote.textContent = 'Daten konnten nicht geladen werden (offline?). Zeige zuletzt gespeicherten Stand.';
    } finally {
      isLoadingData = false;
      historyRefreshBtn.disabled = false;
      historyRefreshBtn.textContent = '↻ Aktualisieren';
    }
  }

  historyRefreshBtn.addEventListener('click', () => loadData(true));

  // Lokale Daten nach Änderungen sofort anpassen (bis zum nächsten Laden)
  function applyLocalAdd(entry) {
    if (!sheetData) return;
    sheetData.entries = [entry, ...(sheetData.entries || [])];
    adjustMonth(entry, +1);
  }

  function adjustMonth(entry, sign) {
    if (!sheetData || !entry.iso) return;
    const key = entry.iso.slice(0, 7);
    let m = (sheetData.months || []).find(x => x.month === key);
    if (!m) {
      m = { month: key, family: {}, personal: {}, trip: {}, shared: {}, count: 0 };
      sheetData.months = [...(sheetData.months || []), m].sort((a, b) => (a.month < b.month ? 1 : -1));
    }
    if (!m.trip) m.trip = {};
    if (!m.shared) m.shared = {};
    // Bar bezahlt: nur informativ in m.cash (wie im Backend)
    if (entry.bar && !m.cash) m.cash = { family: {}, personal: {}, trip: {}, shared: {} };
    const target = entry.bar ? m.cash : m;
    const bucket = entry.type === TYPE_PERSONAL ? target.personal
      : entry.type === TYPE_TRIP ? target.trip
      : entry.type === TYPE_SHARED ? target.shared
      : target.family;
    bucket[entry.paidBy] = Math.round(((bucket[entry.paidBy] || 0) + sign * entry.amount) * 100) / 100;
    m.count += sign;
    if (entry.type === TYPE_TRIP) adjustTrip(entry, sign);
  }

  function adjustTrip(entry, sign) {
    const name = entry.trip || 'Ohne Namen';
    sheetData.trips = sheetData.trips || [];
    let t = sheetData.trips.find(x => x.name === name);
    if (!t) {
      t = { name, total: 0, byPayer: {}, count: 0, from: entry.iso, to: entry.iso };
      sheetData.trips = [t, ...sheetData.trips];
    }
    const r2 = (n) => Math.round(n * 100) / 100;
    t.total = r2(t.total + sign * entry.amount);
    t.byPayer[entry.paidBy] = r2((t.byPayer[entry.paidBy] || 0) + sign * entry.amount);
    t.count += sign;
    if (entry.iso && sign > 0) {
      if (!t.from || entry.iso < t.from) t.from = entry.iso;
      if (!t.to || entry.iso > t.to) t.to = entry.iso;
    }
    if (t.count <= 0) sheetData.trips = sheetData.trips.filter(x => x !== t);
  }

  function persistData() {
    store.setJSON('kostentracker_data', sheetData);
  }

  // ---------- Erfassen ----------
  expenseForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const numericAmount = parseAmount(amountInput.value.trim());
    if (isNaN(numericAmount) || numericAmount <= 0) {
      showToast('Bitte einen gültigen Betrag eingeben.', '⚠️', 'error');
      amountInput.focus();
      return;
    }

    const position = normalizePosition(positionInput.value);
    if (!position) {
      showToast('Bitte Wo/Wofür angeben.', '⚠️', 'error');
      positionInput.focus();
      return;
    }

    const trip = currentTrip();
    if (currentType === TYPE_TRIP && !trip) {
      showToast('Bitte eine Reise wählen oder benennen.', '✈️', 'error');
      (tripSelect.value === NEW_TRIP ? tripNewInput : tripSelect).focus();
      return;
    }

    const isBar = barEnabled() && barInput.checked;
    if (isBar && isWithdrawal(position)) {
      showToast('Bargeld-Abhebung bitte ohne „Bar bezahlt“ speichern.', '💶', 'error', 4500);
      return;
    }

    const config = getApiConfig();
    if (!config.apiUrl) {
      openSettings();
      showToast('Bitte zuerst Google Web-App URL hinterlegen.', '⚙️', 'warning', 4000);
      return;
    }

    const payload = {
      action: 'add',
      clientId: newClientId(),
      position,
      amount: numericAmount,
      date: isoToGerman(dateInput.value),
      paidBy: currentPayer,
      type: currentType,
      comment: commentInput.value.trim()
    };
    if (currentType === TYPE_TRIP) payload.trip = trip;
    const isSpecial = currentType === TYPE_PERSONAL && specialEnabled() && specialInput.checked;
    if (isSpecial) payload.special = true;
    // v3.29: ⭐ Anschaffung und „Gemeinsam einmalig“ kommen immer aus dem Topf
    const isTopf = topfEnabled() && !isBar && (isSpecial || currentType === TYPE_SHARED);
    if (isTopf) payload.topf = true;
    if (isBar) payload.bar = true;
    const isCard = cardEnabled() && !isBar && kkInput.checked;
    if (isCard) payload.card = true;

    if (!navigator.onLine) {
      queueEntry(payload);
      if (trip) rememberTrip(trip);
      resetFormAfterSubmit();
      showToast('Offline gespeichert (wird synchronisiert).', '💾', 'warning');
      return;
    }

    setLoadingState(true);
    try {
      const result = await apiPost(payload);
      if (result && result.success) {
        if (navigator.vibrate) navigator.vibrate([40, 50, 40]);
        const label = isSpecial && isTopf ? 'Persönliche Anschaffung (aus Topf) gespeichert'
          : isTopf && currentType === TYPE_PERSONAL ? 'Aus Topf bezahlt gespeichert'
          : isSpecial ? 'Persönliche Anschaffung gespeichert'
          : currentType === TYPE_PERSONAL ? 'Persönlich gespeichert'
          : currentType === TYPE_TRIP ? `Reise ${trip}`
          : currentType === TYPE_SHARED && isTopf ? 'Gemeinsam einmalig (aus Topf) gespeichert'
          : currentType === TYPE_SHARED ? 'Gemeinsam einmalig gespeichert' : 'Im Sheet gespeichert';
        showToast(`${label}${isBar ? ' (bar)' : isCard ? ' (Kreditkarte, offen)' : ''}: ${position} ${fmtEur(numericAmount)}`, '✅', 'success');
        // Anzeige-Fehler dürfen einen gespeicherten Eintrag nie in die Offline-Warteschlange schieben
        try {
          if (trip) rememberTrip(trip);
          if (result.data && !result.duplicate) {
            applyLocalAdd(result.data);
            persistData();
            renderAll();
          }
        } catch (renderErr) {
          console.error('Anzeige nach dem Speichern fehlgeschlagen:', renderErr);
        }
        resetFormAfterSubmit();
        // Im Hintergrund frische Daten holen (Zeilennummern, Summen)
        lastDataLoad = 0;
        setTimeout(() => loadData(true), 400);
      } else if (!handleAuthError(result)) {
        showToast(result && result.error ? result.error : 'Fehler beim Speichern', '❌', 'error', 4500);
      }
    } catch (err) {
      console.warn('Network error, saving to offline queue:', err);
      queueEntry(payload);
      if (trip) rememberTrip(trip);
      resetFormAfterSubmit();
      showToast('Verbindung fehlgeschlagen – offline gespeichert.', '💾', 'warning');
    } finally {
      setLoadingState(false);
    }
  });

  function queueEntry(payload) {
    offlineQueue.push({ ...payload, queuedAt: new Date().toISOString() });
    store.setJSON('kostentracker_queue', offlineQueue);
    updateQueueBanner();
    renderHistory();
  }

  async function syncOfflineQueue() {
    if (isSyncing || offlineQueue.length === 0 || !navigator.onLine) return;
    if (!getApiConfig().apiUrl) return;

    isSyncing = true;
    syncNowBtn.disabled = true;
    syncNowBtn.textContent = 'Synchronisiere...';

    let syncedCount = 0;
    let authFailed = false;
    const remainingQueue = [];

    for (const item of [...offlineQueue]) {
      try {
        // Immer das aktuelle Token verwenden (nicht das beim Puffern gespeicherte)
        const { token, queuedAt, ...body } = item;
        const result = await apiPost({ action: 'add', ...body });
        if (result && result.success) {
          syncedCount++;
        } else {
          if (result && result.code === 'AUTH') authFailed = true;
          remainingQueue.push(item);
        }
      } catch (err) {
        remainingQueue.push(item);
      }
    }

    offlineQueue = remainingQueue;
    store.setJSON('kostentracker_queue', offlineQueue);
    updateQueueBanner();
    syncNowBtn.disabled = false;
    syncNowBtn.textContent = 'Jetzt synchronisieren';
    isSyncing = false;

    if (authFailed) handleAuthError({ code: 'AUTH' });
    if (syncedCount > 0) {
      showToast(`${syncedCount} ${syncedCount === 1 ? 'Eintrag' : 'Einträge'} synchronisiert!`, '✅');
      loadData(true);
    }
    renderHistory();
  }

  function setLoadingState(loading) {
    submitBtn.disabled = loading;
    btnSpinner.style.display = loading ? 'inline-block' : 'none';
    btnLabel.textContent = loading ? 'Wird gespeichert...' : SUBMIT_LABELS[currentType];
  }

  function resetFormAfterSubmit() {
    amountInput.value = '';
    positionInput.value = '';
    commentInput.value = '';
    specialInput.checked = false;
    barInput.checked = false;
    kkInput.checked = false;
    commentBox.classList.remove('open');
    commentIcon.textContent = '＋';
    syncChipSelection();
    setToday();
    amountInput.focus();
  }

  // ---------- Views / Navigation ----------
  const navButtons = document.querySelectorAll('.nav-btn');
  function showView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === viewId));
    navButtons.forEach(b => b.classList.toggle('active', b.dataset.view === viewId));
    store.set('kostentracker_view', viewId);
    if (viewId === 'view-history') renderHistory();
    if (viewId === 'view-summary') renderSummary();
    if (viewId !== 'view-add') loadData(false);
    window.scrollTo(0, 0);
  }
  navButtons.forEach(b => b.addEventListener('click', () => showView(b.dataset.view)));

  // ---------- Verlauf ----------
  function bindSeg(seg, key) {
    seg.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      seg.querySelectorAll('button').forEach(b => b.classList.toggle('active', b === btn));
      historyFilter[key] = btn.dataset.val;
      historyLimit = HISTORY_PAGE;
      renderHistory();
    });
  }
  bindSeg(filterTypeSeg, 'type');
  bindSeg(filterPayerSeg, 'payer');
  historySearch.addEventListener('input', () => {
    historyFilter.q = historySearch.value.trim().toLowerCase();
    historyLimit = HISTORY_PAGE;
    renderHistory();
  });

  function matchesFilter(entry) {
    if (historyFilter.type !== 'all' && entry.type !== historyFilter.type) return false;
    if (historyFilter.payer !== 'all' && entry.paidBy !== historyFilter.payer) return false;
    if (historyFilter.q) {
      const hay = `${entry.position} ${entry.comment || ''} ${entry.trip || ''}`.toLowerCase();
      if (!hay.includes(historyFilter.q)) return false;
    }
    return true;
  }

  function entryHtml(entry, pending) {
    const personal = entry.type === TYPE_PERSONAL;
    const isTrip = entry.type === TYPE_TRIP;
    const isShared = entry.type === TYPE_SHARED;
    const meta = [entry.paidBy];
    if (personal) meta.push((entry.special ? 'Persönlich · ⭐ Anschaffung' : 'Persönlich') + (entry.topf ? ' · 🪣 aus Topf' : ''));
    if (isTrip) meta.push('✈️ ' + (entry.trip || 'Reise'));
    if (isShared) meta.push('🛋️ Gemeinsam einmalig (je 50 %)' + (entry.topf ? ' · 🪣 aus Topf' : ''));
    if (entry.bar) meta.push('💶 bar');
    if (entry.card) meta.push(entry.cardDate ? `💳 abgebucht ${entry.cardDate}` : '💳 offen');
    if (entry.comment) meta.push(entry.comment);
    if (pending) meta.push('⏳ wartet auf Sync');
    const cls = personal ? 'personal' : isTrip ? 'trip' : isShared ? 'shared' : 'family';
    return `
      <button type="button" class="entry-item ${cls} ${pending ? 'pending' : ''}" ${pending ? 'disabled' : `data-key="${entryKey(entry)}"`}>
        <span class="entry-info">
          <span class="entry-pos">${escapeHtml(entry.position)}</span>
          <span class="entry-meta">${escapeHtml(meta.join(' · '))}</span>
        </span>
        <span class="entry-amount">${fmtEur(entry.amount)}</span>
      </button>`;
  }

  const HISTORY_PAGE = 150;
  let historyLimit = HISTORY_PAGE;

  // Erster Tag des Monats, ab dem die 6-Monats-Analyse vollständige Einzelbuchungen braucht
  function sixMonthStartIso() {
    return shiftMonth(currentMonthKey(), -6) + '-01';
  }

  function recentFromIso() {
    if (!sheetData) return '';
    if (sheetData.recentFrom) return sheetData.recentFrom;
    const isos = (sheetData.entries || []).map(e => e.iso).filter(Boolean).sort();
    return isos[0] || '';
  }

  // ---------- Offene Kreditkartenkäufe ----------
  // openCards kommt vom Backend (auch ältere Käufe); lokal geänderte Einträge aus dem Verlauf haben Vorrang
  function openCardEntries() {
    if (!sheetData || !cardEnabled()) return [];
    const byKey = new Map();
    [...(sheetData.openCards || []), ...(sheetData.entries || [])].forEach(e => byKey.set(entryKey(e), e));
    return [...byKey.values()].filter(e => e.card && !e.cardIso).sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : 0));
  }

  const kkSelected = new Set();
  function renderOpenCards() {
    const open = openCardEntries();
    const keys = new Set(open.map(entryKey));
    [...kkSelected].forEach(k => { if (!keys.has(k)) kkSelected.delete(k); });
    kkCard.style.display = open.length ? 'flex' : 'none';
    if (!open.length) { kkList.innerHTML = ''; return; }
    const sum = (list) => list.reduce((t, e) => t + (Number(e.amount) || 0), 0);
    kkTotal.textContent = fmtEur(sum(open));
    kkList.innerHTML = open.map(e => {
      const k = entryKey(e);
      return `<label class="kk-row"><input type="checkbox" data-key="${k}" ${kkSelected.has(k) ? 'checked' : ''}>
        <span class="kk-info">${escapeHtml(e.position)}<small>${escapeHtml([e.date, e.paidBy, e.special ? '⭐ Anschaffung' : ''].filter(Boolean).join(' · '))}</small></span>
        <span class="entry-amount">${fmtEur(e.amount)}</span></label>`;
    }).join('');
    const picked = open.filter(e => kkSelected.has(entryKey(e)));
    kkAllBtn.textContent = picked.length === open.length ? 'Keine' : 'Alle';
    kkSaveBtn.disabled = !picked.length;
    kkSaveBtn.textContent = picked.length ? `${picked.length} abgebucht · ${fmtEur(sum(picked))}` : 'Käufe auswählen';
    if (!kkDate.value) kkDate.value = formatDateForInput(new Date());
  }

  kkList.addEventListener('change', (e) => {
    const key = e.target.dataset.key;
    if (!key) return;
    if (e.target.checked) kkSelected.add(key); else kkSelected.delete(key);
    renderOpenCards();
  });
  kkAllBtn.addEventListener('click', () => {
    const keys = openCardEntries().map(entryKey);
    const all = keys.every(k => kkSelected.has(k));
    keys.forEach(k => { if (all) kkSelected.delete(k); else kkSelected.add(k); });
    renderOpenCards();
  });
  kkSaveBtn.addEventListener('click', async () => {
    const picked = openCardEntries().filter(e => kkSelected.has(entryKey(e)));
    if (!picked.length) return;
    if (!kkDate.value) { showToast('Bitte das Abbuchungsdatum angeben.', '💳', 'error'); return; }
    const early = picked.find(e => e.iso && kkDate.value < e.iso);
    if (early) { showToast(`Abbuchung liegt vor dem Kauf: ${early.position} (${early.date}).`, '💳', 'error', 4500); return; }
    if (picked.some(e => !e.id)) { showToast('Bitte zuerst den Verlauf aktualisieren.', '💳', 'warning'); return; }
    if (!navigator.onLine) { showToast('Abbuchung eintragen geht nur online.', '📡', 'warning'); return; }
    kkSaveBtn.disabled = true;
    try {
      const result = await apiPost({ action: 'cardPaid', ids: picked.map(e => e.id), date: isoToGerman(kkDate.value) });
      if (result && result.success) {
        const done = new Set(result.updated || []);
        const mark = (e) => (done.has(e.id) ? { ...e, cardDate: result.date, cardIso: result.iso } : e);
        sheetData.entries = (sheetData.entries || []).map(mark);
        sheetData.openCards = (sheetData.openCards || []).map(mark);
        kkSelected.clear();
        persistData();
        renderAll();
        const missed = (result.skipped || []).length;
        showToast(`${done.size} ${done.size === 1 ? 'Kauf' : 'Käufe'} als abgebucht eingetragen${missed ? `, ${missed} übersprungen` : ''}.`, '💳', missed ? 'warning' : 'success', missed ? 4500 : undefined);
        loadData(true);
      } else if (!handleAuthError(result)) {
        showToast(result && result.error ? result.error : 'Fehler beim Speichern', '❌', 'error', 5000);
        if (result && result.code === 'CONFLICT') loadData(true);
      }
    } catch (err) {
      showToast('Verbindung fehlgeschlagen: ' + err.message, '❌', 'error', 4500);
    } finally {
      renderOpenCards();
    }
  });

  function renderHistory() {
    renderOpenCards();
    const pending = offlineQueue.map(q => ({
      position: q.position, amount: q.amount, paidBy: q.paidBy, type: q.type || TYPE_FAMILY,
      trip: q.trip || '', comment: q.comment, special: !!q.special, topf: !!q.topf, bar: !!q.bar, card: !!q.card, iso: germanToIso(q.date), pending: true
    })).filter(matchesFilter);

    if (!sheetData) {
      historyList.innerHTML = pending.map(p => entryHtml(p, true)).join('') +
        `<div class="empty-state">${getApiConfig().apiUrl ? 'Noch keine Daten geladen. Tippe auf „Aktualisieren“.' : 'Bitte zuerst unter ⚙️ die Web-App-URL und das Token hinterlegen.'}</div>`;
      historyNote.textContent = '';
      return;
    }

    const entries = (sheetData.entries || []).filter(matchesFilter);
    const all = [...pending, ...entries].sort((a, b) => (a.iso === b.iso ? 0 : (a.iso < b.iso ? 1 : -1)));
    if (all.length === 0) {
      historyList.innerHTML = '<div class="empty-state">Keine Einträge für diesen Filter.</div>';
    } else {
      // Nach Tag gruppieren
      const groups = [];
      let cur = null;
      all.slice(0, historyLimit).forEach(e => {
        if (!cur || cur.iso !== e.iso) {
          cur = { iso: e.iso, items: [], sum: 0 };
          groups.push(cur);
        }
        cur.items.push(e);
        cur.sum += Number(e.amount) || 0;
      });
      historyList.innerHTML = groups.map(g => `
        <div class="day-group">
          <div class="day-header"><span>${escapeHtml(dayHeader(g.iso))}</span><span>${fmtEur(g.sum)}</span></div>
          ${g.items.map(e => entryHtml(e, !!e.pending)).join('')}
        </div>`).join('') +
        (all.length > historyLimit
          ? `<button type="button" class="icon-btn" id="history-more-btn" style="padding:10px;">Weitere ${Math.min(HISTORY_PAGE, all.length - historyLimit)} von ${all.length - historyLimit} anzeigen</button>`
          : '');
    }
    const when = sheetData.generatedAt ? new Date(sheetData.generatedAt) : null;
    const from = recentFromIso();
    const incomplete = from && from > sixMonthStartIso();
    historyNote.textContent = `${(sheetData.entries || []).length} Einträge aus dem Sheet` +
      (from ? ` seit ${isoToGerman(from)}` : '') +
      (incomplete ? ' · ⚠️ Backend liefert weniger als 6 Monate – bitte Code.gs aktualisieren (RECENT_MONTHS: 7)' : '') +
      (when ? ` · Stand ${when.toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}` : '') +
      ' · Tippen zum Bearbeiten';
  }

  historyList.addEventListener('click', (e) => {
    if (e.target.closest('#history-more-btn')) {
      historyLimit += HISTORY_PAGE;
      renderHistory();
      return;
    }
    const item = e.target.closest('.entry-item[data-key]');
    if (!item || !sheetData) return;
    const key = item.dataset.key;
    const entry = (sheetData.entries || []).find(x => entryKey(x) === key);
    if (entry) openEdit(entry);
  });

  // ---------- Bearbeiten / Löschen ----------
  // Feste ID ab Backend v3.2, sonst Zeilennummer
  function entryKey(entry) {
    return entry.id ? `i${entry.id}` : `r${entry.row}`;
  }

  let deleteArmed = false;
  function resetDeleteBtn() {
    deleteArmed = false;
    editDeleteBtn.classList.remove('confirm');
    editDeleteBtn.textContent = 'Löschen';
  }

  function openEdit(entry) {
    editingEntry = entry;
    editAmount.value = String(entry.amount.toFixed(2)).replace('.', ',');
    editPosition.value = entry.position;
    editDate.value = entry.iso || '';
    editPayer.value = entry.paidBy === 'Sonja' ? 'Sonja' : 'Sascha';
    editType.value = entry.type === TYPE_FAMILY || entry.type === TYPE_PERSONAL || typeEnabled(entry.type)
      ? entry.type : TYPE_FAMILY;
    renderEditTripSelect(entry.trip || '');
    editSpecial.checked = !!entry.special;
    editBar.checked = !!entry.bar;
    editBarGroup.style.display = barEnabled() ? 'flex' : 'none';
    editKk.checked = !!entry.card;
    editKkDate.value = entry.cardIso || '';
    editKkGroup.style.display = cardEnabled() ? 'flex' : 'none';
    updateEditKk();
    updateEditTripGroup();
    editComment.value = entry.comment || '';
    editRowNote.textContent = entry.id ? `ID ${entry.id} · Zeile ${entry.row} im Sheet` : `Zeile ${entry.row} im Sheet`;
    resetDeleteBtn();
    editDialog.showModal();
  }

  function updateEditTripGroup() {
    const isTrip = editType.value === TYPE_TRIP;
    editTripGroup.style.display = isTrip ? 'flex' : 'none';
    editSpecialGroup.style.display = editType.value === TYPE_PERSONAL && specialEnabled() ? 'flex' : 'none';
    if (isTrip && editTripSelect.options.length <= 1) renderEditTripSelect(store.get('kostentracker_trip', '') || '');
  }
  editType.addEventListener('change', updateEditTripGroup);
  function updateEditKk() { editKkDateRow.style.display = editKk.checked ? 'flex' : 'none'; }
  linkExclusive(editBar, editKk, updateEditKk);

  // Reise im Bearbeiten-Dialog: Auswahl der bekannten Reisen + „Neue Reise…“
  function renderEditTripSelect(selected) {
    const trips = knownTrips();
    if (selected && !trips.includes(selected)) trips.unshift(selected);
    editTripSelect.innerHTML = trips.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('') +
      `<option value="${NEW_TRIP}">＋ Neue Reise…</option>`;
    editTripSelect.value = selected && trips.includes(selected) ? selected : (trips[0] || NEW_TRIP);
    editTrip.value = '';
    updateEditTripInput();
  }

  function updateEditTripInput() {
    const isNew = editTripSelect.value === NEW_TRIP;
    editTrip.style.display = isNew ? 'block' : 'none';
    if (isNew && !editTrip.value) editTrip.value = currentMonthKey() + ' ';
  }

  editTripSelect.addEventListener('change', () => {
    updateEditTripInput();
    if (editTripSelect.value === NEW_TRIP) editTrip.focus();
  });

  function currentEditTrip() {
    return normalizeTrip(editTripSelect.value === NEW_TRIP ? editTrip.value : editTripSelect.value);
  }

  closeEditBtn.addEventListener('click', () => editDialog.close());

  function setEditBusy(busy) {
    editSaveBtn.disabled = busy;
    editDeleteBtn.disabled = busy;
  }

  editSaveBtn.addEventListener('click', async () => {
    if (!editingEntry) return;
    const amount = parseAmount(editAmount.value);
    if (isNaN(amount) || amount <= 0) {
      showToast('Bitte einen gültigen Betrag eingeben.', '⚠️', 'error');
      return;
    }
    const position = normalizePosition(editPosition.value);
    if (!position) {
      showToast('Bitte Wo/Wofür angeben.', '⚠️', 'error');
      return;
    }
    const editTripName = editType.value === TYPE_TRIP ? currentEditTrip() : '';
    if (editType.value === TYPE_TRIP && !editTripName) {
      showToast('Bitte einen Reisenamen angeben.', '✈️', 'error');
      return;
    }
    const newBar = barEnabled() && editBar.checked;
    if (newBar && isWithdrawal(position)) {
      showToast('Bargeld-Abhebung bitte ohne „Bar bezahlt“ speichern.', '💶', 'error', 4500);
      return;
    }
    const newCard = cardEnabled() && !newBar && editKk.checked;
    if (newCard && editKkDate.value && editDate.value && editKkDate.value < editDate.value) {
      showToast('Die Abbuchung liegt vor dem Kaufdatum.', '💳', 'error', 4500);
      return;
    }
    if (!navigator.onLine) {
      showToast('Bearbeiten geht nur online.', '📡', 'warning');
      return;
    }
    setEditBusy(true);
    try {
      const entryBody = {
        position, amount,
        date: isoToGerman(editDate.value) || editingEntry.date,
        paidBy: editPayer.value,
        type: editType.value,
        comment: editComment.value.trim()
      };
      if (tripsEnabled()) entryBody.trip = editTripName;
      if (specialEnabled()) entryBody.special = editType.value === TYPE_PERSONAL && editSpecial.checked;
      if (topfEnabled()) {
        // v3.29: kein Haken mehr. Typ und ⭐ unverändert → gespeicherten Wert behalten (alte Käufe aus dem Gehalt bleiben so),
        // sonst ableiten: ⭐ Anschaffung und „Gemeinsam einmalig“ = aus dem Topf
        const newSpecial = editType.value === TYPE_PERSONAL && editSpecial.checked;
        const unchanged = editType.value === editingEntry.type && newSpecial === !!editingEntry.special && newBar === !!editingEntry.bar;
        entryBody.topf = unchanged ? !!editingEntry.topf : !newBar && (newSpecial || editType.value === TYPE_SHARED);
      }
      if (barEnabled()) entryBody.bar = newBar;
      if (cardEnabled()) {
        entryBody.card = newCard;
        entryBody.cardDate = newCard && editKkDate.value ? isoToGerman(editKkDate.value) : '';
      }
      const result = await apiPost({
        action: 'update',
        id: editingEntry.id || undefined,
        row: editingEntry.row,
        expected: { position: editingEntry.position, amount: editingEntry.amount },
        entry: entryBody
      });
      if (result && result.success) {
        adjustMonth(editingEntry, -1);
        const updated = result.data;
        const editedKey = entryKey(editingEntry);
        sheetData.entries = sheetData.entries.map(x => (entryKey(x) === editedKey ? updated : x));
        sheetData.openCards = (sheetData.openCards || []).filter(x => entryKey(x) !== editedKey);
        adjustMonth(updated, +1);
        persistData();
        editDialog.close();
        renderAll();
        showToast('Eintrag aktualisiert.', '✏️');
        loadData(true);
      } else if (!handleAuthError(result)) {
        showToast(result && result.error ? result.error : 'Fehler beim Speichern', '❌', 'error', 5000);
        if (result && result.code === 'CONFLICT') { editDialog.close(); loadData(true); }
      }
    } catch (err) {
      showToast('Verbindung fehlgeschlagen: ' + err.message, '❌', 'error', 4500);
    } finally {
      setEditBusy(false);
    }
  });

  editDeleteBtn.addEventListener('click', async () => {
    if (!editingEntry) return;
    if (!deleteArmed) {
      deleteArmed = true;
      editDeleteBtn.classList.add('confirm');
      editDeleteBtn.textContent = 'Wirklich löschen?';
      setTimeout(() => { if (deleteArmed) resetDeleteBtn(); }, 4000);
      return;
    }
    if (!navigator.onLine) {
      showToast('Löschen geht nur online.', '📡', 'warning');
      return;
    }
    setEditBusy(true);
    try {
      const result = await apiPost({
        action: 'delete',
        id: editingEntry.id || undefined,
        row: editingEntry.row,
        expected: { position: editingEntry.position, amount: editingEntry.amount }
      });
      if (result && result.success) {
        adjustMonth(editingEntry, -1);
        const removedKey = entryKey(editingEntry);
        const removedRow = result.row || editingEntry.row;
        // Nachfolgende Zeilen rutschen im Sheet eine Zeile nach oben
        sheetData.entries = sheetData.entries
          .filter(x => entryKey(x) !== removedKey)
          .map(x => (x.row > removedRow ? { ...x, row: x.row - 1 } : x));
        sheetData.openCards = (sheetData.openCards || []).filter(x => entryKey(x) !== removedKey);
        persistData();
        editDialog.close();
        renderAll();
        showToast('Eintrag gelöscht.', '🗑️');
        loadData(true);
      } else if (!handleAuthError(result)) {
        showToast(result && result.error ? result.error : 'Fehler beim Löschen', '❌', 'error', 5000);
        if (result && result.code === 'CONFLICT') { editDialog.close(); loadData(true); }
      }
    } catch (err) {
      showToast('Verbindung fehlgeschlagen: ' + err.message, '❌', 'error', 4500);
    } finally {
      setEditBusy(false);
      resetDeleteBtn();
    }
  });

  // ---------- Übersicht ----------
  function currentMonthKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  function shiftMonth(key, delta) {
    const [y, m] = key.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  // Laufender Budgetmonat (Gehaltszyklus) aus dem Finanzplan; ohne Finanzplan bzw. älteres Backend = Kalendermonat
  function budgetMonthKey() {
    const b = planEnabled() && planData && planData.plan && planData.plan.budget;
    return (b && b.current) || currentMonthKey();
  }
  // Spätester wählbarer Monat: Kalendermonat oder – nach dem Gehaltseingang – schon der neue Budgetmonat
  function latestMonthKey() {
    const b = budgetMonthKey(), c = currentMonthKey();
    return b > c ? b : c;
  }

  function monthName(key, short = false) {
    const [y, m] = key.split('-').map(Number);
    return short ? `${MONTH_SHORT[m - 1]} ${String(y).slice(2)}` : `${MONTH_NAMES[m - 1]} ${y}`;
  }

  function getMonth(key) {
    const m = sheetData && (sheetData.months || []).find(x => x.month === key);
    return m || { month: key, family: {}, personal: {}, trip: {}, shared: {}, count: 0 };
  }

  // ---------- Kleinausgaben-Analyse (nur Typ leer/„Familie“, ohne Reise, Anschaffung, Persönlich) ----------
  // Generische 6-Monats-Tabelle je Person für einen Kosten-Topf (family | personal | shared | trip)
  function sixMonthHtml(bucket, opts) {
    const cSa = opts.colorSa, cSo = opts.colorSo;
    const running = summaryMonth === currentMonthKey();
    // Laufender Monat ist unvollständig → Ø über die 6 abgeschlossenen Monate davor
    const end = running ? shiftMonth(summaryMonth, -1) : summaryMonth;
    const keys = [];
    for (let i = 0; i < 6; i++) keys.push(shiftMonth(end, -i)); // neuester zuerst
    const val = (k) => {
      const mm = getMonth(k);
      const b = mm[bucket] || {};
      const sa = b.Sascha || 0;
      const so = b.Sonja || 0;
      return { k, sa, so, t: sa + so };
    };
    const rows = keys.map(val);
    const avgSa = rows.reduce((a, r) => a + r.sa, 0) / 6;
    const avgSo = rows.reduce((a, r) => a + r.so, 0) / 6;
    const avgT = avgSa + avgSo;
    const cur = running ? val(summaryMonth) : null;
    const maxT = Math.max(1, avgT, ...rows.map(r => r.t), cur ? cur.t : 0);

    const rowHtml = (r, extraCls = '', label = monthName(r.k, true)) => `
      <span class="lbl ${extraCls}">${label}</span>
      <span class="num ${extraCls}">${fmtEur(r.sa)}</span>
      <span class="num ${extraCls}">${fmtEur(r.so)}</span>
      <span class="num tot ${extraCls}">${fmtEur(r.t)}</span>
      <div class="stack"><span style="height:100%; border-radius:4px 0 0 4px; background:${cSa}; width:${(r.sa / maxT) * 100}%"></span><span style="height:100%; border-radius:0 4px 4px 0; background:${cSo}; width:${(r.so / maxT) * 100}%"></span><span class="avg-mark" style="left:${(avgT / maxT) * 100}%"></span></div>`;

    const shareSa = avgT > 0 ? Math.round((avgSa / avgT) * 100) : 0;
    let curNote = '';
    if (cur) {
      const pct = avgT > 0 ? Math.round((cur.t / avgT) * 100) : 0;
      curNote = `<div class="muted-note" style="text-align:left;">${MONTH_NAMES[Number(summaryMonth.slice(5)) - 1]} läuft noch: bisher ${fmtEur(cur.t)}${avgT > 0 ? ` = ${pct} % des 6-Monats-Ø` : ''} (nicht im Ø enthalten).</div>`;
    }

    return `<div style="display:flex; flex-direction:column; gap:10px;">
      ${opts.title ? `<div class="card-title" style="margin-top:6px; border-top:1px dashed var(--line); padding-top:12px;"><span>${opts.title}</span></div>` : ''}
      <div class="legend"><span><i style="background:${cSa}"></i>Sascha</span><span><i style="background:${cSo}"></i>Sonja</span><span><i style="background:var(--ink)"></i>Ø 6 Monate</span></div>
      <div class="small-kpis">
        <div class="small-kpi"><div class="k">Ø Sascha</div><div class="v">${fmtEur(avgSa)}</div></div>
        <div class="small-kpi"><div class="k">Ø Sonja</div><div class="v">${fmtEur(avgSo)}</div></div>
        <div class="small-kpi"><div class="k">Ø Gesamt</div><div class="v">${fmtEur(avgT)}</div></div>
      </div>
      <div class="small-grid">
        <span class="h">Monat</span><span class="h">Sascha</span><span class="h">Sonja</span><span class="h">Gesamt</span>
        ${cur ? rowHtml(cur, 'running', monthName(cur.k, true) + '*') : ''}
        ${rows.map(r => rowHtml(r)).join('')}
        <span class="lbl avg">Ø 6 M.</span>
        <span class="num avg">${fmtEur(avgSa)}</span>
        <span class="num avg">${fmtEur(avgSo)}</span>
        <span class="num avg">${fmtEur(avgT)}</span>
      </div>
      ${curNote}
      <div class="muted-note" style="text-align:left;">${avgT > 0 ? `Anteil im Ø: Sascha ${shareSa} % · Sonja ${100 - shareSa} % · ` : ''}Zeitraum ${monthName(keys[5], true)} – ${monthName(keys[0], true)}.${opts.note ? ' ' + opts.note : ''}</div></div>`;
  }

  function renderSmallSpend() {
    summarySmall.innerHTML = sixMonthHtml('family', {
      colorSa: 'var(--c-fam)', colorSo: 'var(--c-so)',
      note: 'Nur Typ „Familie“ bzw. leer – ohne Reisen, gemeinsame Einmalzahlungen und persönliche Kosten.'
    });
  }

  // ---------- Gesamtkosten aller Arten: letzte 6 Monate ----------
  const TOTAL_PARTS = [
    { key: 'family', label: 'Kleinausgaben', color: 'var(--c-fam)' },
    { key: 'trip', label: 'Reise', color: 'var(--c-trip)' },
    { key: 'shared', label: 'Gemeinsam einmalig', color: 'var(--c-shared)' },
    { key: 'personal', label: 'Persönlich', color: 'var(--c-per)' }
  ];
  const sumObj = (o) => Object.values(o || {}).reduce((a, b) => a + (Number(b) || 0), 0);

  function renderTotalTrend() {
    const running = summaryMonth === currentMonthKey();
    const end = running ? shiftMonth(summaryMonth, -1) : summaryMonth;
    const keys = [];
    for (let i = 0; i < 6; i++) keys.push(shiftMonth(end, -i)); // neuester zuerst
    const val = (k) => {
      const mm = getMonth(k);
      const parts = TOTAL_PARTS.map(p => sumObj(mm[p.key]));
      return { k, parts, t: parts.reduce((a, b) => a + b, 0) };
    };
    const rows = keys.map(val);
    const cur = running ? val(summaryMonth) : null;
    const avgParts = TOTAL_PARTS.map((_, i) => rows.reduce((a, r) => a + r.parts[i], 0) / 6);
    const avgT = avgParts.reduce((a, b) => a + b, 0);
    const maxT = Math.max(1, avgT, ...rows.map(r => r.t), cur ? cur.t : 0);

    const rowHtml = (r, cls = '', label = monthName(r.k, true)) => `
      <div>
        <div class="sum-row ${cls}" style="font-size:0.85rem;"><span class="${cls ? '' : 'lbl'}" style="color:var(--muted);">${label}</span><span class="val">${fmtEur(r.t)}</span></div>
        <div class="stack" style="margin-top:4px;">
          ${r.parts.map((v, i) => v > 0 ? `<span style="width:${(v / maxT) * 100}%; background:${TOTAL_PARTS[i].color}; height:100%;"></span>` : '').join('')}
          <span class="avg-mark" style="left:${(avgT / maxT) * 100}%"></span>
        </div>
        <div class="muted-note" style="text-align:left; font-size:0.7rem;">${TOTAL_PARTS.map((p, i) => r.parts[i] > 0 ? `${p.label} ${fmtEur(r.parts[i])}` : '').filter(Boolean).join(' · ') || 'Keine Einträge'}</div>
      </div>`;

    summaryTrend.innerHTML = `
      <div class="small-kpis" style="grid-template-columns: 1fr 1fr;">
        <div class="small-kpi"><div class="k">Ø Gesamt / Monat</div><div class="v">${fmtEur(avgT)}</div></div>
        <div class="small-kpi"><div class="k">davon Kleinausgaben</div><div class="v">${avgT > 0 ? Math.round((avgParts[0] / avgT) * 100) : 0} %</div></div>
      </div>
      ${cur ? rowHtml(cur, 'running', monthName(cur.k, true) + '* (läuft)') : ''}
      ${rows.map(r => rowHtml(r)).join('')}
      <div class="sum-row total"><span>Ø 6 Monate</span><span class="val">${fmtEur(avgT)}</span></div>
      <div class="muted-note" style="text-align:left;">Ø je Art: ${TOTAL_PARTS.map((p, i) => `${p.label} ${fmtEur(avgParts[i])}`).join(' · ')}. Alle Einträge im Sheet, Sascha und Sonja zusammen. Reisen zählen im Monat der Buchung.${barEnabled() ? ' Ohne bar bezahlte Einträge, dafür mit den Bargeld-Abhebungen.' : ''}</div>`;
  }

  function targetSpan(val, target, max) {
    if (!target) return '';
    const cls = val <= target ? 'target-ok' : (max && val <= max ? '' : 'target-bad');
    return ` <span class="${cls}" style="font-size:0.75rem;">(Ziel ≤ ${fmtEur(target)}${max ? `, max. ${fmtEur(max)}` : ''})</span>`;
  }

  // ---------- Finanzplan (privat, aus dem eigenen Sheet „Finanzplan“) ----------
  function privateToken() { return store.get('kostentracker_private_token', '') || ''; }
  function planEnabled() {
    return !!(sheetData && Array.isArray(sheetData.features) && sheetData.features.includes('plan'));
  }

  let planAuthWarned = false;
  async function loadPlan() {
    if (!planEnabled() || !navigator.onLine) { renderPlan(); return; }
    try {
      const result = await apiGet('plan', { ptoken: privateToken() || getApiConfig().secretToken || '' });
      if (result && result.success) {
        planData = result;
        store.setJSON('kostentracker_plan', planData);
      } else if (result && result.code === 'PRIVATE_AUTH') {
        planData = null;
        store.setJSON('kostentracker_plan', null);
        if (privateToken() && !planAuthWarned) { showToast('Privat-Token passt nicht – Finanzplan bleibt ausgeblendet.', '🔒', 'warning', 4500); planAuthWarned = true; }
      } else if (!handleAuthError(result)) {
        console.warn('Finanzplan nicht geladen:', result && result.error);
      }
    } catch (err) {
      console.warn('Finanzplan laden fehlgeschlagen:', err);
    }
    renderPlan();
  }

  /** Reisen kommen aus dem Topf: raus aus der Monatsbilanz, dafür unter „Aus dem Topf bezahlt“ (Backend vor v3.32 zieht sie noch ab). */
  function tripsOutOfBalance(st) {
    const aus = st && st.giro && st.giro.ausTopf;
    if (!aus || aus.reisen !== undefined) return st;
    const trips = st.reisen || 0;
    const add = (v) => Math.round((v + trips) * 100) / 100;
    return { ...st, bilanz: add(st.bilanz),
      giro: { ...st.giro, bilanz: add(st.giro.bilanz), ausTopf: { ...aus, summe: add(aus.summe), reisen: trips } } };
  }

  function renderPlan() {
    if (summaryMonth) monthNext.disabled = summaryMonth >= latestMonthKey(); // Budgetmonat kann nach dem Laden des Finanzplans weiter sein
    const show = planEnabled() && planData && planData.success;
    planCard.style.display = show ? 'flex' : 'none';
    if (!show) { summaryPlan.innerHTML = ''; return; }
    const p = planData.plan || {};
    const t = planData.targets || {};
    const m = (planData.months || []).find(x => x.month === summaryMonth);
    const eur = (v) => (v === null || v === undefined ? '–' : fmtEur(v));
    const row = (label, val, extra = '') => `<div class="sum-row"><span>${label}${extra}</span><span class="val">${eur(val)}</span></div>`;

    // Block 1: Ist-Werte des gewählten Monats (ändern sich mit der Monatswahl)
    let monthBody;
    if (!m) {
      monthBody = '<div class="muted-note" style="text-align:left;">Für diesen Monat stehen noch keine Werte im Finanzplan.</div>';
    } else {
      const wd = (planData.withdrawals || []).filter(w => (w.month || w.iso.slice(0, 7)) === summaryMonth);
      const wdList = wd.length
        ? `<div class="close-list">${wd.map(w => `<div><span>${escapeHtml(w.date)} · ${escapeHtml(w.purpose || 'Entnahme')}${w.planned ? '' : ' · ungeplant'}</span><span>${fmtEur(w.amount)}</span></div>`).join('')}</div>`
        : '';
      const persCls = !t.sonstige ? '' : (m.sonstige <= t.sonstige ? 'target-ok' : (t.sonstigeMax && m.sonstige <= t.sonstigeMax ? '' : 'target-bad'));
      const st = tripsOutOfBalance(m.stmt);
      const rk = st && st.topf.reisekosten; // geparkte Firmenerstattung, ab Backend v3.30
      // Netto wie „Dashboard Finanzplan“ Zeile 61: Sparrate + Extra-Einzahlungen − Entnahmen, geparkte Reisekosten laufen nur durch
      const sparrateIst = m.hasSparrate ? m.sparrate : 0; // erst ab Eintrag im Blatt Monate, sonst wäre der Topf höher als das Tagesgeld
      const nettoTopf = st
        ? Math.round((sparrateIst + st.topf.extra - st.topf.entnahmen - (rk ? rk.einzahlung - rk.entnahme : 0)) * 100) / 100
        : m.netto;
      const ok = nettoTopf >= 0;
      const pct = (v) => (st && st.einnahmen.summe) ? `<span class="pct">${(v / st.einnahmen.summe * 100).toFixed(1).replace('.', ',')} %</span>` : '';
      const line = (label, val, o = {}) => {
        if (o.hideZero && !val) return '';
        const cls = ['sum-row', o.sub ? 'sub' : '', o.total ? 'total' : '', o.key ? 'key' : ''].filter(Boolean).join(' ');
        const v = (o.signed && val) ? `<span class="${val < 0 ? 'target-bad' : 'target-ok'}">${val > 0 ? '+' : ''}${fmtEur(val)}</span>` : eur(val);
        return `<div class="${cls}"><span>${label}</span><span class="val">${v}${o.pct ? pct(val) : ''}</span></div>`;
      };
      const stmtHtml = st ? `
        <div class="small-kpis two">
          <div class="small-kpi"><div class="k">Monatsbilanz</div><div class="v ${st.bilanz < 0 ? 'target-bad' : 'target-ok'}">${eur(st.bilanz)}</div></div>
          <div class="small-kpi"><div class="k">Topf Monatsende</div><div class="v">${m.topf !== null ? eur(m.topf) : '–'}</div></div>
        </div>
        <div class="plan-section">
          <h4>Einnahmen</h4>
          ${line('Nettogehalt', st.einnahmen.netto, { pct: 1 })}
          ${line('Kindergeld', st.einnahmen.kindergeld, { pct: 1 })}
          ${line('Summe Einnahmen', st.einnahmen.summe, { total: 1 })}
          ${st.einnahmen.zusatz ? `<div class="muted-note" style="text-align:left;">Zusätzlich ${fmtEur(st.einnahmen.zusatz)} Zusatzeinnahmen (Giro, nicht in der Bilanz)</div>` : ''}
        </div>
        <div class="plan-section">
          <h4>Feste Kosten &amp; Sparen</h4>
          ${line('Fixkosten Familie', st.fix.familie, { pct: 1 })}
          ${line('Eigene Fixkosten', st.fix.eigene, { pct: 1 })}
          ${line('davon Auto', st.fix.auto, { sub: 1, hideZero: 1 })}
          ${line('davon Versicherung', st.fix.versicherung, { sub: 1, hideZero: 1 })}
          ${line('davon Abos', st.fix.abos, { sub: 1, hideZero: 1 })}
          ${line('davon Sonstiges', st.fix.sonstiges, { sub: 1, hideZero: 1 })}
          ${line('Sparen Tagesgeld (Topf)' + (m.hasSparrate ? '' : ' <span class="muted-note">(geplant)</span>'), st.fix.sparTopf, { pct: 1 })}
          ${line('Sparen ETF', st.fix.etf, { pct: 1 })}
          ${line('Summe Feste Kosten &amp; Sparen', st.fix.summe, { total: 1 })}
          ${line('Frei verfügbar', st.fix.frei, { key: 1, signed: 1 })}
        </div>
        <div class="plan-section">
          <h4>Variable Kosten</h4>
          ${line('Familie variabel (von dir bezahlt)', st.famVar.summe)}
          ${line('davon Lebensmittel', st.famVar.lebensmittel, { sub: 1, hideZero: 1 })}
          ${line('&nbsp;&nbsp;inkl. Kaffee ☕', st.famVar.kaffee, { sub: 1, hideZero: 1 })}
          ${line('davon Gastro &amp; Ausgehen', st.famVar.gastro, { sub: 1, hideZero: 1 })}
          ${line('davon Drogerie &amp; Gesundheit', st.famVar.drogerie, { sub: 1, hideZero: 1 })}
          ${line('davon Kleidung', st.famVar.kleidung, { sub: 1, hideZero: 1 })}
          ${line('davon Spende', st.famVar.spende, { sub: 1, hideZero: 1 })}
          ${line('davon Sonstiges', st.famVar.sonstiges, { sub: 1, hideZero: 1 })}
          ${line('Persönlich Alltag' + targetSpan(m.sonstige, t.sonstige, t.sonstigeMax), st.pers.summe)}
          ${line('davon Bargeld', st.pers.bargeld, { sub: 1, hideZero: 1 })}
          ${line('davon Kleidung', st.pers.kleidung, { sub: 1, hideZero: 1 })}
          ${line('davon Gastro &amp; Ausgehen', st.pers.gastro, { sub: 1, hideZero: 1 })}
          ${line('davon Drogerie &amp; Gesundheit', st.pers.drogerie, { sub: 1, hideZero: 1 })}
          ${line('davon Spende', st.pers.spende, { sub: 1, hideZero: 1 })}
          ${line('davon Sonstiges', st.pers.sonstiges, { sub: 1, hideZero: 1 })}
          ${line('Summe Alltag', st.alltag, { total: 1 })}
        </div>
        <div class="plan-section">
          <h4>Bilanz</h4>
          ${line('Bilanz vor Anschaffungen', st.bilanzVor, { signed: 1 })}
          ${line('− ½ gemeinsame Anschaffungen' + (st.gemeinsamTopf !== undefined ? ' (aus dem Alltag bezahlt)' : ''), st.gemeinsam, { hideZero: 1 })}
          ${line('− ⭐ Persönliche Anschaffungen (aus dem Alltag bezahlt)', st.sonder, { hideZero: 1 })}
          ${line('Monatsbilanz', st.bilanz, { total: 1, signed: 1 })}
          ${st.sonderTopf !== undefined
            ? `${st.sonderTopf ? `<div class="muted-note" style="text-align:left;">🪣 ${fmtEur(st.sonderTopf)} ⭐ Anschaffungen aus dem Topf bezahlt – nicht in der Bilanz</div>` : ''}${st.gemeinsamTopf ? `<div class="muted-note" style="text-align:left;">🪣 ${fmtEur(st.gemeinsamTopf)} ½ gemeinsame Anschaffungen aus dem Topf bezahlt – nicht in der Bilanz</div>` : ''}${st.ruecklageFix ? `<div class="muted-note" style="text-align:left;">🪣 ${fmtEur(st.ruecklageFix)} Rücklage-Fixkosten (z. B. Räderwechsel) – nicht in der Bilanz</div>` : ''}`
            : (st.ruecklage ? `<div class="muted-note" style="text-align:left;">🪣 ${fmtEur(st.ruecklage)} Rücklage/aus Topf bezahlt – zählt nicht in die Bilanz</div>` : '')}
          ${st.reisen ? `<div class="muted-note" style="text-align:left;">🪣 ${fmtEur(st.reisen)} Reisen aus dem Topf bezahlt – nicht in der Bilanz</div>` : ''}
          ${st.karteOffen ? `<div class="muted-note" style="text-align:left;">💳 ${fmtEur(st.karteOffen)} Kreditkarte, noch nicht abgebucht – zählt erst im Monat der Abbuchung</div>` : ''}
        </div>
        <div class="plan-section">
          <h4>Topf-Bewegungen</h4>
          ${line('＋ Zufluss Sparrate' + (m.hasSparrate ? '' : ' <span class="muted-note">(noch nicht eingetragen)</span>'), sparrateIst)}
          ${line('＋ Extra-Einzahlungen' + (st.topf.herkunft ? ` <span class="muted-note">(${escapeHtml(st.topf.herkunft)})</span>` : ''), st.topf.extra, { hideZero: 1 })}
          ${rk ? line('davon berufliche Reisekosten', rk.einzahlung, { sub: 1, hideZero: 1 }) : ''}
          ${line('− Entnahmen gesamt' + (st.topf.ungeplant ? ` <span class="target-bad" style="font-size:0.75rem;">(davon ungeplant ${fmtEur(st.topf.ungeplant)})</span>` : ''), st.topf.entnahmen)}
          ${line('davon Reise', st.topf.reise, { sub: 1, hideZero: 1 })}
          ${line('davon Anschaffung &amp; Sonstiges', st.topf.anschaffung, { sub: 1, hideZero: 1 })}
          ${line('davon Sonderzahlung', st.topf.sonderzahlung, { sub: 1, hideZero: 1 })}
          ${rk ? line('davon berufliche Reisekosten', rk.entnahme, { sub: 1, hideZero: 1 }) : ''}
          ${wdList}
          ${line('Netto im Topf' + (rk && (rk.einzahlung || rk.entnahme) ? ' <span class="muted-note">(ohne berufliche Reisekosten)</span>' : '') + ' <span class="plan-status ' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'stabil' : 'schrumpft') + '</span>', nettoTopf, { total: 1, signed: 1 })}
          ${line('Topf-Stand Monatsende', st.topf.stand, { key: 1 })}
          ${st.topf.split ? `${line('davon Reisen', st.topf.split.reise, { sub: 1 })}${line('davon Anschaffungen', st.topf.split.ansch, { sub: 1 })}${line('davon Rücklage', st.topf.split.ruecklage, { sub: 1 })}` : ''}
          ${rk ? line('davon berufliche Reisekosten (geparkt)', rk.stand, { sub: 1, hideZero: 1 }) : ''}
        </div>
        <div class="plan-section">
          <h4>Girokonto, rechnerisch</h4>
          ${line('Monatsbilanz', st.giro.bilanz, { signed: 1 })}
          ${line('＋ Zusatzeinnahmen', st.giro.zusatz, { hideZero: 1 })}
          ${line('＋ Entnahmen Topf', st.giro.entnahmen, { hideZero: 1 })}
          ${line('− Extra-Einzahlungen Topf', st.giro.extra, { hideZero: 1 })}
          ${rk ? `${line('＋ Reisekosten-Erstattung der Firma', rk.einzahlung, { hideZero: 1 })}
          ${line('− Reisekosten Kreditkarte', rk.entnahme, { hideZero: 1 })}` : ''}
          ${st.giro.ausTopf ? `${line('− Aus dem Topf bezahlt', st.giro.ausTopf.summe, { hideZero: 1 })}
          ${line('davon Fixkosten mit Rücklage', st.giro.ausTopf.fixkosten, { sub: 1, hideZero: 1 })}
          ${line('davon ⭐ Käufe', st.giro.ausTopf.sonder, { sub: 1, hideZero: 1 })}
          ${line('davon Rücklage-Käufe', st.giro.ausTopf.ruecklage, { sub: 1, hideZero: 1 })}
          ${line('davon gemeinsame Anschaffungen (voll)', st.giro.ausTopf.gemeinsam, { sub: 1, hideZero: 1 })}
          ${line('davon gemeinsame Sonderzahlungen (voll)', st.giro.ausTopf.sonderzahlungen, { sub: 1, hideZero: 1 })}
          ${line('davon Reisen', st.giro.ausTopf.reisen, { sub: 1, hideZero: 1 })}
          ${line('＋ Ausgleich von Sonja', st.giro.ausgleich, { hideZero: 1 })}` : ''}
          ${line('Veränderung Girokonto', st.giro.veraenderung, { total: 1, signed: 1 })}
          ${typeof st.giro.kontoRechnerisch === 'number' ? `${line('Kontostand vor Gehaltseingang', st.giro.kontoVor)}
          ${line('Kontostand, rechnerisch', st.giro.kontoRechnerisch, { key: 1 })}
          ${typeof st.giro.kontoNach === 'number' ? `${line('Kontostand vor nächstem Gehalt (echt)', st.giro.kontoNach)}
          ${line('Abweichung (ungetrackt)', st.giro.abweichung, { signed: 1 })}` : ''}` : ''}
        </div>` : '';
      monthBody = st ? stmtHtml : `
        <div class="small-kpis two">
          <div class="small-kpi"><div class="k">Topf Monatsende</div><div class="v">${m.topf !== null ? eur(m.topf) : '–'}</div></div>
          <div class="small-kpi"><div class="k">Persönlich laufend</div><div class="v ${persCls}">${eur(m.sonstige)}</div></div>
        </div>
        <div class="plan-section">
          <h4>Topf</h4>
          ${row('Sparrate', m.sparrate)}
          ${m.extra ? row('＋ Einzahlungen Topf (extra)', m.extra, m.herkunft ? ` <span class="muted-note">(${escapeHtml(m.herkunft)})</span>` : '') : ''}
          ${row('− Entnahmen Topf', m.entnahmen, m.ungeplant ? ` <span class="target-bad" style="font-size:0.75rem;">(davon ungeplant ${fmtEur(m.ungeplant)})</span>` : '')}
          ${wdList}
          <div class="sum-row total"><span>Netto im Topf <span class="plan-status ${ok ? 'ok' : 'bad'}">${ok ? 'stabil' : 'schrumpft'}</span></span><span class="val">${eur(m.netto)}</span></div>
        </div>
        ${m.zusatz ? `<div class="plan-section">
          <h4>Zusatzeinnahmen</h4>
          <div class="sum-row"><span>Bonus, Steuer usw. (aufs Giro)</span><span class="val">${fmtEur(m.zusatz)}</span></div>
        </div>` : ''}
        <div class="plan-section">
          <h4>Deine Ausgaben</h4>
          ${row('Persönlich laufend', m.sonstige, targetSpan(m.sonstige, t.sonstige, t.sonstigeMax))}
          ${row('⭐ Persönliche Anschaffungen', m.sonder)}
          ${m.topfBezahlt ? row('🪣 Aus Topf bezahlt', m.topfBezahlt, ' <span class="muted-note">(nicht im Alltag)</span>') : ''}
          ${row('Kleidung', m.kleidung)}
          ${row('Bargeld', m.bargeld, targetSpan(m.bargeld, t.bargeld))}
          ${row('½ gemeinsame Anschaffungen', m.gemeinsam)}
          ${row('Lebensmittel (von dir bezahlt)', m.lebensmittel, targetSpan(m.lebensmittel, t.lebensmittel))}
          ${row('ETF inkl. Noah', m.etf)}
        </div>`;
    }
    const runningBudget = summaryMonth === budgetMonthKey();
    const rangeSub = (m && m.start && m.end)
      ? `Budgetmonat ${escapeHtml(isoToGerman(m.start))} – ${escapeHtml(isoToGerman(m.end))}${runningBudget ? ' · <strong>läuft</strong>' : ''}. Beginnt mit dem Gehaltseingang${m.gehalt ? '' : ' (Standardtag; weicht das Gehalt ab, im Finanzplan „Monate“ Spalte U eintragen)'}. Ändert sich mit der Monatswahl oben.`
      : 'Tatsächliche Werte dieses Monats. Ändern sich mit der Monatswahl oben.';
    const jumpKey = budgetMonthKey();
    const jumpHtml = (jumpKey !== summaryMonth && jumpKey > currentMonthKey() && summaryMonth === currentMonthKey())
      ? `<button type="button" class="icon-btn" id="plan-jump-budget" style="align-self:flex-start;">→ Zum laufenden Budgetmonat ${escapeHtml(monthName(jumpKey))}</button>`
      : '';
    const monthHtml = `
      <div class="plan-block ist">
        <div class="plan-block-head">
          <span class="plan-tag">Ist</span>
          <span class="plan-block-title">${escapeHtml(monthName(summaryMonth))}</span>
        </div>
        <div class="plan-block-sub">${rangeSub}</div>
        ${jumpHtml}
        ${monthBody}
      </div>`;

    // Block 2: Planrechnung für einen Durchschnittsmonat (unabhängig von der Monatswahl)
    // Gleiche Zahlen und Namen wie „Dashboard Sascha“ und „Sascha Monats-Fixkostenübersicht“.
    const pf = (v) => (v === null || v === undefined) ? '–'
      : `<span class="${v < 0 ? 'target-bad' : 'target-ok'}">${v > 0 ? '+' : ''}${fmtEur(v)}</span>`;
    const g = (label, x, y, cls = '') => `<tr class="${cls}"><td>${label}</td><td>${x}</td><td>${y}</td></tr>`;
    const al = p.puffer && p.puffer.m3 && p.puffer.m6 ? p.puffer : null;
    const an = p.anschaffungen && p.anschaffungen.m6 && p.anschaffungen.m12 ? p.anschaffungen : null;
    const base = (p.netto || 0) + (p.kindergeld || 0) - (p.fixkosten || 0);
    const alltagHtml = al ? `
        <div class="plan-section">
          <h4>So entsteht der Alltagspuffer</h4>
          <table class="plan-grid">
            <tr><th></th><th>Ø 3 Mon.</th><th>Ø 6 Mon.</th></tr>
            ${g('Gehalt + Kindergeld − laufende Fixkosten & Sparen', eur(base), eur(base))}
            ${g('− Ø Familie variabel (von dir)', eur(al.m3.familie), eur(al.m6.familie))}
            ${g('− Ø Persönlich Alltag', eur(al.m3.alltag), eur(al.m6.alltag))}
            ${g('= Alltagspuffer', pf(al.m3.puffer), pf(al.m6.puffer), 'strong')}
          </table>
        </div>` : `
        <div class="plan-section">
          <h4>So entsteht der Alltagspuffer</h4>
          ${row('Gehalt + Kindergeld', (p.netto || 0) + (p.kindergeld || 0))}
          ${row('− Laufende Fixkosten & Sparen', p.fixkosten)}
          ${row('− Ø Familie variabel (von dir)', p.familie)}
          ${row('− Ø Persönlich Alltag', p.alltag)}
          <div class="sum-row total"><span>Alltagspuffer</span><span class="val">${eur(p.freiraum)}</span></div>
        </div>`;
    const anschHtml = an ? (() => {
      const pers6 = an.m6.pers, pers12 = an.m12.pers, gem6 = an.m6.gem, gem12 = an.m12.gem;
      const rest = (p.restpuffer !== null && p.restpuffer !== undefined) ? p.restpuffer : (p.freiraum - pers12 - gem12);
      return `
        <div class="plan-section">
          <h4>Anschaffungen und Restpuffer</h4>
          <table class="plan-grid">
            <tr><th></th><th>Ø 6 Mon.</th><th>Ø 12 Mon.</th></tr>
            ${g('⭐ Persönliche Anschaffungen', eur(pers6), eur(pers12))}
            ${g('½ Gemeinsame Anschaffungen', eur(gem6), eur(gem12))}
            ${g('= Anschaffungen gesamt', eur(pers6 + gem6), eur(pers12 + gem12), 'strong')}
          </table>
          ${row('Alltagspuffer (Ø 3 Mon.)', p.freiraum)}
          ${row('− Anschaffungen (Ø 12 Mon.)', pers12 + gem12)}
          <div class="sum-row total"><span>Restpuffer nach Anschaffungen</span><span class="val">${pf(rest)}</span></div>
          <div class="muted-note" style="text-align:left;">Alltag über 3 Monate, weil du ihn schnell steuern kannst. Anschaffungen über 12 Monate, damit einzelne große Käufe das Bild nicht verzerren. Minus = Anschaffungen belasten den Alltagspuffer.</div>
        </div>`;
    })() : '';
    const at = p.anschaffungenTopf && p.anschaffungenTopf.zufluss !== null && p.anschaffungenTopf.zufluss !== undefined ? p.anschaffungenTopf : null;
    const topfAnschHtml = at ? `
        <div class="plan-section">
          <h4>Anschaffungen aus dem Topf</h4>
          ${at.gemSchnitt12 !== undefined ? row('⭐ Persönlich aus dem Topf bezahlt (Ø 12 Mon.)', at.persSchnitt12) + row('½ gemeinsame Anschaffungen aus dem Topf (Ø 12 Mon.)', at.gemSchnitt12) + row('Summe aus dem Topf (Ø 12 Mon.)', at.schnitt12) : row('⭐ Persönlich aus dem Topf bezahlt (Ø 12 Mon.)', at.schnitt12)}
          ${row('Topf-Zufluss Anschaffungen &amp; Sonstiges / Monat', at.zufluss)}
          <div class="sum-row total"><span>Rest vom Zufluss</span><span class="val">${pf(at.rest)}</span></div>
          <div class="muted-note" style="text-align:left;">Minus = du holst mehr aus dem Topf, als du dafür einzahlst. Der Haken „Aus Topf“ gilt seit Dezember 2026, der Durchschnitt baut sich erst auf. Laufender Monat: ${fmtEur(at.aktuellerMonat || 0)}.</div>
        </div>` : '';
    const restKpi = (p.restpuffer !== null && p.restpuffer !== undefined) ? p.restpuffer : null;
    const calc = `
      <div class="plan-block plan">
        <div class="plan-block-head">
          <span class="plan-tag">Plan</span>
          <span class="plan-block-title">Durchschnittsmonat</span>
        </div>
        <div class="plan-block-sub">Was in einem Monat mit durchschnittlichen variablen Kosten übrig bleibt. Gilt für jeden Monat gleich.</div>
        <div class="small-kpis two">
          <div class="small-kpi"><div class="k">Alltagspuffer / Monat</div><div class="v ${p.freiraum < 0 ? 'target-bad' : 'target-ok'}">${eur(p.freiraum)}</div></div>
          ${restKpi !== null
            ? `<div class="small-kpi"><div class="k">Restpuffer nach Anschaffungen</div><div class="v">${pf(restKpi)}</div></div>`
            : `<div class="small-kpi"><div class="k">Ø Persönlich Alltag</div><div class="v">${eur(p.alltag)}</div></div>`}
        </div>
        ${alltagHtml}
        ${anschHtml}
        ${topfAnschHtml}
        <div class="plan-section">
          <h4>So verteilt sich die Sparrate im Topf</h4>
          ${row('Sparrate', p.sparrate)}
          ${row('− Rücklage Sonderzahlungen', p.ruecklage)}
          ${row('− Reisebudget (dein Anteil)', p.reisebudget)}
          <div class="sum-row total"><span>Rest für Anschaffungen & Extras</span><span class="val">${eur(p.topfRest)}</span></div>
        </div>
      </div>`;

    const saldo = planData.saldoSonja || 0;
    const saldoHtml = Math.abs(saldo) >= 0.01
      ? `<div class="settle">🛋️ Gemeinsame Sonderzahlungen: <strong>${saldo > 0 ? 'Sonja → Sascha' : 'Sascha → Sonja'}: ${fmtEur(Math.abs(saldo))}</strong> offen</div>`
      : '';
    const when = planData.generatedAt ? new Date(planData.generatedAt) : null;
    summaryPlan.innerHTML = monthHtml + calc + saldoHtml +
      `<div class="muted-note" style="text-align:left;">Aus deinem Sheet „Finanzplan“${when ? ` · Stand ${when.toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}` : ''}. Nur auf diesem Gerät sichtbar.</div>`;
    const jumpBtn = document.getElementById('plan-jump-budget');
    if (jumpBtn) jumpBtn.addEventListener('click', () => { summaryMonth = budgetMonthKey(); renderSummary(); });
  }

  // Info-Zeile: bar bezahlt, nicht in den Summen darüber (die Bargeld-Abhebung zählt schon)
  function cashRow(m, bucket, payer) {
    const b = (m.cash && m.cash[bucket]) || {};
    const sum = payer ? b[payer] || 0 : sumObj(b);
    return sum > 0
      ? `<div class="sum-row" style="font-size:0.88rem; color:var(--muted);"><span>💶 Bar bezahlt (Info, nicht enthalten)</span><span class="val">${fmtEur(sum)}</span></div>`
      : '';
  }

  // ---------- Gemeinsame Sonderzahlungen (Typ „Anschaffung“) ----------
  function renderShared(m) {
    sharedCard.style.display = sharedEnabled() ? 'flex' : 'none';
    if (!sharedEnabled()) return;
    const key = summaryMonth;
    const list = (sheetData.entries || []).filter(e => e.type === TYPE_SHARED && e.iso && e.iso.slice(0, 7) === key);
    const total = Object.values(m.shared || {}).reduce((a, b) => a + b, 0);
    let last12 = 0;
    for (let i = 0; i < 12; i++) {
      const mm = getMonth(shiftMonth(currentMonthKey(), -i));
      last12 += Object.values(mm.shared || {}).reduce((a, b) => a + b, 0);
    }
    const items = list.length
      ? `<div class="close-list">${list.map(e => `<div><span>${escapeHtml(e.date)} · ${escapeHtml(e.position)} · ${escapeHtml(e.paidBy)}${e.topf ? ' · 🪣 aus Topf' : ''}${e.bar ? ' · 💶 bar' : ''}${e.card && !e.cardIso ? ' · 💳 offen' : ''}</span><span>${fmtEur(e.amount)}</span></div>`).join('')}</div>`
      : (total > 0 ? '' : '<div class="muted-note" style="text-align:left;">Keine gemeinsamen Sonderzahlungen in diesem Monat.</div>');
    summaryShared.innerHTML = `
      ${items}
      ${total > 0 ? `<div class="sum-row total"><span>Gesamt</span><span class="val">${fmtEur(total)}</span></div>
      <div class="sum-row"><span>je Person (50 %)</span><span class="val">${fmtEur(total / 2)}</span></div>` : ''}
      ${cashRow(m, 'shared')}
      <div class="muted-note" style="text-align:left;">Zählt nicht im Ausgleich. Letzte 12 Monate: ${fmtEur(last12)} (je ${fmtEur(last12 / 2)})</div>`;
    summaryShared.innerHTML += sixMonthHtml('shared', {
      title: '📅 Letzte 6 Monate', colorSa: 'var(--c-shared)', colorSo: 'var(--c-shared-2)',
      note: 'Spalten = wer bezahlt hat. Kostenanteil je Person = ½ von Gesamt.'
    });
  }

  // ---------- Reisen-Saldo ----------
  function formatRange(from, to) {
    if (!from) return '';
    const f = isoToGerman(from), t = isoToGerman(to || from);
    return f === t ? f : `${f} – ${t}`;
  }

  function renderTrips() {
    const trips = (sheetData.trips || []).filter(t => t.count > 0);
    tripsCard.style.display = tripsEnabled() ? 'flex' : 'none';
    if (!tripsEnabled()) return;
    if (!trips.length) {
      summaryTrips.innerHTML = '<div class="empty-state">Noch keine Reisekosten erfasst. Oben beim Erfassen „Reise“ wählen.</div>';
      return;
    }
    summaryTrips.innerHTML = trips.slice(0, 4).map((t) => {
      const sa = t.byPayer.Sascha || 0, so = t.byPayer.Sonja || 0;
      const diff = sa - so;
      const fromSheet = sheetData.tripSettlements && Object.prototype.hasOwnProperty.call(sheetData.tripSettlements, t.name)
        ? Number(sheetData.tripSettlements[t.name]) || 0 : null;
      let settle;
      if (fromSheet !== null) {
        settle = Math.abs(fromSheet) < 0.01
          ? '⚖️ <strong>Ausgeglichen</strong> <span style="opacity:0.8;">(laut Sheet Reisen)</span>'
          : `⚖️ Offen laut Sheet Reisen: <strong>${fromSheet > 0 ? 'Sonja → Sascha' : 'Sascha → Sonja'}: ${fmtEur(Math.abs(fromSheet))}</strong>`;
      } else if (Math.abs(diff) < 0.01) settle = '⚖️ <strong>Ausgeglichen</strong>';
      else {
        const less = diff > 0 ? 'Sonja' : 'Sascha', more = diff > 0 ? 'Sascha' : 'Sonja';
        settle = `⚖️ 50/50: <strong>${less} → ${more}: ${fmtEur(Math.abs(diff) / 2)}</strong>`;
      }
      return `
        <div class="trip-item">
          <div class="trip-name"><span>✈️ ${escapeHtml(t.name)}</span><span>${fmtEur(t.total)}</span></div>
          <div class="trip-dates">${escapeHtml(formatRange(t.from, t.to))} · ${t.count} ${t.count === 1 ? 'Eintrag' : 'Einträge'}</div>
          <div class="sum-row" style="font-size:0.85rem;"><span>Sascha bezahlt</span><span class="val">${fmtEur(sa)}</span></div>
          <div class="sum-row" style="font-size:0.85rem;"><span>Sonja bezahlt</span><span class="val">${fmtEur(so)}</span></div>
          <div class="settle trip-settle">${settle}</div>
        </div>`;
    }).join('') + (sheetData.tripSettlements ? '<div class="muted-note" style="text-align:left;">Bezahlt laut App, offener Ausgleich aus dem Sheet „Reisen“ (Erstattungen dort im Tab „Ausgleich Reisen“ abhaken).</div>' : '<div class="muted-note" style="text-align:left;">Rechnerischer 50/50-Ausgleich aus der App, ohne bereits geleistete Erstattungen.</div>');
  }

  monthPrev.addEventListener('click', () => { summaryMonth = shiftMonth(summaryMonth || currentMonthKey(), -1); renderSummary(); });
  monthNext.addEventListener('click', () => {
    const next = shiftMonth(summaryMonth || currentMonthKey(), 1);
    if (next <= latestMonthKey()) { summaryMonth = next; renderSummary(); }
  });

  function renderSummary() {
    if (!summaryMonth) summaryMonth = currentMonthKey();
    monthLabel.textContent = monthName(summaryMonth);
    monthNext.disabled = summaryMonth >= latestMonthKey();

    if (!sheetData) {
      summaryFamily.innerHTML = '<div class="empty-state">Noch keine Daten geladen.</div>';
      summaryPersonal.innerHTML = '';
      summaryTrend.innerHTML = '';
      summarySmall.innerHTML = '';
      planCard.style.display = 'none';
      tripsCard.style.display = 'none';
      summaryNote.textContent = '';
      return;
    }

    renderPlan();
    renderTrips();
    renderSmallSpend();

    const m = getMonth(summaryMonth);
    renderShared(m);
    const fSascha = m.family.Sascha || 0;
    const fSonja = m.family.Sonja || 0;
    const fTotal = fSascha + fSonja;
    const maxF = Math.max(fSascha, fSonja, 1);

    let settleHtml;
    const diff = fSascha - fSonja;
    if (fTotal === 0) {
      settleHtml = '<div class="empty-state">Keine Familienkosten in diesem Monat.</div>';
    } else if (Math.abs(diff) < 0.01) {
      settleHtml = '<div class="settle">⚖️ <strong>Ausgeglichen</strong> – beide haben gleich viel bezahlt.</div>';
    } else {
      const payerLess = diff > 0 ? 'Sonja' : 'Sascha';
      const payerMore = diff > 0 ? 'Sascha' : 'Sonja';
      settleHtml = `<div class="settle">⚖️ Ausgleich bei 50/50: <strong>${payerLess} → ${payerMore}: ${fmtEur(Math.abs(diff) / 2)}</strong><br>
        <span style="font-size:0.8rem; opacity:0.85;">${payerMore} hat ${fmtEur(Math.abs(diff))} mehr bezahlt.</span></div>`;
    }

    summaryFamily.innerHTML = `
      <div>
        <div class="sum-row"><span>Sascha</span><span class="val">${fmtEur(fSascha)}</span></div>
        <div class="bar fam"><span style="width:${(fSascha / maxF) * 100}%"></span></div>
      </div>
      <div>
        <div class="sum-row"><span>Sonja</span><span class="val">${fmtEur(fSonja)}</span></div>
        <div class="bar fam"><span style="width:${(fSonja / maxF) * 100}%"></span></div>
      </div>
      <div class="sum-row total"><span>Gesamt</span><span class="val">${fmtEur(fTotal)}</span></div>
      ${cashRow(m, 'family')}
      ${settleHtml}`;

    const pSascha = m.personal.Sascha || 0;
    const pSonja = m.personal.Sonja || 0;
    const personRows = [['Sascha', pSascha], ['Sonja', pSonja]]
      .filter(([name, val]) => val > 0 || name === currentPayer)
      .map(([name, val]) => `<div class="sum-row"><span>${name}${name === currentPayer ? ' <span class="type-badge">du</span>' : ''}</span><span class="val">${fmtEur(val)}</span></div>`)
      .join('');

    // Ø der letzten 12 abgeschlossenen Monate
    let avgF = 0, avgP = 0;
    for (let i = 1; i <= 12; i++) {
      const mm = getMonth(shiftMonth(currentMonthKey(), -i));
      avgF += (mm.family.Sascha || 0) + (mm.family.Sonja || 0);
      avgP += mm.personal[currentPayer] || 0;
    }
    avgF /= 12; avgP /= 12;

    const sonderOwn = (sheetData.entries || [])
      .filter(e => e.special && !e.bar && e.type === TYPE_PERSONAL && e.paidBy === currentPayer && e.iso && e.iso.slice(0, 7) === summaryMonth)
      .reduce((a, e) => a + (Number(e.amount) || 0), 0);
    const topfOwn = (sheetData.entries || [])
      .filter(e => e.topf && e.type === TYPE_PERSONAL && e.paidBy === currentPayer && e.iso && e.iso.slice(0, 7) === summaryMonth)
      .reduce((a, e) => a + (Number(e.amount) || 0), 0);
    const topfRow = topfOwn > 0
      ? `<div class="sum-row" style="font-size:0.88rem;"><span>davon 🪣 aus Topf bezahlt</span><span class="val">${fmtEur(topfOwn)}</span></div>`
      : '';
    const sonderRow = sonderOwn > 0
      ? `<div class="sum-row" style="font-size:0.88rem;"><span>davon ⭐ Persönliche Anschaffungen</span><span class="val">${fmtEur(sonderOwn)}</span></div>`
      : '';
    const sharedTotal = Object.values(m.shared || {}).reduce((a, b) => a + b, 0);
    const sharedHalf = sharedTotal / 2;
    const ownTotal = (m.personal[currentPayer] || 0) + sharedHalf;
    const sharedRows = sharedTotal > 0
      ? `<div class="sum-row" style="font-size:0.88rem;"><span>＋ ½ gemeinsame Anschaffungen</span><span class="val">${fmtEur(sharedHalf)}</span></div>
         <div class="sum-row total"><span>Deine Kosten (${currentPayer})</span><span class="val">${fmtEur(ownTotal)}</span></div>`
      : '';
    summaryPersonal.innerHTML = personRows + sonderRow + topfRow + sharedRows + cashRow(m, 'personal', currentPayer) +
      (pSascha + pSonja === 0 && sharedTotal === 0 ? '<div class="muted-note" style="text-align:left;">Noch keine persönlichen Kosten in diesem Monat. Zum Erfassen oben „Persönlich“ wählen.</div>' : '') +
      `<div class="muted-note" style="text-align:left;">Ø pro Monat (12 Monate): Familie ${fmtEur(avgF)} · Persönlich ${currentPayer} ${fmtEur(avgP)}</div>`;
    summaryPersonal.innerHTML += sixMonthHtml('personal', {
      title: '📅 Letzte 6 Monate', colorSa: 'var(--c-per)', colorSo: 'var(--c-per-2)',
      note: 'Nur Typ „Persönlich“ (ohne ½ gemeinsame Anschaffungen).'
    });

    renderTotalTrend();

    const when = sheetData.generatedAt ? new Date(sheetData.generatedAt) : null;
    summaryNote.textContent = 'Nur variable Kosten aus „Familie Variable Kosten“' +
      (tripsEnabled() ? ' · Reisen' + (sharedEnabled() ? ' und gemeinsame Sonderzahlungen' : '') + ' zählen nicht im Familien-Ausgleich' : '') +
      (when ? ` · Stand ${when.toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}` : '');
  }

  function renderAll() {
    applyCapabilities();
    renderChips();
    renderSuggestions();
    renderHistory();
    renderSummary();
  }

  // ---------- Settings ----------
  function updateShareButton() {
    const config = getApiConfig();
    if (shareLinkBtn) shareLinkBtn.style.display = (config.apiUrl && config.apiUrl.startsWith('http')) ? 'block' : 'none';
  }

  function openSettings() {
    const config = getApiConfig();
    cfgApiUrl.value = config.apiUrl;
    cfgSecretToken.value = config.secretToken;
    cfgPrivateToken.value = privateToken();
    updateShareButton();
    settingsDialog.showModal();
  }

  openSettingsBtn.addEventListener('click', openSettings);
  closeSettingsBtn.addEventListener('click', () => settingsDialog.close());

  saveSettingsBtn.addEventListener('click', () => {
    const url = cfgApiUrl.value.trim();
    const token = cfgSecretToken.value.trim();
    if (!url) {
      showToast('Bitte die Web-App-URL einfügen!', '⚠️', 'error', 4000);
      cfgApiUrl.focus();
      return;
    }
    if (!url.startsWith('https://script.google.com/')) {
      showToast('URL muss mit https://script.google.com/ beginnen.', '⚠️', 'error', 4500);
      cfgApiUrl.focus();
      return;
    }
    store.set('kostentracker_api_url', url);
    store.set('kostentracker_secret_token', token);
    store.set('kostentracker_private_token', cfgPrivateToken.value.trim());
    if (!cfgPrivateToken.value.trim()) { planData = null; store.setJSON('kostentracker_plan', null); }
    planAuthWarned = false;
    settingsDialog.close();
    showToast('Einstellungen gespeichert!', '⚙️');
    updateConnectionStatus();
    updateShareButton();
    loadData(true);
    syncOfflineQueue();
  });

  if (shareLinkBtn) {
    shareLinkBtn.addEventListener('click', () => {
      const config = getApiConfig();
      if (!config.apiUrl) return;
      const shareUrl = `${window.location.origin}${window.location.pathname}?api=${encodeURIComponent(config.apiUrl)}${config.secretToken ? '&token=' + encodeURIComponent(config.secretToken) : ''}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).then(() => {
          showToast('Link kopiert! Per WhatsApp an Sonja senden.', '📋', 'success', 4500);
        }).catch(() => prompt('Persönlicher Einrichtungs-Link für Sonja:', shareUrl));
      } else {
        prompt('Persönlicher Einrichtungs-Link für Sonja:', shareUrl);
      }
    });
  }

  testConnectionBtn.addEventListener('click', async () => {
    const url = cfgApiUrl.value.trim();
    if (!url) {
      showToast('Bitte zuerst eine URL eintragen.', '⚠️', 'error');
      cfgApiUrl.focus();
      return;
    }
    testConnectionBtn.disabled = true;
    testConnectionBtn.textContent = 'Prüfe...';
    try {
      const sep = url.includes('?') ? '&' : '?';
      const resp = await fetch(`${url}${sep}action=ping&token=${encodeURIComponent(cfgSecretToken.value.trim())}&_=${Date.now()}`);
      const data = await resp.json();
      if (data && data.status === 'ok') {
        if (data.authOk === false) {
          showToast('Verbindung ok, aber Token falsch oder fehlt.', '🔒', 'warning', 5000);
        } else if (!data.version) {
          showToast('Verbindung ok – aber alte Code.gs-Version. Bitte neue Version bereitstellen.', '⚠️', 'warning', 6000);
        } else if (!(data.types || []).includes(TYPE_SHARED)) {
          showToast(`Verbindung & Token ok (Backend v${data.version}). Für alle Typen Code.gs v3.3 bereitstellen.`, '✅', 'success', 5000);
        } else {
          showToast(`Verbindung & Token ok (Backend v${data.version}).`, '✅', 'success', 4000);
        }
        updateShareButton();
      } else {
        showToast('Antwort erhalten, aber unerwartetes Format.', '⚠️', 'warning', 4000);
      }
    } catch (err) {
      showToast('Verbindung fehlgeschlagen: ' + err.message, '❌', 'error', 4500);
    } finally {
      testConnectionBtn.disabled = false;
      testConnectionBtn.textContent = 'Verbindung testen';
    }
  });

  // Setup-Link (…?api=…&token=…) aus „Setup-Link kopieren“ erkennen
  function parseSetupLink(text) {
    try {
      const t = String(text || '').trim();
      if (!/[?&]api=/.test(t)) return null;
      const u = new URL(t);
      const api = u.searchParams.get('api');
      if (!api || !api.startsWith('https://script.google.com/')) return null;
      return { api: api.trim(), token: (u.searchParams.get('token') || '').trim() };
    } catch (e) { return null; }
  }

  // Einstellungsfeld: Setup-Link auch direkt ins URL-Feld einfügbar
  cfgApiUrl.addEventListener('input', () => {
    const setup = parseSetupLink(cfgApiUrl.value);
    if (setup) {
      cfgApiUrl.value = setup.api;
      if (setup.token) cfgSecretToken.value = setup.token;
      showToast('Setup-Link erkannt – URL und Token übernommen.', '🔗', 'success', 4000);
    }
  });

  if (pasteClipboardBtn) {
    pasteClipboardBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.readText) {
          const text = await navigator.clipboard.readText();
          const setup = parseSetupLink(text);
          if (setup) {
            cfgApiUrl.value = setup.api;
            if (setup.token) cfgSecretToken.value = setup.token;
            showToast(setup.token ? 'URL und Token eingefügt – jetzt Speichern.' : 'URL eingefügt!', '📋', 'success', 4000);
          } else if (text) {
            cfgApiUrl.value = text.trim();
            showToast('URL eingefügt!', '📋');
          } else {
            showToast('Zwischenablage ist leer.', '⚠️');
          }
        } else {
          showToast('Bitte URL manuell in das Feld einfügen.', 'ℹ️');
          cfgApiUrl.focus();
        }
      } catch (err) {
        showToast('Zugriff auf Zwischenablage verweigert.', '⚠️');
        cfgApiUrl.focus();
      }
    });
  }

  if (recalcChipsBtn) {
    recalcChipsBtn.addEventListener('click', recalcChips);
  }

  if (forceReloadBtn) {
    forceReloadBtn.addEventListener('click', async () => {
      if (navigator.onLine === false) { showToast('Offline – Aktualisieren geht nur mit Netz.', '⚠️', 'warning', 4000); return; }
      showToast('Cache wird geleert...', '🔄');
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map(k => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        for (const reg of registrations) await reg.unregister();
      }
      setTimeout(() => window.location.reload(), 500);
    });
  }

  // ---------- Init ----------
  setPayer(currentPayer);
  setType(currentType);
  setToday();
  updateConnectionStatus();
  renderAll();
  loadData(true);
  syncOfflineQueue();

  // Wenn die App aus dem Hintergrund zurückkommt: Daten auffrischen
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') loadData(false);
  });

  // ---------- Service Worker ----------
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js?v=' + APP_VERSION)
        .then((reg) => {
          reg.update();
          console.log('Service Worker v' + APP_VERSION + ' aktiv.');
        })
        .catch(err => console.warn('Service Worker Registrierung fehlgeschlagen:', err));
    });
  }
});
