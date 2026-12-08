/* Procedural 16-bit Canvas 2D renderer for the `meteor` special spell. */
(() => {
 const {
  tau, clamp, step, ease, fade, mix, mixPoint, rnd, at,
  px, dot, line, path, poly, arc, spark, mage, floor, g
 } = SpecialPreview.helpers;

 const ember = ['#381c1a', '#6e291d', '#a3421d', '#e46220', '#ff8c27', '#ffc358', '#fff1b6'];
 const magePal = ['#341425', '#59112e', '#930e37', '#c81143', '#ff8c27', '#ffc358', '#fff1b6'];
 const smokePal = ['#2a1d24', '#38252c', '#4b2e33', '#613636'];

 const TX = 196;
 const MAGE_X = 36;
 const IMPACT_T = 0.58;

 // Deterministic flying boulder specs matching Panel 2 composition.
 const BOULDERS = [
  { a: -2.48, dist: 102, rx: 13, ry: 11, rot0: 0.35, spin: -1.3, seed: 11, g: 16 },
  { a: -2.68, dist: 124, rx: 4.5, ry: 3.5, rot0: 1.1, spin: -2.1, seed: 23, g: 18 },
  { a: -2.06, dist: 96, rx: 3.5, ry: 3, rot0: 0.8, spin: -1.7, seed: 37, g: 14 },
  { a: -0.94, dist: 98, rx: 13, ry: 16, rot0: -0.45, spin: 1.2, seed: 53, g: 16 },
  { a: -0.42, dist: 96, rx: 8.5, ry: 6.5, rot0: 0.3, spin: 1.6, seed: 67, g: 18 },
  { a: -0.68, dist: 100, rx: 4.5, ry: 3.5, rot0: 1.7, spin: 2.0, seed: 79, g: 15 },
  { a: -0.58, dist: 120, rx: 3, ry: 2.5, rot0: 2.2, spin: 2.4, seed: 91, g: 16 },
  { a: -1.34, dist: 96, rx: 3.5, ry: 3, rot0: -1.2, spin: 1.4, seed: 103, g: 13 },
  { a: -1.78, dist: 106, rx: 3, ry: 2.5, rot0: 0.2, spin: -1.4, seed: 119, g: 14 },
  { a: -2.86, dist: 78, rx: 5, ry: 4, rot0: 0.6, spin: -1.8, seed: 131, g: 15 }
 ];

 // Compact volcanic crater rim rubble mound parted around the bright blast core.
 const RUBBLE = Array.from({ length: 12 }, (_, i) => {
  const side = i % 2 === 0 ? -1 : 1;
  const rank = Math.floor(i / 2); // 0..5
  const tRank = rank / 5;
  return {
   ox: side * (9 + rank * 3.4 + rnd(i, 1) * 2.5),
   oy: -(1.2 + (1 - tRank * 0.7) * 4.5 + rnd(i, 2) * 1.8),
   rx: 2.8 + (1 - tRank * 0.45) * 2.6,
   ry: 2.0 + (1 - tRank * 0.45) * 1.8,
   seed: 200 + i * 7
  };
 });

 function drawCaster(glow, alpha) {
  if (alpha <= 0) return;
  g.globalAlpha = alpha;
  mage(MAGE_X, floor, magePal, true);
  poly([
   [MAGE_X + 2, floor - 41],
   [MAGE_X + 7, floor - 39],
   [MAGE_X + 6, floor - 35],
   [MAGE_X + 1, floor - 35]
  ], '#140f1a', alpha);
  px(MAGE_X + 4, floor - 38, ember[4], 2, 1);
  px(MAGE_X + 5, floor - 38, ember[6], 1, 1);
  dot(MAGE_X + 26, floor - 44, 5, ember[3], alpha * (0.24 + 0.18 * glow));
  spark(MAGE_X + 26, floor - 44, 2 + (glow > 0.5 ? 1 : 0), ember, alpha);
  if (glow > 0.05) {
   line([MAGE_X + 10, floor - 24], [MAGE_X + 18, floor - 24], ember[5], alpha * glow * 0.45);
   line([MAGE_X + 7, floor - 43], [MAGE_X + 9, floor - 39], ember[4], alpha * glow * 0.55);
  }
  g.globalAlpha = 1;
 }

 function drawDemon(x, y, ringGlow, skyGlow, alpha) {
  if (alpha <= 0) return;
  const p = (pts, c, a = 1) => poly(pts.map(([dx, dy]) => [x + dx, y + dy]), c, alpha * a);

  // Warm crimson/ember haze behind demon from the summoning ring so dark silhouette pops cleanly.
  if (ringGlow > 0.02) {
   dot(x, y - 16, 20, '#59181c', alpha * ringGlow * 0.28);
   dot(x, y - 12, 13, '#8a2b1d', alpha * ringGlow * 0.22);
  }
  // Ground shadow.
  poly([[x - 13, y + 1], [x + 13, y + 1], [x + 11, y - 1], [x - 11, y - 1]], '#0f0c14', alpha * 0.8);

  // Full hulking horned demon body (solid dark obsidian-indigo with clear silhouette contrast).
  const body = [
   // Left horn (curved inward)
   [-4, -30], [-7, -33], [-8, -37], [-6, -39], [-5, -36], [-3, -33],
   // Head top
   [-1, -34], [1, -34],
   // Right horn (curved inward)
   [3, -33], [5, -36], [6, -39], [8, -37], [7, -33], [4, -30],
   // Right shoulder & thick muscular arm
   [8, -28], [14, -25], [17, -18], [17, -10], [13, -9], [12, -16], [10, -18],
   // Right torso & wide-stance leg
   [8, -12], [11, -5], [12, 0], [6, 0], [5, -6], [2, -12],
   // Inner crotch & left leg
   [-2, -12], [-5, -6], [-6, 0], [-12, 0], [-11, -5], [-8, -12],
   // Left torso & thick muscular arm
   [-10, -18], [-12, -16], [-13, -9], [-17, -10], [-17, -18], [-14, -25], [-8, -28]
  ];
  p(body, '#120f19');
  // Subtle slate inner anatomical silhouette so torso, shoulders, and head are unmistakably readable.
  p([[-11, -24], [-5, -28], [5, -28], [11, -24], [8, -14], [0, -13], [-8, -14]], '#272133', 0.92);
  p([[-4, -33], [4, -33], [5, -27], [-5, -27]], '#221d2d', 0.95);
  p([[-15, -22], [-11, -23], [-12, -12], [-15, -12]], '#262032', 0.9);
  p([[11, -23], [15, -22], [15, -12], [12, -12]], '#262032', 0.9);

  // Crisp silhouette rim outline so demon never disappears into background.
  const worldBody = body.map(([dx, dy]) => [x + dx, y + dy]);
  for (let i = 0; i < worldBody.length; i++) {
   const a = worldBody[i], b = worldBody[(i + 1) % worldBody.length];
   const upper = a[1] < y - 20 && b[1] < y - 20;
   const rimCol = upper && skyGlow > 0.1 ? ember[3] : '#463b54';
   const rimA = upper ? 0.55 + 0.35 * skyGlow : 0.48;
   line(a, b, rimCol, alpha * rimA);
  }

  // Warm under-glow highlights on feet & forearms from ground summoning ring.
  if (ringGlow > 0.02) {
   const ra = alpha * clamp(ringGlow);
   line([x - 16, y - 10], [x - 13, y - 9], ember[3], ra * 0.78);
   line([x + 13, y - 9], [x + 16, y - 10], ember[3], ra * 0.78);
   line([x - 11, y], [x - 6, y], ember[4], ra * 0.80);
   line([x + 6, y], [x + 11, y], ember[4], ra * 0.80);
  }

  // Glowing fiery orange-red demon eyes inside head.
  px(x - 3, y - 29, '#ff3a18', 2, 1);
  px(x + 1, y - 29, '#ff3a18', 2, 1);
  px(x - 2, y - 29, ember[5], 1, 1);
  px(x + 2, y - 29, ember[5], 1, 1);
 }

 function drawSummonRing(cx, cy, rx, ry, t, alpha, shockFade = 1) {
  if (alpha <= 0 || rx < 2) return;
  for (let k = 0; k < 2; k++) {
   arc(cx, cy, rx * (0.96 - k * 0.14), ry * (1.06 - k * 0.16), 0, tau, ember[2 - k], alpha * 0.28 * shockFade, 4);
  }
  const irx = rx * 0.80, iry = ry * 0.76;
  arc(cx, cy, irx, iry, 0, tau, ember[3], alpha * 0.78 * shockFade, 1);
  for (let i = 0; i < 16; i++) {
   const a = i * tau / 16 + t * 0.7;
   const p1 = at(cx, cy, irx * 0.94, iry * 0.94, a);
   const p2 = at(cx, cy, irx * 1.04, iry * 1.04, a);
   line(p1, p2, i % 4 === 0 ? ember[5] : ember[4], alpha * 0.75 * shockFade);
  }
  arc(cx, cy, rx, ry, 0, tau, ember[3], alpha * 0.74, 3);
  arc(cx, cy, rx, ry, 0, tau, ember[4], alpha * 0.95, 2);
  arc(cx, cy, rx, ry, 0.05, Math.PI - 0.05, ember[5], alpha * 0.96, 1);
  arc(cx, cy, rx * 0.99, ry * 0.98, 0.35, Math.PI - 0.35, ember[6], alpha * 0.90, 1);

  const cardinals = [
   [cx - rx, cy, 2],
   [cx + rx, cy, 2],
   [cx, cy + ry, 3],
   [cx, cy - ry, 1]
  ];
  for (const [sx, sy, sz] of cardinals) {
   poly([[sx - sz - 1, sy], [sx, sy - sz], [sx + sz + 1, sy], [sx, sy + sz]], ember[5], alpha * shockFade * 0.85);
   spark(sx, sy, sz, ember, alpha * (sz === 3 ? 1 : 0.88) * shockFade);
  }
 }

 function drawHeatColumns(cx, cy, rx, ry, t, alpha) {
  if (alpha <= 0) return;
  for (let i = 0; i < 20; i++) {
   const a = (i / 20) * tau + (rnd(i, 1) - 0.5) * 0.16;
   const p = at(cx, cy, rx * (0.68 + rnd(i, 2) * 0.34), ry * (0.72 + rnd(i, 3) * 0.28), a);
   const h = 16 + rnd(i, 4) * 38;
   const pulse = 0.55 + 0.45 * Math.sin(t * 11 + i * 1.7);
   const w = i % 4 === 0 ? 2 : 1;
   line(p, [p[0], p[1] - h * 0.45], ember[3], alpha * 0.38 * pulse, w);
   line([p[0], p[1] - h * 0.45], [p[0], p[1] - h], ember[2], alpha * 0.20 * pulse, 1);
   if (i % 2 === 0) {
    const rise = (t * (1.1 + rnd(i, 5) * 0.9) + rnd(i, 6)) % 1;
    const sy = p[1] - rise * (h + 14);
    px(p[0], sy, rise < 0.38 ? ember[5] : ember[4], 1, 1);
   }
  }
 }

 // Shared procedural faceted magma-cracked rock renderer (giant meteor & debris boulders).
 function drawMagmaRock(cx, cy, rx, ry, angle, seed, heat, alpha, isMeteor = false) {
  if (alpha <= 0) return;
  const n = isMeteor ? 16 : 8;
  const ca = Math.cos(angle), sa = Math.sin(angle);
  const toWorld = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
  const pts = [];
  for (let i = 0; i < n; i++) {
   const a = (i / n) * tau;
   const cosA = Math.cos(a);
   const sinA = Math.sin(a);
   let rScale = 0.82 + rnd(seed, i + 1) * 0.28;
   if (isMeteor) {
    // Full sculpted ovoid-boulder silhouette with rounded blunt nose (+x) and faceted crags (no flat clipped top).
    rScale = cosA > 0.25 ? 0.92 + rnd(seed, i + 1) * 0.14 : 0.88 + rnd(seed, i + 1) * 0.24;
   }
   const lx = cosA * rx * rScale;
   const ly = sinA * ry * rScale * (isMeteor && cosA > 0.15 ? 1 - 0.18 * cosA : 1);
   pts.push(toWorld(lx, ly));
  }

  if (isMeteor) {
   const nose = toWorld(rx * 0.72, 0);
   dot(nose[0], nose[1], ry * 0.92, ember[3], alpha * 0.26 * heat);
  }

  poly(pts, isMeteor ? '#3d1614' : '#211419', alpha);

  g.save();
  path(pts);
  g.clip();
  g.globalAlpha = alpha;

  if (isMeteor) {
   const noseHot = toWorld(rx * 0.65, 0);
   dot(noseHot[0], noseHot[1], ry * 1.15, ember[3], alpha * 0.85 * heat);
   dot(noseHot[0], noseHot[1], ry * 0.72, ember[4], alpha * 0.90 * heat);
  }

  // Tectonic dark basalt slabs separated by narrow glowing magma seams.
  const cols = isMeteor ? 5 : 2;
  const rows = isMeteor ? 3 : 2;
  for (let r = 0; r < rows; r++) {
   for (let c = 0; c < cols; c++) {
    const u = (c + 0.5) / cols * 2 - 1;
    const v = (r + 0.5) / rows * 2 - 1;
    const px0 = u * rx * 0.78 + (rnd(seed, 30 + r * 7 + c) - 0.5) * rx * 0.15;
    const py0 = v * ry * 0.72 + (rnd(seed, 60 + r * 7 + c) - 0.5) * ry * 0.15;
    const prx = (rx / cols) * (isMeteor ? 0.88 : 0.92);
    const pry = (ry / rows) * (isMeteor ? 0.85 : 0.88);
    const slab = [];
    for (let k = 0; k < 6; k++) {
     const ka = (k / 6) * tau + (rnd(seed, 90 + r * 11 + c * 6 + k) - 0.5) * 0.35;
     const jr = 0.82 + rnd(seed, 140 + r * 11 + c * 6 + k) * 0.24;
     slab.push(toWorld(px0 + Math.cos(ka) * prx * jr, py0 + Math.sin(ka) * pry * jr));
    }
    const frontness = clamp((px0 / rx + 1) * 0.5);
    const darkTone = (r + c) % 3 === 0 ? '#2b191d' : (r + c) % 3 === 1 ? '#3b2226' : '#4a2b2e';
    poly(slab, darkTone, alpha * 0.96);
    line(slab[3], slab[4], '#683f41', alpha * 0.68);
    if (frontness > 0.35 || !isMeteor) {
     const rimCol = frontness > 0.72 && isMeteor ? ember[5] : ember[3];
     line(slab[0], slab[1], rimCol, alpha * (isMeteor ? 0.78 * frontness : 0.45 * heat));
    }
   }
  }

  // Branching glowing magma cracks along plate joints.
  const crackCount = isMeteor ? 9 : 3;
  for (let i = 0; i < crackCount; i++) {
   const sx0 = isMeteor ? mix(rx * 0.84, -rx * 0.55, i / crackCount) : mix(rx * 0.60, -rx * 0.30, i / crackCount);
   const sy0 = (rnd(seed, 220 + i) - 0.5) * ry * 0.95;
   let cur = [sx0, sy0];
   const frontness = clamp((sx0 / rx + 1) * 0.5);
   const hot = clamp(heat * (0.35 + 0.65 * frontness));
   for (let s = 0; s < (isMeteor ? 3 : 2); s++) {
    const nxt = [
     cur[0] - (isMeteor ? rx * 0.22 : rx * 0.34),
     cur[1] + (rnd(seed, 260 + i * 5 + s) - 0.5) * ry * 0.55
    ];
    const wA = toWorld(cur[0], cur[1]);
    const wB = toWorld(nxt[0], nxt[1]);
    line(wA, wB, hot > 0.72 ? ember[5] : hot > 0.45 ? ember[4] : ember[2], alpha * (isMeteor ? 0.88 : 0.72 * heat));
    cur = nxt;
   }
  }

  if (isMeteor) {
   for (let k = -4; k <= 3; k++) {
    const a1 = k * 0.20, a2 = (k + 1) * 0.20;
    const p1 = toWorld(Math.cos(a1) * rx * 0.90, Math.sin(a1) * ry * 0.78);
    const p2 = toWorld(Math.cos(a2) * rx * 0.90, Math.sin(a2) * ry * 0.78);
    line(p1, p2, ember[4], alpha * 0.96, 3);
    line(p1, p2, ember[5], alpha * 0.96, 2);
    line(p1, p2, ember[6], alpha * 0.90, 1);
   }
  } else if (heat > 0.25) {
   const r0 = toWorld(rx * 0.64, -ry * 0.62);
   const r1 = toWorld(rx * 0.82, -ry * 0.22);
   const r2 = toWorld(rx * 0.84, ry * 0.22);
   const r3 = toWorld(rx * 0.64, ry * 0.62);
   line(r0, r1, ember[3], alpha * heat * 0.9, 2);
   line(r1, r2, ember[5], alpha * heat * 0.95, 2);
   line(r2, r3, ember[4], alpha * heat * 0.9, 1);
  }
  g.restore();

  for (let i = 0; i < pts.length; i++) {
   const p1 = pts[i], p2 = pts[(i + 1) % pts.length];
   if (p1[1] < cy && p2[1] < cy) {
    line(p1, p2, isMeteor && i < 2 ? ember[4] : '#5c3738', alpha * 0.75);
   }
  }
 }

 function drawMeteorWake(cx, cy, rx, ry, angle, t, alpha) {
  if (alpha <= 0) return;
  const ca = Math.cos(angle), sa = Math.sin(angle);
  const toWorld = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];

  // Organic undulating flame-wake ribbons tapering cleanly from the meteor's flanks (no rigid pipe).
  for (let j = 0; j < 13; j++) {
   const side = ((j / 12) - 0.5) * 2.05;
   const centerBias = 1 - Math.abs(side) * 0.45;
   const reach = rx * (1.9 + centerBias * 2.5 + rnd(j, 41) * 1.15);
   const halfW = (2.8 + rnd(j, 42) * 3.8) * centerBias;
   const sway = Math.sin(t * 20 + j * 1.7) * 3.2;

   // Multi-segment curving flame tongue polygon (wide around rock shoulder, tapered & flickering at tail).
   const p0a = toWorld(rx * 0.24, side * ry * 0.88 - halfW);
   const p0b = toWorld(rx * 0.24, side * ry * 0.88 + halfW);
   const p1a = toWorld(-reach * 0.36, side * ry * 0.74 - halfW * 0.65 + sway * 0.4);
   const p1b = toWorld(-reach * 0.36, side * ry * 0.74 + halfW * 0.65 + sway * 0.4);
   const p2a = toWorld(-reach * 0.72, side * ry * 0.42 - halfW * 0.25 - sway * 0.5);
   const p2b = toWorld(-reach * 0.72, side * ry * 0.42 + halfW * 0.25 - sway * 0.5);
   const tip = toWorld(-reach, side * ry * 0.22 + sway);

   poly([p0a, p1a, p2a, tip, p2b, p1b, p0b], ember[2 + (j % 2)], alpha * (0.42 + 0.28 * centerBias));

   // Inner bright orange flame tongue.
   const midTip = toWorld(-reach * 0.66, side * ry * 0.38 + sway * 0.5);
   poly([
    toWorld(rx * 0.16, side * ry * 0.72 - halfW * 0.52),
    toWorld(-reach * 0.28, side * ry * 0.58 - halfW * 0.28 + sway * 0.3),
    midTip,
    toWorld(-reach * 0.28, side * ry * 0.58 + halfW * 0.28 + sway * 0.3),
    toWorld(rx * 0.16, side * ry * 0.72 + halfW * 0.52)
   ], ember[4], alpha * (0.68 + 0.24 * centerBias));

   // White-gold core flame licks near the rock rear.
   if (centerBias > 0.58) {
    const hotTip = toWorld(-reach * 0.40, side * ry * 0.42 + sway * 0.25);
    poly([
     toWorld(rx * 0.10, side * ry * 0.56 - halfW * 0.30),
     toWorld(rx * 0.10, side * ry * 0.56 + halfW * 0.30),
     hotTip
    ], j % 2 === 0 ? ember[6] : ember[5], alpha * 0.90);
   }
  }

  // Incandescent bow-shock sheath hugging the front nose.
  for (let k = 0; k < 3; k++) {
   const rSpread = 0.94 - k * 0.14;
   for (let s = -4; s < 4; s++) {
    const a1 = s * 0.23, a2 = (s + 1) * 0.23;
    const p1 = toWorld(Math.cos(a1) * rx * (1.03 + k * 0.05), Math.sin(a1) * ry * rSpread);
    const p2 = toWorld(Math.cos(a2) * rx * (1.03 + k * 0.05), Math.sin(a2) * ry * rSpread);
    line(p1, p2, ember[4 + Math.min(2, k)], alpha * (0.92 - k * 0.10), k === 0 ? 2 : 1);
   }
  }

  // Detached streaking meteoric ember sparks scattered organically around & behind the wake.
  for (let i = 0; i < 18; i++) {
   const dist = rx * (1.1 + rnd(i, 51) * 3.7);
   const sign = i % 2 === 0 ? -1 : 1;
   const lat = sign * ry * (0.75 + rnd(i, 52) * 1.45);
   const len = 5 + rnd(i, 53) * 10;
   const head = toWorld(-dist, lat);
   const tail = toWorld(-dist - len, lat + (rnd(i, 54) - 0.5) * 3);
   line(tail, head, ember[3], alpha * 0.86, 2);
   line(mixPoint(tail, head, 0.5), head, ember[5], alpha * 0.95, 1);
   px(head[0], head[1], ember[6], 1, 1);
  }
 }

 function drawSkyRift(x, y, open, alpha) {
  if (open <= 0 || alpha <= 0) return;
  const rx = 24 * open, ry = 7 * open;
  dot(x, y, rx * 0.55, ember[2], alpha * 0.32);
  poly([[x - rx, y - 4 * open], [x, y - ry], [x + rx, y + 4 * open], [x, y + ry]], ember[3], alpha * 0.72);
  poly([[x - rx * 0.7, y - 2 * open], [x, y - ry * 0.55], [x + rx * 0.7, y + 2 * open], [x, y + ry * 0.55]], ember[5], alpha * 0.92);
  spark(x, y, Math.round(3 + 4 * open), ember, alpha);
 }

 function drawFloorFissures(cx, cy, spread, heat, alpha) {
  if (alpha <= 0) return;
  // Organic radial crater fissures fanning across the stone floor from the exact impact center.
  for (let i = 0; i < 16; i++) {
   const a = mix(0.18, Math.PI - 0.18, i / 15) + (rnd(i, 81) - 0.5) * 0.10;
   const reach = (20 + rnd(i, 82) * 36) * (0.35 + 0.65 * spread);
   const start = [cx + Math.cos(a) * 3, cy + 1];
   const mid = [cx + Math.cos(a) * reach * 0.54 + (rnd(i, 83) - 0.5) * 4, cy + 1 + Math.sin(a) * reach * 0.22];
   const end = [cx + Math.cos(a) * reach, cy + 1 + Math.sin(a) * reach * 0.36];
   line(start, mid, '#140c12', alpha * 0.88, 2);
   line(mid, end, '#1b1116', alpha * 0.75, 1);
   const glowCol = heat > 0.55 ? ember[4] : ember[3];
   line(start, mid, glowCol, alpha * heat * 0.92, 1);
   line(mid, mixPoint(mid, end, 0.72), ember[2], alpha * heat * 0.72, 1);
   if (heat > 0.35 && i % 2 === 0) {
    line(start, mixPoint(start, mid, 0.65), ember[6], alpha * heat * 0.88, 1);
   }
  }
 }

 function drawImpactPlume(cx, cy, u, flash, alpha) {
  if (alpha <= 0) return;
  const expand = ease(step(u, 0, 0.50));
  const fadeOut = fade(u, 0.58, 0.98);
  const pAlpha = alpha * fadeOut;

  // 1. Thick central volumetric ash-smoke V-plume & outer pointed spires.
  for (let i = 0; i < 18; i++) {
   const frac = (i / 17) * 2 - 1;
   const central = 1 - Math.abs(frac);
   const a = -Math.PI / 2 + frac * 1.08 + (rnd(i, 101) - 0.5) * 0.12;
   const len = (48 + central * 22 + rnd(i, 102) * 44) * (0.45 + 0.62 * expand);
   const baseW = 6 + central * 5 + rnd(i, 103) * 4.5;
   const base = [cx + frac * 9, cy - 1];
   const tip = at(cx, cy - 2, len, len * 0.92, a);
   const midPt = mixPoint(base, tip, 0.58);
   const perp = [-Math.sin(a) * baseW, Math.cos(a) * baseW];
   poly([
    [base[0] - perp[0] * 0.55, base[1] - perp[1] * 0.55],
    [midPt[0] - perp[0] * 0.95, midPt[1] - perp[1] * 0.95],
    tip,
    [midPt[0] + perp[0] * 0.90, midPt[1] + perp[1] * 0.90],
    [base[0] + perp[0] * 0.55, base[1] + perp[1] * 0.55]
   ], smokePal[i % 4], pAlpha * (0.76 + 0.18 * central));
   if (i % 2 === 0) {
    line(base, midPt, ember[2], pAlpha * 0.50, 2);
   }
  }

  // 2. Pointed fiery flame tongues erupting upward from crater core.
  for (let i = 0; i < 21; i++) {
   const frac = (i / 20) * 2 - 1;
   const a = -Math.PI / 2 + frac * 1.15 + (rnd(i, 121) - 0.5) * 0.08;
   const len = (24 + rnd(i, 122) * 36) * (0.55 + 0.45 * expand) * (1 - u * 0.25);
   const baseW = (2.6 + rnd(i, 123) * 3.6) * (1 - u * 0.22);
   const base = [cx + frac * 6, cy - 1];
   const tip = at(cx, cy - 1, len, len * 0.94, a);
   const perp = [-Math.sin(a) * baseW, Math.cos(a) * baseW];
   poly([
    [base[0] - perp[0], base[1] - perp[1]],
    [base[0] + perp[0], base[1] + perp[1]],
    tip
   ], ember[3 + (i % 2)], pAlpha * 0.90);
   if (i % 2 === 0) {
    const innerTip = mixPoint(base, tip, 0.72);
    poly([
     [base[0] - perp[0] * 0.48, base[1] - perp[1] * 0.48],
     [base[0] + perp[0] * 0.48, base[1] + perp[1] * 0.48],
     innerTip
    ], ember[5], pAlpha * 0.92);
   }
  }

  // 3. Spiky golden-white starburst crater flare.
  const coreScale = (0.75 + 0.65 * flash) * fade(u, 0.55, 0.98);
  if (coreScale > 0.05) {
   for (let i = 0; i < 9; i++) {
    const frac = (i / 8) * 2 - 1;
    const a = -Math.PI / 2 + frac * 1.15;
    const len = (14 + (i % 2 ? 9 : 4)) * coreScale;
    const tip = at(cx, cy - 2, len, len * 0.92, a);
    const perp = [-Math.sin(a) * 3.2 * coreScale, Math.cos(a) * 3.2 * coreScale];
    poly([
     [cx - perp[0], cy - 1 - perp[1]],
     [cx + perp[0], cy - 1 + perp[1]],
     tip
    ], i % 2 === 0 ? ember[6] : ember[5], pAlpha * 0.96);
   }
   poly([
    [cx - 12 * coreScale, cy],
    [cx - 7 * coreScale, cy - 9 * coreScale],
    [cx, cy - 13 * coreScale],
    [cx + 7 * coreScale, cy - 9 * coreScale],
    [cx + 12 * coreScale, cy]
   ], ember[6], pAlpha * 0.95);
   spark(cx, cy - 4, Math.round(5 + 7 * flash), ember, pAlpha);
  }

  // 4. Compact volcanic crater rubble mound around base.
  for (const r of RUBBLE) {
   const rx = cx + r.ox * (0.82 + 0.18 * expand);
   const ry = cy + r.oy;
   const towardCore = Math.atan2(cy - 3 - ry, cx - rx);
   drawMagmaRock(rx, ry, r.rx, r.ry, towardCore, r.seed, 0.55 * fadeOut, pAlpha, false);
  }

  // 5. Flying faceted magma boulders & ember sparks.
  const flight = ease(step(u, 0.0, 0.94));
  for (const b of BOULDERS) {
   const dist = b.dist * (0.28 + 0.72 * flight);
   const bx = cx + Math.cos(b.a) * dist;
   const by = cy - 4 + Math.sin(b.a) * dist * 0.88 + u * u * b.g;
   if (by > floor + 3) continue;
   const bFade = fade(u, 0.62, 0.98);
   const blastDir = Math.atan2(cy - 4 - by, cx - bx);
   if (b.rx > 6) {
    const tail = [bx - Math.cos(b.a) * 14, by - Math.sin(b.a) * 12];
    line([bx, by], tail, ember[2], alpha * bFade * 0.42, 2);
   }
   drawMagmaRock(bx, by, b.rx, b.ry, blastDir + b.spin * u * 0.18, b.seed, 0.85 * bFade, alpha * bFade, false);
  }

  // 6. Hot flying spark motes & debris flecks.
  for (let i = 0; i < 44; i++) {
   const a = -Math.PI + 0.12 + rnd(i, 141) * (Math.PI - 0.24);
   const sp = (26 + rnd(i, 142) * 102) * (0.25 + 0.75 * flight);
   const sx = cx + Math.cos(a) * sp;
   const sy = cy - 4 + Math.sin(a) * sp * 0.90 + u * u * 26;
   if (sy > floor + 2) continue;
   const sAlpha = alpha * fade(u, 0.36 + rnd(i, 143) * 0.44, 0.98);
   if (i % 7 === 0) spark(sx, sy, 1, ember, sAlpha);
   else {
    const tail = [sx - Math.cos(a) * (2 + rnd(i, 144) * 3), sy - Math.sin(a) * 2];
    line([sx, sy], tail, ember[3 + (i % 3)], sAlpha * 0.9);
   }
  }
 }

 function draw(t) {
  const preImpact = t < IMPACT_T;
  const ringIn = ease(step(t, 0.0, 0.14));
  const ringFade = preImpact ? 1 : fade(t, IMPACT_T + 0.20, 0.98);
  const u = step(t, IMPACT_T, 1.0);
  const flash = preImpact ? 0 : fade(u, 0.06, 0.45);

  const riftIn = ease(step(t, 0.21, 0.28)) * fade(t, 0.33, 0.43);
  if (riftIn > 0.01) {
   drawSkyRift(64, 18, 0.65 + 0.45 * riftIn, riftIn * 0.92);
  }

  const ringExpand = preImpact ? 0 : ease(step(u, 0.0, 0.50));
  const ringRx = mix(68, 108, ringExpand);
  const ringRy = mix(9.2, 11.8, ringExpand);
  drawSummonRing(TX, floor + 1, ringRx, ringRy, t, ringIn * ringFade, preImpact ? 1 : fade(u, 0.18, 0.90));

  if (preImpact || u < 0.08) {
   const colAlpha = ringIn * (preImpact ? 1 : fade(u, 0.0, 0.08));
   drawHeatColumns(TX, floor + 1, ringRx, ringRy, t, colAlpha);
  }

  if (t < IMPACT_T + 0.03) {
   const skyLit = step(t, 0.26, IMPACT_T);
   const dAlpha = t < IMPACT_T ? 1 : fade(t, IMPACT_T, IMPACT_T + 0.03);
   drawDemon(TX, floor, ringIn, skyLit, dAlpha);
  }

  if (t >= 0.24 && t <= IMPACT_T + 0.02) {
   const mProg = step(t, 0.24, IMPACT_T);
   const flight = mix(mProg, mProg * mProg, 0.30);
   const startPos = [48, -22];
   const endPos = [TX - 6, floor - 10];
   const mx = mix(startPos[0], endPos[0], flight);
   const my = mix(startPos[1], endPos[1], flight);
   const angle = Math.atan2(endPos[1] - startPos[1], endPos[0] - startPos[0]);
   const mAlpha = ease(step(t, 0.24, 0.29)) * (t < IMPACT_T ? 1 : fade(t, IMPACT_T, IMPACT_T + 0.02));
   const rockRx = 33, rockRy = 21;

   drawMeteorWake(mx, my, rockRx, rockRy, angle, t, mAlpha);
   drawMagmaRock(mx, my, rockRx, rockRy, angle, 7, 0.96, mAlpha, true);

   const ca = Math.cos(angle), sa = Math.sin(angle);
   const toW = (lx, ly) => [mx + lx * ca - ly * sa, my + lx * sa + ly * ca];
   for (const s of [-1, 1]) {
    line(toW(rockRx * 0.50, s * rockRy * 0.78), toW(-rockRx * 0.90, s * rockRy * 0.96), ember[4], mAlpha * 0.72, 2);
    line(toW(rockRx * 0.68, s * rockRy * 0.68), toW(-rockRx * 0.25, s * rockRy * 0.88), ember[6], mAlpha * 0.70, 1);
   }
  }

  if (t >= IMPACT_T) {
   const impFade = fade(u, 0.68, 0.98);
   drawFloorFissures(TX, floor, ease(step(u, 0.0, 0.34)), fade(u, 0.36, 0.98), impFade);

   if (u < 0.22) {
    const dProg = ease(u / 0.22);
    const dFade = fade(u, 0.05, 0.22);
    const drx = mix(24, 96, dProg), dry = mix(18, 62, dProg);
    const domePts = Array.from({ length: 24 }, (_, i) => at(TX, floor + 1, drx * 0.62, dry * 0.62, Math.PI + (i / 23) * Math.PI));
    poly(domePts, ember[5], dFade * 0.36);
    arc(TX, floor + 1, drx, dry, Math.PI, tau, ember[4], dFade * 0.90, 3);
    arc(TX, floor + 1, drx * 0.92, dry * 0.90, Math.PI, tau, ember[6], dFade * 0.95, 2);
   }

   drawImpactPlume(TX, floor, u, flash, 1);
  }

  const casterLit = preImpact ? ringIn * 0.35 : 0.4 + 0.6 * flash;
  drawCaster(casterLit, 1);
 }

 SpecialPreview.register('meteor', {
  draw,
  poses: [0.18, 0.48, 0.78],
  ms: 2100
 });
})();
