/* Procedural 16-bit Canvas 2D renderer for the `ascension` special spell. */
(() => {
 const {
  tau, clamp, step, ease, fade, mix, rnd, at, px, dot, line, poly, arc, spark, floor, g
 } = SpecialPreview.helpers;

 const gold = ['#2e251c', '#5c482e', '#8d6e42', '#c49c5d', '#e7c37c', '#f8e2a8', '#fff7dc'];

 function segLine(x0, y0, x1, y1, c, alpha, width = 1) {
  if (alpha <= 0.01) return;
  line([x0, y0], [x1, y1], c, alpha, width);
 }

 function drawCrown(cx, baseY, scale, alpha, t) {
  if (alpha <= 0.01 || scale <= 0.05) return;
  const s = scale;
  const P = pts => pts.map(([dx, dy]) => [cx + dx * s, baseY + dy * s]);
  const L = (x0, y0, x1, y1, c, a = 1, w = 1) =>
   segLine(cx + x0 * s, baseY + y0 * s, cx + x1 * s, baseY + y1 * s, c, alpha * a, w);

  // Soft layered radial haze (no sharp circular disc edge)
  for (let i = 0; i < 4; i++) {
   dot(cx, baseY - 12 * s, (30 - i * 5) * s, gold[2 + (i > 1 ? 1 : 0)], alpha * (0.045 + i * 0.018));
  }

  // Outer curved horns (left & right symmetric, deeply scalloped arches)
  for (const dir of [-1, 1]) {
   const shade = dir < 0 ? gold[4] : gold[3];
   const inner = dir < 0 ? gold[5] : gold[4];
   const dark = dir < 0 ? gold[2] : gold[1];
   poly(P([
    [dir * 18, -3], [dir * 26, -4], [dir * 30, -17], [dir * 27, -14],
    [dir * 24, -9], [dir * 21, -8], [dir * 18, -6]
   ]), shade, alpha);
   poly(P([
    [dir * 19, -3.5], [dir * 25, -4.5], [dir * 28.5, -14], [dir * 24, -8.5], [dir * 18.5, -5.5]
   ]), inner, alpha * 0.85);
   // Recessed horn shadow notch
   poly(P([
    [dir * 23, -7], [dir * 26, -8], [dir * 25, -4.5], [dir * 22, -4.5]
   ]), dark, alpha * 0.72);
   // Crisp horn rim & sharp tip
   L(dir * 26, -4, dir * 30, -17, gold[6], 0.94);
   L(dir * 30, -17, dir * 24, -9, gold[5], 0.86);
   px(cx + dir * 30 * s, baseY - 17 * s, gold[6], 1, 1);
  }

  // Inner flanking spires with deep U-scalloped valleys
  for (const dir of [-1, 1]) {
   const main = dir < 0 ? gold[5] : gold[4];
   const shadow = dir < 0 ? gold[3] : gold[2];
   poly(P([
    [dir * 8, -2.5], [dir * 20, -3.5], [dir * 19, -7], [dir * 15, -19],
    [dir * 11.5, -10], [dir * 8.5, -6], [dir * 6, -4]
   ]), main, alpha);
   poly(P([
    [dir * 15, -19], [dir * 16.5, -10], [dir * 19, -4], [dir * 14, -4]
   ]), shadow, alpha * 0.78);
   // Dark jewel cutout in each inner spire
   poly(P([
    [dir * 14.5, -10.5], [dir * 16, -8], [dir * 14.5, -5.5], [dir * 13, -8]
   ]), gold[1], alpha * 0.9);
   px(cx + dir * 14.5 * s, baseY - 8 * s, gold[5], 1, 1);
   // Rim edge & scalloped valley cusp highlights
   L(dir * 15, -19, dir * 11.5, -10, gold[6], 0.95);
   L(dir * 15, -19, dir * 19, -7, gold[5], 0.82);
   if (s > 0.65) {
    px(cx + dir * 22 * s, baseY - 9 * s, gold[6], 1, 1);
    px(cx + dir * 9.5 * s, baseY - 8 * s, gold[6], 1, 1);
   }
  }

  // Central grand diamond spire
  poly(P([
   [-8.5, -2.5], [-6.5, -12.5], [0, -23], [6.5, -12.5], [8.5, -2.5]
  ]), gold[4], alpha);
  poly(P([
   [-6.5, -3.5], [-5, -12], [0, -22], [2, -12], [0, -3.5]
  ]), gold[5], alpha * 0.92);
  // Central diamond jewel cutout + glowing inner core
  poly(P([
   [0, -17.5], [4.2, -11.5], [0, -5.5], [-4.2, -11.5]
  ]), gold[1], alpha * 0.92);
  poly(P([
   [0, -15], [2.4, -11.5], [0, -8], [-2.4, -11.5]
  ]), gold[4], alpha * 0.92);
  poly(P([
   [0, -13.5], [1.2, -11.5], [0, -9.5], [-1.2, -11.5]
  ]), gold[6], alpha);
  // Crisp outer diamond rim on center spire
  L(0, -23, -6.5, -12.5, gold[6], 0.98);
  L(0, -23, 6.5, -12.5, gold[5], 0.9);
  L(-6.5, -12.5, -8.5, -2.5, gold[6], 0.88);

  // Floating top diamond finial above center spire
  poly(P([
   [0, -33], [3.6, -28], [0, -23.5], [-3.6, -28]
  ]), gold[6], alpha);
  poly(P([
   [0, -30.5], [1.8, -28], [0, -25.5], [-1.8, -28]
  ]), gold[4], alpha * 0.92);
  px(cx, baseY - 28 * s, gold[6], 1, 1);

  // Flanking tiny stars near crown top
  if (s > 0.72) {
   const tw = 0.58 + 0.42 * Math.sin(t * 15);
   spark(cx - 7 * s, baseY - 30 * s, 1, gold, alpha * 0.75 * tw);
   spark(cx + 7 * s, baseY - 29 * s, 1, gold, alpha * 0.75 * (1 - tw * 0.35));
  }

  // Sweeping crown base band
  poly(P([
   [-26, -4], [-14, -2], [0, -1], [14, -2], [26, -4],
   [24, 0], [12, 2], [0, 3], [-12, 2], [-24, 0]
  ]), gold[3], alpha);
  poly(P([
   [-25, -3], [-12, -1.5], [0, -1], [12, -1.5], [25, -3],
   [22, -0.5], [10, 1], [0, 1.5], [-10, 1], [-22, -0.5]
  ]), gold[5], alpha * 0.9);
  // Crisp top & bottom band rims
  L(-25, -3.5, -10, -1.5, gold[6], 0.95);
  L(-10, -1.5, 10, -1.5, gold[6], 0.95);
  L(10, -1.5, 25, -3.5, gold[5], 0.88);
  L(-23, 0.5, 0, 2.5, gold[2], 0.85);
  L(0, 2.5, 23, 0.5, gold[1], 0.85);
  // Band jewel studs
  for (const bx of [-16, -8, 0, 8, 16]) {
   px(cx + bx * s, baseY - (Math.abs(bx) > 10 ? 1.5 : 0.5) * s, gold[6], 1, 1);
  }
 }

 function drawCollarRing(cx, cy, rx, ry, alpha, pass) {
  if (alpha <= 0.01) return;
  const from = pass === 'back' ? Math.PI : 0;
  const to = pass === 'back' ? tau : Math.PI;
  const mul = pass === 'back' ? 0.65 : 1;
  arc(cx, cy, rx + 1.5, ry + 0.8, from, to, gold[3], alpha * 0.36 * mul, 3);
  arc(cx, cy, rx, ry, from, to, gold[4], alpha * 0.92 * mul, 2);
  arc(cx, cy - 0.5, rx * 0.96, ry * 0.88, from, to, gold[6], alpha * 0.9 * mul, 1);
 }

 function drawSegmentedRing(cx, cy, rx, ry, alpha, rot, pass, dim = 0) {
  if (alpha <= 0.01) return;
  const segments = 14;
  const startAngle = pass === 'back' ? Math.PI : 0;
  const endAngle = pass === 'back' ? tau : Math.PI;
  const cMid = dim > 0.5 ? gold[1] : '#efa945';
  const cBright = dim > 0.5 ? gold[2] : '#f7d16e';
  const cCore = dim > 0.5 ? gold[2] : gold[6];

  for (let i = 0; i < segments; i++) {
   const a0 = mix(startAngle, endAngle, i / segments) + rot * 0.14;
   const a1 = a0 + (Math.PI / segments) * (i % 3 === 0 ? 0.52 : 0.72);
   const midA = (a0 + a1) * 0.5;
   const centerProximity = Math.max(0, 1 - Math.abs(Math.cos(midA)) * 0.85);
   const baseAlpha = pass === 'back' ? 0.62 : 0.96;
   const segAlpha = alpha * baseAlpha * (dim > 0.5 ? 0.45 + 0.55 * centerProximity : 0.78 + 0.22 * centerProximity);
   if (segAlpha <= 0.01) continue;
   const w = pass === 'front' && dim < 0.5 ? 2 : 1;
   arc(cx, cy, rx, ry, a0, a1, centerProximity > 0.3 ? cBright : cMid, segAlpha, w);
   if (dim < 0.5 && (pass === 'front' || centerProximity > 0.5)) {
    arc(cx, cy, rx, ry, a0 + 0.02, a1 - 0.02, centerProximity > 0.55 ? cCore : cBright, segAlpha * 0.9, 1);
   }
  }
 }

 function drawFloorSeal(cx, cy, rx, ry, alpha, dim, peakGlow) {
  if (alpha <= 0.01) return;
  const cOuter = dim > 0.5 ? gold[1] : gold[4];
  const cInner = dim > 0.5 ? gold[2] : gold[5];
  const cCore = dim > 0.5 ? gold[2] : gold[6];
  const cShadow = dim > 0.5 ? gold[0] : gold[2];

  // Soft horizontal floor glow (wide layered ellipses, no tall circle)
  if (dim < 0.5) {
   for (let k = 0; k < 3; k++) {
    arc(cx, cy, rx * (0.85 - k * 0.22), ry * (0.85 - k * 0.22), 0, tau, gold[3 + k], alpha * (0.09 + 0.12 * peakGlow), 3);
   }
  }

  // Outer segmented rune ring (2px crisp border at front/sides)
  for (let i = 0; i < 24; i++) {
   const a0 = (i / 24) * tau;
   const a1 = a0 + (tau / 24) * 0.74;
   const front = Math.sin(a0 + 0.15) > -0.2;
   const w = front && dim < 0.5 ? 2 : 1;
   arc(cx, cy, rx, ry, a0, a1, front ? cInner : cOuter, alpha * (front ? 0.95 : 0.72), w);
  }

  // Middle rune track with radial notches
  arc(cx, cy, rx * 0.74, ry * 0.74, 0, tau, cShadow, alpha * 0.8, 1);
  for (let i = 0; i < 16; i++) {
   const a = (i / 16) * tau;
   const p0 = at(cx, cy, rx * 0.70, ry * 0.70, a);
   const p1 = at(cx, cy, rx * 0.88, ry * 0.88, a);
   line(p0, p1, i % 2 === 0 ? cInner : cOuter, alpha * 0.85, 1);
  }

  // Inner luminous circle & pillar footprint glow
  arc(cx, cy, rx * 0.48, ry * 0.48, 0, tau, cInner, alpha * 0.92, dim < 0.5 ? 2 : 1);
  if (peakGlow > 0.05 && dim < 0.5) {
   arc(cx, cy, rx * 0.28, ry * 0.28, 0, tau, cCore, alpha * 0.88 * peakGlow, 1);
   for (let dy = -2; dy <= 2; dy++) {
    const halfW = Math.round(15 * (1 - Math.abs(dy) * 0.24) * (0.6 + 0.4 * peakGlow));
    px(cx - halfW, cy + dy, dy === 0 ? gold[6] : gold[5], halfW * 2 + 1, 1);
   }
  }

  // Cardinal side & top diamond runes
  for (const sx of [-rx, rx]) {
   poly([[cx + sx, cy - 2], [cx + sx + 3, cy], [cx + sx, cy + 2], [cx + sx - 3, cy]], cInner, alpha * 0.86);
  }
  poly([[cx, cy - ry - 2], [cx + 3, cy - ry], [cx, cy - ry + 2], [cx - 3, cy - ry]], cOuter, alpha * 0.72);

  // Prominent bottom diamond crest extending below floor
  const tipY = cy + ry + 6.5;
  poly([
   [cx, cy + ry - 2.5], [cx + 5.5, cy + ry + 1.5], [cx, tipY], [cx - 5.5, cy + ry + 1.5]
  ], cOuter, alpha * 0.95);
  poly([
   [cx, cy + ry - 1], [cx + 3, cy + ry + 1.5], [cx, tipY - 2], [cx - 3, cy + ry + 1.5]
  ], cCore, alpha * 0.95);
  px(cx, cy + ry + 1, cCore, 1, 2);
 }

 function drawPillar(cx, topY, botY, widthScale, alpha, t, extendIntoCrown = true) {
  if (alpha <= 0.01 || widthScale <= 0.04) return;
  const h = Math.max(1, botY - topY);
  const wOuter = Math.max(4, Math.round(42 * widthScale));
  const wMid = Math.max(3, Math.round(28 * widthScale));
  const wInner = Math.max(2, Math.round(14 * widthScale));
  const wCore = Math.max(1, Math.round(6 * widthScale));

  // Soft outer golden wash
  g.globalAlpha = alpha * 0.16;
  px(cx - Math.floor(wOuter / 2), topY, gold[2], wOuter, h);

  // Mid column body
  g.globalAlpha = alpha * 0.34;
  px(cx - Math.floor(wMid / 2), topY, gold[3], wMid, h);

  // Crisp vertical fluted light rays along the pillar
  const rayCount = 10;
  for (let i = 0; i < rayCount; i++) {
   const u = (i / (rayCount - 1)) * 2 - 1;
   const rx = cx + Math.round(u * (wMid * 0.52));
   const shimmer = 0.55 + 0.45 * Math.sin(t * 16 + i * 2.1);
   const rayTop = topY + Math.round(rnd(i, 4) * 5);
   const rayBot = botY - Math.round(rnd(i, 7) * 4);
   g.globalAlpha = alpha * 0.34 * shimmer;
   px(rx, rayTop, i % 2 === 0 ? gold[5] : gold[4], 1, Math.max(1, rayBot - rayTop));
  }

  // Bright inner shaft
  g.globalAlpha = alpha * 0.70;
  px(cx - Math.floor(wInner / 2), topY, gold[5], wInner, h);

  // Blazing central core extending up behind crown collar into crown throat
  const throatRise = extendIntoCrown ? 15 : 0;
  g.globalAlpha = alpha * 0.96;
  px(cx - Math.floor(wCore / 2), topY - throatRise, gold[6], wCore, h + throatRise);

  if (extendIntoCrown) {
   g.globalAlpha = alpha * 0.48;
   px(cx - Math.floor(wInner * 0.45), topY - 14, gold[5], Math.max(2, Math.floor(wInner * 0.9)), 14);
  }

  g.globalAlpha = 1;
 }

 function drawAscensionMage(cx, baseY, lift, glow, t) {
  const x = cx - 2;
  const y = baseY - lift;
  const lev = lift > 2;
  const p = (pts, c, a = 1) => poly(pts.map(([dx, dy]) => [x + dx, y + dy]), c, a);

  // Flowing cape to the left (curved organic tail, billows wider while levitating)
  const billow = lev ? 2.5 : 0;
  const capePts = [
   [-3, -21], [-7, -16], [-13 - billow * 0.4, -10 - billow * 0.4],
   [-19 - billow, -7 - billow * 0.8], [-21 - billow, -5 - billow * 0.5],
   [-15 - billow * 0.4, -3.5 - billow * 0.2], [-10, -4.5], [-4, -9], [1, -20]
  ];
  p(capePts, '#141219');
  p([
   [-4, -20], [-9, -14], [-17 - billow * 0.8, -7 - billow * 0.6],
   [-11, -6.5], [-5, -10.5], [0, -19]
  ], '#201c28', 0.9);

  // Robe torso & skirt
  if (lev) {
   p([
    [-6, -23], [0, -22], [5, -22], [7, -15], [4, -10],
    [6, -5.5], [2, -5.5], [-1, -6.5], [-5, -5.5], [-8, -6.5], [-6, -14], [-8, -18]
   ], '#141219');
   // Two distinct dangling boots/legs under robe hem
   p([[-4, -6], [-2, -6], [-2, -1], [-4, 0], [-5, -1]], '#141219');
   p([[1, -6], [3, -6], [3, 0], [1, 0], [1, -3]], '#141219');
  } else {
   p([
    [-6, -23], [0, -22], [5, -22], [7, -15], [4, -9],
    [6, -1], [2.5, -1], [2, 0], [0.5, 0], [0, -2],
    [-2, -2], [-2.5, 0], [-4, 0], [-4.5, -1], [-8.5, -1], [-6, -14], [-8, -18]
   ], '#141219');
  }

  // Hooded head silhouette (clean rounded dome)
  p([
   [-5, -23], [-7, -26], [-5, -30], [-1, -33], [2, -33], [5, -30],
   [6, -26], [4, -23], [0, -22]
  ], '#141219');
  p([[-5, -26], [-3, -30], [0, -31.5], [4, -30], [2, -28.5], [-2, -29.5]], '#201c28', 0.95);

  // Extended right sleeve/arm grasping staff
  p([[2, -21], [7, -20], [12, -21], [13, -18], [8, -17], [3, -18]], '#141219');
  px(x + 12, y - 20, '#d4a184', 2, 2);

  // Soft golden rim-light hugging the hood, cape, and arm edges
  const rimAlpha = 0.34 + 0.36 * glow;
  line([x - 7, y - 26], [x - 4.5, y - 30.5], gold[3], rimAlpha * 0.8);
  line([x - 4.5, y - 30.5], [x - 1, y - 33], gold[4], rimAlpha * 0.88);
  line([x - 1, y - 33], [x + 2, y - 33], gold[4], rimAlpha * 0.88);
  line([x + 2, y - 33], [x + 5, y - 30], gold[3], rimAlpha * 0.8);
  line([x - 7, y - 16], [x - 13 - billow * 0.4, y - 10 - billow * 0.4], gold[3], rimAlpha * 0.72);
  line([x - 13 - billow * 0.4, y - 10 - billow * 0.4], [x - 19 - billow, y - 7 - billow * 0.8], gold[3], rimAlpha * 0.7);
  line([x - 19 - billow, y - 7 - billow * 0.8], [x - 21 - billow, y - 5 - billow * 0.5], gold[4], rimAlpha * 0.74);
  line([x + 6, y - 21], [x + 12, y - 21], gold[3], rimAlpha * 0.72);
  if (lev) {
   px(x - 3, y - 1, gold[3], 1, 1);
   px(x + 2, y - 1, gold[3], 1, 1);
  }

  // Strictly vertical staff on the right
  const sx = x + 13;
  const staffBot = lev ? y - 2 : y;
  const staffTop = y - 29;
  line([sx, staffBot], [sx, staffTop], '#18141f', 1, 1);
  line([sx - 1, staffBot - 2], [sx - 1, staffTop + 2], gold[3], 0.5 + 0.35 * glow, 1);

  // Radiant diamond-star staff finial (no flat circle)
  const sy = staffTop - 2;
  const pulse = 0.84 + 0.16 * Math.sin(t * 14);
  dot(sx, sy, 3.2, gold[3], 0.24 * pulse);
  poly([[sx, sy - 3], [sx + 3, sy], [sx, sy + 3], [sx - 3, sy]], gold[4], 0.68 * pulse);
  spark(sx, sy, 2, gold, 0.98 * pulse);
 }

 function draw(t) {
  const cx = 160;

  const intro = ease(step(t, 0.00, 0.14));
  const ascend = ease(step(t, 0.22, 0.44));
  const descend = ease(step(t, 0.58, 0.74));
  const diss = step(t, 0.58, 0.82);
  const outFade = fade(t, 0.90, 1.00);

  const lift = Math.round(23 * ascend * (1 - descend));
  const peakPresence = clamp(ascend * (1 - diss));
  const glow = clamp(0.35 * intro + 0.65 * peakPresence) * (1 - 0.55 * diss);

  const crownScale = mix(0.45, 0.96, ascend);
  const crownBaseY = mix(87, 43, ascend) - 7 * ease(step(t, 0.58, 0.72));
  const crownAlpha = intro * fade(t, 0.56, 0.71);

  const pillarBuild = ease(step(t, 0.24, 0.44));
  const pillarOut = fade(t, 0.56, 0.72);
  const peakPillarAlpha = pillarBuild * pillarOut;
  const nascentAlpha = intro * (1 - ascend);

  const sealAlpha = mix(0.92 * intro, 0.42, ease(diss)) * outFade;
  const sealDim = ease(step(t, 0.58, 0.76));

  // 1. Nascent soft light-ray curtain under small hovering crown in Anticipation
  if (nascentAlpha > 0.01) {
   const nCollarY = crownBaseY + 2 * crownScale;
   arc(cx, nCollarY, 22 * crownScale, 3.2 * crownScale, Math.PI, tau, gold[2], nascentAlpha * 0.35, 1);
   g.globalAlpha = nascentAlpha * 0.11;
   px(cx - 8, nCollarY, gold[2], 17, 20);
   g.globalAlpha = nascentAlpha * 0.16;
   px(cx - 4, nCollarY, gold[3], 9, 18);
   g.globalAlpha = 1;
   for (let i = -3; i <= 3; i++) {
    const rx = cx + i * 2;
    const h = 14 + (3 - Math.abs(i)) * 3;
    const ra = nascentAlpha * (0.10 + (3 - Math.abs(i)) * 0.035);
    segLine(rx, nCollarY, rx, nCollarY + h, gold[3], ra, 1);
   }
  }

  // 2. Crown collar back half + mid-air segmented rings back half
  const collarY = crownBaseY + 4 * crownScale;
  const collarRx = 28 * crownScale;
  const collarRy = 5 * crownScale;
  if (peakPillarAlpha > 0.01) {
   drawCollarRing(cx, collarY, collarRx, collarRy, peakPillarAlpha, 'back');
  }

  const ringAlphaPeak = ease(step(t, 0.28, 0.46)) * fade(t, 0.58, 0.72);
  const ringGhostAlpha = ease(step(t, 0.62, 0.76)) * fade(t, 0.88, 1.00) * 0.24;
  const ringAlpha = Math.max(ringAlphaPeak, ringGhostAlpha);
  const ringDim = ringAlphaPeak > 0.15 ? 0 : 1;
  const upperRingY = mix(106, 85, ascend) + 10 * ease(diss);
  const lowerRingY = mix(127, 118, ascend);

  if (ringAlpha > 0.01) {
   drawSegmentedRing(cx, upperRingY, 31, 5.2, ringAlpha, t * 2.2, 'back', ringDim);
   drawSegmentedRing(cx, lowerRingY, 37, 6.2, ringAlpha, -t * 1.8, 'back', ringDim);
  }

  // 3. Floor Seal
  drawFloorSeal(cx, floor + 1, 49, 8.6, sealAlpha, sealDim, peakPresence);

  // 4. Anticipation / Peak rising light wisps around floor seal
  const wispAlpha = intro * fade(t, 0.55, 0.72);
  if (wispAlpha > 0.01) {
   for (let i = 0; i < 16; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const dist = 6 + rnd(i, 2) * 38;
    const wx = cx + Math.round(side * dist);
    const maxH = 7 + Math.round(rnd(i, 5) * 16 * (0.65 + 0.45 * peakPresence));
    const rise = (t * 2.4 + rnd(i, 8)) % 1;
    const wyBot = floor - Math.round(rise * 5);
    const wyTop = wyBot - Math.round(maxH * (1 - rise * 0.35));
    const wa = wispAlpha * Math.sin(rise * Math.PI) * (0.38 + 0.45 * peakPresence);
    if (wa > 0.02) {
     segLine(wx, wyBot, wx, wyTop, i % 3 === 0 ? gold[5] : gold[4], wa, 1);
     if (i % 4 === 0) px(wx, wyTop, gold[6], 1, 1);
    }
   }
  }

  // 5. Main Divine Light Pillar
  if (peakPillarAlpha > 0.01) {
   const wScale = mix(0.32, 1.0, pillarBuild) * mix(1.0, 0.18, step(t, 0.58, 0.72));
   drawPillar(cx, collarY, floor, wScale, peakPillarAlpha, t, true);
  }

  // 6. Mage
  drawAscensionMage(cx, floor, lift, glow, t);

  // 7. Front halves of mid-air rings, collar ring, and Crown
  if (ringAlpha > 0.01) {
   drawSegmentedRing(cx, upperRingY, 31, 5.2, ringAlpha, t * 2.2, 'front', ringDim);
   drawSegmentedRing(cx, lowerRingY, 37, 6.2, ringAlpha, -t * 1.8, 'front', ringDim);
  }
  if (nascentAlpha > 0.01) {
   const nCollarY = crownBaseY + 2 * crownScale;
   arc(cx, nCollarY, 22 * crownScale, 3.2 * crownScale, 0, Math.PI, gold[3], nascentAlpha * 0.42, 1);
  }
  if (peakPillarAlpha > 0.01) {
   drawCollarRing(cx, collarY, collarRx, collarRy, peakPillarAlpha, 'front');
  }
  drawCrown(cx, crownBaseY, crownScale, crownAlpha, t);
  if (peakPillarAlpha > 0.01) {
   // Seamless vertical light glow rising from collar beam onto crown throat
   g.globalAlpha = peakPillarAlpha * 0.42;
   px(cx - 3, crownBaseY - 7, gold[6], 6, 9);
   g.globalAlpha = 1;
  }

  // 8. Anticipation & Peak flanking sparkles / stars
  const sparkPreAlpha = intro * fade(t, 0.56, 0.72);
  if (sparkPreAlpha > 0.01) {
   for (let i = 0; i < 14; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const bandX = cx + side * (16 + Math.round(rnd(i, 11) * 28));
    const cycle = (t * 1.6 + rnd(i, 13)) % 1;
    const minY = mix(84, 34, ascend);
    const sy = Math.round(mix(floor - 6, minY, cycle));
    const sa = sparkPreAlpha * Math.sin(cycle * Math.PI) * (0.42 + 0.55 * peakPresence);
    if (sa > 0.03) {
     if (i % 3 === 0) spark(bandX, sy, 1, gold, sa);
     else px(bandX, sy, gold[5], 1, 1);
    }
   }
  }

  // 9. Dissipation rising golden 4-point stars with soft amber vertical trails
  const dissStarAlpha = ease(step(t, 0.62, 0.75)) * fade(t, 0.90, 1.00);
  if (dissStarAlpha > 0.01) {
   const starSpecs = [
    [-25, 108, 10, 1], [27, 94, 13, 1], [-18, 72, 9, 0], [21, 56, 14, 1],
    [-4, 82, 11, 0], [9, 36, 15, 1], [-12, 46, 10, 1], [15, 76, 9, 0],
    [-29, 86, 8, 0], [32, 112, 9, 1], [2, 62, 12, 0], [-7, 28, 11, 1]
   ];
   const driftU = step(t, 0.62, 1.00);
   for (let i = 0; i < starSpecs.length; i++) {
    const [ox, baseSy, tailLen, big] = starSpecs[i];
    const sy = Math.round(baseSy - driftU * (12 + (i % 4) * 5));
    const sx = cx + ox;
    const twinkle = 0.65 + 0.35 * Math.sin(t * 14 + i * 1.7);
    const a = dissStarAlpha * twinkle;
    if (a <= 0.02 || sy < 8) continue;
    for (let k = 1; k <= tailLen; k++) {
     const falloff = (1 - k / (tailLen + 1)) ** 1.5;
     g.globalAlpha = a * 0.40 * falloff;
     px(sx, sy + k, k < 3 ? gold[3] : gold[1], 1, 1);
    }
    g.globalAlpha = 1;
    if (big) {
     g.globalAlpha = a;
     px(sx - 1, sy, gold[4], 3, 1);
     px(sx, sy - 1, gold[4], 1, 3);
     px(sx, sy, gold[5], 1, 1);
     g.globalAlpha = 1;
    } else {
     g.globalAlpha = a * 0.85;
     px(sx, sy, gold[5], 1, 1);
     g.globalAlpha = 1;
    }
   }
  }
 }

 SpecialPreview.register('ascension', {
  draw,
  poses: [0.16, 0.50, 0.84],
  ms: 1750
 });
})();
