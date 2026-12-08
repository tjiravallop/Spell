// fire_beam — procedural Canvas 2D artwork matching lab/references/fire_beam/sheet.png.
(() => {
  const TAU = Math.PI * 2;

  const material = {
    ink: '#2c131b',
    deep: '#5e1f1b',
    red: '#a4371d',
    copper: '#db5b22',
    amber: '#f68a31',
    gold: '#ffbe4f',
    pale: '#ffe696',
    core: '#fffdf0',
    ash: '#8d5b4a',
  };

  const geometry = {
    castArcs: [0, 1.57, 3.14, 4.71],
    plumeAngles: [-2.75, -2.18, -1.62, -1.04, -0.45, 0.22, 0.85, 1.48, 2.08, 2.65],
    starAngles: [0, 0.78, 1.57, 2.36, 3.14, 3.93, 4.71, 5.5],
    rockShapes: [
      [[-4, -1], [-2, -4], [2, -4], [4, -1], [2, 3], [-2, 3]],
      [[-3, -2], [0, -5], [4, -2], [3, 2], [-1, 4], [-4, 1]],
      [[-5, 0], [-2, -3], [3, -4], [4, 1], [1, 3], [-3, 2]],
    ],
    debrisVectors: [
      [-26, -34, 0.9], [-14, -44, 0.75], [12, -42, 0.85], [28, -30, 1.0],
      [34, -16, 0.8], [-32, -18, 0.7], [22, -24, 0.65], [-18, -26, 0.72],
    ],
  };

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = v => {
    const t = clamp(v);
    return t * t * (3 - 2 * t);
  };
  const easeOut = v => {
    const t = 1 - clamp(v);
    return 1 - t * t * t;
  };
  const hash = (i, salt, seed) => {
    const n = Math.sin(i * 127.1 + salt * 311.7 + seed * 74.7) * 43758.5453;
    return n - Math.floor(n);
  };

  function safeScale(scale) {
    const s = Math.max(0.2, scale ?? 1);
    return s <= 1.4 ? s : 1.4 + (s - 1.4) * 0.36;
  }

  function poly(g, pts, fill, strokeColor = null, lineWidth = 1) {
    if (pts.length < 3) return;
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) g.moveTo(pts[i][0], pts[i][1]);
      else g.lineTo(pts[i][0], pts[i][1]);
    }
    g.closePath();
    if (strokeColor && lineWidth > 0) {
      g.lineJoin = 'round';
      g.lineWidth = lineWidth;
      g.strokeStyle = strokeColor;
      g.stroke();
    }
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
  }

  function glow(g, x, y, rx, ry, c, alpha) {
    if (rx <= 0.2 || ry <= 0.2 || alpha <= 0.01) return;
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, c.core);
    grad.addColorStop(0.28, c.gold);
    grad.addColorStop(0.65, c.copper + '99');
    grad.addColorStop(1, c.red + '00');
    g.globalAlpha *= alpha;
    g.fillStyle = grad;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }

  function starburst(g, x, y, radius, spikes, rot, c, ink, alpha = 1) {
    if (radius <= 0.5 || alpha <= 0.01) return;
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.globalAlpha *= alpha;
    const outerPts = [];
    const innerPts = [];
    const total = spikes * 2;
    for (let i = 0; i < total; i++) {
      const a = (i / total) * TAU;
      const major = i % 2 === 0;
      const longAxis = i % 4 === 0 ? 1.18 : 0.84;
      const r = major ? radius * longAxis : radius * 0.23;
      outerPts.push([Math.cos(a) * r, Math.sin(a) * r]);
      const ri = major ? radius * longAxis * 0.62 : radius * 0.14;
      innerPts.push([Math.cos(a) * ri, Math.sin(a) * ri]);
    }
    poly(g, outerPts, c.amber, ink > 0 ? c.ink : null, ink * 1.1);
    poly(g, innerPts, c.pale);
    g.beginPath();
    g.ellipse(0, 0, radius * 0.22, radius * 0.22, 0, 0, TAU);
    g.fillStyle = c.core;
    g.fill();
    g.restore();
  }

  function ellipseRing(g, x, y, rx, ry, color, width, alpha = 1, dash = null) {
    if (rx <= 0.2 || ry <= 0.2 || alpha <= 0.01) return;
    g.save();
    g.globalAlpha *= alpha;
    g.strokeStyle = color;
    g.lineWidth = width;
    if (dash) g.setLineDash(dash);
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, TAU);
    g.stroke();
    g.restore();
  }

  function flameTongue(g, x, y, len, halfW, angle, bend, c, ink, alpha = 1) {
    if (len <= 1 || halfW <= 0.2 || alpha <= 0.01) return;
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.globalAlpha *= alpha;

    const build = (l, w, b) => {
      g.beginPath();
      g.moveTo(0, -w * 0.45);
      g.bezierCurveTo(l * 0.28, -w * 1.05, l * 0.68, -w * 0.55 + b * 0.45, l, b);
      g.bezierCurveTo(l * 0.66, w * 0.52 + b * 0.45, l * 0.28, w * 1.0, 0, w * 0.45);
      g.closePath();
    };

    build(len, halfW, bend);
    if (ink > 0) {
      g.lineJoin = 'round';
      g.lineWidth = Math.max(0.7, ink * 1.25);
      g.strokeStyle = c.ink;
      g.stroke();
    }
    const grad = g.createLinearGradient(0, 0, len, bend);
    grad.addColorStop(0, c.gold);
    grad.addColorStop(0.35, c.amber);
    grad.addColorStop(0.78, c.red);
    grad.addColorStop(1, c.deep);
    g.fillStyle = grad;
    g.fill();

    build(len * 0.68, halfW * 0.56, bend * 0.65);
    g.fillStyle = c.pale;
    g.fill();

    build(len * 0.36, halfW * 0.28, bend * 0.35);
    g.fillStyle = c.core;
    g.fill();
    g.restore();
  }

  function drawCastSeal(g, u, s, w, c, ink, particles, seed, chargePulse = 0) {
    const open = ease(u * 2.2);
    const tighten = 1 - 0.14 * ease((u - 0.55) / 0.45);
    const ry = (24 * open * tighten + chargePulse * 3) * s * w;
    const rx = ry * 0.38;

    glow(g, 0, 0, rx * 1.9, ry * 1.35, c, 0.55 * open);

    // Outer segmented flame ring
    ellipseRing(g, 0, 0, rx, ry, c.red, Math.max(1.2, 2.6 * s), 0.72 * open);
    ellipseRing(g, 0, 0, rx * 0.96, ry * 0.96, c.amber, Math.max(0.8, 1.4 * s), 0.9 * open, [4 * s, 3 * s]);

    // Middle golden rune circle with tick marks
    ellipseRing(g, 0, 0, rx * 0.72, ry * 0.72, c.gold, Math.max(0.7, 1.15 * s), 0.92 * open);
    const ticks = 12;
    g.save();
    g.globalAlpha *= 0.85 * open;
    g.strokeStyle = c.pale;
    g.lineWidth = Math.max(0.6, 0.9 * s);
    for (let i = 0; i < ticks; i++) {
      const a = (i / ticks) * TAU + u * 3.4;
      const x0 = Math.cos(a) * rx * 0.64;
      const y0 = Math.sin(a) * ry * 0.64;
      const x1 = Math.cos(a) * rx * 0.82;
      const y1 = Math.sin(a) * ry * 0.82;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
    }
    g.restore();

    // Inner bright ring
    ellipseRing(g, 0, 0, rx * 0.42, ry * 0.42, c.core, Math.max(0.6, 0.9 * s), 0.95 * open);

    // Orbiting swept flame arcs around the cast portal
    for (let i = 0; i < geometry.castArcs.length; i++) {
      const baseA = geometry.castArcs[i] + u * 5.2;
      const arcR = 0.88 + 0.14 * Math.sin(u * 9 + i);
      const ax = Math.cos(baseA) * rx * arcR;
      const ay = Math.sin(baseA) * ry * arcR;
      const tang = Math.atan2(Math.cos(baseA) * ry, -Math.sin(baseA) * rx);
      flameTongue(g, ax, ay, (10 + 7 * open) * s, (2.2 + 1.2 * open) * s * w, tang, (i % 2 ? 1 : -1) * 3 * s, c, ink * 0.6, 0.88 * open);
    }

    // Inward-spiraling ember particles
    const n = Math.max(4, Math.round(particles * 0.72));
    for (let i = 0; i < n; i++) {
      const phase = (hash(i, 1, seed) + u * 1.45) % 1;
      const dist = (1 - ease(phase)) * (36 * s * (0.7 + 0.5 * hash(i, 2, seed)));
      const ang = hash(i, 3, seed) * TAU + phase * 4.5;
      const px = Math.cos(ang) * dist * 0.62;
      const py = Math.sin(ang) * dist;
      const sz = Math.max(1, Math.round((1 + hash(i, 4, seed) * 1.2) * s));
      g.save();
      g.globalAlpha *= Math.sin(Math.PI * phase) * 0.95;
      g.fillStyle = i % 3 === 0 ? c.core : i % 2 === 0 ? c.gold : c.amber;
      g.fillRect(Math.round(px - sz * 0.5), Math.round(py - sz * 0.5), sz, sz);
      g.restore();
    }
  }

  function drawBeamBody(g, L, bw, u, s, w, trail, particles, seed, c, ink, reaching, collapse = 1) {
    if (L <= 2 || bw <= 0.25) return;
    const segs = Math.max(18, Math.round(L / 4.5));
    const speed = u * 30;
    const tipFade = reaching < 1;

    // Helper for tapered thickness profile along x in [0, L]
    const profile = t => {
      const muzzlePinch = t < 0.08 ? lerp(0.58, 1.15, ease(t / 0.08)) : t < 0.18 ? lerp(1.15, 0.95, (t - 0.08) / 0.1) : 1;
      const tipShape = tipFade
        ? (t > 0.82 ? lerp(1, 0.14, ease((t - 0.82) / 0.18)) : 1)
        : (t > 0.88 ? lerp(1, 1.28, (t - 0.88) / 0.12) : 1);
      return muzzlePinch * tipShape;
    };

    // 1. Outer undulating crimson flame silhouette + ink outline
    const topPts = [];
    const botPts = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const xPos = t * L;
      const env = profile(t);
      const waveA = Math.sin(xPos * 0.14 - speed + seed * 0.17) * 0.19;
      const waveB = Math.cos(xPos * 0.29 - speed * 1.45 + 1.3) * 0.12;
      const jitterTop = bw * env * (1 + waveA + waveB);
      const jitterBot = bw * env * (1 - waveA * 0.85 + Math.sin(xPos * 0.23 - speed * 1.2 + 2.7) * 0.15);
      topPts.push([xPos, -jitterTop]);
      botPts.unshift([xPos, jitterBot]);
    }
    const outerPoly = topPts.concat(botPts);
    const outerGrad = g.createLinearGradient(0, -bw * 1.2, 0, bw * 1.2);
    outerGrad.addColorStop(0, c.deep);
    outerGrad.addColorStop(0.22, c.red);
    outerGrad.addColorStop(0.5, c.copper);
    outerGrad.addColorStop(0.78, c.red);
    outerGrad.addColorStop(1, c.deep);
    poly(g, outerPoly, outerGrad, ink > 0 ? c.ink : null, ink * 1.35);

    // 2. Detached swept flame licks peeling off top & bottom edges
    const lickCount = Math.max(2, Math.round(7 * trail * collapse));
    for (let i = 0; i < lickCount; i++) {
      const flow = (hash(i, 11, seed) + u * 2.8) % 1;
      const lx = L * (0.06 + 0.84 * flow);
      const side = i % 2 === 0 ? -1 : 1;
      const ly = side * bw * profile(flow) * 0.72;
      const len = (10 + 10 * hash(i, 12, seed)) * s * Math.min(1.4, trail) * collapse;
      const lw = (2.1 + 1.4 * hash(i, 13, seed)) * s * w;
      const tilt = side * (0.28 + 0.18 * Math.sin(u * 14 + i));
      flameTongue(g, lx, ly, len, lw, tilt, side * -3.5 * s, c, ink * 0.55, 0.82 * Math.sin(Math.PI * flow));
    }

    // 3. Mid copper-amber inner sheath
    const midTop = [];
    const midBot = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const xPos = t * L;
      const env = profile(t) * 0.56;
      const wv = Math.sin(xPos * 0.19 - speed * 1.3 + 0.7) * 0.16;
      midTop.push([xPos, -bw * env * (1 + wv)]);
      midBot.unshift([xPos, bw * env * (1 - wv)]);
    }
    const midGrad = g.createLinearGradient(0, -bw * 0.7, 0, bw * 0.7);
    midGrad.addColorStop(0, c.copper);
    midGrad.addColorStop(0.5, c.gold);
    midGrad.addColorStop(1, c.copper);
    poly(g, midTop.concat(midBot), midGrad);

    // 4. Helical crisscrossing golden/pale plasma ribbons
    const ribbonCount = trail > 0.35 ? 3 : 2;
    for (let r = 0; r < ribbonCount; r++) {
      const phaseOffset = r * (TAU / ribbonCount);
      const ribTop = [];
      const ribBot = [];
      const amp = bw * 0.78;
      const thick = Math.max(0.7, (r === 0 ? 1.75 : 1.25) * s * w * collapse);
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const xPos = t * L;
        const env = profile(t);
        const cy = Math.sin(xPos * 0.11 - speed * 1.55 + phaseOffset) * amp * env;
        const taper = tipFade && t > 0.85 ? (1 - t) / 0.15 : 1;
        ribTop.push([xPos, cy - thick * taper]);
        ribBot.unshift([xPos, cy + thick * taper]);
      }
      poly(g, ribTop.concat(ribBot), r === 0 ? c.pale : c.gold);
    }

    // 5. Blazing white-hot inner core + traveling energy pulses
    const coreHalf = Math.max(0.8, bw * 0.24);
    const coreTop = [];
    const coreBot = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const xPos = t * L;
      const env = profile(t);
      const shimmer = 1 + 0.16 * Math.sin(xPos * 0.33 - speed * 2.1);
      const r = coreHalf * env * shimmer;
      coreTop.push([xPos, -r]);
      coreBot.unshift([xPos, r]);
    }
    poly(g, coreTop.concat(coreBot), c.pale);

    g.save();
    g.strokeStyle = c.core;
    g.lineWidth = Math.max(0.9, coreHalf * 1.1);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(tipFade ? L * 0.96 : L, 0);
    g.stroke();
    g.restore();

    // Traveling core surges
    for (let i = 0; i < 3; i++) {
      const p = (u * 3.4 + i * 0.33) % 1;
      const sxPos = L * p;
      const slen = Math.min(20 * s, L * 0.22);
      if (sxPos + slen > L) continue;
      const sh = Math.max(1.2, coreHalf * 1.6);
      poly(g, [
        [sxPos - slen * 0.5, 0],
        [sxPos, -sh],
        [sxPos + slen * 0.5, 0],
        [sxPos, sh],
      ], c.core);
    }

    // 6. Fast streaking ember sparks along beam
    const sparkCount = Math.max(2, Math.round(particles * 0.65 * trail * collapse));
    for (let i = 0; i < sparkCount; i++) {
      const f = (hash(i, 21, seed) + u * (2.6 + hash(i, 22, seed))) % 1;
      const px = L * f;
      const py = (hash(i, 23, seed) - 0.5) * bw * 2.7;
      const sl = Math.max(2, Math.round((3 + 5 * hash(i, 24, seed)) * s));
      g.save();
      g.globalAlpha *= 0.85 * Math.sin(Math.PI * f);
      g.fillStyle = i % 3 === 0 ? c.core : i % 2 === 0 ? c.gold : c.amber;
      g.fillRect(Math.round(px - sl * 0.5), Math.round(py), sl, Math.max(1, Math.round(s * 0.8)));
      g.restore();
    }
  }

  function drawContactBlast(g, x, y, u, impScale, w, particles, seed, c, ink, activeAlpha = 1) {
    g.save();
    g.translate(x, y);
    g.globalAlpha *= activeAlpha;

    const pulse = 1 + 0.14 * Math.sin(u * 32);
    const r = 17 * impScale * pulse;

    glow(g, 0, 0, r * 1.65, r * 1.5, c, 0.72);

    // Swept backward flame splash crown (beam splashing off chest)
    for (let i = -3; i <= 3; i++) {
      const ang = Math.PI + i * 0.38 + Math.sin(u * 16 + i) * 0.08;
      const len = (14 + (3 - Math.abs(i)) * 4.5 + 4 * hash(i + 5, 31, seed)) * impScale;
      flameTongue(g, 0, 0, len, (3.2 + (3 - Math.abs(i)) * 0.6) * impScale * w, ang, i * 2.2 * impScale, c, ink * 0.65, 0.9);
    }

    // Radial starburst core at impact anchor
    starburst(g, 0, 0, r * 0.95, 6, u * 4, c, ink * 0.75, 0.96);

    // Flying impact sparks
    const n = Math.max(3, Math.round(particles * 0.45));
    for (let i = 0; i < n; i++) {
      const f = (hash(i, 34, seed) + u * 2.4) % 1;
      const ang = Math.PI + (hash(i, 35, seed) - 0.5) * 2.5;
      const dist = (6 + 26 * f) * impScale;
      const px = Math.cos(ang) * dist;
      const py = Math.sin(ang) * dist;
      const sz = Math.max(1, Math.round((1.2 + hash(i, 36, seed)) * impScale));
      g.fillStyle = i % 2 === 0 ? c.core : c.gold;
      g.fillRect(Math.round(px), Math.round(py), sz, sz);
    }

    g.restore();
  }

  function casting(g, ctx) {
    const { x, y, u, scale, settings = {}, start, targets, material: c } = ctx;
    if (u <= 0) return;

    const sx = start?.x ?? x;
    const sy = start?.y ?? y;
    const tx = targets?.[0]?.x ?? sx + 160;
    const ty = targets?.[0]?.y ?? sy;
    const ang = Math.atan2(ty - sy, tx - sx);

    const s = safeScale(scale);
    const w = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const particles = settings.particles ?? 18;
    const seed = settings.seed ?? 42;
    const alpha = settings.alpha ?? 1;

    g.save();
    g.globalAlpha *= alpha * ease(u * 5);
    g.translate(sx, sy);
    g.rotate(ang);

    const flareBuild = ease((u - 0.45) / 0.55);
    drawCastSeal(g, u, s, w, c, ink, particles, seed, flareBuild);

    // Central compressing focal flare
    const starR = (5 + 9 * ease(u * 1.3) + 6 * flareBuild) * s;
    starburst(g, 0, 0, starR, 4, u * 2.2, c, ink * 0.6, 0.92);

    // Telegraphing forward lance needle near end of cast
    if (flareBuild > 0.05) {
      const needleLen = 22 * s * flareBuild;
      poly(g, [
        [-4 * s, 0],
        [0, -2.5 * s * flareBuild],
        [needleLen, 0],
        [0, 2.5 * s * flareBuild],
      ], c.core);
    }

    g.restore();
  }

  function projectile(g, ctx) {
    const { x, y, u, scale, settings = {}, start, targets, material: c } = ctx;
    const sx = start?.x ?? x;
    const sy = start?.y ?? y;
    const tx = targets?.[0]?.x ?? x;
    const ty = targets?.[0]?.y ?? y;

    const dx = tx - sx;
    const dy = ty - sy;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const ang = Math.atan2(dy, dx);

    const s = safeScale(scale);
    const w = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const imp = settings.impact ?? 1;
    const trail = settings.trail ?? 1;
    const particles = settings.particles ?? 18;
    const seed = settings.seed ?? 42;
    const alpha = settings.alpha ?? 1;

    const reach = ease(u / 0.18);
    const L = dist * reach;
    const releaseSurge = Math.sin(Math.PI * clamp(u / 0.28));
    const sustainPulse = 1 + 0.08 * Math.sin(u * 38) + 0.05 * Math.cos(u * 21);
    const bw = (9.5 + 3.2 * releaseSurge) * s * w * sustainPulse;

    g.save();
    g.globalAlpha *= alpha;
    g.translate(sx, sy);
    g.rotate(ang);

    // Residual cast portal + recoil shock ring at muzzle
    drawCastSeal(g, 0.85 + 0.15 * Math.sin(u * 14), s * 0.94, w, c, ink, particles * 0.5, seed, releaseSurge);

    if (u < 0.35) {
      const shock = easeOut(u / 0.35);
      ellipseRing(g, 6 * s * shock, 0, 7 * s * shock, 31 * s * w * shock, c.pale, Math.max(0.8, 1.8 * s), 0.78 * (1 - shock));
    }

    // Continuous multi-layered fire beam
    drawBeamBody(g, L, bw, u, s, w, trail, particles, seed, c, ink, reach, 1);

    // Blazing muzzle flare cone at start
    starburst(g, 3 * s, 0, (12 + 7 * releaseSurge) * s, 6, u * 5, c, ink * 0.75, 0.98);
    flameTongue(g, -2 * s, 0, (24 + 10 * releaseSurge) * s, bw * 0.82, 0, 0, c, 0, 0.85);

    // Spearhead flash while still extending toward target
    if (reach < 0.98) {
      starburst(g, L, 0, 10 * s * (1 - reach * 0.35), 4, u * 8, c, ink * 0.5, 0.95);
    }

    // Continuous contact blast once beam reaches target
    if (reach >= 0.85) {
      const contactFade = clamp((reach - 0.85) / 0.15);
      drawContactBlast(g, L, 0, u, s * imp, w, particles, seed, c, ink, contactFade);
    }

    g.restore();
  }

  function impact(g, ctx) {
    const { x, y, u, scale, settings = {}, start, targets, material: c } = ctx;
    const t = u / Math.max(0.1, settings.impactDuration ?? 1);
    if (t < 0 || t >= 1) return;

    const tx = targets?.[0]?.x ?? x;
    const ty = targets?.[0]?.y ?? y;
    const sx = start?.x ?? tx - 160;
    const sy = start?.y ?? ty;

    const s = safeScale(scale);
    const w = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const imp = settings.impact ?? 1;
    const trail = settings.trail ?? 1;
    const particles = settings.particles ?? 18;
    const seed = settings.seed ?? 42;
    const alpha = settings.alpha ?? 1;
    const impScale = s * imp;

    g.save();
    g.globalAlpha *= alpha;

    // 1. Collapsing beam trail & fading muzzle portal on early impact (t = 0..0.24)
    if (t < 0.24) {
      const collapse = 1 - ease(t / 0.24);
      const dx = tx - sx;
      const dy = ty - sy;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const ang = Math.atan2(dy, dx);
      g.save();
      g.globalAlpha *= collapse;
      g.translate(sx, sy);
      g.rotate(ang);
      drawCastSeal(g, 0.95, s * 0.9 * collapse, w, c, ink, particles * 0.25, seed, 0);
      drawBeamBody(g, dist, 8.5 * s * w * collapse, 1 + t * 2, s, w, trail * 0.7, particles * 0.4, seed, c, ink, 1, collapse);
      g.restore();
    }

    // 2. Main Impact Detonation at targets[0] (Stage 4: Impact)
    const expand = easeOut(t / 0.24);
    const heat = 1 - ease((t - 0.32) / 0.62);
    const plumeScale = expand * (1 - 0.68 * ease((t - 0.3) / 0.6));

    g.save();
    g.translate(tx, ty);

    // Ambient impact flash glow
    glow(g, 0, 0, 44 * impScale * expand, 38 * impScale * expand, c, 0.82 * heat);

    // Expanding fiery shockwave rings
    if (t < 0.58) {
      const ringT = easeOut(t / 0.58);
      const ringAlpha = (1 - ringT) * 0.92;
      const rx = (8 + 38 * ringT) * impScale;
      const ry = (7 + 30 * ringT) * impScale;
      ellipseRing(g, 0, 0, rx, ry, c.red, Math.max(1.2, 2.8 * impScale * (1 - ringT * 0.5)), ringAlpha);
      ellipseRing(g, 0, 0, rx * 0.82, ry * 0.82, c.gold, Math.max(0.8, 1.4 * impScale), ringAlpha);
    }

    // Ground scorch ring at y = 146 relative to ty
    const groundOffset = Math.max(8, 146 - ty);
    if (t < 0.72) {
      const gr = (10 + 30 * expand) * impScale;
      ellipseRing(g, 0, groundOffset, gr, gr * 0.24, c.copper, Math.max(0.8, 1.5 * impScale), 0.72 * heat);
      ellipseRing(g, 0, groundOffset, gr * 0.62, gr * 0.14, c.pale, Math.max(0.6, 0.9 * impScale), 0.78 * heat);
    }

    // Radiating jagged flame plumes
    if (heat > 0.02) {
      for (let i = 0; i < geometry.plumeAngles.length; i++) {
        const baseA = geometry.plumeAngles[i];
        const j = hash(i, 41, seed);
        const len = (18 + 24 * j) * impScale * plumeScale;
        const pw = (4.2 + 3.0 * hash(i, 42, seed)) * impScale * w * (0.45 + 0.55 * heat);
        const bend = Math.sin(i * 1.9 + t * 8) * 5 * impScale;
        flameTongue(g, Math.cos(baseA) * 3 * impScale, Math.sin(baseA) * 3 * impScale, len, pw, baseA, bend, c, ink * 0.75, heat);
      }

      // Central blazing 8-point starburst flash
      const coreR = (24 * expand * (1 - 0.82 * ease((t - 0.16) / 0.52))) * impScale;
      starburst(g, 0, 0, coreR, 8, t * 1.8, c, ink * 0.8, heat);
    }

    // Flying heated rock/debris chunks (matching Stage 4 & banner debris)
    if (t < 0.78) {
      const debT = clamp(t / 0.78);
      const debAlpha = 1 - ease((t - 0.45) / 0.33);
      g.save();
      g.globalAlpha *= debAlpha;
      for (let i = 0; i < geometry.debrisVectors.length; i++) {
        const [vx, vy, rScale] = geometry.debrisVectors[i];
        const rx = vx * easeOut(debT) * impScale;
        const ry = Math.min(groundOffset, (vy * debT + 38 * debT * debT) * impScale);
        const shape = geometry.rockShapes[i % geometry.rockShapes.length];
        const sc = rScale * (0.7 + 0.3 * (1 - debT)) * impScale;
        const rot = i * 1.1 + debT * (i % 2 ? 4.2 : -3.8);
        g.save();
        g.translate(rx, ry);
        g.rotate(rot);
        g.scale(sc, sc);
        poly(g, shape, c.deep, ink > 0 ? c.ink : null, Math.max(0.6, ink));
        // Sunlit/fire-lit inner edge facing blast center
        poly(g, [shape[0], shape[1], shape[2], [0, 0]], c.amber);
        poly(g, [shape[1], shape[2], [0, -1]], c.gold);
        g.restore();
      }
      g.restore();
    }

    // 3. Dissipation Phase: Rising smoke/ash puffs & lingering swirling embers (Stage 5)
    if (t > 0.28) {
      const ashT = ease((t - 0.28) / 0.72);
      const ashAlpha = Math.sin(Math.PI * ashT) * 0.34;
      if (ashAlpha > 0.01) {
        g.save();
        g.globalAlpha *= ashAlpha;
        for (let i = 0; i < 7; i++) {
          const driftX = (i - 3) * 8.5 * impScale + Math.sin(i * 2.1 + ashT * 3) * 5 * impScale;
          const driftY = (-6 - (16 + hash(i, 51, seed) * 20) * ashT) * impScale;
          const radX = (5.5 + 7.5 * ashT) * impScale;
          const radY = (3.8 + 4.5 * ashT) * impScale;
          g.fillStyle = i % 2 === 0 ? c.ash : c.deep;
          g.beginPath();
          g.ellipse(driftX, driftY, radX, radY, 0, 0, TAU);
          g.fill();
        }
        g.restore();
      }
    }

    // Glowing flying & rising ember motes across impact + dissipation
    const emberCount = Math.max(4, Math.round(particles));
    for (let i = 0; i < emberCount; i++) {
      const ang = hash(i, 61, seed) * TAU;
      const speed = (14 + 34 * hash(i, 62, seed)) * impScale;
      const life = clamp(t * (0.9 + 0.5 * hash(i, 63, seed)));
      if (life >= 1) continue;
      const ex = Math.cos(ang) * speed * easeOut(life) + Math.sin(life * 8 + i) * 3.5 * impScale;
      const ey = Math.min(groundOffset, Math.sin(ang) * speed * 0.72 * easeOut(life) - 24 * life * life * impScale);
      const flicker = 0.55 + 0.45 * Math.sin(t * 28 + i * 2.3);
      const sz = Math.max(1, Math.round((1 + (i % 4 === 0 ? 1 : 0)) * impScale * (1 - life * 0.4)));
      g.save();
      g.globalAlpha *= (1 - ease((life - 0.45) / 0.55)) * flicker;
      g.fillStyle = i % 3 === 0 ? c.core : i % 2 === 0 ? c.gold : c.amber;
      g.fillRect(Math.round(ex - sz * 0.5), Math.round(ey - sz * 0.5), sz, sz);
      g.restore();
    }

    g.restore();
    g.restore();
  }

  registerVfxOverride('fire_beam', { geometry, material, casting, projectile, impact });
})();
