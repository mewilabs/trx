const { useState, useEffect, useMemo } = React;

// ==================== CONFIGURATION ====================
const GOOGLE_SHEETS_API_KEY = "AIzaSyA-0LVrsLP5FBNpqVZ-uVJOSnk8Jrgaj3k";
const GOOGLE_SHEET_ID = "1xvahEQrSbfsTWNBGb3RgvXcEUeMZfNrJMnswUSeMBh8";
const SCAN_TAB_NAME = "scan_Outputs";
const SCAN_TAB_GID = "495659047";
const PRICE_TAB_NAME = "price_data";

const colToIdx = (col) => col.split("").reduce((acc, ch) => acc * 26 + (ch.charCodeAt(0) - 64), 0) - 1;
const IDX_A = colToIdx("A");
const IDX_P = colToIdx("P");
const IDX_Y = colToIdx("Y");
const IDX_Z = colToIdx("Z");
const IDX_CP = colToIdx("CP");
const IDX_CQ = colToIdx("CQ");

const PY_KEYS = [
  "LTP", "21d High", "21 d Low", "Previous Day High", "Previous Day Low",
  "SM5", "SM9", "SMA21", "Away from 52Wk High", "%age to 52Wk high",
];

const SIGNAL_NARRATIVES = [
  { key: "established_trend", code: "s1", short: "Trend Stack", match: ["established trend alignment", "established trend"], cls: "bg-indigo-50 text-indigo-700 border-indigo-200", full: "Established Trend Alignment (s1-ema-stack)", summary: "Close > EMA(9) > EMA(21) > EMA(50) with RSI(14) in 55–75 and Volume > 5L." },
  { key: "fresh_cross", code: "s2", short: "Fresh X-Over", match: ["fresh momentum crossover"], cls: "bg-sky-50 text-sky-700 border-sky-200", full: "Fresh Momentum Crossover (s2-ema-cross-sustain)", summary: "Fresh 9/21 EMA bullish crossover backed by 1.5× volume surge." },
  { key: "persistence", code: "s2b", short: "3D Sustain", match: ["post-crossover persistence"], cls: "bg-indigo-50 text-indigo-700 border-indigo-200", full: "Post-Crossover Persistence (s2b-cross-3d-sustain)", summary: "Price holding above fast 9 EMA across multiple sessions." },
  { key: "breakout_20d", code: "s3", short: "20D Breakout", match: ["20-day high range expansion", "20-day high"], cls: "bg-emerald-50 text-emerald-700 border-emerald-200", full: "20-Day High Range Expansion (s3-breakout-volume)", summary: "Close above prior 20-day high on 2× volume." },
  { key: "dip_buy", code: "s4", short: "Dip-Buy", match: ["uptrend dip-buy", "mean reversion"], cls: "bg-teal-50 text-teal-700 border-teal-200", full: "Uptrend Dip-Buy / Mean Reversion (s4-retest-pullback)", summary: "Healthy uptrend pulling back near 9/21 EMA with reversal close." },
  { key: "regime_recovery", code: "s5", short: "200EMA Reclaim", match: ["structural regime recovery", "200ema"], cls: "bg-amber-50 text-amber-700 border-amber-200", full: "Structural Regime Recovery (s5-200ema-reclaim)", summary: "Close reclaiming 200-day EMA on 1.5× volume." },
  { key: "inside_bar", code: "s6", short: "Inside Bar", match: ["inside bar volatility contraction", "inside bar"], cls: "bg-violet-50 text-violet-700 border-violet-200", full: "Inside Bar Volatility Contraction (s6-compression)", summary: "Tight inside bar coiling inside an existing uptrend." },
  { key: "reconf_1015", code: "m1", short: "1H @ 10:15", match: ["10:15"], cls: "bg-emerald-50 text-emerald-800 border-emerald-300", full: "Intraday Hourly Reconfirmation 10:15 AM (m1-60m-momentum)", summary: "First completed hourly confirmation." },
  { key: "reconf_1115", code: "m1", short: "1H @ 11:15", match: ["11:15", "11:!5"], cls: "bg-emerald-100 text-emerald-900 border-emerald-400", full: "Intraday Hourly Reconfirmation 11:15 AM (m1-60m-momentum)", summary: "Second consecutive hourly confirmation." },
  { key: "not_negative", code: "n-list", short: "Not in N-List", match: ["not in negative list", "negative list"], cls: "bg-emerald-50 text-emerald-700 border-emerald-300", full: "Passed Fundamental Knockout Gate (Excludes n-list)", summary: "Passed capital protection gate." },
];

// ==================== HELPERS ====================
const cleanKey = (k) => String(k ?? "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
const normKey = (k) => cleanKey(k).toLowerCase().replace(/[^a-z0-9]/g, "");
const parseNum = (v) => {
  if (v === "" || v == null) return NaN;
  if (typeof v === "number") return v;
  const n = parseFloat(String(v).replace(/[₹,%×x]/gi, "").replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : NaN;
};
const fmtNum = (v, d = 2) => {
  const n = parseNum(v);
  return Number.isNaN(n) ? "—" : n.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });
};
const fmtCr = (v) => {
  const n = parseNum(v);
  if (Number.isNaN(n)) return "—";
  return Math.abs(n) >= 100000 ? `₹${(n / 100000).toFixed(2)}L Cr` : `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })} Cr`;
};
const pctS = (n, d = 1) => (Number.isFinite(n) ? `${n >= 0 ? "+" : ""}${n.toFixed(d)}%` : "—");
const inr = (n) => (Number.isFinite(n) ? `₹${fmtNum(n)}` : "—");
const isFlagOn = (v) => v === 1 || v === true || ["1", "1.0", "true", "yes"].includes(String(v ?? "").trim().toLowerCase());

const getVal = (obj, ...candidates) => {
  if (!obj) return "";
  for (const c of candidates) if (obj[c] !== undefined && obj[c] !== "") return obj[c];
  const map = {};
  Object.keys(obj).forEach((k) => { map[normKey(k)] = obj[k]; });
  for (const c of candidates) {
    const v = map[normKey(c)];
    if (v !== undefined && v !== "") return v;
  }
  return "";
};

