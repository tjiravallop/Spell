// earth_beam — independent authoring entry. No reference raster access.
// Procedural Canvas 2D implementation authored from lab/references/earth_beam/sheet.png.
(() => {
  const material = {
    ink: '#2e1c14',
    umber: '#4b2e1e',
    dark: '#6b4630',
    earth: '#8b5e3c',
    ochre: '#b47f4d',
    sand: '#cfa06a',
    amber: '#e09b43',
    gold: '#e8bd7a',
    pale: '#f7dc9c',
    white: '#fff7dc',
    dust: '#9e734e',
    dustLight: '#c99f6e',
  };

  const geometry = {
    // Faceted angular rock chunk templates centered near (0, 0).
    rockShapes: [
      [[-4.8, -1.0], [-2.6, -4.4], [1.7, -4.8], [4.9, -1.3], [3.7, 2.8], [-0.5, 4.1], [-4.0, 2.5]],
      [[-4.2, 0.5], [-3.3, -3.6], [0.9, -4.6], [4.5, -2.1], [4.6, 1.9], [0.7, 3.8], [-3.0, 2.9]],
      [[-3.8, -2.2], [0.3, -4.5], [4.1, -2.7], [4.7, 1.3], [1.5, 4.0], [-3.4, 2.7], [-4.6, -0.3]],
      [[-5.2, -0.4], [-2.1, -4.8], [2.4, -3.9], [5.1, 0.4], [2.8, 3.7], [-1.8, 4.2], [-4.5, 2.1]],
    ],
    // Orbiting rocks around casting ring: [baseAngle, rx, ry, scale, tilt, seed].
    castRocks: [
      [0.3, 18, 22, 0.68, 0.4, 1],
      [1.4, 22, 26, 0.52, -0.6, 2],
      [2.3, 15, 19, 0.62, 0.9, 3],
      [3.3, 21, 24, 0.74, -0.3, 0],
      [4.2, 16, 20, 0.48, 1.1, 2],
      [5.1, 23, 25, 0.58, -0.9, 1],
      [5.9, 14, 17, 0.44, 0.2, 3],
    ],
    // Asymmetric jagged stone crag burst at impact: [ox, oy, h, w, angle, seed].
    crags: [
      { ox: 4, oy: 12, h: 42, w: 9.5, angle: 0.22, seed: 11 },
      { ox: -8, oy: 10, h: 34, w: 8.2, angle: -0.42, seed: 23 },
      { ox: 11, oy: 4, h: 31, w: 7.4, angle: 0.78, seed: 37 },
      { ox: -10, oy: -2, h: 26, w: 6.5, angle: -0.96, seed: 41 },
      { ox: 7, oy: -8, h: 24, w: 6.2, angle: 0.48, seed: 53 },
      { ox: -2, oy: 16, h: 22, w: 6.8, angle: -0.14, seed: 67 },
      { ox: 16, oy: 14, h: 20, w: 5.8, angle: 1.05, seed: 79 },
      { ox: -15, oy: 13, h: 18, w: 5.4, angle: -1.12, seed: 89 },
    ],
    // Asymmetric heavy boulder debris: [angle, dist, size, rotSpeed, seed].
    boulders: [
      [-0.35, 34, 1.38, 1.8, 0],
      [-1.18, 42, 1.12, -2.4, 3],
      [0.42, 30, 1.04, 2.7, 1],
      [-2.15, 36, 0.92, -2.1, 2],
      [1.05, 28, 0.88, 3.1, 1],
      [-0.75, 48, 0.82, 2.2, 2],
      [-1.72, 46, 0.76, -2.9, 0],
      [0.12, 52, 0.72, 3.4, 3],
      [-2.62, 32, 0.68, -2.5, 1],
      [1.78, 25, 0.64, -1.9, 2],
      [-0.12, 24, 0.96, 1.5, 3],
      [-1.45, 30, 0.78, 2.6, 0],
    ],
  };

  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = n => { const t = clamp(n); return t * t * (3 - 2 * t); };
  const softScale = s => (s <= 2 ? s : 2 + (s - 2) * 0.35);
  const rnd = (a, b = 0) => {
    const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };

  function poly(g, pts, fill, alpha = 1) {
    if (alpha <= 0.005) return;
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
    if (alpha <= 0.005 || width <= 0.05) return;
    g.save();
    g.globalAlpha *= alpha;
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) g.moveTo(pts[i][0], pts[i][1]);
      else g.lineTo(pts[i][0], pts[i][1]);
    }
    if (closed) g.closePath();
    g.lineJoin = 'miter';
    g.lineCap = 'round';
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
    g.restore();
  }

  function radialGlow(g, cx, cy, rx, ry, innerColor, midColor, outerColor, alpha = 1) {
    if (alpha <= 0.005 || rx <= 0.5 || ry <= 0.5) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(cx, cy);
    g.scale(rx, ry);
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.42, midColor);
    grad.addColorStop(1, outerColor + '00');
    g.fillStyle = grad;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }

  function dustCloud(g, cx, cy, rx, ry, c, alpha) {
    if (alpha <= 0.01 || rx <= 0.5 || ry <= 0.5) return;
    radialGlow(g, cx, cy, rx, ry, c.dustLight + 'cc', c.dust + '88', c.umber, alpha);
  }

  function heavyRock(g, x, y, s, angle, c, shapeList, seed = 0, ink = 1) {
    if (s <= 0.05) return;
    const pts = shapeList[Math.abs(seed) % shapeList.length];
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(s, s);
    if (ink > 0) {
      strokePts(g, pts, c.ink, Math.max(0.9, ink * 1.45 / Math.max(0.45, s)), 1, true);
    }
    poly(g, pts, c.earth);
    poly(g, [pts[0], pts[1], pts[2], [0.5, -0.5], [-1.8, 0.4]], c.sand);
    poly(g, [pts[1], pts[2], [0.5, -0.5]], c.gold);
    poly(g, [[0.5, -0.5], pts[3], pts[4], pts[5], [-1.8, 0.4]], c.umber);
    strokePts(g, [pts[1], pts[2], [0.5, -0.5]], c.pale, 0.72);
    strokePts(g, [[-1.6, 0.4], [0.4, 1.3], [2.2, 2.4]], c.ink, 0.65);
    g.restore();
  }

  function cragPillar(g, x, y, h, w, angle, c, seed, ink = 1) {
    if (h < 1.2 || w < 0.8) return;
    const j = i => rnd(i, seed);
    const pts = [
      [-w * 0.68, 0],
      [-w * (0.86 + 0.12 * j(1)), -h * 0.24],
      [-w * 0.66, -h * 0.52],
      [-w * 0.92, -h * 0.58],
      [-w * 0.34, -h * 0.82],
      [w * 0.16, -h],
      [w * 0.50, -h * 0.84],
      [w * 0.64, -h * 0.56],
      [w * 0.92, -h * 0.38],
      [w * 0.62, -h * 0.16],
      [w * 0.44, 0],
    ];
    const spine = [w * 0.05, -h * 0.44];
    const hi = [w * 0.08, -h * 0.76];
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    if (ink > 0) strokePts(g, pts, c.ink, Math.max(0.9, ink * 1.4), 1, true);
    poly(g, pts, c.earth);
    poly(g, [pts[0], pts[1], pts[2], spine], c.ochre);
    poly(g, [pts[2], pts[3], pts[4], hi, spine], c.sand);
    poly(g, [pts[4], pts[5], hi], c.gold);
    poly(g, [pts[5], pts[6], pts[7], spine, hi], c.dark);
    poly(g, [pts[7], pts[8], pts[9], pts[10], spine], c.umber);
    strokePts(g, [pts[3], pts[4], pts[5], pts[6]], c.pale, 0.75, 0.9);
    strokePts(g, [pts[5], hi, spine], c.gold, 0.65, 0.75);
    strokePts(g, [[0, 0], [-w * 0.12, -h * 0.14], [w * 0.10, -h * 0.24], [-w * 0.04, -h * 0.36]], c.pale, 0.85, 0.88);
    g.restore();
  }

  function starFlare(g, x, y, rx, ry, c, alpha = 1) {
    if (alpha <= 0.01 || rx <= 0.5) return;
    poly(g, [
      [x - rx, y], [x - rx * 0.14, y - ry * 0.18],
      [x, y - ry], [x + rx * 0.14, y - ry * 0.18],
      [x + rx, y], [x + rx * 0.14, y + ry * 0.18],
      [x, y + ry], [x - rx * 0.14, y + ry * 0.18],
    ], c.white, alpha);
  }

  function magicRings(g, cx, cy, rx, ry, u, c, alpha, widthMul = 1) {
    if (alpha <= 0.01 || rx <= 0.5 || ry <= 0.5) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(cx, cy);

    // Outer amber ring + inner pale ring facing the target.
    g.strokeStyle = c.amber;
    g.lineWidth = Math.max(0.8, 1.5 * widthMul);
    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = c.gold;
    g.lineWidth = Math.max(0.6, 1.0 * widthMul);
    g.beginPath();
    g.ellipse(0, 0, rx * 0.74, ry * 0.74, 0, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = c.pale;
    g.lineWidth = Math.max(0.5, 0.75 * widthMul);
    g.beginPath();
    g.ellipse(0, 0, rx * 0.52, ry * 0.52, 0, 0, Math.PI * 2);
    g.stroke();

    // Rotating seismic rune ticks along ring.
    const ticks = 12;
    for (let i = 0; i < ticks; i++) {
      const a = i * (Math.PI * 2 / ticks) + u * 3.4;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      strokePts(g, [
        [ca * rx * 0.79, sa * ry * 0.79],
        [ca * rx * 0.94, sa * ry * 0.94],
      ], i % 2 === 0 ? c.white : c.gold, Math.max(0.7, 0.9 * widthMul), 0.9);
    }
    g.restore();
  }

  function energyArcs(g, cx, cy, rx, ry, u, c, alpha) {
    if (alpha <= 0.01) return;
    g.save();
    g.globalAlpha *= alpha;
    for (let i = 0; i < 3; i++) {
      const base = i * (Math.PI * 2 / 3) - u * 5.2;
      const span = 1.65;
      const pts = [];
      for (let s = 0; s <= 10; s++) {
        const a = base + (s / 10) * span;
        const rMod = 0.92 + 0.14 * Math.sin(s * 0.9 + u * 9 + i);
        pts.push([cx + Math.cos(a) * rx * rMod, cy + Math.sin(a) * ry * rMod]);
      }
      strokePts(g, pts, c.amber, 2.0, 0.65);
      strokePts(g, pts, c.pale, 0.9, 0.9);
    }
    g.restore();
  }

  function drawBeamCore(g, len, halfW, u, reach, ink, trailFactor, seed, c) {
    if (len <= 1 || halfW <= 0.05) return;

    // 1. Soft earthy dust wake behind the beam (no ink outline).
    const dustCount = Math.max(5, Math.round(10 * reach * Math.max(0.6, trailFactor)));
    for (let i = 0; i < dustCount; i++) {
      const f = (i + 0.3) / dustCount;
      const bx = f * len;
      const drift = Math.sin(u * 11 + i * 1.9 + seed) * (halfW * 0.9 + 3);
      const rx = 10 + 7 * rnd(i, seed + 5);
      const ry = halfW * 1.35 + 3.5;
      dustCloud(g, bx, drift, rx, ry, c, 0.34 * (1 - 0.3 * f));
    }

    // 2. Warm outer seismic glow envelope.
    const envSteps = 20;
    const topPts = [];
    const botPts = [];
    for (let i = 0; i <= envSteps; i++) {
      const f = i / envSteps;
      const bx = f * len;
      const pinch = f < 0.08 ? 0.55 + (f / 0.08) * 0.65 : (f > 0.90 ? 1.15 - (f - 0.90) * 1.5 : 1.0);
      const ripple = 1 + 0.18 * Math.sin(f * 22 - u * 26 + seed * 0.3);
      const w = halfW * pinch * ripple;
      topPts.push([bx, -w]);
      botPts.unshift([bx, w]);
    }
    const sheath = topPts.concat(botPts);
    if (ink > 0) strokePts(g, sheath, c.ink, Math.max(0.9, ink * 1.4), 0.78, true);
    poly(g, sheath, c.umber, 0.85);

    // 3. Rock-ribbed earth/ochre energy stream inside the sheath.
    const ribPtsTop = [];
    const ribPtsBot = [];
    for (let i = 0; i <= envSteps; i++) {
      const f = i / envSteps;
      const bx = f * len;
      const w = halfW * 0.74 * (1 + 0.14 * Math.cos(f * 18 - u * 28));
      ribPtsTop.push([bx, -w]);
      ribPtsBot.unshift([bx, w]);
    }
    poly(g, ribPtsTop.concat(ribPtsBot), c.ochre, 0.92);

    // Streaming chevron stone ribs moving forward along the beam.
    const ribCount = Math.max(4, Math.round(len / 14 * Math.max(0.7, trailFactor)));
    for (let i = 0; i < ribCount; i++) {
      const f = (i / ribCount + u * 2.2) % 1;
      const bx = f * (len - 6) + 3;
      const rw = halfW * (0.62 + 0.25 * Math.sin(f * Math.PI));
      poly(g, [
        [bx - 4.5, -rw],
        [bx + 1.5, -rw * 0.45],
        [bx + 4.0, 0],
        [bx + 1.5, rw * 0.45],
        [bx - 4.5, rw],
        [bx - 1.5, 0],
      ], i % 2 === 0 ? c.dark : c.sand, 0.72);
    }

    // 4. Weaving golden seismic filaments braiding around the shaft.
    for (let s = 0; s < 2; s++) {
      const phase = s * Math.PI;
      const pts = [];
      for (let i = 0; i <= 26; i++) {
        const f = i / 26;
        const bx = f * len;
        const amp = halfW * (0.65 + 0.45 * Math.sin(f * Math.PI));
        const by = Math.sin(f * 19 - u * 30 + phase) * amp;
        pts.push([bx, by]);
      }
      strokePts(g, pts, c.amber, Math.max(1.2, halfW * 0.42), 0.75);
      strokePts(g, pts, c.pale, Math.max(0.6, halfW * 0.18), 0.95);
    }

    // 5. Incandescent golden-white beam core.
    const coreTop = [];
    const coreBot = [];
    for (let i = 0; i <= 16; i++) {
      const f = i / 16;
      const bx = f * len;
      const cw = Math.max(1.2, halfW * 0.42 * (1 + 0.10 * Math.sin(f * 26 - u * 34)));
      coreTop.push([bx, -cw]);
      coreBot.unshift([bx, cw]);
    }
    poly(g, coreTop.concat(coreBot), c.gold, 0.96);

    const innerTop = [];
    const innerBot = [];
    for (let i = 0; i <= 16; i++) {
      const f = i / 16;
      const bx = f * len;
      const iw = Math.max(0.6, halfW * 0.20 * (0.9 + 0.15 * Math.sin(f * 32 - u * 36)));
      innerTop.push([bx, -iw]);
      innerBot.unshift([bx, iw]);
    }
    poly(g, innerTop.concat(innerBot), c.white, 0.98);
  }

  function casting(g, { u, scale, settings, geometry: shape, material: c, start }) {
    if (u <= 0) return;
    const sx = start?.x ?? 76;
    const sy = start?.y ?? 120;
    const sz = softScale(scale ?? 1);
    const widthMul = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const seed = settings.seed ?? 42;
    const appear = ease(u * 4.5);
    const charge = ease(u);
    const tighten = 1 - 0.24 * ease((u - 0.55) / 0.45);
    const ringRy = (15 + 11 * charge) * tighten;
    const ringRx = ringRy * 0.44;

    g.globalAlpha *= (settings.alpha ?? 1) * appear;
    g.translate(sx, sy);
    g.scale(sz, sz);

    // 1. Soft earthy dust swirl gathering inward at the muzzle.
    for (let i = 0; i < 6; i++) {
      const a = i * (Math.PI / 3) - u * 3.8 + rnd(i, seed) * 0.5;
      const dist = (22 - 11 * charge) * (0.7 + 0.35 * rnd(i, seed + 2));
      dustCloud(g, Math.cos(a) * dist * 0.65, Math.sin(a) * dist, 9 * appear, 6.5 * appear, c, 0.34);
    }

    // 2. Back orbiting rock chunks (behind the core and rings).
    const rockCount = Math.min(shape.castRocks.length, Math.max(3, Math.round(7 * (settings.trail ?? 1))));
    const frontRocks = [];
    for (let i = 0; i < rockCount; i++) {
      const [baseA, rx, ry, rs, tilt, rSeed] = shape.castRocks[i];
      const ang = baseA + u * 5.2;
      const px = Math.cos(ang) * rx * 0.58 * tighten;
      const py = Math.sin(ang) * ry * tighten;
      const item = [px, py, rs * (0.55 + 0.45 * charge), tilt + u * 3.4, rSeed + seed];
      if (Math.cos(ang) < 0) {
        heavyRock(g, item[0], item[1], item[2], item[3], c, shape.rockShapes, item[4], ink);
      } else {
        frontRocks.push(item);
      }
    }

    // 3. Golden-amber aura + concentric vertical casting rings + swirling energy arcs.
    radialGlow(g, 0, 0, ringRx * 2.1, ringRy * 1.4, c.white, c.amber, c.umber, 0.52 * appear);
    magicRings(g, 0, 0, ringRx, ringRy, u, c, appear * 0.92, widthMul);
    energyArcs(g, 0, 0, ringRx * 1.28, ringRy * 1.15, u, c, appear * 0.9);

    // 4. Gathering golden-white seismic core at muzzle.
    const coreR = (3.5 + 4.5 * charge) * Math.max(0.75, widthMul * 0.85);
    radialGlow(g, 0, 0, coreR * 2.4, coreR * 2.4, c.white, c.gold, c.amber, 0.92);
    poly(g, [
      [-coreR * 0.65, 0], [0, -coreR * 0.85], [coreR * 0.65, 0], [0, coreR * 0.85],
    ], c.white, 0.96);
    starFlare(g, 0, 0, coreR * (1.8 + 1.4 * Math.pow(charge, 2)), coreR * (2.2 + 1.6 * Math.pow(charge, 2)), c, 0.95);

    // 5. Front orbiting faceted rock chunks (in front of rings).
    for (const item of frontRocks) {
      heavyRock(g, item[0], item[1], item[2], item[3], c, shape.rockShapes, item[4], ink);
    }
  }

  function projectile(g, { x, y, u, scale, settings, geometry: shape, material: c, start, targets }) {
    const sx = start?.x ?? 76;
    const sy = start?.y ?? 120;
    const target = targets?.[0] ?? { x: x ?? 240, y: y ?? 120, width: 26 };
    const tx = target.x ?? 240;
    const ty = target.y ?? 120;
    const dx = tx - sx;
    const dy = ty - sy;
    const dist = Math.max(4, Math.hypot(dx, dy));
    const ang = Math.atan2(dy, dx);

    const sz = softScale(scale ?? 1);
    const widthMul = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const trailFactor = settings.trail ?? 1;
    const seed = settings.seed ?? 42;

    const reach = ease(u / 0.16);
    const len = dist * reach;
    const pulse = 1 + 0.12 * Math.sin(u * 28);
    const halfW = (6.4 * pulse + 2.2 * Math.sin(clamp(u / 0.25) * Math.PI)) * sz * widthMul;

    g.globalAlpha *= settings.alpha ?? 1;

    g.save();
    g.translate(sx, sy);
    g.rotate(ang);

    // 1. Multi-layered beam body (dust wake, ink sheath, rock-ribbed stream, weaving filaments, hot core).
    drawBeamCore(g, len, halfW, u, reach, ink, trailFactor, seed, c);

    // 2. Muzzle magic ring & explosive release starburst at start.
    const releaseFlare = 1 + 0.85 * (1 - ease(u / 0.45));
    const ringR = 16 * sz * (0.9 + 0.2 * Math.sin(u * 14));
    radialGlow(g, 0, 0, 14 * sz * releaseFlare, 18 * sz * releaseFlare, c.white, c.gold, c.amber, 0.78);
    magicRings(g, -2 * sz, 0, ringR * 0.42, ringR, u + 1.2, c, 0.72 * (1 - 0.35 * u), widthMul);
    starFlare(g, 0, 0, 22 * sz * releaseFlare, 16 * sz * releaseFlare, c, 0.94);

    // 3. Crisp-outlined orbiting rock chunks separated above & below the dust wake.
    const rockCount = Math.max(3, Math.round(8 * trailFactor));
    for (let i = 0; i < rockCount; i++) {
      const f = (rnd(i, seed + 7) + u * 1.85) % 1;
      const rx = f * len;
      if (rx < 6 || rx > len - 3) continue;
      const side = i % 2 === 0 ? -1 : 1;
      const orbitY = side * (halfW * 1.15 + (4.5 + 6.5 * rnd(i, seed + 13)) * sz);
      const waveY = Math.sin(f * 10 - u * 18 + i) * 2.2 * sz;
      const rs = (0.42 + 0.36 * rnd(i, seed + 19)) * Math.min(1.8, sz * 0.85);
      heavyRock(g, rx, orbitY + waveY, rs, i * 1.7 + u * 6.5, c, shape.rockShapes, i + seed, ink);
    }

    // 4. Seismic rock contact flare & splinters at targets[0] once the beam lands.
    if (reach > 0.78) {
      const hitStrength = ease((reach - 0.78) / 0.22);
      const cx = len;
      radialGlow(g, cx, 0, 16 * sz * hitStrength, 19 * sz * hitStrength, c.white, c.gold, c.ochre, 0.88);
      starFlare(g, cx, 0, 14 * sz * hitStrength, 18 * sz * hitStrength, c, 0.92);
      for (let i = 0; i < 4; i++) {
        const sa = -1.1 + i * 0.72;
        const sr = (7 + 8 * ((u * 2.5 + i * 0.27) % 1)) * sz;
        heavyRock(
          g,
          cx + Math.cos(sa) * sr * 0.6,
          Math.sin(sa) * sr,
          0.38 * sz * hitStrength,
          sa + u * 5,
          c,
          shape.rockShapes,
          i + seed + 3,
          ink
        );
      }
    }

    g.restore();
  }

  function impact(g, { x, y, u, scale, settings, geometry: shape, material: c, start, targets }) {
    const dur = Math.max(0.2, settings.impactDuration ?? 1);
    const t = u / dur;
    if (t < 0 || t >= 1) return;

    const sx = start?.x ?? 76;
    const sy = start?.y ?? 120;
    const target = targets?.[0] ?? { x: x ?? 240, y: y ?? 120, width: 26 };
    const tx = target.x ?? 240;
    const ty = target.y ?? 120;
    const sz = softScale(scale ?? 1);
    const impactSize = sz * (settings.impact ?? 1);
    const widthMul = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const seed = settings.seed ?? 42;
    const alpha = settings.alpha ?? 1;

    g.globalAlpha *= alpha;

    // 1. Collapsing beam trail on early u (t < 0.24) for seamless transition from projectile.
    if (t < 0.24) {
      const collapse = 1 - ease(t / 0.24);
      const tailFrac = ease(t / 0.24) * 0.72;
      const bx = lerp(sx, tx, tailFrac);
      const by = lerp(sy, ty, tailFrac);
      const remDx = tx - bx;
      const remDy = ty - by;
      const remLen = Math.hypot(remDx, remDy);
      if (remLen > 2) {
        g.save();
        g.translate(bx, by);
        g.rotate(Math.atan2(remDy, remDx));
        g.globalAlpha *= collapse;
        drawBeamCore(g, remLen, 5.8 * sz * widthMul * collapse, 1 + t * 2, 1, ink, 0.5, seed, c);
        g.restore();
      }
    }

    const grow = ease(t / 0.22);
    const settle = ease((t - 0.34) / 0.55);
    const fade = 1 - ease((t - 0.62) / 0.38);
    const dustFade = Math.sin(Math.PI * clamp(t * 1.04));

    g.save();
    g.translate(tx, ty);
    g.scale(impactSize, impactSize);
    g.globalAlpha *= fade;

    // 2. Warm earthy dust clouds expanding & drifting outward/upward into dissipation.
    const dustCount = 8;
    for (let i = 0; i < dustCount; i++) {
      const ang = -Math.PI * 0.85 + (i / (dustCount - 1)) * Math.PI * 1.05;
      const drift = ease((t - 0.08) / 0.92);
      const distR = (10 + 26 * drift) * (0.65 + 0.45 * rnd(i, seed + 1));
      const dx = Math.cos(ang) * distR + drift * 6;
      const dy = Math.sin(ang) * distR * 0.72 - drift * 8 + 5;
      const rx = (11 + 8 * rnd(i, seed + 4)) * (0.65 + 0.65 * drift);
      const ry = (8 + 6 * rnd(i, seed + 7)) * (0.65 + 0.55 * drift);
      dustCloud(g, dx, dy, rx, ry, c, 0.46 * dustFade);
    }

    // 3. Ground/base golden fissure shockwave & cracks below chest impact.
    const groundOffY = 24;
    const shockR = (14 + 26 * grow + 8 * settle);
    if (t < 0.75) {
      const fAlpha = (1 - ease(t / 0.75)) * 0.9;
      g.save();
      g.globalAlpha *= fAlpha;
      g.strokeStyle = c.gold;
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(0, groundOffY, shockR, shockR * 0.24, 0, 0, Math.PI * 2);
      g.stroke();
      for (let i = 0; i < 9; i++) {
        const a = i * (Math.PI * 2 / 9) + (rnd(i, seed + 8) - 0.5) * 0.32;
        const len = shockR * (0.65 + 0.45 * rnd(i, seed + 12));
        strokePts(g, [
          [0, groundOffY],
          [Math.cos(a) * len * 0.42, groundOffY + Math.sin(a) * len * 0.11],
          [Math.cos(a + 0.14) * len * 0.74, groundOffY + Math.sin(a + 0.14) * len * 0.18],
          [Math.cos(a) * len, groundOffY + Math.sin(a) * len * 0.23],
        ], i % 2 === 0 ? c.pale : c.amber, 0.9, 0.88);
      }
      g.restore();
    }

    // 4. Golden-white blast core & piercing radial fissure rays (peaking on impact, fading cleanly).
    if (t < 0.68) {
      const blastAlpha = 1 - ease(t / 0.68);
      radialGlow(g, 0, 0, 26 * grow, 26 * grow, c.white, c.gold, c.amber, 0.9 * blastAlpha);
      for (let i = 0; i < 7; i++) {
        const ra = -2.2 + i * 0.68 + (rnd(i, seed + 15) - 0.5) * 0.22;
        const rLen = (24 + 20 * rnd(i, seed + 21)) * grow;
        g.save();
        g.rotate(ra);
        poly(g, [[0, 0], [-2.4, -rLen * 0.32], [0, -rLen], [2.4, -rLen * 0.28]], i % 2 === 0 ? c.white : c.pale, blastAlpha * 0.88);
        g.restore();
      }
      starFlare(g, 0, 0, 18 * grow, 22 * grow, c, blastAlpha);
    }

    // 5. Asymmetric jagged stone crag burst erupting outward & sinking/shattering.
    const cragScale = grow * (1 - 0.78 * settle);
    if (cragScale > 0.05) {
      for (const crag of shape.crags) {
        const ch = crag.h * cragScale;
        const cw = crag.w * grow;
        cragPillar(g, crag.ox * grow, crag.oy * grow, ch, cw, crag.angle, c, crag.seed + seed, ink);
      }
    }

    // 6. Heavy outlined rock boulders blasting outward on asymmetric arcs.
    const boulderCount = Math.min(shape.boulders.length, Math.max(4, Math.round((settings.particles ?? 18) * 0.65)));
    for (let i = 0; i < boulderCount; i++) {
      const [ang, distMax, bSize, rotSpd, bSeed] = shape.boulders[i];
      const flight = clamp(t * 1.15);
      const radial = distMax * ease(flight * 1.15);
      const bx = Math.cos(ang) * radial;
      const by = Math.sin(ang) * radial + flight * flight * 18;
      const shrink = 1 - 0.35 * ease((t - 0.55) / 0.45);
      heavyRock(g, bx, by, bSize * shrink * 0.78, i * 1.1 + t * rotSpd, c, shape.rockShapes, bSeed + seed, ink);
    }

    // 7. Rising golden seismic embers & dust motes during dissipation.
    const sparkCount = Math.max(4, Math.round((settings.particles ?? 18) * 0.55));
    for (let i = 0; i < sparkCount; i++) {
      const life = (t * 0.9 + rnd(i, seed + 30) * 0.35);
      if (life >= 1) continue;
      const sxp = (rnd(i, seed + 31) - 0.45) * 44 * (0.4 + life * 0.9);
      const syp = 10 - (14 + 34 * rnd(i, seed + 32)) * ease(life);
      const szp = (1 - life) * 1.6;
      if (szp > 0.25) {
        poly(g, [[sxp - szp, syp], [sxp, syp - szp], [sxp + szp, syp], [sxp, syp + szp]], i % 2 === 0 ? c.white : c.gold, 0.85 * (1 - life));
      }
    }

    g.restore();
  }

  registerVfxOverride('earth_beam', { geometry, material, casting, projectile, impact });
})();
