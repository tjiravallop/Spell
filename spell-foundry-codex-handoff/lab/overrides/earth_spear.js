// earth_spear — independent authoring entry. No reference raster access.
// Procedural Canvas 2D implementation authored from lab/references/earth_spear/sheet.png.
(() => {
  const material = {
    ink: '#2e1c14',
    umber: '#4b2e1e',
    dark: '#6b4630',
    earth: '#8b5e3c',
    ochre: '#b47f4d',
    sand: '#cfa06a',
    gold: '#e8bd7a',
    pale: '#f7dc9c',
    white: '#fff7dc',
    dust: '#9e734e',
    dustLight: '#c99f6e',
  };

  const geometry = {
    // Tip at (0, 0), pointing right (+x); collar & barbs at x = -20..-31.
    blade: [
      [0, 0], [-11, -6], [-18, -9], [-21, -6], [-26, -10], [-28, -5], [-31, -4],
      [-28, 0], [-31, 4], [-28, 5], [-26, 10], [-21, 6], [-18, 9], [-11, 6],
    ],
    upper: [[0, 0], [-11, -6], [-18, -9], [-21, -5], [-25, -3], [-19, -1]],
    lower: [[0, 0], [-11, 6], [-18, 9], [-21, 5], [-25, 3], [-19, 1]],
    inset: [[-7, 0], [-16, -4], [-23, -3], [-21, 0], [-23, 3], [-16, 4]],
    core: [[-5, 0], [-13, -2.5], [-19, 0], [-13, 2.5]],
    // Heavy angular rock chunk templates (normalized around 0,0).
    rockShapes: [
      [[-4.5, -1.2], [-2.4, -4.2], [1.6, -4.6], [4.6, -1.4], [3.6, 2.5], [-0.4, 3.8], [-3.8, 2.4]],
      [[-4.0, 0.4], [-3.2, -3.4], [0.8, -4.4], [4.2, -2.2], [4.4, 1.8], [0.6, 3.6], [-2.8, 2.8]],
      [[-3.6, -2.0], [0.2, -4.2], [3.8, -2.6], [4.4, 1.2], [1.4, 3.8], [-3.2, 2.6], [-4.4, -0.2]],
    ],
    // Asymmetric impact crag layout: dominant right-leaning spire + varied flanking shards.
    crags: [
      { x: 5.5, h: 1.00, w: 9.2, angle: 0.16, seed: 11 },
      { x: -7.0, h: 0.66, w: 7.4, angle: -0.27, seed: 23 },
      { x: 15.0, h: 0.54, w: 6.2, angle: 0.42, seed: 37 },
      { x: -16.5, h: 0.40, w: 6.0, angle: -0.50, seed: 41 },
      { x: -1.5, h: 0.46, w: 5.2, angle: -0.07, seed: 53 },
      { x: 22.5, h: 0.30, w: 4.4, angle: 0.64, seed: 67 },
      { x: -23.0, h: 0.24, w: 4.0, angle: -0.72, seed: 79 },
    ],
    // Asymmetric airborne rock debris trajectories [dx, peakY, size, rotSpeed].
    debris: [
      [-26, 26, 0.85, -2.4], [-18, 44, 1.05, -1.8], [-9, 34, 0.72, -3.1],
      [6, 52, 1.15, 2.1], [14, 38, 0.90, 2.8], [24, 46, 0.80, 1.9],
      [31, 24, 0.68, 3.4], [-32, 18, 0.62, -2.9], [19, 20, 0.75, 2.3],
    ],
  };

  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const ease = n => { const t = clamp(n); return t * t * (3 - 2 * t); };
  const rnd = (a, b = 0) => {
    const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };

  function poly(g, pts, fill, alpha = 1) {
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

  function strokePts(g, pts, color, width = 1, alpha = 1, closed = false) {
    g.save();
    g.globalAlpha *= alpha;
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) g.moveTo(pts[i][0], pts[i][1]);
      else g.lineTo(pts[i][0], pts[i][1]);
    }
    if (closed) g.closePath();
    g.lineJoin = 'miter';
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
    g.restore();
  }

  function heavyRock(g, x, y, s, angle, c, shapeList, seed = 0, ink = 1) {
    const pts = shapeList[Math.abs(seed) % shapeList.length];
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(s, s);
    if (ink > 0) strokePts(g, pts, c.ink, Math.max(1, ink * 1.4 / Math.max(0.4, s)), 1, true);
    poly(g, pts, c.earth);
    poly(g, [pts[0], pts[1], pts[2], [0.5, -0.5], [-1.8, 0.4]], c.sand);
    poly(g, [pts[1], pts[2], [0.5, -0.5]], c.gold);
    poly(g, [[0.5, -0.5], pts[3], pts[4], pts[5], [-1.8, 0.4]], c.umber);
    strokePts(g, [pts[1], pts[2], [0.5, -0.5]], c.pale, 0.7);
    strokePts(g, [[-1.6, 0.4], [0.4, 1.3], [2.2, 2.4]], c.ink, 0.65);
    g.restore();
  }

  function drawShaft(g, c, ink = 1) {
    const outer = [[-64, 0], [-61, -2.2], [-28, -2.8], [-25, 0], [-28, 2.8], [-61, 2.2]];
    if (ink > 0) strokePts(g, outer, c.ink, Math.max(1, ink * 1.6), 1, true);
    poly(g, outer, c.dark);
    poly(g, [[-62, 0], [-60, -2.0], [-28, -2.3], [-28, 0]], c.ochre);
    // Sunlit top bevel & shadowed bottom edge.
    g.fillStyle = c.gold;
    g.fillRect(-59, -2, 30, 1);
    g.fillStyle = c.umber;
    g.fillRect(-59, 1, 30, 1);
    // Carved stone ribs along shaft.
    for (const rx of [-57, -51, -45, -39, -33]) {
      poly(g, [[rx - 1, -1.5], [rx, -3.0], [rx + 1.4, 0], [rx, 3.0], [rx - 1, 1.5]], c.earth);
      strokePts(g, [[rx - 1, -1.5], [rx, -3.0], [rx + 1.4, 0]], c.pale, 0.65);
    }
    // Glowing golden inner seam.
    g.fillStyle = c.pale;
    g.fillRect(-58, -0.5, 29, 1);
    poly(g, [[-64, 0], [-61, -2], [-58, 0], [-61, 2]], c.gold);
  }

  function drawHead(g, shape, c, ink = 1) {
    if (ink > 0) strokePts(g, shape.blade, c.ink, Math.max(1.2, ink * 1.9), 1, true);
    poly(g, shape.blade, c.ochre);
    poly(g, shape.lower, c.dark);
    poly(g, shape.upper, c.gold);
    poly(g, shape.inset, c.umber);
    // Bright sunlit top bevel & sharp tip edge.
    poly(g, [[0, 0], [-11, -6], [-17, -7.8], [-10, -3.2]], c.pale);
    strokePts(g, [[-11, -6], [0, 0], [-11, 6]], c.white, 0.8);
    // Collar / barbs shadow & highlight facets.
    poly(g, [[-21, -6], [-26, -10], [-27, -5], [-22, -3]], c.sand);
    poly(g, [[-21, 6], [-26, 10], [-27, 5], [-22, 3]], c.umber);
    strokePts(g, [[-21, -6], [-26, -10], [-28, -5]], c.pale, 0.65);
    // Glowing golden-amber core diamond in spearhead center.
    poly(g, shape.core, c.gold);
    poly(g, [[-7, 0], [-13, -1.6], [-17, 0], [-13, 1.6]], c.white);
  }

  function seal(g, radius, opacity, c) {
    if (radius <= 0.5 || opacity <= 0.01) return;
    g.save();
    g.globalAlpha *= opacity;
    g.fillStyle = c.ochre;
    g.globalAlpha *= 0.22;
    g.beginPath();
    g.ellipse(0, 0, radius, radius * 0.23, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha /= 0.22;
    g.strokeStyle = c.gold;
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(0, 0, radius, radius * 0.23, 0, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = c.pale;
    g.lineWidth = 0.7;
    g.beginPath();
    g.ellipse(0, 0, radius * 0.76, radius * 0.16, 0, 0, Math.PI * 2);
    g.stroke();
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      g.fillStyle = i % 2 === 0 ? c.white : c.gold;
      g.fillRect(Math.round(Math.cos(a) * radius * 0.87), Math.round(Math.sin(a) * radius * 0.19), 2, 1);
    }
    poly(g, [[-6, 0], [0, -2.5], [6, 0], [0, 2.5]], c.white);
    g.restore();
  }

  function energyCoil(g, radius, height, u, c) {
    g.save();
    g.globalAlpha *= ease(u * 3.5);
    for (let i = 0; i < 2; i++) {
      const yBase = -height * (0.14 + i * 0.42);
      const sway = Math.sin(u * 4.5 + i * 2.1) * radius * 0.22;
      g.beginPath();
      g.moveTo(-radius * 0.72 + sway, yBase + height * 0.09);
      g.bezierCurveTo(
        -radius * 1.28, yBase - height * 0.18,
        radius * 1.38, yBase + height * 0.06,
        radius * 0.68 - sway, yBase - height * 0.38
      );
      g.bezierCurveTo(
        radius * 0.96, yBase + height * 0.02,
        -radius * 0.90, yBase - height * 0.12,
        -radius * 0.72 + sway, yBase + height * 0.09
      );
      g.closePath();
      g.fillStyle = i === 0 ? c.gold : c.ochre;
      g.globalAlpha *= (i === 0 ? 0.85 : 0.55);
      g.fill();
      g.globalAlpha /= (i === 0 ? 0.85 : 0.55);
    }
    g.restore();
  }

  function dustCloud(g, cx, cy, rx, ry, c, alpha) {
    if (alpha <= 0.01 || rx <= 0.5) return;
    g.save();
    g.globalAlpha *= alpha;
    const grad = g.createRadialGradient(cx - rx * 0.2, cy - ry * 0.2, 0.5, cx, cy, Math.max(rx, ry));
    grad.addColorStop(0, c.dustLight + 'cc');
    grad.addColorStop(0.55, c.dust + '88');
    grad.addColorStop(1, c.umber + '00');
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  function cragPillar(g, x, y, h, w, angle, c, seed, ink = 1) {
    if (h < 1 || w < 0.8) return;
    const j = i => rnd(i, seed);
    const pts = [
      [-w * 0.70, 0],
      [-w * (0.85 + 0.12 * j(1)), -h * 0.24],
      [-w * 0.68, -h * 0.52],
      [-w * 0.90, -h * 0.58],
      [-w * 0.34, -h * 0.82],
      [w * 0.18, -h],
      [w * 0.50, -h * 0.84],
      [w * 0.62, -h * 0.56],
      [w * 0.92, -h * 0.38],
      [w * 0.64, -h * 0.16],
      [w * 0.44, 0],
    ];
    const spine = [w * 0.05, -h * 0.44];
    const hi = [w * 0.08, -h * 0.76];
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    if (ink > 0) strokePts(g, pts, c.ink, Math.max(1, ink * 1.4), 1, true);
    poly(g, pts, c.earth);
    poly(g, [pts[0], pts[1], pts[2], spine], c.ochre);
    poly(g, [pts[2], pts[3], pts[4], hi, spine], c.sand);
    poly(g, [pts[4], pts[5], hi], c.gold);
    poly(g, [pts[5], pts[6], pts[7], spine, hi], c.dark);
    poly(g, [pts[7], pts[8], pts[9], pts[10], spine], c.umber);
    strokePts(g, [pts[3], pts[4], pts[5], pts[6]], c.pale, 0.75, 0.9);
    strokePts(g, [pts[5], hi, spine], c.gold, 0.65, 0.75);
    // Glowing base fissure crack climbing the crag.
    strokePts(g, [[0, 0], [-w * 0.12, -h * 0.14], [w * 0.10, -h * 0.24], [-w * 0.04, -h * 0.36]], c.pale, 0.85, 0.85);
    g.restore();
  }

  function casting(g, { x, y, u, scale, settings, geometry: shape, material: c }) {
    if (u <= 0) return;
    const sigil = ease(u * 4);
    const rise = ease((u - 0.28) / 0.64);
    const length = settings.length ?? 1;
    const width = settings.width ?? 1;
    const ink = settings.ink ?? 1;

    g.translate(x, y);
    g.scale(scale, scale);

    // 1. Ground seal + soft rising dust around the base.
    seal(g, Math.max(1, 23 * sigil), sigil, c);
    for (let i = 0; i < 5; i++) {
      const dx = (i - 2) * 8 * sigil;
      const dy = -4 - (i % 2) * 5 * sigil;
      dustCloud(g, dx, dy, 8 * sigil, 5 * sigil, c, 0.28 * sigil);
    }

    // 2. Coiling golden energy ribbon.
    energyCoil(g, 14 + 10 * rise, 16 + 48 * ease(u), u, c);

    // 3. Rising Earth Spear (vertical, tip pointing up).
    if (rise > 0.01) {
      g.save();
      g.translate(0, -62 * length * rise);
      g.rotate(-Math.PI / 2);
      g.scale(length * rise, width);
      drawShaft(g, c, ink);
      drawHead(g, shape, c, ink);
      g.restore();
    }

    // 4. Heavy outlined rock chunks orbiting the rising spear.
    for (let i = 0; i < 8; i++) {
      const ang = i * 2.1 + u * 4.2;
      const rx = Math.cos(ang) * (10 + 14 * rnd(i, 3)) * sigil;
      const ry = -6 - rnd(i, 5) * 54 * ease(u);
      const rs = (0.36 + 0.34 * rnd(i, 7)) * sigil;
      heavyRock(g, rx, ry, rs, ang, c, shape.rockShapes, i, ink);
    }
  }

  function projectile(g, { x, y, u, scale, settings, angle, geometry: shape, material: c }) {
    const travel = ease(u);
    const length = settings.length ?? 1;
    const width = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const tail = 68 + travel * 24;

    g.translate(x, y);
    g.rotate(angle);
    g.scale(scale * length, scale * width);

    // 1. Soft translucent dust wake (clearly behind spear & heavy rocks, no dark outline).
    for (let i = 0; i < 8; i++) {
      const f = i / 7;
      const dx = -28 - f * (tail - 24);
      const dy = Math.sin(i * 1.9 + u * 8) * (2.5 + f * 4.5);
      const rx = 10 + f * 9;
      const ry = (5.5 - f * 2.2) * (0.9 + 0.2 * Math.sin(u * 10 + i));
      dustCloud(g, dx, dy, rx, ry, c, 0.36 * (1 - f * 0.55));
    }

    // 2. Golden kinetic energy streaks hugging the shaft (behind crisp shaft/head).
    for (const side of [-1, 1]) {
      poly(g, [
        [-22, side * 1.5],
        [-tail * 0.42, side * 7.5],
        [-tail * 0.78, side * 4.0],
        [-tail * 0.52, side * 2.5],
        [-24, side * 0.5],
      ], c.gold, 0.72);
      poly(g, [
        [-20, 0],
        [-tail * 0.48, side * 3.8],
        [-tail * 0.66, side * 1.2],
      ], c.pale, 0.85);
    }

    // 3. Heavy faceted rock chunks separated above & below the dust wake.
    const rockCount = Math.max(2, Math.round(6 * (settings.trail ?? 1)));
    const seed = settings.seed ?? 42;
    for (let i = 0; i < rockCount; i++) {
      const f = (rnd(i, seed + 3) + u * 0.85) % 1;
      const rx = -30 - f * (tail * 0.78);
      const side = i % 2 === 0 ? -1 : 1;
      const ry = side * (9.5 + 8.5 * rnd(i, seed + 9)) * (0.55 + 0.45 * f);
      const rs = 0.42 + 0.36 * rnd(i, seed + 12);
      heavyRock(g, rx, ry, rs, i * 1.3 + u * 3.5, c, shape.rockShapes, i, ink);
    }

    // 4. Crisp outlined shaft & spearhead drawn last on top so they stay separated from dust.
    drawShaft(g, c, ink);
    drawHead(g, shape, c, ink);
  }

  function impact(g, { x, y, u, scale, settings, small, geometry: shape, material: c }) {
    if (u < 0 || u >= 1) return;
    const grow = ease(u / 0.26);
    const sink = ease((u - 0.38) / 0.48);
    const fade = 1 - ease((u - 0.62) / 0.38);
    const size = scale * (settings.impact ?? 1) * (small ? 0.68 : 1);
    const ink = settings.ink ?? 1;
    const R = 32 * grow * (1 + 0.14 * sink);
    const H = 64 * grow * (1 - 0.82 * sink);

    g.translate(x, y);
    g.scale(size, size);
    g.save();
    g.globalAlpha *= fade;

    // 1. Ground fissure ring & asymmetric golden cracks.
    seal(g, Math.max(3, R), fade * 0.82, c);
    for (let i = 0; i < 10; i++) {
      const a = i * (Math.PI * 2 / 10) + (rnd(i, 5) - 0.5) * 0.28;
      const len = R * (0.65 + 0.50 * rnd(i, 9));
      strokePts(g, [
        [0, 0],
        [Math.cos(a) * len * 0.42, Math.sin(a) * len * 0.11],
        [Math.cos(a + 0.14) * len * 0.74, Math.sin(a + 0.14) * len * 0.18],
        [Math.cos(a) * len, Math.sin(a) * len * 0.24],
      ], c.pale, 0.9, 0.85);
    }

    // 2. Asymmetric dust billows rising & drifting right-ward as crags shatter.
    const dustFade = Math.sin(Math.PI * clamp(u * 1.05));
    for (let i = 0; i < 7; i++) {
      const drift = ease((u - 0.18) / 0.82);
      const dx = -18 + i * 7.5 + drift * (i > 3 ? 10 : 3);
      const dy = -4 - (4 + rnd(i, 17) * 16) * (0.3 + 0.7 * drift);
      const rx = 8 + rnd(i, 19) * 8 + drift * 6;
      const ry = 5 + rnd(i, 21) * 5 + drift * 4;
      dustCloud(g, dx, dy, rx, ry, c, 0.42 * dustFade);
    }

    // 3. Asymmetric stone crag burst (drawn back-to-front by height/position).
    if (H > 1.5) {
      for (const crag of shape.crags) {
        const ch = H * crag.h * (0.85 + 0.15 * grow);
        const cw = crag.w * grow;
        cragPillar(g, crag.x * (0.7 + 0.3 * grow), 0, ch, cw, crag.angle, c, crag.seed, ink);
      }
    }

    // 4. Golden energy burst rays at base crevices during peak impact.
    if (u < 0.60) {
      const rayAlpha = (1 - ease(u / 0.60)) * 0.85;
      for (let i = 0; i < 5; i++) {
        const ra = -0.55 + i * 0.28 + (i === 2 ? 0.12 : 0);
        g.save();
        g.rotate(ra);
        poly(g, [[0, 0], [-2.5, -H * 0.28], [0, -H * (0.68 + 0.22 * rnd(i, 31))], [2.5, -H * 0.24]], c.white, rayAlpha);
        g.restore();
      }
    }

    // 5. Heavy outlined rock debris flying on asymmetric parabolic arcs.
    const count = Math.min(shape.debris.length, Math.max(3, Math.round((settings.particles ?? 18) * (small ? 0.35 : 0.5))));
    for (let i = 0; i < count; i++) {
      const [dx, peakY, ds, rot] = shape.debris[i];
      const t = clamp(u * 1.22);
      const rx = dx * ease(t * 1.35);
      const ry = -peakY * 4 * t * (1 - t);
      if (ry <= 2) {
        heavyRock(g, rx, ry, ds * 0.62, i + u * rot, c, shape.rockShapes, i, ink);
      }
    }

    // 6. Brief embedded spear flash at initial contact (u < 0.14).
    if (u < 0.14 && !small) {
      g.save();
      g.globalAlpha *= 1 - u / 0.14;
      g.rotate(Math.PI / 2);
      drawHead(g, shape, c, ink);
      g.restore();
    }

    g.restore();
  }

  registerVfxOverride('earth_spear', { geometry, material, casting, projectile, impact });
})();
