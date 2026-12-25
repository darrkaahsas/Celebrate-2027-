// Celebrate 2027 — Share flow for the wish page.
// Share button -> sponsored interstitial (closable) -> share sheet with the UNIQUE wish URL.
// The SmartLink opens only after "Continue to Share" is clicked. Sharing never depends on it.
(function (global) {
  'use strict';

  var CORE = global.CelebrateCore;
  var C = global.CELEBRATE_CONFIG || {};
  var currentUrl = null;

  function $(id) { return document.getElementById(id); }
  function open(id) { $(id).classList.add('open'); }
  function close(id) { $(id).classList.remove('open'); }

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

  function intro() {
    return '🎉 Someone has created a special New Year surprise for you!\n✨ Open your personal greeting here:';
  }

  function openShareSheet() {
    $('shareLinkText').textContent = currentUrl;
    $('shareNative').classList.toggle('hidden', !navigator.share);
    open('shareModal');
  }

  function bind(triggerId, getUrl) {
    $(triggerId).addEventListener('click', function () {
      currentUrl = getUrl();
      if (!currentUrl) { CORE.toast('Nothing to share yet.'); return; }
      open('adModal');
      setTimeout(function () { $('adContinue').focus(); }, 50);
    });

    $('adContinue').addEventListener('click', function () {
      openSmartLink();
      close('adModal');
      openShareSheet();
    });
    $('adSkip').addEventListener('click', function () {
      close('adModal');
      openShareSheet();
    });
    $('adCloseX').addEventListener('click', function () { close('adModal'); });

    $('shareWa').addEventListener('click', function () {
      if (!currentUrl) return;
      window.open('https://wa.me/?text=' + encodeURIComponent(intro() + '\n' + currentUrl), '_blank', 'noopener');
    });

    $('shareNative').addEventListener('click', function () {
      if (!currentUrl || !navigator.share) return;
      navigator.share({ title: 'Celebrate 2027', text: intro(), url: currentUrl }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        CORE.copyText(currentUrl).then(function (ok) {
          CORE.toast(ok ? 'Sharing failed, so the link was copied instead.' : 'Please copy the link shown above.');
        });
      });
    });

    $('shareCopy').addEventListener('click', function () {
      if (!currentUrl) return;
      CORE.copyText(currentUrl).then(function (ok) {
        CORE.toast(ok ? 'Wish link copied!' : 'Copy failed. Select the link above and copy it.');
      });
    });

    $('shareCloseX').addEventListener('click', function () { close('shareModal'); });

    ['adModal', 'shareModal'].forEach(function (id) {
      $(id).addEventListener('click', function (e) { if (e.target === $(id)) close(id); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close('adModal'); close('shareModal'); }
    });
  }

  global.CelebrateShare = { bind: bind };
})(window);
