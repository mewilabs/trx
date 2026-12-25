const { useState, useEffect, useMemo } = React;

// ==================== CONFIGURATION ====================
const GOOGLE_SHEETS_API_KEY = "AIzaSyA-0LVrsLP5FBNpqVZ-uVJOSnk8Jrgaj3k";
const GOOGLE_SHEET_ID = "1xvahEQrSbfsTWNBGb3RgvXcEUeMZfNrJMnswUSeMBh8";
const SCAN_TAB_NAME = "scan_Outputs";
const SCAN_TAB_GID = "495659047";

// Dynamic column index helper (A=0, B=1, ..., Z=25, AA=26, ..., CP=93, CQ=94, EQ=146)
const colToIdx = (col) => col.split("").reduce((acc, ch) => acc * 26 + (ch.charCodeAt(0) - 64), 0) - 1;
const IDX_A = colToIdx("A");
const IDX_P = colToIdx("P");
const IDX_Y = colToIdx("Y");
const IDX_Z = colToIdx("Z");
const IDX_CP = colToIdx("CP");
const IDX_CQ = colToIdx("CQ");

// ==================== STRATEGY NARRATIVES (from momentum_strategy.html) ====================
const SIGNAL_NARRATIVES = [
  {
    key: "established_trend",
    code: "s1",
    short: "Trend Stack",
    match: ["established trend alignment", "established trend"],
    cls: "bg-indigo-50 text-indigo-700 border-indigo-200",
    full: "Established Trend Alignment (s1-ema-stack)",
    summary: "Close > EMA(9) > EMA(21) > EMA(50) with RSI(14) in 55–75 and Volume > 5L (above 20D avg). Multi-horizon institutional demand alignment—treat as a high-quality core watchlist candidate rather than a blind chase.",
  },
  {
    key: "fresh_cross",
    code: "s2",
    short: "Fresh X-Over",
    match: ["fresh momentum crossover"],
    cls: "bg-sky-50 text-sky-700 border-sky-200",
    full: "Fresh Momentum Crossover (s2-ema-cross-sustain)",
    summary: "Fresh 9/21 EMA bullish crossover backed by 1.5× volume surge and RSI(14) > 50. Signals an early inflection out of consolidation into active markup.",
  },
  {
    key: "persistence",
    code: "s2b",
    short: "3D Sustain",
    match: ["post-crossover persistence"],
    cls: "bg-indigo-50 text-indigo-700 border-indigo-200",
    full: "Post-Crossover Persistence (s2b-cross-3d-sustain)",
    summary: "Price holding above the fast 9 EMA ~3 sessions after a 9/21 crossover with RSI 55–75 and above-average volume. Filters out one-day spikes and proves multi-session follow-through.",
  },
  {
    key: "breakout_20d",
    code: "s3",
    short: "20D Breakout",
    match: ["20-day high range expansion", "20-day high"],
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
    full: "20-Day High Range Expansion (s3-breakout-volume)",
    summary: "Close strictly above the prior 20-day high on 2× volume with a bullish candle (Close > Open) and RSI 60–80. Pure momentum ignition confirming overhead supply absorption.",
  },
  {
    key: "dip_buy",
    code: "s4",
    short: "Dip-Buy",
    match: ["uptrend dip-buy", "mean reversion"],
    cls: "bg-teal-50 text-teal-700 border-teal-200",
    full: "Uptrend Dip-Buy / Mean Reversion (s4-retest-pullback)",
    summary: "Healthy uptrend (9 > 21 > 50 EMA) pulling back within 2% of the 9 EMA, holding the 21 EMA, and printing a green reversal close with RSI 50–70. Offers the tightest invalidation and best swing R:R.",
  },
  {
    key: "regime_recovery",
    code: "s5",
    short: "200EMA Reclaim",
    match: ["structural regime recovery", "200ema"],
    cls: "bg-amber-50 text-amber-700 border-amber-200",
    full: "Structural Regime Recovery (s5-200ema-reclaim)",
    summary: "Close reclaiming the 200-day EMA on 1.5× volume with RSI > 55. Marks a potential transition into long-term sponsorship—confirm manually that the 200 EMA slope is flattening/rising.",
  },
  {
    key: "inside_bar",
    code: "s6",
    short: "Inside Bar",
    match: ["inside bar volatility contraction", "inside bar"],
    cls: "bg-violet-50 text-violet-700 border-violet-200",
    full: "Inside Bar Volatility Contraction (s6-compression)",
    summary: "Tight inside bar coiling inside an existing uptrend (EMA 9 > 21, RSI > 55). Pre-trigger equilibrium setup with a compact stop behind the inside bar low.",
  },
  {
    key: "reconf_1015",
    code: "m1",
    short: "1H @ 10:15",
    match: ["10:15"],
    cls: "bg-emerald-50 text-emerald-800 border-emerald-300",
    full: "Intraday Hourly Reconfirmation 10:15 AM (m1-60m-momentum)",
    summary: "First completed hourly candle cleared opening auction noise with aligned 9/21 1H EMAs, 1.5× hourly volume, and Daily Close > 21 EMA.",
  },
  {
    key: "reconf_1115",
    code: "m1",
    short: "1H @ 11:15",
    match: ["11:15", "11:!5"],
    cls: "bg-emerald-100 text-emerald-900 border-emerald-400",
    full: "Intraday Hourly Reconfirmation 11:15 AM (m1-60m-momentum)",
    summary: "Second consecutive hourly confirmation validating sustained mid-morning institutional participation rather than an opening flash.",
  },
  {
    key: "not_negative",
    code: "n-list",
    short: "Not in N-List",
    match: ["not in negative list", "negative list"],
    cls: "bg-emerald-50 text-emerald-700 border-emerald-300",
    full: "Passed Fundamental Knockout Gate (Excludes n-list)",
    summary: "Passed the capital protection gate: excludes micro-caps (< ₹500 Cr), negative/zero quarterly PAT, and sub-5% annual operating margins.",
  },
];

