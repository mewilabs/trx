const { useState, useEffect, useMemo } = React;

// ==================== CONFIGURATION ====================
const GOOGLE_SHEETS_API_KEY = "AIzaSyA-0LVrsLP5FBNpqVZ-uVJOSnk8Jrgaj3k";
const GOOGLE_SHEET_ID = "1xvahEQrSbfsTWNBGb3RgvXcEUeMZfNrJMnswUSeMBh8";
const SCAN_TAB_NAME = "scan_Outputs";
const SCAN_TAB_GID = "495659047";

// Dynamic column index helper (A=0, B=1, ..., Z=25, AA=26, ..., CP=93, CQ=94)
const colToIdx = (col) => col.split("").reduce((acc, ch) => acc * 26 + (ch.charCodeAt(0) - 64), 0) - 1;
const IDX_A = colToIdx("A");
const IDX_P = colToIdx("P");
const IDX_Y = colToIdx("Y");
const IDX_Z = colToIdx("Z");
const IDX_CP = colToIdx("CP");
const IDX_CQ = colToIdx("CQ");

const PY_KEYS = [
  "LTP",
  "21d High",
  "21 d Low",
  "Previous Day High",
  "Previous Day Low",
  "SM5",
  "SM9",
  "SMA21",
  "Away from 52Wk High",
  "%age to 52Wk high",
];

// ==================== STRATEGY NARRATIVES ====================
const SIGNAL_NARRATIVES = [
  { key: "established_trend", code: "s1", short: "Trend Stack", match: ["established trend alignment", "established trend"], cls: "bg-indigo-50 text-indigo-700 border-indigo-200", full: "Established Trend Alignment (s1-ema-stack)", summary: "Close > EMA(9) > EMA(21) > EMA(50) with RSI(14) in 55–75 and Volume > 5L (above 20D avg)." },
  { key: "fresh_cross", code: "s2", short: "Fresh X-Over", match: ["fresh momentum crossover"], cls: "bg-sky-50 text-sky-700 border-sky-200", full: "Fresh Momentum Crossover (s2-ema-cross-sustain)", summary: "Fresh 9/21 EMA bullish crossover backed by 1.5× volume surge and RSI(14) > 50." },
  { key: "persistence", code: "s2b", short: "3D Sustain", match: ["post-crossover persistence"], cls: "bg-indigo-50 text-indigo-700 border-indigo-200", full: "Post-Crossover Persistence (s2b-cross-3d-sustain)", summary: "Price holding above the fast 9 EMA ~3 sessions after a 9/21 crossover." },
  { key: "breakout_20d", code: "s3", short: "20D Breakout", match: ["20-day high range expansion", "20-day high"], cls: "bg-emerald-50 text-emerald-700 border-emerald-200", full: "20-Day High Range Expansion (s3-breakout-volume)", summary: "Close strictly above the prior 20-day high on 2× volume with a bullish candle." },
  { key: "dip_buy", code: "s4", short: "Dip-Buy", match: ["uptrend dip-buy", "mean reversion"], cls: "bg-teal-50 text-teal-700 border-teal-200", full: "Uptrend Dip-Buy / Mean Reversion (s4-retest-pullback)", summary: "Healthy uptrend pulling back near 9/21 EMA with a green reversal close." },
  { key: "regime_recovery", code: "s5", short: "200EMA Reclaim", match: ["structural regime recovery", "200ema"], cls: "bg-amber-50 text-amber-700 border-amber-200", full: "Structural Regime Recovery (s5-200ema-reclaim)", summary: "Close reclaiming the 200-day EMA on 1.5× volume with RSI > 55." },
  { key: "inside_bar", code: "s6", short: "Inside Bar", match: ["inside bar volatility contraction", "inside bar"], cls: "bg-violet-50 text-violet-700 border-violet-200", full: "Inside Bar Volatility Contraction (s6-compression)", summary: "Tight inside bar coiling inside an existing uptrend." },
  { key: "reconf_1015", code: "m1", short: "1H @ 10:15", match: ["10:15"], cls: "bg-emerald-50 text-emerald-800 border-emerald-300", full: "Intraday Hourly Reconfirmation 10:15 AM (m1-60m-momentum)", summary: "First completed hourly candle cleared opening auction noise." },
  { key: "reconf_1115", code: "m1", short: "1H @ 11:15", match: ["11:15", "11:!5"], cls: "bg-emerald-100 text-emerald-900 border-emerald-400", full: "Intraday Hourly Reconfirmation 11:15 AM (m1-60m-momentum)", summary: "Second consecutive hourly confirmation validating mid-morning demand." },
  { key: "not_negative", code: "n-list", short: "Not in N-List", match: ["not in negative list", "negative list"], cls: "bg-emerald-50 text-emerald-700 border-emerald-300", full: "Passed Fundamental Knockout Gate (Excludes n-list)", summary: "Passed capital protection gate (MCap ≥ ₹500 Cr, positive PAT, OPM ≥ 5%)." },
];