const MONTHS = { jan:0, feb:1, mar:2, apr:3, may:4, jun:5, jul:6, aug:7, sep:8, oct:9, nov:10, dec:11 };
const serialToDate = (n) => new Date(Date.UTC(1899, 11, 30) + n * 86400000);
const parseSheetDate = (v, refYear = new Date().getUTCFullYear()) => {
  if (v === "" || v == null) return null;
  if (typeof v === "number") return v > 20000 ? serialToDate(v) : null;
  const s = String(v).trim();
  const m = s.match(/^(\d{1,2})[-\s/]([A-Za-z]{3})[a-z]*(?:[-\s/](\d{2,4}))?$/);
  if (m) {
    const mon = MONTHS[m[2].toLowerCase()];
    if (mon === undefined) return null;
    let y = m[3] ? Number(m[3]) : refYear;
    if (y < 100) y += 2000;
    return new Date(Date.UTC(y, mon, Number(m[1])));
  }
  const iso = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  return iso ? new Date(Date.UTC(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]))) : null;
};
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const fmtD = (d) => d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", timeZone: "UTC" });
const fmtDF = (d) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const scoreHue = (s) => {
  const k = [[0, 0], [45, 30], [60, 70], [75, 110], [100, 130]];
  const x = Math.max(0, Math.min(100, s));
  for (let i = 1; i < k.length; i++)
    if (x <= k[i][0]) return k[i - 1][1] + ((k[i][1] - k[i - 1][1]) * (x - k[i - 1][0])) / (k[i][0] - k[i - 1][0]);
  return 130;
};
const scoreBg = (s) => (Number.isFinite(s) ? `hsl(${scoreHue(s).toFixed(0)}, 66%, 34%)` : "#475569");
const TIERS = [
  { min: 75, t: 1, n: "Tier 1 · High Conviction" },
  { min: 60, t: 2, n: "Tier 2 · Constructive / Watchlist" },
  { min: 45, t: 3, n: "Tier 3 · Neutral / Mixed" },
  { min: -Infinity, t: 4, n: "Tier 4 · Weak / Avoid" },
];
const tierOf = (s) => TIERS.find((x) => s >= x.min);

const getCapCategory = (v) => {
  const n = parseNum(v);
  if (Number.isNaN(n)) return "Unknown";
  return n >= 50000 ? "Large Cap" : n >= 15000 ? "Mid Cap" : n >= 5000 ? "Small Cap" : "Micro Cap";
};

const getResearchLinks = (f) => [
  { short: "Fcst", label: "TV Forecast", url: getVal(f, "Forecast(TV)") },
  { short: "Scr", label: "Screener.in", url: getVal(f, "SCREENER") },
  { short: "TV*", label: "TV Chart (Custom)", url: getVal(f, "Trading View chart- custom") },
  { short: "TV", label: "TV Chart", url: getVal(f, "Trading View chart") },
  { short: "Tech", label: "TV Technicals", url: getVal(f, "Trading View technicals") },
  { short: "Fin", label: "Finology", url: getVal(f, "Finology") },
  { short: "GFin", label: "Google Finance", url: getVal(f, "GoogleFin-page") },
  { short: "News", label: "News", url: getVal(f, "News") },
  { short: "Ideas", label: "TV Ideas", url: getVal(f, "Ideas") },
  { short: "YT", label: "YouTube", url: getVal(f, "youtube") },
].filter((l) => l.url && String(l.url).startsWith("http"));

// ==================== FIVE-PILLAR MODEL ====================
const PILLARS = [
  {
    k: "sq", name: "Quality", w: 25, peer: "sub-sector peers",
    why: "Separates durable, cash-generating businesses from profits propped up by accruals or leverage.",
    subs: [
      { n: "Earnings Quality Rank", w: 10, v: (s) => fmtNum(getVal(s, "Earnings Quality Rank"), 0), why: "Cash-backed, repeatable earnings are less likely to be revised down." },
      { n: "Earning Power", w: 7.5, v: (s) => { const n = parseNum(getVal(s, "Earning Power", "Earnings Power")); return Number.isFinite(n) ? `${n.toFixed(2)}%` : "—"; }, why: "Operating return on capital; shows pricing power and cost discipline." },
      { n: "FCF / Enterprise Value", w: 7.5, v: (s, p) => { const n = Number.isFinite(p.fcfEv) ? p.fcfEv * 100 : parseNum(getVal(s, "FCF / Enterprise Value", "fcf_to_ev")); return Number.isFinite(n) ? `${n.toFixed(2)}%` : "—"; }, why: "The real cash yield after capex. Negative means the business is consuming cash." },
    ],
  },
  {
    k: "sv", name: "Valuation", w: 20, peer: "sub-sector peers",
    why: "Is the price attractive versus peers and versus its own forward earnings? Cheaper multiples score higher, and so does a forward PE below the current PE (expected earnings growth).",
    subs: [
      { n: "PE ÷ Sector PE", w: 8, v: (s) => { const n = parseNum(getVal(s, "PE Ratio / Sector PE", "PE / Sector PE")); return Number.isFinite(n) ? `${n.toFixed(2)}×` : "—"; }, why: "Below 1 means cheaper than peers; a steep premium leaves little margin of safety." },
      { n: "PE ÷ Forward PE", w: 7, v: (s) => { const n = parseNum(getVal(s, "PE Ratio/ Forward PE ratio", "PE / Forward PE")); return Number.isFinite(n) ? `${n.toFixed(2)}×` : "—"; }, why: "Above 1× the forward PE is lower than today's PE, meaning earnings are expected to grow. Higher is better." },
      { n: "PB ÷ Sector PB", w: 5, v: (s) => { const n = parseNum(getVal(s, "PB Ratio/Sector PB", "PB / Sector PB")); return Number.isFinite(n) ? `${n.toFixed(2)}×` : "—"; }, why: "Book-value cushion versus peers; most important for banks, NBFCs and cyclicals." },
    ],
  },
  {
    k: "sg", name: "Growth", w: 20, peer: "sub-sector peers",
    why: "Top-line momentum. Forward growth is weighted higher because markets discount future cash flows.",
    subs: [
      { n: "1Y Forward Revenue Growth", w: 12, v: (s) => { const n = parseNum(getVal(s, "1Y Forward Revenue Growth")); return Number.isFinite(n) ? `${n.toFixed(2)}%` : "—"; }, why: "The single biggest lever in the model. Bank estimates can be quirky, so sanity-check extreme values." },
      { n: "1Y Historical Revenue Growth", w: 8, v: (s) => { const n = parseNum(getVal(s, "1Y Historical Revenue Growth")); return Number.isFinite(n) ? `${n.toFixed(2)}%` : "—"; }, why: "Delivered growth validates (or challenges) the forward estimate." },
    ],
  },
  {
    k: "si", name: "Institutional & Governance", w: 20, peer: "sub-sector peers",
    why: "Tracks smart-money accumulation trends and promoter pledging, a key governance risk in India.",
    subs: [
      { n: "DII Holding Change · 3M", w: 6, v: (s) => { const n = parseNum(getVal(s, "DII Holding Change – 3M", "DII Holding Change - 3M")); return Number.isFinite(n) ? `${n.toFixed(2)} pp` : "—"; }, why: "Domestic institutions accumulating gives a sticky liquidity floor." },
      { n: "FII Holding Change · 3M", w: 6, v: (s) => { const n = parseNum(getVal(s, "FII Holding Change – 3M", "FII Holding Change - 3M")); return Number.isFinite(n) ? `${n.toFixed(2)} pp` : "—"; }, why: "Foreign flows often drive trend continuation and multiple expansion in large/mid caps." },
      { n: "MF Holding Change · 6M", w: 4, v: (s) => { const n = parseNum(getVal(s, "MF Holding Change – 6M", "MF Holding Change - 6M")); return Number.isFinite(n) ? `${n.toFixed(2)} pp` : "—"; }, why: "Rising mutual-fund sponsorship reflects sustained research conviction." },
      { n: "Pledged Promoter %", w: 4, v: (s, p) => { const n = parseNum(getVal(s, "Pledged Promoter Holdings", "Pledged Promoter %")); const pen = Number.isFinite(p.pledge) ? p.pledge.toFixed(2) : "0.00"; return Number.isFinite(n) ? `${n.toFixed(2)}% · penalty ${pen}` : "—"; }, why: "High pledging risks forced selling in a sharp fall. Zero is clean." },
    ],
  },
  {
    k: "sm", name: "Momentum & Consensus", w: 15, peer: "your watchlist",
    why: "Short-term price strength blended with Street conviction. Ranked across your watchlist, not the whole market.",
    subs: [
      { n: "RS vs NIFTY · 1M", w: 4.5, v: (s, p) => pctS(Number.isFinite(p.rs) ? p.rs * 100 : NaN), why: "Outperforming the index signals leadership; underperformance means money is rotating away." },
      { n: "Close vs 21-day average", w: 3, v: (s, p) => pctS(Number.isFinite(p.closeVs21) ? p.closeVs21 * 100 : NaN), why: "Above the 21-day average confirms active short-term buying support." },
      { n: "Distance from 52W high", w: 2.25, v: (s, p) => pctS(Number.isFinite(p.dist52) ? p.dist52 * 100 : NaN), why: "Near the high means little overhead supply from trapped buyers." },
      { n: "Adjusted Buy ratio", w: 3, v: (s, p) => Number.isFinite(p.buyRatio) ? `${(p.buyRatio * 100).toFixed(0)}%` : "—", why: "Share of Buy ratings, shrunk toward neutral so thin coverage can't beat broad conviction." },
      { n: "Upside to target (capped)", w: 2.25, v: (s, p) => pctS(p.upCap), why: "Headroom to the consensus target, capped at −30% / +60% to ignore stale targets." },
    ],
  },
];

