// Celebrate 2027 — shared helpers: Supabase REST calls, IDs, input cleaning, clipboard, toast.
(function (global) {
  'use strict';

  var ID_ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789'; // no look-alike characters (l, o, 0, 1)
  var ID_LENGTH = 10;

  function cfg() { return global.CELEBRATE_CONFIG || {}; }

  function isConfigured() {
    var c = cfg();
    return !!c.SUPABASE_URL && c.SUPABASE_URL.indexOf('YOUR-') === -1 &&
      !!c.SUPABASE_ANON_KEY && c.SUPABASE_ANON_KEY.indexOf('YOUR-') === -1;
  }

  // Unguessable wish ID, generated with the browser's cryptographic random source.
  function newWishId() {
    var bytes = new Uint8Array(ID_LENGTH);
    (global.crypto || global.msCrypto).getRandomValues(bytes);
    var id = '';
    for (var i = 0; i < ID_LENGTH; i++) id += ID_ALPHABET[bytes[i] % ID_ALPHABET.length];
    return id;
  }

  // Trim, collapse spaces, drop control characters, limit length. Output is only ever shown with textContent.
  function clean(value, max) {
    var s = String(value == null ? '' : value)
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return max && s.length > max ? s.slice(0, max) : s;
  }

  function sbRequest(path, method, body, extraHeaders) {
    var c = cfg();
    var controller = global.AbortController ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 15000) : null;
    var headers = {
      'apikey': c.SUPABASE_ANON_KEY,
      'Authorization': 'Bearer ' + c.SUPABASE_ANON_KEY,
      'Content-Type': 'application/json'
    };
    Object.keys(extraHeaders || {}).forEach(function (k) { headers[k] = extraHeaders[k]; });
    return fetch(c.SUPABASE_URL + path, {
      method: method,
      headers: headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller ? controller.signal : undefined
    }).finally(function () { if (timer) clearTimeout(timer); });
  }

  function readError(res) {
    return res.text().then(function (txt) {
      try { var j = JSON.parse(txt); return j.message || j.hint || txt; }
      catch (e) { return txt || ('HTTP ' + res.status); }
    });
  }

  // Saves a wish and returns its ID. Retries with a new ID on the very rare collision.
  function createWish(record) {
    var attempt = 0;
    function trySave() {
      attempt += 1;
      var id = newWishId();
      var row = Object.assign({ id: id }, record);
      return sbRequest('/rest/v1/wishes', 'POST', row, { 'Prefer': 'return=minimal' }).then(function (res) {
        if (res.ok) return id;
        if (res.status === 409 && attempt < 3) return trySave();
        return readError(res).then(function (msg) { throw new Error(msg); });
      });
    }
    return trySave();
  }

  // Reads one wish by ID through the get_wish function (the table itself cannot be listed).
  function fetchWish(id) {
    return sbRequest('/rest/v1/rpc/get_wish', 'POST', { p_id: id }).then(function (res) {
      if (!res.ok) return readError(res).then(function (msg) { throw new Error(msg); });
      return res.json().then(function (rows) { return rows && rows.length ? rows[0] : null; });
    });
  }

  function wishUrl(id) {
    return global.location.origin + '/wish/' + encodeURIComponent(id);
  }

  // Copy text: modern clipboard API first, then a textarea fallback for older Android browsers.
  function copyText(text) {
    if (global.navigator && navigator.clipboard && global.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function toast(message, ms) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('show'); }, ms || 2600);
  }

  // Client-side courtesy cooldown between creations (real rate limiting lives in Supabase / Edge Functions).
  function cooldownLeft() {
    try {
      var last = parseInt(localStorage.getItem('c27_last_create') || '0', 10);
      var wait = (cfg().CREATE_COOLDOWN_SECONDS || 5) * 1000 - (Date.now() - last);
      return wait > 0 ? Math.ceil(wait / 1000) : 0;
    } catch (e) { return 0; }
  }
  function markCreated() {
    try { localStorage.setItem('c27_last_create', String(Date.now())); } catch (e) { /* storage blocked */ }
  }

  global.CelebrateCore = {
    isConfigured: isConfigured,
    newWishId: newWishId,
    clean: clean,
    createWish: createWish,
    fetchWish: fetchWish,
    wishUrl: wishUrl,
    copyText: copyText,
    toast: toast,
    cooldownLeft: cooldownLeft,
    markCreated: markCreated
  };
})(window);
