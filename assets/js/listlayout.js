const { useState, useEffect, useMemo } = React;

// ==================== CONFIGURATION ====================
const GOOGLE_SHEETS_API_KEY = "AIzaSyA-0LVrsLP5FBNpqVZ-uVJOSnk8Jrgaj3k";
const GOOGLE_SHEET_ID = "1xvahEQrSbfsTWNBGb3RgvXcEUeMZfNrJMnswUSeMBh8";
const TARGET_GID = 495659047;
const FALLBACK_SHEET_TAB = "NSE_Scrips";
const PRICE_TAB_NAME = "price_data";

// ==================== SAMPLE FALLBACK DATA ====================
const SAMPLE_DATA = [
  {
    "Date Screened": "24-Dec-2026",
    "Name": "Indoco Remedies Ltd",
    "Ticker": "INDOCO",
    "Sub-Sector": "Pharmaceuticals",
    "Market Cap": "2,120",
    "Close Price": "231.60",
    "PE Ratio": "-22.97",
    "TTM PE Ratio": "-22.50",
    "Sector PE": "34.20",
    "Forward PE Ratio": "28.40",
    "Dividend Yield": "0.35",
    "Sector Dividend Yield": "0.85",
    "PB Ratio": "2.27",
    "Sector PB": "5.40",
    "Enterprise Value": "2,540",
    "Debt to Equity": "0.42",
    "Earning Power": "8.10",
    "1Y Historical Revenue Growth": "6.20",
    "1Y Forward Revenue Growth": "12.40",
    "Total Revenue": "1,810.00",
    "Net Income": "-92.00",
    "Total revenue (Q)": "455.00",
    "Net Income (Q)": "-18.00",
    "Earnings Per Share": "-10.08",
    "Total Debt": "390.00",
    "Total Equity": "934.00",
    "Free Cash Flow": "44.00",
    "Reserves & Surplus": "740.00",
    "Total Cash Dividend Paid": "8.00",
    "Capital Expenditure": "75.00",
    "Domestic Institutional Holding": "11.20",
    "DII Holding Change – 3M": "0.30",
    "Foreign Institutional Holding": "3.10",
    "FII Holding Change – 3M": "-0.15",
    "Mutual Fund Holding": "7.40",
    "MF Holding Change – 6M": "0.20",
    "Promoter Holding": "54.10",
    "Promoter Holding Change – 3M": "0.00",
    "Pledged Promoter Holdings": "0.00",
    "Retail Investor Holding": "26.40",
    "Insider Trades - 1M Cumulative": "",
    "Bulk Deals - 1M Cumulative": "",
    "Total no. of analysts": "6",
    "No. of analysts with buy reco": "4",
    "Percentage Upside": "6.60",
    "Earnings Quality Rank": "55.00",
    "Delivery Volume": "412,800",
    "37_Total Institutional holding": "14.30",
    "38_Change in Institutional holding 3 M": "0.15",
    "PE Ratio/ TTM PE Ratio": "1.02",
    "PE Ratio / Sector PE": "-0.67",
    "PE Ratio/ Forward PE ratio": "-0.81",
    "PB Ratio/Sector PB": "0.42",
    "Divident Yield / Sector Dividend Yield": "0.41",
    "Target price": "₹247.00",
    "Signals": "s1 Trend Stack, s2 Fresh X-Over, s2b 3D Sustain, s4 Dip-Buy, s5 200EMA Reclaim",
    "Forecast(TV)": "https://in.tradingview.com/symbols/NSE:INDOCO/forecast/",
    "SCREENER": "https://www.screener.in/company/INDOCO#quarters",
    "Trading View chart- custom": "https://in.tradingview.com/chart/c6WF4n2w/?symbol=NSE:INDOCO",
    "Trading View chart": "https://in.tradingview.com/chart/?symbol=NSE:INDOCO",
    "Trading View technicals": "https://in.tradingview.com/symbols/NSE:INDOCO/technicals/",
    "Finology": "https://ticker.finology.in/company/INDOCO",
    "GoogleFin-page": "https://www.google.com/finance/quote/INDOCO:NSE",
    "News": "https://news.google.com/search?q=Indoco Remedies Ltd share price",
    "Ideas": "https://in.tradingview.com/symbols/NSE:INDOCO/ideas/",
    "youtube": "https://www.youtube.com/results?search_query=Indoco Remedies Ltd+ share price"
  }
];

