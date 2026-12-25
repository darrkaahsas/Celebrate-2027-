// Celebrate 2027 — homepage controller: form, live preview, saving a wish, the Share flow and the SmartLink interstitial.
(function () {
  'use strict';

  var C = window.CELEBRATE_CONFIG || {};
  var WISHES = window.CELEBRATE_WISHES;
  var FX = window.CelebrateFX;
  var CORE = window.CelebrateCore;
  var AUDIO = window.CelebrateAudio;
  var $ = function (id) { return document.getElementById(id); };

  var STYLE_SWATCH = { gold: 'gold', fireworks: 'fire', magic3d: 'magic', neon: 'neon', confetti: 'confetti' };
  var STYLE_BLURB = {
    gold: 'Golden sparks, glowing text and a royal reveal.',
    fireworks: 'Cinematic bursts across a colourful night sky.',
    magic3d: 'A glowing 3D gift box with orbiting sparkles.',
    neon: 'Neon typography, glowing orbs and a futuristic feel.',
    confetti: 'Confetti rain and floating balloons.'
  };
  var POPULAR_KEYS = ['love-en', 'family-hi', 'funny-en', 'royal-en'];

  var state = { style: 'gold', current: null, busy: false };
  var previewFx = null;
  var resultFx = null;

  // ---------- Setup ----------

  function populateCategories() {
    var seen = {};
    var sel = $('category');
    WISHES.forEach(function (w) {
      if (seen[w.cat]) return;
      seen[w.cat] = true;
      var opt = document.createElement('option');
      opt.value = w.cat;
      opt.textContent = w.label;
      sel.appendChild(opt);
    });
  }

  function buildStyleChoices() {
    var box = $('styleChoices');
    FX.STYLE_IDS.forEach(function (id) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'style-chip';
      b.dataset.style = id;
      b.setAttribute('aria-pressed', id === state.style ? 'true' : 'false');
      var sw = document.createElement('span');
      sw.className = 'swatch sw-' + STYLE_SWATCH[id];
      var nm = document.createElement('span');
      nm.className = 'name';
      nm.textContent = FX.STYLE_LABELS[id];
      b.appendChild(sw);
      b.appendChild(nm);
      b.addEventListener('click', function () { selectStyle(id); });
      box.appendChild(b);
    });
  }

  function markStylePressed() {
    Array.prototype.forEach.call(document.querySelectorAll('.style-chip'), function (b) {
      b.setAttribute('aria-pressed', b.dataset.style === state.style ? 'true' : 'false');
    });
  }

  function selectStyle(id) {
    state.style = id;
    markStylePressed();
    $('previewTitle').textContent = FX.STYLE_LABELS[id];
    runPreview();
  }

  // ---------- Live preview ----------

  function runPreview() {
    if (previewFx) { previewFx.stop(); previewFx = null; }
    var stage = $('previewStage');
    var cls = 'stage';
    if (state.style === 'magic3d') cls += ' fx-magic';
    if (state.style === 'neon') cls += ' fx-neon';
    stage.className = cls;
    $('previewGift').classList.toggle('hidden', state.style !== 'magic3d');
    previewFx = FX.play(stage, state.style);
  }

  // ---------- Wish cards (tiles, gallery, greeting) ----------

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function wishTile(w) {
    var b = el('button', 'wish-tile' + (w.lang === 'hi' ? ' hi' : ''));
    b.type = 'button';
    b.style.setProperty('--c1', w.c[0]);
    b.style.setProperty('--c2', w.c[1]);
    var preview = w.text.split('{r}').join('…');
    if (preview.length > 120) preview = preview.slice(0, 117) + '…';
    b.appendChild(el('span', 'lang', w.lang === 'hi' ? 'हिन्दी' : 'English'));
    b.appendChild(el('div', 'tag', w.label));
    b.appendChild(el('p', 'preview', preview));
    b.addEventListener('click', function () { prefill(w); });
    return b;
  }

  function fillGrid(id, list) {
    var grid = $(id);
    grid.textContent = '';
    list.forEach(function (w) { grid.appendChild(wishTile(w)); });
  }

  function prefill(w) {
    $('category').value = w.cat;
    $('language').value = w.lang;
    CORE.toast('Loaded: ' + w.label + (w.lang === 'hi' ? ' (हिन्दी)' : ' (English)'));
    $('create').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function buildGallery() {
    var grid = $('galleryGrid');
    grid.textContent = '';
    FX.STYLE_IDS.forEach(function (id) {
      var b = el('button', 'glass step');
      b.type = 'button';
      b.style.textAlign = 'left';
      b.style.cursor = 'pointer';
      var sw = el('span', 'swatch sw-' + STYLE_SWATCH[id]);
      sw.style.display = 'block';
      sw.style.height = '70px';
      sw.style.borderRadius = '12px';
      sw.style.marginBottom = '12px';
      b.appendChild(sw);
      b.appendChild(el('h3', null, FX.STYLE_LABELS[id]));
      b.appendChild(el('p', null, STYLE_BLURB[id]));
      b.addEventListener('click', function () {
        selectStyle(id);
        $('create').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      grid.appendChild(b);
    });
  }

  function findWish(category, language) {
    return WISHES.find(function (w) { return w.cat === category && w.lang === language; })
      || window.findWishByKey('universal-en');
  }

  // Renders a greeting card from stored data. Every value goes in with textContent, never innerHTML.
  function renderGreeting(container, d, animated) {
    var wish = window.findWishByKey(d.wish_key);
    container.className = 'greeting' + (d.language === 'hi' ? ' hi' : '') + (animated ? ' animated' : '');
    container.style.setProperty('--c1', wish.c[0]);
    container.style.setProperty('--c2', wish.c[1]);
    container.textContent = '';
    var toLine = 'To: ' + d.receiver_name + (d.nickname ? ' (' + d.nickname + ')' : '');
    container.appendChild(el('div', 'to', toLine));
    container.appendChild(el('h2', null, d.language === 'hi' ? 'नया साल 2027 मंगलमय हो' : 'Happy New Year 2027'));
    container.appendChild(el('p', 'wish', d.message));
    container.appendChild(el('div', 'sign', '— ' + d.sender_name));
    if (d.relationship) container.appendChild(el('div', 'rel', d.relationship));
    return container;
  }

  // ---------- Create a wish ----------

  function clearError() { $('formError').textContent = ''; }
  function showError(msg) { $('formError').textContent = msg; }

  function setBusy(on) {
    state.busy = on;
    var btn = $('generateBtn');
    btn.disabled = on;
    btn.textContent = on ? 'Creating your link…' : 'Generate my wish';
  }

  function friendlyError(err) {
    var msg = (err && err.message) || '';
    if (msg.indexOf('Too many wishes') !== -1) return msg;
    return 'We could not save your wish. Please check your connection and try again.';
  }

  function onSubmit(e) {
    e.preventDefault();
    if (state.busy) return;
    clearError();
    if (!CORE.isConfigured()) { showError('The backend is not configured yet. See README.md.'); return; }

    var receiver = CORE.clean($('receiverName').value, 60);
    var sender = CORE.clean($('senderName').value, 60);
    var nickname = CORE.clean($('nickname').value, 40);
    var relationship = CORE.clean($('relationship').value, 40);
    if (!receiver || !sender) { showError('Please enter both the receiver\'s name and your name.'); return; }

    var wait = CORE.cooldownLeft();
    if (wait) { showError('Please wait ' + wait + ' seconds before creating another wish.'); return; }

    var language = $('language').value === 'hi' ? 'hi' : 'en';
    var wish = findWish($('category').value, language);
    var message = window.buildWishText(wish, nickname || receiver);

    var record = {
      receiver_name: receiver,
      sender_name: sender,
      nickname: nickname || null,
      relationship: relationship || null,
      category: wish.cat,
      language: language,
      animation: state.style,
      wish_key: wish.key,
      message: message
    };

    setBusy(true);
    CORE.createWish(record)
      .then(function (id) {
        CORE.markCreated();
        state.current = { id: id, data: record };
        showResult();
      })
      .catch(function (err) { showError(friendlyError(err)); })
      .then(function () { setBusy(false); });
  }

  function showResult() {
    var cur = state.current;
    if (!cur) return;
    if (resultFx) { resultFx.stop(); resultFx = null; }
    var card = $('resultCard');
    var d = Object.assign({}, cur.data);
    renderGreeting(card, d, true);
    $('emptyResult').classList.add('hidden');
    $('resultBox').classList.remove('hidden');
    $('resultLinkText').textContent = CORE.wishUrl(cur.id);
    resultFx = FX.play(card, d.animation);
    $('resultPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (AUDIO && AUDIO.isOn()) AUDIO.chime();
  }

  function resetForm() {
    $('receiverName').value = '';
    $('senderName').value = '';
    $('nickname').value = '';
    $('relationship').value = '';
    $('category').value = 'love';
    $('language').value = 'en';
    clearError();
    selectStyle('gold');
    state.current = null;
    if (resultFx) { resultFx.stop(); resultFx = null; }
    $('resultBox').classList.add('hidden');
    $('emptyResult').classList.remove('hidden');
    CORE.toast('Fresh start! Create a new wish.');
    $('receiverName').focus();
  }

  function editAnother() {
    $('create').scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () { $('generateBtn').focus(); }, 500);
  }

  // ---------- Share flow: Share -> SmartLink interstitial -> share sheet ----------

  function openModal(id) { $(id).classList.add('open'); }
  function closeModal(id) { $(id).classList.remove('open'); }

  function openAdInterstitial() {
    if (!state.current) { CORE.toast('Create a wish first, then share it.'); return; }
    openModal('adModal');
    setTimeout(function () { $('adContinue').focus(); }, 50);
  }

  // Opens the SmartLink in a new tab. Only called from the "Continue to Share" click.
  // If the browser blocks it, nothing else breaks: sharing continues.
  function openSmartLink() {
    try {
      var a = document.createElement('a');
      a.href = C.SMARTLINK_URL;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (e) { /* blocked or unsupported: sharing still works */ }
  }

  function openShareSheet() {
    if (!state.current) return;
    var url = CORE.wishUrl(state.current.id);
    $('shareLinkText').textContent = url;
    $('shareNative').classList.toggle('hidden', !navigator.share);
    openModal('shareModal');
  }

  function shareIntro() {
    return '🎉 Someone has created a special New Year surprise for you!\n✨ Open your personal greeting here:';
  }

  function shareWhatsApp() {
    if (!state.current) return;
    var text = shareIntro() + '\n' + CORE.wishUrl(state.current.id);
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  }

  function shareNative() {
    if (!state.current || !navigator.share) return;
    var url = CORE.wishUrl(state.current.id);
    navigator.share({ title: 'Celebrate 2027', text: shareIntro(), url: url }).catch(function (err) {
      if (err && err.name === 'AbortError') return;
      CORE.copyText(url).then(function (ok) {
        CORE.toast(ok ? 'Sharing failed, so the link was copied instead.' : 'Please copy the link shown above.');
      });
    });
  }

  function copyWishLink() {
    if (!state.current) return;
    CORE.copyText(CORE.wishUrl(state.current.id)).then(function (ok) {
      CORE.toast(ok ? 'Wish link copied!' : 'Copy failed. Select the link above and copy it.');
    });
  }

  function siteWhatsApp() {
    var text = '🎉 Celebrate 2027: create a cinematic New Year wish for someone you love!\n' + window.location.origin + '/';
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  }

  function copySite() {
    CORE.copyText(window.location.origin + '/').then(function (ok) {
      CORE.toast(ok ? 'Site link copied!' : 'Copy failed. Please copy the address bar link.');
    });
  }

  // ---------- Hero countdown (Indian Standard Time) ----------

  function startCountdown() {
    var target = Date.parse('2027-01-01T00:00:00+05:30');
    var box = $('heroCountdown');
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function tick() {
      var d = target - Date.now();
      if (d <= 0) { box.textContent = 'Happy New Year 2027! 🎉'; clearInterval(timer); return; }
      var days = Math.floor(d / 864e5);
      var h = Math.floor((d % 864e5) / 36e5);
      var m = Math.floor((d % 36e5) / 6e4);
      var s = Math.floor((d % 6e4) / 1e3);
      box.textContent = 'Countdown to 2027 (IST): ' + days + 'd ' + pad(h) + 'h ' + pad(m) + 'm ' + pad(s) + 's';
    }
    var timer = setInterval(tick, 1000);
    tick();
  }

  // ---------- Wire up ----------

  function init() {
    populateCategories();
    buildStyleChoices();
    buildGallery();
    fillGrid('popularGrid', POPULAR_KEYS.map(function (k) { return window.findWishByKey(k); }));
    fillGrid('exploreGrid', WISHES);
    selectStyle(state.style);
    startCountdown();

    if (!CORE.isConfigured()) {
      $('configNotice').classList.remove('hidden');
      $('generateBtn').disabled = true;
    }

    $('wishForm').addEventListener('submit', onSubmit);
    $('previewReplay').addEventListener('click', function () {
      runPreview();
      if (previewFx) previewFx.burst();
    });
    $('shareWishBtn').addEventListener('click', openAdInterstitial);
    $('editWishBtn').addEventListener('click', editAnother);
    $('newWishBtn').addEventListener('click', resetForm);
    $('resultCopyBtn').addEventListener('click', copyWishLink);

    $('adContinue').addEventListener('click', function () {
      openSmartLink();
      closeModal('adModal');
      openShareSheet();
    });
    $('adSkip').addEventListener('click', function () {
      closeModal('adModal');
      openShareSheet();
    });
    $('adCloseX').addEventListener('click', function () { closeModal('adModal'); });

    $('shareWa').addEventListener('click', shareWhatsApp);
    $('shareNative').addEventListener('click', shareNative);
    $('shareCopy').addEventListener('click', copyWishLink);
    $('shareCloseX').addEventListener('click', function () { closeModal('shareModal'); });

    $('siteWhatsApp').addEventListener('click', siteWhatsApp);
    $('siteCopy').addEventListener('click', copySite);

    ['adModal', 'shareModal'].forEach(function (id) {
      $(id).addEventListener('click', function (e) { if (e.target === $(id)) closeModal(id); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeModal('adModal'); closeModal('shareModal'); }
    });
  }

  init();
})();