// ==================== PARSE price_data TAB ====================
const parsePriceTab = (values) => {
  const hi = values.findIndex((r) => r.slice(0, 3).some((c) => String(c ?? "").trim().toLowerCase() === "21dhigh"));
  if (hi < 0) return {};
  const head = values[hi], now = new Date();
  const fx = (pre) => head.findIndex((h) => String(h ?? "").trim().toLowerCase().startsWith(pre));
  const C = {
    closeVs21: fx("close_vs_21dma"), emaVs21: fx("ema9_vs_21dma"), dist52: fx("dist_52w"), rangePos: fx("range_pos"),
    ret1m: fx("ret_1m"), rs: fx("rs_vs_nifty"), sub: fx("sub_sector"), buyRatio: fx("adj_buy_ratio"), fcfEv: fx("fcf_to_ev"),
    upCap: fx("upside_capped"), pledge: fx("pledge_penalty"), sq: fx("score_q"), sv: fx("score_v"), sg: fx("score_g"),
    si: fx("score_i"), sm: fx("score_m"), comp: fx("composite_score"), rank: fx("rank"),
  };
  const dateCols = [];
  head.forEach((h, i) => {
    if (i < 7) return;
    let d = parseSheetDate(h, now.getFullYear());
    if (d && d.getTime() > now.getTime() + 7 * 864e5) d = new Date(Date.UTC(d.getUTCFullYear() - 1, d.getUTCMonth(), d.getUTCDate()));
    if (d) dateCols.push({ i, d });
  });
  dateCols.sort((a, b) => a.d - b.d);
  const map = {};
  values.slice(hi + 1).forEach((r) => {
    const t = String(r[0] ?? "").trim().toUpperCase();
    if (!t) return;
    const g = (k) => (C[k] < 0 ? NaN : parseNum(r[C[k]]));
    const raw = dateCols.map(({ i, d }) => ({ d, v: parseNum(r[i]) })).filter((x) => Number.isFinite(x.v) && x.v > 0);
    const m = raw.length >= 5 ? med(raw.map((x) => x.v)) : NaN;
    const pts = Number.isFinite(m) ? raw.filter((x) => x.v > m / 3 && x.v < m * 3) : [];
    map[t] = {
      high21: parseNum(r[1]), low21: parseNum(r[2]), avg21: parseNum(r[3]), avg9: parseNum(r[4]),
      high52: parseNum(r[5]), high52Date: parseSheetDate(r[6], now.getFullYear()),
      pts, sub: C.sub < 0 ? "" : String(r[C.sub] ?? ""),
      closeVs21: g("closeVs21"), emaVs21: g("emaVs21"), dist52: g("dist52"), rangePos: g("rangePos"), ret1m: g("ret1m"),
      rs: g("rs"), buyRatio: g("buyRatio"), fcfEv: g("fcfEv"), upCap: g("upCap"), pledge: g("pledge"),
      sq: g("sq"), sv: g("sv"), sg: g("sg"), si: g("si"), sm: g("sm"), comp: g("comp"), rank: g("rank"),
    };
  });
  const total = Object.values(map).filter((e) => Number.isFinite(e.comp)).length;
  Object.values(map).forEach((e) => { e.total = total; });
  return map;
};

// ==================== PARSE scan_Outputs ROW (A:EG) ====================
const parseScanRow = (r, headers) => {
  const strategy = cleanKey(r[0] || "Momentum");
  const strategyUrl = String(r[1] || "").trim();
  const shortlist = cleanKey(r[2] || "");

  const allByHeader = {};
  headers.forEach((h, i) => {
    if (h && r[i] !== "" && r[i] != null) allByHeader[h] = r[i];
  });

  const scoreEntries = [];
  for (let i = IDX_A; i <= IDX_Y && i < headers.length; i++) if (headers[i]) scoreEntries.push({ idx: i, key: headers[i], val: r[i] ?? "" });
  const scoreObj = {};
  scoreEntries.forEach((e) => { scoreObj[e.key] = e.val; });

  const activeSignals = SIGNAL_NARRATIVES.filter((sig) => {
    const hit = scoreEntries.find((e) => sig.match.some((m) => e.key.toLowerCase().includes(m)));
    return hit && isFlagOn(hit.val);
  });

  const techObj = {};
  for (let i = IDX_P; i <= IDX_Y && i < headers.length; i++) {
    const posKey = PY_KEYS[i - IDX_P];
    if (posKey && r[i] !== "" && r[i] != null) techObj[posKey] = r[i];
    if (headers[i] && r[i] !== "" && r[i] != null) techObj[headers[i]] = r[i];
  }

  let cqTicker = "", high52 = NaN, high52Date = null;
  const pts = [];
  for (let i = IDX_CQ; i < headers.length; i++) {
    const h = headers[i], raw = r[i];
    if (!h) continue;
    const lh = h.toLowerCase();
    if (lh === "ticker" && !cqTicker) { cqTicker = cleanKey(raw); continue; }
    if (lh === "high52") { high52 = parseNum(raw); continue; }
    if (lh.includes("date_high52")) { high52Date = parseSheetDate(raw); continue; }
    const d = parseSheetDate(h);
    const v = parseNum(raw);
    if (d && Number.isFinite(v) && v > 0) pts.push({ d, v });
  }
  pts.sort((a, b) => a.d - b.d);

  const fundObj = {}, fundEntries = [];
  for (let i = IDX_Z; i <= IDX_CP && i < headers.length; i++) {
    const k = headers[i], val = r[i] ?? "";
    if (!k) continue;
    fundObj[k] = val;
    if (val !== "") fundEntries.push({ key: k, val: String(val) });
  }

  // Pull any updated composite/pillar scores directly from scan_Outputs (A:EG)
  const gScan = (...keys) => parseNum(getVal(allByHeader, ...keys));
  const scanMetrics = {
    closeVs21: gScan("close_vs_21dma"), emaVs21: gScan("ema9_vs_21dma"), dist52: gScan("dist_52w"),
    rangePos: gScan("range_pos"), ret1m: gScan("ret_1m"), rs: gScan("rs_vs_nifty"),
    buyRatio: gScan("adj_buy_ratio"), fcfEv: gScan("fcf_to_ev"), upCap: gScan("upside_capped"),
    pledge: gScan("pledge_penalty"), sq: gScan("score_q"), sv: gScan("score_v"), sg: gScan("score_g"),
    si: gScan("score_i"), sm: gScan("score_m"), comp: gScan("composite_score"), rank: gScan("rank"),
    sub: String(getVal(allByHeader, "sub_sector", "Sub-Sector", "Sector") || ""),
  };

  const ticker = String(getVal(fundObj, "Ticker") || cqTicker || shortlist).trim().toUpperCase();
  const totalScore = parseNum(getVal(scoreObj, "Total Score"));
  const priority = String(getVal(scoreObj, "Priority") || "").trim();
  const ltp = parseNum(getVal(techObj, "LTP", "Close Price"));

  return {
    strategy, strategyUrl, shortlist, ticker,
    name: getVal(fundObj, "Name", "Company Name") || ticker,
    sector: getVal(fundObj, "Sector", "Sub-Sector"),
    totalScore, priority, scoreObj, activeSignals,
    techObj, high52, high52Date, pts, fundObj, fundEntries, ltp, scanMetrics,
  };
};