// ==================== HELPERS ====================
const cleanKey = (k) => String(k ?? "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
const normKey = (k) => cleanKey(k).toLowerCase().replace(/[^a-z0-9]/g, "");

const parseNum = (v) => {
  if (v === "" || v == null) return NaN;
  if (typeof v === "number") return v;
  const cleaned = String(v).replace(/[₹,%]/g, "").replace(/,/g, "").trim();
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : NaN;
};

const fmtNum = (v, decimals = 2) => {
  const n = parseNum(v);
  if (Number.isNaN(n)) return "—";
  return n.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
};

const fmtCr = (v) => {
  const n = parseNum(v);
  if (Number.isNaN(n)) return "—";
  if (Math.abs(n) >= 100000) return `₹${(n / 100000).toFixed(2)}L Cr`;
  return `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })} Cr`;
};

const pctS = (n, d = 1) => (Number.isFinite(n) ? `${n >= 0 ? "+" : ""}${n.toFixed(d)}%` : "—");
const inr = (n) => (Number.isFinite(n) ? `₹${fmtNum(n)}` : "—");
const isFlagOn = (v) => v === 1 || v === true || ["1", "1.0", "true", "yes"].includes(String(v ?? "").trim().toLowerCase());

const getVal = (obj, ...candidates) => {
  if (!obj) return "";
  for (const c of candidates) {
    if (obj[c] !== undefined && obj[c] !== "") return obj[c];
  }
  const normMap = {};
  Object.keys(obj).forEach((k) => { normMap[normKey(k)] = obj[k]; });
  for (const c of candidates) {
    const v = normMap[normKey(c)];
    if (v !== undefined && v !== "") return v;
  }
  return "";
};

const MONTHS = { jan:0, feb:1, mar:2, apr:3, may:4, jun:5, jul:6, aug:7, sep:8, oct:9, nov:10, dec:11 };
const parseSheetDate = (v, refYear = new Date().getUTCFullYear()) => {
  if (v === "" || v == null) return null;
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
  if (iso) return new Date(Date.UTC(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3])));
  return null;
};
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

