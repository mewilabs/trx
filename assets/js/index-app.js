/* index.html page logic (data, Google Sheets sync, renderers). Menu logic lives in layout.js */
const REPO_DATA = {
  research: [],
  tldr: [
    "NIFTY 50 holds at 25,728.55 — slightly below the 21-day average (25,786.85) but mid-range (54%) inside its 21-day band.",
    "India VIX cooled to 13.39 (−5.44%), keeping volatility calm ahead of Tue, 22 Dec weekly expiry.",
    "Overnight global cues are risk-on: NASDAQ 100 (+1.53%), Dow (+1.46%), and GIFT NIFTY (+0.12% at 25,820) point to a constructive open."
  ],
  kpis: [
    { label: "NIFTY 50", value: "25,728.55", sub: "+0.27% (+68.30 pts)", status: "bull" },
    { label: "India VIX", value: "13.39", sub: "-5.44% · Calm regime", status: "neutral" },
    { label: "NIFTY Bank", value: "63,909.60", sub: "+0.52% (+329.85 pts)", status: "bull" },
    { label: "NIFTY IT", value: "32,692.70", sub: "+1.35% · Leading", status: "bull" },
    { label: "GIFT NIFTY", value: "25,820.00", sub: "+0.12% (+30.50 pts)", status: "bull" },
    { label: "Next Weekly Exp.", value: "Tue, 22 Dec", sub: "Lot Size: 65 units", status: "neutral" }
  ],
  niftyPA: {
    ticker: "NIFTY_50",
    high21: 26150.55, low21: 25227.95, avg21: 25786.85, avg9: 25825.28,
    high52: 26373.20, high52Date: "18 Dec 2025",
    pts: [
      { d: "18-Nov", v: 25227.95 }, { d: "19-Nov", v: 25514.30 }, { d: "20-Nov", v: 25800.60 },
      { d: "23-Nov", v: 25349.65 }, { d: "25-Nov", v: 25819.25 }, { d: "26-Nov", v: 25884.50 },
      { d: "27-Nov", v: 25607.20 }, { d: "30-Nov", v: 26150.55 }, { d: "01-Dec", v: 25893.25 },
      { d: "02-Dec", v: 25670.00 }, { d: "04-Dec", v: 25698.90 }, { d: "07-Dec", v: 25921.20 },
      { d: "08-Dec", v: 25935.35 }, { d: "09-Dec", v: 25963.35 }, { d: "10-Dec", v: 25719.45 },
      { d: "11-Dec", v: 25921.80 }, { d: "14-Dec", v: 25931.50 }, { d: "15-Dec", v: 25900.60 },
      { d: "16-Dec", v: 25666.70 }, { d: "17-Dec", v: 25660.25 }, { d: "18-Dec", v: 25728.55 }
    ],
    closeVs21: -0.0023, emaVs21: 0.0015, dist52: -0.0244, rangePos: 0.54, ret1m: 0.02
  },
  globalIndices: [
    { name: "GIFT NIFTY", time: "19 Dec, 02:44 AM", last: 25820.00, chg: 30.50, pct: 0.12, high: 25884.50, low: 25567.00, open: 25808.00, prev: 25789.50 },
    { name: "NASDAQ 100", time: "19 Dec, 02:30 AM", last: 27826.76, chg: 420.47, pct: 1.53, high: 27838.79, low: 27245.53, open: 27336.37, prev: 27406.29 },
    { name: "Dow", time: "19 Dec, 01:34 AM", last: 49707.95, chg: 713.16, pct: 1.46, high: 49871.11, low: 49040.63, open: 49179.93, prev: 48994.79 },
    { name: "NASDAQ Composite", time: "19 Dec, 02:30 AM", last: 24888.18, chg: 468.00, pct: 1.92, high: 24897.03, low: 24312.74, open: 24399.77, prev: 24420.18 },
    { name: "Dow Futures", time: "19 Dec, 01:47 AM", last: 49666.00, chg: 691.40, pct: 1.41, high: 49849.20, low: 48831.60, open: 48964.80, prev: 48974.60 }
  ],
  indianIndices: [
    { name: "NIFTY 50", time: "18 Dec, 03:59 PM", last: 25728.55, chg: 68.30, pct: 0.27, high: 25819.60, low: 25543.30, open: 25709.60, prev: 25660.25 },
    { name: "BSE Sensex", time: "18 Dec, 03:59 PM", last: 83654.40, chg: 67.85, pct: 0.08, high: 83987.30, low: 83170.22, open: 83694.27, prev: 83586.55 },
    { name: "NIFTY Bank", time: "18 Dec, 03:59 PM", last: 63909.60, chg: 329.85, pct: 0.52, high: 64037.00, low: 63229.00, open: 63697.20, prev: 63579.75 },
    { name: "India VIX", time: "18 Dec, 03:59 PM", last: 13.39, chg: -0.77, pct: -5.44, high: 14.44, low: 13.27, open: 14.16, prev: 14.16 },
    { name: "NIFTY IT", time: "18 Dec, 03:59 PM", last: 32692.70, chg: 434.40, pct: 1.35, high: 32692.70, low: 32033.05, open: 32444.65, prev: 32258.30 },
    { name: "Nifty Midcap Select", time: "18 Dec, 03:59 PM", last: 14635.35, chg: 147.50, pct: 1.02, high: 14635.35, low: 14419.90, open: 14537.65, prev: 14487.85 },
    { name: "NIFTY Private Bank", time: "18 Dec, 03:59 PM", last: 31602.50, chg: -145.40, pct: -0.46, high: 31814.90, low: 31537.75, open: 31793.95, prev: 31747.90 }
  ],
  watchlist: [
    { ticker: "HDFCBANK", sector: "Banking", price: 1785, dist52w: -2.4, pe: 19.8, status: "Accumulate", tip: "Healthy deposit growth & breakout above 200-EMA." },
    { ticker: "ICICIBANK", sector: "Banking", price: 1320, dist52w: -1.8, pe: 18.9, status: "Accumulate", tip: "Industry-leading ROA & clean asset quality." },
    { ticker: "TCS", sector: "IT", price: 4210, dist52w: -8.1, pe: 31.2, status: "Hold", tip: "Strong deal pipeline; watching margin expansion." },
    { ticker: "INFY", sector: "IT", price: 1915, dist52w: -3.2, pe: 28.5, status: "Accumulate", tip: "Recovering US BFSI spend & upward guidance." },
    { ticker: "RELIANCE", sector: "Energy", price: 1265, dist52w: -20.5, pe: 25.1, status: "Watch", tip: "Consolidating below 200-EMA; await reversal." },
    { ticker: "SUNPHARMA", sector: "Pharma", price: 1890, dist52w: -3.5, pe: 39.4, status: "Accumulate", tip: "Specialty US portfolio driving steady margins." }
  ],
  dossiers: {
    HDFCBANK: { name: "HDFC Bank Ltd.", sector: "Banking", summary: "India's largest private sector lender.", bull: ["Gradual CD-ratio normalization supports margin recovery."], bear: ["Intense deposit competition across large banks."] },
    TCS: { name: "Tata Consultancy Services", sector: "IT", summary: "Global IT services leader.", bull: ["High FCF & consistent dividends."], bear: ["Cautious discretionary US/EU spend."] },
    RELIANCE: { name: "Reliance Industries Ltd.", sector: "Energy / Telecom / Retail", summary: "Diversified Indian conglomerate.", bull: ["Jio tariff hikes support EBITDA."], bear: ["Volatile refining margins."] },
    SUNPHARMA: { name: "Sun Pharmaceutical Industries", sector: "Pharma", summary: "Specialty pharma leader.", bull: ["Specialty US portfolio margin expansion."], bear: ["USFDA inspection risk."] }
  },
  technicals: [
    { ticker: "HDFCBANK", trend: "Uptrend", ema: "20 > 50 > 200", rsi: 61, support: "1,720", resistance: "1,825", sl: "1,685" },
    { ticker: "INFY", trend: "Uptrend", ema: "20 > 50 > 200", rsi: 64, support: "1,850", resistance: "1,980", sl: "1,810" },
    { ticker: "RELIANCE", trend: "Downtrend", ema: "20 < 50 < 200", rsi: 39, support: "1,210", resistance: "1,320", sl: "1,185" }
  ],
  checklist: [
    "Price is above the rising 50-EMA / 200-EMA on Daily chart.",
    "Relative Strength vs. Nifty 50 is flat or trending higher.",
    "Breakout or bounce confirmed by above-average volume.",
    "Stop-loss level is predefined (max 1–2% account risk).",
    "No major earnings or RBI event within the next 48 hours."
  ],
  derivativesPulse: [
    { label: "Max Pain", value: "25,800", sub: "Tue, 22 Dec Expiry" },
    { label: "PCR (OI)", value: "1.12", sub: "Mildly bullish bias" },
    { label: "Call OI Wall", value: "26,000 CE", sub: "Strong resistance" },
    { label: "Put OI Floor", value: "25,500 PE", sub: "Immediate support" },
    { label: "IV Percentile", value: "38%", sub: "Low–Moderate IV" }
  ],
  smallcases: [
    { name: "Core Compounders", rationale: "High-ROE Nifty leaders.", holdings: [{ ticker: "HDFCBANK", weight: 35 }, { ticker: "INFY", weight: 35 }, { ticker: "SUNPHARMA", weight: 30 }] },
    { name: "Nifty Momentum Leaders", rationale: "Top relative-strength names.", holdings: [{ ticker: "INFY", weight: 40 }, { ticker: "SUNPHARMA", weight: 35 }, { ticker: "HDFCBANK", weight: 25 }] },
    { name: "Dividend & Quality Shield", rationale: "Defensive cash-rich compounders.", holdings: [{ ticker: "TCS", weight: 45 }, { ticker: "HDFCBANK", weight: 35 }, { ticker: "SUNPHARMA", weight: 20 }] }
  ],
  optionStrategies: [
    { name: "Iron Condor", view: "Rangebound", profit: "Net Credit", loss: "Spread Width − Credit", adjust: "Roll untested side if delta > 0.35." },
    { name: "Bull Call Spread", view: "Bullish", profit: "Width − Debit", loss: "Net Debit", adjust: "Book 50% at 70% max profit." }
  ],
  sectors: [
    { name: "Nifty Pharma", w1: 2.8, m1: 5.4, m3: 11.2, rs: 82, regime: "Leading" },
    { name: "Nifty IT", w1: 2.1, m1: 4.1, m3: 8.6, rs: 76, regime: "Leading" },
    { name: "Nifty Bank", w1: 1.4, m1: 2.9, m3: 6.1, rs: 68, regime: "Improving" },
    { name: "Nifty Auto", w1: 0.7, m1: 1.2, m3: 4.5, rs: 58, regime: "Improving" },
    { name: "Nifty Infra", w1: 0.3, m1: 0.6, m3: 3.1, rs: 52, regime: "Neutral" }
  ],
  events: [
    { date: "22 Dec 2026", title: "NIFTY 50 Weekly Expiry", type: "Derivatives", url: "", note: "Tuesday weekly expiry; SEBI 2% ELM on short options." },
    { date: "29 Dec 2026", title: "Monthly F&O Expiry", type: "Derivatives", url: "", note: "Last Tuesday expiry for all indices & stocks." }
  ],
  earningsTakeaways: [
    { ticker: "INFY", note: "Raised FY guidance mid-point; US banking deals stabilizing." },
    { ticker: "SUNPHARMA", note: "Specialty revenue crossed key milestone." }
  ],
  library: [
    { title: "The Intelligent Investor", author: "Benjamin Graham", category: "Equities", diff: "Intermediate", takeaway: "Margin of safety & Mr. Market.", link: "https://www.harpercollins.com" }
  ],
  playbookLinks: [
    { name: "NSE India", desc: "Official Option Chain & Bhavcopy", url: "https://www.nseindia.com" },
    { name: "Screener.in", desc: "10Y financials & ratios", url: "https://www.screener.in" }
  ]
};