// ==================== HELPERS ====================
const cleanKey = (k) => String(k ?? "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();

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

const pctS = (n, d = 1) => Number.isFinite(n) ? `${n >= 0 ? "+" : ""}${n.toFixed(d)}%` : "—";
const inr = (n) => Number.isFinite(n) ? `₹${fmtNum(n)}` : "—";

const isFlagOn = (v) => {
  if (v === 1 || v === true) return true;
  const s = String(v ?? "").trim().toLowerCase();
  return s === "1" || s === "1.0" || s === "true" || s === "yes";
};

const getVal = (obj, ...candidates) => {
  if (!obj) return "";
  for (const c of candidates) {
    if (obj[c] !== undefined && obj[c] !== "") return obj[c];
  }
  const lower = {};
  Object.keys(obj).forEach((k) => { lower[k.toLowerCase()] = obj[k]; });
  for (const c of candidates) {
    const v = lower[c.toLowerCase()];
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
const scoreBg = (s) => Number.isFinite(s) ? `hsl(${scoreHue(s).toFixed(0)}, 66%, 34%)` : "#475569";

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

// ==================== PARSE SINGLE ROW FROM scan_Outputs ====================
const parseScanRow = (r, headers) => {
  const strategy = cleanKey(r[0] || "Momentum");
  const strategyUrl = String(r[1] || "").trim();
  const shortlist = cleanKey(r[2] || "");

  // Slice A:Y (cols 0..24)
  const scoreEntries = [];
  for (let i = IDX_A; i <= IDX_Y && i < headers.length; i++) {
    const k = headers[i];
    if (!k) continue;
    scoreEntries.push({ idx: i, key: k, val: r[i] ?? "" });
  }

  // Active signals (ONLY where value === 1)
  const activeSignals = [];
  SIGNAL_NARRATIVES.forEach((sig) => {
    const hit = scoreEntries.find((e) => {
      const lk = e.key.toLowerCase();
      return sig.match.some((m) => lk.includes(m));
    });
    if (hit && isFlagOn(hit.val)) {
      activeSignals.push({ ...sig, headerKey: hit.key });
    }
  });

  const scoreObj = {};
  scoreEntries.forEach((e) => { scoreObj[e.key] = e.val; });

  // Part 1: Technicals P:Y (+ Date_TT if present)
  const techObj = {};
  for (let i = IDX_P; i <= IDX_Y && i < headers.length; i++) {
    if (headers[i]) techObj[headers[i]] = r[i] ?? "";
  }
  const dateTTIdx = headers.findIndex((h) => h.toLowerCase().includes("date_tt"));
  if (dateTTIdx >= 0) techObj["Date_TT"] = r[dateTTIdx] ?? "";

  // Part 2: Daily price data CQ -> end of sheet (incorporates any new date columns automatically)
  let cqTicker = "";
  let high52 = NaN;
  let high52DateStr = "";
  let high52Date = null;
  const pts = [];

  for (let i = IDX_CQ; i < headers.length; i++) {
    const h = headers[i];
    const raw = r[i];
    if (!h) continue;
    const lh = h.toLowerCase();
    if (lh === "ticker" && !cqTicker) { cqTicker = cleanKey(raw); continue; }
    if (lh === "high52") { high52 = parseNum(raw); continue; }
    if (lh.includes("date_high52")) { high52DateStr = String(raw ?? ""); high52Date = parseSheetDate(raw); continue; }

    const d = parseSheetDate(h);
    const v = parseNum(raw);
    if (d && Number.isFinite(v) && v > 0) {
      pts.push({ d, v });
    }
  }
  pts.sort((a, b) => a.d - b.d);

  // Fundamentals: Z:CP (cols 25..93)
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

  return {
    strategy,
    strategyUrl,
    shortlist,
    ticker,
    name: getVal(fundObj, "Name", "Company Name") || ticker,
    sector: getVal(fundObj, "Sector", "Sub-Sector"),
    totalScore,
    priority,
    scoreObj,
    scoreEntries,
    activeSignals,
    techObj,
    high52,
    high52DateStr,
    high52Date,
    pts,
    fundObj,
    fundEntries,
    ltp: parseNum(getVal(techObj, "LTP", "Close Price")),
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
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white px-6 py-5 flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded bg-indigo-500/30 text-indigo-200">{row.ticker}</span>
              <span className="text-xs px-2.5 py-0.5 rounded bg-white/10 text-slate-200">{row.strategy} Strategy</span>
              {row.priority && <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">{row.priority}</span>}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-2">{row.name} — {row.strategy} Score</h2>
            {row.strategyUrl && (
              <a href={row.strategyUrl} target="_blank" rel="noopener noreferrer" className="inline-block mt-1 text-xs text-indigo-300 hover:underline">
                Open {row.strategy} Playbook ↗
              </a>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-2xl flex flex-col items-center justify-center text-white shadow" style={{ background: scoreBg(row.totalScore) }}>
              <span className="text-xl font-extrabold font-mono leading-none">{Number.isFinite(row.totalScore) ? row.totalScore.toFixed(0) : "—"}</span>
              <span className="text-[9px] uppercase opacity-80 mt-0.5">Score</span>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white">✕</button>
          </div>
        </div>

        <div className="p-6 space-y-5 max-h-[76vh] overflow-y-auto">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Active Conditions Present (Flag = 1) — {row.activeSignals.length} Matched
            </h3>
            {row.activeSignals.length > 0 ? (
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
            ) : (
              <p className="text-sm text-slate-500 italic">No conditions marked as 1 in columns A:Y for this scrip.</p>
            )}
          </div>

          <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-100 text-sm text-slate-700 leading-relaxed">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-700 mb-1">{row.strategy} Narrative</div>
            <strong>{row.name}</strong> ({row.ticker}) scores <strong>{fmtNum(row.totalScore, 2)}</strong>
            {row.priority ? <> and is classified as <strong>{row.priority}</strong></> : null}.
            {" "}It satisfies <strong>{row.activeSignals.filter((s) => s.code !== "n-list").length}</strong> technical setup/confirmation rules
            {row.activeSignals.some((s) => s.code === "n-list")
              ? " and passes the n-list fundamental knockout gate (MCap ≥ ₹500 Cr, positive quarterly PAT, OPM ≥ 5%)."
              : "."}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== MODAL 2: TECHNICALS (P:Y + CQ:EQ+ Aqua Chart) ====================
function TechnicalsModal({ row, onClose }) {
  const [hov, setHov] = useState(null);
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  if (!row) return null;

  const t = row.techObj;
  const ltp = parseNum(getVal(t, "LTP"));
  const sm5 = parseNum(getVal(t, "SM5"));
  const sm9 = parseNum(getVal(t, "SM9"));
  const sma21 = parseNum(getVal(t, "SMA21"));
  const h21 = parseNum(getVal(t, "21d High"));
  const l21 = parseNum(getVal(t, "21 d Low", "21d Low"));
  const pdh = parseNum(getVal(t, "Previous Day High"));
  const pdl = parseNum(getVal(t, "Previous Day Low"));
  const away52 = parseNum(getVal(t, "Away from 52Wk High"));
  const pct52 = getVal(t, "%age to 52Wk high");
  const dateTT = getVal(t, "Date_TT");

  const statusCard = (label, value, refVal, note) => {
    const ok = Number.isFinite(ltp) && Number.isFinite(refVal) ? ltp >= refVal : null;
    const cls = ok === true ? "bg-emerald-50 border-emerald-200 text-emerald-800"
      : ok === false ? "bg-rose-50 border-rose-200 text-rose-800"
      : "bg-slate-50 border-slate-200 text-slate-800";
    const icon = ok === true ? "▲" : ok === false ? "▼" : "•";
    return (
      <div className={`border rounded-xl p-3 ${cls}`}>
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider opacity-80">
          <span>{label}</span>
          <span>{icon}</span>
        </div>
        <div className="font-mono font-extrabold text-base mt-0.5 tabular-nums">{value}</div>
        {note && <div className="text-[11px] opacity-80 mt-0.5">{note}</div>}
      </div>
    );
  };

  const renderChart = () => {
    const pts = row.pts || [];
    if (pts.length < 2) return <p className="text-sm text-slate-500 italic">No daily price series found in CQ:EQ+ for this scrip.</p>;
    const W = 920, H = 320, ml = 60, mr = 20, mt = 16, mb = 30, iw = W - ml - mr, ih = H - mt - mb;
    const allV = pts.map((x) => x.v);
    if (Number.isFinite(row.high52)) allV.push(row.high52);
    let lo = Math.min(...allV), hi = Math.max(...allV);
    const pad = (hi - lo) * 0.08 || 1;
    lo -= pad; hi += pad;
    const X = (i) => ml + (i / Math.max(1, pts.length - 1)) * iw;
    const Y = (v) => mt + (1 - (v - lo) / (hi - lo)) * ih;
    const path = pts.map((x, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(x.v).toFixed(1)}`).join(" ");
    const ticks = [0, 1, 2, 3, 4].map((k) => lo + ((hi - lo) * k) / 4);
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
      <div className="rounded-xl p-3 bg-slate-950 border border-slate-800">
        <div className="flex flex-wrap items-baseline justify-between px-2 pb-1.5 font-mono text-xs text-slate-300">
          <span>
            {fmtDF(pts[hp].d)} · <strong className="text-cyan-300">{inr(pts[hp].v)}</strong>
            {hPrev !== null && (
              <span className={`ml-2 ${pts[hp].v >= hPrev ? "text-emerald-400" : "text-rose-400"}`}>
                {pctS((pts[hp].v / hPrev - 1) * 100, 2)}
              </span>
            )}
          </span>
          {Number.isFinite(row.high52) && (
            <span className="text-emerald-400">
              52W High: {inr(row.high52)}{row.high52DateStr ? ` (${row.high52DateStr})` : ""}
            </span>
          )}
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none" onMouseMove={onMove} onMouseLeave={() => setHov(null)}>
          {ticks.map((tk, i) => (
            <g key={i}>
              <line x1={ml} x2={W - mr} y1={Y(tk)} y2={Y(tk)} stroke="#1e293b" />
              <text x={ml - 8} y={Y(tk) + 4} textAnchor="end" fontSize="11" fill="#94a3b8" fontFamily="JetBrains Mono, monospace">{fmtNum(tk, 0)}</text>
            </g>
          ))}
          {xi.map((i) => <text key={i} x={X(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#94a3b8">{fmtD(pts[i].d)}</text>)}
          {Number.isFinite(row.high52) && (
            <line x1={ml} x2={W - mr} y1={Y(row.high52)} y2={Y(row.high52)} stroke="#22c55e" strokeWidth="1.5" strokeDasharray="5 4" />
          )}
          <path d={path} fill="none" stroke="#00ffff" strokeWidth="3" strokeLinejoin="round" />
          {pts.map((x, i) => <circle key={i} cx={X(i)} cy={Y(x.v)} r={i === hp ? 5 : 2.5} fill="#00ffff" stroke={i === hp ? "#020617" : "none"} strokeWidth="2" />)}
          <line x1={X(hp)} x2={X(hp)} y1={mt} y2={H - mb} stroke="#64748b" strokeDasharray="3 3" />
        </svg>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[110] bg-slate-900/70 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-4 sm:my-8" onClick={(e) => e.stopPropagation()}>
        <div className="bg-slate-900 text-white px-6 py-5 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">{row.ticker}</span>
              {dateTT && <span className="text-[11px] font-mono text-slate-400">As of {dateTT}</span>}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-2">{row.name} — Technicals</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white">✕</button>
        </div>

        <div className="p-5 sm:p-6 space-y-6 max-h-[78vh] overflow-y-auto">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Part 1 — Price Summary (P:Y)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {statusCard("LTP", inr(ltp), sma21, Number.isFinite(sma21) ? (ltp >= sma21 ? "Above SMA21" : "Below SMA21") : "")}
              {statusCard("SM5", inr(sm5), sm5, Number.isFinite(ltp) && Number.isFinite(sm5) ? (ltp >= sm5 ? "LTP ≥ SM5" : "LTP < SM5") : "")}
              {statusCard("SM9", inr(sm9), sm9, Number.isFinite(ltp) && Number.isFinite(sm9) ? (ltp >= sm9 ? "LTP ≥ SM9" : "LTP < SM9") : "")}
              {statusCard("SMA21", inr(sma21), sma21, Number.isFinite(ltp) && Number.isFinite(sma21) ? (ltp >= sma21 ? "LTP ≥ SMA21" : "LTP < SMA21") : "")}
              {statusCard("21d High", inr(h21), h21, "Resistance zone")}
              {statusCard("21d Low", inr(l21), l21, "Support zone")}
              {statusCard("Prev Day H / L", `${fmtNum(pdh, 0)} / ${fmtNum(pdl, 0)}`, pdh, "Prior session range")}
              {statusCard("Away from 52W High", inr(away52), NaN, pct52 ? `${pct52} to 52W high` : "")}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Part 2 — Daily Price Chart (CQ+ Dynamic · {row.pts.length} sessions)
            </h3>
            {renderChart()}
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
  const filteredEntries = row.fundEntries.filter(
    (item) => !filter.trim() || item.key.toLowerCase().includes(filter.toLowerCase()) || item.val.toLowerCase().includes(filter.toLowerCase())
  );

  const kpis = [
    { label: "Market Cap", value: fmtCr(getVal(f, "Market Cap")), sub: getCapCategory(getVal(f, "Market Cap")) },
    { label: "Close Price", value: inr(parseNum(getVal(f, "Close Price"))), sub: getVal(f, "Sub-Sector") || "—" },
    { label: "PE / TTM PE", value: `${fmtNum(getVal(f, "PE Ratio"))} / ${fmtNum(getVal(f, "TTM PE Ratio"))}`, sub: `Sector PE: ${fmtNum(getVal(f, "Sector PE"))}` },
    { label: "P/B Ratio", value: fmtNum(getVal(f, "PB Ratio")), sub: `Sector PB: ${fmtNum(getVal(f, "Sector PB"))}` },
    { label: "Analysts' Target", value: inr(parseNum(getVal(f, "Target price"))), sub: `Upside: ${pctS(parseNum(getVal(f, "Percentage Upside")))}` },
    { label: "Debt / Equity", value: fmtNum(getVal(f, "Debt to Equity")), sub: `Div Yield: ${fmtNum(getVal(f, "Dividend Yield"))}%` },
    { label: "Promoter / Pledged", value: `${fmtNum(getVal(f, "Promoter Holding"), 1)}%`, sub: `Pledged: ${fmtNum(getVal(f, "Pledged Promoter Holdings"), 1)}%` },
    { label: "Inst. Holding (37)", value: `${fmtNum(getVal(f, "37_Total Institutional holding"), 1)}%`, sub: `3M Chg: ${pctS(parseNum(getVal(f, "38_Change in Institutional holding 3 M")))}` },
  ];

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

        <div className="p-5 sm:p-6 space-y-6 max-h-[78vh] overflow-y-auto">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {kpis.map((k) => (
              <div key={k.label} className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{k.label}</div>
                <div className="font-mono font-extrabold text-slate-900 mt-0.5 tabular-nums">{k.value}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{k.sub}</div>
              </div>
            ))}
          </div>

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
            <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-700">
                All Fundamentals (Z:CP · {filteredEntries.length} fields)
              </div>
              <input
                type="text"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Filter fields..."
                className="px-3 py-1 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
              {filteredEntries.map((item) => (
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

// ==================== MAIN ACTIVE SCAN CANDIDATES TABLE ====================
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
      const parsed = values
        .slice(1)
        .filter((r) => r.some((cell) => cell !== "" && cell != null))
        .map((r) => parseScanRow(r, headers))
        .filter((row) => row.ticker);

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

  const strategies = useMemo(() => {
    const s = new Set(rows.map((r) => r.strategy).filter(Boolean));
    return ["ALL", ...Array.from(s)];
  }, [rows]);

  const filteredAndSorted = useMemo(() => {
    const list = strategyFilter === "ALL" ? rows : rows.filter((r) => r.strategy === strategyFilter);
    return [...list].sort((a, b) => {
      const dir = sortConfig.dir === "asc" ? 1 : -1;
      if (sortConfig.key === "totalScore") {
        const an = Number.isFinite(a.totalScore) ? a.totalScore : -Infinity;
        const bn = Number.isFinite(b.totalScore) ? b.totalScore : -Infinity;
        return (an - bn) * dir;
      }
      if (sortConfig.key === "signals") return (a.activeSignals.length - b.activeSignals.length) * dir;
      return String(a[sortConfig.key] ?? "").localeCompare(String(b[sortConfig.key] ?? "")) * dir;
    });
  }, [rows, strategyFilter, sortConfig]);

  const handleSort = (key) => setSortConfig((p) => (p.key === key ? { key, dir: p.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" }));
  const sortArrow = (key) => (sortConfig.key === key ? (sortConfig.dir === "asc" ? " ↑" : " ↓") : "");

  const badgeCls = syncStatus === "LIVE" ? "bg-emerald-500/20 text-emerald-700 border-emerald-300"
    : syncStatus === "INIT" ? "bg-slate-200 text-slate-700 border-slate-300"
    : "bg-amber-500/20 text-amber-800 border-amber-300";

  return (
    <div className="space-y-3">
      {/* Header & Strategy Filter */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900">Active Scan Candidates</h2>
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded border font-semibold ${badgeCls}`}>{syncStatus}</span>
          <span className="text-xs font-mono text-slate-500">{syncMessage}{lastChecked ? ` · ${lastChecked}` : ""}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={strategyFilter}
            onChange={(e) => setStrategyFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-slate-800 font-semibold"
          >
            {strategies.map((s) => (
              <option key={s} value={s}>{s === "ALL" ? "All Strategies" : s}</option>
            ))}
          </select>
          <button onClick={loadAll} className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-semibold transition">
            Refresh
          </button>
          <a
            href={`https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/edit?gid=${SCAN_TAB_GID}#gid=${SCAN_TAB_GID}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold transition"
          >
            Open Tab ↗
          </a>
        </div>
      </div>

      {/* Table */}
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
                      <td>
                        <a href={row.strategyUrl || "#"} target="_blank" rel="noopener noreferrer" className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold hover:underline">
                          {row.strategy}
                        </a>
                      </td>
                      <td className="max-w-[260px]">
                        <div className="font-semibold text-slate-800 truncate">{row.name}</div>
                        {links.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {links.map((l) => (
                              <a key={l.short} href={l.url} target="_blank" rel="noopener noreferrer" title={l.label} className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-slate-100 text-slate-600 border border-slate-200 hover:bg-emerald-50 hover:text-emerald-700">
                                {l.short}
                              </a>
                            ))}
                          </div>
                        )}
                      </td>
                      <td>
                        <div className="font-mono font-semibold text-slate-900 tabular-nums">{fmtCr(mcap)}</div>
                        <div className="text-[10px] font-semibold text-slate-500">{getCapCategory(mcap)}</div>
                      </td>
                      <td className="font-mono font-semibold tabular-nums">{inr(row.ltp)}</td>
                      <td>
                        {Number.isFinite(upside) ? (
                          <span className={`font-mono font-semibold px-2 py-0.5 rounded-full text-xs border ${upside >= 0 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"}`}>
                            {upside >= 0 ? "+" : ""}{upside.toFixed(1)}%
                          </span>
                        ) : "—"}
                      </td>
                      <td>
                        <button
                          onClick={() => setScoreModalRow(row)}
                          style={{ background: scoreBg(row.totalScore) }}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-white hover:brightness-110 transition flex items-center gap-1.5"
                        >
                          <span>{row.strategy} Score</span>
                          {Number.isFinite(row.totalScore) && <span className="font-mono px-1 rounded bg-white/25">{row.totalScore.toFixed(0)}</span>}
                        </button>
                      </td>
                      <td>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => setTechModalRow(row)}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-cyan-600 hover:bg-cyan-700 text-white transition"
                          >
                            Technicals
                          </button>
                          <button
                            onClick={() => setFundModalRow(row)}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-900 hover:bg-slate-800 text-white transition"
                          >
                            Fundamentals
                          </button>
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
                          )) : (
                            <span className="text-[11px] text-slate-400 italic">No active flags (= 1)</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  </React.Fragment>
                );
              }) : (
                <tr>
                  <td colSpan="8" className="text-center text-slate-500 py-8 text-sm">
                    {syncStatus === "INIT" ? "Fetching scan_Outputs…" : "No active scan rows found."}
                  </td>
                </tr>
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