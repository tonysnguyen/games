/* Gift Merge: bounded, non-blocking reward accents. Coordinates use the game's virtual canvas. */
(function (global) {
  'use strict';
  const events = [], CAP = 6, TAU = Math.PI * 2;
  const palettes = {
    ice: ['#efffff', '#8edbed', '#388da9'],
    ornament: ['#fff0c1', '#ef6465', '#a92b3f'],
    gift: ['#fff7cc', '#f5c45e', '#bc7629'],
    objective: ['#fff5cf', '#efcd83', '#a46c30'],
    combo: ['#fffbe5', '#f5d77d', '#d39842']
  };
  const clamp = n => Math.max(0, Math.min(1, n));
  function trigger(options = {}) {
    const {x, y, kind = 'combo', reducedMotion = false} = options;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const label = String(options.label || (kind === 'objective' ? 'Packed!' : 'Holiday magic!')).slice(0, 36);
    const e = {x, y, label, kind, reducedMotion, t: 0, life: reducedMotion ? .95 : 1.05};
    e.sparks = reducedMotion ? [] : Array.from({length: kind === 'objective' ? 10 : 16}, (_, i) => {
      const angle = -Math.PI + (i + .5) / (kind === 'objective' ? 10 : 16) * Math.PI;
      const speed = 34 + (i * 17 % 47);
      return {vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 12, size: 1.5 + i % 3 * .65, spin: i * .83};
    });
    events.push(e);
    if (events.length > CAP) events.splice(0, events.length - CAP);
  }
  function update(dt) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    for (let i = events.length - 1; i >= 0; i--) {
      events[i].t += Math.min(.1, dt);
      if (events[i].t >= events[i].life) events.splice(i, 1);
    }
  }
  function star(ctx, x, y, radius, spin) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = spin + i * Math.PI / 4, r = i % 2 ? radius * .28 : radius;
      const xx = x + Math.cos(a) * r, yy = y + Math.sin(a) * r;
      if (i) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy);
    }
    ctx.closePath(); ctx.fill();
  }
  function draw(ctx) {
    if (!ctx) return;
    for (const e of events) {
      const c = palettes[e.kind] || palettes.combo, t = e.t;
      const alpha = clamp(t / .07) * (1 - clamp((t - .65) / (e.life - .65)));
      ctx.save();
      ctx.globalAlpha = alpha;
      if (!e.reducedMotion) {
        // A small landing pulse and gravity sparks, rather than a full-screen wash.
        const pulse = clamp(t / .36);
        ctx.globalAlpha = alpha * (1 - pulse) * .75;
        ctx.strokeStyle = c[1]; ctx.lineWidth = 2.5 * (1 - pulse) + .5;
        ctx.beginPath(); ctx.arc(e.x, e.y, 8 + pulse * 27, 0, TAU); ctx.stroke();
        ctx.globalAlpha = alpha;
        for (let i = 0; i < e.sparks.length; i++) {
          const s = e.sparks[i], a = Math.max(0, t - .045);
          ctx.fillStyle = c[i % 3];
          star(ctx, e.x + s.vx * a, e.y + s.vy * a + 58 * a * a, s.size * (1 - .45 * clamp(a)), s.spin + a);
        }
      }
      const pop = e.reducedMotion ? 1 : t < .085 ? .91 + .13 * t / .085 : t < .18 ? 1.04 - .04 * (t - .085) / .095 : 1;
      const yy = e.y - 33 - (e.reducedMotion ? 0 : 11 * (1 - Math.pow(1 - clamp(t / .8), 3)));
      ctx.translate(e.x, yy); ctx.scale(pop, pop);
      ctx.font = '800 15px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.strokeStyle = '#482a1c'; ctx.lineWidth = 4; ctx.strokeText(e.label, 0, 0);
      ctx.fillStyle = c[0]; ctx.fillText(e.label, 0, 0);
      ctx.restore();
    }
  }
  global.GiftRewardMotion = Object.freeze({trigger, update, draw, clear() { events.length = 0; }});
})(typeof window !== 'undefined' ? window : globalThis);
