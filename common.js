// Celebrate 2027 — shared helpers (No-Backend / URL-encoded mode)
(function (global) {
  'use strict';

  function cfg() { return global.CELEBRATE_CONFIG || {}; }

  // Bina backend ke hamesha ready rahega
  function isConfigured() {
    return true;
  }

  // Trim, collapse spaces, drop control characters, limit length.
  function clean(value, max) {
    var s = String(value == null ? '' : value)
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return max && s.length > max ? s.slice(0, max) : s;
  }

  // Unicode-safe Base64URL encode/decode (Hindi + English support)
  function encodePayload(arr) {
    var json = JSON.stringify(arr);
    var bytes = new TextEncoder().encode(json);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodePayload(str) {
    var b64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var json = new TextDecoder().decode(bytes);
    return JSON.parse(json);
  }

  // Wish data ko compact format mein encode karke ID return karta hai
  function createWish(record) {
    try {
      var packed = [
        record.receiver_name || '',
        record.sender_name || '',
        record.nickname || '',
        record.relationship || '',
        record.language || 'en',
        record.animation || 'gold',
        record.wish_key || 'universal-en'
      ];
      return Promise.resolve(encodePayload(packed));
    } catch (e) {
      return Promise.reject(new Error('Could not create wish link.'));
    }
  }

  // URL ke ID se wapas poora wish data banata hai
  function fetchWish(id) {
    try {
      var arr = decodePayload(id);
      if (!Array.isArray(arr) || arr.length < 7) return Promise.resolve(null);
      var receiver = arr[0];
      var sender = arr[1];
      var nickname = arr[2] || null;
      var relationship = arr[3] || null;
      var language = arr[4] === 'hi' ? 'hi' : 'en';
      var animation = arr[5] || 'gold';
      var wishKey = arr[6] || 'universal-en';

      var wish = global.findWishByKey ? global.findWishByKey(wishKey) : null;
      var message = (wish && global.buildWishText)
        ? global.buildWishText(wish, nickname || receiver)
        : 'Happy New Year 2027!';

      return Promise.resolve({
        receiver_name: receiver,
        sender_name: sender,
        nickname: nickname,
        relationship: relationship,
        language: language,
        animation: animation,
        wish_key: wishKey,
        message: message
      });
    } catch (e) {
      return Promise.resolve(null);
    }
  }

  // GitHub Pages ke liye sahi relative URL banata hai (wish.html?id=...)
  function wishUrl(id) {
    var base = global.location.href.split(/[?#]/)[0].replace(/[^\/]*$/, '');
    return base + 'wish.html?id=' + encodeURIComponent(id);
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