// ==================== HELPERS ====================
const parseNum = (v) => {
  if (v === "" || v == null) return NaN;
  if (typeof v === "number") return Number.isFinite(v) ? v : NaN;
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

const getCapCategory = (mcapVal) => {
  const n = parseNum(mcapVal);
  if (Number.isNaN(n)) return "Unknown";
  if (n >= 50000) return "Large Cap";
  if (n >= 15000) return "Mid Cap";
  if (n >= 5000) return "Small Cap";
  return "Micro Cap";
};

const cleanKey = (k) => String(k ?? "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
const getVal = (row, ...candidates) => {
  if (!row) return "";
  for (const c of candidates) {
    if (row[c] !== undefined && row[c] !== "") return row[c];
  }
  return "";
};

const getResearchLinks = (row) => [
  { short: "Scr", label: "Screener.in", url: getVal(row, "SCREENER") },
  { short: "TV*", label: "TV Chart (Custom)", url: getVal(row, "Trading View chart- custom") },
  { short: "TV", label: "TV Chart", url: getVal(row, "Trading View chart") },
  { short: "Tech", label: "TV Technicals", url: getVal(row, "Trading View technicals") },
  { short: "Fcst", label: "TV Forecast", url: getVal(row, "Forecast(TV)") },
  { short: "Ideas", label: "TV Ideas", url: getVal(row, "Ideas") },
  { short: "GFin", label: "Google Finance", url: getVal(row, "GoogleFin-page") },
  { short: "News", label: "News", url: getVal(row, "News") },
  { short: "YT", label: "YouTube", url: getVal(row, "youtube") },
].filter((l) => l.url && String(l.url).startsWith("http"));

const extractSignals = (row) => {
  if (Array.isArray(row?._signals)) return row._signals;
  const raw = getVal(row, "Signals", "Scan Signals", "Active Signals", "Tags", "Setups");
  if (!raw) return [];
  return String(raw)
    .split(/[|;,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
};

// ==================== ERROR BOUNDARY ====================
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-5 text-sm text-rose-900">
          <div className="font-bold mb-1">Render error in ActiveScanApp</div>
          <pre className="font-mono text-xs whitespace-pre-wrap">{String(this.state.error?.message || this.state.error)}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

// ==================== DETAIL MODAL COMPONENT ====================
function ScripDetailModal({ scrip, onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!scrip) return null;

  const ticker = getVal(scrip, "Ticker");
  const name = getVal(scrip, "Name");
  const subSector = getVal(scrip, "Sub-Sector");
  const mcap = parseNum(getVal(scrip, "Market Cap"));
  const capCat = getCapCategory(mcap);
  const upside = parseNum(getVal(scrip, "Percentage Upside"));
  const buyAnalysts = parseNum(getVal(scrip, "No. of analysts with buy reco"));
  const totalAnalysts = parseNum(getVal(scrip, "Total no. of analysts"));
  const buyPct = !Number.isNaN(buyAnalysts) && !Number.isNaN(totalAnalysts) && totalAnalysts > 0
    ? Math.round((buyAnalysts / totalAnalysts) * 100) : null;

  const MetricCard = ({ label, value, sub, tone }) => (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</div>
      <div className={`text-sm sm:text-base font-extrabold font-mono mt-0.5 tabular-nums ${tone === 'pos' ? 'text-emerald-700' : tone === 'neg' ? 'text-rose-700' : 'text-navy-900'}`}>{value}</div>
      {sub && <div className="text-[11px] text-slate-500 mt-0.5">{sub}</div>}
    </div>
  );

  const extLinks = getResearchLinks(scrip);

  return (
    <div className="fixed inset-0 z-[100] bg-navy-900/70 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-4 sm:my-8" onClick={(e) => e.stopPropagation()}>
        <div className="bg-navy-900 text-white px-5 sm:px-7 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">{ticker}</span>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-white/10 text-slate-200">{capCat}</span>
              <span className="text-[11px] text-slate-400 font-mono">Screened: {getVal(scrip, "Date Screened") || "—"}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-2 tracking-tight">{name}</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">{subSector}</p>
          </div>
          <div className="flex items-center gap-4 self-start sm:self-center">
            <div className="text-left sm:text-right">
              <div className="text-xs text-slate-400">Close Price</div>
              <div className="text-2xl font-extrabold font-mono tabular-nums">₹{fmtNum(getVal(scrip, "Close Price"))}</div>
              <div className={`text-xs font-mono font-semibold ${upside >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                Target: {getVal(scrip, "Target price") || "—"} ({!Number.isNaN(upside) ? `${upside >= 0 ? '+' : ''}${upside.toFixed(1)}%` : "—"})
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition" aria-label="Close">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-6 max-h-[75vh] overflow-y-auto">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">1. Valuation &amp; Sector-Relative Ratios</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
              <MetricCard label="Market Cap" value={fmtCr(mcap)} />
              <MetricCard label="Enterprise Value" value={fmtCr(getVal(scrip, "Enterprise Value"))} />
              <MetricCard label="P/E Ratio" value={fmtNum(getVal(scrip, "PE Ratio"))} sub={`Sector: ${fmtNum(getVal(scrip, "Sector PE"))}`} />
              <MetricCard label="TTM / Fwd P/E" value={`${fmtNum(getVal(scrip, "TTM PE Ratio"))} / ${fmtNum(getVal(scrip, "Forward PE Ratio"))}`} />
              <MetricCard label="P/B Ratio" value={fmtNum(getVal(scrip, "PB Ratio"))} sub={`Sector: ${fmtNum(getVal(scrip, "Sector PB"))}`} />
              <MetricCard label="Dividend Yield" value={`${fmtNum(getVal(scrip, "Dividend Yield"))}%`} sub={`Sector: ${fmtNum(getVal(scrip, "Sector Dividend Yield"))}%`} />
              <MetricCard label="PE / TTM PE" value={fmtNum(getVal(scrip, "PE Ratio/ TTM PE Ratio"))} />
              <MetricCard label="PE / Sector PE" value={fmtNum(getVal(scrip, "PE Ratio / Sector PE"))} tone={parseNum(getVal(scrip, "PE Ratio / Sector PE")) <= 1 ? 'pos' : ''} />
              <MetricCard label="PE / Fwd PE" value={fmtNum(getVal(scrip, "PE Ratio/ Forward PE ratio"))} />
              <MetricCard label="PB / Sector PB" value={fmtNum(getVal(scrip, "PB Ratio/Sector PB"))} />
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">2. Financials, Growth &amp; Cash Flow (₹ Cr)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
              <MetricCard label="Total Revenue (FY)" value={fmtNum(getVal(scrip, "Total Revenue"), 0)} sub={`Qtr: ${fmtNum(getVal(scrip, "Total revenue (Q)"), 0)}`} />
              <MetricCard label="Net Income (FY)" value={fmtNum(getVal(scrip, "Net Income"), 0)} sub={`Qtr: ${fmtNum(getVal(scrip, "Net Income (Q)"), 0)}`} />
              <MetricCard label="EPS (₹)" value={`₹${fmtNum(getVal(scrip, "Earnings Per Share"))}`} sub={`Earning Power: ${fmtNum(getVal(scrip, "Earning Power"))}%`} />
              <MetricCard label="1Y Hist Rev Gr." value={`${fmtNum(getVal(scrip, "1Y Historical Revenue Growth"))}%`} tone={parseNum(getVal(scrip, "1Y Historical Revenue Growth")) >= 0 ? 'pos' : 'neg'} />
              <MetricCard label="1Y Fwd Rev Gr." value={`${fmtNum(getVal(scrip, "1Y Forward Revenue Growth"))}%`} tone={parseNum(getVal(scrip, "1Y Forward Revenue Growth")) >= 0 ? 'pos' : 'neg'} />
              <MetricCard label="Free Cash Flow" value={fmtNum(getVal(scrip, "Free Cash Flow"), 0)} tone={parseNum(getVal(scrip, "Free Cash Flow")) >= 0 ? 'pos' : 'neg'} />
              <MetricCard label="Total Debt" value={fmtNum(getVal(scrip, "Total Debt"), 0)} sub={`D/E: ${fmtNum(getVal(scrip, "Debt to Equity"))}`} />
              <MetricCard label="Total Equity" value={fmtNum(getVal(scrip, "Total Equity"), 0)} sub={`Reserves: ${fmtNum(getVal(scrip, "Reserves & Surplus"), 0)}`} />
              <MetricCard label="CapEx" value={fmtNum(getVal(scrip, "Capital Expenditure"), 0)} />
              <MetricCard label="Cash Div Paid" value={fmtNum(getVal(scrip, "Total Cash Dividend Paid"), 0)} />
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">3. Shareholding &amp; Smart Money</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
              <MetricCard label="Promoter Holding" value={`${fmtNum(getVal(scrip, "Promoter Holding"))}%`} sub={`3M Chg: ${fmtNum(getVal(scrip, "Promoter Holding Change – 3M"))}%`} />
              <MetricCard label="Pledged Promoter" value={`${fmtNum(getVal(scrip, "Pledged Promoter Holdings"))}%`} tone={parseNum(getVal(scrip, "Pledged Promoter Holdings")) > 0 ? 'neg' : 'pos'} />
              <MetricCard label="DII Holding" value={`${fmtNum(getVal(scrip, "Domestic Institutional Holding"))}%`} sub={`3M Chg: ${fmtNum(getVal(scrip, "DII Holding Change – 3M"))}%`} />
              <MetricCard label="FII Holding" value={`${fmtNum(getVal(scrip, "Foreign Institutional Holding"))}%`} sub={`3M Chg: ${fmtNum(getVal(scrip, "FII Holding Change – 3M"))}%`} />
              <MetricCard label="Mutual Fund" value={`${fmtNum(getVal(scrip, "Mutual Fund Holding"))}%`} sub={`6M Chg: ${fmtNum(getVal(scrip, "MF Holding Change – 6M"))}%`} />
              <MetricCard label="Total Inst. (37)" value={`${fmtNum(getVal(scrip, "37_Total Institutional holding"))}%`} sub={`3M Chg: ${fmtNum(getVal(scrip, "38_Change in Institutional holding 3 M"))}%`} />
              <MetricCard label="Retail Holding" value={`${fmtNum(getVal(scrip, "Retail Investor Holding"))}%`} />
              <MetricCard label="Delivery Volume" value={fmtNum(getVal(scrip, "Delivery Volume"), 0)} />
              <MetricCard label="Insider Trades 1M" value={getVal(scrip, "Insider Trades - 1M Cumulative") || "—"} />
              <MetricCard label="Bulk Deals 1M" value={getVal(scrip, "Bulk Deals - 1M Cumulative") || "—"} />
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">4. Analyst Consensus &amp; Quality</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MetricCard label="Analyst Coverage" value={`${getVal(scrip, "No. of analysts with buy reco") || "—"} / ${getVal(scrip, "Total no. of analysts") || "—"}`} sub={buyPct !== null ? `${buyPct}% Buy Consensus` : "Buy / Total"} tone={buyPct >= 70 ? 'pos' : ''} />
              <MetricCard label="Target Price" value={getVal(scrip, "Target price") || "—"} />
              <MetricCard label="Upside %" value={!Number.isNaN(upside) ? `${upside >= 0 ? '+' : ''}${upside.toFixed(2)}%` : "—"} tone={upside >= 0 ? 'pos' : 'neg'} />
              <MetricCard label="Earnings Quality Rank" value={fmtNum(getVal(scrip, "Earnings Quality Rank"))} />
            </div>
          </div>

          {extLinks.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">5. External Research Links</h3>
              <div className="flex flex-wrap gap-2">
                {extLinks.map((l) => (
                  <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-navy-900 hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-800 transition inline-flex items-center gap-1">
                    {l.label} <span>↗</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==================== PRICE DATA: PARSING ====================
const MONTHS = { jan:0, feb:1, mar:2, apr:3, may:4, jun:5, jul:6, aug:7, sep:8, oct:9, nov:10, dec:11 };
const serialToDate = (n) => new Date(Date.UTC(1899, 11, 30) + n * 86400000);
const parseSheetDate = (v, refYear) => {
  if (v === "" || v == null) return null;
  if (typeof v === "number") return v > 20000 ? serialToDate(v) : null;
  const m = String(v).trim().match(/^(\d{1,2})[-\s/]([A-Za-z]{3})[a-z]*(?:[-\s/](\d{2,4}))?$/);
  if (!m) return null;
  const mon = MONTHS[m[2].toLowerCase()];
  if (mon === undefined) return null;
  let y = m[3] ? Number(m[3]) : refYear;
  if (y < 100) y += 2000;
  return new Date(Date.UTC(y, mon, Number(m[1])));
};
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const fmtD = (d) => d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", timeZone: "UTC" });
const fmtDF = (d) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const pctS = (n, d = 1) => Number.isFinite(n) ? `${n >= 0 ? "+" : ""}${n.toFixed(d)}%` : "—";
const inr = (n) => `₹${fmtNum(n)}`;

const scoreHue = (s) => {
  const k = [[0, 0], [45, 30], [60, 70], [75, 110], [100, 130]];
  const x = Math.max(0, Math.min(100, s));
  for (let i = 1; i < k.length; i++)
    if (x <= k[i][0]) return k[i - 1][1] + ((k[i][1] - k[i - 1][1]) * (x - k[i - 1][0])) / (k[i][0] - k[i - 1][0]);
  return 130;
};
const scoreBg = (s) => Number.isFinite(s) ? `hsl(${scoreHue(s).toFixed(0)}, 66%, 34%)` : "#475569";
const TIERS = [
  { min: 75, t: 1, n: "Tier 1 · High Conviction" },
  { min: 60, t: 2, n: "Tier 2 · Constructive / Watchlist" },
  { min: 45, t: 3, n: "Tier 3 · Neutral / Mixed" },
  { min: -Infinity, t: 4, n: "Tier 4 · Weak / Avoid" },
];
const tierOf = (s) => TIERS.find((x) => s >= x.min) || TIERS[3];

const parsePriceTab = (values) => {
  if (!Array.isArray(values) || !values.length) return {};
  const hi = values.findIndex((r) => Array.isArray(r) && r.slice(0, 3).some((c) => String(c ?? "").trim().toLowerCase() === "21dhigh"));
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
    if (d && d.getTime() > now.getTime() + 7 * 864e5)
      d = new Date(Date.UTC(d.getUTCFullYear() - 1, d.getUTCMonth(), d.getUTCDate()));
    if (d) dateCols.push({ i, d });
  });
  dateCols.sort((a, b) => a.d - b.d);
  const map = {};
  values.slice(hi + 1).forEach((r) => {
    if (!Array.isArray(r)) return;
    const t = String(r[0] ?? "").trim();
    if (!t) return;
    const g = (k) => (C[k] < 0 ? NaN : parseNum(r[C[k]]));
    const raw = dateCols.map(({ i, d }) => ({ d, v: parseNum(r[i]) })).filter((x) => Number.isFinite(x.v) && x.v > 0);
    let pts = [];
    if (raw.length >= 5) {
      const m = med(raw.map((x) => x.v));
      pts = raw.filter((x) => x.v > m / 3 && x.v < m * 3);
    }
    const e = {
      high21: parseNum(r[1]), low21: parseNum(r[2]), avg21: parseNum(r[3]), avg9: parseNum(r[4]),
      high52: parseNum(r[5]), high52Date: parseSheetDate(r[6], now.getFullYear()),
      pts, dropped: pts.length ? dateCols.length - pts.length : 0,
      sub: C.sub < 0 ? "" : String(r[C.sub] ?? ""),
      closeVs21: g("closeVs21"), emaVs21: g("emaVs21"), dist52: g("dist52"), rangePos: g("rangePos"), ret1m: g("ret1m"),
      rs: g("rs"), buyRatio: g("buyRatio"), fcfEv: g("fcfEv"), upCap: g("upCap"), pledge: g("pledge"),
      sq: g("sq"), sv: g("sv"), sg: g("sg"), si: g("si"), sm: g("sm"), comp: g("comp"), rank: g("rank"),
    };
    if (pts.length >= 5 || Number.isFinite(e.comp)) map[t] = e;
  });

  const nifty = map["NIFTY_50"] || map["NIFTY50"] || map["NIFTY"];
  Object.values(map).forEach((e) => {
    if (!e.pts.length || !Number.isFinite(e.avg21) || !Number.isFinite(e.high52) || e.high21 === e.low21) return;
    const first = e.pts[0], latest = e.pts[e.pts.length - 1];
    e.closeVs21 = latest.v / e.avg21 - 1;
    e.dist52 = latest.v / e.high52 - 1;
    e.rangePos = (latest.v - e.low21) / (e.high21 - e.low21);
    e.ret1m = latest.v / first.v - 1;
    const n = nifty ? nifty.pts.filter((x) => x.d >= first.d && x.d <= latest.d) : [];
    e.rs = n.length >= 2 ? e.ret1m - (n[n.length - 1].v / n[0].v - 1) : NaN;
  });

  const total = Object.values(map).filter((e) => Number.isFinite(e.comp)).length;
  Object.values(map).forEach((e) => { e.total = total; });
  return map;
};

// ==================== PRICE DATA: FIVE-PILLAR MODEL ====================
const PILLARS = [
  { k: "sq", name: "Quality", w: 25, peer: "sub-sector peers",
    why: "Separates durable, cash-generating businesses from profits propped up by accruals or leverage.",
    subs: [
      { n: "Earnings Quality Rank", w: 10, v: (s) => fmtNum(getVal(s, "Earnings Quality Rank"), 0), why: "Cash-backed, repeatable earnings are less likely to be revised down." },
      { n: "Earning Power", w: 7.5, v: (s) => `${fmtNum(getVal(s, "Earning Power"))}%`, why: "Operating return on capital; shows pricing power and cost discipline." },
      { n: "FCF / Enterprise Value", w: 7.5, v: (s, p) => pctS(p.fcfEv * 100, 2).replace("+", ""), why: "The real cash yield after capex. Negative means the business is consuming cash." },
    ] },
  { k: "sv", name: "Valuation", w: 20, peer: "sub-sector peers",
    why: "Is the price attractive versus peers and versus its own forward earnings?",
    subs: [
      { n: "PE ÷ Sector PE", w: 8, v: (s) => `${fmtNum(getVal(s, "PE Ratio / Sector PE"))}×`, why: "Below 1 means cheaper than peers." },
      { n: "PE ÷ Forward PE", w: 7, v: (s) => `${fmtNum(getVal(s, "PE Ratio/ Forward PE ratio"))}×`, why: "Above 1× means forward earnings are expected to grow." },
      { n: "PB ÷ Sector PB", w: 5, v: (s) => `${fmtNum(getVal(s, "PB Ratio/Sector PB"))}×`, why: "Book-value cushion versus peers." },
    ] },
  { k: "sg", name: "Growth", w: 20, peer: "sub-sector peers",
    why: "Top-line momentum. Forward growth is weighted higher.",
    subs: [
      { n: "1Y Forward Revenue Growth", w: 12, v: (s) => `${fmtNum(getVal(s, "1Y Forward Revenue Growth"))}%`, why: "Primary growth input." },
      { n: "1Y Historical Revenue Growth", w: 8, v: (s) => `${fmtNum(getVal(s, "1Y Historical Revenue Growth"))}%`, why: "Delivered growth check." },
    ] },
  { k: "si", name: "Institutional & Governance", w: 20, peer: "sub-sector peers",
    why: "Tracks smart-money accumulation trends and promoter pledging.",
    subs: [
      { n: "DII Holding Change · 3M", w: 6, v: (s) => `${fmtNum(getVal(s, "DII Holding Change – 3M"))} pp`, why: "Domestic institutional trend." },
      { n: "FII Holding Change · 3M", w: 6, v: (s) => `${fmtNum(getVal(s, "FII Holding Change – 3M"))} pp`, why: "Foreign institutional trend." },
      { n: "MF Holding Change · 6M", w: 4, v: (s) => `${fmtNum(getVal(s, "MF Holding Change – 6M"))} pp`, why: "Mutual fund trend." },
      { n: "Pledged Promoter %", w: 4, v: (s, p) => `${fmtNum(getVal(s, "Pledged Promoter Holdings"))}%${Number.isFinite(p.pledge) ? ` · penalty ${p.pledge.toFixed(2)}` : ""}`, why: "Governance risk check." },
    ] },
  { k: "sm", name: "Momentum & Consensus", w: 15, peer: "your watchlist",
    why: "Short-term price strength blended with Street conviction.",
    subs: [
      { n: "RS vs NIFTY · 1M", w: 4.5, v: (s, p) => pctS(p.rs * 100), why: "Relative strength vs NIFTY." },
      { n: "Close vs 21-day average", w: 3, v: (s, p) => pctS(p.closeVs21 * 100), why: "Short-term trend support." },
      { n: "Distance from 52W high", w: 2.25, v: (s, p) => pctS(p.dist52 * 100), why: "Proximity to yearly high." },
      { n: "Adjusted Buy ratio", w: 3, v: (s, p) => Number.isFinite(p.buyRatio) ? `${(p.buyRatio * 100).toFixed(0)}%` : "—", why: "Analyst buy ratio." },
      { n: "Upside to target (capped)", w: 2.25, v: (s, p) => pctS(p.upCap), why: "Headroom to target." },
    ] },
];

// ==================== PRICE DATA: ANALYSIS ====================
const analyse = (p, target) => {
  const pts = p?.pts || [], has = pts.length >= 2;
  const L = has ? pts[pts.length - 1] : null, F = has ? pts[0] : null, last = has ? L.v : NaN;
  const pct = (x, y) => (x / y - 1) * 100;
  const sh = (v, c) => (Number.isFinite(v) ? v * 100 : c);
  const vs21 = sh(p?.closeVs21, pct(last, p?.avg21));
  const vs9 = pct(last, p?.avg9);
  const ma = sh(p?.emaVs21, pct(p?.avg9, p?.avg21));
  const fromHigh = sh(p?.dist52, pct(last, p?.high52));
  const range = sh(p?.rangePos, p?.high21 > p?.low21 ? ((last - p.low21) / (p.high21 - p.low21)) * 100 : 50);
  const upside = Number.isFinite(p?.upCap) ? p.upCap : Number.isFinite(target) && has ? pct(target, last) : NaN;
  const upsideRaw = Number.isFinite(target) && has ? pct(target, last) : NaN;
  const daysSince = has && p?.high52Date ? Math.round((L.d - p.high52Date) / 864e5) : null;
  let vol = NaN, move = NaN;
  if (has) {
    const r = pts.slice(1).map((x, i) => Math.log(x.v / pts[i].v));
    const mu = r.reduce((s, x) => s + x, 0) / r.length;
    vol = Math.sqrt(r.reduce((s, x) => s + (x - mu) ** 2, 0) / Math.max(1, r.length - 1)) * 100;
    move = pct(last, F.v);
  }
  const ret1m = sh(p?.ret1m, move), rs = sh(p?.rs, NaN);
  const checks = [
    { t: "Price vs 21-day average", s: vs21 > 0.5 ? 1 : vs21 < -0.5 ? -1 : 0, d: `${pctS(vs21)} vs ${inr(p?.avg21)}` },
    { t: "9-day EMA vs 21-day average", s: ma > 0.5 ? 1 : ma < -0.5 ? -1 : 0, d: `${pctS(ma)} (momentum)` },
    { t: "Position in 21-day range", s: range >= 66 ? 1 : range <= 33 ? -1 : 0, d: `${Number.isFinite(range) ? range.toFixed(0) : "—"}% of the band` },
    { t: "Distance from 52-week high", s: fromHigh >= -7 ? 1 : fromHigh <= -20 ? -1 : 0, d: `${pctS(fromHigh)} from ${inr(p?.high52)}` },
    { t: "Target upside (capped)", s: upside >= 10 ? 1 : upside < 0 ? -1 : 0, d: Number.isFinite(upside) ? pctS(upside) : "No target available" },
  ];
  const score = checks.reduce((s, c) => s + c.s, 0);
  const verdict =
    score >= 4 ? { label: "STRONG BUY", cls: "bg-emerald-600" } :
    score >= 2 ? { label: "BUY", cls: "bg-emerald-500" } :
    score >= -1 ? { label: "HOLD", cls: "bg-amber-500" } :
    score >= -3 ? { label: "REDUCE", cls: "bg-orange-500" } :
                  { label: "SELL", cls: "bg-rose-600" };
  return { has, last, L, F, vs21, vs9, ma, fromHigh, daysSince, range, upside, upsideRaw, vol, move, ret1m, rs, checks, score, verdict, n: pts.length };
};

const stance = (comp, ts, tv) => {
  const D = (label, cls, text) => ({ label, cls, text });
  if (!Number.isFinite(comp)) return D(tv.label, tv.cls, "Based on price action only. No composite score is available for this scrip.");
  const t = tierOf(comp).t;
  if (t === 1) return ts >= -1 ? D("BUY", "bg-emerald-600", "High-conviction alignment.") : D("BUY ON DIPS", "bg-emerald-500", "Strong fundamentals; soft tape.");
  if (t === 2) return ts >= 2 ? D("BUY", "bg-emerald-500", "Constructive profile with price confirmation.") : D("HOLD", "bg-amber-500", "Constructive profile; wait for trigger.");
  if (t === 3) return D("HOLD", "bg-amber-500", "Mixed fundamentals and signals.");
  return D("AVOID / REVIEW", "bg-rose-600", "Broad weakness across pillars.");
};

// ==================== PRICE DATA: MODAL ====================
function PriceDataModal({ scrip, price: p, onClose }) {
  const [off, setOff] = useState({});
  const [hov, setHov] = useState(null);
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  const safePrice = p || { pts: [] };
  const name = getVal(scrip, "Name"), ticker = getVal(scrip, "Ticker");
  const target = parseNum(getVal(scrip, "Target price"));
  const a = useMemo(() => analyse(safePrice, target), [safePrice, target]);
  const comp = safePrice.comp, hasComp = Number.isFinite(comp), tier = hasComp ? tierOf(comp) : null;
  const st = useMemo(() => stance(comp, a.score, a.verdict), [comp, a]);
  const hasChart = (safePrice.pts || []).length >= 5;

  return (
    <div className="fixed inset-0 z-[110] bg-navy-900/70 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-4 sm:my-8" onClick={(e) => e.stopPropagation()}>
        <div className="bg-navy-900 text-white px-5 sm:px-7 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">{ticker}</span>
              {safePrice.sub && <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-white/10 text-slate-200">{safePrice.sub}</span>}
              {a.has && <span className="text-[11px] text-slate-400 font-mono">{a.n} sessions · to {fmtDF(a.L.d)}</span>}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-2 tracking-tight">{name}</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-left sm:text-right">
              <div className="text-xs text-slate-400">Overall stance</div>
              <div className={`inline-block mt-1 px-3 py-1 rounded-lg text-sm font-extrabold tracking-wide ${st.cls}`}>{st.label}</div>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition" aria-label="Close">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-6 max-h-[78vh] overflow-y-auto">
          {hasComp ? (
            <div className="border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-4">
              <div className="w-20 h-20 rounded-2xl flex flex-col items-center justify-center text-white" style={{ background: scoreBg(comp) }}>
                <div className="text-2xl font-extrabold font-mono leading-none">{comp.toFixed(1)}</div>
                <div className="text-[9px] uppercase tracking-wider opacity-80 mt-1">Composite</div>
              </div>
              <div className="flex-1 min-w-[220px]">
                <div className="text-sm font-extrabold text-navy-900">{tier.n}</div>
                <div className="text-xs font-mono text-slate-500 mt-0.5">Rank #{Number.isFinite(safePrice.rank) ? safePrice.rank : "—"} of {safePrice.total || "—"}</div>
                <p className="text-sm text-slate-700 mt-1.5">{st.text}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">No composite score or price_data entry found for {ticker} yet.</p>
          )}

          {hasChart && (
            <div className="border border-slate-200 rounded-xl p-3 bg-white">
              <div className="text-xs font-semibold text-slate-600 mb-2">Price History ({safePrice.pts.length} sessions)</div>
              <svg viewBox="0 0 800 220" className="w-full h-auto">
                {(() => {
                  const pts = safePrice.pts;
                  const vals = pts.map((x) => x.v);
                  const lo = Math.min(...vals), hi = Math.max(...vals);
                  const span = hi - lo || 1;
                  const path = pts.map((pt, i) => {
                    const x = 40 + (i / Math.max(1, pts.length - 1)) * 730;
                    const y = 190 - ((pt.v - lo) / span) * 165;
                    return `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
                  }).join(" ");
                  return <path d={path} fill="none" stroke="#2563eb" strokeWidth="2.5" />;
                })()}
              </svg>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PILLARS.map((pl) => {
              const s = safePrice[pl.k];
              return (
                <div key={pl.k} className="border border-slate-200 rounded-xl p-4">
                  <div className="flex justify-between text-sm font-bold text-navy-900">
                    <span>{pl.name} ({pl.w}%)</span>
                    <span className="font-mono">{Number.isFinite(s) ? s.toFixed(1) : "—"}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{pl.why}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== MAIN COMPONENT ====================
function ActiveScanApp() {
  const [rows, setRows] = useState(SAMPLE_DATA);
  const [activeTabName, setActiveTabName] = useState(FALLBACK_SHEET_TAB);
  const [syncStatus, setSyncStatus] = useState("INIT");
  const [syncMessage, setSyncMessage] = useState("Connecting to Google Sheets…");
  const [lastChecked, setLastChecked] = useState("");

  const [sortConfig, setSortConfig] = useState({ key: "Action", dir: "desc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [selectedScrip, setSelectedScrip] = useState(null);
  const [priceMap, setPriceMap] = useState({});
  const [selectedPrice, setSelectedPrice] = useState(null);

  const loadPrices = async () => {
    try {
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEET_ID}/values/${encodeURIComponent(`'${PRICE_TAB_NAME}'!A:AZ`)}?key=${GOOGLE_SHEETS_API_KEY}&valueRenderOption=UNFORMATTED_VALUE`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setPriceMap(parsePriceTab(json.values || []));
    } catch (e) {
      console.warn("price_data not loaded:", e.message);
    }
  };

  const resolveTabName = async () => {
    const metaUrl = `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEET_ID}?fields=sheets.properties(sheetId,title)&key=${GOOGLE_SHEETS_API_KEY}`;
    const res = await fetch(metaUrl, { cache: "no-store" });
    if (!res.ok) return FALLBACK_SHEET_TAB;
    const json = await res.json();
    const match = (json.sheets || []).find((s) => Number(s.properties?.sheetId) === TARGET_GID);
    return match ? match.properties.title : FALLBACK_SHEET_TAB;
  };

  const loadFromSheets = async () => {
    setSyncStatus("INIT");
    setSyncMessage("Resolving sheet tab & loading data…");
    try {
      const tabName = await resolveTabName();
      setActiveTabName(tabName);
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEET_ID}/values/${encodeURIComponent(`'${tabName}'!A:BZ`)}?key=${GOOGLE_SHEETS_API_KEY}&valueRenderOption=FORMATTED_VALUE`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const values = json.values || [];
      if (values.length < 2) throw new Error("Sheet tab is empty or missing rows.");

      const headers = values[0].map(cleanKey);
      const parsed = values.slice(1)
        .filter((r) => Array.isArray(r) && r.some((cell) => cell !== "" && cell != null))
        .map((r) => {
          const obj = {};
          headers.forEach((h, i) => { if (h && i < 66) obj[h] = r[i] ?? ""; });
          obj._sector = String(r[66] ?? "").trim();
          obj._sectorRS = r[67] ?? "";
          obj._sectorLink = String(r[68] ?? "").trim();
          return obj;
        });

      setRows(parsed.length ? parsed : SAMPLE_DATA);
      setSyncStatus("LIVE");
      setSyncMessage(`${parsed.length.toLocaleString("en-IN")} active scan candidates from '${tabName}'`);
    } catch (err) {
      console.warn("Using sample data fallback:", err.message);
      setRows(SAMPLE_DATA);
      setSyncStatus("FALLBACK");
      setSyncMessage(`Showing sample preview (gid ${TARGET_GID}: ${err.message})`);
    }
    setLastChecked(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) + " IST");
  };

  useEffect(() => {
    loadFromSheets();
    loadPrices();
  }, []);

  const sortedRows = useMemo(() => {
    return [...rows].sort((a, b) => {
      if (sortConfig.key === "Score") {
        const sa = parseNum(priceMap[String(getVal(a, "Ticker")).trim()]?.comp);
        const sb = parseNum(priceMap[String(getVal(b, "Ticker")).trim()]?.comp);
        if (!Number.isNaN(sa) && !Number.isNaN(sb)) {
          return sortConfig.dir === "asc" ? sa - sb : sb - sa;
        }
      }
      const av = sortConfig.key === "Action" ? getVal(a, "Market Cap") : a[sortConfig.key];
      const bv = sortConfig.key === "Action" ? getVal(b, "Market Cap") : b[sortConfig.key];
      const an = parseNum(av);
      const bn = parseNum(bv);
      let cmp = 0;
      if (!Number.isNaN(an) && !Number.isNaN(bn)) {
        cmp = an - bn;
      } else {
        cmp = String(av ?? "").localeCompare(String(bv ?? ""));
      }
      return sortConfig.dir === "asc" ? cmp : -cmp;
    });
  }, [rows, priceMap, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = sortedRows.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSort = (key) => {
    setSortConfig((prev) => prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" });
  };
  const sortArrow = (key) => sortConfig.key === key ? (sortConfig.dir === "asc" ? " ↑" : " ↓") : "";

  const badgeCls = syncStatus === "LIVE"
    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
    : syncStatus === "INIT"
    ? "bg-slate-100 text-slate-700 border-slate-300"
    : "bg-amber-50 text-amber-800 border-amber-200";

  return (
    <div className="space-y-5">
      {/* Compact Header Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <h1 className="text-lg sm:text-xl font-extrabold text-navy-900 tracking-tight">Active Scan Candidates</h1>
          <span className={`px-2 py-0.5 rounded border font-mono font-bold text-[11px] uppercase ${badgeCls}`}>
            {syncStatus}
          </span>
          <span className="font-mono text-slate-500">
            {syncMessage}
            {lastChecked ? ` · ${lastChecked}` : ""}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { loadFromSheets(); loadPrices(); }}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 text-xs font-semibold transition"
          >
            Refresh
          </button>
          <a
            href={`https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/edit#gid=${TARGET_GID}`}
            target="_blank"
            rel="noopener"
            className="px-3.5 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition"
          >
            Open Tab ↗
          </a>
        </div>
      </div>

      {/* Listing Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="repo-table w-full text-sm">
            <thead>
              <tr>
                <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Ticker")}>Ticker{sortArrow("Ticker")}</th>
                <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Name")}>Company{sortArrow("Name")}</th>
                <th>Sector</th>
                <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Market Cap")}>Market Cap{sortArrow("Market Cap")}</th>
                <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Close Price")}>Price (₹){sortArrow("Close Price")}</th>
                <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("PE Ratio")}>P/E{sortArrow("PE Ratio")}</th>
                <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("PB Ratio")}>P/B{sortArrow("PB Ratio")}</th>
                <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Percentage Upside")}>Upside %{sortArrow("Percentage Upside")}</th>
                <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Score")}>Score{sortArrow("Score")}</th>
                <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Action")}>Action{sortArrow("Action")}</th>
              </tr>
            </thead>
            <tbody>
              {pagedRows.length > 0 ? pagedRows.map((row, idx) => {
                const ticker = getVal(row, "Ticker");
                const mcap = getVal(row, "Market Cap");
                const cap = getCapCategory(mcap);
                const upside = parseNum(getVal(row, "Percentage Upside"));
                const researchLinks = getResearchLinks(row);
                const pd = priceMap[String(ticker).trim()];
                const signals = extractSignals(row);

                return (
                  <React.Fragment key={`${ticker}-${idx}`}>
                    <tr className="data-row cursor-pointer" onClick={() => setSelectedScrip(row)}>
                      <td className="align-top">
                        <div className="font-mono font-bold text-navy-900 tracking-tight">{ticker}</div>
                        {signals.length > 0 && (
                          <div className="text-[11px] font-medium text-indigo-600 mt-0.5">
                            {signals.length} {signals.length === 1 ? "signal" : "signals"}
                          </div>
                        )}
                      </td>
                      <td className="max-w-[270px] align-top" onClick={(e) => e.stopPropagation()}>
                        <div
                          onClick={() => setSelectedScrip(row)}
                          className="font-semibold text-slate-900 truncate cursor-pointer hover:text-emerald-700 transition"
                          title={getVal(row, "Name")}
                        >
                          {getVal(row, "Name")}
                        </div>
                        {researchLinks.length > 0 && (
                          <div className="chip-row">
                            {researchLinks.map((l) => (
                              <a
                                key={l.short}
                                href={l.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={l.label}
                                className="research-chip"
                              >
                                {l.short}
                              </a>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="text-xs text-slate-600 align-middle" onClick={(e) => e.stopPropagation()}>
                        <div className="max-w-[175px] leading-snug" style={{ whiteSpace: "normal" }}>
                          {row._sector || getVal(row, "Sub-Sector") || "—"}
                        </div>
                      </td>
                      <td className="align-middle">
                        <div className="font-mono font-semibold text-slate-900 tabular-nums">{fmtCr(mcap)}</div>
                        <div className="text-[11px] text-slate-500">{cap}</div>
                      </td>
                      <td className="font-mono font-semibold text-slate-900 tabular-nums">₹{fmtNum(getVal(row, "Close Price"))}</td>
                      <td className="font-mono tabular-nums text-slate-600">{fmtNum(getVal(row, "PE Ratio"))}</td>
                      <td className="font-mono tabular-nums text-slate-600">{fmtNum(getVal(row, "PB Ratio"))}</td>
                      <td className="align-middle">
                        {!Number.isNaN(upside) ? (
                          <span className={`font-mono font-semibold px-2.5 py-0.5 rounded-full text-xs border ${upside >= 0 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
                            {upside >= 0 ? '+' : ''}{upside.toFixed(1)}%
                          </span>
                        ) : "—"}
                      </td>
                      <td className="align-middle" onClick={(e) => e.stopPropagation()}>
                        {pd && Number.isFinite(pd.comp) ? (
                          <button
                            onClick={() => setSelectedPrice({ row, price: pd })}
                            style={{ background: scoreBg(pd.comp) }}
                            title={`Composite score ${pd.comp.toFixed(1)} / 100 · ${tierOf(pd.comp).n}`}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold text-white hover:brightness-110 transition inline-flex items-center gap-2"
                          >
                            <span className="tracking-wide">SCORE</span>
                            <span className="font-mono px-1.5 py-0.5 rounded bg-black/20">{pd.comp.toFixed(1)}</span>
                          </button>
                        ) : (
                          <span className="text-slate-400 font-mono">—</span>
                        )}
                      </td>
                      <td className="align-middle" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setSelectedPrice({ row, price: pd || null })}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition"
                          >
                            Theory
                          </button>
                          <button
                            onClick={() => setSelectedScrip(row)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-navy-900 hover:bg-navy-800 text-white transition"
                          >
                            Detail
                          </button>
                        </div>
                      </td>
                    </tr>
                    <tr className="tags-row">
                      <td colSpan="10">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">SIGNALS:</span>
                          {signals.length > 0 ? signals.map((sig, i) => {
                            const tone =
                              i === 0 ? "bg-indigo-50 text-indigo-700 border-indigo-200" :
                              i === 1 ? "bg-sky-50 text-sky-700 border-sky-200" :
                              i === 2 ? "bg-violet-50 text-violet-700 border-violet-200" :
                              i === 3 ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                              "bg-amber-50 text-amber-700 border-amber-200";
                            return (
                              <span key={`${sig}-${i}`} className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${tone}`}>
                                {sig}
                              </span>
                            );
                          }) : (
                            <span className="text-[11px] text-slate-400">—</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  </React.Fragment>
                );
              }) : (
                <tr>
                  <td colSpan="10" className="text-center text-slate-500 py-10">No matching scan candidates found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-600">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              className="rounded border border-slate-300 bg-white px-2 py-1 font-mono"
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 font-mono">
            <button disabled={safePage <= 1} onClick={() => setPage(1)} className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40">«</button>
            <button disabled={safePage <= 1} onClick={() => setPage(safePage - 1)} className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40">Prev</button>
            <span className="px-3 py-1 text-navy-900 font-semibold">Page {safePage} of {totalPages}</span>
            <button disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)} className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40">Next</button>
            <button disabled={safePage >= totalPages} onClick={() => setPage(totalPages)} className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40">»</button>
          </div>
        </div>
      </div>

      {selectedPrice && (
        <PriceDataModal scrip={selectedPrice.row} price={selectedPrice.price} onClose={() => setSelectedPrice(null)} />
      )}
      <ScripDetailModal scrip={selectedScrip} onClose={() => setSelectedScrip(null)} />
    </div>
  );
}

const mountEl = document.getElementById("scan-results-root");
if (mountEl) {
  ReactDOM.createRoot(mountEl).render(
    <ErrorBoundary>
      <ActiveScanApp />
    </ErrorBoundary>
  );
}const { useState, useEffect, useMemo } = React;

// ==================== CONFIGURATION ====================
const GOOGLE_SHEETS_API_KEY = "AIzaSyA-0LVrsLP5FBNpqVZ-uVJOSnk8Jrgaj3k";
const GOOGLE_SHEET_ID = "1xvahEQrSbfsTWNBGb3RgvXcEUeMZfNrJMnswUSeMBh8";
const TARGET_GID = 495659047;
const FALLBACK_SHEET_TAB = "NSE_Scrips";
const PRICE_TAB_NAME = "price_data";

// ==================== SAMPLE FALLBACK DATA ====================
const SAMPLE_DATA = [
  {
    "Date Screened": "24-Dec-2026",
    "Name": "Indoco Remedies Ltd",
    "Ticker": "INDOCO",
    "Sub-Sector": "Pharmaceuticals",
    "Market Cap": "2,120",
    "Close Price": "231.60",
    "PE Ratio": "-22.97",
    "TTM PE Ratio": "-22.50",
    "Sector PE": "34.20",
    "Forward PE Ratio": "28.40",
    "Dividend Yield": "0.35",
    "Sector Dividend Yield": "0.85",
    "PB Ratio": "2.27",
    "Sector PB": "5.40",
    "Enterprise Value": "2,540",
    "Debt to Equity": "0.42",
    "Earning Power": "8.10",
    "1Y Historical Revenue Growth": "6.20",
    "1Y Forward Revenue Growth": "12.40",
    "Total Revenue": "1,810.00",
    "Net Income": "-92.00",
    "Total revenue (Q)": "455.00",
    "Net Income (Q)": "-18.00",
    "Earnings Per Share": "-10.08",
    "Total Debt": "390.00",
    "Total Equity": "934.00",
    "Free Cash Flow": "44.00",
    "Reserves & Surplus": "740.00",
    "Total Cash Dividend Paid": "8.00",
    "Capital Expenditure": "75.00",
    "Domestic Institutional Holding": "11.20",
    "DII Holding Change – 3M": "0.30",
    "Foreign Institutional Holding": "3.10",
    "FII Holding Change – 3M": "-0.15",
    "Mutual Fund Holding": "7.40",
    "MF Holding Change – 6M": "0.20",
    "Promoter Holding": "54.10",
    "Promoter Holding Change – 3M": "0.00",
    "Pledged Promoter Holdings": "0.00",
    "Retail Investor Holding": "26.40",
    "Insider Trades - 1M Cumulative": "",
    "Bulk Deals - 1M Cumulative": "",
    "Total no. of analysts": "6",
    "No. of analysts with buy reco": "4",
    "Percentage Upside": "6.60",
    "Earnings Quality Rank": "55.00",
    "Delivery Volume": "412,800",
    "37_Total Institutional holding": "14.30",
    "38_Change in Institutional holding 3 M": "0.15",
    "PE Ratio/ TTM PE Ratio": "1.02",
    "PE Ratio / Sector PE": "-0.67",
    "PE Ratio/ Forward PE ratio": "-0.81",
    "PB Ratio/Sector PB": "0.42",
    "Divident Yield / Sector Dividend Yield": "0.41",
    "Target price": "₹247.00",
    "Signals": "s1 Trend Stack, s2 Fresh X-Over, s2b 3D Sustain, s4 Dip-Buy, s5 200EMA Reclaim",
    "Forecast(TV)": "https://in.tradingview.com/symbols/NSE:INDOCO/forecast/",
    "SCREENER": "https://www.screener.in/company/INDOCO#quarters",
    "Trading View chart- custom": "https://in.tradingview.com/chart/c6WF4n2w/?symbol=NSE:INDOCO",
    "Trading View chart": "https://in.tradingview.com/chart/?symbol=NSE:INDOCO",
    "Trading View technicals": "https://in.tradingview.com/symbols/NSE:INDOCO/technicals/",
    "Finology": "https://ticker.finology.in/company/INDOCO",
    "GoogleFin-page": "https://www.google.com/finance/quote/INDOCO:NSE",
    "News": "https://news.google.com/search?q=Indoco Remedies Ltd share price",
    "Ideas": "https://in.tradingview.com/symbols/NSE:INDOCO/ideas/",
    "youtube": "https://www.youtube.com/results?search_query=Indoco Remedies Ltd+ share price"
  }
];

// ==================== HELPERS ====================
const parseNum = (v) => {
  if (v === "" || v == null) return NaN;
  if (typeof v === "number") return Number.isFinite(v) ? v : NaN;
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

const getCapCategory = (mcapVal) => {
  const n = parseNum(mcapVal);
  if (Number.isNaN(n)) return "Unknown";
  if (n >= 50000) return "Large Cap";
  if (n >= 15000) return "Mid Cap";
  if (n >= 5000) return "Small Cap";
  return "Micro Cap";
};

const cleanKey = (k) => String(k ?? "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
const getVal = (row, ...candidates) => {
  if (!row) return "";
  for (const c of candidates) {
    if (row[c] !== undefined && row[c] !== "") return row[c];
  }
  return "";
};

const getResearchLinks = (row) => [
  { short: "Scr", label: "Screener.in", url: getVal(row, "SCREENER") },
  { short: "TV*", label: "TV Chart (Custom)", url: getVal(row, "Trading View chart- custom") },
  { short: "TV", label: "TV Chart", url: getVal(row, "Trading View chart") },
  { short: "Tech", label: "TV Technicals", url: getVal(row, "Trading View technicals") },
  { short: "Fcst", label: "TV Forecast", url: getVal(row, "Forecast(TV)") },
  { short: "Ideas", label: "TV Ideas", url: getVal(row, "Ideas") },
  { short: "GFin", label: "Google Finance", url: getVal(row, "GoogleFin-page") },
  { short: "News", label: "News", url: getVal(row, "News") },
  { short: "YT", label: "YouTube", url: getVal(row, "youtube") },
].filter((l) => l.url && String(l.url).startsWith("http"));

const extractSignals = (row) => {
  if (Array.isArray(row?._signals)) return row._signals;
  const raw = getVal(row, "Signals", "Scan Signals", "Active Signals", "Tags", "Setups");
  if (!raw) return [];
  return String(raw)
    .split(/[|;,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
};

// ==================== ERROR BOUNDARY ====================
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-5 text-sm text-rose-900">
          <div className="font-bold mb-1">Render error in ActiveScanApp</div>
          <pre className="font-mono text-xs whitespace-pre-wrap">{String(this.state.error?.message || this.state.error)}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

// ==================== DETAIL MODAL COMPONENT ====================
function ScripDetailModal({ scrip, onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!scrip) return null;

  const ticker = getVal(scrip, "Ticker");
  const name = getVal(scrip, "Name");
  const subSector = getVal(scrip, "Sub-Sector");
  const mcap = parseNum(getVal(scrip, "Market Cap"));
  const capCat = getCapCategory(mcap);
  const upside = parseNum(getVal(scrip, "Percentage Upside"));
  const buyAnalysts = parseNum(getVal(scrip, "No. of analysts with buy reco"));
  const totalAnalysts = parseNum(getVal(scrip, "Total no. of analysts"));
  const buyPct = !Number.isNaN(buyAnalysts) && !Number.isNaN(totalAnalysts) && totalAnalysts > 0
    ? Math.round((buyAnalysts / totalAnalysts) * 100) : null;

  const MetricCard = ({ label, value, sub, tone }) => (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</div>
      <div className={`text-sm sm:text-base font-extrabold font-mono mt-0.5 tabular-nums ${tone === 'pos' ? 'text-emerald-700' : tone === 'neg' ? 'text-rose-700' : 'text-navy-900'}`}>{value}</div>
      {sub && <div className="text-[11px] text-slate-500 mt-0.5">{sub}</div>}
    </div>
  );

  const extLinks = getResearchLinks(scrip);

  return (
    <div className="fixed inset-0 z-[100] bg-navy-900/70 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-4 sm:my-8" onClick={(e) => e.stopPropagation()}>
        <div className="bg-navy-900 text-white px-5 sm:px-7 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">{ticker}</span>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-white/10 text-slate-200">{capCat}</span>
              <span className="text-[11px] text-slate-400 font-mono">Screened: {getVal(scrip, "Date Screened") || "—"}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-2 tracking-tight">{name}</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">{subSector}</p>
          </div>
          <div className="flex items-center gap-4 self-start sm:self-center">
            <div className="text-left sm:text-right">
              <div className="text-xs text-slate-400">Close Price</div>
              <div className="text-2xl font-extrabold font-mono tabular-nums">₹{fmtNum(getVal(scrip, "Close Price"))}</div>
              <div className={`text-xs font-mono font-semibold ${upside >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                Target: {getVal(scrip, "Target price") || "—"} ({!Number.isNaN(upside) ? `${upside >= 0 ? '+' : ''}${upside.toFixed(1)}%` : "—"})
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition" aria-label="Close">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-6 max-h-[75vh] overflow-y-auto">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">1. Valuation &amp; Sector-Relative Ratios</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
              <MetricCard label="Market Cap" value={fmtCr(mcap)} />
              <MetricCard label="Enterprise Value" value={fmtCr(getVal(scrip, "Enterprise Value"))} />
              <MetricCard label="P/E Ratio" value={fmtNum(getVal(scrip, "PE Ratio"))} sub={`Sector: ${fmtNum(getVal(scrip, "Sector PE"))}`} />
              <MetricCard label="TTM / Fwd P/E" value={`${fmtNum(getVal(scrip, "TTM PE Ratio"))} / ${fmtNum(getVal(scrip, "Forward PE Ratio"))}`} />
              <MetricCard label="P/B Ratio" value={fmtNum(getVal(scrip, "PB Ratio"))} sub={`Sector: ${fmtNum(getVal(scrip, "Sector PB"))}`} />
              <MetricCard label="Dividend Yield" value={`${fmtNum(getVal(scrip, "Dividend Yield"))}%`} sub={`Sector: ${fmtNum(getVal(scrip, "Sector Dividend Yield"))}%`} />
              <MetricCard label="PE / TTM PE" value={fmtNum(getVal(scrip, "PE Ratio/ TTM PE Ratio"))} />
              <MetricCard label="PE / Sector PE" value={fmtNum(getVal(scrip, "PE Ratio / Sector PE"))} tone={parseNum(getVal(scrip, "PE Ratio / Sector PE")) <= 1 ? 'pos' : ''} />
              <MetricCard label="PE / Fwd PE" value={fmtNum(getVal(scrip, "PE Ratio/ Forward PE ratio"))} />
              <MetricCard label="PB / Sector PB" value={fmtNum(getVal(scrip, "PB Ratio/Sector PB"))} />
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">2. Financials, Growth &amp; Cash Flow (₹ Cr)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
              <MetricCard label="Total Revenue (FY)" value={fmtNum(getVal(scrip, "Total Revenue"), 0)} sub={`Qtr: ${fmtNum(getVal(scrip, "Total revenue (Q)"), 0)}`} />
              <MetricCard label="Net Income (FY)" value={fmtNum(getVal(scrip, "Net Income"), 0)} sub={`Qtr: ${fmtNum(getVal(scrip, "Net Income (Q)"), 0)}`} />
              <MetricCard label="EPS (₹)" value={`₹${fmtNum(getVal(scrip, "Earnings Per Share"))}`} sub={`Earning Power: ${fmtNum(getVal(scrip, "Earning Power"))}%`} />
              <MetricCard label="1Y Hist Rev Gr." value={`${fmtNum(getVal(scrip, "1Y Historical Revenue Growth"))}%`} tone={parseNum(getVal(scrip, "1Y Historical Revenue Growth")) >= 0 ? 'pos' : 'neg'} />
              <MetricCard label="1Y Fwd Rev Gr." value={`${fmtNum(getVal(scrip, "1Y Forward Revenue Growth"))}%`} tone={parseNum(getVal(scrip, "1Y Forward Revenue Growth")) >= 0 ? 'pos' : 'neg'} />
              <MetricCard label="Free Cash Flow" value={fmtNum(getVal(scrip, "Free Cash Flow"), 0)} tone={parseNum(getVal(scrip, "Free Cash Flow")) >= 0 ? 'pos' : 'neg'} />
              <MetricCard label="Total Debt" value={fmtNum(getVal(scrip, "Total Debt"), 0)} sub={`D/E: ${fmtNum(getVal(scrip, "Debt to Equity"))}`} />
              <MetricCard label="Total Equity" value={fmtNum(getVal(scrip, "Total Equity"), 0)} sub={`Reserves: ${fmtNum(getVal(scrip, "Reserves & Surplus"), 0)}`} />
              <MetricCard label="CapEx" value={fmtNum(getVal(scrip, "Capital Expenditure"), 0)} />
              <MetricCard label="Cash Div Paid" value={fmtNum(getVal(scrip, "Total Cash Dividend Paid"), 0)} />
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">3. Shareholding &amp; Smart Money</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
              <MetricCard label="Promoter Holding" value={`${fmtNum(getVal(scrip, "Promoter Holding"))}%`} sub={`3M Chg: ${fmtNum(getVal(scrip, "Promoter Holding Change – 3M"))}%`} />
              <MetricCard label="Pledged Promoter" value={`${fmtNum(getVal(scrip, "Pledged Promoter Holdings"))}%`} tone={parseNum(getVal(scrip, "Pledged Promoter Holdings")) > 0 ? 'neg' : 'pos'} />
              <MetricCard label="DII Holding" value={`${fmtNum(getVal(scrip, "Domestic Institutional Holding"))}%`} sub={`3M Chg: ${fmtNum(getVal(scrip, "DII Holding Change – 3M"))}%`} />
              <MetricCard label="FII Holding" value={`${fmtNum(getVal(scrip, "Foreign Institutional Holding"))}%`} sub={`3M Chg: ${fmtNum(getVal(scrip, "FII Holding Change – 3M"))}%`} />
              <MetricCard label="Mutual Fund" value={`${fmtNum(getVal(scrip, "Mutual Fund Holding"))}%`} sub={`6M Chg: ${fmtNum(getVal(scrip, "MF Holding Change – 6M"))}%`} />
              <MetricCard label="Total Inst. (37)" value={`${fmtNum(getVal(scrip, "37_Total Institutional holding"))}%`} sub={`3M Chg: ${fmtNum(getVal(scrip, "38_Change in Institutional holding 3 M"))}%`} />
              <MetricCard label="Retail Holding" value={`${fmtNum(getVal(scrip, "Retail Investor Holding"))}%`} />
              <MetricCard label="Delivery Volume" value={fmtNum(getVal(scrip, "Delivery Volume"), 0)} />
              <MetricCard label="Insider Trades 1M" value={getVal(scrip, "Insider Trades - 1M Cumulative") || "—"} />
              <MetricCard label="Bulk Deals 1M" value={getVal(scrip, "Bulk Deals - 1M Cumulative") || "—"} />
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">4. Analyst Consensus &amp; Quality</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MetricCard label="Analyst Coverage" value={`${getVal(scrip, "No. of analysts with buy reco") || "—"} / ${getVal(scrip, "Total no. of analysts") || "—"}`} sub={buyPct !== null ? `${buyPct}% Buy Consensus` : "Buy / Total"} tone={buyPct >= 70 ? 'pos' : ''} />
              <MetricCard label="Target Price" value={getVal(scrip, "Target price") || "—"} />
              <MetricCard label="Upside %" value={!Number.isNaN(upside) ? `${upside >= 0 ? '+' : ''}${upside.toFixed(2)}%` : "—"} tone={upside >= 0 ? 'pos' : 'neg'} />
              <MetricCard label="Earnings Quality Rank" value={fmtNum(getVal(scrip, "Earnings Quality Rank"))} />
            </div>
          </div>

          {extLinks.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">5. External Research Links</h3>
              <div className="flex flex-wrap gap-2">
                {extLinks.map((l) => (
                  <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-navy-900 hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-800 transition inline-flex items-center gap-1">
                    {l.label} <span>↗</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==================== PRICE DATA: PARSING ====================
const MONTHS = { jan:0, feb:1, mar:2, apr:3, may:4, jun:5, jul:6, aug:7, sep:8, oct:9, nov:10, dec:11 };
const serialToDate = (n) => new Date(Date.UTC(1899, 11, 30) + n * 86400000);
const parseSheetDate = (v, refYear) => {
  if (v === "" || v == null) return null;
  if (typeof v === "number") return v > 20000 ? serialToDate(v) : null;
  const m = String(v).trim().match(/^(\d{1,2})[-\s/]([A-Za-z]{3})[a-z]*(?:[-\s/](\d{2,4}))?$/);
  if (!m) return null;
  const mon = MONTHS[m[2].toLowerCase()];
  if (mon === undefined) return null;
  let y = m[3] ? Number(m[3]) : refYear;
  if (y < 100) y += 2000;
  return new Date(Date.UTC(y, mon, Number(m[1])));
};
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const fmtD = (d) => d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", timeZone: "UTC" });
const fmtDF = (d) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const pctS = (n, d = 1) => Number.isFinite(n) ? `${n >= 0 ? "+" : ""}${n.toFixed(d)}%` : "—";
const inr = (n) => `₹${fmtNum(n)}`;

const scoreHue = (s) => {
  const k = [[0, 0], [45, 30], [60, 70], [75, 110], [100, 130]];
  const x = Math.max(0, Math.min(100, s));
  for (let i = 1; i < k.length; i++)
    if (x <= k[i][0]) return k[i - 1][1] + ((k[i][1] - k[i - 1][1]) * (x - k[i - 1][0])) / (k[i][0] - k[i - 1][0]);
  return 130;
};
const scoreBg = (s) => Number.isFinite(s) ? `hsl(${scoreHue(s).toFixed(0)}, 66%, 34%)` : "#475569";
const TIERS = [
  { min: 75, t: 1, n: "Tier 1 · High Conviction" },
  { min: 60, t: 2, n: "Tier 2 · Constructive / Watchlist" },
  { min: 45, t: 3, n: "Tier 3 · Neutral / Mixed" },
  { min: -Infinity, t: 4, n: "Tier 4 · Weak / Avoid" },
];
const tierOf = (s) => TIERS.find((x) => s >= x.min) || TIERS[3];

const parsePriceTab = (values) => {
  if (!Array.isArray(values) || !values.length) return {};
  const hi = values.findIndex((r) => Array.isArray(r) && r.slice(0, 3).some((c) => String(c ?? "").trim().toLowerCase() === "21dhigh"));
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
    if (d && d.getTime() > now.getTime() + 7 * 864e5)
      d = new Date(Date.UTC(d.getUTCFullYear() - 1, d.getUTCMonth(), d.getUTCDate()));
    if (d) dateCols.push({ i, d });
  });
  dateCols.sort((a, b) => a.d - b.d);
  const map = {};
  values.slice(hi + 1).forEach((r) => {
    if (!Array.isArray(r)) return;
    const t = String(r[0] ?? "").trim();
    if (!t) return;
    const g = (k) => (C[k] < 0 ? NaN : parseNum(r[C[k]]));
    const raw = dateCols.map(({ i, d }) => ({ d, v: parseNum(r[i]) })).filter((x) => Number.isFinite(x.v) && x.v > 0);
    let pts = [];
    if (raw.length >= 5) {
      const m = med(raw.map((x) => x.v));
      pts = raw.filter((x) => x.v > m / 3 && x.v < m * 3);
    }
    const e = {
      high21: parseNum(r[1]), low21: parseNum(r[2]), avg21: parseNum(r[3]), avg9: parseNum(r[4]),
      high52: parseNum(r[5]), high52Date: parseSheetDate(r[6], now.getFullYear()),
      pts, dropped: pts.length ? dateCols.length - pts.length : 0,
      sub: C.sub < 0 ? "" : String(r[C.sub] ?? ""),
      closeVs21: g("closeVs21"), emaVs21: g("emaVs21"), dist52: g("dist52"), rangePos: g("rangePos"), ret1m: g("ret1m"),
      rs: g("rs"), buyRatio: g("buyRatio"), fcfEv: g("fcfEv"), upCap: g("upCap"), pledge: g("pledge"),
      sq: g("sq"), sv: g("sv"), sg: g("sg"), si: g("si"), sm: g("sm"), comp: g("comp"), rank: g("rank"),
    };
    if (pts.length >= 5 || Number.isFinite(e.comp)) map[t] = e;
  });

  const nifty = map["NIFTY_50"] || map["NIFTY50"] || map["NIFTY"];
  Object.values(map).forEach((e) => {
    if (!e.pts.length || !Number.isFinite(e.avg21) || !Number.isFinite(e.high52) || e.high21 === e.low21) return;
    const first = e.pts[0], latest = e.pts[e.pts.length - 1];
    e.closeVs21 = latest.v / e.avg21 - 1;
    e.dist52 = latest.v / e.high52 - 1;
    e.rangePos = (latest.v - e.low21) / (e.high21 - e.low21);
    e.ret1m = latest.v / first.v - 1;
    const n = nifty ? nifty.pts.filter((x) => x.d >= first.d && x.d <= latest.d) : [];
    e.rs = n.length >= 2 ? e.ret1m - (n[n.length - 1].v / n[0].v - 1) : NaN;
  });

  const total = Object.values(map).filter((e) => Number.isFinite(e.comp)).length;
  Object.values(map).forEach((e) => { e.total = total; });
  return map;
};

// ==================== PRICE DATA: FIVE-PILLAR MODEL ====================
const PILLARS = [
  { k: "sq", name: "Quality", w: 25, peer: "sub-sector peers",
    why: "Separates durable, cash-generating businesses from profits propped up by accruals or leverage.",
    subs: [
      { n: "Earnings Quality Rank", w: 10, v: (s) => fmtNum(getVal(s, "Earnings Quality Rank"), 0), why: "Cash-backed, repeatable earnings are less likely to be revised down." },
      { n: "Earning Power", w: 7.5, v: (s) => `${fmtNum(getVal(s, "Earning Power"))}%`, why: "Operating return on capital; shows pricing power and cost discipline." },
      { n: "FCF / Enterprise Value", w: 7.5, v: (s, p) => pctS(p.fcfEv * 100, 2).replace("+", ""), why: "The real cash yield after capex. Negative means the business is consuming cash." },
    ] },
  { k: "sv", name: "Valuation", w: 20, peer: "sub-sector peers",
    why: "Is the price attractive versus peers and versus its own forward earnings?",
    subs: [
      { n: "PE ÷ Sector PE", w: 8, v: (s) => `${fmtNum(getVal(s, "PE Ratio / Sector PE"))}×`, why: "Below 1 means cheaper than peers." },
      { n: "PE ÷ Forward PE", w: 7, v: (s) => `${fmtNum(getVal(s, "PE Ratio/ Forward PE ratio"))}×`, why: "Above 1× means forward earnings are expected to grow." },
      { n: "PB ÷ Sector PB", w: 5, v: (s) => `${fmtNum(getVal(s, "PB Ratio/Sector PB"))}×`, why: "Book-value cushion versus peers." },
    ] },
  { k: "sg", name: "Growth", w: 20, peer: "sub-sector peers",
    why: "Top-line momentum. Forward growth is weighted higher.",
    subs: [
      { n: "1Y Forward Revenue Growth", w: 12, v: (s) => `${fmtNum(getVal(s, "1Y Forward Revenue Growth"))}%`, why: "Primary growth input." },
      { n: "1Y Historical Revenue Growth", w: 8, v: (s) => `${fmtNum(getVal(s, "1Y Historical Revenue Growth"))}%`, why: "Delivered growth check." },
    ] },
  { k: "si", name: "Institutional & Governance", w: 20, peer: "sub-sector peers",
    why: "Tracks smart-money accumulation trends and promoter pledging.",
    subs: [
      { n: "DII Holding Change · 3M", w: 6, v: (s) => `${fmtNum(getVal(s, "DII Holding Change – 3M"))} pp`, why: "Domestic institutional trend." },
      { n: "FII Holding Change · 3M", w: 6, v: (s) => `${fmtNum(getVal(s, "FII Holding Change – 3M"))} pp`, why: "Foreign institutional trend." },
      { n: "MF Holding Change · 6M", w: 4, v: (s) => `${fmtNum(getVal(s, "MF Holding Change – 6M"))} pp`, why: "Mutual fund trend." },
      { n: "Pledged Promoter %", w: 4, v: (s, p) => `${fmtNum(getVal(s, "Pledged Promoter Holdings"))}%${Number.isFinite(p.pledge) ? ` · penalty ${p.pledge.toFixed(2)}` : ""}`, why: "Governance risk check." },
    ] },
  { k: "sm", name: "Momentum & Consensus", w: 15, peer: "your watchlist",
    why: "Short-term price strength blended with Street conviction.",
    subs: [
      { n: "RS vs NIFTY · 1M", w: 4.5, v: (s, p) => pctS(p.rs * 100), why: "Relative strength vs NIFTY." },
      { n: "Close vs 21-day average", w: 3, v: (s, p) => pctS(p.closeVs21 * 100), why: "Short-term trend support." },
      { n: "Distance from 52W high", w: 2.25, v: (s, p) => pctS(p.dist52 * 100), why: "Proximity to yearly high." },
      { n: "Adjusted Buy ratio", w: 3, v: (s, p) => Number.isFinite(p.buyRatio) ? `${(p.buyRatio * 100).toFixed(0)}%` : "—", why: "Analyst buy ratio." },
      { n: "Upside to target (capped)", w: 2.25, v: (s, p) => pctS(p.upCap), why: "Headroom to target." },
    ] },
];

// ==================== PRICE DATA: ANALYSIS ====================
const analyse = (p, target) => {
  const pts = p?.pts || [], has = pts.length >= 2;
  const L = has ? pts[pts.length - 1] : null, F = has ? pts[0] : null, last = has ? L.v : NaN;
  const pct = (x, y) => (x / y - 1) * 100;
  const sh = (v, c) => (Number.isFinite(v) ? v * 100 : c);
  const vs21 = sh(p?.closeVs21, pct(last, p?.avg21));
  const vs9 = pct(last, p?.avg9);
  const ma = sh(p?.emaVs21, pct(p?.avg9, p?.avg21));
  const fromHigh = sh(p?.dist52, pct(last, p?.high52));
  const range = sh(p?.rangePos, p?.high21 > p?.low21 ? ((last - p.low21) / (p.high21 - p.low21)) * 100 : 50);
  const upside = Number.isFinite(p?.upCap) ? p.upCap : Number.isFinite(target) && has ? pct(target, last) : NaN;
  const upsideRaw = Number.isFinite(target) && has ? pct(target, last) : NaN;
  const daysSince = has && p?.high52Date ? Math.round((L.d - p.high52Date) / 864e5) : null;
  let vol = NaN, move = NaN;
  if (has) {
    const r = pts.slice(1).map((x, i) => Math.log(x.v / pts[i].v));
    const mu = r.reduce((s, x) => s + x, 0) / r.length;
    vol = Math.sqrt(r.reduce((s, x) => s + (x - mu) ** 2, 0) / Math.max(1, r.length - 1)) * 100;
    move = pct(last, F.v);
  }
  const ret1m = sh(p?.ret1m, move), rs = sh(p?.rs, NaN);
  const checks = [
    { t: "Price vs 21-day average", s: vs21 > 0.5 ? 1 : vs21 < -0.5 ? -1 : 0, d: `${pctS(vs21)} vs ${inr(p?.avg21)}` },
    { t: "9-day EMA vs 21-day average", s: ma > 0.5 ? 1 : ma < -0.5 ? -1 : 0, d: `${pctS(ma)} (momentum)` },
    { t: "Position in 21-day range", s: range >= 66 ? 1 : range <= 33 ? -1 : 0, d: `${Number.isFinite(range) ? range.toFixed(0) : "—"}% of the band` },
    { t: "Distance from 52-week high", s: fromHigh >= -7 ? 1 : fromHigh <= -20 ? -1 : 0, d: `${pctS(fromHigh)} from ${inr(p?.high52)}` },
    { t: "Target upside (capped)", s: upside >= 10 ? 1 : upside < 0 ? -1 : 0, d: Number.isFinite(upside) ? pctS(upside) : "No target available" },
  ];
  const score = checks.reduce((s, c) => s + c.s, 0);
  const verdict =
    score >= 4 ? { label: "STRONG BUY", cls: "bg-emerald-600" } :
    score >= 2 ? { label: "BUY", cls: "bg-emerald-500" } :
    score >= -1 ? { label: "HOLD", cls: "bg-amber-500" } :
    score >= -3 ? { label: "REDUCE", cls: "bg-orange-500" } :
                  { label: "SELL", cls: "bg-rose-600" };
  return { has, last, L, F, vs21, vs9, ma, fromHigh, daysSince, range, upside, upsideRaw, vol, move, ret1m, rs, checks, score, verdict, n: pts.length };
};

const stance = (comp, ts, tv) => {
  const D = (label, cls, text) => ({ label, cls, text });
  if (!Number.isFinite(comp)) return D(tv.label, tv.cls, "Based on price action only. No composite score is available for this scrip.");
  const t = tierOf(comp).t;
  if (t === 1) return ts >= -1 ? D("BUY", "bg-emerald-600", "High-conviction alignment.") : D("BUY ON DIPS", "bg-emerald-500", "Strong fundamentals; soft tape.");
  if (t === 2) return ts >= 2 ? D("BUY", "bg-emerald-500", "Constructive profile with price confirmation.") : D("HOLD", "bg-amber-500", "Constructive profile; wait for trigger.");
  if (t === 3) return D("HOLD", "bg-amber-500", "Mixed fundamentals and signals.");
  return D("AVOID / REVIEW", "bg-rose-600", "Broad weakness across pillars.");
};

// ==================== PRICE DATA: MODAL ====================
function PriceDataModal({ scrip, price: p, onClose }) {
  const [off, setOff] = useState({});
  const [hov, setHov] = useState(null);
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  const safePrice = p || { pts: [] };
  const name = getVal(scrip, "Name"), ticker = getVal(scrip, "Ticker");
  const target = parseNum(getVal(scrip, "Target price"));
  const a = useMemo(() => analyse(safePrice, target), [safePrice, target]);
  const comp = safePrice.comp, hasComp = Number.isFinite(comp), tier = hasComp ? tierOf(comp) : null;
  const st = useMemo(() => stance(comp, a.score, a.verdict), [comp, a]);
  const hasChart = (safePrice.pts || []).length >= 5;

  return (
    <div className="fixed inset-0 z-[110] bg-navy-900/70 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-4 sm:my-8" onClick={(e) => e.stopPropagation()}>
        <div className="bg-navy-900 text-white px-5 sm:px-7 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">{ticker}</span>
              {safePrice.sub && <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-white/10 text-slate-200">{safePrice.sub}</span>}
              {a.has && <span className="text-[11px] text-slate-400 font-mono">{a.n} sessions · to {fmtDF(a.L.d)}</span>}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-2 tracking-tight">{name}</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-left sm:text-right">
              <div className="text-xs text-slate-400">Overall stance</div>
              <div className={`inline-block mt-1 px-3 py-1 rounded-lg text-sm font-extrabold tracking-wide ${st.cls}`}>{st.label}</div>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition" aria-label="Close">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-6 max-h-[78vh] overflow-y-auto">
          {hasComp ? (
            <div className="border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-4">
              <div className="w-20 h-20 rounded-2xl flex flex-col items-center justify-center text-white" style={{ background: scoreBg(comp) }}>
                <div className="text-2xl font-extrabold font-mono leading-none">{comp.toFixed(1)}</div>
                <div className="text-[9px] uppercase tracking-wider opacity-80 mt-1">Composite</div>
              </div>
              <div className="flex-1 min-w-[220px]">
                <div className="text-sm font-extrabold text-navy-900">{tier.n}</div>
                <div className="text-xs font-mono text-slate-500 mt-0.5">Rank #{Number.isFinite(safePrice.rank) ? safePrice.rank : "—"} of {safePrice.total || "—"}</div>
                <p className="text-sm text-slate-700 mt-1.5">{st.text}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">No composite score or price_data entry found for {ticker} yet.</p>
          )}

          {hasChart && (
            <div className="border border-slate-200 rounded-xl p-3 bg-white">
              <div className="text-xs font-semibold text-slate-600 mb-2">Price History ({safePrice.pts.length} sessions)</div>
              <svg viewBox="0 0 800 220" className="w-full h-auto">
                {(() => {
                  const pts = safePrice.pts;
                  const vals = pts.map((x) => x.v);
                  const lo = Math.min(...vals), hi = Math.max(...vals);
                  const span = hi - lo || 1;
                  const path = pts.map((pt, i) => {
                    const x = 40 + (i / Math.max(1, pts.length - 1)) * 730;
                    const y = 190 - ((pt.v - lo) / span) * 165;
                    return `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
                  }).join(" ");
                  return <path d={path} fill="none" stroke="#2563eb" strokeWidth="2.5" />;
                })()}
              </svg>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PILLARS.map((pl) => {
              const s = safePrice[pl.k];
              return (
                <div key={pl.k} className="border border-slate-200 rounded-xl p-4">
                  <div className="flex justify-between text-sm font-bold text-navy-900">
                    <span>{pl.name} ({pl.w}%)</span>
                    <span className="font-mono">{Number.isFinite(s) ? s.toFixed(1) : "—"}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{pl.why}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== MAIN COMPONENT ====================
function ActiveScanApp() {
  const [rows, setRows] = useState(SAMPLE_DATA);
  const [activeTabName, setActiveTabName] = useState(FALLBACK_SHEET_TAB);
  const [syncStatus, setSyncStatus] = useState("INIT");
  const [syncMessage, setSyncMessage] = useState("Connecting to Google Sheets…");
  const [lastChecked, setLastChecked] = useState("");

  const [sortConfig, setSortConfig] = useState({ key: "Action", dir: "desc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [selectedScrip, setSelectedScrip] = useState(null);
  const [priceMap, setPriceMap] = useState({});
  const [selectedPrice, setSelectedPrice] = useState(null);

  const loadPrices = async () => {
    try {
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEET_ID}/values/${encodeURIComponent(`'${PRICE_TAB_NAME}'!A:AZ`)}?key=${GOOGLE_SHEETS_API_KEY}&valueRenderOption=UNFORMATTED_VALUE`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setPriceMap(parsePriceTab(json.values || []));
    } catch (e) {
      console.warn("price_data not loaded:", e.message);
    }
  };

  const resolveTabName = async () => {
    const metaUrl = `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEET_ID}?fields=sheets.properties(sheetId,title)&key=${GOOGLE_SHEETS_API_KEY}`;
    const res = await fetch(metaUrl, { cache: "no-store" });
    if (!res.ok) return FALLBACK_SHEET_TAB;
    const json = await res.json();
    const match = (json.sheets || []).find((s) => Number(s.properties?.sheetId) === TARGET_GID);
    return match ? match.properties.title : FALLBACK_SHEET_TAB;
  };

  const loadFromSheets = async () => {
    setSyncStatus("INIT");
    setSyncMessage("Resolving sheet tab & loading data…");
    try {
      const tabName = await resolveTabName();
      setActiveTabName(tabName);
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEET_ID}/values/${encodeURIComponent(`'${tabName}'!A:BZ`)}?key=${GOOGLE_SHEETS_API_KEY}&valueRenderOption=FORMATTED_VALUE`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const values = json.values || [];
      if (values.length < 2) throw new Error("Sheet tab is empty or missing rows.");

      const headers = values[0].map(cleanKey);
      const parsed = values.slice(1)
        .filter((r) => Array.isArray(r) && r.some((cell) => cell !== "" && cell != null))
        .map((r) => {
          const obj = {};
          headers.forEach((h, i) => { if (h && i < 66) obj[h] = r[i] ?? ""; });
          obj._sector = String(r[66] ?? "").trim();
          obj._sectorRS = r[67] ?? "";
          obj._sectorLink = String(r[68] ?? "").trim();
          return obj;
        });

      setRows(parsed.length ? parsed : SAMPLE_DATA);
      setSyncStatus("LIVE");
      setSyncMessage(`${parsed.length.toLocaleString("en-IN")} active scan candidates from '${tabName}'`);
    } catch (err) {
      console.warn("Using sample data fallback:", err.message);
      setRows(SAMPLE_DATA);
      setSyncStatus("FALLBACK");
      setSyncMessage(`Showing sample preview (gid ${TARGET_GID}: ${err.message})`);
    }
    setLastChecked(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) + " IST");
  };

  useEffect(() => {
    loadFromSheets();
    loadPrices();
  }, []);

  const sortedRows = useMemo(() => {
    return [...rows].sort((a, b) => {
      if (sortConfig.key === "Score") {
        const sa = parseNum(priceMap[String(getVal(a, "Ticker")).trim()]?.comp);
        const sb = parseNum(priceMap[String(getVal(b, "Ticker")).trim()]?.comp);
        if (!Number.isNaN(sa) && !Number.isNaN(sb)) {
          return sortConfig.dir === "asc" ? sa - sb : sb - sa;
        }
      }
      const av = sortConfig.key === "Action" ? getVal(a, "Market Cap") : a[sortConfig.key];
      const bv = sortConfig.key === "Action" ? getVal(b, "Market Cap") : b[sortConfig.key];
      const an = parseNum(av);
      const bn = parseNum(bv);
      let cmp = 0;
      if (!Number.isNaN(an) && !Number.isNaN(bn)) {
        cmp = an - bn;
      } else {
        cmp = String(av ?? "").localeCompare(String(bv ?? ""));
      }
      return sortConfig.dir === "asc" ? cmp : -cmp;
    });
  }, [rows, priceMap, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = sortedRows.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSort = (key) => {
    setSortConfig((prev) => prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" });
  };
  const sortArrow = (key) => sortConfig.key === key ? (sortConfig.dir === "asc" ? " ↑" : " ↓") : "";

  const badgeCls = syncStatus === "LIVE"
    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
    : syncStatus === "INIT"
    ? "bg-slate-100 text-slate-700 border-slate-300"
    : "bg-amber-50 text-amber-800 border-amber-200";

  return (
    <div className="space-y-5">
      {/* Compact Header Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <h1 className="text-lg sm:text-xl font-extrabold text-navy-900 tracking-tight">Active Scan Candidates</h1>
          <span className={`px-2 py-0.5 rounded border font-mono font-bold text-[11px] uppercase ${badgeCls}`}>
            {syncStatus}
          </span>
          <span className="font-mono text-slate-500">
            {syncMessage}
            {lastChecked ? ` · ${lastChecked}` : ""}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { loadFromSheets(); loadPrices(); }}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 text-xs font-semibold transition"
          >
            Refresh
          </button>
          <a
            href={`https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/edit#gid=${TARGET_GID}`}
            target="_blank"
            rel="noopener"
            className="px-3.5 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition"
          >
            Open Tab ↗
          </a>
        </div>
      </div>

      {/* Listing Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="repo-table w-full text-sm">
            <thead>
              <tr>
                <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Ticker")}>Ticker{sortArrow("Ticker")}</th>
                <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Name")}>Company{sortArrow("Name")}</th>
                <th>Sector</th>
                <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Market Cap")}>Market Cap{sortArrow("Market Cap")}</th>
                <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Close Price")}>Price (₹){sortArrow("Close Price")}</th>
                <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("PE Ratio")}>P/E{sortArrow("PE Ratio")}</th>
                <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("PB Ratio")}>P/B{sortArrow("PB Ratio")}</th>
                <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Percentage Upside")}>Upside %{sortArrow("Percentage Upside")}</th>
                <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Score")}>Score{sortArrow("Score")}</th>
                <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Action")}>Action{sortArrow("Action")}</th>
              </tr>
            </thead>
            <tbody>
              {pagedRows.length > 0 ? pagedRows.map((row, idx) => {
                const ticker = getVal(row, "Ticker");
                const mcap = getVal(row, "Market Cap");
                const cap = getCapCategory(mcap);
                const upside = parseNum(getVal(row, "Percentage Upside"));
                const researchLinks = getResearchLinks(row);
                const pd = priceMap[String(ticker).trim()];
                const signals = extractSignals(row);

                return (
                  <React.Fragment key={`${ticker}-${idx}`}>
                    <tr className="data-row cursor-pointer" onClick={() => setSelectedScrip(row)}>
                      <td className="align-top">
                        <div className="font-mono font-bold text-navy-900 tracking-tight">{ticker}</div>
                        {signals.length > 0 && (
                          <div className="text-[11px] font-medium text-indigo-600 mt-0.5">
                            {signals.length} {signals.length === 1 ? "signal" : "signals"}
                          </div>
                        )}
                      </td>
                      <td className="max-w-[270px] align-top" onClick={(e) => e.stopPropagation()}>
                        <div
                          onClick={() => setSelectedScrip(row)}
                          className="font-semibold text-slate-900 truncate cursor-pointer hover:text-emerald-700 transition"
                          title={getVal(row, "Name")}
                        >
                          {getVal(row, "Name")}
                        </div>
                        {researchLinks.length > 0 && (
                          <div className="chip-row">
                            {researchLinks.map((l) => (
                              <a
                                key={l.short}
                                href={l.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={l.label}
                                className="research-chip"
                              >
                                {l.short}
                              </a>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="text-xs text-slate-600 align-middle" onClick={(e) => e.stopPropagation()}>
                        <div className="max-w-[175px] leading-snug" style={{ whiteSpace: "normal" }}>
                          {row._sector || getVal(row, "Sub-Sector") || "—"}
                        </div>
                      </td>
                      <td className="align-middle">
                        <div className="font-mono font-semibold text-slate-900 tabular-nums">{fmtCr(mcap)}</div>
                        <div className="text-[11px] text-slate-500">{cap}</div>
                      </td>
                      <td className="font-mono font-semibold text-slate-900 tabular-nums">₹{fmtNum(getVal(row, "Close Price"))}</td>
                      <td className="font-mono tabular-nums text-slate-600">{fmtNum(getVal(row, "PE Ratio"))}</td>
                      <td className="font-mono tabular-nums text-slate-600">{fmtNum(getVal(row, "PB Ratio"))}</td>
                      <td className="align-middle">
                        {!Number.isNaN(upside) ? (
                          <span className={`font-mono font-semibold px-2.5 py-0.5 rounded-full text-xs border ${upside >= 0 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
                            {upside >= 0 ? '+' : ''}{upside.toFixed(1)}%
                          </span>
                        ) : "—"}
                      </td>
                      <td className="align-middle" onClick={(e) => e.stopPropagation()}>
                        {pd && Number.isFinite(pd.comp) ? (
                          <button
                            onClick={() => setSelectedPrice({ row, price: pd })}
                            style={{ background: scoreBg(pd.comp) }}
                            title={`Composite score ${pd.comp.toFixed(1)} / 100 · ${tierOf(pd.comp).n}`}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold text-white hover:brightness-110 transition inline-flex items-center gap-2"
                          >
                            <span className="tracking-wide">SCORE</span>
                            <span className="font-mono px-1.5 py-0.5 rounded bg-black/20">{pd.comp.toFixed(1)}</span>
                          </button>
                        ) : (
                          <span className="text-slate-400 font-mono">—</span>
                        )}
                      </td>
                      <td className="align-middle" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setSelectedPrice({ row, price: pd || null })}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition"
                          >
                            Theory
                          </button>
                          <button
                            onClick={() => setSelectedScrip(row)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-navy-900 hover:bg-navy-800 text-white transition"
                          >
                            Detail
                          </button>
                        </div>
                      </td>
                    </tr>
                    <tr className="tags-row">
                      <td colSpan="10">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">SIGNALS:</span>
                          {signals.length > 0 ? signals.map((sig, i) => {
                            const tone =
                              i === 0 ? "bg-indigo-50 text-indigo-700 border-indigo-200" :
                              i === 1 ? "bg-sky-50 text-sky-700 border-sky-200" :
                              i === 2 ? "bg-violet-50 text-violet-700 border-violet-200" :
                              i === 3 ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                              "bg-amber-50 text-amber-700 border-amber-200";
                            return (
                              <span key={`${sig}-${i}`} className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${tone}`}>
                                {sig}
                              </span>
                            );
                          }) : (
                            <span className="text-[11px] text-slate-400">—</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  </React.Fragment>
                );
              }) : (
                <tr>
                  <td colSpan="10" className="text-center text-slate-500 py-10">No matching scan candidates found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-600">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              className="rounded border border-slate-300 bg-white px-2 py-1 font-mono"
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 font-mono">
            <button disabled={safePage <= 1} onClick={() => setPage(1)} className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40">«</button>
            <button disabled={safePage <= 1} onClick={() => setPage(safePage - 1)} className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40">Prev</button>
            <span className="px-3 py-1 text-navy-900 font-semibold">Page {safePage} of {totalPages}</span>
            <button disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)} className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40">Next</button>
            <button disabled={safePage >= totalPages} onClick={() => setPage(totalPages)} className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40">»</button>
          </div>
        </div>
      </div>

      {selectedPrice && (
        <PriceDataModal scrip={selectedPrice.row} price={selectedPrice.price} onClose={() => setSelectedPrice(null)} />
      )}
      <ScripDetailModal scrip={selectedScrip} onClose={() => setSelectedScrip(null)} />
    </div>
  );
}

const mountEl = document.getElementById("scan-results-root");
if (mountEl) {
  ReactDOM.createRoot(mountEl).render(
    <ErrorBoundary>
      <ActiveScanApp />
    </ErrorBoundary>
  );
}
