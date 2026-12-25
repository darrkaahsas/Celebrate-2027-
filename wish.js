// Celebrate 2027 — wish page: loads one saved greeting by its unique ID and plays the opening sequence.
// Flow: countdown 3-2-1 -> tap gift -> Happy New Year 2027 -> reveal the exact saved greeting.
(function () {
  'use strict';

  var FX = window.CelebrateFX;
  var CORE = window.CelebrateCore;
  var AUDIO = window.CelebrateAudio;
  var $ = function (id) { return document.getElementById(id); };
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var wishId = null;
  var row = null;
  var style = 'gold';
  var openingFx = null;
  var revealFx = null;
  var overlayFx = [];
  var timers = [];
  var revealed = false;
  var opened = false;

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function findWishByKeyLocal(key) {
    return window.findWishByKey(key);
  }

  // Renders the saved greeting. All values use textContent, so user input can never run as HTML.
  function renderGreeting(container, d) {
    var wish = findWishByKeyLocal(d.wish_key);
    container.className = 'greeting animated' + (d.language === 'hi' ? ' hi' : '');
    container.style.setProperty('--c1', wish.c[0]);
    container.style.setProperty('--c2', wish.c[1]);
    container.textContent = '';
    container.appendChild(el('div', 'to', 'To: ' + d.receiver_name + (d.nickname ? ' (' + d.nickname + ')' : '')));
    container.appendChild(el('h2', null, d.language === 'hi' ? 'नया साल 2027 मंगलमय हो' : 'Happy New Year 2027'));
    container.appendChild(el('p', 'wish', d.message));
    container.appendChild(el('div', 'sign', '— ' + d.sender_name));
    if (d.relationship) container.appendChild(el('div', 'rel', d.relationship));
  }

  function safeStyle(name) {
    return FX.STYLE_IDS.indexOf(name) >= 0 ? name : 'gold';
  }

  function showNotFound(message) {
    $('loading').classList.add('hidden');
    $('opening').classList.add('hidden');
    $('reveal').classList.add('hidden');
    $('notFoundText').textContent = message;
    $('notFound').classList.remove('hidden');
  }

  // ---------- Opening sequence ----------

  function restartPop(node) {
    node.style.animation = 'none';
    void node.offsetWidth; // force reflow so the animation plays again
    node.style.animation = '';
  }

  function startOpening() {
    $('loading').classList.add('hidden');
    var opening = $('opening');
    opening.classList.remove('hidden');
    openingFx = FX.play(opening, style);

    if (reduced) { reveal(); return; }

    var count = $('countNum');
    $('phaseCount').classList.remove('hidden');
    ['3', '2', '1'].forEach(function (n, i) {
      later(function () {
        count.textContent = n;
        restartPop(count);
        if (openingFx) openingFx.burst();
      }, i * 950);
    });
    later(function () {
      $('phaseCount').classList.add('hidden');
      $('phaseGift').classList.remove('hidden');
    }, 3 * 950);
  }

  function openGift() {
    if (opened || revealed) return;
    opened = true;
    $('openGiftBtn').disabled = true;
    $('giftBox').classList.add('open');
    if (openingFx) openingFx.burst();
    later(function () {
      $('phaseGift').classList.add('hidden');
      $('phaseHny').classList.remove('hidden');
      if (openingFx) openingFx.burst();
    }, 900);
    later(reveal, 900 + 3300);
  }

  // Smooth transition into the personalised greeting.
  function reveal() {
    if (revealed || !row) return;
    revealed = true;
    clearTimers();
    var opening = $('opening');
    opening.classList.add('fade-out');
    later(function () {
      if (openingFx) { openingFx.stop(); openingFx = null; }
      opening.classList.add('hidden');
      opening.classList.remove('fade-out');
    }, 900);

    renderGreeting($('wishCard'), row);
    $('reveal').classList.remove('hidden');
    revealFx = FX.play($('wishCard'), style);
    document.title = 'Happy New Year 2027 · for ' + row.receiver_name;
    if (AUDIO.isOn()) AUDIO.chime();
  }

  // ---------- Controls ----------

  function fullScreenEffect(name, ms, burstOnce) {
    var layer = el('div', 'fx-overlay');
    document.body.appendChild(layer);
    var fx = FX.play(layer, name, { max: 260 });
    if (burstOnce) fx.burst();
    var entry = { fx: fx, layer: layer };
    overlayFx.push(entry);
    // Plain setTimeout, so skipping the intro never leaves this effect running.
    setTimeout(function () {
      fx.stop();
      if (layer.parentNode) layer.parentNode.removeChild(layer);
      overlayFx = overlayFx.filter(function (e) { return e !== entry; });
    }, ms);
  }

  function spawnHeart() {
    var h = el('span', 'heart-particle', ['❤️', '💖', '💕', '💗', '💛'][Math.floor(Math.random() * 5)]);
    h.style.left = (5 + Math.random() * 90) + 'vw';
    h.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
    h.style.setProperty('--rot', (Math.random() * 60 - 30) + 'deg');
    document.body.appendChild(h);
    h.addEventListener('animationend', function () { if (h.parentNode) h.parentNode.removeChild(h); });
  }

  function floatHearts() {
    for (var i = 0; i < 18; i++) setTimeout(spawnHeart, i * 140);
  }

  function bindControls() {
    $('openGiftBtn').addEventListener('click', openGift);
    $('skipIntro').addEventListener('click', reveal);

    $('musicBtn').addEventListener('click', function () {
      var on = AUDIO.toggle();
      this.setAttribute('aria-pressed', on ? 'true' : 'false');
      this.textContent = on ? 'Music: On' : 'Music: Off';
    });

    $('fireworksBtn').addEventListener('click', function () { fullScreenEffect('fireworks', 4500, true); });
    $('confettiBtn').addEventListener('click', function () { fullScreenEffect('confetti', 5000, true); });
    $('heartsBtn').addEventListener('click', floatHearts);
  }

  // ---------- Start ----------

  function readIdFromUrl() {
    var m = window.location.pathname.match(/\/wish\/([^\/?#]+)/);
    var raw = m ? decodeURIComponent(m[1]) : new URLSearchParams(window.location.search).get('id');
    return raw && /^[a-z0-9]{4,40}$/i.test(raw) ? raw : null;
  }

  function init() {
    bindControls();
    wishId = readIdFromUrl();
    if (!wishId) { showNotFound('The link looks incomplete. Please check that you copied the whole address.'); return; }
    if (!CORE.isConfigured()) { showNotFound('This site is not connected to its backend yet, so greetings cannot be loaded.'); return; }

    CelebrateShare.bind('shareBtn', function () { return CORE.wishUrl(wishId); });

    CORE.fetchWish(wishId)
      .then(function (data) {
        if (!data) { showNotFound('The link may be wrong, or the greeting may have been removed.'); return; }
        row = data;
        style = safeStyle(row.animation);
        startOpening();
      })
      .catch(function () {
        showNotFound('We could not load this greeting. Please try again in a moment.');
      });
  }

  init();
})();
