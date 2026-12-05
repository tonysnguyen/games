/* Gift Merge swipe feedback. Canvas coordinates use the game's virtual pixels. */
(function (root) {
  'use strict';
  const sparks = [];
  function star(ctx, x, y, radius, alpha) {
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const r = radius * (i % 2 ? .25 : 1);
      if (i) ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      else ctx.moveTo(x + r, y);
    }
    ctx.closePath();
    ctx.fill();
  }
  function draw(ctx, options) {
    const { selected = [], point, time = 0, reducedMotion = false } = options;
    if (!selected.length || !point) return;
    const points = selected.map(point);
    const cell = options.cell || points[0].cell || 60;
    const ready = selected.length >= 3;
    const strength = Math.min(1, Math.max(0, (selected.length - 2) / 5));
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (points.length > 1) {
      ctx.beginPath();
      points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      ctx.strokeStyle = ready ? '#6d351bb3' : '#b1ab9977';
      ctx.lineWidth = cell * .12;
      ctx.stroke();
      ctx.strokeStyle = ready ? '#ffd579' : '#fff0c299';
      ctx.lineWidth = cell * .047;
      ctx.stroke();
      ctx.strokeStyle = '#fff8df';
      ctx.lineWidth = cell * .014;
      ctx.stroke();
    }
    points.forEach((p, i) => {
      const pulse = reducedMotion ? 0 : Math.sin(time * 7 - i * .55) * .012;
      ctx.beginPath();
      ctx.arc(p.x, p.y, cell * (.36 + pulse), 0, Math.PI * 2);
      ctx.strokeStyle = ready ? '#ffe9a7cc' : '#fff6dc88';
      ctx.lineWidth = cell * .025;
      ctx.stroke();
    });
    const tip = points[points.length - 1];
    if (ready) {
      ctx.fillStyle = '#fff9dd';
      const pulse = reducedMotion ? 1 : 1 + Math.sin(time * 10) * .12;
      star(ctx, tip.x + cell * .29, tip.y - cell * .3, cell * (.07 + strength * .025) * pulse, .95);
      if (!reducedMotion) {
        ctx.fillStyle = '#ffcf65';
        for (let i = 0; i < 3; i++) {
          const phase = (time * .9 + i / 3) % 1;
          const angle = -Math.PI * .85 + i * .65;
          const distance = cell * (.06 + phase * .19);
          star(ctx, tip.x + cell * .29 + Math.cos(angle) * distance,
            tip.y - cell * .3 + Math.sin(angle) * distance - phase * cell * .06,
            cell * .025 * (1 - phase * .5), (1 - phase) * .7);
        }
      }
    }
    ctx.restore();
  }
  function burst(x, y, count = 3, cell = 60, reducedMotion = false) {
    if (reducedMotion) return;
    const amount = Math.min(24, 7 + count * 2);
    for (let i = 0; i < amount; i++) {
      const angle = i * 2.399963;
      const speed = cell * (.55 + (i % 5) * .14);
      sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - cell * .35,
        age: 0, life: .4 + (i % 4) * .075, r: cell * (.025 + (i % 3) * .009) });
    }
    if (sparks.length > 72) sparks.splice(0, sparks.length - 72);
  }
  function update(dt) {
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.age += dt;
      if (p.age >= p.life) { sparks.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 110 * dt;
    }
  }
  function drawBursts(ctx) {
    ctx.save();
    for (const p of sparks) {
      const progress = p.age / p.life;
      ctx.fillStyle = '#ffe6a0';
      star(ctx, p.x, p.y, p.r * (1 - progress * .4), Math.pow(1 - progress, .7));
    }
    ctx.restore();
  }
  function clear() { sparks.length = 0; }
  root.GiftMotion = { draw, burst, update, drawBursts, clear };
})(typeof window !== 'undefined' ? window : globalThis);