// ==================== ANALYSIS & SCORE POPUP ====================
const analyse = (p, target) => {
  const pts = p.pts || [], has = pts.length >= 2;
  const L = has ? pts[pts.length - 1] : null, F = has ? pts[0] : null, last = has ? L.v : NaN;
  const pct = (x, y) => (x / y - 1) * 100;
  const sh = (v, c) => (Number.isFinite(v) ? v * 100 : c);
  const vs21 = sh(p.closeVs21, Number.isFinite(last) && Number.isFinite(p.avg21) ? pct(last, p.avg21) : NaN);
  const ma = sh(p.emaVs21, Number.isFinite(p.avg9) && Number.isFinite(p.avg21) ? pct(p.avg9, p.avg21) : NaN);
  const fromHigh = sh(p.dist52, Number.isFinite(last) && Number.isFinite(p.high52) ? pct(last, p.high52) : NaN);
  const range = sh(p.rangePos, Number.isFinite(last) && p.high21 > p.low21 ? ((last - p.low21) / (p.high21 - p.low21)) * 100 : 50);
  const upside = Number.isFinite(p.upCap) ? p.upCap : Number.isFinite(target) && Number.isFinite(last) ? pct(target, last) : NaN;
  const upsideRaw = Number.isFinite(target) && Number.isFinite(last) ? pct(target, last) : NaN;
  const daysSince = has && p.high52Date ? Math.round((L.d - p.high52Date) / 864e5) : null;
  let vol = NaN, move = NaN;
  if (has) {
    const r = pts.slice(1).map((x, i) => Math.log(x.v / pts[i].v));
    const mu = r.reduce((s, x) => s + x, 0) / r.length;
    vol = Math.sqrt(r.reduce((s, x) => s + (x - mu) ** 2, 0) / Math.max(1, r.length - 1)) * 100;
    move = pct(last, F.v);
  }
  const ret1m = sh(p.ret1m, move), rs = sh(p.rs, NaN);
  const checks = [
    { t: "Price vs 21-day average", s: vs21 > 0.5 ? 1 : vs21 < -0.5 ? -1 : 0, d: `${pctS(vs21)} vs ${inr(p.avg21)}` },
    { t: "9-day EMA vs 21-day average", s: ma > 0.5 ? 1 : ma < -0.5 ? -1 : 0, d: `${pctS(ma)} (momentum)` },
    { t: "Position in 21-day range", s: range >= 66 ? 1 : range <= 33 ? -1 : 0, d: `${range.toFixed(0)}% of the band` },
    { t: "Distance from 52-week high", s: fromHigh >= -7 ? 1 : fromHigh <= -20 ? -1 : 0, d: `${pctS(fromHigh)} from ${inr(p.high52)}` },
    { t: "Target upside (capped)", s: upside >= 10 ? 1 : upside < 0 ? -1 : 0, d: Number.isFinite(upside) ? pctS(upside) : "No target available" },
  ];
  const score = checks.reduce((s, c) => s + c.s, 0);
  const verdict = score >= 4 ? { label: "STRONG BUY", cls: "bg-emerald-600" } : score >= 2 ? { label: "BUY", cls: "bg-emerald-500" } : score >= -1 ? { label: "HOLD", cls: "bg-amber-500" } : score >= -3 ? { label: "REDUCE", cls: "bg-orange-500" } : { label: "SELL", cls: "bg-rose-600" };
  return { has, last, L, F, vs21, ma, fromHigh, daysSince, range, upside, upsideRaw, vol, move, ret1m, rs, checks, score, verdict, n: pts.length };
};

const stance = (comp, ts, tv) => {
  const D = (label, cls, text) => ({ label, cls, text });
  if (!Number.isFinite(comp)) return D(tv.label, tv.cls, "Based on price action only. No composite score is available for this scrip.");
  const t = tierOf(comp).t;
  if (t === 1) return ts >= -1 ? D("BUY", "bg-emerald-600", "Fundamentals, institutional flows and momentum are aligned.") : D("BUY ON DIPS", "bg-emerald-500", "High-conviction fundamentals; stage entries near support.");
  if (t === 2) return ts >= 2 ? D("BUY", "bg-emerald-500", "Constructive profile confirmed by price action.") : D("HOLD", "bg-amber-500", "Constructive profile; wait for technical confirmation.");
  if (t === 3) return D("HOLD", "bg-amber-500", "Mixed fundamentals; keep risk limits tight.");
  return ts >= 2 ? D("TACTICAL ONLY", "bg-amber-600", "Weak fundamentals with strong short-term tape.") : D("AVOID / REVIEW", "bg-rose-600", "Broad weakness across quality, growth, governance or trend. Exclude from long setups and review existing holdings for exit.");
};

