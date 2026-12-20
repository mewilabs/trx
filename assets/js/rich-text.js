/* =========================================================
   TRX Rich Text — renders Google Sheet cell values safely
   Supports: <b> <strong> <i> <em> <u> <s> <mark> <small> <sub> <sup>
             <code> <span> <br> <p> <div> <h1>-<h6> <ul> <ol> <li>
             <blockquote> <pre> <hr> <a href> and simple tables.
   Also: real line breaks (\n) in a cell become <br>.
   Everything else (script, style, iframe, onclick=..., etc.) is removed.

   Usage:
     TRXRich.html(value)     -> safe HTML string (blocks + inline allowed)
     TRXRich.inline(value)   -> safe HTML string (inline tags + <br> only)
     TRXRich.text(value)     -> plain text, tags stripped
     TRXRich.set(el, value)  -> el.innerHTML = TRXRich.html(value)
   ========================================================= */
(function (global) {
  'use strict';

  var INLINE = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'S', 'MARK', 'SMALL',
    'SUB', 'SUP', 'CODE', 'SPAN', 'BR', 'A']);

  var BLOCK_ALLOWED = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
    'UL', 'OL', 'LI', 'BLOCKQUOTE', 'PRE', 'HR',
    'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD']);

  var FULL = new Set(Array.from(INLINE).concat(Array.from(BLOCK_ALLOWED)));

  // Used to decide whether a newline sits next to a block element
  var BLOCK_TAGS = BLOCK_ALLOWED;

  // Removed together with their content
  var DROP = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'NOSCRIPT',
    'TEMPLATE', 'SVG', 'MATH', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT',
    'LINK', 'META', 'BASE', 'TITLE', 'HEAD']);

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function isSafeHref(h) {
    return /^(https?:\/\/|mailto:|#)/i.test((h || '').trim());
  }

  function clean(node, allowed, out) {
    node.childNodes.forEach(function (child) {
      if (child.nodeType === 3) {
        out.appendChild(document.createTextNode(child.nodeValue));
        return;
      }
      if (child.nodeType !== 1) return;

      var tag = child.tagName;
      if (DROP.has(tag)) return;

      if (allowed.has(tag)) {
        var el = document.createElement(tag.toLowerCase());
        if (tag === 'A') {
          var href = child.getAttribute('href');
          if (isSafeHref(href)) {
            el.setAttribute('href', href.trim());
            if (!/^#/.test(href.trim())) {
              el.setAttribute('target', '_blank');
              el.setAttribute('rel', 'noopener noreferrer');
            }
          }
        }
        clean(child, allowed, el);
        out.appendChild(el);
      } else {
        // Unknown tag: keep its text/children, drop the tag itself
        clean(child, allowed, out);
      }
    });
  }

  function isBlock(n) {
    return n && n.nodeType === 1 && BLOCK_TAGS.has(n.tagName);
  }

  function convertBreaks(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach(function (t) {
      if (t.parentElement && t.parentElement.closest('pre')) return;
      var s = t.nodeValue;
      if (s.indexOf('\n') === -1) return;

      var prev = t.previousSibling;
      var next = t.nextSibling;

      // Whitespace-only node at an edge or beside a block: just a space
      if (!s.trim() && (isBlock(prev) || isBlock(next) || !prev || !next)) {
        t.nodeValue = ' ';
        return;
      }

      var txt = s;
      if (isBlock(prev) || !prev) txt = txt.replace(/^\s*\n/, '');
      if (isBlock(next) || !next) txt = txt.replace(/\n\s*$/, '');

      var parts = txt.split('\n');
      var frag = document.createDocumentFragment();
      parts.forEach(function (p, i) {
        if (i) frag.appendChild(document.createElement('br'));
        if (p) frag.appendChild(document.createTextNode(p));
      });
      t.replaceWith(frag);
    });
  }

  function render(value, allowed) {
    if (value === null || value === undefined) return '';
    var s = String(value).replace(/\r\n?/g, '\n').trim();
    if (!s) return '';

    // Fast path: no tags and no line breaks
    if (s.indexOf('<') === -1 && s.indexOf('\n') === -1) return escapeHtml(s);

    // Collapse 3+ blank lines into one blank line
    s = s.replace(/\n{3,}/g, '\n\n');

    var doc = new DOMParser().parseFromString('<body>' + s, 'text/html');
    var out = document.createElement('div');
    clean(doc.body, allowed, out);
    convertBreaks(out);
    return out.innerHTML;
  }

  var TRXRich = {
    html: function (v) { return render(v, FULL); },
    inline: function (v) { return render(v, INLINE); },
    text: function (v) {
      if (v === null || v === undefined) return '';
      var doc = new DOMParser().parseFromString('<body>' + String(v), 'text/html');
      return (doc.body.textContent || '').trim();
    },
    set: function (el, v) { if (el) el.innerHTML = TRXRich.html(v); },
    escape: escapeHtml
  };

  global.TRXRich = TRXRich;
})(window);
