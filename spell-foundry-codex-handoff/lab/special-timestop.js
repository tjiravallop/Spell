/* Procedural 16-bit Canvas 2D reconstruction of the `timestop` special spell. */
(() => {
 const {
  tau, clamp, step, ease, fade, mix, mixPoint, rnd, at,
  px, dot, line, path, poly, arc, wedge, spark, mage, target, floor, g
 } = SpecialPreview.helpers;

 const chrono = ['#16233d', '#1c3866', '#28589c', '#4584d4', '#79b7f6', '#bde4ff', '#f3faff'];
 const magePal = ['#111521', '#1a2132', '#26324c', '#415c87', '#79b7f6', '#bde4ff', '#f3faff'];

 function drawBrokenArc(cx, cy, rx, ry, from, to, segments, color, alpha, width, seed, gapFrac) {
  if (alpha <= 0.01) return;
  const span = to - from;
  for (let i = 0; i < segments; i++) {
   if (rnd(i + seed * 17, 1) < gapFrac) continue;
   const a0 = from + (i / segments) * span;
   const jitter = (rnd(i + seed * 17, 2) - 0.5) * 0.03;
   const len = (span / segments) * (0.72 + 0.24 * rnd(i + seed * 17, 3));
   arc(cx, cy, rx, ry, a0 + jitter, a0 + jitter + len, color, alpha, width);
  }
 }

 function drawChronoWedge(cx, cy, rOuter, rInner, a, halfW, alpha) {
  if (alpha <= 0.01) return;
  const tip = at(cx, cy, rInner, rInner, a);
  const baseMid = at(cx, cy, rOuter, rOuter, a);
  const nx = Math.sin(a) * halfW;
  const ny = -Math.cos(a) * halfW;
  const bL = [baseMid[0] + nx, baseMid[1] + ny];
  const bR = [baseMid[0] - nx, baseMid[1] - ny];
  poly([tip, bL, baseMid], chrono[6], alpha * 0.96);
  poly([tip, baseMid, bR], chrono[4], alpha * 0.90);
  line(tip, bL, chrono[5], alpha * 0.72);
  line(tip, bR, chrono[2], alpha * 0.65);
 }

 function drawCrystalShard(cx, cy, len, width, angle, alpha, dissolve, seed) {
  if (alpha <= 0.01) return;
  const dir = [Math.cos(angle), Math.sin(angle)];
  const perp = [-Math.sin(angle), Math.cos(angle)];
  const tip = [cx + dir[0] * len, cy + dir[1] * len];
  const tail = [cx - dir[0] * len * 0.62, cy - dir[1] * len * 0.62];
  const sideA = [cx + perp[0] * width, cy + perp[1] * width];
  const sideB = [cx - perp[0] * width, cy - perp[1] * width];
  const solidAlpha = alpha * fade(dissolve, 0.05, 0.58);

  if (solidAlpha > 0.02) {
   poly([tip, sideA, tail], chrono[5], solidAlpha * 0.92);
   poly([tip, tail, sideB], chrono[3], solidAlpha * 0.90);
   line(tip, tail, chrono[6], solidAlpha * 0.85);
   line(tip, sideA, chrono[6], solidAlpha * 0.92);
   line(sideA, tail, chrono[4], solidAlpha * 0.75);
   line(tip, sideB, chrono[4], solidAlpha * 0.72);
   line(sideB, tail, chrono[2], solidAlpha * 0.68);
  }

  if (dissolve > 0.04) {
   const edgeAlpha = alpha * (1 - dissolve * 0.50);
   line(tip, sideA, chrono[5], edgeAlpha * 0.82);
   line(sideA, tail, chrono[4], edgeAlpha * 0.62);
   line(tip, sideB, chrono[4], edgeAlpha * 0.65);
   line(sideB, tail, chrono[3], edgeAlpha * 0.52);
   for (let i = 0; i < 18; i++) {
    const u = rnd(i, seed * 7 + 1);
    const v = (rnd(i, seed * 7 + 2) - 0.5) * 2;
    const drift = dissolve * (1.5 + rnd(i, seed * 7 + 3) * 5);
    const pxX = mix(tail[0], tip[0], u) + perp[0] * width * v * (1 - Math.abs(u - 0.35)) + dir[0] * drift;
    const pxY = mix(tail[1], tip[1], u) + perp[1] * width * v * (1 - Math.abs(u - 0.35)) + dir[1] * drift;
    px(pxX, pxY, i % 3 === 0 ? chrono[6] : chrono[4], 1, 1);
   }
  }
 }

 function drawDualSwordTarget(x, y, freeze, presence) {
  const rim = 0.50 + 0.50 * freeze;
  const p = (pts, c, a = 1) => poly(pts.map(([dx, dy]) => [x + dx, y + dy]), c, a);

  if (freeze > 0.10) {
   dot(x, y - 20, 16, chrono[3], freeze * 0.12);
   dot(x, y - 18, 10, chrono[5], freeze * 0.10);
  }

  // Forward-left sword angled down-left
  line([x - 7, y - 20], [x - 21, y - 4], chrono[2], 0.92, 2);
  line([x - 7, y - 20], [x - 22, y - 3], freeze > 0.35 ? chrono[5] : chrono[4], 0.90, 1);
  line([x - 10, y - 22], [x - 5, y - 18], chrono[5], 0.88, 1);

  // Backward-right sword angled down-right
  line([x + 6, y - 18], [x + 22, y - 3], chrono[2], 0.86, 2);
  line([x + 6, y - 18], [x + 23, y - 2], chrono[3], 0.82, 1);
  line([x + 4, y - 20], [x + 8, y - 16], chrono[4], 0.78, 1);

  // Dark warrior silhouette in wide combat stance
  const body = [
   [-4, -36], [1, -38], [5, -35], [4, -29], [9, -26], [11, -20],
   [8, -16], [5, -20], [4, -13], [8, -6], [12, -1], [7, -1],
   [2, -7], [-1, -12], [-5, -6], [-9, -1], [-14, -1], [-10, -7],
   [-6, -15], [-7, -23], [-11, -18], [-13, -20], [-9, -26], [-3, -29]
  ];
  p(body, '#161a26', 1);

  p([[-3, -28], [3, -28], [4, -16], [-5, -16]], '#202638', 0.92);
  p([[-3, -35], [2, -36], [3, -31], [-2, -31]], '#263046', 0.85);

  const rimCol = freeze > 0.35 ? chrono[5] : chrono[4];
  line([x - 4, y - 36], [x + 1, y - 38], chrono[6], rim * 0.92);
  line([x - 4, y - 36], [x - 3, y - 29], rimCol, rim * 0.85);
  line([x - 3, y - 29], [x - 9, y - 26], rimCol, rim * 0.85);
  line([x - 9, y - 26], [x - 13, y - 20], chrono[5], rim * 0.92);
  line([x - 6, y - 23], [x - 6, y - 15], rimCol, rim * 0.78);
  line([x - 6, y - 15], [x - 14, y - 1], chrono[5], rim * 0.88);
  line([x + 1, y - 38], [x + 5, y - 35], chrono[4], rim * 0.58);
  line([x + 4, y - 29], [x + 9, y - 26], chrono[3], rim * 0.52);
  line([x + 4, y - 13], [x + 12, y - 1], chrono[3], rim * 0.54);

  line([x - 3, y - 27], [x, y - 22], chrono[4], rim * 0.72);
  line([x + 3, y - 27], [x, y - 22], chrono[3], rim * 0.55);
  px(x - 2, y - 33, chrono[5], 2, 1);

  if (freeze > 0.25 && presence > 0.1) {
   spark(x - 14, y - 13, 1, chrono, freeze * 0.72);
   spark(x + 2, y - 37, 1, chrono, freeze * 0.55);
  }
 }

 function drawOrb(ox, oy, presence, peak, gather, t) {
  if (presence <= 0.01) return;
  const pulse = 0.88 + 0.12 * Math.sin(t * 26);
  const power = clamp(0.42 + 0.55 * gather + 0.35 * peak) * presence;
  const rBase = (2.2 + 2.0 * gather + 1.8 * peak) * pulse;

  dot(ox, oy, rBase + 10, chrono[1], power * 0.20);
  dot(ox, oy, rBase + 5, chrono[2], power * 0.34);
  dot(ox, oy, rBase + 2, chrono[3], power * 0.58);
  dot(ox, oy, rBase, chrono[4], power * 0.88);
  dot(ox, oy, Math.max(1.5, rBase * 0.62), chrono[5], power * 0.96);
  dot(ox, oy, Math.max(1, rBase * 0.35), chrono[6], power);

  const rays = 14;
  for (let i = 0; i < rays; i++) {
   const a = (i / rays) * tau + rnd(i, 41) * 0.18 + t * 0.40;
   const len = (5 + rnd(i, 42) * 9) * (0.55 + 0.45 * gather + 0.35 * peak);
   line(at(ox, oy, 2, 2, a), at(ox, oy, len, len, a), i % 3 === 0 ? chrono[6] : chrono[4], power * (0.35 + 0.42 * rnd(i, 43)));
  }
  spark(ox, oy, Math.round(3 + 3 * peak + 2 * gather), chrono, power);
 }

 function drawTaperedStreak(y, x0, x1, core0, core1, strength, w) {
  if (strength <= 0.01) return;
  const f0 = mix(x0, core0, 0.25);
  const f1 = mix(x1, core1, 0.25);
  const m0 = mix(x0, core0, 0.58);
  const m1 = mix(x1, core1, 0.58);
  line([x0, y], [x1, y], chrono[2], strength * 0.14, w);
  line([f0, y], [f1, y], chrono[3], strength * 0.30, w + 1);
  line([m0, y], [m1, y], chrono[4], strength * 0.64, w);
  line([core0, y], [core1, y], chrono[6], strength * 0.86, 1);
 }

 function drawTimeStreaks(cx, cy, R, orbX, orbY, peak, presence, t) {
  if (presence <= 0.01) return;
  const wispAlpha = presence * (0.26 + 0.28 * peak);
  drawTaperedStreak(orbY, 64, 246, orbX + 8, 198, wispAlpha * 0.50, 1);
  drawTaperedStreak(floor - 16, 102, 224, 134, 194, wispAlpha * 0.30, 1);

  if (peak <= 0.02) return;

  // Feathered, staggered horizontal time-slice streaks localized around the mage-to-target band
  const bands = [
   { y: 94, x0: 76, x1: 228, c0: 118, c1: 186, str: 0.38, w: 1 },
   { y: 99, x0: 44, x1: 274, c0: 96, c1: 222, str: 0.72, w: 1 },
   { y: 103, x0: 84, x1: 248, c0: 122, c1: 204, str: 0.66, w: 1 },
   { y: 107, x0: 52, x1: 268, c0: 94, c1: 228, str: 0.88, w: 2 },
   { y: 112, x0: 66, x1: 214, c0: 102, c1: 174, str: 0.56, w: 1 },
   { y: 117, x0: 104, x1: 262, c0: 146, c1: 226, str: 0.74, w: 1 },
   { y: 122, x0: 62, x1: 244, c0: 112, c1: 206, str: 0.52, w: 1 },
   { y: 128, x0: 86, x1: 218, c0: 128, c1: 186, str: 0.36, w: 1 }
  ];
  for (let i = 0; i < bands.length; i++) {
   const b = bands[i];
   const shift = Math.sin(t * 12 + i * 2.1) * 3;
   drawTaperedStreak(b.y, b.x0 + shift, b.x1 + shift * 0.6, b.c0 + shift, b.c1 + shift, peak * b.str, b.w);
  }
  // Short localized velocity glints near orb and frozen target
  drawTaperedStreak(orbY - 2, 72, 134, 92, 114, peak * 0.62, 1);
  drawTaperedStreak(floor - 21, 186, 254, 212, 236, peak * 0.56, 1);
 }

 function draw(t) {
  const gather = ease(step(t, 0.0, 0.25));
  const expand = ease(step(t, 0.28, 0.48));
  const peak = expand * fade(t, 0.56, 0.78);
  const dissipate = step(t, 0.58, 0.98);
  const out = fade(t, 0.72, 1.0);
  const presence = ease(t / 0.10) * out;

  const mageX = 72;
  const targetX = 228;
  const orbX = mageX + 23;
  const orbY = floor - 31;

  const cx = 160;
  const cy = mix(96, 74, expand) + 14 * ease(dissipate);
  const R = mix(54, 64, expand) - 10 * ease(dissipate);

  // Subtle cool midnight-blue temporal field atmosphere
  if (presence > 0.01) {
   g.fillStyle = '#0d1930';
   g.globalAlpha = 0.20 * presence + 0.22 * peak;
   g.fillRect(0, 0, 320, 180);
   g.globalAlpha = 1;
  }

  // Floor temporal reflection line & shallow elliptical ground reflection (ring itself stays above floor)
  const dyFloor = floor - cy;
  const clipped = R > dyFloor + 0.5;
  const halfAngle = clipped ? Math.acos(clamp(dyFloor / R)) : 0;
  const upperFrom = Math.PI * 0.5 + halfAngle;
  const upperTo = Math.PI * 2.5 - halfAngle;

  if (presence > 0.01) {
   const floorAlpha = presence * (0.60 + 0.38 * peak);
   line([14, floor], [306, floor], chrono[3], floorAlpha * 0.52, 1);
   line([mageX - 18, floor], [targetX + 20, floor], chrono[4], floorAlpha * 0.74, 1);

   const groundRx = clipped ? Math.sqrt(Math.max(0, R * R - dyFloor * dyFloor)) : R * 0.55;
   const groundFade = presence * (1 - peak * 0.65);
   if (groundFade > 0.03) {
    drawBrokenArc(cx, floor + 1, groundRx, 6.5, 0.14, Math.PI - 0.14, 5, chrono[4], groundFade * 0.78, 2, 5, 0.30);
    drawBrokenArc(cx, floor + 1, groundRx, 6.5, 0.20, Math.PI - 0.20, 5, chrono[6], groundFade * 0.70, 1, 6, 0.44);
   }

   if (clipped) {
    for (const s of [-1, 1]) {
     const pxX = cx + s * groundRx;
     dot(pxX, floor, 3 + 2 * peak, chrono[3], floorAlpha * 0.34);
     line([pxX - 6, floor], [pxX + 6, floor], chrono[6], floorAlpha * 0.88, 1);
     spark(pxX, floor, 1, chrono, floorAlpha * 0.82);
    }
   }
   // Peak 6 o'clock contact flare right on floor=139
   if (peak > 0.10) {
    dot(cx, floor, 6 * peak, chrono[3], peak * 0.45);
    line([cx - 26 * peak, floor], [cx + 26 * peak, floor], chrono[5], peak * 0.90, 1);
    line([cx - 12 * peak, floor], [cx + 12 * peak, floor], chrono[6], peak * 0.96, 2);
    spark(cx, floor, Math.round(2 + 2 * peak), chrono, peak * 0.92);
   }
  }

  // Main clock dial ring (clamped above floor=139; 6 o'clock rests cleanly at floor during Peak)
  if (presence > 0.01) {
   if (peak > 0.08) {
    arc(cx, cy, R, R, upperFrom, upperTo, chrono[2], peak * 0.42, 6);
    arc(cx, cy, R, R, upperFrom, upperTo, chrono[4], peak * 0.90, 2);
    arc(cx, cy, R, R, upperFrom, upperTo, chrono[6], peak * 0.96, 1);
    const innerFrom = R - 4 > dyFloor + 0.5 ? Math.PI * 0.5 + Math.acos(clamp(dyFloor / (R - 4))) : upperFrom;
    const innerTo = R - 4 > dyFloor + 0.5 ? Math.PI * 2.5 - Math.acos(clamp(dyFloor / (R - 4))) : upperTo;
    arc(cx, cy, R - 4, R - 4, innerFrom, innerTo, chrono[4], peak * 0.72, 1);
    arc(cx, cy, R + 3, R + 3, upperFrom, upperTo, chrono[3], peak * 0.32, 1);
   }

   // Broken assembling/dissolving crescent ring arc (Anticipation & Dissipation)
   const segAlpha = presence * (0.66 + 0.30 * (1 - peak)) * (1 - 0.18 * dissipate);
   const gap = mix(0.18, 0.32, dissipate) * (1 - peak * 0.85);
   drawBrokenArc(cx, cy, R, R, upperFrom, upperTo, 9, chrono[3], segAlpha * 0.55, 2, 1, gap);
   drawBrokenArc(cx, cy, R, R, upperFrom, upperTo, 9, chrono[5], segAlpha * 0.92, 1, 1, gap);
   drawBrokenArc(cx, cy, R, R, upperFrom, upperTo, 9, chrono[6], segAlpha * 0.78, 1, 2, gap + 0.16);
   drawBrokenArc(cx, cy, R + 2, R + 2, upperFrom, upperTo, 12, chrono[3], segAlpha * 0.38, 1, 4, gap + 0.28);

   // Radial chrono dial ticks (clipped to y <= floor)
   if (peak > 0.10) {
    const ticks = 60;
    for (let i = 0; i < ticks; i++) {
     const a = -Math.PI / 2 + (i / ticks) * tau;
     const p1 = at(cx, cy, R + 1, R + 1, a);
     if (p1[1] > floor) continue;
     const isMajor = i % 5 === 0;
     const tickAlpha = peak * (isMajor ? 0.90 : 0.65);
     const len = isMajor ? 5 : 2;
     line(at(cx, cy, R - len, R - len, a), p1, isMajor ? chrono[6] : chrono[4], tickAlpha);
    }
   }

   // Inward-pointing triangular clock hour wedges (clipped above floor)
   const hourSpecs = [
    { h: 0, len: 14, w: 3.2, minPeak: 0 },
    { h: 2, len: 11, w: 2.6, minPeak: 0 },
    { h: 10, len: 11, w: 2.6, minPeak: 0 },
    { h: 4, len: 10, w: 2.4, minPeak: 0.2 },
    { h: 6, len: 14, w: 3.2, minPeak: 0.25 },
    { h: 8, len: 10, w: 2.4, minPeak: 0.2 },
    { h: 1, len: 7, w: 1.7, minPeak: 0.3 },
    { h: 3, len: 8, w: 1.9, minPeak: 0.3 },
    { h: 5, len: 7, w: 1.7, minPeak: 0.35 },
    { h: 7, len: 7, w: 1.7, minPeak: 0.35 },
    { h: 9, len: 8, w: 1.9, minPeak: 0.3 },
    { h: 11, len: 7, w: 1.7, minPeak: 0.3 }
   ];
   for (let i = 0; i < hourSpecs.length; i++) {
    const s = hourSpecs[i];
    const vis = s.minPeak === 0
     ? presence * (0.86 + 0.14 * peak) * (1 - 0.16 * dissipate)
     : presence * step(peak, s.minPeak - 0.15, s.minPeak + 0.25);
    if (vis <= 0.04) continue;
    const a = -Math.PI / 2 + (s.h / 12) * tau;
    const outerP = at(cx, cy, R - 1, R - 1, a);
    if (outerP[1] > floor + 1) continue;
    const scale = (0.64 + 0.36 * peak) * (1 - 0.16 * dissipate);
    drawChronoWedge(cx, cy, R - 1, R - 1 - s.len * scale, a, s.w * (0.76 + 0.24 * peak), vis);
   }

   // Jagged fracture notches & splinters on the ring
   const crackAngles = [-0.94, 2.22, -2.50];
   for (let i = 0; i < crackAngles.length; i++) {
    const cp = at(cx, cy, R, R, crackAngles[i]);
    if (cp[1] > floor - 2) continue;
    const cAlpha = presence * (0.55 + 0.45 * peak);
    line([cp[0] - 3, cp[1] - 3], [cp[0] + 3, cp[1] + 3], '#0d1220', cAlpha, 2);
    line([cp[0] - 2, cp[1] + 2], [cp[0] + 4, cp[1] - 4], chrono[5], cAlpha * 0.78);
    px(cp[0] + 4, cp[1] - 5, chrono[6], 1, 1);
   }
  }

  // Orbiting faceted diamond time-crystal shards (kept cleanly above floor)
  const shardSpecs = [
   { a: -0.78, dist: 11, len: 9.5, w: 3.2, rot: -0.75, keepFade: true },
   { a: -2.42, dist: 12, len: 7.0, w: 2.5, rot: -2.40, keepFade: false },
   { a: 2.38, dist: 11, len: 8.5, w: 3.0, rot: 2.35, keepFade: false },
   { a: -0.14, dist: 11, len: 6.0, w: 2.1, rot: -0.12, keepFade: true }
  ];
  const shardVis = step(t, 0.33, 0.48) * out;
  if (shardVis > 0.02) {
   for (let i = 0; i < shardSpecs.length; i++) {
    const sh = shardSpecs[i];
    const vis = sh.keepFade ? shardVis : shardVis * fade(dissipate, 0.05, 0.38);
    if (vis <= 0.02) continue;
    const drift = sh.dist * (0.65 + 0.35 * peak) + 7 * dissipate;
    const pos = at(cx, cy, R + drift, R + drift, sh.a);
    if (pos[1] > floor - 4) continue;
    drawCrystalShard(pos[0], pos[1], sh.len, sh.w, sh.rot, vis, dissipate, i + 1);
   }
  }

  // Twinkling 4-point star sparkles & temporal dust motes (strictly above floor)
  if (presence > 0.01) {
   for (let i = 0; i < 28; i++) {
    const a = rnd(i, 31) * tau + t * (i % 2 ? 0.15 : -0.12);
    const rr = R * (0.18 + 0.78 * Math.sqrt(rnd(i, 32)));
    const p = at(cx, cy, rr, rr * 0.85, a);
    if (p[1] > floor - 3) continue;
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(t * 11 + i * 1.7));
    const sAlpha = presence * twinkle * (i < 16 ? 1 : 0.35 + 0.65 * peak);
    if (i % 4 === 0) spark(p[0], p[1], i % 8 === 0 ? 2 : 1, chrono, sAlpha);
    else dot(p[0], p[1], rnd(i, 33) > 0.84 ? 1 : 0, chrono[i % 3 === 0 ? 6 : 4], sAlpha);
   }
  }

  // Small central temporal glint during Peak
  if (peak > 0.15) {
   spark(cx + 2, cy + 5, 2, chrono, peak * 0.78);
   poly([[cx - 2, cy - 2], [cx + 2, cy - 4], [cx, cy + 1]], chrono[5], peak * 0.55);
  }

  // Horizontal time-slice warp beams
  drawTimeStreaks(cx, cy, R, orbX, orbY, peak, presence, t);

  // Foreground characters: Mage (left) & Frozen Dual-Sword Target (right)
  mage(mageX, floor, magePal, false);
  line([mageX - 6, floor - 43], [mageX + 1, floor - 47], chrono[5], 0.72);
  line([mageX + 12, floor - 25], [mageX + 22, floor - 32], chrono[5], 0.84);
  line([mageX - 18, floor - 10], [mageX - 30, floor - 6], chrono[4], 0.64);

  drawDualSwordTarget(targetX, floor, peak, presence);

  // Mage hand chrono orb & starburst in front of hand
  drawOrb(orbX, orbY, presence, peak, gather, t);
 }

 SpecialPreview.register('timestop', {
  draw,
  poses: [0.22, 0.50, 0.82],
  ms: 1650
 });
})();
