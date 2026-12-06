// ==UserScript==
// @name         Aincrad GetKey Bypass
// @namespace    aincrad-bypass
// @version      1.0.0
// @description  Bypass getkey Aincrad: auto klik step, auto ambil key dari response/DOM, auto copy + simpan
// @author       Arena
// @match        *://aincradmod.com/getkey
// @match        *://aincradmods.com/getkey
// @run-at       document-start
// @grant        unsafeWindow
// ==/UserScript==

(function () {
  'use strict';

  var STORE_KEY = 'aincrad_bypass_keys';
  var found = [];

  /* ---------- penyimpanan ---------- */
  function save(k) {
    try {
      var cur = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
      if (cur.indexOf(k) < 0) { cur.push(k); localStorage.setItem(STORE_KEY, JSON.stringify(cur)); }
    } catch (e) {}
  }
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); } catch (e) { return []; }
  }

  /* ---------- notifikasi ---------- */
  var toastTimer = null;
  function toast(msg) {
    var d = document.getElementById('aincrad_bypass_toast');
    if (!d) {
      d = document.createElement('div');
      d.id = 'aincrad_bypass_toast';
      d.style.cssText = 'position:fixed;top:16px;right:16px;z-index:2147483647;background:#0b7a2e;color:#fff;' +
        'padding:12px 18px;border-radius:10px;font:bold 14px monospace;box-shadow:0 4px 16px rgba(0,0,0,.5);' +
        'max-width:320px;word-break:break-all;cursor:pointer;';
      document.documentElement.appendChild(d);
      d.title = 'Klik untuk salin key';
      d.addEventListener('click', function () { copy(msg); toast('Key sudah disalin!'); });
    }
    d.textContent = msg;
    d.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { d.style.display = 'none'; }, 6000);
  }
  function copy(k) {
    try {
      if (navigator.clipboard) { navigator.clipboard.writeText(k); return; }
    } catch (e) {}
    try {
      var t = document.createElement('textarea');
      t.value = k; document.body.appendChild(t); t.select();
      document.execCommand('copy'); t.remove();
    } catch (e) {}
  }

  /* ---------- deteksi pola key ---------- */
  var PATTERNS = [
    /AINCRAD-[A-Z0-9]{2,}-[A-Z0-9]{2,}/gi,
    /AINCRAD[\s_-]*[A-Z0-9][A-Z0-9_-]{3,}/gi,
    /[A-F0-9]{8}-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{12}/gi,
    /(?:^|[^A-Za-z0-9])(KEY|TOKEN|ACCESS)[\s_-]*[:=]?\s*([A-Z0-9][A-Z0-9_-]{5,})/gi
  ];

  function scanText(t) {
    if (!t || typeof t !== 'string' || t.length > 50000) return;
    for (var p = 0; p < PATTERNS.length; p++) {
      var m = t.match(PATTERNS[p]);
      if (m) {
        for (var i = 0; i < m.length; i++) {
          var k = (PATTERNS[p].lastIndex = 0, m[i]).replace(/^[A-Z]+\s*[_-]?\s*[:=]?\s*/i, '').trim();
          if (k && k.length >= 5 && found.indexOf(k) < 0) {
            found.push(k);
            save(k);
            toast('KEY TERAKASIR: ' + k);
            copy(k);
          }
        }
      }
    }
  }

  function scanSources() {
    try { scanText(location.href); } catch (e) {}
    try { scanText(document.cookie); } catch (e) {}
    try { for (var i = 0; i < localStorage.length; i++) scanText(localStorage.getItem(localStorage.key(i))); } catch (e) {}
    try { for (var j = 0; j < sessionStorage.length; j++) scanText(sessionStorage.getItem(sessionStorage.key(j))); } catch (e) {}
    try {
      var els = document.querySelectorAll('input[type=text], input[type=password], textarea, [contenteditable]');
      for (var n = 0; n < els.length; n++) scanText(els[n].value || els[n].textContent);
    } catch (e) {}
    try { var sc = document.querySelectorAll('script'); for (var q = 0; q < sc.length; q++) if (sc[q].textContent) scanText(sc[q].textContent); } catch (e) {}
    try { scanText(document.body ? document.body.innerText : ''); } catch (e) {}
    try { ['__NB_RESULT_KEY__', '__AINCRAD_KEY__', '__KEY__'].forEach(function (v) { if (window[v]) scanText(String(window[v])); }); } catch (e) {}
  }

  /* ---------- hook network (fetch + XHR) ---------- */
  function hookNetwork() {
    var w = (typeof unsafeWindow !== 'undefined') ? unsafeWindow : window;

    if (w.fetch && !w.__aincHooked) {
      w.__aincHooked = true;
      var _fetch = w.fetch;
      w.fetch = function (u, o) {
        return _fetch.apply(this, arguments).then(function (r) {
          try { r.clone().text().then(scanText); } catch (e) {}
          return r;
        });
      };
    }

    if (w.XMLHttpRequest && !w.XMLHttpRequest.prototype.__aincHooked) {
      w.XMLHttpRequest.prototype.__aincHooked = true;
      var _open = w.XMLHttpRequest.prototype.open;
      var _send = w.XMLHttpRequest.prototype.send;
      w.XMLHttpRequest.prototype.open = function () {
        this.__aincUrl = arguments[0];
        return _open.apply(this, arguments);
      };
      w.XMLHttpRequest.prototype.send = function () {
        this.addEventListener('load', function () {
          try { scanText(this.responseText); } catch (e) {}
        });
        return _send.apply(this, arguments);
      };
    }
  }

  if (w.WebSocket && !w.__aincHookedW) {
    w.__aincHookedW = true;
    var _WS = w.WebSocket;
    w.WebSocket = function (u, pr) {
      var s = new _WS(u, pr);
      s.addEventListener('message', function (e) { try { scanText(e.data); } catch (e2) {} });
      return s;
    };
  }

  /* ---------- auto klik tombol step ---------- */
  function autoClickStep() {
    var btns = document.querySelectorAll('button, a, input[type=submit], input[type=button]');
    var clicked = false;
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.offsetParent === null || b.getClientRects().length === 0) continue;
      var t = ((b.textContent || '') + ' ' + (b.value || '') + ' ' + (b.getAttribute('aria-label') || '')).toLowerCase();
      if (/continue|next|get\s*key|unlock|claim|start|proceed|verifikasi|lanjut|step|confirm/.test(t)) {
        b.click();
        clicked = true;
        toast('Step otomatis diklik, nunggu key...');
        break;
      }
    }
    if (!clicked && document.body && /get\s*key|free key/i.test(document.title + ' ' + location.href)) {
      toast('Waiting: tombol step belum muncul...');
    }
  }

  /* ---------- isi ulang key yang tersimpan ke input ---------- */
  function fillStoredKeys() {
    load().forEach(function (k) {
      try {
        var els = document.querySelectorAll('input[type=text], input[type=password], textarea');
        for (var i = 0; i < els.length; i++) {
          if (!els[i].value || els[i].value.length < 4) {
            els[i].value = k;
            els[i].dispatchEvent(new Event('input', { bubbles: true }));
            els[i].dispatchEvent(new Event('change', { bubbles: true }));
          }
        }
      } catch (e) {}
    });
  }

  /* ---------- boot ---------- */
  hookNetwork();

  function submitForms() {
    try {
      var fs = document.querySelectorAll('form');
      for (var i = 0; i < fs.length; i++) {
        var btn = fs[i].querySelector('button[type=submit],input[type=submit]');
        if (btn) { btn.click(); return; }
      }
    } catch (e) {}
  }

  function start() {
    fillStoredKeys();
    scanSources();
    autoClickStep();
    // ulangi scanning + klik terus sampai key ketangkep
    setInterval(function () {
      scanSources();
      if (found.length === 0) autoClickStep();
      else { fillStoredKeys(); submitForms(); }
    }, 1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
