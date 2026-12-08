// earth_storm — independent authoring entry. No reference raster access.
// Procedural Canvas 2D implementation authored from lab/references/earth_storm/sheet.png & hero.jpg.
(() => {
  const material = {
    ink: '#2b1810',
    umber: '#4a2c1c',
    dark: '#6d452b',
    earth: '#8e5d38',
    ochre: '#b67e49',
    sand: '#d4a269',
    amber: '#e39e42',
    gold: '#eec178',
    pale: '#fae1a2',
    white: '#fff8df',
    dust: '#a47952',
    dustLight: '#d4ac7b',
    dustPale: '#e8caa0',
    wardDark: '#4b3070',
    wardMid: '#8f62c7',
    wardLight: '#cbb7ff',
    wardCore: '#f5ebff',
  };

  const geometry = {
    // Faceted angular rock chunk templates centered near (0, 0).
    rockShapes: [
      [[-4.8, -1.0], [-2.5, -4.4], [1.7, -4.7], [4.9, -1.3], [3.7, 2.7], [-0.5, 4.0], [-4.0, 2.5]],
      [[-4.2, 0.5], [-3.2, -3.5], [0.9, -4.5], [4.4, -2.1], [4.6, 1.9], [0.7, 3.8], [-3.0, 2.9]],
      [[-3.8, -2.2], [0.3, -4.4], [4.0, -2.6], [4.7, 1.3], [1.5, 4.0], [-3.4, 2.7], [-4.6, -0.3]],
      [[-5.0, -0.4], [-2.0, -4.6], [2.4, -3.8], [5.0, 0.4], [2.7, 3.6], [-1.8, 4.1], [-4.4, 2.0]],
      [[-4.4, -1.6], [-0.9, -4.9], [3.2, -3.4], [4.8, 0.8], [1.9, 4.1], [-2.6, 3.4], [-4.9, 0.6]],
    ],
    // Orbiting rocks around casting vortex seed: [baseAngle, radiusMul, scale, tilt, rotSpd, seed].
    castRocks: [
      [0.15, 0.92, 0.68, 0.4, 1.4, 1],
      [0.95, 1.15, 0.46, -0.6, -1.8, 2],
      [1.75, 0.84, 0.58, 0.9, 1.6, 3],
      [2.55, 1.08, 0.72, -0.3, -1.2, 0],
      [3.35, 0.90, 0.50, 1.1, 2.0, 4],
      [4.15, 1.18, 0.62, -0.8, -1.5, 1],
      [4.95, 0.82, 0.44, 0.2, 1.9, 3],
      [5.65, 1.04, 0.56, -0.5, -1.7, 2],
      [0.55, 1.26, 0.38, 0.7, 2.2, 4],
    ],
    // Orbiting rock cluster around traveling stone-cyclone seed: [baseAngle, rxMul, ryMul, scale, tilt, rotSpd, seed].
    projRocks: [
      [0.2, 1.08, 0.88, 0.66, 0.3, 3.2, 0],
      [1.1, 1.24, 0.96, 0.50, -0.5, -2.8, 1],
      [2.0, 0.95, 0.80, 0.62, 0.8, 2.6, 2],
      [2.9, 1.18, 0.92, 0.72, -0.4, -3.4, 3],
      [3.8, 1.02, 0.85, 0.48, 1.0, 3.0, 4],
      [4.7, 1.26, 1.02, 0.58, -0.7, -2.5, 1],
      [5.5, 0.92, 0.76, 0.44, 0.5, 3.6, 2],
      [0.7, 1.38, 1.08, 0.40, -0.9, -2.9, 0],
      [3.3, 1.35, 1.04, 0.42, 0.6, 2.4, 4],
    ],
    // Asymmetric jagged rock crags erupting around tornado base (sheet.png frames 8-9).
    crags: [
      { ox: -16.5, h: 0.84, w: 9.2, angle: -0.42, seed: 11 },
      { ox: 15.5, h: 0.96, w: 9.8, angle: 0.36, seed: 23 },
      { ox: -25.0, h: 0.56, w: 7.4, angle: -0.64, seed: 37 },
      { ox: 25.5, h: 0.62, w: 7.8, angle: 0.58, seed: 41 },
      { ox: -8.0, h: 0.58, w: 6.4, angle: -0.20, seed: 53 },
      { ox: 7.5, h: 0.64, w: 6.8, angle: 0.18, seed: 67 },
      { ox: -32.0, h: 0.34, w: 5.4, angle: -0.82, seed: 79 },
      { ox: 33.0, h: 0.38, w: 5.6, angle: 0.78, seed: 89 },
    ],
    // Orbiting heavy boulders around the tornado funnel: [hFrac, rMul, baseAngle, scale, orbitSpd, rotSpd, seed].
    orbitBoulders: [
      [0.64, 1.34, 0.30, 1.14, 1.08, 2.4, 0],
      [0.44, 1.42, 1.55, 1.02, 1.24, -2.1, 1],
      [0.78, 1.24, 2.75, 0.96, 0.94, 2.7, 2],
      [0.28, 1.56, 3.85, 0.88, 1.36, -2.5, 3],
      [0.54, 1.38, 4.95, 1.08, 1.15, 1.9, 4],
      [0.86, 1.18, 5.80, 0.84, 0.88, -2.9, 1],
      [0.36, 1.48, 0.95, 0.76, 1.30, 3.1, 2],
      [0.70, 1.44, 2.15, 0.92, 1.02, -2.2, 0],
      [0.18, 1.68, 3.20, 0.74, 1.48, 2.8, 4],
      [0.50, 1.54, 4.35, 0.78, 1.18, -3.2, 3],
      [0.82, 1.32, 5.25, 0.68, 0.92, 2.6, 0],
      [0.24, 1.76, 0.55, 0.66, 1.42, -2.7, 1],
      [0.59, 1.28, 3.60, 0.82, 1.12, 2.3, 2],
      [0.39, 1.62, 5.60, 0.64, 1.28, -3.0, 4],
      [0.92, 1.12, 1.85, 0.60, 0.84, 3.4, 3],
      [0.14, 1.84, 2.45, 0.58, 1.55, -2.4, 1],
    ],
  };

  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = n => { const t = clamp(n); return t * t * (3 - 2 * t); };
  const softScale = s => (s <= 2 ? s : 2 + (s - 2) * 0.35);
  const dampedScale = s => (s <= 1 ? s : 1 + (s - 1) * 0.42);
  const rnd = (a, b = 0) => {
    const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };

  function poly(g, pts, fill, alpha = 1) {
    if (alpha <= 0.005 || pts.length < 3) return;
    g.save();
    g.globalAlpha *= clamp(alpha);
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
    if (alpha <= 0.005 || width <= 0.05 || pts.length < 2) return;
    g.save();
    g.globalAlpha *= clamp(alpha);
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) g.moveTo(pts[i][0], pts[i][1]);
      else g.lineTo(pts[i][0], pts[i][1]);
    }
    if (closed) g.closePath();
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
    g.restore();
  }

  function radialGlow(g, cx, cy, rx, ry, inner, mid, outer, alpha = 1) {
    if (alpha <= 0.005 || rx <= 0.5 || ry <= 0.5) return;
    g.save();
    g.globalAlpha *= clamp(alpha);
    g.translate(cx, cy);
    g.scale(rx, ry);
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.42, mid);
    grad.addColorStop(1, outer + '00');
    g.fillStyle = grad;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }

  function dustPuff(g, cx, cy, rx, ry, c, alpha, pale = false) {
    if (alpha <= 0.01 || rx <= 0.5 || ry <= 0.5) return;
    g.save();
    g.globalAlpha *= clamp(alpha);
    g.translate(cx, cy);
    g.scale(rx, ry);
    const grad = g.createRadialGradient(-0.20, -0.22, 0.04, 0, 0, 1);
    grad.addColorStop(0, (pale ? c.dustPale : c.dustLight) + 'dd');
    grad.addColorStop(0.54, c.dust + 'aa');
    grad.addColorStop(0.84, c.earth + '40');
    grad.addColorStop(1, c.umber + '00');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(0, 0, 1, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  function billowCluster(g, cx, cy, w, h, c, alpha, seed = 0, pale = false) {
    if (alpha <= 0.01 || w <= 1 || h <= 1) return;
    const puffs = [
      [-0.46, -0.16, 0.42, 0.48],
      [0.46, -0.18, 0.40, 0.46],
      [-0.18, -0.44, 0.44, 0.52],
      [0.20, -0.42, 0.42, 0.48],
      [0.00, -0.12, 0.54, 0.42],
    ];
    for (let i = 0; i < puffs.length; i++) {
      const [ox, oy, rx, ry] = puffs[i];
      const jx = (rnd(i, seed + 1) - 0.5) * 0.16;
      const jy = (rnd(i, seed + 2) - 0.5) * 0.12;
      dustPuff(g, cx + (ox + jx) * w, cy + (oy + jy) * h, rx * w, ry * h, c, alpha, pale);
    }
  }

  function starFlare(g, x, y, rx, ry, c, alpha = 1) {
    if (alpha <= 0.01 || rx <= 0.5 || ry <= 0.5) return;
    poly(g, [
      [x - rx, y], [x - rx * 0.15, y - ry * 0.18],
      [x, y - ry], [x + rx * 0.15, y - ry * 0.18],
      [x + rx, y], [x + rx * 0.15, y + ry * 0.18],
      [x, y + ry], [x - rx * 0.15, y + ry * 0.18],
    ], c.white, alpha);
  }

  function heavyRock(g, x, y, s, angle, c, shapeList, seed = 0, ink = 1, goldVein = false) {
    if (s <= 0.06) return;
    const pts = shapeList[Math.abs(seed) % shapeList.length];
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(s, s);
    if (ink > 0) {
      strokePts(g, pts, c.ink, Math.max(0.95, (ink * 1.45) / Math.max(0.45, s)), 1, true);
    }
    poly(g, pts, c.earth);
    poly(g, [pts[0], pts[1], pts[2], [0.5, -0.5], [-1.8, 0.4]], c.sand);
    poly(g, [pts[1], pts[2], [0.5, -0.5]], c.gold);
    poly(g, [[0.5, -0.5], pts[3], pts[4], pts[5], [-1.8, 0.4]], c.umber);
    strokePts(g, [pts[1], pts[2], [0.5, -0.5]], c.pale, 0.72);
    strokePts(g, [[-1.6, 0.4], [0.4, 1.3], [2.2, 2.4]], c.ink, 0.65);
    if (goldVein) {
      strokePts(g, [[-2.1, -0.2], [-0.4, 0.6], [1.8, -0.7]], c.pale, 0.75, 0.9);
    }
    g.restore();
  }

  function cragPillar(g, x, y, h, w, angle, c, seed, ink = 1) {
    if (h < 1.5 || w < 0.8) return;
    const j = i => rnd(i, seed);
    const pts = [
      [-w * 0.68, 0],
      [-w * (0.82 + 0.12 * j(1)), -h * 0.24],
      [-w * 0.62, -h * 0.52],
      [-w * 0.86, -h * 0.60],
      [-w * 0.30, -h * 0.84],
      [w * 0.14, -h],
      [w * 0.46, -h * 0.84],
      [w * 0.60, -h * 0.56],
      [w * 0.84, -h * 0.38],
      [w * 0.58, -h * 0.16],
      [w * 0.44, 0],
    ];
    const spine = [w * 0.04, -h * 0.44];
    const hi = [w * 0.08, -h * 0.76];
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    if (ink > 0) strokePts(g, pts, c.ink, Math.max(0.95, ink * 1.45), 1, true);
    poly(g, pts, c.earth);
    poly(g, [pts[0], pts[1], pts[2], spine], c.ochre);
    poly(g, [pts[2], pts[3], pts[4], hi, spine], c.sand);
    poly(g, [pts[4], pts[5], hi], c.gold);
    poly(g, [pts[5], pts[6], pts[7], spine, hi], c.dark);
    poly(g, [pts[7], pts[8], pts[9], pts[10], spine], c.umber);
    strokePts(g, [pts[3], pts[4], pts[5], pts[6]], c.pale, 0.75, 0.92);
    strokePts(g, [pts[5], hi, spine], c.gold, 0.65, 0.78);
    strokePts(g, [[-w * 0.42, -h * 0.34], [0, -h * 0.40], [w * 0.38, -h * 0.28]], c.ink, 0.6, 0.65);
    strokePts(g, [[0, 0], [-w * 0.12, -h * 0.16], [w * 0.10, -h * 0.28], [-w * 0.04, -h * 0.40]], c.pale, 0.9, 0.9);
    g.restore();
  }

  function wardImpact(g, x, y, u, sz, c) {
    if (u <= 0 || u >= 1) return;
    const fade = 1 - ease(u);
    const rx = (5 + 11 * ease(u)) * sz;
    const ry = (11 + 21 * ease(u)) * sz;
    g.save();
    g.globalAlpha *= fade;
    radialGlow(g, x, y, rx * 1.5, ry * 1.15, c.wardCore, c.wardMid, c.wardDark, 0.50);

    g.strokeStyle = c.wardLight;
    g.lineWidth = Math.max(1, 1.5 * sz);
    g.beginPath();
    g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = c.wardCore;
    g.lineWidth = Math.max(0.7, 0.9 * sz);
    g.beginPath();
    g.ellipse(x, y, Math.max(0.5, rx * 0.68), Math.max(0.5, ry * 0.68), 0, 0, Math.PI * 2);
    g.stroke();

    for (let i = 0; i < 10; i++) {
      const a = i * (Math.PI * 2 / 10) + u * 2.4;
      const px = x + Math.cos(a) * rx;
      const py = y + Math.sin(a) * ry;
      poly(g, [
        [px - 1.6 * sz, py], [px, py - 1.6 * sz],
        [px + 1.6 * sz, py], [px, py + 1.6 * sz],
      ], i % 2 === 0 ? c.wardCore : c.wardLight, 0.9);
    }
    starFlare(g, x - rx * 0.28, y, 4.5 * sz, 7.5 * sz, { white: c.wardCore }, 0.85);
    g.restore();
  }

  function groundRing(g, x, ground, r, rot, alpha, c, seed, sparks = true) {
    if (alpha <= 0.01 || r <= 1) return;
    const ry = r * 0.23;
    g.save();
    g.globalAlpha *= clamp(alpha);
    radialGlow(g, x, ground, r * 1.15, ry * 1.85, c.white, c.gold, c.amber, 0.72);

    g.fillStyle = c.amber;
    g.save();
    g.globalAlpha *= 0.22;
    g.beginPath();
    g.ellipse(x, ground, r, ry, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();

    g.strokeStyle = c.amber;
    g.lineWidth = 2.4;
    g.beginPath();
    g.ellipse(x, ground, r, ry, 0, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = c.gold;
    g.lineWidth = 1.25;
    g.beginPath();
    g.ellipse(x, ground, r * 0.96, ry * 0.96, 0, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = c.pale;
    g.lineWidth = 0.85;
    g.beginPath();
    g.ellipse(x, ground, r * 0.68, ry * 0.68, 0, 0, Math.PI * 2);
    g.stroke();

    for (let i = 0; i < 16; i++) {
      const a = i * (Math.PI / 8) + rot;
      const sx = x + Math.cos(a) * r * 0.83;
      const sy = ground + Math.sin(a) * ry * 0.83;
      g.fillStyle = i % 2 === 0 ? c.white : c.gold;
      g.fillRect(Math.round(sx) - 1, Math.round(sy), 2, 1);
    }

    if (sparks) {
      for (let i = 0; i < 8; i++) {
        const a = i * (Math.PI * 2 / 8) + (rnd(i, seed) - 0.5) * 0.36;
        const len = r * (0.65 + 0.50 * rnd(i, seed + 5));
        strokePts(g, [
          [x, ground],
          [x + Math.cos(a) * len * 0.42, ground + Math.sin(a) * len * 0.10],
          [x + Math.cos(a + 0.14) * len * 0.74, ground + Math.sin(a + 0.14) * len * 0.17],
          [x + Math.cos(a) * len, ground + Math.sin(a) * len * 0.23],
        ], i % 2 === 0 ? c.pale : c.amber, 0.85, 0.85);
      }
    }
    g.restore();
  }

  function drawSwirlArm(g, rot, radius, thickness, c, alpha = 1) {
    if (alpha <= 0.01 || radius <= 1) return;
    const outer = [];
    const inner = [];
    const steps = 11;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const ang = rot + f * 2.15;
      const rMid = radius * (0.22 + 0.78 * f);
      const half = thickness * Math.sin(Math.pow(f, 0.65) * Math.PI) * 0.66 + 0.4;
      outer.push([Math.cos(ang) * (rMid + half), Math.sin(ang) * (rMid + half)]);
      inner.unshift([Math.cos(ang) * Math.max(1.0, rMid - half * 0.82), Math.sin(ang) * Math.max(1.0, rMid - half * 0.82)]);
    }
    const armPts = outer.concat(inner);
    poly(g, armPts, c.earth, alpha * 0.85);
    const hiPts = [];
    const midPts = [];
    for (let i = 1; i < steps; i++) {
      const f = i / steps;
      const ang = rot + f * 2.15;
      const rMid = radius * (0.22 + 0.78 * f);
      const half = thickness * Math.sin(Math.pow(f, 0.65) * Math.PI) * 0.66;
      hiPts.push([Math.cos(ang) * Math.max(1.2, rMid - half * 0.52), Math.sin(ang) * Math.max(1.2, rMid - half * 0.52)]);
      midPts.push([Math.cos(ang) * (rMid + half * 0.14), Math.sin(ang) * (rMid + half * 0.14)]);
    }
    strokePts(g, midPts, c.ochre, Math.max(1.0, thickness * 0.56), alpha * 0.9);
    strokePts(g, hiPts, c.sand, Math.max(0.7, thickness * 0.34), alpha * 0.92);
    strokePts(g, hiPts.slice(0, Math.ceil(hiPts.length * 0.65)), c.pale, Math.max(0.5, thickness * 0.18), alpha * 0.88);
  }

  function casting(g, { u, scale, settings, geometry: shape, material: c, start }) {
    if (u <= 0) return;
    const sx = start?.x ?? 76;
    const sy = start?.y ?? 120;
    const ground = 146;
    const sz = softScale(scale ?? 1);
    const widthMul = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const trailFactor = settings.trail ?? 1;
    const seed = settings.seed ?? 42;

    const appear = ease(u * 4.2);
    const grow = lerp(0.42, 1.06, ease(u));
    const R = 17.5 * dampedScale(sz) * grow * (0.80 + 0.20 * widthMul);
    const spin = u * 6.2;

    g.globalAlpha *= (settings.alpha ?? 1) * appear;

    // 1. Grounded contact dust & subtle seismic ring directly below caster focus on y = 146.
    dustPuff(g, sx, ground - 1.5 * sz, R * 0.92, 4.5 * sz, c, 0.42);
    groundRing(g, sx, ground, R * 0.78, spin * 0.4, 0.52 * appear, c, seed, false);

    // 2. Golden seismic seal rings & faceted earth rune centered at start (x=76, y=120).
    g.save();
    g.translate(sx, sy);
    radialGlow(g, 0, 0, R * 1.25, R * 1.25, c.white, c.gold, c.amber, 0.65);

    // Outer & inner golden seal rings.
    g.strokeStyle = c.amber;
    g.lineWidth = Math.max(1.2, 2.0 * dampedScale(sz));
    g.beginPath();
    g.ellipse(0, 0, R * 1.05, R * 0.92, 0.15, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = c.gold;
    g.lineWidth = 1.0;
    g.beginPath();
    g.ellipse(0, 0, R * 0.82, R * 0.72, 0.15, 0, Math.PI * 2);
    g.stroke();

    // Rotating seismic rune ticks along seal perimeter.
    for (let i = 0; i < 12; i++) {
      const a = i * (Math.PI / 6) - spin * 0.45;
      const rx = Math.cos(a) * R * 0.94;
      const ry = Math.sin(a) * R * 0.82;
      poly(g, [
        [rx - 1.1, ry], [rx, ry - 1.1],
        [rx + 1.1, ry], [rx, ry + 1.1],
      ], i % 2 === 0 ? c.white : c.pale, 0.9);
    }

    // Back soft dusty swirl halo & back orbiting rock fragments.
    for (let i = 0; i < 5; i++) {
      const a = i * (Math.PI * 2 / 5) - spin * 0.8;
      dustPuff(g, Math.cos(a) * R * 0.45, Math.sin(a) * R * 0.42, R * 0.42, R * 0.34, c, 0.46, true);
    }
    const rockCount = Math.min(shape.castRocks.length, Math.max(4, Math.round(7 * Math.max(0.5, trailFactor))));
    for (let i = 0; i < rockCount; i++) {
      const [baseA, rMul, rSize, tilt, rSpd, rSeed] = shape.castRocks[i];
      const ang = baseA + spin * 1.05;
      if (Math.sin(ang) >= 0) continue;
      const rx = Math.cos(ang) * R * rMul;
      const ry = Math.sin(ang) * R * rMul * 0.76;
      heavyRock(g, rx, ry, rSize * dampedScale(sz) * (0.62 + 0.38 * grow), tilt + u * rSpd * 3, c, shape.rockShapes, rSeed + seed, ink);
    }

    // Dusty vortex seed arms & golden mountain diamond core.
    for (let i = 0; i < 4; i++) {
      drawSwirlArm(g, i * (Math.PI / 2) + spin, R * 0.86, Math.max(2.6, R * 0.24), c, 0.88);
    }
    const coreR = R * 0.36;
    radialGlow(g, 0, 0, coreR * 1.8, coreR * 1.8, c.white, c.pale, c.amber, 0.95);
    poly(g, [
      [-coreR * 0.78, coreR * 0.36],
      [-coreR * 0.34, -coreR * 0.42],
      [0, -coreR * 0.88],
      [coreR * 0.44, -coreR * 0.28],
      [coreR * 0.78, coreR * 0.36],
      [0, coreR * 0.62],
    ], c.gold, 0.92);
    poly(g, [
      [-coreR * 0.42, coreR * 0.16],
      [0, -coreR * 0.64],
      [coreR * 0.42, coreR * 0.16],
      [0, coreR * 0.42],
    ], c.white, 0.95);
    starFlare(g, 0, 0, coreR * 1.9, coreR * 1.9, c, 0.90);

    // Front orbiting rock fragments.
    for (let i = 0; i < rockCount; i++) {
      const [baseA, rMul, rSize, tilt, rSpd, rSeed] = shape.castRocks[i];
      const ang = baseA + spin * 1.05;
      if (Math.sin(ang) < 0) continue;
      const rx = Math.cos(ang) * R * rMul;
      const ry = Math.sin(ang) * R * rMul * 0.76;
      heavyRock(g, rx, ry, rSize * dampedScale(sz) * (0.62 + 0.38 * grow), tilt + u * rSpd * 3, c, shape.rockShapes, rSeed + seed, ink, i % 3 === 0);
    }
    g.restore();
  }

  function projectile(g, { x, y, u, scale, settings, geometry: shape, material: c }) {
    const sz = dampedScale(softScale(scale ?? 1));
    const widthMul = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const trailFactor = settings.trail ?? 1;
    const seed = settings.seed ?? 42;

    const R = (13.5 + 3.5 * ease(u)) * sz * (0.78 + 0.22 * widthMul);
    const tail = (36 + 20 * ease(u)) * sz * Math.max(0.55, trailFactor);
    const spin = u * 11.5;

    g.globalAlpha *= settings.alpha ?? 1;

    // 1. Soft translucent tan dust wake trailing behind (x, y) (no dark outline).
    const wakeCount = Math.max(5, Math.round(9 * Math.max(0.5, trailFactor)));
    for (let i = 0; i < wakeCount; i++) {
      const f = i / Math.max(1, wakeCount - 1);
      const wx = x - (4 + f * tail);
      const wy = y + Math.sin(u * 16 + i * 1.8) * (2.5 + 4.5 * f) * sz;
      const wrx = (8.5 + 6.5 * f) * sz * (0.85 + 0.15 * widthMul);
      const wry = (6.0 + 3.5 * f) * sz * (0.85 + 0.15 * widthMul);
      dustPuff(g, wx, wy, wrx, wry, c, 0.44 * (1 - f * 0.58), i % 2 === 0);
    }

    // 2. Sweeping golden kinetic slipstream ribbons hugging the stone-cyclone seed.
    for (const side of [-1, 1]) {
      const stream = [
        [x + R * 0.35, y + side * R * 0.12],
        [x - tail * 0.35, y + side * R * (0.75 + 0.15 * Math.sin(u * 14 + side))],
        [x - tail * 0.85, y + side * R * 0.28],
      ];
      strokePts(g, stream, c.amber, Math.max(1.2, 2.2 * sz), 0.55);
      strokePts(g, stream, c.pale, Math.max(0.6, 0.95 * sz), 0.85);
    }

    g.save();
    g.translate(x, y);

    // 3. Back orbiting rock chunks (depth < 0).
    const rockCount = Math.min(shape.projRocks.length, Math.max(4, Math.round(8 * Math.max(0.5, trailFactor))));
    for (let i = 0; i < rockCount; i++) {
      const [baseA, rxMul, ryMul, rSize, tilt, rSpd, rSeed] = shape.projRocks[i];
      const ang = baseA + spin * 0.92;
      if (Math.sin(ang) >= 0) continue;
      const rx = Math.cos(ang) * R * rxMul - 2 * sz;
      const ry = Math.sin(ang) * R * ryMul * 0.72;
      heavyRock(g, rx, ry, rSize * sz, tilt + u * rSpd * 3, c, shape.rockShapes, rSeed + seed, ink);
    }

    // 4. Compact swirling stone-cyclone seed core (NOT the main tornado).
    radialGlow(g, 0, 0, R * 1.25, R * 1.10, c.white, c.gold, c.amber, 0.78);
    for (let i = 0; i < 3; i++) {
      drawSwirlArm(g, i * ((Math.PI * 2) / 3) + spin, R * 0.92, Math.max(2.6, R * 0.28), c, 0.92);
    }

    // Tight golden helical energy rings looping around the traveling seed.
    for (let i = 0; i < 2; i++) {
      const a0 = spin * 0.8 + i * Math.PI;
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        const f = k / 10;
        const a = a0 + f * Math.PI * 1.4;
        pts.push([Math.cos(a) * R * (0.55 + 0.45 * f), Math.sin(a) * R * (0.42 + 0.32 * f)]);
      }
      strokePts(g, pts, c.amber, Math.max(1.2, 2.2 * sz), 0.55);
      strokePts(g, pts, c.pale, Math.max(0.6, 0.9 * sz), 0.92);
    }

    // Incandescent core & diamond star flare.
    const coreR = R * 0.40;
    radialGlow(g, 0, 0, coreR * 1.7, coreR * 1.7, c.white, c.pale, c.amber, 0.96);
    poly(g, [
      [-coreR * 0.6, 0], [0, -coreR * 0.6],
      [coreR * 0.6, 0], [0, coreR * 0.6],
    ], c.white, 0.98);
    starFlare(g, 0, 0, coreR * 2.0, coreR * 1.8, c, 0.92);

    // 5. Front orbiting rock chunks (depth >= 0).
    for (let i = 0; i < rockCount; i++) {
      const [baseA, rxMul, ryMul, rSize, tilt, rSpd, rSeed] = shape.projRocks[i];
      const ang = baseA + spin * 0.92;
      if (Math.sin(ang) < 0) continue;
      const rx = Math.cos(ang) * R * rxMul;
      const ry = Math.sin(ang) * R * ryMul * 0.72;
      heavyRock(g, rx, ry, rSize * sz, tilt + u * rSpd * 3, c, shape.rockShapes, rSeed + seed, ink, i % 2 === 0);
    }

    g.restore();
  }

  function funnelGeometry(tx, ground, H, Rbase, Rtop, spin, effSize, dissipate) {
    const slices = 20;
    const left = [];
    const right = [];
    const spine = [];
    const radii = [];

    for (let i = 0; i <= slices; i++) {
      const f = i / slices;
      const rBaseCurve = lerp(Rbase, Rtop, 0.16 * f + 0.84 * Math.pow(f, 1.48));
      const r = rBaseCurve * (1 + 0.24 * dissipate) + Math.sin(f * 13 - spin * 1.4) * (1.4 * effSize * (0.25 + f));
      const cx = tx
        + Math.sin(f * 3.8 - spin * 0.65) * (2.6 * effSize * (0.2 + f))
        + 5.2 * effSize * Math.pow(f, 1.65)
        + dissipate * 4.0 * effSize * f;
      const y = ground - f * H;
      spine.push([cx, y]);
      radii.push(r);
      left.push([cx - r, y]);
      right.push([cx + r, y]);
    }
    return { slices, left, right, spine, radii };
  }

  function traceFunnelPoly(g, geom) {
    const { left, right } = geom;
    g.beginPath();
    g.moveTo(left[0][0], left[0][1]);
    for (let i = 1; i < left.length; i++) {
      g.lineTo(left[i][0], left[i][1]);
    }
    const topL = left[left.length - 1];
    const topR = right[right.length - 1];
    const midTopX = (topL[0] + topR[0]) * 0.5;
    const midTopY = topL[1] - Math.max(4, (topR[0] - topL[0]) * 0.14);
    g.quadraticCurveTo(midTopX, midTopY, topR[0], topR[1]);
    for (let i = right.length - 2; i >= 0; i--) {
      g.lineTo(right[i][0], right[i][1]);
    }
    g.closePath();
  }

  function drawFunnelBody(g, geom, ground, H, spin, c, funnelAlpha, effSize) {
    if (funnelAlpha <= 0.01 || H <= 2) return;
    const { left, right, spine, radii } = geom;
    const topSpine = spine[spine.length - 1];
    const maxR = radii[radii.length - 1];

    g.save();
    g.globalAlpha *= clamp(funnelAlpha);

    // 1. Base sculpted earth-umber funnel silhouette.
    traceFunnelPoly(g, geom);
    const bodyGrad = g.createLinearGradient(topSpine[0] - maxR, ground - H, topSpine[0] + maxR, ground);
    bodyGrad.addColorStop(0, c.earth);
    bodyGrad.addColorStop(0.45, c.dark);
    bodyGrad.addColorStop(1, c.umber);
    g.fillStyle = bodyGrad;
    g.fill();

    // 2. Clipped twisting dust strata & warm sunlit/shadow folds.
    g.save();
    traceFunnelPoly(g, geom);
    g.clip();

    // Deep umber shadow along right edge & lower waist.
    const shadowPts = [];
    for (let i = 0; i < spine.length; i++) {
      shadowPts.push([spine[i][0] - radii[i] * 0.05, spine[i][1]]);
    }
    for (let i = right.length - 1; i >= 0; i--) {
      shadowPts.push([right[i][0] + 4, right[i][1]]);
    }
    poly(g, shadowPts, c.umber, 0.72);

    // Sunlit ochre/sand flank along left side & upper crown.
    const litPts = [];
    for (let i = 0; i < left.length; i++) {
      litPts.push([left[i][0] - 4, left[i][1]]);
    }
    for (let i = spine.length - 1; i >= 0; i--) {
      litPts.push([spine[i][0] + radii[i] * 0.25, spine[i][1]]);
    }
    poly(g, litPts, c.ochre, 0.62);

    // Twisting diagonal dust-devil bands scrolling upward & across the funnel.
    const bandCount = 8;
    for (let b = 0; b < bandCount; b++) {
      const fStart = ((b / bandCount) + (spin * 0.09)) % 1.0 - 0.14;
      const fEnd = fStart + 0.34;
      const pts = [];
      const steps = 8;
      for (let k = 0; k <= steps; k++) {
        const kf = k / steps;
        const f = clamp(lerp(fStart, fEnd, kf), 0, 1);
        const idx = f * (spine.length - 1);
        const i0 = Math.floor(idx);
        const i1 = Math.min(spine.length - 1, i0 + 1);
        const frac = idx - i0;
        const cx = lerp(spine[i0][0], spine[i1][0], frac);
        const y = lerp(spine[i0][1], spine[i1][1], frac);
        const r = lerp(radii[i0], radii[i1], frac);
        const xOff = lerp(-r * 1.08, r * 1.08, kf);
        pts.push([cx + xOff, y - Math.sin(kf * Math.PI) * r * 0.18]);
      }
      const thick = (2.8 + 4.4 * Math.max(0.15, fStart + 0.2)) * effSize;
      strokePts(g, pts, b % 2 === 0 ? c.umber : c.sand, thick, b % 2 === 0 ? 0.68 : 0.65);
      if (b % 2 === 1) {
        strokePts(g, pts, c.dustLight, thick * 0.45, 0.72);
      } else {
        strokePts(g, pts, c.ink, Math.max(0.6, thick * 0.18), 0.36);
      }
    }

    // Golden warm bounce glow rising into the lower funnel foot from ground seal.
    radialGlow(g, spine[0][0], ground - 4 * effSize, RbaseSafe(radii[0]) * 2.2, H * 0.32, c.pale, c.amber, c.earth, 0.75);

    g.restore();

    // 3. Soft crown dust wisps & swirling outer mist arcs (sheet.png frames 3-9).
    for (let i = 0; i < 4; i++) {
      const f = 0.68 + i * 0.10;
      const idx = Math.min(spine.length - 1, Math.floor(f * (spine.length - 1)));
      const cx = spine[idx][0];
      const cy = spine[idx][1];
      const r = radii[idx];
      const ang = spin * 0.9 + i * 1.45;
      const wispPts = [];
      for (let k = 0; k <= 8; k++) {
        const kf = k / 8;
        const a = ang + kf * 2.3;
        wispPts.push([
          cx + Math.cos(a) * r * (1.06 + 0.32 * kf),
          cy + Math.sin(a) * r * 0.22 - kf * (4 + i * 2) * effSize,
        ]);
      }
      strokePts(g, wispPts, i % 2 === 0 ? c.dustPale : c.dustLight, (2.4 - i * 0.35) * effSize, 0.56);
    }

    g.restore();
  }

  function RbaseSafe(r) {
    return Math.max(2, r);
  }

  function drawHelicalThreads(g, geom, ground, H, spin, c, threadAlpha, effSize, frontPass) {
    if (threadAlpha <= 0.01 || H <= 4) return;
    const { spine, radii } = geom;
    const steps = 42;

    for (let hIdx = 0; hIdx < 3; hIdx++) {
      const turns = hIdx === 2 ? 3.2 : 2.55;
      const phase = hIdx * ((Math.PI * 2) / 3) - spin * (hIdx === 2 ? 1.35 : 1.1);
      const rMul = hIdx === 2 ? 1.12 : 1.05;
      let seg = [];

      const flushSeg = () => {
        if (seg.length < 2) { seg = []; return; }
        if (!frontPass) {
          strokePts(g, seg, c.amber, Math.max(0.8, 1.8 * effSize), threadAlpha * 0.34);
          strokePts(g, seg, c.gold, Math.max(0.5, 0.9 * effSize), threadAlpha * 0.30);
        } else {
          const wBase = (hIdx === 2 ? 1.6 : 2.5) * effSize;
          strokePts(g, seg, c.amber, wBase * 1.75, threadAlpha * 0.48);
          strokePts(g, seg, c.gold, wBase * 1.05, threadAlpha * 0.88);
          strokePts(g, seg, c.pale, Math.max(0.65, wBase * 0.52), threadAlpha * 0.95);
          if (hIdx < 2) {
            strokePts(g, seg, c.white, Math.max(0.45, wBase * 0.25), threadAlpha * 0.92);
          }
        }
        seg = [];
      };

      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const idx = f * (spine.length - 1);
        const i0 = Math.floor(idx);
        const i1 = Math.min(spine.length - 1, i0 + 1);
        const frac = idx - i0;
        const cx = lerp(spine[i0][0], spine[i1][0], frac);
        const y = lerp(spine[i0][1], spine[i1][1], frac);
        const r = lerp(radii[i0], radii[i1], frac) * rMul;
        const ang = f * Math.PI * 2 * turns + phase;
        const isFront = Math.sin(ang) >= 0;
        const pt = [cx + Math.cos(ang) * r, y + Math.sin(ang) * r * 0.22];

        if (isFront === frontPass) {
          seg.push(pt);
        } else if (seg.length > 0) {
          seg.push(pt);
          flushSeg();
        }
      }
      flushSeg();
    }
  }

  function impact(g, { x, u, scale, settings, geometry: shape, material: c, scene, targets }) {
    const dur = Math.max(0.2, settings.impactDuration ?? 1);
    const t = u / dur;
    if (t < 0 || t >= 1) return;

    const ground = 146;
    const main = scene?.main ?? (targets && targets[0]) ?? { slot: 2, x: x ?? 240, y: 120, ward: false, width: 26 };
    const list = (targets && targets.length) ? targets : [main];

    const sz = softScale(scale ?? 1);
    const impactMul = settings.impact ?? 1;
    const widthMul = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const seed = settings.seed ?? 42;
    const trailFactor = settings.trail ?? 1;
    const particlesSetting = settings.particles ?? 18;

    const effSize = sz * impactMul;
    const radScale = dampedScale(effSize);

    // Core choreography envelopes matching sheet.png frames 1-12:
    // 0.00..0.28: spin-up from glowing golden ring; 0.28..0.72: full tornado + crags; 0.72..1.00: settle & fall.
    const rise = ease(t / 0.26);
    const dissipate = ease((t - 0.72) / 0.28);
    const fade = 1 - ease((t - 0.80) / 0.20);
    const spin = t * 15.0;

    const H = Math.min(132, 78 * radScale) * lerp(0.18, 1.0, rise) * (1 - 0.28 * dissipate);
    const Rbase = 7.2 * radScale * (0.76 + 0.24 * widthMul) * lerp(0.65, 1.0, rise);
    const Rtop = 29.0 * radScale * (0.76 + 0.24 * widthMul) * lerp(0.45, 1.0, rise);

    const funnelAlpha = ease(t / 0.10) * (1 - 0.88 * dissipate);
    const threadAlpha = ease(t / 0.08) * (1 - ease((t - 0.66) / 0.20));
    const ringAlpha = ease(t / 0.06) * (1 - ease((t - 0.70) / 0.22));
    const dustSkirtAlpha = Math.sin(Math.PI * clamp(t * 0.98)) * (0.68 + 0.32 * (1 - dissipate));

    const cragRise = ease((t - 0.18) / 0.20);
    const cragSink = ease((t - 0.64) / 0.24);
    const cragH = 38 * radScale * cragRise * (1 - cragSink);

    const tx = main.x;
    const geom = funnelGeometry(tx, ground, Math.max(4, H), Rbase, Rtop, spin, radScale, dissipate);

    g.globalAlpha *= (settings.alpha ?? 1) * fade;

    // 1. Glowing golden-amber ground ring & radial seismic fissures at scene.main.x on y = 146.
    const ringR = (20 + 18 * rise + 6 * dissipate) * radScale;
    groundRing(g, tx, ground, ringR, spin * 0.35, ringAlpha, c, seed, true);

    // 2. Back billowing tan dust clouds flanking the tornado base.
    const skirtW = (24 + 16 * rise + 10 * dissipate) * radScale;
    const skirtH = (14 + 8 * rise) * radScale * (1 - 0.30 * dissipate);
    billowCluster(g, tx - 17 * radScale * (0.6 + 0.5 * rise), ground - 2 * radScale, skirtW, skirtH, c, 0.54 * dustSkirtAlpha, seed + 3);
    billowCluster(g, tx + 18 * radScale * (0.6 + 0.5 * rise), ground - 2 * radScale, skirtW, skirtH, c, 0.54 * dustSkirtAlpha, seed + 9);

    // 3. Back passes of golden helical threads behind the dust funnel.
    drawHelicalThreads(g, geom, ground, H, spin, c, threadAlpha, radScale, false);

    // 4. Back half of orbiting boulders (or falling/settling rocks for t >= 0.72).
    const boulderCount = Math.min(
      shape.orbitBoulders.length,
      Math.max(4, Math.round(particlesSetting * 0.85 * Math.max(0.5, trailFactor * 0.85)))
    );
    const computeBoulderState = (i) => {
      const [hFrac, rMul, baseA, bSize, orbitSpd, rotSpd, bSeed] = shape.orbitBoulders[i];
      const tOrbit = Math.min(t, 0.72);
      const ang = baseA + tOrbit * 15.0 * orbitSpd;
      const idx = clamp(hFrac, 0, 1) * (geom.spine.length - 1);
      const i0 = Math.floor(idx);
      const i1 = Math.min(geom.spine.length - 1, i0 + 1);
      const frac = idx - i0;
      const fcx = lerp(geom.spine[i0][0], geom.spine[i1][0], frac);
      const fr = lerp(geom.radii[i0], geom.radii[i1], frac);
      const orbitX = fcx + Math.cos(ang) * fr * rMul;
      const orbitY = ground - hFrac * H + Math.sin(ang) * fr * rMul * 0.22;

      if (t <= 0.72) {
        const appearScale = ease(t / 0.16);
        return {
          bx: orbitX,
          by: Math.min(ground - 1.5 * radScale, orbitY),
          bs: bSize * radScale * 0.78 * appearScale,
          rot: baseA + t * rotSpd * 4,
          isFront: Math.sin(ang) >= 0,
          landed: false,
          seed: bSeed + seed,
        };
      }
      // Settling phase (u = 0.72..1.0): boulders drop to ground y=146 with small outward scatter.
      const fallU = clamp((t - 0.72) / 0.24);
      const dropEase = fallU * fallU;
      const scatterX = Math.cos(ang) * (6 + 10 * rnd(i, seed + 41)) * radScale * fallU;
      const targetY = ground - 1.5 * radScale;
      const by = lerp(orbitY, targetY, dropEase);
      return {
        bx: orbitX + scatterX,
        by: Math.min(targetY, by),
        bs: bSize * radScale * 0.78 * (1 - 0.22 * fallU),
        rot: baseA + 0.72 * rotSpd * 4 + (1 - dropEase) * rotSpd * 1.4,
        isFront: Math.sin(ang) >= 0 || fallU > 0.35,
        landed: dropEase > 0.92,
        seed: bSeed + seed,
      };
    };

    const boulderStates = [];
    for (let i = 0; i < boulderCount; i++) {
      const st = computeBoulderState(i);
      boulderStates.push(st);
      if (!st.isFront) {
        heavyRock(g, st.bx, st.by, st.bs, st.rot, c, shape.rockShapes, st.seed, ink);
      }
    }

    // 5. Sculpted twisting umber/ochre dust-devil funnel!
    drawFunnelBody(g, geom, ground, H, spin, c, funnelAlpha, radScale);

    // 6. Dissipation drifting dust wisps rising as funnel breaks apart (u = 0.72..1.0).
    if (dissipate > 0.02) {
      for (let i = 0; i < 6; i++) {
        const f = i / 5;
        const wx = tx + Math.sin(i * 2.1 + spin * 0.3) * (14 + 16 * f) * radScale + dissipate * (i - 2.5) * 6 * radScale;
        const wy = ground - (14 + 54 * f) * radScale - dissipate * 14 * radScale;
        dustPuff(g, wx, wy, (14 + 8 * f) * radScale, (7 + 4 * f) * radScale, c, 0.36 * (1 - dissipate * 0.85), true);
      }
    }

    // 7. Front passes of bright golden helical energy threads coiled outside the funnel.
    drawHelicalThreads(g, geom, ground, H, spin, c, threadAlpha, radScale, true);

    // 8. Asymmetric jagged rock crags erupting around the base (framing bright central gap).
    if (cragH > 1.8) {
      for (const crag of shape.crags) {
        const ch = cragH * crag.h;
        const cw = crag.w * radScale * (0.75 + 0.25 * widthMul) * cragRise;
        const cx = tx + crag.ox * radScale * (0.70 + 0.30 * cragRise);
        cragPillar(g, cx, ground, ch, cw, crag.angle, c, crag.seed + seed, ink);
      }
    }

    // 9. Golden base starburst & central glow where the funnel meets ground y = 146.
    if (t < 0.78) {
      const burstAlpha = ease(t / 0.12) * (1 - ease((t - 0.50) / 0.28));
      radialGlow(g, tx, ground - 3 * radScale, 16 * radScale, 14 * radScale, c.white, c.gold, c.amber, burstAlpha * 0.92);
      if (t > 0.18 && t < 0.68) {
        const rayAlpha = Math.sin(Math.PI * clamp((t - 0.18) / 0.50)) * 0.88;
        for (let i = 0; i < 6; i++) {
          const ra = -0.58 + i * 0.23 + (rnd(i, seed + 21) - 0.5) * 0.12;
          const rLen = (24 + 16 * rnd(i, seed + 25)) * radScale;
          g.save();
          g.translate(tx, ground - 2 * radScale);
          g.rotate(ra);
          poly(g, [
            [0, 0],
            [-2.0 * radScale, -rLen * 0.30],
            [0, -rLen],
            [2.0 * radScale, -rLen * 0.28],
          ], i % 2 === 0 ? c.white : c.pale, rayAlpha * 0.85);
          g.restore();
        }
      }
      starFlare(g, tx, ground - 3 * radScale, 12 * radScale, 15 * radScale, c, burstAlpha * 0.92);
    }

    // 10. Front billowing dust puffs & resting pebbles along ground y = 146.
    billowCluster(g, tx - 9 * radScale * (0.6 + 0.4 * rise), ground, skirtW * 0.72, skirtH * 0.72, c, 0.44 * dustSkirtAlpha, seed + 15, true);
    billowCluster(g, tx + 10 * radScale * (0.6 + 0.4 * rise), ground, skirtW * 0.72, skirtH * 0.72, c, 0.44 * dustSkirtAlpha, seed + 22, true);

    for (let i = 0; i < 6; i++) {
      const px = tx + (i - 2.5) * 8.5 * radScale + (rnd(i, seed + 31) - 0.5) * 4 * radScale;
      const ps = (0.34 + 0.32 * rnd(i, seed + 33)) * radScale * (1 - 0.3 * dissipate);
      heavyRock(g, px, ground - 1.2 * ps, ps, i * 0.8 + rnd(i, seed), c, shape.rockShapes, i + seed, ink);
    }

    // 11. Front half of heavy dark-outlined orbiting boulders + landing dust puffs.
    for (let i = 0; i < boulderStates.length; i++) {
      const st = boulderStates[i];
      if (!st.isFront) continue;
      if (st.landed) {
        dustPuff(g, st.bx, ground - 1.5 * radScale, 6 * radScale, 3.2 * radScale, c, 0.42 * (1 - dissipate * 0.7), true);
      }
      heavyRock(g, st.bx, st.by, st.bs, st.rot, c, shape.rockShapes, st.seed, ink, i % 3 === 0);
    }

    // 12. Per-target seismic hit or purple ward ring across all targets in `targets` (up to 3 slots).
    for (const trg of list) {
      const at = trg.slot === main.slot ? 0 : 0.12;
      if (t < at) continue;
      const trgU = clamp((t - at) / Math.max(0.2, 1 - at));
      const contactX = scene?.contact ? scene.contact(trg) : (trg.x - (trg.ward ? trg.width / 2 - 3 : 0));

      if (trg.ward) {
        wardImpact(g, contactX, trg.y, trgU, sz * impactMul, c);
        if (trg.slot !== main.slot) {
          dustPuff(g, trg.x, ground - 2 * radScale, 14 * radScale, 6 * radScale, c, 0.36 * (1 - ease(trgU)), true);
        }
        continue;
      }

      if (trg.slot === main.slot) {
        // Crisp hit flash at main target body height during initial tornado impact.
        if (trgU < 0.42) {
          const hitFade = 1 - ease(trgU / 0.42);
          radialGlow(g, trg.x, trg.y, 12 * radScale, 14 * radScale, c.white, c.gold, c.amber, hitFade * 0.75);
          starFlare(g, trg.x, trg.y, 10 * radScale, 13 * radScale, c, hitFade * 0.88);
        }
      } else {
        // Adjacent slot seismic shockwave, miniature crags, and swirling rock/dust hit.
        const adjFade = 1 - ease((trgU - 0.55) / 0.45);
        const adjSeed = seed + trg.slot * 19;
        const adjR = (12 + 12 * ease(trgU / 0.35)) * radScale;
        groundRing(g, trg.x, ground, adjR, spin * 0.5, adjFade * 0.78, c, adjSeed, true);
        billowCluster(g, trg.x, ground - 2 * radScale, 16 * radScale, 10 * radScale, c, 0.42 * adjFade, adjSeed + 4, true);

        const miniH = 22 * radScale * ease(trgU / 0.22) * (1 - ease((trgU - 0.52) / 0.36));
        if (miniH > 1.5) {
          cragPillar(g, trg.x - 5 * radScale, ground, miniH * 0.82, 5.2 * radScale, -0.25, c, adjSeed + 1, ink);
          cragPillar(g, trg.x + 5 * radScale, ground, miniH, 5.8 * radScale, 0.22, c, adjSeed + 2, ink);
        }

        if (trgU < 0.55) {
          const flashFade = 1 - ease(trgU / 0.55);
          radialGlow(g, trg.x, trg.y + 4 * radScale, 10 * radScale, 12 * radScale, c.white, c.gold, c.amber, flashFade * 0.78);
          starFlare(g, trg.x, trg.y + 3 * radScale, 9 * radScale, 12 * radScale, c, flashFade * 0.86);
        }

        for (let k = 0; k < 3; k++) {
          const flight = clamp(trgU * 1.35);
          const dx = (k - 1) * 11 * radScale * flight;
          const ry = ground - (16 + 8 * k) * radScale * 4 * flight * (1 - flight);
          if (ry <= ground + 1) {
            heavyRock(g, trg.x + dx, Math.min(ground - 1.5 * radScale, ry), 0.46 * radScale, k + trgU * 4.5, c, shape.rockShapes, adjSeed + k, ink);
          }
        }
      }
    }
  }

  registerVfxOverride('earth_storm', { geometry, material, casting, projectile, impact });
})();
