/* Shared layout: injects header.html / footer.html and handles menu behaviour.
   Requires http(s) — fetch() does not work when opened via file://. */
(function () {
  const VIEW_GROUP = {
    'market-pulse': 'home', about: 'home', contact: 'home',
    derivatives: 'derivatives', 'option-strategies': 'derivatives',
    smallcases: 'advisory', playbook: 'advisory',
    library: 'references', research: 'references'
  };
  const ACTIVE = ['bg-white/15', 'text-white'];

  function clearActive() {
    document.querySelectorAll('.nav-link').forEach(b => b.classList.remove(...ACTIVE));
  }
  // Highlight menu for an in-page view (index.html sections)
  window.trxSetActive = function (viewId) {
    clearActive();
    const g = VIEW_GROUP[viewId];
    if (g) document.querySelector('.nav-link[data-group="' + g + '"]')?.classList.add(...ACTIVE);
  };
  // Highlight menu for a standalone page (NSE_scrips.html, blog.html, tracker.html)
  function setActiveByFile() {
    const file = location.pathname.split('/').pop() || 'index.html';
    const el = document.querySelector('[data-file="' + file + '"]');
    if (!el) return false;
    clearActive();
    (el.classList.contains('nav-link') ? el : el.closest('.nav-dropdown')?.querySelector('.nav-link'))?.classList.add(...ACTIVE);
    return true;
  }
  function closeMenus() {
    document.querySelectorAll('.nav-dropdown').forEach(d => d.classList.remove('open'));
    document.getElementById('mobile-menu')?.classList.add('hidden');
  }

  async function inject(id, url) {
    const el = document.getElementById(id);
    if (!el) return;
    try {
      const r = await fetch(url, { cache: 'no-cache' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      el.innerHTML = await r.text();
    } catch (e) {
      console.error('layout: failed to load ' + url, e);
      el.innerHTML = '<div class="p-3 text-xs text-rose-700 bg-rose-50">Could not load ' + url + ' (' + e.message + '). Serve over http(s), not file://.</div>';
    }
  }

  // Click handling (delegated, so it works for injected markup)
  document.addEventListener('click', function (e) {
    const dd = e.target.closest('[data-dd]');
    if (dd) {
      const box = document.getElementById(dd.dataset.dd);
      const wasOpen = box.classList.contains('open');
      document.querySelectorAll('.nav-dropdown').forEach(d => d.classList.remove('open'));
      if (!wasOpen) box.classList.add('open');
      return;
    }
    if (e.target.closest('#mobile-menu-btn')) {
      document.getElementById('mobile-menu').classList.toggle('hidden');
      return;
    }
    const a = e.target.closest('a[data-view]');
    if (a) {
      const v = a.dataset.view;
      // Already on index.html with that section: switch in-page, no reload
      if (typeof window.navigateTo === 'function' && document.getElementById('view-' + v)) {
        e.preventDefault();
        window.navigateTo(v);
      }
      closeMenus();
      return;
    }
    if (!e.target.closest('.nav-dropdown')) {
      document.querySelectorAll('.nav-dropdown').forEach(d => d.classList.remove('open'));
    }
  });

  Promise.all([inject('site-header', 'header.html'), inject('site-footer', 'footer.html')]).then(function () {
    if (!setActiveByFile()) {
      window.trxSetActive(window.TRX_CURRENT_VIEW || location.hash.slice(1) || 'market-pulse');
    }
    document.dispatchEvent(new Event('trx:layout-ready'));
  });
})();
