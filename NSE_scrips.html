<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>NSE Scrips Screener — TRX Market Intelligence Repo</title>
  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- Google Fonts: Inter & JetBrains Mono -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />

  <!-- React 18 & Babel Standalone -->
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>

  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
            mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
          },
          colors: {
            navy: {
              900: '#0b1628',
              800: '#10203a',
              700: '#1a3052',
            },
          },
        },
      },
    };
  </script>

  <style>
    html { scroll-behavior: smooth; }
    body {
      font-family: 'Inter', system-ui, sans-serif;
      background-color: #f8fafc;
      color: #0f172a;
      -webkit-font-smoothing: antialiased;
    }
    .tabular-nums { font-variant-numeric: tabular-nums; }
    ::-webkit-scrollbar { height: 6px; width: 6px; }
    ::-webkit-scrollbar-track { background: #f1f5f9; }
    ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 999px; }
    ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

    .repo-table th, .repo-table td {
      text-align: left;
      padding: 0.7rem 0.9rem;
      border-bottom: 1px solid #e2e8f0;
      vertical-align: middle;
      white-space: nowrap;
    }
    .repo-table thead th {
      background-color: #f1f5f9;
      color: #334155;
      font-size: 0.7rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      user-select: none;
    }
    .repo-table tbody tr:hover { background-color: #f8fafc; }

    .nav-dropdown-panel {
      display: none;
      opacity: 0;
      transform: translateY(6px);
      transition: opacity 0.15s ease, transform 0.15s ease;
    }
    .nav-dropdown:hover .nav-dropdown-panel,
    .nav-dropdown.open .nav-dropdown-panel {
      display: block;
      opacity: 1;
      transform: translateY(0);
    }
  </style>
</head>
<body class="min-h-screen flex flex-col">
  <div id="root" class="min-h-screen flex flex-col"></div>

  <script type="text/babel">
    const { useState, useEffect, useMemo } = React;

    // ==================== CONFIGURATION ====================
    const GOOGLE_SHEETS_API_KEY = "AIzaSyA-0LVrsLP5FBNpqVZ-uVJOSnk8Jrgaj3k";
    const GOOGLE_SHEET_ID = "1xvahEQrSbfsTWNBGb3RgvXcEUeMZfNrJMnswUSeMBh8";
    const SHEET_TAB_NAME = "NSE_Scrips"; // <-- Change this to your exact Google Sheet tab name
    const PRICE_TAB_NAME = "price_data";

    // ==================== SAMPLE FALLBACK DATA ====================
    const SAMPLE_DATA = [
      {
        "Date Screened": "20-Dec-2026",
        "Name": "Reliance Industries Limited",
        "Ticker": "RELIANCE",
        "Sub-Sector": "Oil & Gas - Refining & Marketing",
        "Market Cap": "1,683,448",
        "Close Price": "1,246.00",
        "PE Ratio": "20.84",
        "TTM PE Ratio": "20.50",
        "Sector PE": "11.55",
        "Forward PE Ratio": "17.85",
        "Dividend Yield": "0.48",
        "Sector Dividend Yield": "1.79",
        "PB Ratio": "1.55",
        "Sector PB": "1.31",
        "Enterprise Value": "2,024,838",
        "Debt to Equity": "0.37",
        "Earning Power": "6.90",
        "1Y Historical Revenue Growth": "10.53",
        "1Y Forward Revenue Growth": "18.12",
        "Total Revenue": "1,086,181.00",
        "Net Income": "80,775.00",
        "Total revenue (Q)": "336,394.00",
        "Net Income (Q)": "25,548.00",
        "Earnings Per Share": "59.69",
        "Total Debt": "402,962.00",
        "Total Equity": "1,085,866.00",
        "Free Cash Flow": "69,197.00",
        "Reserves & Surplus": "797,380.00",
        "Total Cash Dividend Paid": "7,879.00",
        "Capital Expenditure": "122,916.00",
        "Domestic Institutional Holding": "21.72",
        "DII Holding Change – 3M": "0.53",
        "Foreign Institutional Holding": "16.67",
        "FII Holding Change – 3M": "-0.52",
        "Mutual Fund Holding": "10.31",
        "MF Holding Change – 6M": "0.53",
        "Promoter Holding": "50.44",
        "Promoter Holding Change – 3M": "-0.04",
        "Pledged Promoter Holdings": "0.00",
        "Retail Investor Holding": "7.24",
        "Insider Trades - 1M Cumulative": "",
        "Bulk Deals - 1M Cumulative": "",
        "Total no. of analysts": "28",
        "No. of analysts with buy reco": "25",
        "Percentage Upside": "30.10",
        "Earnings Quality Rank": "40.00",
        "Delivery Volume": "8,375,506",
        "37_Total Institutional holding": "38.39",
        "38_Change in Institutional holding 3 M": "0.00",
        "PE Ratio/ TTM PE Ratio": "1.02",
        "PE Ratio / Sector PE": "1.81",
        "PE Ratio/ Forward PE ratio": "1.17",
        "PB Ratio/Sector PB": "1.19",
        "Divident Yield / Sector Dividend Yield": "0.27",
        "Target price": "₹1,621.00",
        "Forecast(TV)": "https://in.tradingview.com/symbols/NSE:RELIANCE/forecast/",
        "SCREENER": "https://www.screener.in/company/RELIANCE#quarters",
        "Trading View chart- custom": "https://in.tradingview.com/chart/c6WF4n2w/?symbol=NSE:RELIANCE",
        "Trading View chart": "https://in.tradingview.com/chart/?symbol=NSE:RELIANCE",
        "Trading View technicals": "https://in.tradingview.com/symbols/NSE:RELIANCE/technicals/",
        "Finology": "https://ticker.finology.in/company/RELIANCE",
        "GoogleFin-page": "https://www.google.com/finance/quote/RELIANCE:NSE",
        "News": "https://news.google.com/search?q=Reliance Industries Limited share price",
        "Ideas": "https://in.tradingview.com/symbols/NSE:RELIANCE/ideas/",
        "youtube": "https://www.youtube.com/results?search_query=Reliance Industries Limited+ share price"
      },
      {
        "Date Screened": "20-Dec-2026",
        "Name": "HDFC Bank Limited",
        "Ticker": "HDFCBANK",
        "Sub-Sector": "Private Banks",
        "Market Cap": "1,354,413",
        "Close Price": "876.45",
        "PE Ratio": "17.82",
        "TTM PE Ratio": "16.91",
        "Sector PE": "18.30",
        "Forward PE Ratio": "16.54",
        "Dividend Yield": "1.76",
        "Sector Dividend Yield": "1.26",
        "PB Ratio": "2.23",
        "Sector PB": "2.30",
        "Enterprise Value": "1,064,871",
        "Debt to Equity": "0.00",
        "Earning Power": "2.08",
        "1Y Historical Revenue Growth": "5.21",
        "1Y Forward Revenue Growth": "-59.93",
        "Total Revenue": "495,462.81",
        "Net Income": "76,025.97",
        "Total revenue (Q)": "129,358.69",
        "Net Income (Q)": "20,700.03",
        "Earnings Per Share": "49.53",
        "Total Debt": "",
        "Total Equity": "608,444.43",
        "Free Cash Flow": "109,616.41",
        "Reserves & Surplus": "442,748.04",
        "Total Cash Dividend Paid": "20,705.98",
        "Capital Expenditure": "3,889.97",
        "Domestic Institutional Holding": "43.63",
        "DII Holding Change – 3M": "1.71",
        "Foreign Institutional Holding": "39.40",
        "FII Holding Change – 3M": "-2.43",
        "Mutual Fund Holding": "31.88",
        "MF Holding Change – 6M": "2.34",
        "Promoter Holding": "0.00",
        "Promoter Holding Change – 3M": "0.00",
        "Pledged Promoter Holdings": "0.00",
        "Retail Investor Holding": "10.87",
        "Insider Trades - 1M Cumulative": "",
        "Bulk Deals - 1M Cumulative": "",
        "Total no. of analysts": "40",
        "No. of analysts with buy reco": "38",
        "Percentage Upside": "8.96",
        "Earnings Quality Rank": "34.00",
        "Delivery Volume": "15,291,456",
        "37_Total Institutional holding": "83.03",
        "38_Change in Institutional holding 3 M": "-0.72",
        "PE Ratio/ TTM PE Ratio": "1.05",
        "PE Ratio / Sector PE": "0.97",
        "PE Ratio/ Forward PE ratio": "1.08",
        "PB Ratio/Sector PB": "0.97",
        "Divident Yield / Sector Dividend Yield": "1.39",
        "Target price": "₹955.00",
        "Forecast(TV)": "https://in.tradingview.com/symbols/NSE:HDFCBANK/forecast/",
        "SCREENER": "https://www.screener.in/company/HDFCBANK#quarters",
        "Trading View chart- custom": "https://in.tradingview.com/chart/c6WF4n2w/?symbol=NSE:HDFCBANK",
        "Trading View chart": "https://in.tradingview.com/chart/?symbol=NSE:HDFCBANK",
        "Trading View technicals": "https://in.tradingview.com/symbols/NSE:HDFCBANK/technicals/",
        "Finology": "https://ticker.finology.in/company/HDFCBANK",
        "GoogleFin-page": "https://www.google.com/finance/quote/HDFCBANK:NSE",
        "News": "https://news.google.com/search?q=HDFC Bank Limited share price",
        "Ideas": "https://in.tradingview.com/symbols/NSE:HDFCBANK/ideas/",
        "youtube": "https://www.youtube.com/results?search_query=HDFC Bank Limited+ share price"
      }
    ];

    // ==================== HELPERS ====================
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

    const getCapCategory = (mcapVal) => {
      const n = parseNum(mcapVal);
      if (Number.isNaN(n)) return "Unknown";
      if (n >= 50000) return "Large Cap";
      if (n >= 15000) return "Mid Cap";
      if (n >= 5000) return "Small Cap";
      return "Micro Cap";
    };

    // Normalize flexible header keys from Google Sheets (handles trailing spaces / NBSP / newlines)
    const cleanKey = (k) => String(k ?? "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
    const getVal = (row, ...candidates) => {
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
      { short: "Fin", label: "Finology", url: getVal(row, "Finology") },
      { short: "GFin", label: "Google Finance", url: getVal(row, "GoogleFin-page") },
      { short: "News", label: "News", url: getVal(row, "News") },
      { short: "YT", label: "YouTube", url: getVal(row, "youtube") },
    ].filter((l) => l.url && String(l.url).startsWith("http"));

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
            {/* Modal Header */}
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

            {/* Modal Body */}
            <div className="p-5 sm:p-7 space-y-6 max-h-[75vh] overflow-y-auto">
              {/* 1. Valuation & Relative Ratios */}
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

              {/* 2. Financials, Growth & Balance Sheet */}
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

              {/* 3. Shareholding & Institutional Activity */}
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

              {/* 4. Analyst Consensus & Quality */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">4. Analyst Consensus &amp; Quality</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <MetricCard label="Analyst Coverage" value={`${getVal(scrip, "No. of analysts with buy reco") || "—"} / ${getVal(scrip, "Total no. of analysts") || "—"}`} sub={buyPct !== null ? `${buyPct}% Buy Consensus` : "Buy / Total"} tone={buyPct >= 70 ? 'pos' : ''} />
                  <MetricCard label="Target Price" value={getVal(scrip, "Target price") || "—"} />
                  <MetricCard label="Upside %" value={!Number.isNaN(upside) ? `${upside >= 0 ? '+' : ''}${upside.toFixed(2)}%` : "—"} tone={upside >= 0 ? 'pos' : 'neg'} />
                  <MetricCard label="Earnings Quality Rank" value={fmtNum(getVal(scrip, "Earnings Quality Rank"))} />
                </div>
              </div>

              {/* 5. Quick Research Links */}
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

    // Composite score -> colour (red -> amber -> green), tuned so the doc's tier bands (45 / 60 / 75) read correctly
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
    const tierOf = (s) => TIERS.find((x) => s >= x.min);

    // price_data layout is read by header NAME, so adding columns later won't break it.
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
        if (d && d.getTime() > now.getTime() + 7 * 864e5)
          d = new Date(Date.UTC(d.getUTCFullYear() - 1, d.getUTCMonth(), d.getUTCDate()));
        if (d) dateCols.push({ i, d });
      });
      dateCols.sort((a, b) => a.d - b.d);
      const map = {};
      values.slice(hi + 1).forEach((r) => {
        const t = String(r[0] ?? "").trim();
        if (!t) return;
        const g = (k) => (C[k] < 0 ? NaN : parseNum(r[C[k]]));
        const raw = dateCols.map(({ i, d }) => ({ d, v: parseNum(r[i]) })).filter((x) => Number.isFinite(x.v) && x.v > 0);
        let pts = [];
        if (raw.length >= 5) {
          const m = med(raw.map((x) => x.v));
          pts = raw.filter((x) => x.v > m / 3 && x.v < m * 3); // drops cells the Sheet mangled into dates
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
      const total = Object.values(map).filter((e) => Number.isFinite(e.comp)).length;
      Object.values(map).forEach((e) => { e.total = total; });
      return map;
    };

    // ==================== PRICE DATA: FIVE-PILLAR MODEL (from the methodology doc) ====================
    const PILLARS = [
      { k: "sq", name: "Quality", w: 25, peer: "sub-sector peers",
        why: "Separates durable, cash-generating businesses from profits propped up by accruals or leverage.",
        subs: [
          { n: "Earnings Quality Rank", w: 10, v: (s) => fmtNum(getVal(s, "Earnings Quality Rank"), 0), why: "Cash-backed, repeatable earnings are less likely to be revised down." },
          { n: "Earning Power", w: 7.5, v: (s) => `${fmtNum(getVal(s, "Earning Power"))}%`, why: "Operating return on capital; shows pricing power and cost discipline." },
          { n: "FCF / Enterprise Value", w: 7.5, v: (s, p) => pctS(p.fcfEv * 100, 2).replace("+", ""), why: "The real cash yield after capex. Negative means the business is consuming cash." },
        ] },
      { k: "sv", name: "Valuation", w: 20, peer: "sub-sector peers",
        why: "Is the price attractive versus peers and versus its own forward earnings? Cheaper multiples score higher, and so does a forward PE below the current PE (expected earnings growth).",
        subs: [
          { n: "PE ÷ Sector PE", w: 8, v: (s) => `${fmtNum(getVal(s, "PE Ratio / Sector PE"))}×`, why: "Below 1 means cheaper than peers; a steep premium leaves little margin of safety." },
          { n: "PE ÷ Forward PE", w: 7, v: (s) => `${fmtNum(getVal(s, "PE Ratio/ Forward PE ratio"))}×`, why: "Above 1× the forward PE is lower than today's PE, meaning earnings are expected to grow. Higher is better." },
          { n: "PB ÷ Sector PB", w: 5, v: (s) => `${fmtNum(getVal(s, "PB Ratio/Sector PB"))}×`, why: "Book-value cushion versus peers; most important for banks, NBFCs and cyclicals." },
        ] },
      { k: "sg", name: "Growth", w: 20, peer: "sub-sector peers",
        why: "Top-line momentum. Forward growth is weighted higher because markets discount future cash flows.",
        subs: [
          { n: "1Y Forward Revenue Growth", w: 12, v: (s) => `${fmtNum(getVal(s, "1Y Forward Revenue Growth"))}%`, why: "The single biggest lever in the model. Bank estimates can be quirky, so sanity-check extreme values." },
          { n: "1Y Historical Revenue Growth", w: 8, v: (s) => `${fmtNum(getVal(s, "1Y Historical Revenue Growth"))}%`, why: "Delivered growth validates (or challenges) the forward estimate." },
        ] },
      { k: "si", name: "Institutional & Governance", w: 20, peer: "sub-sector peers",
        why: "Tracks smart-money accumulation trends and promoter pledging, a key governance risk in India.",
        subs: [
          { n: "DII Holding Change · 3M", w: 6, v: (s) => `${fmtNum(getVal(s, "DII Holding Change – 3M"))} pp`, why: "Domestic institutions accumulating gives a sticky liquidity floor." },
          { n: "FII Holding Change · 3M", w: 6, v: (s) => `${fmtNum(getVal(s, "FII Holding Change – 3M"))} pp`, why: "Foreign flows often drive trend continuation and multiple expansion in large/mid caps." },
          { n: "MF Holding Change · 6M", w: 4, v: (s) => `${fmtNum(getVal(s, "MF Holding Change – 6M"))} pp`, why: "Rising mutual-fund sponsorship reflects sustained research conviction." },
          { n: "Pledged Promoter %", w: 4, v: (s, p) => `${fmtNum(getVal(s, "Pledged Promoter Holdings"))}%${Number.isFinite(p.pledge) ? ` · penalty ${p.pledge.toFixed(2)}` : ""}`, why: "High pledging risks forced selling in a sharp fall. Zero is clean." },
        ] },
      { k: "sm", name: "Momentum & Consensus", w: 15, peer: "your watchlist",
        why: "Short-term price strength blended with Street conviction. Ranked across your watchlist, not the whole market.",
        subs: [
          { n: "RS vs NIFTY · 1M", w: 4.5, v: (s, p) => pctS(p.rs * 100), why: "Outperforming the index signals leadership; underperformance means money is rotating away." },
          { n: "Close vs 21-day average", w: 3, v: (s, p) => pctS(p.closeVs21 * 100), why: "Above the 21-day average confirms active short-term buying support." },
          { n: "Distance from 52W high", w: 2.25, v: (s, p) => pctS(p.dist52 * 100), why: "Near the high means little overhead supply from trapped buyers." },
          { n: "Adjusted Buy ratio", w: 3, v: (s, p) => `${(p.buyRatio * 100).toFixed(0)}%`, why: "Share of Buy ratings, shrunk toward neutral so thin coverage can't beat broad conviction." },
          { n: "Upside to target (capped)", w: 2.25, v: (s, p) => pctS(p.upCap), why: "Headroom to the consensus target, capped at −30% / +60% to ignore stale targets." },
        ] },
    ];

    // ==================== PRICE DATA: ANALYSIS ====================
    const analyse = (p, target) => {
      const pts = p.pts, has = pts.length >= 2;
      const L = has ? pts[pts.length - 1] : null, F = has ? pts[0] : null, last = has ? L.v : NaN;
      const pct = (x, y) => (x / y - 1) * 100;
      const sh = (v, c) => (Number.isFinite(v) ? v * 100 : c); // sheet fractions -> %, else computed from prices
      const vs21 = sh(p.closeVs21, pct(last, p.avg21));
      const vs9 = pct(last, p.avg9);
      const ma = sh(p.emaVs21, pct(p.avg9, p.avg21));
      const fromHigh = sh(p.dist52, pct(last, p.high52));
      const range = sh(p.rangePos, p.high21 > p.low21 ? ((last - p.low21) / (p.high21 - p.low21)) * 100 : 50);
      const upside = Number.isFinite(p.upCap) ? p.upCap : Number.isFinite(target) && has ? pct(target, last) : NaN;
      const upsideRaw = Number.isFinite(target) && has ? pct(target, last) : NaN;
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
      const verdict =
        score >= 4 ? { label: "STRONG BUY", cls: "bg-emerald-600" } :
        score >= 2 ? { label: "BUY", cls: "bg-emerald-500" } :
        score >= -1 ? { label: "HOLD", cls: "bg-amber-500" } :
        score >= -3 ? { label: "REDUCE", cls: "bg-orange-500" } :
                      { label: "SELL", cls: "bg-rose-600" };
      return { has, last, L, F, vs21, vs9, ma, fromHigh, daysSince, range, upside, upsideRaw, vol, move, ret1m, rs, checks, score, verdict, n: pts.length };
    };

    // Combines the 5-pillar composite (what the business is) with the technical score (what the tape says)
    const stance = (comp, ts, tv) => {
      const D = (label, cls, text) => ({ label, cls, text });
      if (!Number.isFinite(comp)) return D(tv.label, tv.cls, "Based on price action only. No composite score is available for this scrip.");
      const t = tierOf(comp).t;
      if (t === 1) return ts >= -1
        ? D("BUY", "bg-emerald-600", "Fundamentals, institutional flows and momentum are aligned. A prime candidate for core positional allocation or a breakout entry.")
        : D("BUY ON DIPS", "bg-emerald-500", "High-conviction fundamentals, but the price tape is soft. Stage entries near support rather than chasing.");
      if (t === 2) return ts >= 2
        ? D("BUY", "bg-emerald-500", "A solid profile and price action is confirming it. One or two pillars lag, so size accordingly.")
        : ts >= -1
        ? D("HOLD", "bg-amber-500", "Constructive profile. Hold existing positions and add on a technical trigger, such as a close above the 21-day average.")
        : D("HOLD · WAIT", "bg-amber-500", "Decent fundamentals but weak price action. Wait for the price to reclaim its 21-day average before adding.");
      if (t === 3) return ts >= 3
        ? D("HOLD", "bg-amber-500", "Mixed fundamentals carried by momentum. Keep risk limits tight.")
        : ts <= -2
        ? D("AVOID NEW MONEY", "bg-orange-500", "Conflicting signals and a weak tape. Avoid fresh capital unless a catalyst emerges.")
        : D("HOLD", "bg-amber-500", "Conflicting signals. No edge for fresh capital until a catalyst or trend confirmation appears.");
      return ts >= 2
        ? D("TACTICAL ONLY", "bg-amber-600", "Fundamentals are weak but the price trend is strong. Treat it as a short-term trade, not an investment.")
        : D("AVOID / REVIEW", "bg-rose-600", "Broad weakness across quality, growth, governance or trend. Exclude from long setups and review existing holdings for exit.");
    };

    const story = (a, p, name, target) => {
      const nm = name.replace(/\s+(Limited|Ltd\.?)$/i, "");
      const out = [];
      if (Number.isFinite(p.comp)) {
        const sc = PILLARS.map((x) => ({ n: x.name, s: p[x.k] })).filter((x) => Number.isFinite(x.s)).sort((x, y) => y.s - x.s);
        out.push(
          `${nm} scores ${p.comp.toFixed(1)} on the five-pillar model (${tierOf(p.comp).n.split(" · ")[1]}), ranking #${p.rank} of ${p.total} on your watchlist.` +
          (sc.length > 1 ? ` Its strongest pillar is ${sc[0].n} (${sc[0].s.toFixed(0)}) and its weakest is ${sc[sc.length - 1].n} (${sc[sc.length - 1].s.toFixed(0)}).` : "")
        );
      }
      if (!a.has) return out;
      out.push(
        `Last close ${inr(a.last)} on ${fmtDF(a.L.d)}. ` +
        (a.fromHigh > -2
          ? `That is within ${Math.abs(a.fromHigh).toFixed(1)}% of its 52-week high of ${inr(p.high52)}, so it is trading at or near its yearly peak.`
          : `That is ${Math.abs(a.fromHigh).toFixed(1)}% below its 52-week high of ${inr(p.high52)}` +
            (p.high52Date ? ` (set on ${fmtDF(p.high52Date)}${a.daysSince != null ? `, ${a.daysSince} days ago` : ""})` : "") +
            `. It needs a ${((p.high52 / a.last - 1) * 100).toFixed(1)}% rise to revisit that peak.`)
      );
      out.push(
        `Price is ${Math.abs(a.vs21).toFixed(1)}% ${a.vs21 >= 0 ? "above" : "below"} the 21-day average (${inr(p.avg21)}). ` +
        `The 9-day EMA sits ${Math.abs(a.ma).toFixed(1)}% ${a.ma >= 0 ? "above" : "below"} the 21-day average, ` +
        (a.ma > 0.5 ? "a bullish set-up where recent sessions are lifting the average."
          : a.ma < -0.5 ? "a bearish set-up where recent sessions are dragging the average down and momentum is fading."
          : "so momentum is flat.") +
        (Number.isFinite(a.rs) ? ` Over the month it moved ${pctS(a.ret1m)}, which is ${Math.abs(a.rs).toFixed(1)} points ${a.rs >= 0 ? "ahead of" : "behind"} the NIFTY.` : "")
      );
      out.push(
        `Over the last 21 sessions the stock has traded between ${inr(p.low21)} (support) and ${inr(p.high21)} (resistance). ` +
        (a.range > 100 ? "The latest close is above the 21-day high, which is a short-term breakout."
          : a.range >= 66 ? `At ${a.range.toFixed(0)}% of that band it is in the upper third: strength, but little room before resistance.`
          : a.range <= 33 ? `At ${a.range.toFixed(0)}% of that band it is close to support. A close below ${inr(p.low21)} would be a breakdown; a bounce from here offers better risk-reward.`
          : `At ${a.range.toFixed(0)}% of that band it is mid-range, with no clear edge either way.`)
      );
      if (Number.isFinite(a.upsideRaw))
        out.push(`The consensus target of ${inr(target)} implies ${Math.abs(a.upsideRaw).toFixed(1)}% ${a.upsideRaw >= 0 ? "upside" : "downside"} from the last close` + (Number.isFinite(p.buyRatio) ? `, with a ${(p.buyRatio * 100).toFixed(0)}% adjusted Buy ratio among analysts.` : "."));
      out.push(`Daily volatility has been about ±${a.vol.toFixed(1)}%. Across the ${a.n} sessions shown, the price moved ${pctS(a.move)}.`);
      return out;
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

      const name = getVal(scrip, "Name"), ticker = getVal(scrip, "Ticker");
      const target = parseNum(getVal(scrip, "Target price"));
      const a = useMemo(() => analyse(p, target), [p, target]);
      const notes = useMemo(() => story(a, p, name, target), [a, p, name, target]);
      const comp = p.comp, hasComp = Number.isFinite(comp), tier = hasComp ? tierOf(comp) : null;
      const st = useMemo(() => stance(comp, a.score, a.verdict), [comp, a]);
      const hasChart = p.pts.length >= 5;
      const calc = PILLARS.every((pl) => Number.isFinite(p[pl.k])) ? PILLARS.reduce((t, pl) => t + (p[pl.k] * pl.w) / 100, 0) : NaN;
      const drift = hasComp && Number.isFinite(calc) ? Math.abs(calc - comp) : 0;
      const grad = `linear-gradient(90deg, ${[0, 45, 60, 75, 100].map((s) => `${scoreBg(s)} ${s}%`).join(", ")})`;

      const renderChart = () => {
        const lines = [
          { k: "h21", label: "21d High", v: p.high21, c: "#ef4444" },
          { k: "l21", label: "21d Low", v: p.low21, c: "#f59e0b" },
          { k: "a21", label: "21d Avg", v: p.avg21, c: "#8b5cf6", dash: "6 4" },
          { k: "a9", label: "9d Avg", v: p.avg9, c: "#0d9488", dash: "2 3" },
          { k: "h52", label: "52w High", v: p.high52, c: "#16a34a" },
          { k: "tgt", label: "Target", v: target, c: "#f97316" },
        ].filter((l) => Number.isFinite(l.v));
        const W = 920, H = 360, ml = 62, mr = 18, mt = 14, mb = 30, iw = W - ml - mr, ih = H - mt - mb;
        const pts = p.pts, n = pts.length;
        const vis = lines.filter((l) => !off[l.k]);
        const all = [...pts.map((x) => x.v), ...vis.map((l) => l.v)];
        let lo = Math.min(...all), hi = Math.max(...all);
        const pad = (hi - lo) * 0.06 || 1; lo -= pad; hi += pad;
        const X = (i) => ml + (n > 1 ? i / (n - 1) : 0.5) * iw;
        const Y = (v) => mt + (1 - (v - lo) / (hi - lo)) * ih;
        const ticks = [0, 1, 2, 3, 4].map((t) => lo + ((hi - lo) * t) / 4);
        const path = pts.map((x, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(x.v).toFixed(1)}`).join(" ");
        const nx = Math.min(6, n);
        const xi = [...Array(nx).keys()].map((k) => Math.round((k * (n - 1)) / (nx - 1)));
        const hp = hov !== null && hov < n ? hov : n - 1;
        const hPrev = hp > 0 ? pts[hp - 1].v : null;
        const onMove = (e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * W;
          setHov(Math.max(0, Math.min(n - 1, Math.round(((x - ml) / iw) * (n - 1)))));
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
                <span className="font-bold text-navy-900">
                  {inr(pts[hp].v)}
                  {hPrev !== null && <span className={`ml-2 ${pts[hp].v >= hPrev ? "text-emerald-600" : "text-rose-600"}`}>{pctS((pts[hp].v / hPrev - 1) * 100, 2)}</span>}
                </span>
              </div>
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none" onMouseMove={onMove} onMouseLeave={() => setHov(null)}
                onTouchMove={(e) => e.touches[0] && onMove({ currentTarget: e.currentTarget, clientX: e.touches[0].clientX })}>
                {ticks.map((t, i) => (
                  <g key={i}>
                    <line x1={ml} x2={W - mr} y1={Y(t)} y2={Y(t)} stroke="#e2e8f0" />
                    <text x={ml - 8} y={Y(t) + 4} textAnchor="end" fontSize="11" fill="#64748b" fontFamily="JetBrains Mono, monospace">{fmtNum(t, 0)}</text>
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
            {p.dropped > 0 && <p className="text-[11px] text-amber-700 mt-1">{p.dropped} date column(s) had unreadable values and were skipped. In the Sheet, set those cells to Number format.</p>}
          </div>
        );
      };

      const Stat = ({ label, value, sub, why, tone }) => (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</div>
          <div className={`text-base font-extrabold font-mono tabular-nums mt-0.5 ${tone === "pos" ? "text-emerald-700" : tone === "neg" ? "text-rose-700" : "text-navy-900"}`}>{value}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">{sub}</div>
          <div className="text-[10px] leading-snug text-slate-400 mt-1.5">{why}</div>
        </div>
      );

      return (
        <div className="fixed inset-0 z-[110] bg-navy-900/70 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto" onClick={onClose}>
          <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-4 sm:my-8" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="bg-navy-900 text-white px-5 sm:px-7 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">{ticker}</span>
                  {p.sub && <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-white/10 text-slate-200">{p.sub}</span>}
                  {a.has && <span className="text-[11px] text-slate-400 font-mono">{a.n} sessions · to {fmtDF(a.L.d)}</span>}
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold mt-2 tracking-tight">{name}</h2>
                {getResearchLinks(scrip).length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {getResearchLinks(scrip).map((l) => (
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
                  <div className="text-xs text-slate-400">Overall stance</div>
                  <div className={`inline-block mt-1 px-3 py-1 rounded-lg text-sm font-extrabold tracking-wide ${st.cls}`}>{st.label}</div>
                  <div className="text-[11px] text-slate-400 font-mono mt-1">Technical read: {a.verdict.label} ({a.score > 0 ? "+" : ""}{a.score})</div>
                </div>
                <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition" aria-label="Close">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-7 space-y-7 max-h-[78vh] overflow-y-auto">
              {/* Composite panel */}
              {hasComp && (
                <div className="border border-slate-200 rounded-xl p-4 sm:p-5">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="w-24 h-24 rounded-2xl flex flex-col items-center justify-center text-white shadow-sm" style={{ background: scoreBg(comp) }}>
                      <div className="text-3xl font-extrabold font-mono leading-none">{comp.toFixed(1)}</div>
                      <div className="text-[9px] uppercase tracking-wider opacity-80 mt-1.5">Composite / 100</div>
                    </div>
                    <div className="flex-1 min-w-[240px]">
                      <div className="text-sm font-extrabold text-navy-900">{tier.n}</div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5">Rank #{Number.isFinite(p.rank) ? p.rank : "—"} of {p.total} on your watchlist</div>
                      <p className="text-sm text-slate-700 mt-2 leading-relaxed">{st.text}</p>
                    </div>
                  </div>
                  <div className="mt-5">
                    <div className="relative h-3 rounded-full" style={{ background: grad }}>
                      <div className="absolute -top-1 w-5 h-5 rounded-full bg-white border-4 shadow" style={{ left: `calc(${Math.max(0, Math.min(100, comp))}% - 10px)`, borderColor: scoreBg(comp) }}></div>
                    </div>
                    <div className="flex text-[10px] text-slate-400 mt-1.5">
                      <span style={{ width: "45%" }}>Below 45 · Weak / Avoid</span>
                      <span style={{ width: "15%" }}>45–59 · Mixed</span>
                      <span style={{ width: "15%" }}>60–74 · Constructive</span>
                      <span style={{ width: "25%" }} className="text-right">75+ · High conviction</span>
                    </div>
                  </div>
                  <p className="text-[10px] leading-snug text-slate-400 mt-3">
                    Why it matters: one number that blends business quality, valuation, growth, smart-money flows and momentum, so a stock has to be decent on several fronts to score well.
                    Composite = 25% Quality + 20% Valuation + 20% Growth + 20% Institutional &amp; Governance + 15% Momentum &amp; Consensus. Each pillar is a 0–100 percentile rank.
                    The stance combines this score with the short-term technical read below.
                  </p>
                  {drift > 0.2 && <p className="text-[11px] text-amber-700 mt-2">Heads-up: the five pillar scores weighted give {calc.toFixed(1)}, but the sheet's composite is {comp.toFixed(1)}. The Sheet may be mid-recalculation, so press Refresh in a minute.</p>}
                </div>
              )}

              {/* Chart */}
              {hasChart ? renderChart() : <p className="text-sm text-slate-500">No price history is available for this scrip yet. Scores are shown below.</p>}

              {/* Technical readings */}
              {a.has && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Price action readings</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <Stat label="Vs 52W high" value={pctS(a.fromHigh)} sub={p.high52Date ? `Peak ${fmtDF(p.high52Date)}` : inr(p.high52)} tone={a.fromHigh >= -7 ? "pos" : a.fromHigh <= -20 ? "neg" : ""}
                      why="Shows how much overhead supply remains. Stocks near their highs tend to keep their leadership." />
                    <Stat label="Close vs 21d avg" value={pctS(a.vs21)} sub={inr(p.avg21)} tone={a.vs21 >= 0 ? "pos" : "neg"}
                      why="Above the 21-day average means buyers are in control in the short term." />
                    <Stat label="9d EMA vs 21d" value={pctS(a.ma)} sub={`9d avg ${inr(p.avg9)}`} tone={a.ma >= 0 ? "pos" : "neg"}
                      why="When the faster average is above the slower one, momentum is building." />
                    <Stat label="21d range position" value={`${a.range.toFixed(0)}%`} sub={`${fmtNum(p.low21, 0)} – ${fmtNum(p.high21, 0)}`} tone={a.range >= 66 ? "pos" : a.range <= 33 ? "neg" : ""}
                      why="Near the top is strength with less room; near the bottom is weakness but closer to support." />
                    <Stat label="1M return" value={pctS(a.ret1m)} sub={`Since ${fmtD(a.F.d)}`} tone={a.ret1m >= 0 ? "pos" : "neg"}
                      why="Raw one-month performance, the base for relative strength." />
                    <Stat label="RS vs NIFTY (1M)" value={Number.isFinite(a.rs) ? `${a.rs >= 0 ? "+" : ""}${a.rs.toFixed(1)} pp` : "—"} sub="Stock minus NIFTY" tone={a.rs >= 0 ? "pos" : "neg"}
                      why="Positive means the stock is leading the market, which is where institutional money tends to rotate." />
                    <Stat label="Target upside" value={pctS(a.upside)} sub={Number.isFinite(target) ? `Target ${inr(target)}` : "Capped −30% to +60%"} tone={a.upside >= 0 ? "pos" : "neg"}
                      why="Headroom to the Street's price target. Extreme values are capped because they are often stale." />
                    <Stat label="Daily volatility" value={`±${a.vol.toFixed(1)}%`} sub={`${pctS(a.move)} over ${a.n} days`}
                      why="The typical daily swing. Higher volatility means smaller position sizes and wider stops." />
                  </div>
                </div>
              )}

              {/* Five-pillar breakdown */}
              {hasComp && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Five-pillar breakdown</h3>
                  <p className="text-[10px] text-slate-400 mb-3">Each bar is the stock's percentile rank (0–100) versus its peers. Points show how much the pillar adds to the composite, out of its maximum.</p>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {PILLARS.map((pl, idx) => {
                      const s = p[pl.k], pts = Number.isFinite(s) ? (s * pl.w) / 100 : NaN;
                      return (
                        <div key={pl.k} className={`border border-slate-200 rounded-xl p-4 ${idx === 4 ? "lg:col-span-2" : ""}`}>
                          <div className="flex items-baseline justify-between gap-2">
                            <div className="text-sm font-extrabold text-navy-900">{pl.name} <span className="text-[11px] font-semibold text-slate-400">· {pl.w}% weight</span></div>
                            <div className="font-mono text-sm font-bold" style={{ color: scoreBg(s) }}>{Number.isFinite(s) ? s.toFixed(1) : "—"}</div>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100 mt-2 overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${Number.isFinite(s) ? Math.max(2, Math.min(100, s)) : 0}%`, background: scoreBg(s) }}></div>
                          </div>
                          <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                            <span>Ranked vs {pl.peer}</span>
                            <span>{Number.isFinite(pts) ? pts.toFixed(2) : "—"} / {pl.w} pts</span>
                          </div>
                          <p className="text-[10px] leading-snug text-slate-400 mt-2">{pl.why}</p>
                          <div className="mt-3 divide-y divide-slate-100">
                            {pl.subs.map((sm) => (
                              <div key={sm.n} className="py-2">
                                <div className="flex items-baseline justify-between gap-3 text-xs">
                                  <span className="font-semibold text-slate-700">{sm.n} <span className="text-[10px] font-normal text-slate-400">({sm.w}% of total)</span></span>
                                  <span className="font-mono font-bold text-navy-900 whitespace-nowrap">{sm.v(scrip, p)}</span>
                                </div>
                                <div className="text-[10px] leading-snug text-slate-400 mt-0.5">{sm.why}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Commentary + scorecard */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
                <div className="lg:col-span-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">What the data is saying</h3>
                  <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
                    {notes.map((t, i) => <p key={i}>{t}</p>)}
                  </div>
                </div>
                <div className="lg:col-span-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Technical scorecard</h3>
                  <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                    {a.checks.map((c) => (
                      <div key={c.t} className="flex items-center justify-between gap-3 px-3 py-2.5">
                        <div>
                          <div className="text-xs font-semibold text-slate-800">{c.t}</div>
                          <div className="text-[11px] text-slate-500 font-mono">{c.d}</div>
                        </div>
                        <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded-full border ${c.s > 0 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : c.s < 0 ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-slate-50 text-slate-500 border-slate-200"}`}>{c.s > 0 ? "+1" : c.s < 0 ? "−1" : "0"}</span>
                      </div>
                    ))}
                    <div className="flex items-center justify-between px-3 py-3 bg-slate-50 rounded-b-xl">
                      <span className="text-xs font-bold text-navy-900">Technical read</span>
                      <span className={`px-3 py-1 rounded-lg text-xs font-extrabold text-white ${a.verdict.cls}`}>{a.verdict.label}</span>
                    </div>
                  </div>
                  <p className="text-[10px] leading-snug text-slate-400 mt-2">Why it matters: the composite says what the business is worth owning; this scorecard says whether the market is agreeing right now. Bands: ≥ +4 Strong Buy, +2 to +3 Buy, −1 to +1 Hold, −3 to −2 Reduce, ≤ −4 Sell.</p>
                  {a.has && <p className="text-[10px] leading-snug text-slate-400 mt-1">Levels to watch: support {inr(p.low21)}, pivot {inr(p.avg21)}, resistance {inr(p.high21)}.</p>}
                </div>
              </div>

              <p className="text-[10px] text-slate-400 border-t border-slate-100 pt-3">
                A rule-based reading of the numbers in your price_data and NSE_Scrips tabs. Educational only; not SEBI-registered investment advice. Banks and NBFCs behave differently on FCF/EV and book-based metrics, so verify those manually.
              </p>
            </div>
          </div>
        </div>
      );
    }

    // ==================== MAIN APP ====================
    function App() {
      const [rows, setRows] = useState(SAMPLE_DATA);
      const [syncStatus, setSyncStatus] = useState("INIT");
      const [syncMessage, setSyncMessage] = useState("Connecting to Google Sheets…");
      const [lastChecked, setLastChecked] = useState("");
      const [mobileOpen, setMobileOpen] = useState(false);

      // Filters & Search
      const [search, setSearch] = useState("");
      const [capFilter, setCapFilter] = useState("All");
      const [sectorFilter, setSectorFilter] = useState("All");
      const [peFilter, setPeFilter] = useState("All");
      const [upsideFilter, setUpsideFilter] = useState("All");
      const [sortConfig, setSortConfig] = useState({ key: "Market Cap", dir: "desc" });

      // Pagination
      const [page, setPage] = useState(1);
      const [pageSize, setPageSize] = useState(25);

      // Detail Modal
      const [selectedScrip, setSelectedScrip] = useState(null);

      const [priceMap, setPriceMap] = useState({});
      const [selectedPrice, setSelectedPrice] = useState(null);

      const loadPrices = async () => {
        try {
          const url = `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEET_ID}/values/${encodeURIComponent(`'${PRICE_TAB_NAME}'!A:AZ`)}?key=${GOOGLE_SHEETS_API_KEY}&valueRenderOption=UNFORMATTED_VALUE`;
          const res = await fetch(url, { cache: "no-store" });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          setPriceMap(parsePriceTab((await res.json()).values || []));
        } catch (e) {
          console.warn("price_data not loaded:", e.message);
        }
      };
      useEffect(() => { loadPrices(); }, []);

      const loadFromSheets = async () => {
        setSyncStatus("INIT");
        setSyncMessage(`Loading '${SHEET_TAB_NAME}' from Google Sheets…`);
        try {
          const url = `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEET_ID}/values/${encodeURIComponent(`'${SHEET_TAB_NAME}'!A:BZ`)}?key=${GOOGLE_SHEETS_API_KEY}&valueRenderOption=FORMATTED_VALUE`;
          const res = await fetch(url, { cache: "no-store" });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const json = await res.json();
          const values = json.values || [];
          if (values.length < 2) throw new Error("Sheet tab is empty or missing rows.");

          const headers = values[0].map(cleanKey);
          const parsed = values.slice(1)
            .filter(r => r.some(cell => cell !== "" && cell != null))
            .map(r => {
              const obj = {};
              headers.forEach((h, i) => { if (h) obj[h] = r[i] ?? ""; });
              return obj;
            });

          setRows(parsed);
          setSyncStatus("LIVE");
          setSyncMessage(`${parsed.length.toLocaleString("en-IN")} NSE scrips loaded from '${SHEET_TAB_NAME}'`);
        } catch (err) {
          console.warn("Using sample data fallback:", err.message);
          setRows(SAMPLE_DATA);
          setSyncStatus("FALLBACK");
          setSyncMessage(`Showing sample preview (set tab '${SHEET_TAB_NAME}' in Sheet or check API key)`);
        }
        setLastChecked(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) + " IST");
      };

      useEffect(() => { loadFromSheets(); }, []);

      const sectors = useMemo(() => {
        const set = new Set();
        rows.forEach(r => {
          const s = getVal(r, "Sub-Sector");
          if (s) set.add(String(s).trim());
        });
        return ["All", ...Array.from(set).sort()];
      }, [rows]);

      useEffect(() => { setPage(1); }, [search, capFilter, sectorFilter, peFilter, upsideFilter, pageSize]);

      const filteredRows = useMemo(() => {
        const q = search.trim().toLowerCase();
        const filtered = rows.filter(r => {
          if (q) {
            const name = String(getVal(r, "Name")).toLowerCase();
            const ticker = String(getVal(r, "Ticker")).toLowerCase();
            const sub = String(getVal(r, "Sub-Sector")).toLowerCase();
            if (!name.includes(q) && !ticker.includes(q) && !sub.includes(q)) return false;
          }
          if (capFilter !== "All" && getCapCategory(getVal(r, "Market Cap")) !== capFilter) return false;
          if (sectorFilter !== "All" && String(getVal(r, "Sub-Sector")).trim() !== sectorFilter) return false;

          const pe = parseNum(getVal(r, "PE Ratio"));
          if (peFilter === "Under 15" && !(pe > 0 && pe < 15)) return false;
          if (peFilter === "15 - 30" && !(pe >= 15 && pe <= 30)) return false;
          if (peFilter === "Above 30" && !(pe > 30)) return false;

          const up = parseNum(getVal(r, "Percentage Upside"));
          if (upsideFilter === "20%+" && !(up >= 20)) return false;
          if (upsideFilter === "10%+" && !(up >= 10)) return false;
          if (upsideFilter === "Positive" && !(up > 0)) return false;
          if (upsideFilter === "Negative" && !(up < 0)) return false;

          return true;
        });

        return [...filtered].sort((a, b) => {
          const av = a[sortConfig.key];
          const bv = b[sortConfig.key];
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
      }, [rows, search, capFilter, sectorFilter, peFilter, upsideFilter, sortConfig]);

      const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
      const safePage = Math.min(page, totalPages);
      const pagedRows = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize);

      const handleSort = (key) => {
        setSortConfig(prev => prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" });
      };
      const sortArrow = (key) => sortConfig.key === key ? (sortConfig.dir === "asc" ? " ↑" : " ↓") : "";

      const badgeCls = syncStatus === "LIVE"
        ? "bg-emerald-500/20 text-emerald-300"
        : syncStatus === "INIT"
        ? "bg-slate-700 text-slate-200"
        : "bg-amber-500/20 text-amber-300";

      return (
        <div className="min-h-screen flex flex-col">
          {/* ==================== STICKY TOP NAVIGATION (Matches index.html) ==================== */}
          <header className="sticky top-0 z-50 bg-navy-900 text-slate-100 border-b border-slate-800 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between h-16">
                <a href="index.html#market-pulse" className="flex items-center gap-2.5 text-left group focus:outline-none">
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center text-emerald-400 font-mono font-bold text-sm group-hover:bg-emerald-500/25 transition">
                    TRX
                  </div>
                  <div className="leading-tight">
                    <div className="text-sm font-bold tracking-tight text-white">Market Intelligence</div>
                    <div className="text-[11px] text-slate-400 font-medium">NSE Nifty &amp; Derivatives Repo</div>
                  </div>
                </a>

                <nav className="hidden xl:flex items-center gap-1 text-[13px] font-medium">
                  <a href="index.html#market-pulse" className="px-3 py-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition">Home</a>
                  <a href="index.html#watchlist" className="px-3 py-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition">Watchlist</a>
                  <a href="index.html#dossiers" className="px-3 py-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition">Dossiers</a>
                  <a href="index.html#technicals" className="px-3 py-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition">Technicals</a>
                  <a href="index.html#derivatives" className="px-3 py-2 rounded-lg text-emerald-300 hover:text-emerald-200 hover:bg-emerald-500/10 transition">Derivatives</a>
                  <a href="index.html#smallcases" className="px-3 py-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition">Advisory</a>
                  <a href="index.html#sectors" className="px-3 py-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition">Sectors</a>
                  <a href="index.html#events" className="px-3 py-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition">Events</a>
                  <a href="index.html#library" className="px-3 py-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition">Library</a>
                  <a href="index.html#playbook" className="px-3 py-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition">Playbook</a>
                  <a href="index.html#research" className="px-3 py-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition">Research</a>
                  <a href="NSE_scrips.html" className="px-3 py-2 rounded-lg bg-white/15 text-amber-300 font-semibold transition">NSE Scrips</a>
                  <a href="blog.html" className="px-3 py-2 rounded-lg text-sky-300 hover:text-sky-200 hover:bg-sky-500/10 transition">Blog</a>
                </nav>

                <button onClick={() => setMobileOpen(!mobileOpen)} className="xl:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16"/>
                  </svg>
                </button>
              </div>
            </div>

            <div className="bg-navy-800/95 border-t border-slate-800 text-[11px] text-slate-300">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 font-mono">
                  <span className={`px-2 py-0.5 rounded font-semibold ${badgeCls}`}>{syncStatus}</span>
                  <span>{syncMessage}</span>
                  {lastChecked && <span className="text-slate-400">· {lastChecked}</span>}
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => { loadFromSheets(); loadPrices(); }} className="px-2.5 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/30 font-semibold transition">Refresh</button>
                  <a href={`https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/edit`} target="_blank" rel="noopener" className="px-2.5 py-0.5 rounded bg-white/10 hover:bg-white/15 text-white font-semibold transition">Open Sheet ↗</a>
                </div>
              </div>
            </div>

            {mobileOpen && (
              <div className="xl:hidden bg-navy-800 border-t border-slate-700/60 px-4 py-3 space-y-1 text-sm">
                <a href="index.html#market-pulse" className="block px-3 py-2 rounded-lg text-slate-100 hover:bg-white/10">Market Pulse</a>
                <a href="index.html#watchlist" className="block px-3 py-2 rounded-lg text-slate-200 hover:bg-white/10">Watchlist</a>
                <a href="index.html#dossiers" className="block px-3 py-2 rounded-lg text-slate-200 hover:bg-white/10">Dossiers</a>
                <a href="index.html#technicals" className="block px-3 py-2 rounded-lg text-slate-200 hover:bg-white/10">Technicals</a>
                <a href="index.html#derivatives" className="block px-3 py-2 rounded-lg text-emerald-300 hover:bg-emerald-500/10">Derivatives</a>
                <a href="index.html#sectors" className="block px-3 py-2 rounded-lg text-slate-200 hover:bg-white/10">Sectors</a>
                <a href="NSE_scrips.html" className="block px-3 py-2 rounded-lg bg-white/10 text-amber-300 font-semibold">NSE Scrips</a>
                <a href="blog.html" className="block px-3 py-2 rounded-lg text-sky-300 hover:bg-sky-500/10">Blog</a>
              </div>
            )}
          </header>

          {/* ==================== MAIN CONTENT ==================== */}
          <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  ● Full NSE Universe
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-2 tracking-tight">NSE Scrips Screener</h1>
                <p className="text-sm text-slate-600 mt-1">Search, filter by Market Cap tier, Sub-Sector, P/E, or upside, and click any scrip for the full structured dossier.</p>
              </div>
              <div className="text-xs font-mono text-slate-600 bg-white border border-slate-200 rounded-lg px-3 py-2 self-start sm:self-auto">
                Showing <strong className="text-navy-900">{filteredRows.length.toLocaleString("en-IN")}</strong> of {rows.length.toLocaleString("en-IN")} scrips
              </div>
            </div>

            {/* Filter Toolbar */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <div className="lg:col-span-2">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Search Ticker / Name / Sector</label>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="e.g., RELIANCE, HDFC, Banks..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Market Cap Tier</label>
                <select value={capFilter} onChange={(e) => setCapFilter(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40">
                  <option value="All">All Caps</option>
                  <option value="Large Cap">Large Cap (≥ ₹50k Cr)</option>
                  <option value="Mid Cap">Mid Cap (₹15k–50k Cr)</option>
                  <option value="Small Cap">Small Cap (₹5k–15k Cr)</option>
                  <option value="Micro Cap">Micro Cap (&lt; ₹5k Cr)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Sub-Sector</label>
                <select value={sectorFilter} onChange={(e) => setSectorFilter(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40">
                  {sectors.map(s => <option key={s} value={s}>{s === "All" ? "All Sub-Sectors" : s}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">P/E Ratio</label>
                <select value={peFilter} onChange={(e) => setPeFilter(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40">
                  <option value="All">Any P/E</option>
                  <option value="Under 15">Under 15</option>
                  <option value="15 - 30">15 – 30</option>
                  <option value="Above 30">Above 30</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Analyst Upside</label>
                <select value={upsideFilter} onChange={(e) => setUpsideFilter(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40">
                  <option value="All">Any Upside</option>
                  <option value="20%+">20% &amp; above</option>
                  <option value="10%+">10% &amp; above</option>
                  <option value="Positive">Positive (&gt; 0%)</option>
                  <option value="Negative">Negative (&lt; 0%)</option>
                </select>
              </div>
            </div>

            {/* Data Table */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="repo-table w-full text-sm">
                  <thead>
                    <tr>
                      <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Ticker")}>Ticker{sortArrow("Ticker")}</th>
                      <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Name")}>Company{sortArrow("Name")}</th>
                      <th>Sub-Sector</th>
                      <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Market Cap")}>Market Cap{sortArrow("Market Cap")}</th>
                      <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Close Price")}>Price (₹){sortArrow("Close Price")}</th>
                      <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("PE Ratio")}>P/E{sortArrow("PE Ratio")}</th>
                      <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("PB Ratio")}>P/B{sortArrow("PB Ratio")}</th>
                      <th className="cursor-pointer hover:text-navy-900" onClick={() => handleSort("Percentage Upside")}>Upside %{sortArrow("Percentage Upside")}</th>
                      <th>Action</th>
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
                      return (
                        <tr key={`${ticker}-${idx}`} className="cursor-pointer" onClick={() => setSelectedScrip(row)}>
                          <td className="font-mono font-bold text-navy-900">{ticker}</td>
                          <td className="max-w-[260px] align-top" onClick={(e) => e.stopPropagation()}>
                            <div
                              onClick={() => setSelectedScrip(row)}
                              className="font-semibold text-slate-800 truncate cursor-pointer hover:text-emerald-700 transition"
                              title={getVal(row, "Name")}
                            >
                              {getVal(row, "Name")}
                            </div>
                            {researchLinks.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {researchLinks.map((l) => (
                                  <a
                                    key={l.short}
                                    href={l.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title={l.label}
                                    className="px-1.5 py-0.5 rounded text-[9px] font-semibold leading-none bg-slate-100 text-slate-600 border border-slate-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 transition"
                                  >
                                    {l.short}
                                  </a>
                                ))}
                              </div>
                            )}
                          </td>
                          <td className="text-xs text-slate-600 max-w-[200px] truncate" title={getVal(row, "Sub-Sector")}>{getVal(row, "Sub-Sector")}</td>
                          <td>
                            <div className="font-mono font-semibold text-navy-900 tabular-nums">{fmtCr(mcap)}</div>
                            <div className="text-[10px] font-semibold text-slate-500">{cap}</div>
                          </td>
                          <td className="font-mono font-semibold tabular-nums">₹{fmtNum(getVal(row, "Close Price"))}</td>
                          <td className="font-mono tabular-nums text-slate-700">{fmtNum(getVal(row, "PE Ratio"))}</td>
                          <td className="font-mono tabular-nums text-slate-700">{fmtNum(getVal(row, "PB Ratio"))}</td>
                          <td>
                            {!Number.isNaN(upside) ? (
                              <span className={`font-mono font-semibold px-2 py-0.5 rounded-full text-xs border ${upside >= 0 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
                                {upside >= 0 ? '+' : ''}{upside.toFixed(1)}%
                              </span>
                            ) : "—"}
                          </td>
                          <td onClick={(e) => e.stopPropagation()}>
                            <div className="flex flex-col gap-1.5">
                              {pd && (
                          <button
                            onClick={() => setSelectedPrice({ row, price: pd })}
                            style={{ background: scoreBg(pd.comp) }}
                            title={Number.isFinite(pd.comp) ? `Composite score ${pd.comp.toFixed(1)} / 100 · ${tierOf(pd.comp).n}` : "Price data"}
                            className="px-3 py-1 rounded-lg text-xs font-semibold text-white hover:brightness-110 transition flex items-center justify-between gap-2">
                            <span>SCORE</span>
                            {Number.isFinite(pd.comp) && <span className="font-mono px-1.5 rounded bg-white/25">{pd.comp.toFixed(1)}</span>}
                          </button>
                        )}
                              <button onClick={() => setSelectedScrip(row)} className="px-3 py-1 rounded-lg text-xs font-semibold bg-navy-900 hover:bg-navy-800 text-white transition">
                                View Detail
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    }) : (
                      <tr>
                        <td colSpan="9" className="text-center text-slate-500 py-10">No matching NSE scrips found. Try clearing filters.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer */}
              <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-slate-600">
                  <span>Rows per page:</span>
                  <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))} className="rounded border border-slate-300 bg-white px-2 py-1 font-mono">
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
          </main>

          {/* ==================== FOOTER (Matches index.html) ==================== */}
          <footer className="bg-white border-t border-slate-200 mt-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
              <div>
                <span className="font-bold text-navy-900">TRX Market Intelligence Repo</span> — Curated resource hub for NSE Nifty equities &amp; weekly index derivatives.
                <div className="mt-0.5">Educational framework only; not SEBI-registered investment advice. Verify data independently before trading. <a href="blog.html" className="text-emerald-700 font-semibold hover:underline">Read the Blog</a></div>
              </div>
              <div className="font-mono bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg whitespace-nowrap">
                {lastChecked ? `Synced ${lastChecked}` : "Data as of 20 Dec 2026, IST"}
              </div>
            </div>
          </footer>

          {selectedPrice && (
            <PriceDataModal scrip={selectedPrice.row} price={selectedPrice.price} onClose={() => setSelectedPrice(null)} />
          )}
          <ScripDetailModal scrip={selectedScrip} onClose={() => setSelectedScrip(null)} />
        </div>
      );
    }

    const root = ReactDOM.createRoot(document.getElementById("root"));
    root.render(<App />);
  </script>
</body>
</html>
