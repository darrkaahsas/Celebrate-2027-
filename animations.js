// Celebrate 2027 — five animation styles on one lightweight canvas engine.
// Usage:  var fx = CelebrateFX.play(hostElement, 'fireworks', { max: 300 });
//         fx.burst();  fx.stop();
// Styles: gold | fireworks | magic3d | neon | confetti
// Respects prefers-reduced-motion (no particle loop), pauses when the tab is hidden,
// and caps particle counts for phones.
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;
  var PALETTE = ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#c77dff', '#ffffff', '#ff9f1c'];
  var GOLD = ['#ffd700', '#fff1a8', '#ffb300', '#fff8dc', '#f5c542'];
  var NEON = ['#00f5ff', '#ff00e6', '#b6ff00', '#7c4dff'];

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function reducedMotion() {
    return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  var STYLES = {
    // 1. Royal Gold Celebration — rising golden sparks with warm glow
    gold: {
      emit: function (s, W, H, sec) {
        var out = [];
        s.acc += sec * 40;
        while (s.acc >= 1) {
          s.acc -= 1;
          out.push({ x: rnd(0, W), y: H + 8, vx: rnd(-0.25, 0.25), vy: rnd(-1.9, -0.7),
            r: rnd(1.2, 3.2), life: 1, dec: rnd(0.004, 0.008), col: pick(GOLD) });
        }
        return out;
      },
      burst: function (W, H) {
        var out = [];
        for (var i = 0; i < 60; i++) {
          var a = rnd(-Math.PI, 0), sp = rnd(1, 4);
          out.push({ x: W / 2, y: H * 0.8, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: rnd(1.5, 3.5),
            life: 1, dec: 0.012, col: pick(GOLD), g: 0.03 });
        }
        return out;
      },
      step: function (p) { p.vy += (p.g || 0); p.x += p.vx; p.y += p.vy; p.life -= p.dec; },
      draw: function (ctx, p) {
        ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
      }
    },

    // 2. Fireworks Explosion — rockets burst into colourful sparks
    fireworks: {
      emit: function (s, W, H, sec) {
        var out = [];
        s.acc += sec;
        if (s.acc > s.next) {
          s.acc = 0; s.next = rnd(0.6, 1.3);
          out = burstAt(rnd(W * 0.15, W * 0.85), rnd(H * 0.12, H * 0.5), 42);
        }
        return out;
      },
      burst: function (W, H) { return burstAt(rnd(W * 0.2, W * 0.8), rnd(H * 0.15, H * 0.45), 60); },
      step: function (p) { p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.04; p.x += p.vx; p.y += p.vy; p.life -= p.dec; },
      draw: function (ctx, p) {
        ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
      }
    },

    // 3. Magical 3D Reveal — sparkles orbiting a glowing centre (the gift box sits above the canvas)
    magic3d: {
      emit: function (s, W, H, sec) {
        var out = [];
        s.acc += sec * 26;
        while (s.acc >= 1) {
          s.acc -= 1;
          out.push({ cx: W / 2, cy: H / 2, a: rnd(0, TAU), d: rnd(W * 0.18, W * 0.42), w: rnd(0.012, 0.03),
            r: rnd(1, 2.6), life: 1, dec: rnd(0.003, 0.006), col: pick(['#e0c3fc', '#8ec5fc', '#ffd700', '#ffffff']) });
        }
        return out;
      },
      burst: function (W, H) {
        var out = [];
        for (var i = 0; i < 40; i++) {
          out.push({ cx: W / 2, cy: H / 2, a: (i / 40) * TAU, d: W * 0.3, w: 0.02, r: 2, life: 1, dec: 0.008,
            col: pick(['#e0c3fc', '#ffd700', '#ffffff']) });
        }
        return out;
      },
      step: function (p) { p.a += p.w; p.life -= p.dec; p.x = p.cx + Math.cos(p.a) * p.d; p.y = p.cy + Math.sin(p.a) * p.d * 0.55; },
      draw: function (ctx, p) {
        ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
      }
    },

    // 4. Neon Universe — drifting neon orbs with glowing halos
    neon: {
      emit: function (s, W, H, sec) {
        var out = [];
        s.acc += sec * 6;
        while (s.acc >= 1) {
          s.acc -= 1;
          out.push({ x: rnd(0, W), y: rnd(0, H), vx: rnd(-0.5, 0.5), vy: rnd(-0.5, 0.5),
            r: rnd(6, 16), life: 1, dec: rnd(0.0015, 0.003), col: pick(NEON) });
        }
        return out;
      },
      burst: function (W, H) {
        var out = [];
        for (var i = 0; i < 14; i++) {
          out.push({ x: W / 2, y: H / 2, vx: rnd(-2, 2), vy: rnd(-2, 2), r: rnd(8, 18),
            life: 1, dec: 0.01, col: pick(NEON) });
        }
        return out;
      },
      step: function (p) { p.x += p.vx; p.y += p.vy; p.life -= p.dec; },
      draw: function (ctx, p) {
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.4);
        g.addColorStop(0, p.col); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = Math.max(0, p.life) * 0.55; ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 2.4, 0, TAU); ctx.fill();
      }
    },

    // 5. Confetti Party — falling confetti plus floating balloons
    confetti: {
      emit: function (s, W, H, sec) {
        var out = [];
        s.acc += sec * 30;
        while (s.acc >= 1) {
          s.acc -= 1;
          var balloon = Math.random() < 0.08;
          out.push(balloon ? {
            kind: 'balloon', x: rnd(0, W), y: H + 30, vx: rnd(-0.2, 0.2), vy: rnd(-1.1, -0.6), sway: rnd(0.5, 1.2),
            t: rnd(0, TAU), r: rnd(14, 20), life: 1, dec: 0.0015, col: pick(PALETTE)
          } : {
            kind: 'piece', x: rnd(0, W), y: -12, vx: 0, vy: rnd(1.2, 2.6), sway: rnd(0.4, 1.4),
            t: rnd(0, TAU), rot: rnd(0, TAU), vr: rnd(-0.1, 0.1), w: rnd(5, 9), h: rnd(3, 5),
            life: 1, dec: 0.002, col: pick(PALETTE)
          });
        }
        return out;
      },
      burst: function (W, H) {
        var out = [];
        for (var i = 0; i < 90; i++) {
          out.push({ kind: 'piece', x: rnd(0, W), y: rnd(-H * 0.3, 0), vx: 0, vy: rnd(1, 3), sway: rnd(0.4, 1.4),
            t: rnd(0, TAU), rot: rnd(0, TAU), vr: rnd(-0.15, 0.15), w: rnd(5, 9), h: rnd(3, 5),
            life: 1, dec: 0.0015, col: pick(PALETTE) });
        }
        return out;
      },
      step: function (p) {
        p.t += 0.05; p.y += p.vy; p.x += Math.sin(p.t) * p.sway;
        if (p.kind === 'piece') { p.rot += p.vr; } else { p.y += p.vy * 0.2; }
        p.life -= p.dec;
      },
      draw: function (ctx, p) {
        ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.col;
        if (p.kind === 'balloon') {
          ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 0.8, p.r, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x, p.y + p.r); ctx.lineTo(p.x, p.y + p.r + 22); ctx.stroke();
        } else {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
        }
      }
    }
  };

  function burstAt(cx, cy, n) {
    var out = [], col = pick(PALETTE);
    for (var i = 0; i < n; i++) {
      var a = (i / n) * TAU, sp = rnd(1.5, 4.2);
      out.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: rnd(1.2, 2.4),
        life: 1, dec: rnd(0.012, 0.02), col: Math.random() < 0.3 ? pick(PALETTE) : col });
    }
    return out;
  }

  function play(host, styleName, opts) {
    opts = opts || {};
    var style = STYLES[styleName] ? styleName : 'gold';
    var st = STYLES[style];
    var noop = { stop: function () {}, burst: function () {} };
    if (!host) return noop;
    if (reducedMotion()) { host.setAttribute('data-fx', style); return noop; }

    var canvas = document.createElement('canvas');
    canvas.className = 'fx-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    var W = 0, H = 0;
    var mobile = global.innerWidth < 700;
    var cap = opts.max || (mobile ? 200 : 380);
    var particles = [];
    var state = { acc: 0, next: 0.2 };
    var last = performance.now();
    var raf = 0, running = true;

    function resize() {
      var r = host.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    var ro = null;
    if (global.ResizeObserver) { ro = new ResizeObserver(resize); ro.observe(host); }
    else { global.addEventListener('resize', resize); }

    function frame(now) {
      if (!running) return;
      var sec = Math.min((now - last) / 1000, 0.05);
      last = now;
      var fresh = st.emit(state, W, H, sec);
      for (var k = 0; k < fresh.length && particles.length < cap; k++) particles.push(fresh[k]);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        st.step(p, sec);
        if (p.life <= 0 || p.y < -60 || p.y > H + 80 || p.x < -80 || p.x > W + 80) { particles.splice(i, 1); continue; }
        st.draw(ctx, p);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }

    function onVisibility() {
      if (!running) return;
      if (document.hidden) { cancelAnimationFrame(raf); }
      else { last = performance.now(); raf = requestAnimationFrame(frame); }
    }
    document.addEventListener('visibilitychange', onVisibility);
    raf = requestAnimationFrame(frame);

    return {
      burst: function () {
        if (!running || !st.burst) return;
        var more = st.burst(W, H);
        for (var k = 0; k < more.length && particles.length < cap + 120; k++) particles.push(more[k]);
      },
      stop: function () {
        if (!running) return;
        running = false;
        cancelAnimationFrame(raf);
        document.removeEventListener('visibilitychange', onVisibility);
        if (ro) ro.disconnect(); else global.removeEventListener('resize', resize);
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
        particles = [];
      }
    };
  }

  global.CelebrateFX = {
    STYLE_IDS: ['gold', 'fireworks', 'magic3d', 'neon', 'confetti'],
    STYLE_LABELS: {
      gold: 'Royal Gold Celebration',
      fireworks: 'Fireworks Explosion',
      magic3d: 'Magical 3D Reveal',
      neon: 'Neon Universe',
      confetti: 'Confetti Party'
    },
    play: play
  };
})(window);
