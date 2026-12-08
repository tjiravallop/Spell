// wind_wave — independent authoring entry. No reference raster access.
// Procedural Canvas 2D implementation authored from lab/references/wind_wave/sheet.png.
(() => {
  const material = {
    ink: '#123631',
    deep: '#1e524a',
    teal: '#2d7564',
    jade: '#43947c',
    mint: '#68c2a5',
    aqua: '#9be8cc',
    pale: '#d2faea',
    white: '#f2fff9',
    core: '#ffffff',
    wardColors: ['#37235f', '#654292', '#a77bd4', '#e7d5ff', '#ffffff'],
  };

  const geometry = {
    // Swept-back gale plume specs: [baseX, baseY, tipX, tipY, ctrlX, ctrlY, widthMul].
    plumes: [
      [-10, -34, -22, -46, -15, -45, 1.05],
      [-17, -24, -31, -34, -24, -33, 0.96],
      [-21, -15, -36, -21, -29, -22, 0.90],
      [-25, -6, -42, -9, -34, -10, 0.82],
    ],
    // Detached crescent wind-blade specs for impact halo & ring: [baseAngle, radiusMul, len, thick, curl, tier].
    impactBlades: [
      [-1.57, 1.02, 13.5, 3.6, 0.55, 0],
      [-2.18, 0.98, 12.0, 3.3, 0.52, 1],
      [-0.96, 1.00, 12.5, 3.4, 0.54, 1],
      [-2.74, 0.94, 11.2, 3.0, 0.48, 0],
      [-0.40, 0.96, 11.5, 3.1, 0.50, 0],
      [2.85, 0.90, 10.5, 2.8, 0.45, 1],
      [0.28, 0.92, 10.5, 2.9, 0.46, 1],
      [2.20, 0.86, 9.6, 2.6, 0.44, 0],
      [0.92, 0.88, 9.8, 2.6, 0.44, 0],
      [-1.88, 0.72, 9.0, 2.4, 0.50, 1],
      [-1.24, 0.74, 9.2, 2.4, 0.50, 0],
      [-2.50, 0.78, 8.6, 2.2, 0.48, 1],
    ],
    // Casting vortex wisp offsets: [angle, rMul, len, thick].
    castWisps: [
      [-2.35, 1.06, 9.5, 2.5],
      [-1.40, 1.12, 8.2, 2.1],
      [-0.45, 1.02, 7.6, 2.0],
      [2.55, 1.04, 8.0, 2.1],
      [0.75, 0.98, 7.2, 1.9],
    ],
  };

  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const ease = n => { const t = clamp(n); return t * t * (3 - 2 * t); };
  const easeOut = n => { const t = clamp(n); return 1 - (1 - t) * (1 - t); };
  const mix = (a, b, t) => a + (b - a) * t;
  const rnd = (a, b = 0) => {
    const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };

  function poly(g, pts, fill, alpha = 1) {
    if (pts.length < 3 || alpha <= 0.005) return;
    g.save();
    g.globalAlpha *= alpha;
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) g.moveTo(pts[i][0], pts[i][1]);
      else g.lineTo(pts[i][0], pts[i][1]);
    }
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    g.restore();
  }

  function strokePts(g, pts, color, width = 1, alpha = 1, closed = false, join = 'round') {
    if (pts.length < 2 || alpha <= 0.005 || width <= 0.02) return;
    g.save();
    g.globalAlpha *= alpha;
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) g.moveTo(pts[i][0], pts[i][1]);
      else g.lineTo(pts[i][0], pts[i][1]);
    }
    if (closed) g.closePath();
    g.lineJoin = join;
    g.lineCap = 'round';
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
    g.restore();
  }

  function windRibbon(g, fn, widthFn, color, alpha = 1, steps = 24) {
    if (alpha <= 0.005) return;
    const left = [];
    const right = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const [px, py] = fn(t);
      const [nx, ny] = fn(Math.min(1, t + 0.006));
      const dx = nx - px;
      const dy = ny - py;
      const len = Math.hypot(dx, dy);
      let ax = 0;
      let ay = 1;
      if (len > 1e-5) {
        ax = -dy / len;
        ay = dx / len;
      }
      const w = Math.max(0.05, widthFn(t));
      left.push([px + ax * w, py + ay * w]);
      right.push([px - ax * w, py - ay * w]);
    }
    poly(g, left.concat(right.reverse()), color, alpha);
  }

  function drawStar(g, x, y, rx, ry, color, alpha = 1) {
    if (rx < 0.2 || ry < 0.2 || alpha <= 0.01) return;
    const cx = Math.min(rx, ry) * 0.24;
    poly(g, [
      [x - rx, y], [x - cx, y - cx],
      [x, y - ry], [x + cx, y - cx],
      [x + rx, y], [x + cx, y + cx],
      [x, y + ry], [x - cx, y + cx],
    ], color, alpha);
  }

  // Crisp 16-bit curling wind-blade crescent with dark forest-teal outer rim and white-mint inner edge.
  function drawCrescentBlade(g, x, y, len, thick, angle, curl, c, ink = 1, alpha = 1, bright = false) {
    if (len < 1.2 || thick < 0.3 || alpha <= 0.01) return;
    const steps = 10;
    const outer = [];
    const inner = [];
    const mid = [];
    const hl = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const s = t - 0.5;
      const px = s * len;
      const arch = (0.25 - s * s) * len * curl;
      const taper = Math.sin(Math.PI * t);
      const w = thick * (0.12 + 0.88 * taper);
      outer.push([px, -arch - w * 0.55]);
      inner.push([px, -arch + w * 0.45]);
      mid.push([px, -arch + w * 0.10]);
      hl.push([px, -arch + w * 0.30]);
    }

    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    g.rotate(angle);

    const fullPts = outer.concat(inner.slice().reverse());
    if (ink > 0) {
      strokePts(g, fullPts, c.ink, Math.max(0.65, ink * 1.1), 0.92, true);
    }
    poly(g, fullPts, bright ? c.mint : c.jade, 0.96);

    const innerBand = mid.concat(inner.slice().reverse());
    poly(g, innerBand, bright ? c.pale : c.aqua, 0.92);
    strokePts(g, hl.slice(1, -1), c.white, Math.max(0.45, thick * 0.24), 0.92);

    g.restore();
  }

  // Purple Ward deflection barrier matching engine ward style.
  function drawWardRing(g, x, y, u, scale, c, alpha = 1) {
    if (u < 0 || u >= 1 || alpha <= 0.01) return;
    const WC = c.wardColors;
    const fade = 1 - ease(u);
    const r = (6 + 19 * easeOut(u)) * scale;
    g.save();
    g.globalAlpha *= alpha * fade;
    g.translate(x, y);

    // Outer violet halo
    g.save();
    g.globalAlpha *= 0.26;
    g.fillStyle = WC[1];
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.2, r * 0.46), Math.max(0.2, r * 1.05), 0, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // Crisp ward ellipse rings
    g.strokeStyle = WC[2];
    g.lineWidth = Math.max(0.8, 1.5 * scale);
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.2, r * 0.42), Math.max(0.2, r), 0, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = WC[3];
    g.lineWidth = Math.max(0.5, 0.9 * scale);
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.2, r * 0.34), Math.max(0.2, r * 0.82), 0, 0, Math.PI * 2);
    g.stroke();

    // Vertical deflection seam & rune glints
    strokePts(g, [[0, -r * 0.95], [0, r * 0.95]], WC[4], Math.max(0.8, 1.4 * scale), 0.85);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12 + u * 2.5;
      const sx = Math.cos(a) * r * 0.42;
      const sy = Math.sin(a) * r;
      drawStar(g, sx, sy, 1.6 * scale, 1.6 * scale, i % 2 === 0 ? WC[4] : WC[3], 0.9);
    }
    g.restore();
  }

  // Per-target gale slash erupting as the wave sweeps across each unwarded enemy.
  function drawTargetSlash(g, x, groundY, enemyY, u, scale, c, ink, alpha = 1) {
    if (u < 0 || u >= 1 || alpha <= 0.01) return;
    const grow = easeOut(clamp(u / 0.28));
    const fade = 1 - ease((u - 0.35) / 0.65);
    const cy = mix(groundY - 12 * scale, enemyY, 0.45);
    g.save();
    g.globalAlpha *= alpha * fade;
    g.translate(x, cy);
    g.scale(scale, scale);

    // Sweeping crescent wind-slash arc across the target
    const r = 13 + 12 * grow;
    const fn = t => {
      const a = mix(-2.25, 0.85, t);
      return [Math.cos(a) * r * 0.82, Math.sin(a) * r * 1.18];
    };
    const wFn = t => Math.max(0.2, 3.8 * Math.sin(Math.PI * t) * (1 - 0.3 * u));
    if (ink > 0) windRibbon(g, fn, t => wFn(t) * 1.28, c.ink, 0.55, 16);
    windRibbon(g, fn, wFn, c.aqua, 0.78, 16);
    windRibbon(g, fn, t => wFn(t) * 0.42, c.white, 0.95, 16);

    // Secondary cross wind-blade & ground puff
    drawCrescentBlade(g, -6 * grow, -14 * grow, 13 * grow, 2.8, -0.55 - u * 0.8, 0.48, c, ink, 0.9, true);
    drawCrescentBlade(g, 8 * grow, 10 * grow, 10 * grow, 2.2, 0.65 - u * 0.8, 0.42, c, ink, 0.85, false);
    drawStar(g, 2, -2, 7 * (1 - u * 0.6), 9 * (1 - u * 0.6), c.core, 0.88);
    g.restore();
  }

  // Reference frames 1-3: swirling emerald-mint gale vortex orb.
  function drawGaleVortexOrb(g, cx, cy, R, u, c, ink, settings, shape) {
    const appear = ease(clamp(u * 4.2));
    const spin = -u * 8.2;
    const widthMul = settings.width ?? 1;
    const trailMul = settings.trail ?? 1;
    const seed = settings.seed ?? 42;
    const partCount = Math.max(2, Math.round((settings.particles ?? 18) * 0.28 * trailMul));

    g.save();
    g.translate(cx, cy);
    g.scale(widthMul, 1);

    // 1. Soft emerald-mint vortex aura
    g.save();
    g.globalAlpha *= 0.28 * appear;
    g.fillStyle = c.jade;
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.2, R * 1.06), Math.max(0.2, R * 1.04), 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha /= 0.28;
    g.globalAlpha *= 0.45 * appear;
    g.fillStyle = c.mint;
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.2, R * 0.72), Math.max(0.2, R * 0.70), 0, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // 2. Layered spiral gale arms curling out from the white-mint core (4 primary + 4 inner)
    const armCount = 4;
    for (let i = 0; i < armCount; i++) {
      const baseA = (i * Math.PI * 2) / armCount + spin;
      const reach = R * (0.94 + 0.08 * (i % 2));
      const fn = t => {
        const a = baseA + t * 2.25;
        const r = reach * (0.14 + 0.86 * easeOut(t));
        return [Math.cos(a) * r, Math.sin(a) * r];
      };
      const wFn = t => Math.max(0.25, R * 0.26 * Math.sin(Math.PI * (0.12 + 0.84 * t)) * (1 - 0.35 * t));

      if (ink > 0) windRibbon(g, fn, t => wFn(t) * 1.24, c.ink, 0.86 * appear, 18);
      windRibbon(g, fn, t => wFn(t) * 1.08, c.teal, 0.90 * appear, 18);
      windRibbon(g, fn, wFn, i % 2 === 0 ? c.jade : c.mint, 0.94 * appear, 18);
      windRibbon(g, fn, t => wFn(t) * 0.62, c.aqua, 0.92 * appear, 18);
      windRibbon(g, fn, t => wFn(t) * 0.28, c.white, 0.95 * appear, 18);
    }

    // 3. Outer curling crescent blades hugging the vortex perimeter
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI * 0.5) + spin * 1.15 + 0.4;
      const rr = R * 0.84;
      drawCrescentBlade(
        g,
        Math.cos(a) * rr,
        Math.sin(a) * rr,
        R * 0.62,
        R * 0.16,
        a + Math.PI * 0.52,
        0.55,
        c,
        ink,
        0.92 * appear,
        i % 2 === 0
      );
    }

    // 4. Bright white-mint core & radial swirl glints
    g.save();
    g.globalAlpha *= 0.82 * appear;
    g.fillStyle = c.pale;
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.2, R * 0.36), Math.max(0.2, R * 0.36), 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha /= 0.82;
    g.fillStyle = c.core;
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.2, R * 0.21), Math.max(0.2, R * 0.21), 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    drawStar(g, 0, 0, R * 0.44, R * 0.44, c.core, 0.96 * appear);

    // 5. Detached curling wind-blade wisps peeling off the vortex orb (matching frames 1-3)
    const wispTotal = Math.min(shape.castWisps.length, partCount);
    for (let i = 0; i < wispTotal; i++) {
      const [wa, rMul, len, thick] = shape.castWisps[i];
      const ang = wa + spin * 0.65 + (rnd(i, seed + 3) - 0.5) * 0.35;
      const dist = R * (rMul + 0.16 * u);
      const scaleW = (0.58 + 0.45 * ease(u)) * (R / 18);
      drawCrescentBlade(
        g,
        Math.cos(ang) * dist,
        Math.sin(ang) * dist,
        len * scaleW,
        thick * scaleW,
        ang + Math.PI * 0.58,
        0.52,
        c,
        ink,
        0.88 * appear,
        i % 2 === 0
      );
    }

    g.restore();
  }

  // Build smooth sweeping cresting gale-wave polygon in local space (ground at y = 0).
  function buildWaveSilhouette(wScale, hScale, flutter) {
    const P = (x, y) => [x * wScale, y * hScale];
    const pts = [];
    // Helper to sample quadratic Bezier segment into pts
    const q = (x0, y0, cx, cy, x1, y1, n = 6) => {
      for (let i = 1; i <= n; i++) {
        const t = i / n;
        const mt = 1 - t;
        pts.push(P(
          mt * mt * x0 + 2 * mt * t * cx + t * t * x1,
          mt * mt * y0 + 2 * mt * t * cy + t * t * y1
        ));
      }
    };

    // Start at rear ground tip, sweep flat along ground baseline y = 0
    pts.push(P(-40, 0));
    pts.push(P(-10, 0));
    pts.push(P(20, 0));

    // Inner concave hook pocket under the forward crest
    q(20, 0, 9, -6, 12, -16, 6);
    q(12, -16, 15, -27, 25, -26, 6);
    q(25, -26, 30, -25, 31, -18, 4);

    // Outer crest hook tip curving up and over to the summit
    q(31, -18, 35, -31, 24, -42, 6);
    q(24, -42, 13, -49, -2, -47 + flutter * 0.8, 6);

    // Plume 1 (top-most swept-back crest wing)
    q(-2, -47 + flutter * 0.8, -14, -46 + flutter, -21, -43 + flutter * 1.1, 5);
    q(-21, -43 + flutter * 1.1, -14, -39, -9, -35, 4);

    // Plume 2 (upper-mid swept-back wing)
    q(-9, -35, -22, -37 + flutter * 0.7, -30, -32 + flutter, 5);
    q(-30, -32 + flutter, -21, -27, -15, -24, 4);

    // Plume 3 (lower-mid swept-back wing)
    q(-15, -24, -27, -25 - flutter * 0.5, -35, -19 - flutter * 0.6, 5);
    q(-35, -19 - flutter * 0.6, -24, -15, -18, -13, 4);

    // Plume 4 (trailing ground-skimming wind feather)
    q(-18, -13, -30, -12, -40, -6, 5);
    q(-40, -6, -32, -2, -40, 0, 4);

    return pts;
  }

  // Reference frames 4-8: sweeping cresting Wind/Gale Wave racing along ground y = 146.
  function drawCrestingWave(g, wx, groundY, u, scale, c, shape, settings) {
    // Frame 4 emerges low & fast, Frames 5-8 reach towering scythe-wave crest
    const rise = easeOut(clamp(u / 0.36));
    const surge = 0.82 + 0.24 * ease(clamp((u - 0.15) / 0.55));
    const widthMul = settings.width ?? 1;
    const trailMul = settings.trail ?? 1;
    const ink = settings.ink ?? 1;
    const seed = settings.seed ?? 42;

    const wScale = (0.64 + 0.42 * rise) * surge * widthMul;
    const hScale = (0.48 + 0.58 * rise) * (0.94 + 0.08 * Math.sin(u * 10));
    const flutter = Math.sin(u * 16) * 1.4;

    g.save();
    g.translate(wx, groundY);
    g.scale(scale, scale);

    const sil = buildWaveSilhouette(wScale, hScale, flutter);

    // 1. Crisp dark forest-teal ink outline along ground base, crest & plumes
    if (ink > 0) {
      strokePts(g, sil, c.ink, Math.max(1.0, ink * 1.9), 0.96, true, 'round');
    }

    // 2. Deep teal/jade outer silhouette fill
    poly(g, sil, c.deep, 0.98);

    // 3. Clip internal layered wind ribbons & core streaks cleanly inside the wave silhouette
    g.save();
    g.beginPath();
    for (let i = 0; i < sil.length; i++) {
      if (i === 0) g.moveTo(sil[i][0], sil[i][1]);
      else g.lineTo(sil[i][0], sil[i][1]);
    }
    g.closePath();
    g.clip();

    // Rich teal -> jade gradient body fill
    const bodyGrad = g.createLinearGradient(-36 * wScale, 0, 26 * wScale, -46 * hScale);
    bodyGrad.addColorStop(0, c.teal);
    bodyGrad.addColorStop(0.45, c.jade);
    bodyGrad.addColorStop(0.85, c.mint);
    bodyGrad.addColorStop(1, c.aqua);
    g.fillStyle = bodyGrad;
    g.fillRect(-46 * wScale, -54 * hScale, 86 * wScale, 56 * hScale);

    // Dark shadow under the overhanging hook pocket
    poly(g, [
      [10 * wScale, -2 * hScale],
      [8 * wScale, -18 * hScale],
      [18 * wScale, -30 * hScale],
      [33 * wScale, -26 * hScale],
      [32 * wScale, -16 * hScale],
      [20 * wScale, -24 * hScale],
      [14 * wScale, -14 * hScale],
      [21 * wScale, 0],
    ], c.deep, 0.72);

    // Sweeping jade/mint/aqua curved wind ribbons surging from base into crest & plumes
    const crestSpine = t => {
      const mt = 1 - t;
      const x = mt * mt * (-18) + 2 * mt * t * 4 + t * t * 29;
      const y = mt * mt * (-3) + 2 * mt * t * (-36) + t * t * (-28);
      return [x * wScale, y * hScale];
    };
    const crestW = t => Math.max(0.4, (4.5 + 4.8 * Math.sin(Math.PI * t)) * (0.7 + 0.3 * wScale));

    windRibbon(g, crestSpine, t => crestW(t) * 1.45, c.mint, 0.72, 22);
    windRibbon(g, crestSpine, crestW, c.aqua, 0.85, 22);
    windRibbon(g, crestSpine, t => crestW(t) * 0.54, c.pale, 0.94, 22);
    windRibbon(g, crestSpine, t => crestW(t) * 0.24, c.white, 0.96, 22);

    // Secondary cresting arch into the forward hooking scythe tip
    const hookArc = t => {
      const mt = 1 - t;
      const x = mt * mt * 6 + 2 * mt * t * 26 + t * t * 31;
      const y = mt * mt * (-35) + 2 * mt * t * (-41) + t * t * (-19);
      return [x * wScale, y * hScale];
    };
    windRibbon(g, hookArc, t => 3.2 * (1 - 0.55 * t) * wScale, c.aqua, 0.85, 14);
    windRibbon(g, hookArc, t => 1.5 * (1 - 0.65 * t) * wScale, c.white, 0.94, 14);

    // Swept-back wind-plume veins branching left into each feather
    for (let i = 0; i < shape.plumes.length; i++) {
      const [bx, by, tx, ty, cx, cy, pm] = shape.plumes[i];
      const pFn = t => {
        const mt = 1 - t;
        const fl = (i % 2 === 0 ? 1 : -1) * flutter * 0.6 * t;
        return [
          (mt * mt * bx + 2 * mt * t * cx + t * t * tx) * wScale,
          (mt * mt * by + 2 * mt * t * cy + t * t * ty + fl) * hScale,
        ];
      };
      const pw = t => Math.max(0.25, 3.0 * pm * (1 - t * 0.82) * wScale);
      windRibbon(g, pFn, pw, c.mint, 0.72, 12);
      windRibbon(g, pFn, t => pw(t) * 0.52, c.pale, 0.88, 12);
      windRibbon(g, pFn, t => pw(t) * 0.22, c.white, 0.92, 12);
    }

    // Luminous white-mint ground surge core hugging the floor y = 0
    poly(g, [
      [-34 * wScale, -1 * hScale],
      [-16 * wScale, -5.5 * hScale],
      [6 * wScale, -6.5 * hScale],
      [18 * wScale, -2.5 * hScale],
      [16 * wScale, -0.5 * hScale],
      [-20 * wScale, -0.5 * hScale],
    ], c.pale, 0.92);
    poly(g, [
      [-26 * wScale, -1.2 * hScale],
      [-8 * wScale, -3.6 * hScale],
      [9 * wScale, -4.0 * hScale],
      [15 * wScale, -1.6 * hScale],
      [-12 * wScale, -1.0 * hScale],
    ], c.core, 0.96);

    // Crisp rim highlight along upper wave crest
    strokePts(g, [
      [-16 * wScale, -43 * hScale],
      [0, -45 * hScale],
      [15 * wScale, -43 * hScale],
      [27 * wScale, -35 * hScale],
    ], c.pale, Math.max(0.6, 1.0 * wScale), 0.78);

    g.restore(); // end clip

    // 4. Reinforce crisp dark forest-teal ink accent along ground edge & inner curl pocket
    if (ink > 0) {
      strokePts(g, [[-39 * wScale, 0], [20 * wScale, 0]], c.ink, Math.max(1.0, ink * 1.5), 0.96);
      strokePts(g, [
        [19 * wScale, -1 * hScale],
        [11 * wScale, -11 * hScale],
        [15 * wScale, -23 * hScale],
        [27 * wScale, -24 * hScale],
      ], c.ink, Math.max(0.85, ink * 1.25), 0.92);
    }

    // 5. Detached wind blades peeling off the crest & back plumes (frames 6-8)
    const bladeCount = Math.max(1, Math.round(Math.min(5, (settings.particles ?? 18) * 0.22 * trailMul)));
    if (u > 0.14) {
      const bVis = ease(clamp((u - 0.14) / 0.28));
      for (let i = 0; i < bladeCount; i++) {
        const phase = (rnd(i, seed + 17) + u * 1.65) % 1;
        const bx = (-12 - phase * 36) * wScale;
        const by = (-44 + i * 7.5 - phase * 6) * hScale;
        const bLen = (6.5 + 4.5 * rnd(i, seed + 21)) * Math.sin(Math.PI * phase) * (0.6 + 0.4 * rise);
        if (bLen > 1.2) {
          drawCrescentBlade(g, bx, by, bLen, bLen * 0.25, -0.35 - phase * 0.5, 0.45, c, ink, 0.88 * bVis, i % 2 === 0);
        }
      }
    }

    // 6. Ground-skimming wind slipstream streaks trailing behind the wave foot
    const streakCount = Math.max(2, Math.round(4 * trailMul));
    for (let i = 0; i < streakCount; i++) {
      const sf = (rnd(i, seed + 29) + u * 2.4) % 1;
      const sx0 = (-22 - sf * 32) * wScale;
      const sy0 = (-2 - (i % 3) * 4.5) * hScale;
      const sLen = (8 + 10 * rnd(i, seed + 33)) * wScale;
      strokePts(g, [[sx0, sy0], [sx0 - sLen, sy0]], i % 2 === 0 ? c.pale : c.aqua, Math.max(0.5, 0.85), 0.72 * (1 - sf * 0.7));
    }

    g.restore();
  }

  // Reference frames 9-13: swirling radial wind cyclone burst on ground y = 146.
  function drawImpactCyclone(g, tx, groundY, t, impSize, slotSeed, c, shape, settings) {
    if (t < 0 || t >= 1) return;
    const grow = easeOut(clamp(t / 0.20));
    const hollow = ease(clamp((t - 0.42) / 0.34));
    const fade = 1 - ease(clamp((t - 0.70) / 0.30));
    const ink = settings.ink ?? 1;
    const seed = (settings.seed ?? 42) + slotSeed * 19;
    const widthMul = settings.width ?? 1;
    const partCount = Math.min(
      shape.impactBlades.length,
      Math.max(5, Math.round((settings.particles ?? 18) * 0.65))
    );

    const vCy = -22 - 2 * easeOut(t);
    const vR = (17 + 7 * Math.sin(Math.PI * clamp(t * 1.25))) * grow;
    const baseW = (22 + 13 * easeOut(t)) * grow;
    const spin = -t * 7.8 + (slotSeed % 3) * 0.45;

    g.save();
    g.translate(tx, groundY);
    g.scale(impSize * widthMul, impSize);
    g.globalAlpha *= fade;

    // 1. Ground shadow rim & low curled floor wind tongues (frames 9-11)
    if (t < 0.84) {
      const baseFade = 1 - ease(clamp((t - 0.52) / 0.32));
      if (ink > 0) {
        strokePts(g, [[-baseW, 0], [baseW, 0]], c.ink, Math.max(1.0, ink * 1.5), 0.88 * baseFade);
      }

      // Low curled crescent wind tongues sweeping outward & hooking up along the floor
      for (const dir of [-1, 1]) {
        const tongueFn = f => [
          dir * (3 + f * baseW * 1.05),
          -Math.pow(f, 1.85) * (8 + 5 * (1 - hollow * 0.4)),
        ];
        const tw = f => Math.max(0.25, 3.2 * Math.sin(Math.PI * (0.1 + 0.85 * f)) * (1 - 0.35 * f));
        if (ink > 0) windRibbon(g, tongueFn, f => tw(f) * 1.24, c.ink, 0.75 * baseFade, 14);
        windRibbon(g, tongueFn, tw, c.jade, 0.92 * baseFade, 14);
        windRibbon(g, tongueFn, f => tw(f) * 0.56, c.aqua, 0.92 * baseFade, 14);
        windRibbon(g, tongueFn, f => tw(f) * 0.25, c.white, 0.96 * baseFade, 14);

        // Inner low floor swirl wisp hugging ground
        const lowFn = f => [
          dir * (5 + f * baseW * 0.65),
          -Math.sin(f * Math.PI * 0.65) * 5.5,
        ];
        windRibbon(g, lowFn, f => 1.8 * Math.sin(Math.PI * f), c.pale, 0.85 * baseFade, 10);
      }
    }

    // 2. Circular swirling cyclone vortex above the ground flash (frames 9-10, hollowing at 11+)
    const coreVis = 1 - hollow;
    if (coreVis > 0.03) {
      // Soft emerald-mint vortex body behind spiral arms
      g.save();
      g.globalAlpha *= 0.34 * coreVis;
      g.fillStyle = c.jade;
      g.beginPath();
      g.ellipse(0, vCy, Math.max(0.2, vR * 0.98), Math.max(0.2, vR * 0.92), 0, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha /= 0.34;
      g.globalAlpha *= 0.42 * coreVis;
      g.fillStyle = c.mint;
      g.beginPath();
      g.ellipse(0, vCy, Math.max(0.2, vR * 0.66), Math.max(0.2, vR * 0.62), 0, 0, Math.PI * 2);
      g.fill();
      g.restore();

      // Spiraling green-white wind ribbons curling inward & around the circular vortex
      const armCount = 5;
      for (let i = 0; i < armCount; i++) {
        const baseA = (i * Math.PI * 2) / armCount + spin;
        const reach = vR * (0.94 + 0.14 * rnd(i, seed + 5));
        const fn = f => {
          // Spiral around the cyclone center: starts near bottom/outer arc and curls inward over top
          const a = baseA + f * 2.55;
          const r = reach * (0.18 + 0.84 * (1 - f * 0.72));
          return [Math.cos(a) * r, vCy + Math.sin(a) * r * 0.92];
        };
        const wFn = f => Math.max(0.25, 3.8 * Math.sin(Math.PI * (0.08 + 0.88 * f)) * (1 - 0.35 * f) * coreVis);
        if (ink > 0) windRibbon(g, fn, f => wFn(f) * 1.24, c.ink, 0.82 * coreVis, 18);
        windRibbon(g, fn, wFn, i % 2 === 0 ? c.jade : c.mint, 0.94 * coreVis, 18);
        windRibbon(g, fn, f => wFn(f) * 0.56, c.aqua, 0.94 * coreVis, 18);
        windRibbon(g, fn, f => wFn(f) * 0.26, c.white, 0.96 * coreVis, 18);
      }

      // Sweeping ground-to-dome curved vortex feeder ribbons hooking around the cyclone perimeter
      for (const dir of [-1, 1]) {
        const feedFn = f => {
          const a = dir === -1 ? mix(Math.PI * 0.62, -Math.PI * 0.35, f) : mix(Math.PI * 0.38, -Math.PI * 0.65, f);
          const rr = vR * (0.85 + 0.25 * (1 - f));
          return [Math.cos(a) * rr, vCy + Math.sin(a) * rr * 0.94];
        };
        const fw = f => Math.max(0.2, 3.1 * Math.sin(Math.PI * f) * coreVis);
        if (ink > 0) windRibbon(g, feedFn, f => fw(f) * 1.24, c.ink, 0.72 * coreVis, 14);
        windRibbon(g, feedFn, fw, c.mint, 0.88 * coreVis, 14);
        windRibbon(g, feedFn, f => fw(f) * 0.45, c.white, 0.94 * coreVis, 14);
      }

      // Luminous white-mint vortex center swirl
      g.save();
      g.globalAlpha *= 0.75 * coreVis;
      g.fillStyle = c.pale;
      g.beginPath();
      g.ellipse(0, vCy, Math.max(0.2, vR * 0.32), Math.max(0.2, vR * 0.30), 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
      drawStar(g, 0, vCy, vR * 0.38, vR * 0.38, c.core, 0.86 * coreVis);
    }

    // 3. Bright radial ground flash at bottom-center (frames 9-11)
    const flashVis = (1 - ease(clamp((t - 0.44) / 0.36))) * grow;
    if (flashVis > 0.02) {
      const fR = (12 + 8 * Math.sin(Math.PI * clamp(t * 2.2))) * flashVis;
      g.save();
      g.globalAlpha *= 0.65 * flashVis;
      g.fillStyle = c.aqua;
      g.beginPath();
      g.ellipse(0, -2.5, Math.max(0.2, fR * 1.35), Math.max(0.2, fR * 0.65), 0, Math.PI, Math.PI * 2);
      g.fill();
      g.globalAlpha /= 0.65;
      g.fillStyle = c.core;
      g.beginPath();
      g.ellipse(0, -1.2, Math.max(0.2, fR * 0.80), Math.max(0.2, fR * 0.42), 0, Math.PI, Math.PI * 2);
      g.fill();
      g.restore();

      // Compact radial flash rays from ground impact point
      for (let i = 0; i < 7; i++) {
        const sa = mix(-2.72, -0.42, i / 6);
        const sLen = fR * (1.05 + 0.35 * (i % 2));
        const sx = Math.cos(sa) * sLen;
        const sy = Math.sin(sa) * sLen * 0.75 - 1.5;
        poly(g, [[-1.4, -1], [sx, sy], [1.4, -1]], i % 2 === 0 ? c.core : c.pale, 0.9 * flashVis);
      }
    }

    // 4. Expanding dome -> dissipating hollow ring of curling gale blades (frames 9-12)
    const ringR = (16 + 13 * easeOut(t)) * (1 - 0.16 * ease(clamp((t - 0.74) / 0.26)));
    const ringVis = ease(clamp(t / 0.14)) * fade;
    if (ringVis > 0.02) {
      for (let i = 0; i < partCount; i++) {
        const [baseA, rMul, len, thick, curl, tier] = shape.impactBlades[i];
        // Late stage (frames 12-13): keep the outer 6 primary blades forming the clean dissipating ring
        if (t > 0.70 && i >= 6) continue;
        const a = baseA + spin * (tier === 0 ? 0.62 : 0.78) + (rnd(i, seed + 11) - 0.5) * 0.20;
        const rr = ringR * rMul * (tier === 1 && hollow > 0.2 ? 0.92 + 0.12 * hollow : 1);
        const bx = Math.cos(a) * rr;
        const by = vCy + Math.sin(a) * rr * 0.86;
        if (by > -1.5) continue;
        const bladeScale = (0.78 + 0.34 * Math.sin(Math.PI * clamp(t * 1.1))) * (1 - 0.34 * ease(clamp((t - 0.72) / 0.28)));
        drawCrescentBlade(
          g,
          bx,
          by,
          len * bladeScale,
          thick * bladeScale,
          a + Math.PI * 0.52,
          curl,
          c,
          ink,
          0.95 * ringVis,
          tier === 0
        );
      }
    }

    g.restore();
  }

  function casting(g, { x, y, u, scale, settings, geometry: shape, material: c, start }) {
    if (u <= 0) return;
    const sx = start?.x ?? x ?? 76;
    const groundY = 146;
    const R = (10 + 11 * easeOut(u)) * scale;
    const cy = mix(134, groundY - Math.min(18, R * 0.68), ease(u));

    g.save();
    g.globalAlpha *= settings.alpha ?? 1;
    drawGaleVortexOrb(g, sx, cy, R, u, c, settings.ink ?? 1, settings, shape);
    g.restore();
  }

  function projectile(g, { x, u, scale, settings, geometry: shape, material: c, scene, start, targets }) {
    const sx = start?.x ?? 76;
    const groundY = 146;
    const list = targets && targets.length ? targets : [{ slot: 2, x: x || 240, y: 120, ward: false, width: 26 }];
    const far = Math.max(...list.map(t => t.x)) + 14;
    const span = Math.max(1, far - sx);
    const wx = mix(sx, far, clamp(u));
    const ink = settings.ink ?? 1;
    const alpha = settings.alpha ?? 1;

    g.save();
    g.globalAlpha *= alpha;

    // 1. Per-target wind slash or purple ward ring as the gale wave passes each target
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      const contactX = scene?.contact ? scene.contact(a) : (a.x - (a.ward ? (a.width ?? 26) / 2 - 3 : 0));
      const at = clamp((contactX - sx) / span);
      if (u < at) continue;
      const localU = clamp((u - at) / Math.max(0.20, 1 - at));
      if (a.ward) {
        drawWardRing(g, contactX, a.y, localU, scale, c, 0.95);
      } else {
        drawTargetSlash(g, a.x, groundY, a.y, localU, scale, c, ink, 0.95);
      }
    }

    // 2. Sweeping cresting Wind/Gale Wave racing along ground y = 146
    drawCrestingWave(g, wx, groundY, u, scale, c, shape, settings);

    g.restore();
  }

  function impact(g, { x, y, u, scale, settings, geometry: shape, material: c, scene, targets }) {
    const t = u / (settings.impactDuration ?? 1);
    if (t < 0 || t >= 1) return;

    const groundY = 146;
    const list = targets && targets.length ? targets : [{ slot: 2, x: x || 240, y: y || 120, ward: false, width: 26 }];
    const impSize = scale * (settings.impact ?? 1);
    const multiScale = list.length > 2 ? 0.88 : 1.0;

    g.save();
    g.globalAlpha *= settings.alpha ?? 1;

    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      const contactX = scene?.contact ? scene.contact(a) : (a.x - (a.ward ? (a.width ?? 26) / 2 - 3 : 0));
      if (a.ward) {
        drawWardRing(g, contactX, a.y, t, impSize, c, 0.95);
      } else {
        drawImpactCyclone(g, a.x, groundY, t, impSize * multiScale, a.slot ?? i, c, shape, settings);
      }
    }

    g.restore();
  }

  registerVfxOverride('wind_wave', { geometry, material, casting, projectile, impact });
})();