const GOOGLE_SHEETS_API_KEY = "AIzaSyA-0LVrsLP5FBNpqVZ-uVJOSnk8Jrgaj3k";
const GOOGLE_SHEET_ID = "1xvahEQrSbfsTWNBGb3RgvXcEUeMZfNrJMnswUSeMBh8";

const SHEET_TABS = [
  "Meta Text", "Market Pulse KPIs", "Watchlist", "Stock Dossiers",
  "Technicals", "Derivatives Positioning", "Smallcases",
  "Option Strategies", "sectors", "events", "library", "Research_papers",
  "global_indices", "indian_indices"
];
const syncState = Object.fromEntries(SHEET_TABS.map(name => [name, "pending"]));

/* Rich text from sheet cells (<b>, <h1>, <ul>, line breaks…). See assets/js/rich-text.js.
   rich()   = block + inline tags      richIn() = inline tags + <br> only */
const _plainEsc = v => String(v ?? "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const rich = v => window.TRXRich ? TRXRich.html(v) : _plainEsc(v);
const richIn = v => window.TRXRich ? TRXRich.inline(v) : _plainEsc(v);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const toggleSyncDrawer = () => document.getElementById("sync-drawer").classList.toggle("hidden");

const parseNum = (v) => {
  if (v === "" || v == null) return NaN;
  if (typeof v === "number") return v;
  const n = parseFloat(String(v).replace(/[₹,%+()]/g, "").replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : NaN;
};
const num = (v) => { const n = parseNum(v); return Number.isFinite(n) ? n : 0; };
const fmt = (v, d = 2) => {
  const n = parseNum(v);
  return Number.isFinite(n) ? n.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d }) : "—";
};
const fmtPct = (v, d = 2) => Number.isFinite(v) ? `${v >= 0 ? "+" : ""}${v.toFixed(d)}%` : "—";
const sheetDate = (v) => {
  if (typeof v === "number") {
    const d = new Date(Date.UTC(1899, 11, 30) + v * 86400000);
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
  }
  return String(v ?? "");
};

// Format any Google Sheets serial date or date string to dd-mmm
function formatDdMmm(raw) {
  if (raw === "" || raw == null) return "";
  if (typeof raw === "number" && raw > 20000 && raw < 80000) {
    const d = new Date(Date.UTC(1899, 11, 30) + raw * 86400000);
    return `${String(d.getUTCDate()).padStart(2, "0")}-${MONTHS[d.getUTCMonth()]}`;
  }
  const s = String(raw).trim();
  const dm = s.match(/^(\d{1,2})[-/\s]([A-Za-z]{3})(?:[-/\s]\d{2,4})?$/);
  if (dm) {
    const mon = dm[2].charAt(0).toUpperCase() + dm[2].slice(1).toLowerCase();
    return `${dm[1].padStart(2, "0")}-${mon}`;
  }
  if (/^\d{5}(\.\d+)?$/.test(s)) {
    const d = new Date(Date.UTC(1899, 11, 30) + parseFloat(s) * 86400000);
    return `${String(d.getUTCDate()).padStart(2, "0")}-${MONTHS[d.getUTCMonth()]}`;
  }
  const parsed = Date.parse(s);
  if (Number.isFinite(parsed)) {
    const d = new Date(parsed);
    return `${String(d.getDate()).padStart(2, "0")}-${MONTHS[d.getMonth()]}`;
  }
  return s;
}

const asRows = (values) => {
  if (!values || values.length < 2) return [];
  const headers = values[0].map(h => String(h ?? "").trim());
  return values.slice(1).filter(row => row.some(v => v !== "" && v != null)).map(row =>
    Object.fromEntries(headers.map((h, i) => [h, row[i] ?? ""]))
  );
};
const splitNameTime = (raw) => {
  const s = String(raw ?? "").trim();
  const m = s.match(/^(.*?)(\d{1,2}\s+[A-Za-z]{3},\s+\d{2}:\d{2}\s*[AP]M)$/);
  return m ? { name: m[1].trim(), time: m[2].trim() } : { name: s, time: "" };
};
const parseDayChange = (raw, fallbackPct) => {
  const s = String(raw ?? "").trim();
  const m = s.match(/(-?[\d,]+\.?\d*)\s*\((-?[\d.]+)%\)/);
  if (m) {
    const chg = parseNum(m[1]);
    let pct = parseNum(m[2]);
    if (chg < 0 && pct > 0) pct = -pct;
    return { chg, pct };
  }
  return { chg: parseNum(s), pct: parseNum(fallbackPct) };
};

