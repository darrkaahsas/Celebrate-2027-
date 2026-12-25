// Celebrate 2027 — gentle generated background music + reveal chime (Web Audio, no audio files).
// Audio is created ONLY inside toggle()/chime(), which are called from a user click or tap,
// so browsers allow it. Nothing plays on page load.
(function (global) {
  'use strict';

  var ctx = null, master = null, nodes = [], on = false;

  function ensureContext() {
    if (ctx) return true;
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    return true;
  }

  function startPad() {
    // A soft C-major chord: triangle + sine voices with a slow tremolo.
    var freqs = [261.63, 329.63, 392.0, 523.25];
    freqs.forEach(function (f, i) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      var lfo = ctx.createOscillator();
      var lfoGain = ctx.createGain();
      osc.type = i % 2 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      g.gain.value = 0.04;
      lfo.frequency.value = 0.12 + i * 0.03;
      lfoGain.gain.value = 0.02;
      lfo.connect(lfoGain);
      lfoGain.connect(g.gain);
      osc.connect(g);
      g.connect(master);
      osc.start();
      lfo.start();
      nodes.push(osc, lfo, g, lfoGain);
    });
  }

  function stopPad() {
    nodes.forEach(function (n) {
      try { if (n.stop) n.stop(); } catch (e) { /* already stopped */ }
      try { n.disconnect(); } catch (e) { /* ignore */ }
    });
    nodes = [];
  }

  function toggle() {
    if (!ensureContext()) return false;
    if (ctx.state === 'suspended') ctx.resume();
    if (!on) {
      on = true;
      if (!nodes.length) startPad();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 1.2);
    } else {
      on = false;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
      setTimeout(function () { if (!on) stopPad(); }, 500);
    }
    return on;
  }

  function chime() {
    if (!on || !ensureContext()) return;
    var t = ctx.currentTime;
    [783.99, 1046.5, 1318.5].forEach(function (f, i) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * 0.12);
      g.gain.exponentialRampToValueAtTime(0.25, t + i * 0.12 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.12 + 1.4);
      o.connect(g);
      g.connect(master);
      o.start(t + i * 0.12);
      o.stop(t + i * 0.12 + 1.5);
    });
  }

  global.CelebrateAudio = {
    toggle: toggle,
    chime: chime,
    isOn: function () { return on; }
  };
})(window);