const getCapCategory = (mcapVal) => {
  const n = parseNum(mcapVal);
  if (Number.isNaN(n)) return "Unknown";
  if (n >= 50000) return "Large Cap";
  if (n >= 15000) return "Mid Cap";
  if (n >= 5000) return "Small Cap";
  return "Micro Cap";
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

// ==================== PARSE ROW FROM scan_Outputs ====================
const parseScanRow = (r, headers) => {
  const strategy = cleanKey(r[0] || "Momentum");
  const strategyUrl = String(r[1] || "").trim();
  const shortlist = cleanKey(r[2] || "");

  const scoreEntries = [];
  for (let i = IDX_A; i <= IDX_Y && i < headers.length; i++) {
    if (headers[i]) scoreEntries.push({ idx: i, key: headers[i], val: r[i] ?? "" });
  }
  const scoreObj = {};
  scoreEntries.forEach((e) => { scoreObj[e.key] = e.val; });

  const activeSignals = SIGNAL_NARRATIVES.filter((sig) => {
    const hit = scoreEntries.find((e) => sig.match.some((m) => e.key.toLowerCase().includes(m)));
    return hit && isFlagOn(hit.val);
  });

  // P:Y Technicals aligned to exact column order + header lookup
  const techObj = {};
  for (let i = IDX_P; i <= IDX_Y && i < headers.length; i++) {
    const posKey = PY_KEYS[i - IDX_P];
    if (posKey && r[i] !== "" && r[i] != null) techObj[posKey] = r[i];
    if (headers[i] && r[i] !== "" && r[i] != null) techObj[headers[i]] = r[i];
  }
  const dateTTIdx = headers.findIndex((h) => h.toLowerCase().includes("date_tt"));
  const dateTT = dateTTIdx >= 0 ? String(r[dateTTIdx] ?? "").trim() : "";

  // CQ+ daily price series
  let cqTicker = "";
  let high52 = NaN;
  let high52DateStr = "";
  const pts = [];
  for (let i = IDX_CQ; i < headers.length; i++) {
    const h = headers[i];
    const raw = r[i];
    if (!h) continue;
    const lh = h.toLowerCase();
    if (lh === "ticker" && !cqTicker) { cqTicker = cleanKey(raw); continue; }
    if (lh === "high52") { high52 = parseNum(raw); continue; }
    if (lh.includes("date_high52")) { high52DateStr = String(raw ?? ""); continue; }
    const d = parseSheetDate(h);
    const v = parseNum(raw);
    if (d && Number.isFinite(v) && v > 0) pts.push({ d, v });
  }
  pts.sort((a, b) => a.d - b.d);

  // Z:CP Fundamentals
  const fundObj = {};
  const fundEntries = [];
  for (let i = IDX_Z; i <= IDX_CP && i < headers.length; i++) {
    const k = headers[i];
    const val = r[i] ?? "";
    if (!k) continue;
    fundObj[k] = val;
    if (val !== "") fundEntries.push({ key: k, val: String(val) });
  }

  const ticker = String(getVal(fundObj, "Ticker") || cqTicker || shortlist).trim().toUpperCase();
  const totalScore = parseNum(getVal(scoreObj, "Total Score"));
  const priority = String(getVal(scoreObj, "Priority") || "").trim();
  const ltp = parseNum(getVal(techObj, "LTP", "Close Price"));

  return {
    strategy, strategyUrl, shortlist, ticker,
    name: getVal(fundObj, "Name", "Company Name") || ticker,
    sector: getVal(fundObj, "Sector", "Sub-Sector"),
    totalScore, priority, scoreObj, activeSignals,
    techObj, dateTT, high52, high52DateStr, pts,
    fundObj, fundEntries, ltp,
  };
};

// ==================== MODAL 1: <Strategy> SCORE (A:Y) ====================
function StrategyScoreModal({ row, onClose }) {
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  if (!row) return null;

  return (
    <div className="fixed inset-0 z-[120] bg-slate-900/70 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-4 sm:my-8" onClick={(e) => e.stopPropagation()}>
        <div className="bg-slate-900 text-white px-6 py-5 flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded bg-indigo-500/30 text-indigo-200">{row.ticker}</span>
              <span className="text-xs px-2.5 py-0.5 rounded bg-white/10 text-slate-200">{row.strategy} Strategy</span>
              {row.priority && <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">{row.priority}</span>}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-2">{row.name} — {row.strategy} Score</h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-2xl flex flex-col items-center justify-center text-white shadow" style={{ background: scoreBg(row.totalScore) }}>
              <span className="text-xl font-extrabold font-mono leading-none">{Number.isFinite(row.totalScore) ? row.totalScore.toFixed(0) : "—"}</span>
              <span className="text-[9px] uppercase opacity-80 mt-0.5">Score</span>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white">✕</button>
          </div>
        </div>
        <div className="p-6 space-y-4 max-h-[76vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {row.activeSignals.map((sig) => (
              <div key={sig.key} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border font-mono ${sig.cls}`}>{sig.code}</span>
                  <span className="text-xs font-bold text-slate-900">{sig.full}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{sig.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== MODAL 2: TECHNICALS (NSE_scrips SCORE-style) ====================
function TechnicalsModal({ row, onClose }) {
  const [off, setOff] = useState({});
  const [hov, setHov] = useState(null);
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  if (!row) return null;

  const t = row.techObj;
  const ltp = parseNum(getVal(t, "LTP"));
  const h21 = parseNum(getVal(t, "21d High"));
  const l21 = parseNum(getVal(t, "21 d Low", "21d Low"));
  const pdh = parseNum(getVal(t, "Previous Day High"));
  const pdl = parseNum(getVal(t, "Previous Day Low"));
  const sm5 = parseNum(getVal(t, "SM5"));
  const sm9 = parseNum(getVal(t, "SM9"));
  const sma21 = parseNum(getVal(t, "SMA21"));
  const away52 = parseNum(getVal(t, "Away from 52Wk High"));
  const pct52Raw = String(getVal(t, "%age to 52Wk high") || "").trim();
  const pct52 = parseNum(pct52Raw);
  const target = parseNum(getVal(row.fundObj, "Target price"));

  const rangePos = Number.isFinite(ltp) && Number.isFinite(h21) && Number.isFinite(l21) && h21 > l21
    ? Math.max(0, Math.min(100, ((ltp - l21) / (h21 - l21)) * 100)) : 50;

  const checks = [
    { t: "LTP vs SMA21", s: Number.isFinite(ltp) && Number.isFinite(sma21) ? (ltp >= sma21 ? 1 : -1) : 0, d: `${inr(ltp)} vs ${inr(sma21)}` },
    { t: "SM5 vs SM9", s: Number.isFinite(sm5) && Number.isFinite(sm9) ? (sm5 >= sm9 ? 1 : -1) : 0, d: `${inr(sm5)} vs ${inr(sm9)}` },
    { t: "Position in 21d range", s: rangePos >= 66 ? 1 : rangePos <= 33 ? -1 : 0, d: `${rangePos.toFixed(0)}% of band` },
    { t: "Distance from 52W High", s: Number.isFinite(pct52) ? (pct52 <= 7 ? 1 : pct52 >= 20 ? -1 : 0) : 0, d: pct52Raw || "—" },
  ];
  const techScore = checks.reduce((s, c) => s + c.s, 0);
  const verdict = techScore >= 3 ? { label: "STRONG BUY", cls: "bg-emerald-600" }
    : techScore >= 1 ? { label: "BUY", cls: "bg-emerald-500" }
    : techScore === 0 ? { label: "HOLD", cls: "bg-amber-500" }
    : { label: "WEAK / WAIT", cls: "bg-rose-600" };

  const grad = `linear-gradient(90deg, ${[0, 45, 60, 75, 100].map((s) => `${scoreBg(s)} ${s}%`).join(", ")})`;
  const links = getResearchLinks(row.fundObj);

  const Stat = ({ label, value, sub, why, tone }) => (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</div>
      <div className={`text-base font-extrabold font-mono tabular-nums mt-0.5 ${tone === "pos" ? "text-emerald-700" : tone === "neg" ? "text-rose-700" : "text-slate-900"}`}>{value}</div>
      {sub && <div className="text-[11px] text-slate-500 mt-0.5">{sub}</div>}
      {why && <div className="text-[10px] leading-snug text-slate-400 mt-1.5">{why}</div>}
    </div>
  );

  const renderChart = () => {
    const pts = row.pts || [];
    if (pts.length < 2) return null;
    const lines = [
      { k: "h21", label: "21d High", v: h21, c: "#ef4444" },
      { k: "l21", label: "21d Low", v: l21, c: "#f59e0b" },
      { k: "sma21", label: "SMA21", v: sma21, c: "#8b5cf6", dash: "6 4" },
      { k: "h52", label: "52W High", v: row.high52, c: "#22c55e", dash: "5 4" },
      { k: "tgt", label: "Target", v: target, c: "#f97316" },
    ].filter((l) => Number.isFinite(l.v));

    const W = 920, H = 340, ml = 62, mr = 18, mt = 14, mb = 30, iw = W - ml - mr, ih = H - mt - mb;
    const vis = lines.filter((l) => !off[l.k]);
    const all = [...pts.map((x) => x.v), ...vis.map((l) => l.v)];
    let lo = Math.min(...all), hi = Math.max(...all);
    const pad = (hi - lo) * 0.06 || 1; lo -= pad; hi += pad;
    const X = (i) => ml + (i / Math.max(1, pts.length - 1)) * iw;
    const Y = (v) => mt + (1 - (v - lo) / (hi - lo)) * ih;
    const ticks = [0, 1, 2, 3, 4].map((k) => lo + ((hi - lo) * k) / 4);
    const path = pts.map((x, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(x.v).toFixed(1)}`).join(" ");
    const nx = Math.min(7, pts.length);
    const xi = [...Array(nx).keys()].map((k) => Math.round((k * (pts.length - 1)) / Math.max(1, nx - 1)));
    const hp = hov !== null && hov < pts.length ? hov : pts.length - 1;
    const hPrev = hp > 0 ? pts[hp - 1].v : null;

    const onMove = (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * W;
      setHov(Math.max(0, Math.min(pts.length - 1, Math.round(((x - ml) / iw) * Math.max(1, pts.length - 1)))));
    };

    return (
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 px-2 py-1 rounded-full border border-slate-200 bg-white">
            <span className="w-3 h-0.5 rounded bg-cyan-400 inline-block"></span>Close
          </span>
          {lines.map((l) => (
            <button key={l.k} onClick={() => setOff((o) => ({ ...o, [l.k]: !o[l.k] }))}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-1 rounded-full border transition ${off[l.k] ? "border-slate-200 text-slate-400 bg-slate-50" : "border-slate-300 text-slate-700 bg-white hover:bg-slate-50"}`}>
              <span className="w-3 h-0.5 rounded inline-block" style={{ background: off[l.k] ? "#cbd5e1" : l.c }}></span>{l.label}
            </button>
          ))}
        </div>
        <div className="border border-slate-800 rounded-xl p-2 bg-slate-950">
          <div className="flex items-baseline justify-between px-2 pb-1 font-mono text-xs text-slate-300">
            <span>{fmtDF(pts[hp].d)}</span>
            <span className="font-bold text-cyan-300">
              {inr(pts[hp].v)}
              {hPrev !== null && <span className={`ml-2 ${pts[hp].v >= hPrev ? "text-emerald-400" : "text-rose-400"}`}>{pctS((pts[hp].v / hPrev - 1) * 100, 2)}</span>}
            </span>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none" onMouseMove={onMove} onMouseLeave={() => setHov(null)}>
            {ticks.map((tk, i) => (
              <g key={i}>
                <line x1={ml} x2={W - mr} y1={Y(tk)} y2={Y(tk)} stroke="#1e293b" />
                <text x={ml - 8} y={Y(tk) + 4} textAnchor="end" fontSize="11" fill="#94a3b8" fontFamily="JetBrains Mono, monospace">{fmtNum(tk, 0)}</text>
              </g>
            ))}
            {xi.map((i) => <text key={i} x={X(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#94a3b8">{fmtD(pts[i].d)}</text>)}
            {vis.map((l) => (
              <g key={l.k}>
                <line x1={ml} x2={W - mr} y1={Y(l.v)} y2={Y(l.v)} stroke={l.c} strokeWidth="1.8" strokeDasharray={l.dash || ""} />
                <text x={W - mr - 4} y={Y(l.v) - 5} textAnchor="end" fontSize="10.5" fontWeight="600" fill={l.c}>{l.label} {fmtNum(l.v, 0)}</text>
              </g>
            ))}
            <path d={path} fill="none" stroke="#00ffff" strokeWidth="3" strokeLinejoin="round" />
            {pts.map((x, i) => <circle key={i} cx={X(i)} cy={Y(x.v)} r={i === hp ? 5 : 2.5} fill="#00ffff" stroke={i === hp ? "#020617" : "none"} strokeWidth="2" />)}
            <line x1={X(hp)} x2={X(hp)} y1={mt} y2={H - mb} stroke="#64748b" strokeDasharray="3 3" />
          </svg>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[110] bg-slate-900/70 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-4 sm:my-8" onClick={(e) => e.stopPropagation()}>
        {/* Header matching NSE_scrips SCORE modal */}
        <div className="bg-slate-900 text-white px-5 sm:px-7 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">{row.ticker}</span>
              {row.dateTT && <span className="text-[11px] text-slate-400 font-mono">As of {row.dateTT}</span>}
              {row.sector && <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-white/10 text-slate-200">{row.sector}</span>}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-2 tracking-tight">{row.name} — Technicals</h2>
            {links.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {links.map((l) => (
                  <a key={l.short} href={l.url} target="_blank" rel="noopener noreferrer" title={l.label}
                    className="px-2 py-0.5 rounded text-[11px] font-semibold bg-white/10 hover:bg-emerald-500/30 text-slate-100 border border-white/15 transition">
                    {l.short}
                  </a>
                ))}
              </div>
            )}
          </div>
          <div className="flex items-center gap-4">
            <div className="text-left sm:text-right">
              <div className="text-xs text-slate-400">Technical read</div>
              <div className={`inline-block mt-1 px-3 py-1 rounded-lg text-sm font-extrabold tracking-wide ${verdict.cls}`}>{verdict.label}</div>
              <div className="text-[11px] text-slate-400 font-mono mt-1">Score: {techScore > 0 ? `+${techScore}` : techScore}</div>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition" aria-label="Close">✕</button>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-6 max-h-[78vh] overflow-y-auto">
          {/* Gradient 21d Band Bar */}
          {Number.isFinite(h21) && Number.isFinite(l21) && h21 > l21 && (
            <div className="border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between text-xs font-mono text-slate-600 mb-2">
                <span>21d Low: {inr(l21)}</span>
                <span className="font-bold text-slate-900">LTP {inr(ltp)} · {rangePos.toFixed(0)}% of 21d Band</span>
                <span>21d High: {inr(h21)}</span>
              </div>
              <div className="relative h-3 rounded-full" style={{ background: grad }}>
                <div className="absolute -top-1 w-5 h-5 rounded-full bg-white border-4 shadow" style={{ left: `calc(${rangePos}% - 10px)`, borderColor: scoreBg(rangePos) }} />
              </div>
            </div>
          )}

          {/* P:Y Cards in exact order */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Price Action Readings (P:Y)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Stat label="LTP" value={inr(ltp)} sub={Number.isFinite(sma21) ? (ltp >= sma21 ? "Above SMA21" : "Below SMA21") : ""} tone={ltp >= sma21 ? "pos" : "neg"} why="Latest traded price vs 21-day moving average." />
              <Stat label="21d High" value={inr(h21)} sub="Resistance zone" why="Upper boundary of the 21-session range." />
              <Stat label="21 d Low" value={inr(l21)} sub="Support zone" why="Lower boundary of the 21-session range." />
              <Stat label="Prev Day High" value={inr(pdh)} sub="Prior session high" why="Immediate intraday breakout reference." />
              <Stat label="Prev Day Low" value={inr(pdl)} sub="Prior session low" why="Immediate intraday invalidation reference." />
              <Stat label="SM5" value={inr(sm5)} sub={Number.isFinite(ltp) && Number.isFinite(sm5) ? (ltp >= sm5 ? "LTP ≥ SM5" : "LTP < SM5") : ""} tone={ltp >= sm5 ? "pos" : "neg"} why="Short-term 5-period moving reference." />
              <Stat label="SM9" value={inr(sm9)} sub={Number.isFinite(ltp) && Number.isFinite(sm9) ? (ltp >= sm9 ? "LTP ≥ SM9" : "LTP < SM9") : ""} tone={ltp >= sm9 ? "pos" : "neg"} why="Fast trend-following moving reference." />
              <Stat label="SMA21" value={inr(sma21)} sub={Number.isFinite(ltp) && Number.isFinite(sma21) ? (ltp >= sma21 ? "LTP ≥ SMA21" : "LTP < SMA21") : ""} tone={ltp >= sma21 ? "pos" : "neg"} why="Medium-term swing pivot." />
              <Stat label="Away from 52Wk High" value={inr(away52)} sub={pct52Raw ? `${pct52Raw} to 52W high` : ""} tone={Number.isFinite(pct52) && pct52 <= 10 ? "pos" : ""} why="Absolute rupee gap below the 52-week peak." />
              <Stat label="%age to 52Wk high" value={pct52Raw || pctS(pct52)} sub={Number.isFinite(row.high52) ? `52W High ${inr(row.high52)}` : ""} why="Percentage headroom required to reclaim the yearly high." />
            </div>
          </div>

          {/* Chart */}
          {renderChart()}

          {/* Scorecard */}
          <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
            {checks.map((c) => (
              <div key={c.t} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <div>
                  <div className="text-xs font-semibold text-slate-800">{c.t}</div>
                  <div className="text-[11px] text-slate-500 font-mono">{c.d}</div>
                </div>
                <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded-full border ${c.s > 0 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : c.s < 0 ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-slate-50 text-slate-500 border-slate-200"}`}>
                  {c.s > 0 ? "+1" : c.s < 0 ? "−1" : "0"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== MODAL 3: FUNDAMENTALS (Z:CP) ====================
function FundamentalsModal({ row, onClose }) {
  const [filter, setFilter] = useState("");
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  if (!row) return null;

  const f = row.fundObj;
  const links = getResearchLinks(f);
  const entries = row.fundEntries.filter(
    (item) => !filter.trim() || item.key.toLowerCase().includes(filter.toLowerCase()) || item.val.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/70 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-4 sm:my-8" onClick={(e) => e.stopPropagation()}>
        <div className="bg-slate-900 text-white px-6 py-5 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">{row.ticker}</span>
              {row.sector && <span className="text-xs px-2.5 py-0.5 rounded bg-white/10 text-slate-200">{row.sector}</span>}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-2">{row.name} — Fundamentals</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white">✕</button>
        </div>
        <div className="p-6 space-y-5 max-h-[78vh] overflow-y-auto">
          {links.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {links.map((l) => (
                <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 hover:bg-emerald-50 hover:text-emerald-800 transition">
                  {l.label} ↗
                </a>
              ))}
            </div>
          )}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-700">Fundamentals (Z:CP · {entries.length})</div>
              <input type="text" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter fields..." className="px-3 py-1 text-xs bg-white border border-slate-300 rounded-lg" />
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
              {entries.map((item) => (
                <div key={item.key} className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-4 py-2 text-xs">
                  <div className="font-semibold text-slate-600 break-words">{item.key}</div>
                  <div className="sm:col-span-2 font-mono text-slate-900 break-all">{item.val}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== MAIN TABLE ====================
function ScanResultsApp() {
  const [rows, setRows] = useState([]);
  const [syncStatus, setSyncStatus] = useState("INIT");
  const [syncMessage, setSyncMessage] = useState("Loading scan_Outputs…");
  const [lastChecked, setLastChecked] = useState("");
  const [strategyFilter, setStrategyFilter] = useState("ALL");
  const [sortConfig, setSortConfig] = useState({ key: "totalScore", dir: "desc" });

  const [scoreModalRow, setScoreModalRow] = useState(null);
  const [techModalRow, setTechModalRow] = useState(null);
  const [fundModalRow, setFundModalRow] = useState(null);

  const loadAll = async () => {
    setSyncStatus("INIT");
    setSyncMessage(`Syncing '${SCAN_TAB_NAME}'…`);
    try {
      const res = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEET_ID}/values/${encodeURIComponent(`'${SCAN_TAB_NAME}'!A:ZZ`)}?key=${GOOGLE_SHEETS_API_KEY}&valueRenderOption=FORMATTED_VALUE`,
        { cache: "no-store" }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const values = json.values || [];
      if (values.length < 2) throw new Error("Tab has no data rows.");
      const headers = values[0].map(cleanKey);
      const parsed = values.slice(1).filter((r) => r.some((c) => c !== "" && c != null)).map((r) => parseScanRow(r, headers)).filter((row) => row.ticker);
      setRows(parsed);
      setSyncStatus("LIVE");
      setSyncMessage(`${parsed.length} active scan candidate${parsed.length === 1 ? "" : "s"} from '${SCAN_TAB_NAME}'`);
    } catch (err) {
      setRows([]);
      setSyncStatus("OFFLINE");
      setSyncMessage(`Could not load '${SCAN_TAB_NAME}' (${err.message})`);
    }
    setLastChecked(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) + " IST");
  };

  useEffect(() => { loadAll(); }, []);

  const strategies = useMemo(() => ["ALL", ...Array.from(new Set(rows.map((r) => r.strategy).filter(Boolean)))], [rows]);
  const filteredAndSorted = useMemo(() => {
    const list = strategyFilter === "ALL" ? rows : rows.filter((r) => r.strategy === strategyFilter);
    return [...list].sort((a, b) => {
      const dir = sortConfig.dir === "asc" ? 1 : -1;
      if (sortConfig.key === "totalScore") return ((Number.isFinite(a.totalScore) ? a.totalScore : -Infinity) - (Number.isFinite(b.totalScore) ? b.totalScore : -Infinity)) * dir;
      if (sortConfig.key === "signals") return (a.activeSignals.length - b.activeSignals.length) * dir;
      return String(a[sortConfig.key] ?? "").localeCompare(String(b[sortConfig.key] ?? "")) * dir;
    });
  }, [rows, strategyFilter, sortConfig]);

  const handleSort = (key) => setSortConfig((p) => (p.key === key ? { key, dir: p.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" }));
  const sortArrow = (key) => (sortConfig.key === key ? (sortConfig.dir === "asc" ? " ↑" : " ↓") : "");

  return (
    <div className="space-y-3">
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900">Active Scan Candidates</h2>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded border font-semibold bg-emerald-500/20 text-emerald-700 border-emerald-300">{syncStatus}</span>
          <span className="text-xs font-mono text-slate-500">{syncMessage}{lastChecked ? ` · ${lastChecked}` : ""}</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <select value={strategyFilter} onChange={(e) => setStrategyFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 font-semibold">
            {strategies.map((s) => <option key={s} value={s}>{s === "ALL" ? "All Strategies" : s}</option>)}
          </select>
          <button onClick={loadAll} className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-semibold">Refresh</button>
          <a href={`https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/edit?gid=${SCAN_TAB_GID}#gid=${SCAN_TAB_GID}`} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold">Open Tab ↗</a>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="repo-table w-full text-sm">
            <thead>
              <tr>
                <th className="cursor-pointer" onClick={() => handleSort("ticker")}>Ticker{sortArrow("ticker")}</th>
                <th className="cursor-pointer" onClick={() => handleSort("strategy")}>Strategy{sortArrow("strategy")}</th>
                <th className="cursor-pointer" onClick={() => handleSort("name")}>Company{sortArrow("name")}</th>
                <th>Market Cap</th>
                <th>LTP (₹)</th>
                <th>Upside %</th>
                <th className="cursor-pointer" onClick={() => handleSort("totalScore")}>Score{sortArrow("totalScore")}</th>
                <th className="cursor-pointer" onClick={() => handleSort("signals")}>Actions{sortArrow("signals")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSorted.length > 0 ? filteredAndSorted.map((row, idx) => {
                const mcap = getVal(row.fundObj, "Market Cap");
                const upside = parseNum(getVal(row.fundObj, "Percentage Upside"));
                const links = getResearchLinks(row.fundObj);
                return (
                  <React.Fragment key={`${row.ticker}-${idx}`}>
                    <tr className="data-row">
                      <td className="font-mono font-bold text-slate-900">
                        <div>{row.ticker}</div>
                        <div className="text-[10px] font-semibold text-indigo-600">{row.priority || `${row.activeSignals.length} flags`}</div>
                      </td>
                      <td><a href={row.strategyUrl || "#"} target="_blank" rel="noopener noreferrer" className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold hover:underline">{row.strategy}</a></td>
                      <td className="max-w-[260px]">
                        <div className="font-semibold text-slate-800 truncate">{row.name}</div>
                        {links.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {links.map((l) => <a key={l.short} href={l.url} target="_blank" rel="noopener noreferrer" title={l.label} className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-slate-100 text-slate-600 border border-slate-200 hover:bg-emerald-50 hover:text-emerald-700">{l.short}</a>)}
                          </div>
                        )}
                      </td>
                      <td>
                        <div className="font-mono font-semibold text-slate-900 tabular-nums">{fmtCr(mcap)}</div>
                        <div className="text-[10px] font-semibold text-slate-500">{getCapCategory(mcap)}</div>
                      </td>
                      <td className="font-mono font-semibold tabular-nums">{inr(row.ltp)}</td>
                      <td>{Number.isFinite(upside) ? <span className={`font-mono font-semibold px-2 py-0.5 rounded-full text-xs border ${upside >= 0 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"}`}>{upside >= 0 ? "+" : ""}{upside.toFixed(1)}%</span> : "—"}</td>
                      <td>
                        <button onClick={() => setScoreModalRow(row)} style={{ background: scoreBg(row.totalScore) }} className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-white hover:brightness-110 transition flex items-center gap-1.5">
                          <span>{row.strategy} Score</span>
                          {Number.isFinite(row.totalScore) && <span className="font-mono px-1 rounded bg-white/25">{row.totalScore.toFixed(0)}</span>}
                        </button>
                      </td>
                      <td>
                        <div className="flex gap-1.5">
                          <button onClick={() => setTechModalRow(row)} className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-cyan-600 hover:bg-cyan-700 text-white transition">Technicals</button>
                          <button onClick={() => setFundModalRow(row)} className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-900 hover:bg-slate-800 text-white transition">Fundamentals</button>
                        </div>
                      </td>
                    </tr>
                    <tr className="tags-row">
                      <td colSpan="8">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">Active (1):</span>
                          {row.activeSignals.length > 0 ? row.activeSignals.map((sig) => (
                            <span key={sig.key} title={sig.full} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${sig.cls}`}>
                              <span className="font-mono opacity-75">{sig.code}</span>
                              <span>{sig.short}</span>
                            </span>
                          )) : <span className="text-[11px] text-slate-400 italic">No active flags (= 1)</span>}
                        </div>
                      </td>
                    </tr>
                  </React.Fragment>
                );
              }) : (
                <tr><td colSpan="8" className="text-center text-slate-500 py-8 text-sm">{syncStatus === "INIT" ? "Fetching scan_Outputs…" : "No active scan rows found."}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {scoreModalRow && <StrategyScoreModal row={scoreModalRow} onClose={() => setScoreModalRow(null)} />}
      {techModalRow && <TechnicalsModal row={techModalRow} onClose={() => setTechModalRow(null)} />}
      {fundModalRow && <FundamentalsModal row={fundModalRow} onClose={() => setFundModalRow(null)} />}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("scan-results-root")).render(<ScanResultsApp />);