function parseNiftyPriceData(values) {
  if (!values || values.length < 2) return null;
  const norm = v => String(v ?? "").trim().toLowerCase();
  const hi = values.findIndex(r => r.some(c => norm(c) === "21dhigh"));
  if (hi < 0) return null;
  const head = values[hi];
  const row = values.slice(hi + 1).find(r =>
    ["NIFTY_50", "NIFTY50", "NIFTY"].includes(String(r[0] ?? "").trim().toUpperCase().replace(/\s+/g, "_")));
  if (!row) return null;

  // Find every column by its header name, so columns can be moved in the sheet.
  const col = name => head.findIndex(h => norm(h).startsWith(name));
  const g = name => { const i = col(name); return i < 0 ? NaN : parseNum(row[i]); };
  const isDate = h => typeof h === "number"
    ? h > 20000 && h < 80000
    : /^\d{1,2}-[a-z]{3}-\d{2,4}$/i.test(String(h ?? "").trim());

  const pts = [];
  head.forEach((h, i) => {
    if (!isDate(h)) return;
    const v = parseNum(row[i]);
    pts.push({ d: formatDdMmm(h), v: Number.isFinite(v) ? v : null });
  });
  pts.reverse(); // sheet lists newest first; the chart needs oldest to newest

  const dateRaw = row[col("date_high52")];
  return {
    ticker: String(row[0]),
    high21: g("21dhigh"), low21: g("21dlow"),
    avg21: g("21davg"), avg9: g("9davg"),
    high52: g("high52"),
    high52Date: typeof dateRaw === "number" ? sheetDate(dateRaw) : String(dateRaw ?? ""),
    pts,
    closeVs21: g("close_vs_21dma"), emaVs21: g("ema9_vs_21dma"),
    dist52: g("dist_52w"), rangePos: g("range_pos"), ret1m: g("ret_1m")
  };
}

function parseIndicesRows(values) {
  if (!values || values.length < 2) return [];
  return values.slice(1)
    .filter(r => String(r[0] ?? "").trim() !== "")
    .map(r => {
      const { name, time } = splitNameTime(r[0]);
      const last = parseNum(r[1]);
      const dc = parseDayChange(r[2], r[8]);
      const chg = Number.isFinite(parseNum(r[7])) ? parseNum(r[7]) : dc.chg;
      let pct = Number.isFinite(parseNum(r[8])) ? parseNum(r[8]) : dc.pct;
      if (Math.abs(pct) > 0 && Math.abs(pct) < 1 && typeof r[8] === "number") pct = pct * 100;
      if (chg < 0 && pct > 0) pct = -pct;
      return { name, time, last, chg, pct, high: parseNum(r[3]), low: parseNum(r[4]), open: parseNum(r[5]), prev: parseNum(r[6]) };
    })
    .filter(x => Number.isFinite(x.last));
}

const niftyOff = {};
let niftyHov = null;
function toggleNiftyLine(k) { niftyOff[k] = !niftyOff[k]; renderNiftyPA(); }

function renderNiftyPA() {
  const p = REPO_DATA.niftyPA;
  if (!p || !p.pts || p.pts.length === 0) return;

  const validPts = p.pts.filter(x => Number.isFinite(x.v));
  if (validPts.length < 2) return;

  const pts = p.pts, n = pts.length;
  const last = validPts[validPts.length - 1].v;
  const first = validPts[0].v;
  const vs21 = ((last / p.avg21) - 1) * 100;
  const ma = ((p.avg9 / p.avg21) - 1) * 100;

  const dist52 = ((last / p.high52) - 1) * 100;
  const rangePos = ((last - p.low21) / (p.high21 - p.low21)) * 100;
  const ret1m = ((last / first) - 1) * 100;

  let score = 0;
  if (vs21 > 0.3) score++; else if (vs21 < -0.3) score--;
  if (ma > 0.1) score++; else if (ma < -0.1) score--;
  if (rangePos >= 66) score++; else if (rangePos <= 33) score--;
  if (dist52 >= -5) score++; else if (dist52 <= -15) score--;
  const verdict = score >= 3 ? ["BULLISH", "bg-emerald-600"] : score >= 1 ? ["CONSTRUCTIVE", "bg-emerald-500"] : score === 0 ? ["NEUTRAL / RANGE", "bg-amber-500"] : ["CAUTIOUS", "bg-rose-600"];
  document.getElementById("nifty-pa-verdict").innerHTML = `<span class="font-mono text-lg font-extrabold text-navy-900">${fmt(last)}</span><span class="px-3 py-1 rounded-lg text-xs font-extrabold text-white ${verdict[1]}">${verdict[0]}</span>`;

  const lines = [
    { k: "h21", label: "21d High", v: p.high21, c: "#ef4444" },
    { k: "l21", label: "21d Low", v: p.low21, c: "#f59e0b" },
    { k: "a21", label: "21d Avg", v: p.avg21, c: "#8b5cf6", dash: "6 4" },
    { k: "a9", label: "9d Avg", v: p.avg9, c: "#0d9488", dash: "2 3" },
    { k: "h52", label: "52w High", v: p.high52, c: "#16a34a" }
  ].filter(l => Number.isFinite(l.v));

  document.getElementById("nifty-chart-pills").innerHTML = `
    <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 px-2.5 py-1 rounded-full border border-slate-200 bg-white"><span class="w-3 h-0.5 rounded bg-blue-500 inline-block"></span>Close</span>
    ${lines.map(l => `<button onclick="toggleNiftyLine('${l.k}')" class="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border transition ${niftyOff[l.k] ? 'border-slate-200 text-slate-400 bg-slate-50' : 'border-slate-300 text-slate-700 bg-white hover:bg-slate-50'}"><span class="w-3 h-0.5 rounded inline-block" style="background:${niftyOff[l.k] ? '#cbd5e1' : l.c}"></span>${l.label} (${fmt(l.v, 0)})</button>`).join("")}
  `;

  const vis = lines.filter(l => !niftyOff[l.k]);
  const all = [...validPts.map(x => x.v), ...vis.map(l => l.v)];
  let lo = Math.min(...all), hi = Math.max(...all);
  const pad = (hi - lo) * 0.08 || 50; lo -= pad; hi += pad;
  const W = 960, H = 320, ml = 66, mr = 18, mt = 14, mb = 30, iw = W - ml - mr, ih = H - mt - mb;
  const X = (i) => ml + (n > 1 ? i / (n - 1) : 0.5) * iw;
  const Y = (v) => mt + (1 - (v - lo) / (hi - lo)) * ih;
  const ticks = [0, 1, 2, 3, 4].map(t => lo + ((hi - lo) * t) / 4);

  let path = "";
  let penDown = false;
  for (let i = 0; i < n; i++) {
    if (Number.isFinite(pts[i].v)) {
      path += `${penDown ? "L" : "M"}${X(i).toFixed(1)},${Y(pts[i].v).toFixed(1)} `;
      penDown = true;
    } else {
      penDown = false;
    }
  }

  let lastValidIdx = n - 1;
  for (let i = n - 1; i >= 0; i--) { if (Number.isFinite(pts[i].v)) { lastValidIdx = i; break; } }
  const hp = niftyHov !== null && niftyHov < n ? niftyHov : lastValidIdx;
  const hpVal = Number.isFinite(pts[hp].v) ? pts[hp].v : null;
  let prevV = null;
  if (hpVal !== null) {
    for (let i = hp - 1; i >= 0; i--) { if (Number.isFinite(pts[i].v)) { prevV = pts[i].v; break; } }
  }

  const nx = Math.min(8, n);
  const xIdxs = nx > 1 ? [...Array(nx).keys()].map(k => Math.round((k * (n - 1)) / (nx - 1))) : [0];

  document.getElementById("nifty-chart-readout").innerHTML = `
    <span>Date: <strong class="text-slate-700">${formatDdMmm(pts[hp].d)}</strong></span>
    <span>Close: <strong class="text-navy-900">${hpVal !== null ? fmt(hpVal) : "No data"}</strong> ${hpVal !== null && prevV !== null ? `<span class="ml-1.5 ${hpVal >= prevV ? 'text-emerald-600' : 'text-rose-600'}">${fmtPct((hpVal / prevV - 1) * 100)}</span>` : ""}</span>
  `;
  document.getElementById("nifty-chart-wrap").innerHTML = `
    <svg id="nifty-svg" viewBox="0 0 ${W} ${H}" class="w-full h-auto min-w-[600px] select-none">
      ${ticks.map(t => `<g><line x1="${ml}" x2="${W - mr}" y1="${Y(t)}" y2="${Y(t)}" stroke="#e2e8f0" /><text x="${ml - 8}" y="${Y(t) + 4}" text-anchor="end" font-size="11" fill="#64748b" font-family="JetBrains Mono, monospace">${fmt(t, 0)}</text></g>`).join("")}
      ${xIdxs.map(i => `<text x="${X(i)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#64748b">${formatDdMmm(pts[i].d)}</text>`).join("")}
      ${vis.map(l => `<g><line x1="${ml}" x2="${W - mr}" y1="${Y(l.v)}" y2="${Y(l.v)}" stroke="${l.c}" stroke-width="1.8" stroke-dasharray="${l.dash || ''}" /><text x="${W - mr - 4}" y="${Y(l.v) - 4}" text-anchor="end" font-size="10.5" font-weight="600" fill="${l.c}">${l.label} ${fmt(l.v, 0)}</text></g>`).join("")}
      <path d="${path.trim()}" fill="none" stroke="#2563eb" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />
      ${pts.map((x, i) => Number.isFinite(x.v) ? `<circle cx="${X(i)}" cy="${Y(x.v)}" r="${i === hp ? 5 : 2.8}" fill="#2563eb" stroke="${i === hp ? '#fff' : 'none'}" stroke-width="2" />` : "").join("")}
      <line x1="${X(hp)}" x2="${X(hp)}" y1="${mt}" y2="${H - mb}" stroke="#94a3b8" stroke-dasharray="3 3" />
    </svg>
  `;

  const svg = document.getElementById("nifty-svg");
  if (svg) {
    svg.addEventListener("mousemove", e => {
      const r = svg.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * W;
      const idx = Math.max(0, Math.min(n - 1, Math.round(((x - ml) / iw) * (n - 1))));
      if (idx !== niftyHov) { niftyHov = idx; renderNiftyPA(); }
    });
    svg.addEventListener("mouseleave", () => { if (niftyHov !== null) { niftyHov = null; renderNiftyPA(); } });
  }

  const boxes = [
    { label: "Vs 52W High", val: fmtPct(dist52), sub: `Peak ${fmt(p.high52)} (${p.high52Date})`, tone: dist52 >= -5 ? "pos" : "warn", note: "Within ~2–3% of the yearly high signals minimal overhead supply from trapped buyers." },
    { label: "Close vs 21d Avg", val: fmtPct(vs21), sub: `21d Avg: ${fmt(p.avg21)}`, tone: vs21 >= 0 ? "pos" : "neg", note: "A close just under the 21-day average shows mild short-term hesitation; reclaim confirms buyers." },
    { label: "9d EMA vs 21d Avg", val: fmtPct(ma), sub: `9d Avg: ${fmt(p.avg9)}`, tone: ma >= 0 ? "pos" : "neg", note: "Faster 9d average remains slightly above the 21d average, keeping near-term momentum constructive." },
    { label: "21d Range Position", val: `${rangePos.toFixed(0)}%`, sub: `${fmt(p.low21, 0)} – ${fmt(p.high21, 0)}`, tone: rangePos >= 66 ? "pos" : rangePos <= 33 ? "neg" : "warn", note: "Sitting mid-range means consolidation — wait for edge breaks for clean risk-reward." },
    { label: "1M Return", val: fmtPct(ret1m), sub: `From ${fmt(first)}`, tone: ret1m >= 0 ? "pos" : "neg", note: "Positive trailing-month return confirms the broader swing bias stays upward." },
    { label: "Support / Resistance", val: `${fmt(p.low21, 0)} / ${fmt(p.high21, 0)}`, sub: "21-day band", tone: "neutral", note: "Put writers defend 25,230–25,500; Call writers guard 26,000–26,150." }
  ];
  document.getElementById("nifty-pa-boxes").innerHTML = boxes.map(b => {
    const cls = b.tone === "pos" ? "text-emerald-700" : b.tone === "neg" ? "text-rose-700" : b.tone === "warn" ? "text-amber-700" : "text-navy-900";
    return `<div class="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col justify-between"><div><div class="text-[10px] font-bold uppercase tracking-wider text-slate-500">${b.label}</div><div class="text-sm sm:text-base font-extrabold font-mono mt-0.5 tabular-nums ${cls}">${b.val}</div><div class="text-[11px] text-slate-500 mt-0.5">${b.sub}</div></div><p class="text-[10px] leading-snug text-slate-400 mt-2 pt-1.5 border-t border-slate-200/70">${b.note}</p></div>`;
  }).join("");

  document.getElementById("nifty-pa-notes").innerHTML = `

  `;
}