function ScoreModal({ row, priceMap, onClose }) {
  const [off, setOff] = useState({});
  const [hov, setHov] = useState(null);
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  if (!row) return null;

  const pd = priceMap[row.ticker] || {};
  const sm = row.scanMetrics || {};
  const t = row.techObj;
  const pick = (a, b) => (Number.isFinite(a) ? a : b);

  const p = {
    ...pd,
    high21: pick(pd.high21, parseNum(getVal(t, "21d High"))),
    low21: pick(pd.low21, parseNum(getVal(t, "21 d Low", "21d Low"))),
    avg21: pick(pd.avg21, parseNum(getVal(t, "SMA21"))),
    avg9: pick(pd.avg9, parseNum(getVal(t, "SM9"))),
    high52: pick(pd.high52, row.high52),
    high52Date: pd.high52Date || row.high52Date,
    pts: (pd.pts && pd.pts.length >= 2) ? pd.pts : row.pts,
    sub: sm.sub || pd.sub || row.sector || "",
    closeVs21: pick(sm.closeVs21, pd.closeVs21),
    emaVs21: pick(sm.emaVs21, pd.emaVs21),
    dist52: pick(sm.dist52, pd.dist52),
    rangePos: pick(sm.rangePos, pd.rangePos),
    ret1m: pick(sm.ret1m, pd.ret1m),
    rs: pick(sm.rs, pd.rs),
    buyRatio: pick(sm.buyRatio, pd.buyRatio),
    fcfEv: pick(sm.fcfEv, pd.fcfEv),
    upCap: pick(sm.upCap, pd.upCap),
    pledge: pick(sm.pledge, pd.pledge),
    sq: pick(sm.sq, pd.sq),
    sv: pick(sm.sv, pd.sv),
    sg: pick(sm.sg, pd.sg),
    si: pick(sm.si, pd.si),
    sm: pick(sm.sm, pd.sm),
    comp: pick(sm.comp, pd.comp),
    rank: pick(sm.rank, pd.rank),
  };

  const target = parseNum(getVal(row.fundObj, "Target price"));
  const a = analyse(p, target);
  const comp = p.comp, hasComp = Number.isFinite(comp), tier = hasComp ? tierOf(comp) : null;
  const st = stance(comp, a.score, a.verdict);
  const grad = `linear-gradient(90deg, ${[0, 45, 60, 75, 100].map((s) => `${scoreBg(s)} ${s}%`).join(", ")})`;
  const links = getResearchLinks(row.fundObj);

  const rankedPillars = PILLARS.map((pl) => ({ name: pl.name, v: p[pl.k] })).filter((x) => Number.isFinite(x.v)).sort((x, y) => y.v - x.v);
  const bestP = rankedPillars[0];
  const worstP = rankedPillars[rankedPillars.length - 1];

  const Stat = ({ label, value, sub, why, tone }) => (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</div>
      <div className={`text-base font-extrabold font-mono tabular-nums mt-0.5 ${tone === "pos" ? "text-emerald-700" : tone === "neg" ? "text-rose-700" : "text-slate-900"}`}>{value}</div>
      <div className="text-[11px] text-slate-500 mt-0.5">{sub}</div>
      <div className="text-[10px] leading-snug text-slate-400 mt-1.5">{why}</div>
    </div>
  );

  const renderChart = () => {
    const pts = p.pts || [];
    if (pts.length < 2) return null;
    const lines = [
      { k: "h21", label: "21d High", v: p.high21, c: "#ef4444" },
      { k: "l21", label: "21d Low", v: p.low21, c: "#f59e0b" },
      { k: "a21", label: "21d Avg", v: p.avg21, c: "#8b5cf6", dash: "6 4" },
      { k: "a9", label: "9d Avg", v: p.avg9, c: "#0d9488", dash: "2 3" },
      { k: "h52", label: "52w High", v: p.high52, c: "#16a34a" },
      { k: "tgt", label: "Target", v: target, c: "#f97316" },
    ].filter((l) => Number.isFinite(l.v));
    const W = 920, H = 360, ml = 62, mr = 18, mt = 14, mb = 30, iw = W - ml - mr, ih = H - mt - mb;
    const vis = lines.filter((l) => !off[l.k]);
    const all = [...pts.map((x) => x.v), ...vis.map((l) => l.v)];
    let lo = Math.min(...all), hi = Math.max(...all);
    const pad = (hi - lo) * 0.06 || 1; lo -= pad; hi += pad;
    const n = pts.length;
    const X = (i) => ml + (n > 1 ? i / (n - 1) : 0.5) * iw;
    const Y = (v) => mt + (1 - (v - lo) / (hi - lo)) * ih;
    const ticks = [0, 1, 2, 3, 4].map((k) => lo + ((hi - lo) * k) / 4);
    const path = pts.map((x, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(x.v).toFixed(1)}`).join(" ");
    const nx = Math.min(6, n);
    const xi = [...Array(nx).keys()].map((k) => Math.round((k * (n - 1)) / Math.max(1, nx - 1)));
    const hp = hov !== null && hov < n ? hov : n - 1;
    const hPrev = hp > 0 ? pts[hp - 1].v : null;
    const onMove = (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * W;
      setHov(Math.max(0, Math.min(n - 1, Math.round(((x - ml) / iw) * Math.max(1, n - 1)))));
    };
    return (
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 px-2 py-1 rounded-full border border-slate-200 bg-white">
            <span className="w-3 h-0.5 rounded bg-blue-500 inline-block"></span>Close
          </span>
          {lines.map((l) => (
            <button key={l.k} onClick={() => setOff((o) => ({ ...o, [l.k]: !o[l.k] }))}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-1 rounded-full border transition ${off[l.k] ? "border-slate-200 text-slate-400 bg-slate-50" : "border-slate-300 text-slate-700 bg-white hover:bg-slate-50"}`}>
              <span className="w-3 h-0.5 rounded inline-block" style={{ background: off[l.k] ? "#cbd5e1" : l.c }}></span>{l.label}
            </button>
          ))}
          <span className="text-[11px] text-slate-400 ml-auto">Tap a line to hide it and zoom the axis</span>
        </div>
        <div className="border border-slate-200 rounded-xl p-2 bg-white">
          <div className="flex items-baseline justify-between px-2 pb-1 font-mono text-xs">
            <span className="text-slate-500">{fmtDF(pts[hp].d)}</span>
            <span className="font-bold text-slate-900">
              {inr(pts[hp].v)}
              {hPrev !== null && <span className={`ml-2 ${pts[hp].v >= hPrev ? "text-emerald-600" : "text-rose-600"}`}>{pctS((pts[hp].v / hPrev - 1) * 100, 2)}</span>}
            </span>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none" onMouseMove={onMove} onMouseLeave={() => setHov(null)}>
            {ticks.map((tk, i) => (
              <g key={i}>
                <line x1={ml} x2={W - mr} y1={Y(tk)} y2={Y(tk)} stroke="#e2e8f0" />
                <text x={ml - 8} y={Y(tk) + 4} textAnchor="end" fontSize="11" fill="#64748b" fontFamily="JetBrains Mono, monospace">{fmtNum(tk, 0)}</text>
              </g>
            ))}
            {xi.map((i) => <text key={i} x={X(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#64748b">{fmtD(pts[i].d)}</text>)}
            {vis.map((l) => (
              <g key={l.k}>
                <line x1={ml} x2={W - mr} y1={Y(l.v)} y2={Y(l.v)} stroke={l.c} strokeWidth="2" strokeDasharray={l.dash || ""} />
                <text x={W - mr - 4} y={Y(l.v) - 5} textAnchor="end" fontSize="10.5" fontWeight="600" fill={l.c}>{l.label} {fmtNum(l.v, 0)}</text>
              </g>
            ))}
            <path d={path} fill="none" stroke="#3b82f6" strokeWidth="2.2" strokeLinejoin="round" />
            {pts.map((x, i) => <circle key={i} cx={X(i)} cy={Y(x.v)} r={i === hp ? 5 : 2.8} fill="#3b82f6" stroke={i === hp ? "#fff" : "none"} strokeWidth="2" />)}
            <line x1={X(hp)} x2={X(hp)} y1={mt} y2={H - mb} stroke="#94a3b8" strokeDasharray="3 3" />
          </svg>
        </div>
        <p className="text-[10px] text-slate-400 mt-1.5">Why it matters: the lines are the levels traders watch. The 21-day high and low are near-term resistance and support, the 52-week high is the long-term ceiling, and the target shows where analysts expect the price to go.</p>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[110] bg-slate-900/70 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-4 sm:my-8" onClick={(e) => e.stopPropagation()}>
        <div className="bg-slate-900 text-white px-5 sm:px-7 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">{row.ticker}</span>
              {p.sub && <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-white/10 text-slate-200">{p.sub}</span>}
              {a.has && <span className="text-[11px] text-slate-400 font-mono">{a.n} sessions · to {fmtDF(a.L.d)}</span>}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-2 tracking-tight">{row.name}</h2>
            {links.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {links.map((l) => <a key={l.short} href={l.url} target="_blank" rel="noopener noreferrer" title={l.label} className="px-2 py-0.5 rounded text-[11px] font-semibold bg-white/10 hover:bg-emerald-500/30 text-slate-100 border border-white/15">{l.short}</a>)}
              </div>
            )}
          </div>
          <div className="flex items-center gap-4">
            <div className="text-left sm:text-right">
              <div className="text-xs text-slate-400">Overall stance</div>
              <div className={`inline-block mt-1 px-3 py-1 rounded-lg text-sm font-extrabold tracking-wide ${st.cls}`}>{st.label}</div>
              <div className="text-[11px] text-slate-400 font-mono mt-1">Technical read: {a.verdict.label} ({a.score > 0 ? "+" : ""}{a.score})</div>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white">✕</button>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-7 max-h-[78vh] overflow-y-auto">
          {/* Composite / 100 */}
          <div className="border border-slate-200 rounded-xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-4">
              <div className="w-24 h-24 rounded-2xl flex flex-col items-center justify-center text-white shadow-sm" style={{ background: scoreBg(comp) }}>
                <div className="text-3xl font-extrabold font-mono leading-none">{hasComp ? comp.toFixed(1) : "—"}</div>
                <div className="text-[9px] uppercase tracking-wider opacity-80 mt-1.5">Composite / 100</div>
              </div>
              <div className="flex-1 min-w-[240px]">
                <div className="text-sm font-extrabold text-slate-900">{tier ? tier.n : "Composite score unavailable"}</div>
                <div className="text-xs font-mono text-slate-500 mt-0.5">Rank #{Number.isFinite(p.rank) ? p.rank : "—"} of {p.total || "—"} on your watchlist</div>
                <p className="text-sm text-slate-700 mt-2 leading-relaxed">{st.text}</p>
              </div>
            </div>
            <div className="mt-5">
              <div className="relative h-3 rounded-full" style={{ background: grad }}>
                {hasComp && <div className="absolute -top-1 w-5 h-5 rounded-full bg-white border-4 shadow" style={{ left: `calc(${Math.max(0, Math.min(100, comp))}% - 10px)`, borderColor: scoreBg(comp) }} />}
              </div>
              <div className="flex text-[10px] text-slate-400 mt-1.5">
                <span style={{ width: "45%" }}>Below 45 · Weak / Avoid</span>
                <span style={{ width: "15%" }}>45–59 · Mixed</span>
                <span style={{ width: "15%" }}>60–74 · Constructive</span>
                <span style={{ width: "25%" }} className="text-right">75+ · High conviction</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-3 leading-relaxed">
                <strong>Why it matters:</strong> one number that blends business quality, valuation, growth, smart-money flows and momentum, so a stock has to be decent on several fronts to score well. Composite = 25% Quality + 20% Valuation + 20% Growth + 20% Institutional &amp; Governance + 15% Momentum &amp; Consensus. Each pillar is a 0–100 percentile rank. The stance combines this score with the short-term technical read below.
              </p>
            </div>
          </div>

          {renderChart()}

          {a.has && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Price action readings</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Stat label="Vs 52W high" value={pctS(a.fromHigh)} sub={p.high52Date ? `Peak ${fmtDF(p.high52Date)}` : inr(p.high52)} tone={a.fromHigh >= -7 ? "pos" : a.fromHigh <= -20 ? "neg" : ""} why="Shows how much overhead supply remains. Stocks near their highs tend to keep their leadership." />
                <Stat label="Close vs 21d avg" value={pctS(a.vs21)} sub={inr(p.avg21)} tone={a.vs21 >= 0 ? "pos" : "neg"} why="Above the 21-day average means buyers are in control in the short term." />
                <Stat label="9d EMA vs 21d" value={pctS(a.ma)} sub={`9d avg ${inr(p.avg9)}`} tone={a.ma >= 0 ? "pos" : "neg"} why="When the faster average is above the slower one, momentum is building." />
                <Stat label="21d range position" value={`${a.range.toFixed(0)}%`} sub={`${fmtNum(p.low21, 0)} – ${fmtNum(p.high21, 0)}`} tone={a.range >= 66 ? "pos" : a.range <= 33 ? "neg" : ""} why="Near the top is strength with less room; near the bottom is weakness but closer to support." />
                <Stat label="1M return" value={pctS(a.ret1m)} sub={a.F ? `Since ${fmtD(a.F.d)}` : ""} tone={a.ret1m >= 0 ? "pos" : "neg"} why="Raw one-month performance, the base for relative strength." />
                <Stat label="RS vs NIFTY (1M)" value={Number.isFinite(a.rs) ? `${a.rs >= 0 ? "+" : ""}${a.rs.toFixed(1)} pp` : "—"} sub="Stock minus NIFTY" tone={a.rs >= 0 ? "pos" : "neg"} why="Positive means the stock is leading the market, which is where institutional money tends to rotate." />
                <Stat label="Target upside" value={pctS(a.upside)} sub={Number.isFinite(target) ? `Target ${inr(target)}` : "Capped −30% to +60%"} tone={a.upside >= 0 ? "pos" : "neg"} why="Headroom to the Street's price target. Extreme values are capped because they are often stale." />
                <Stat label="Daily volatility" value={Number.isFinite(a.vol) ? `±${a.vol.toFixed(1)}%` : "—"} sub={`${pctS(a.move)} over ${a.n} days`} why="The typical daily swing. Higher volatility means smaller position sizes and wider stops." />
              </div>
            </div>
          )}

          {/* Five-pillar breakdown (always rendered) */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Five-pillar breakdown</h3>
            <p className="text-xs text-slate-500 mt-1 mb-3">Each bar is the stock's percentile rank (0–100) versus its peers. Points show how much the pillar adds to the composite, out of its maximum.</p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {PILLARS.map((pl, idx) => {
                const s = p[pl.k], pts = Number.isFinite(s) ? (s * pl.w) / 100 : NaN;
                return (
                  <div key={pl.k} className={`border border-slate-200 rounded-xl p-4 ${idx === 4 ? "lg:col-span-2" : ""}`}>
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="text-sm font-extrabold text-slate-900">{pl.name} <span className="text-[11px] font-semibold text-slate-400">· {pl.w}% weight</span></div>
                      <div className="font-mono text-sm font-bold" style={{ color: scoreBg(s) }}>{Number.isFinite(s) ? s.toFixed(1) : "—"}</div>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 mt-2 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${Number.isFinite(s) ? Math.max(2, Math.min(100, s)) : 0}%`, background: scoreBg(s) }} />
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                      <span>Ranked vs {pl.peer}</span>
                      <span>{Number.isFinite(pts) ? pts.toFixed(2) : "—"} / {pl.w} pts</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2 leading-snug">{pl.why}</p>
                    <div className="mt-3 divide-y divide-slate-100">
                      {pl.subs.map((sm) => (
                        <div key={sm.n} className="py-2">
                          <div className="flex items-baseline justify-between gap-3 text-xs">
                            <span className="font-semibold text-slate-700">{sm.n} <span className="text-[10px] font-normal text-slate-400">({sm.w}% of total)</span></span>
                            <span className="font-mono font-bold text-slate-900 whitespace-nowrap">{sm.v(row.fundObj, p)}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{sm.why}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* What the data is saying */}
          {a.has && (
            <div className="border border-slate-200 rounded-xl p-4 sm:p-5 bg-slate-50 space-y-2.5 text-sm text-slate-700 leading-relaxed">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">What the data is saying</h3>
              {hasComp && bestP && worstP && (
                <p><strong>{row.name}</strong> scores <strong>{comp.toFixed(1)}</strong> on the five-pillar model ({tier.n.split("·")[1]?.trim()}), ranking #{Number.isFinite(p.rank) ? p.rank : "—"} of {p.total || "—"} on your watchlist. Its strongest pillar is <strong>{bestP.name}</strong> ({bestP.v.toFixed(0)}) and its weakest is <strong>{worstP.name}</strong> ({worstP.v.toFixed(0)}).</p>
              )}
              <p>Last close <strong>{inr(a.last)}</strong> on {fmtDF(a.L.d)}. {Number.isFinite(a.fromHigh) && Number.isFinite(p.high52) ? `That is ${Math.abs(a.fromHigh).toFixed(1)}% below its 52-week high of ${inr(p.high52)}${p.high52Date ? ` (set on ${fmtDF(p.high52Date)}${a.daysSince !== null ? `, ${a.daysSince} days ago` : ""})` : ""}. It needs a ${(((p.high52 / a.last) - 1) * 100).toFixed(1)}% rise to revisit that peak.` : ""}</p>
              <p>Price is {Math.abs(a.vs21).toFixed(1)}% {a.vs21 >= 0 ? "above" : "below"} the 21-day average ({inr(p.avg21)}). The 9-day EMA sits {Math.abs(a.ma).toFixed(1)}% {a.ma >= 0 ? "above" : "below"} the 21-day average. Over the month it moved {pctS(a.ret1m)}{Number.isFinite(a.rs) ? `, which is ${Math.abs(a.rs).toFixed(1)} points ${a.rs >= 0 ? "ahead of" : "behind"} the NIFTY` : ""}.</p>
              {Number.isFinite(p.low21) && Number.isFinite(p.high21) && (
                <p>Over the last 21 sessions the stock has traded between <strong>{inr(p.low21)}</strong> (support) and <strong>{inr(p.high21)}</strong> (resistance). At {a.range.toFixed(0)}% of that band it is {a.range >= 66 ? "near resistance" : a.range <= 33 ? "close to support" : "mid-range"}.</p>
              )}
              {Number.isFinite(target) && (
                <p>The consensus target of <strong>{inr(target)}</strong> implies {pctS(a.upsideRaw)} upside from the last close{Number.isFinite(p.buyRatio) ? `, with a ${(p.buyRatio * 100).toFixed(0)}% adjusted Buy ratio among analysts.` : "."}</p>
              )}
              {Number.isFinite(a.vol) && <p>Daily volatility has been about ±{a.vol.toFixed(1)}%. Across the {a.n} sessions shown, the price moved {pctS(a.move)}.</p>}
            </div>
          )}

          {/* Technical scorecard */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Technical scorecard</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {a.checks.map((c) => (
                <div key={c.t} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <div>
                    <div className="text-xs font-semibold text-slate-800">{c.t}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{c.d}</div>
                  </div>
                  <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded-full border ${c.s > 0 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : c.s < 0 ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-slate-50 text-slate-500 border-slate-200"}`}>{c.s > 0 ? "+1" : c.s < 0 ? "−1" : "0"}</span>
                </div>
              ))}
              <div className="flex items-center justify-between px-4 py-3 bg-slate-50">
                <span className="text-xs font-bold text-slate-900">Technical read</span>
                <span className={`px-3 py-1 rounded-lg text-xs font-extrabold text-white ${a.verdict.cls}`}>{a.verdict.label}</span>
              </div>
            </div>
            <div className="px-4 py-3 text-[11px] text-slate-500 bg-white border-t border-slate-100 space-y-1">
              <p><strong>Why it matters:</strong> the composite says what the business is worth owning; this scorecard says whether the market is agreeing right now. Bands: ≥ +4 Strong Buy, +2 to +3 Buy, −1 to +1 Hold, −3 to −2 Reduce, ≤ −4 Sell.</p>
              <p className="font-mono text-slate-700"><strong>Levels to watch:</strong> support {inr(p.low21)}, pivot {inr(p.avg21)}, resistance {inr(p.high21)}.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== ACTIVE FLAGS & FUNDAMENTALS MODALS ====================
function StrategyScoreModal({ row, onClose }) {
  if (!row) return null;
  return (
    <div className="fixed inset-0 z-[120] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-mono text-indigo-300">{row.ticker} · {row.strategy}</div>
            <h2 className="text-xl font-extrabold">{row.name} — Active Flags (= 1)</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20">✕</button>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[75vh] overflow-y-auto">
          {row.activeSignals.map((sig) => (
            <div key={sig.key} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2 mb-1">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border font-mono ${sig.cls}`}>{sig.code}</span>
                <span className="text-xs font-bold text-slate-900">{sig.full}</span>
              </div>
              <p className="text-xs text-slate-600">{sig.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function FundamentalsModal({ row, onClose }) {
  const [filter, setFilter] = useState("");
  if (!row) return null;
  const entries = row.fundEntries.filter((i) => !filter.trim() || i.key.toLowerCase().includes(filter.toLowerCase()) || i.val.toLowerCase().includes(filter.toLowerCase()));
  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-mono text-emerald-300">{row.ticker} · Z:CP</div>
            <h2 className="text-xl font-extrabold">{row.name} — Fundamentals</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20">✕</button>
        </div>
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <input type="text" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter fields..." className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg w-full max-w-sm" />
          <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
            {entries.map((item) => (
              <div key={item.key} className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-4 py-2 text-xs">
                <div className="font-semibold text-slate-600">{item.key}</div>
                <div className="sm:col-span-2 font-mono text-slate-900 break-all">{item.val}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== MAIN TABLE ====================
function ScanResultsApp() {
  const [rows, setRows] = useState([]);
  const [priceMap, setPriceMap] = useState({});
  const [syncStatus, setSyncStatus] = useState("INIT");
  const [syncMessage, setSyncMessage] = useState("Loading scan_Outputs…");
  const [strategyFilter, setStrategyFilter] = useState("ALL");
  const [sortConfig, setSortConfig] = useState({ key: "totalScore", dir: "desc" });

  const [flagsRow, setFlagsRow] = useState(null);
  const [scoreRow, setScoreRow] = useState(null);
  const [fundRow, setFundRow] = useState(null);

  const loadAll = async () => {
    setSyncStatus("INIT");
    try {
      const [scanRes, priceRes] = await Promise.all([
        fetch(`https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEET_ID}/values/${encodeURIComponent(`'${SCAN_TAB_NAME}'!A:EG`)}?key=${GOOGLE_SHEETS_API_KEY}&valueRenderOption=FORMATTED_VALUE`, { cache: "no-store" }),
        fetch(`https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEET_ID}/values/${encodeURIComponent(`'${PRICE_TAB_NAME}'!A:AZ`)}?key=${GOOGLE_SHEETS_API_KEY}&valueRenderOption=UNFORMATTED_VALUE`, { cache: "no-store" }).catch(() => null),
      ]);
      if (!scanRes.ok) throw new Error(`HTTP ${scanRes.status}`);
      const json = await scanRes.json();
      const values = json.values || [];
      const headers = (values[0] || []).map(cleanKey);
      const parsed = values.slice(1).filter((r) => r.some((c) => c !== "" && c != null)).map((r) => parseScanRow(r, headers)).filter((row) => row.ticker);
      setRows(parsed);
      if (priceRes && priceRes.ok) setPriceMap(parsePriceTab(((await priceRes.json()).values) || []));
      setSyncStatus("LIVE");
      setSyncMessage(`${parsed.length} active scan candidates from '${SCAN_TAB_NAME}'`);
    } catch (err) {
      setSyncStatus("OFFLINE");
      setSyncMessage(`Could not load '${SCAN_TAB_NAME}' (${err.message})`);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const strategies = useMemo(() => ["ALL", ...Array.from(new Set(rows.map((r) => r.strategy).filter(Boolean)))], [rows]);
  const filtered = useMemo(() => {
    const list = strategyFilter === "ALL" ? rows : rows.filter((r) => r.strategy === strategyFilter);
    return [...list].sort((a, b) => {
      const dir = sortConfig.dir === "asc" ? 1 : -1;
      if (sortConfig.key === "totalScore") return ((Number.isFinite(a.totalScore) ? a.totalScore : -Infinity) - (Number.isFinite(b.totalScore) ? b.totalScore : -Infinity)) * dir;
      return String(a[sortConfig.key] ?? "").localeCompare(String(b[sortConfig.key] ?? "")) * dir;
    });
  }, [rows, strategyFilter, sortConfig]);

  return (
    <div className="space-y-3">
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900">Active Scan Candidates</h2>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded border font-semibold bg-emerald-500/20 text-emerald-700 border-emerald-300">{syncStatus}</span>
          <span className="text-xs font-mono text-slate-500">{syncMessage}</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <select value={strategyFilter} onChange={(e) => setStrategyFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-300 font-semibold">
            {strategies.map((s) => <option key={s} value={s}>{s === "ALL" ? "All Strategies" : s}</option>)}
          </select>
          <button onClick={loadAll} className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-300 font-semibold">Refresh</button>
          <a href={`https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/edit?gid=${SCAN_TAB_GID}#gid=${SCAN_TAB_GID}`} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white font-semibold">Open Tab ↗</a>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="repo-table w-full text-sm">
            <thead>
              <tr>
                <th className="cursor-pointer" onClick={() => setSortConfig((p) => ({ key: "ticker", dir: p.dir === "asc" ? "desc" : "asc" }))}>Ticker</th>
                <th>Strategy</th>
                <th>Company</th>
                <th>Market Cap</th>
                <th>LTP (₹)</th>
                <th>Upside %</th>
                <th className="cursor-pointer" onClick={() => setSortConfig((p) => ({ key: "totalScore", dir: p.dir === "asc" ? "desc" : "asc" }))}>Score</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row, idx) => {
                const mcap = getVal(row.fundObj, "Market Cap");
                const upside = parseNum(getVal(row.fundObj, "Percentage Upside"));
                const comp = Number.isFinite(row.scanMetrics?.comp) ? row.scanMetrics.comp : priceMap[row.ticker]?.comp;
                return (
                  <React.Fragment key={`${row.ticker}-${idx}`}>
                    <tr className="data-row">
                      <td className="font-mono font-bold text-slate-900">{row.ticker}</td>
                      <td><span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold">{row.strategy}</span></td>
                      <td className="font-semibold text-slate-800">{row.name}</td>
                      <td className="font-mono">{fmtCr(mcap)} <span className="text-[10px] text-slate-500">({getCapCategory(mcap)})</span></td>
                      <td className="font-mono font-semibold">{inr(row.ltp)}</td>
                      <td className="font-mono">{Number.isFinite(upside) ? pctS(upside) : "—"}</td>
                      <td>
                        <button onClick={() => setScoreRow(row)} style={{ background: scoreBg(comp ?? row.totalScore) }} className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-white flex items-center gap-1.5">
                          <span>SCORE</span>
                          {Number.isFinite(comp) ? <span className="font-mono px-1 rounded bg-white/25">{comp.toFixed(1)}</span> : Number.isFinite(row.totalScore) ? <span className="font-mono px-1 rounded bg-white/25">{row.totalScore.toFixed(0)}</span> : null}
                        </button>
                      </td>
                      <td>
                        <div className="flex gap-1.5">
                          <button onClick={() => setFlagsRow(row)} className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-indigo-600 text-white">Flags ({row.activeSignals.length})</button>
                          <button onClick={() => setFundRow(row)} className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-900 text-white">Fundamentals</button>
                        </div>
                      </td>
                    </tr>
                    <tr className="tags-row">
                      <td colSpan="8">
                        <div className="flex flex-wrap gap-1.5">
                          {row.activeSignals.map((sig) => (
                            <span key={sig.key} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${sig.cls}`}>
                              <span className="font-mono opacity-75">{sig.code}</span>
                              <span>{sig.short}</span>
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {scoreRow && <ScoreModal row={scoreRow} priceMap={priceMap} onClose={() => setScoreRow(null)} />}
      {flagsRow && <StrategyScoreModal row={flagsRow} onClose={() => setFlagsRow(null)} />}
      {fundRow && <FundamentalsModal row={fundRow} onClose={() => setFundRow(null)} />}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("scan-results-root")).render(<ScanResultsApp />);
