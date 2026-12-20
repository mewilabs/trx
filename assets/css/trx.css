html { scroll-behavior: smooth; }
body { font-family: 'Inter', system-ui, sans-serif; background-color: #f8fafc; color: #0f172a; -webkit-font-smoothing: antialiased; }
.tabular-nums { font-variant-numeric: tabular-nums; }

::-webkit-scrollbar { height: 6px; width: 6px; }
::-webkit-scrollbar-track { background: #f1f5f9; }
::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 999px; }
::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

.repo-table th, .repo-table td { text-align: left; padding: 0.75rem 1rem; border-bottom: 1px solid #e2e8f0; vertical-align: middle; }
.repo-table thead th { background-color: #f1f5f9; color: #334155; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; white-space: nowrap; }
.repo-table tbody tr:hover { background-color: #f8fafc; }

.tooltip-wrap { position: relative; display: inline-flex; align-items: center; cursor: help; }
.tooltip-wrap .tooltip-text {
  visibility: hidden; opacity: 0; position: absolute; bottom: calc(100% + 8px); left: 50%;
  transform: translateX(-50%) translateY(4px); background-color: #0b1628; color: #f8fafc;
  font-size: 0.72rem; font-weight: 500; line-height: 1.35; padding: 0.45rem 0.7rem; border-radius: 0.5rem;
  white-space: normal; width: max-content; max-width: 220px; text-align: left;
  box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.25); transition: all 0.16s ease; z-index: 60; pointer-events: none;
}
.tooltip-wrap .tooltip-text::after { content: ''; position: absolute; top: 100%; left: 50%; margin-left: -5px; border-width: 5px; border-style: solid; border-color: #0b1628 transparent transparent transparent; }
.tooltip-wrap:hover .tooltip-text, .tooltip-wrap:focus .tooltip-text { visibility: visible; opacity: 1; transform: translateX(-50%) translateY(0); }

.nav-dropdown-panel { display: none; opacity: 0; transform: translateY(6px); transition: opacity 0.15s ease, transform 0.15s ease; }
.nav-dropdown:hover .nav-dropdown-panel, .nav-dropdown.open .nav-dropdown-panel { display: block; opacity: 1; transform: translateY(0); }

.view-section { display: none; animation: fadeSlide 0.2s ease-out; }
.view-section.active { display: block; }
@keyframes fadeSlide { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }

.doc-prose { font-size: 0.95rem; line-height: 1.75; color: #1e293b; overflow-wrap: anywhere; }
.card-prose { font-size: 0.875rem; line-height: 1.6; color: #475569; overflow-wrap: anywhere; }

#toast-container { position: fixed; bottom: 1.25rem; right: 1.25rem; z-index: 100; }
#site-header { min-height: 4rem; }

/* Append to assets/css/trx.css (or load as a separate stylesheet).
   Tailwind's preflight strips heading sizes, list bullets and bold,
   so rendered sheet content needs these rules. Colours inherit, so it
   works on both light cards and dark (navy) cards. */

.rich { line-height: 1.65; overflow-wrap: anywhere; }

.rich b, .rich strong { font-weight: 700; }
.rich i, .rich em { font-style: italic; }
.rich u { text-decoration: underline; }
.rich s { text-decoration: line-through; }
.rich small { font-size: .85em; opacity: .85; }
.rich sub { vertical-align: sub; font-size: .75em; }
.rich sup { vertical-align: super; font-size: .75em; }
.rich mark { background: #fef08a; color: #0b1220; padding: 0 .2em; border-radius: 3px; }
.rich code {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: .85em; background: rgba(148,163,184,.18);
  padding: .1em .35em; border-radius: 4px;
}
.rich a { color: #059669; text-decoration: underline; }
.rich a:hover { color: #047857; }

.rich h1, .rich h2, .rich h3, .rich h4, .rich h5, .rich h6 {
  font-weight: 800; line-height: 1.25; margin: 1em 0 .4em; color: inherit;
}
.rich h1 { font-size: 1.5rem; }
.rich h2 { font-size: 1.25rem; }
.rich h3 { font-size: 1.1rem; }
.rich h4, .rich h5, .rich h6 { font-size: 1rem; }

.rich p { margin: 0 0 .75em; }
.rich ul { list-style: disc; padding-left: 1.25rem; margin: .5em 0; }
.rich ol { list-style: decimal; padding-left: 1.25rem; margin: .5em 0; }
.rich li { margin: .2em 0; }
.rich blockquote {
  border-left: 3px solid #34d399; padding-left: .9rem;
  margin: .75em 0; opacity: .9;
}
.rich pre {
  white-space: pre-wrap; background: rgba(148,163,184,.15);
  padding: .75rem; border-radius: 8px; font-size: .85em; overflow-x: auto;
}
.rich hr { border: 0; border-top: 1px solid rgba(148,163,184,.4); margin: 1em 0; }
.rich table { width: 100%; border-collapse: collapse; margin: .75em 0; font-size: .9em; }
.rich th, .rich td { border: 1px solid rgba(148,163,184,.35); padding: .4rem .6rem; text-align: left; }
.rich th { background: rgba(148,163,184,.15); font-weight: 700; }

/* No extra top/bottom gap for the first/last element */
.rich > :first-child { margin-top: 0; }
.rich > :last-child { margin-bottom: 0; }