function getGlobalNote(name, pct) {
  const n = name.toLowerCase();
  if (n.includes("gift")) return pct >= 0 ? "Positive GIFT NIFTY hints at a steady-to-gap-up NSE open." : "Negative GIFT NIFTY flags caution for an early gap-down.";
  if (n.includes("nasdaq")) return pct >= 0 ? "US tech strength supports sentiment for Indian IT heavyweights." : "Weakness in US tech can weigh on IT exporters.";
  if (n.includes("dow")) return pct >= 0 ? "Firm Dow cues support global cyclical and banking sentiment." : "Soft Dow cues signal cautious global risk appetite.";
  return pct >= 0 ? "Supportive overnight global cue aiding FII flows." : "Soft global cue; watch FII cash flows.";
}

function getIndianNote(name, pct, last) {
  const n = name.toLowerCase();
  if (n.includes("vix")) return last < 14 ? "Low VIX (<14) — calm tape favoring defined-risk spreads." : "Elevated VIX — widen stops and trim short-option size.";
  if (n.includes("nifty 50")) return "Primary large-cap benchmark for weekly expiry & RS checks.";
  if (n.includes("sensex")) return "30-stock BSE blue-chip gauge confirming large-cap breadth.";
  if (n.includes("private bank")) return pct < 0 ? "Mild drag in private banks caps upside momentum." : "Private lenders participating in benchmark gains.";
  if (n.includes("bank")) return pct >= 0 ? "Banking strength lifts heavyweight participation." : "Softness in banks can keep Nifty rangebound.";
  if (n.includes("it")) return pct >= 0 ? "Strong IT leadership aligns with US NASDAQ gains." : "IT lagging; watch USD/INR and US rate cues.";
  if (n.includes("midcap")) return pct >= 0 ? "Midcap outperformance confirms broader risk appetite." : "Midcap weakness signals selective profit booking.";
  return "Tracks domestic sector participation vs. Nifty 50.";
}

function renderIndexCard(item, noteFn) {
  const pos = item.pct >= 0;
  const isVix = item.name.toLowerCase().includes("vix");
  const tone = isVix ? (item.chg <= 0 ? "text-emerald-700 bg-emerald-50 border-emerald-200" : "text-rose-700 bg-rose-50 border-rose-200")
                     : (pos ? "text-emerald-700 bg-emerald-50 border-emerald-200" : "text-rose-700 bg-rose-50 border-rose-200");
  const rng = item.high > item.low ? Math.max(0, Math.min(100, ((item.last - item.low) / (item.high - item.low)) * 100)) : 50;
  return `
    <div class="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col justify-between">
      <div>
        <div class="flex items-start justify-between gap-2">
          <div class="font-bold text-navy-900 text-xs sm:text-sm leading-tight">${item.name}</div>
          <span class="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full border ${tone} whitespace-nowrap">${item.pct >= 0 ? "+" : ""}${item.pct.toFixed(2)}%</span>
        </div>
        <div class="text-[10px] text-slate-400 font-mono mt-0.5">${item.time || "Latest session"}</div>
        <div class="flex items-baseline justify-between mt-2">
          <span class="font-mono text-base font-extrabold text-navy-900 tabular-nums">${fmt(item.last)}</span>
          <span class="font-mono text-xs font-semibold ${item.chg >= 0 ? 'text-emerald-700' : 'text-rose-700'}">${item.chg >= 0 ? "+" : ""}${fmt(item.chg)}</span>
        </div>
        <div class="mt-2">
          <div class="flex justify-between text-[10px] font-mono text-slate-400"><span>L: ${fmt(item.low, 0)}</span><span>H: ${fmt(item.high, 0)}</span></div>
          <div class="h-1.5 bg-slate-200 rounded-full mt-0.5 relative overflow-hidden">
            <div class="absolute top-0 bottom-0 w-2 rounded-full ${pos ? 'bg-emerald-500' : 'bg-rose-500'}" style="left: calc(${rng.toFixed(0)}% - 4px)"></div>
          </div>
        </div>
      </div>
      <p class="text-[10px] leading-snug text-slate-500 mt-2.5 pt-2 border-t border-slate-200/70">${noteFn(item.name, item.pct, item.last)}</p>
    </div>
  `;
}

