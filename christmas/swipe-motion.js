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
  // Render in the pocket behind the toy. Its silhouette and the timber naturally
  // occlude the light, so neighbouring selections never blend into a line.
  function draw(ctx, {selected, point, cell, time, reducedMotion, joined}) {
    const ready = selected.length >= 3;
    // Fast build through the reward thresholds, then a gentler rise on long chains.
    const charge = 1 - Math.exp(-Math.max(0, selected.length - 1) / 6);
    const count = 2 + Math.round(6 * charge);
    const sinceJoin = time - joined[selected.length - 1];
    selected.forEach((id, index) => {
      const p = point(id);
      const age = Math.max(0, time - joined[index]);
      const arrival = reducedMotion ? 0 : Math.exp(-age * 6);
      const latest = index === selected.length - 1;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(cell, cell);
      ctx.beginPath();
      ctx.rect(-.43, -.45, .86, .85);
      ctx.clip();
      ctx.globalCompositeOperation = 'screen';

      // A small pool of reflected light stays lit for the duration of the swipe.
      const lamp = ctx.createRadialGradient(0, .27, .04, 0, .27, .54 + .28 * charge);
      lamp.addColorStop(0, ready ? '#efb758' : '#b9c9ac');
      lamp.addColorStop(.56, ready ? '#c2984d' : '#809682');
      lamp.addColorStop(1, '#35251100');
      ctx.fillStyle = lamp;
      ctx.globalAlpha = .16 + .50 * charge + arrival * (.06 + .10 * charge) + (latest ? .035 : 0);
      ctx.fillRect(-.43, -.45, .86, .85);

      for (let j = 0; j < count; j++) {
        const seed = id * 1.731 + j * 2.399;
        const phase = (seed % 1 + (reducedMotion ? 0 : age * (.30 + j * .027))) % 1;
        const x = (j % 2 ? 1 : -1) * (.29 + .08 * Math.sin(seed + phase * 2));
        const y = .36 - .71 * phase;
        const light = (.48 + .48 * charge) * (.45 + .55 * Math.sin(phase * Math.PI));
        const r = .010 + .008 * charge + .006 * (1 + Math.sin(seed)) + arrival * .005;
        ctx.fillStyle = ready ? '#efbd64' : '#d2e2c3';
        ctx.globalAlpha = light * .23;
        ctx.beginPath(); ctx.arc(x,y,r*2.1,0,Math.PI*2); ctx.fill();
        ctx.fillStyle = ready ? '#fff1c1' : '#effbe7';
        if (j === 0 && latest) star(ctx,x,y,r*1.6,light);
        else {
          ctx.globalAlpha = light;
          ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
        }
      }
      // A brief shower at the new link makes the gain visible even during a fast swipe.
      if (latest && ready && !reducedMotion && sinceJoin < .48) {
        const t = Math.max(0, sinceJoin) / .48;
        const lift = 1 - (1 - t) * (1 - t);
        ctx.fillStyle = '#fff4c9';
        const glints = Math.min(8, selected.length - 1);
        for (let j = 0; j < glints; j++) {
          const seed = id * 1.79 + j * 2.37;
          const side = j % 2 ? 1 : -1;
          const x = side * (.26 + .10 * lift + .024 * Math.sin(seed));
          const y = .24 - .05 * j - lift * (.18 + .10 * Math.cos(seed));
          star(ctx, x, y, (.019 + .017 * charge) * (1 - t * .5), (1 - t) * .85);
        }
      }
      ctx.restore();
    });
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