function renderGlobalIndices() {
  const list = REPO_DATA.globalIndices || [];
  document.getElementById("global-indices-count").textContent = `${list.length} indices loaded`;
  document.getElementById("global-indices-grid").innerHTML = list.map(item => renderIndexCard(item, getGlobalNote)).join("");
}

function renderIndianIndices() {
  const list = REPO_DATA.indianIndices || [];
  document.getElementById("indian-indices-count").textContent = `${list.length} indices loaded`;
  document.getElementById("indian-indices-grid").innerHTML = list.map(item => renderIndexCard(item, getIndianNote)).join("");
}

function renderMarketSummaryInfer() {
  const p = REPO_DATA.niftyPA;
  const g = REPO_DATA.globalIndices || [];
  const ind = REPO_DATA.indianIndices || [];
  const gPos = g.filter(x => x.pct > 0).length;
  const gift = g.find(x => x.name.toLowerCase().includes("gift"));
  const vix = ind.find(x => x.name.toLowerCase().includes("vix"));
  const it = ind.find(x => x.name.toLowerCase().includes("nifty it"));
  const pvt = ind.find(x => x.name.toLowerCase().includes("private bank"));
  const validPts = p && p.pts ? p.pts.filter(x => Number.isFinite(x.v)) : [];
  const last = validPts.length ? validPts[validPts.length - 1].v : 0;

  document.getElementById("market-summary-infer").innerHTML = `
    <div class="bg-white/5 border border-white/10 rounded-xl p-4 space-y-1.5">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-400">1. Global Lead</div>
      <p class="text-slate-200 leading-relaxed text-xs sm:text-sm">${gPos}/${g.length} global benchmarks closed green${gift ? `, with GIFT NIFTY at <strong>${fmt(gift.last)} (${fmtPct(gift.pct)})</strong> (~${Math.round(gift.last - last)} pts vs NSE close)` : ""}. Strong US tech (+1.5%–1.9%) favors an early gap-up bias.</p>
    </div>
    <div class="bg-white/5 border border-white/10 rounded-xl p-4 space-y-1.5">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-300">2. Domestic Breadth &amp; VIX</div>
      <p class="text-slate-200 leading-relaxed text-xs sm:text-sm">${it ? `NIFTY IT (${fmtPct(it.pct)}) led gains` : "IT led"} alongside Midcaps${pvt ? `, while Private Banks (${fmtPct(pvt.pct)}) lagged` : ""}. ${vix ? `India VIX at <strong>${fmt(vix.last)} (${fmtPct(vix.pct)})</strong> confirms a calm regime.` : ""}</p>
    </div>
    <div class="bg-white/5 border border-white/10 rounded-xl p-4 space-y-1.5">
      <div class="text-xs font-bold uppercase tracking-wider text-sky-300">3. Actionable Inference</div>
      <p class="text-slate-200 leading-relaxed text-xs sm:text-sm">Bias is <strong>constructively rangebound to bullish</strong>. Watch <strong>${p ? fmt(p.avg21, 0) : "25,787"}–${p ? fmt(p.high21, 0) : "26,150"}</strong> for breakout confirmation; favor <strong>defined-risk spreads</strong> into Tue expiry.</p>
    </div>
  `;
}

function renderSyncDrawer() {
  const okCount = Object.values(syncState).filter(s => s === "loaded").length;
  const badge = document.getElementById("sync-badge");
  badge.textContent = okCount === SHEET_TABS.length ? "LIVE SHEETS" : okCount > 0 ? "PARTIAL" : "FALLBACK";
  badge.className = `px-2 py-0.5 rounded font-semibold ${okCount === SHEET_TABS.length ? "bg-emerald-500/20 text-emerald-300" : okCount > 0 ? "bg-amber-500/20 text-amber-300" : "bg-slate-700 text-slate-200"}`;
  document.getElementById("sync-summary").textContent = `${okCount}/${SHEET_TABS.length} Google Sheets tabs loaded`;
  document.getElementById("sync-file-list").innerHTML = SHEET_TABS.map(name => {
    const st = syncState[name];
    const cls = st === "loaded" ? "border-emerald-500/40 text-emerald-300 bg-emerald-950/40" : "border-slate-700 text-slate-400 bg-slate-800/60";
    return `<div class="px-2.5 py-1.5 rounded border ${cls} flex items-center justify-between"><span>${name}</span><span>${st}</span></div>`;
  }).join("");
}

function normalizeUrl(raw) {
  const s = typeof raw === "string"
    ? raw.trim()
    : String(raw?.url ?? raw?.href ?? raw?.hyperlink ?? raw ?? "").trim();
  if (!s) return "";
  const url = /^https?:\/\//i.test(s) ? s : `https://${s}`;
  return /^https?:\/\//i.test(url) ? url : "";
}

function applyGoogleSheetData(sheetName, values) {
  if (!values || !values.length) throw new Error(`No values returned for ${sheetName}`);
  if (sheetName === "global_indices") {
    const g = parseIndicesRows(values);
    if (g.length) REPO_DATA.globalIndices = g;
  } else if (sheetName === "indian_indices") {
    const ind = parseIndicesRows(values);
    if (ind.length) REPO_DATA.indianIndices = ind;
  } else if (sheetName === "Meta Text") {
    const meta = Object.fromEntries(values.filter(r => r[0] != null).map(r => [String(r[0]).trim(), r[1] ?? ""]));
    const tldr = values.filter(r => String(r[0]).trim() === "tldr").map(r => r[1]).filter(Boolean);
    if (tldr.length) REPO_DATA.tldr = tldr;
    if (meta.updated_ist) {
      document.getElementById("footer-data-stamp").textContent = `Data as of ${sheetDate(meta.updated_ist)}`;
      document.getElementById("pulse-date-badge").textContent = `Updated: ${meta.updated_ist}`;
    }
  } else if (sheetName === "Market Pulse KPIs") {
    const rows = asRows(values).map(r => ({ ...r, value: r.label === "Next Weekly Exp." ? sheetDate(r.value) : (typeof r.value === "number" ? new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(r.value) : r.value) }));
    if (rows.length) REPO_DATA.kpis = rows;
  } else if (sheetName === "Watchlist") {
    const rows = asRows(values).map(r => ({ ...r, price: num(r.price), dist52w: num(r.dist52w), pe: num(r.pe) }));
    if (rows.length) REPO_DATA.watchlist = rows;
  } else if (sheetName === "Stock Dossiers") {
    const map = {};
    asRows(values).forEach(r => {
      if (!r.ticker) return;
      map[r.ticker] = {
        name: r.name, sector: r.sector, summary: r.summary,
        bull: String(r.bull || "").split("::").map(s => s.trim()).filter(Boolean),
        bear: String(r.bear || "").split("::").map(s => s.trim()).filter(Boolean)
      };
    });
    if (Object.keys(map).length) { REPO_DATA.dossiers = map; if (!map[selectedDossier]) selectedDossier = Object.keys(map)[0]; }
  } else if (sheetName === "Technicals") {
    const rows = asRows(values).map(r => ({ ...r, rsi: num(r.rsi), support: num(r.support), resistance: num(r.resistance), sl: num(r.sl) }));
    if (rows.length) REPO_DATA.technicals = rows;
  } else if (sheetName === "Derivatives Positioning") {
    const rows = asRows(values); if (rows.length) REPO_DATA.derivativesPulse = rows;
  } else if (sheetName === "Smallcases") {
    const rows = asRows(values).map(r => ({ ...r, holdings: String(r.holdings || "").split(",").map(p => { const [ticker, weight] = p.split(":"); return { ticker: (ticker || "").trim(), weight: num(weight) }; }).filter(h => h.ticker) }));
    if (rows.length) REPO_DATA.smallcases = rows;
  } else if (sheetName === "Option Strategies") {
    const rows = asRows(values); if (rows.length) REPO_DATA.optionStrategies = rows;
  } else if (sheetName === "sectors") {
    const rows = asRows(values).map(r => ({ ...r, w1: num(r.w1), m1: num(r.m1), m3: num(r.m3), rs: num(r.rs) }));
    if (rows.length) REPO_DATA.sectors = rows;
  } else if (sheetName === "events") {
    const rows = asRows(values);
    const ev = rows
      .filter(r => r.record_type === "event")
      .map(r => ({
        date: sheetDate(r.col1),
        title: r.col2,
        type: r.type || r.col5 || "Event",
        url: normalizeUrl(r.col3),
        note: r.col4
      }));
    const tk = rows
      .filter(r => r.record_type === "takeaway")
      .map(r => ({ ticker: r.col1, note: r.col2 }));
    if (ev.length) REPO_DATA.events = ev;
    if (tk.length) REPO_DATA.earningsTakeaways = tk;
  } else if (sheetName === "Research_papers") {
    REPO_DATA.research = asRows(values).map((r, idx) => {
      const raw = r.Date ?? r.date ?? "";
      const ts = typeof raw === "number" ? Date.UTC(1899, 11, 30) + raw * 86400000 : (Date.parse(raw) || 0);
      return { idx, title: String(r.title || ""), description: String(r.description || ""), category: String(r.category || "Uncategorized").trim(), descText: plainText(r.description), tags: String(r.tags || ""), url: String(r.published_googledoc_url || "").trim(), dateText: raw === "" ? "" : sheetDate(raw), ts };
    }).filter(r => r.title).sort((a, b) => b.ts - a.ts);
  } else if (sheetName === "library") {
    const rows = asRows(values); if (rows.length) REPO_DATA.library = rows;
  }
}

/* NIFTY 50 price action: live from nifty_live rows 1-2, daily snapshot as fallback. */
async function fetchNiftyFromSheet() {
  const params = new URLSearchParams({ key: GOOGLE_SHEETS_API_KEY, valueRenderOption: "UNFORMATTED_VALUE", dateTimeRenderOption: "SERIAL_NUMBER" });
  const range = encodeURIComponent("'nifty_live'!1:2");
  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEET_ID}/values/${range}?${params}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()).values;
}

async function fetchNiftyFromSnapshot() {
  const res = await fetch("./data/data.json", { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const entry = (await res.json()).prices?.NIFTY_50;
  return entry && [entry.head, entry.row];
}

async function loadNifty() {
  for (const source of [fetchNiftyFromSheet, fetchNiftyFromSnapshot]) {
    try {
      const pa = parseNiftyPriceData(await source());
      if (!pa || !pa.pts.some(x => Number.isFinite(x.v))) throw new Error("No NIFTY_50 prices");
      REPO_DATA.niftyPA = pa;
      renderPulse(); renderNiftyPA(); renderMarketSummaryInfer();
      return;
    } catch (err) {
      console.warn(`${source.name}:`, err);
    }
  }
}

async function syncRepoData(manual = false) {
  await loadNifty();
  if (!GOOGLE_SHEETS_API_KEY) return;
  try {
    const ranges = SHEET_TABS.map(name => {
      if (name === "global_indices") return "'global_indices'!A2:I16";
      if (name === "indian_indices") return "'indian_indices'!A3:G34";
      return `'${name}'!A:Z`;
    });
    const params = new URLSearchParams({ key: GOOGLE_SHEETS_API_KEY, valueRenderOption: "UNFORMATTED_VALUE", dateTimeRenderOption: "SERIAL_NUMBER" });
    ranges.forEach(range => params.append("ranges", range));
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEET_ID}/values:batchGet?${params.toString()}`;
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    const byRange = new Map((payload.valueRanges || []).map(v => [v.range.split("!")[0].replace(/^'|'$/g, ""), v.values || []]));
    SHEET_TABS.forEach(name => {
      try { applyGoogleSheetData(name, byRange.get(name)); syncState[name] = "loaded"; }
      catch (err) { console.warn(`Tab ${name}:`, err); syncState[name] = "error"; }
    });
  } catch (err) {
    console.error("Google Sheets refresh failed:", err);
    SHEET_TABS.forEach(name => syncState[name] = "error");
    if (manual) showToast(`Google Sheets error: ${err.message}`);
  }
  document.getElementById("sync-stamp").textContent = `Checked ${new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} IST`;
  renderPulse(); renderNiftyPA(); renderGlobalIndices(); renderIndianIndices(); renderMarketSummaryInfer();
  renderWatchlist(); renderDossiers(); renderTechnicals(); renderDerivatives(); renderSmallcases();
  renderStrategies(); renderSectors(); renderEvents(); renderLibrary(); renderResearch(); renderSyncDrawer();
  if (manual && Object.values(syncState).every(s => s === "loaded")) showToast("All Google Sheets tabs refreshed.");
}

function statusBadge(status, tip) {
  const styles = {
    Accumulate: { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: "✓" },
    Hold: { cls: "bg-slate-100 text-slate-700 border-slate-300", icon: "●" },
    Watch: { cls: "bg-amber-50 text-amber-700 border-amber-200", icon: "⚠" },
    Avoid: { cls: "bg-rose-50 text-rose-700 border-rose-200", icon: "✕" },
    Uptrend: { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: "✓" },
    Sideways: { cls: "bg-amber-50 text-amber-700 border-amber-200", icon: "●" },
    Downtrend: { cls: "bg-rose-50 text-rose-700 border-rose-200", icon: "✕" },
    Leading: { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: "✓" },
    Improving: { cls: "bg-sky-50 text-sky-700 border-sky-200", icon: "●" },
    Neutral: { cls: "bg-slate-100 text-slate-700 border-slate-300", icon: "●" },
    Lagging: { cls: "bg-rose-50 text-rose-700 border-rose-200", icon: "⚠" }
  };
  const cfg = styles[status] || { cls: "bg-slate-100 text-slate-700 border-slate-300", icon: "●" };
  return `<span tabindex="0" class="tooltip-wrap px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cfg.cls}">${cfg.icon}&nbsp;${status}${tip ? `<span class="tooltip-text">${richIn(tip)}</span>` : ""}</span>`;
}

function showToast(message) {
  const container = document.getElementById("toast-container");
  const el = document.createElement("div");
  el.className = "bg-navy-900 text-white text-xs sm:text-sm font-medium px-4 py-3 rounded-xl shadow-lg border border-slate-700 flex items-center gap-2";
  el.innerHTML = `<span class="text-emerald-400 font-bold">✓</span><span>${message}</span>`;
  container.appendChild(el);
  setTimeout(() => { el.remove(); }, 3500);
}

// View switching. Menu highlighting is delegated to layout.js (trxSetActive).
function navigateTo(pageId) {
  document.querySelectorAll(".view-section").forEach(sec => sec.classList.remove("active"));
  const target = document.getElementById(`view-${pageId}`);
  if (target) target.classList.add("active");
  if (target && location.hash !== `#${pageId}`) history.replaceState(null, "", `#${pageId}`);
  window.TRX_CURRENT_VIEW = pageId;
  if (window.trxSetActive) window.trxSetActive(pageId);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Small 21-day trend box for NIFTY 50
function niftySparkCard() {
  const v = (REPO_DATA.niftyPA?.pts || []).map(p => p.v).filter(Number.isFinite).slice(-21);
  if (v.length < 2) return "";
  const w = 120, h = 34, pad = 3;
  const min = Math.min(...v), span = (Math.max(...v) - min) || 1;
  const x = i => (pad + (i / (v.length - 1)) * (w - pad * 2)).toFixed(1);
  const y = n => (pad + (1 - (n - min) / span) * (h - pad * 2)).toFixed(1);
  const end = v.length - 1;
  const up = v[end] >= v[0];
  const color = up ? "#059669" : "#e11d48";
  const pct = (v[end] / v[0] - 1) * 100;
  const path = v.map((n, i) => `${i ? "L" : "M"}${x(i)},${y(n)}`).join(" ");
  return `<div class="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
      <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">NIFTY 21D Chart</div>
      <svg class="w-full mt-1" viewBox="0 0 ${w} ${h}" style="height:34px" role="img" aria-label="NIFTY 50 closing price trend">
        <path d="${path}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
        <circle cx="${x(end)}" cy="${y(v[end])}" r="2.4" fill="${color}"/>
      </svg>
      <div class="text-xs font-medium mt-0.5 ${up ? "text-emerald-700" : "text-rose-700"}">${up ? "▲" : "▼"} ${Math.abs(pct).toFixed(2)}% over ${v.length} sessions</div>
    </div>`;
}

function renderPulse() {
  document.getElementById("pulse-tldr").innerHTML = REPO_DATA.tldr.map(t => `<li>${richIn(t)}</li>`).join("");
  const cards = REPO_DATA.kpis.map(k => {
    const signVal = Number(k.sign);
    const valueColor = signVal < 0
      ? "text-rose-700"
      : signVal > 0
        ? "text-emerald-700"
        : "text-navy-900";

    const subColor = Number.isFinite(signVal) && signVal !== 0
      ? (signVal < 0 ? "text-rose-700" : "text-emerald-700")
      : (k.status === "bull" ? "text-emerald-700" : k.status === "warn" ? "text-amber-700" : "text-slate-500");

    return `<div class="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
      <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">${escH(k.label)}</div>
      <div class="text-xl font-extrabold font-mono mt-1 tabular-nums ${valueColor}">${escH(k.value)}</div>
      <div class="text-xs font-medium mt-0.5 ${subColor}">${richIn(k.sub)}</div>
    </div>`;
  });
  // Place the chart right after the "Next Weekly Exp." box (or at the end if not found)
  const at = REPO_DATA.kpis.findIndex(k => /weekly exp/i.test(k.label));
  cards.splice(at >= 0 ? at + 1 : cards.length, 0, niftySparkCard());
  document.getElementById("pulse-kpis").innerHTML = cards.join("");
  document.getElementById("pulse-sector-movers").innerHTML = REPO_DATA.sectors.slice(0, 5).map(s => `<tr><td class="font-semibold text-navy-900">${s.name.replace("Nifty ", "")}</td><td class="font-mono font-semibold ${s.w1 >= 0 ? 'text-emerald-700' : 'text-rose-700'}">${s.w1 >= 0 ? '+' : ''}${s.w1.toFixed(1)}%</td><td>${statusBadge(s.regime)}</td></tr>`).join("");
}


let selectedSector = "All";
function initWatchlist() {
  const sectors = ["All", "Banking", "IT", "Energy", "Pharma"];
  document.getElementById("watchlist-sector-pills").innerHTML = sectors.map(sec => `<button onclick="setSectorFilter('${sec}')" id="sec-pill-${sec}" class="px-3 py-1 rounded-full text-xs font-semibold border transition ${sec === 'All' ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-600 border-slate-300'}">${sec}</button>`).join("");
  renderWatchlist();
}
function setSectorFilter(sec) {
  selectedSector = sec;
  document.querySelectorAll("#watchlist-sector-pills button").forEach(btn => btn.className = "px-3 py-1 rounded-full text-xs font-semibold border transition bg-white text-slate-600 border-slate-300");
  const active = document.getElementById(`sec-pill-${sec}`);
  if (active) active.className = "px-3 py-1 rounded-full text-xs font-semibold border transition bg-navy-900 text-white border-navy-900";
  renderWatchlist();
}
function renderWatchlist() {
  const q = document.getElementById("watchlist-search").value.toLowerCase();
  const status = document.getElementById("watchlist-status-filter").value;
  const filtered = REPO_DATA.watchlist.filter(item => (selectedSector === "All" || item.sector === selectedSector) && (status === "All" || item.status === status) && (item.ticker.toLowerCase().includes(q) || item.sector.toLowerCase().includes(q)));
  document.getElementById("watchlist-tbody").innerHTML = filtered.length ? filtered.map(row => `<tr><td class="font-bold font-mono text-navy-900">${row.ticker}</td><td class="text-slate-600">${row.sector}</td><td class="font-mono font-semibold tabular-nums">₹${row.price.toLocaleString("en-IN")}</td><td class="font-mono tabular-nums">${row.dist52w.toFixed(1)}%</td><td class="font-mono tabular-nums">${row.pe.toFixed(1)}</td><td>${statusBadge(row.status, row.tip)}</td></tr>`).join("") : `<tr><td colspan="6" class="text-center text-slate-500 py-8">No matching Nifty stocks found.</td></tr>`;
}

let selectedDossier = "HDFCBANK";
function selectDossier(ticker) { selectedDossier = ticker; renderDossiers(); }
function renderDossiers() {
  const keys = Object.keys(REPO_DATA.dossiers);
  document.getElementById("dossier-tabs").innerHTML = keys.map(k => `<button onclick="selectDossier('${k}')" class="px-4 py-1.5 rounded-lg text-xs font-mono font-bold border transition ${k === selectedDossier ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-700 border-slate-300'}">${k}</button>`).join("");
  const d = REPO_DATA.dossiers[selectedDossier];
  document.getElementById("dossier-content").innerHTML = `<div class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5"><div><div class="text-xs font-semibold uppercase tracking-wider text-emerald-700">${d.sector}</div><h2 class="text-xl font-extrabold text-navy-900">${d.name} (${selectedDossier})</h2><div class="rich text-sm text-slate-600 mt-1">${rich(d.summary)}</div></div><div class="grid grid-cols-1 md:grid-cols-2 gap-4"><div class="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4"><h3 class="text-sm font-bold text-emerald-900 mb-2">✓ Bull Case</h3><ul class="space-y-1 text-xs sm:text-sm list-disc pl-4">${d.bull.map(b => `<li>${richIn(b)}</li>`).join("")}</ul></div><div class="bg-rose-50/60 border border-rose-200 rounded-xl p-4"><h3 class="text-sm font-bold text-rose-900 mb-2">✕ Bear Case</h3><ul class="space-y-1 text-xs sm:text-sm list-disc pl-4">${d.bear.map(b => `<li>${richIn(b)}</li>`).join("")}</ul></div></div></div>`;
}

function renderTechnicals() {
  document.getElementById("technicals-tbody").innerHTML = REPO_DATA.technicals.map(t => `<tr><td class="font-mono font-bold text-navy-900">${t.ticker}</td><td>${statusBadge(t.trend)}</td><td class="font-mono text-xs">${t.ema}</td><td class="font-mono font-semibold">${t.rsi}</td><td class="font-mono text-emerald-700 font-semibold">${t.support}</td><td class="font-mono text-rose-700 font-semibold">${t.resistance}</td><td class="font-mono">${t.sl}</td></tr>`).join("");
  document.getElementById("entry-checklist").innerHTML = REPO_DATA.checklist.map((item, idx) => `<label class="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 bg-slate-50/60 cursor-pointer"><input type="checkbox" onchange="updateChecklistProgress()" class="mt-0.5 w-4 h-4 accent-emerald-600 entry-chk" id="chk-${idx}" /><span class="rich text-xs sm:text-sm text-slate-700">${richIn(item)}</span></label>`).join("");
}
function updateChecklistProgress() {
  const chks = document.querySelectorAll(".entry-chk");
  document.getElementById("checklist-progress").textContent = `${Array.from(chks).filter(c => c.checked).length} / ${chks.length} checked`;
}
function renderDerivatives() {
  document.getElementById("derivatives-pulse").innerHTML = REPO_DATA.derivativesPulse.map(item => `<div class="bg-white border border-slate-200 rounded-xl p-4 shadow-sm"><div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">${item.label}</div><div class="text-lg font-extrabold font-mono text-navy-900 mt-1">${item.value}</div><div class="text-xs text-slate-500 mt-0.5">${richIn(item.sub)}</div></div>`).join("");
}
function renderSmallcases() {
  document.getElementById("smallcases-grid").innerHTML = REPO_DATA.smallcases.map(sc => `<div class="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"><h2 class="text-lg font-extrabold text-navy-900">${sc.name}</h2><div class="rich text-xs text-slate-600 mt-1">${rich(sc.rationale)}</div><div class="mt-3 space-y-1.5 border-t pt-3">${sc.holdings.map(h => `<div class="flex justify-between text-xs"><span class="font-mono font-bold">${h.ticker}</span><span class="font-mono text-slate-600">${h.weight}%</span></div>`).join("")}</div></div>`).join("");
}
let selectedStrategyView = "All";
function initStrategies() {
  document.getElementById("strategy-filter-pills").innerHTML = ["All", "Bullish", "Bearish", "Rangebound", "Volatile"].map(v => `<button onclick="selectedStrategyView='${v}';renderStrategies();" class="px-3 py-1 rounded-full text-xs font-semibold border bg-white text-slate-600 border-slate-300">${v}</button>`).join("");
  renderStrategies();
}
function renderStrategies() {
  const list = REPO_DATA.optionStrategies.filter(s => selectedStrategyView === "All" || s.view === selectedStrategyView);
  document.getElementById("strategies-grid").innerHTML = list.map(s => `<div class="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-2"><div class="flex justify-between"><h2 class="text-base font-extrabold text-navy-900">${s.name}</h2><span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100">${s.view}</span></div><div class="text-xs text-slate-600"><strong>Profit:</strong> ${richIn(s.profit)} · <strong>Loss:</strong> ${richIn(s.loss)}</div><div class="text-xs text-slate-600"><strong>Adjust:</strong> ${richIn(s.adjust)}</div></div>`).join("");
}
function renderSectors() {
  document.getElementById("sectors-tbody").innerHTML = REPO_DATA.sectors.map(s => `<tr><td class="font-semibold text-navy-900">${s.name}</td><td class="font-mono ${s.w1 >= 0 ? 'text-emerald-700' : 'text-rose-700'}">${s.w1 >= 0 ? '+' : ''}${s.w1.toFixed(1)}%</td><td class="font-mono">${s.m1 >= 0 ? '+' : ''}${s.m1.toFixed(1)}%</td><td class="font-mono">${s.m3 >= 0 ? '+' : ''}${s.m3.toFixed(1)}%</td><td class="font-mono">${s.rs}</td><td>${statusBadge(s.regime)}</td></tr>`).join("");
}




  function renderEvents() {
  document.getElementById("events-tbody").innerHTML = REPO_DATA.events.map(e => {
    const rawType = String(e.type ?? "").trim();
    const typeIsUrl = /^https?:\/\//i.test(rawType);
    const href = normalizeUrl(e.url || (typeIsUrl ? rawType : ""));
    const typeLabel = typeIsUrl ? "Link" : (rawType || "—");
    const viewLink = href
      ? ` <a href="${escH(href)}" target="_blank" rel="noopener noreferrer" class="text-xs font-semibold text-emerald-700 hover:underline whitespace-nowrap">View</a>`
      : "";

    return `<tr>
      <td class="font-mono font-semibold whitespace-nowrap">${escH(e.date)}</td>
      <td class="font-semibold text-navy-900">${richIn(e.title)}${viewLink}</td>
      <td><span class="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100">${escH(typeLabel)}</span></td>
      <td class="text-xs sm:text-sm text-slate-600"><div class="rich">${rich(e.note)}</div></td>
    </tr>`;
  }).join("");

  document.getElementById("earnings-takeaways").innerHTML = REPO_DATA.earningsTakeaways
    .map(t => `<div class="bg-white border border-slate-200 rounded-xl p-4"><div class="font-mono text-sm font-extrabold text-navy-900">${escH(t.ticker)}</div><div class="rich text-xs text-slate-600 mt-1">${rich(t.note)}</div></div>`)
    .join("");


  
  document.getElementById("earnings-takeaways").innerHTML = REPO_DATA.earningsTakeaways.map(t => `<div class="bg-white border border-slate-200 rounded-xl p-4"><div class="font-mono text-sm font-extrabold text-navy-900">${escH(t.ticker)}</div><div class="rich text-xs text-slate-600 mt-1">${rich(t.note)}</div></div>`).join("");
}
let selectedLibraryCat = "All";
function initLibrary() {
  document.getElementById("library-filter-pills").innerHTML = ["All", "Equities", "Indian Market", "Technicals", "Derivatives", "Free PDFs"].map(c => `<button onclick="selectedLibraryCat='${c}';renderLibrary();" class="px-3 py-1 rounded-full text-xs font-semibold border bg-white text-slate-600 border-slate-300">${c}</button>`).join("");
  renderLibrary();
}
function renderLibrary() {
  const list = REPO_DATA.library.filter(b => selectedLibraryCat === "All" || b.category === selectedLibraryCat);
  document.getElementById("library-tbody").innerHTML = list.map(b => `<tr><td><div class="font-bold text-navy-900">${richIn(b.title)}</div><div class="text-xs text-slate-500">${richIn(b.author)}</div></td><td class="text-xs">${b.category}</td><td class="text-xs">${b.diff}</td><td class="text-xs text-slate-600"><div class="rich">${rich(b.takeaway)}</div></td><td><a href="${b.link}" target="_blank" rel="noopener" class="text-xs font-semibold text-emerald-700 hover:underline">Open →</a></td></tr>`).join("");
}
function renderPlaybookLinks() {
  document.getElementById("playbook-links").innerHTML = REPO_DATA.playbookLinks.map(l => `<a href="${l.url}" target="_blank" rel="noopener" class="p-3.5 rounded-xl border border-slate-200 hover:border-emerald-400 transition block"><div class="text-sm font-bold text-navy-900">${l.name} →</div><div class="text-xs text-slate-500 mt-0.5">${richIn(l.desc)}</div></a>`).join("");
}
function calculatePosition() {
  const capital = parseFloat(document.getElementById("calc-capital").value) || 0;
  const riskPct = parseFloat(document.getElementById("calc-risk").value) || 0;
  const entry = parseFloat(document.getElementById("calc-entry").value) || 0;
  const sl = parseFloat(document.getElementById("calc-sl").value) || 0;
  const rps = Math.abs(entry - sl);
  if (capital <= 0 || riskPct <= 0 || entry <= 0 || rps <= 0) return;
  const qty = Math.floor((capital * (riskPct / 100)) / rps);
  document.getElementById("res-qty").textContent = qty.toLocaleString("en-IN");
  document.getElementById("res-value").textContent = `₹${Math.round(qty * entry).toLocaleString("en-IN")}`;
  document.getElementById("res-loss").textContent = `₹${Math.round(qty * rps).toLocaleString("en-IN")}`;
  document.getElementById("res-pct").textContent = `${(((qty * entry) / capital) * 100).toFixed(1)}%`;
}
const plainText = h => new DOMParser().parseFromString(String(h ?? ""), "text/html").body.textContent.trim();
const escH = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let researchCat = "All";
function renderResearch() {
  const box = document.getElementById("research-list"); if (!box) return;
  const q = document.getElementById("research-search").value.trim().toLowerCase();
  const items = REPO_DATA.research.filter(r => (researchCat === "All" || r.category === researchCat) && (!q || (r.title + " " + r.descText).toLowerCase().includes(q)));
  const card = r => {
    const okUrl = /^https?:\/\//i.test(r.url);
    const date = r.ts ? new Date(r.ts).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "";
    const tags = r.tags.split(",").map(t => t.trim()).filter(Boolean);
    const meta = [
      r.category && r.category !== "Uncategorized" ? `<span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">${escH(r.category)}</span>` : "",
      date ? `<span class="font-mono text-slate-500">${escH(date)}</span>` : ""
    ].filter(Boolean).join("");
    const titleHtml = okUrl
      ? `<a href="${escH(r.url)}" target="_blank" rel="noopener noreferrer" class="hover:text-emerald-700 hover:underline">${escH(r.title)}</a>`
      : escH(r.title);
    return `<article class="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col">
      ${meta ? `<div class="flex flex-wrap items-center gap-2 text-[11px] mb-2">${meta}</div>` : ""}
      <h2 class="text-base font-extrabold text-navy-900">${titleHtml}</h2>
      <div class="rich text-xs sm:text-sm text-slate-700 mt-3">${rich(r.description)}</div>
      <div class="mt-auto pt-4">
        ${tags.length ? `<div class="flex flex-wrap gap-1.5 mb-3">${tags.map(t => `<span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">${escH(t)}</span>`).join("")}</div>` : ""}
        ${okUrl ? `<a href="${escH(r.url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 px-3.5 py-2 rounded-lg transition">Read full paper ↗</a>` : `<span class="text-[11px] text-slate-400">Full paper link not available</span>`}
      </div>
    </article>`;
  };
  box.innerHTML = items.length ? items.map(card).join("") : `<div class="md:col-span-3 text-center text-slate-500 text-sm bg-white border border-slate-200 rounded-xl py-10">No research papers yet.</div>`;
}
function closePaper() { document.getElementById("research-doc-view").classList.add("hidden"); document.getElementById("research-list-view").classList.remove("hidden"); }
function handleContactSubmit(e) { e.preventDefault(); e.target.reset(); showToast("Suggestion recorded locally — thank you!"); }

window.addEventListener("DOMContentLoaded", () => {
  renderPulse(); renderNiftyPA(); renderGlobalIndices(); renderIndianIndices(); renderMarketSummaryInfer();
  initWatchlist(); renderDossiers(); renderTechnicals(); renderDerivatives(); renderSmallcases();
  initStrategies(); renderSectors(); renderEvents(); initLibrary(); renderResearch();
  renderPlaybookLinks(); calculatePosition();

  const startPage = location.hash.slice(1);
  navigateTo(document.getElementById("view-" + startPage) ? startPage : "market-pulse");
  window.addEventListener("hashchange", () => { const h = location.hash.slice(1); if (document.getElementById("view-" + h)) navigateTo(h); });
  syncRepoData(false);
});

// Refresh NIFTY price action every 5 minutes
setInterval(loadNifty, 5 * 60 * 1000);
