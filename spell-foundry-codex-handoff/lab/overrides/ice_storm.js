// ice_storm — procedural Canvas 2D VFX override authored from lab/references/ice_storm/sheet.png and hero.jpg.
(() => {
  const material = {
    ink: '#0b1e42',
    abyss: '#102b56',
    sapphire: '#184780',
    cobalt: '#235b9e',
    royal: '#337fc0',
    frost: '#489bd4',
    cyan: '#6fc3ec',
    sky: '#9addf9',
    pale: '#c1edff',
    ice: '#e3faff',
    white: '#ffffff',
    mist: '#7ab4e6',
    mistPale: '#bfe6ff',
    wardDeep: '#37235f',
    wardMid: '#8356ad',
    wardLight: '#c0a0f0',
    wardRim: '#e7d5ff',
    wardCore: '#f5ebff',
  };

  const geometry = {
    // Faceted diamond & elongated crystal shard silhouettes (tip pointing -y)
    diamond: [
      [0, -5.2], [2.8, -0.7], [0, 5.2], [-2.8, 0.7],
    ],
    shardLong: [
      [0, -6.4], [2.4, -1.1], [1.3, 4.9], [-1.5, 5.3], [-2.4, -0.5],
    ],
    // Orbiting chips around casting / projectile vortex seed: [angleOffset, dist, scale, speed, variant]
    vortexChips: [
      [0.25, 16.5, 0.56, 1.25, 0],
      [1.35, 19.5, 0.48, 1.00, 1],
      [2.45, 15.0, 0.54, 1.32, 0],
      [3.65, 20.5, 0.44, 0.92, 1],
      [4.75, 17.5, 0.58, 1.15, 0],
      [5.65, 14.0, 0.42, 1.38, 1],
    ],
    // Helical frost-wind ribbons wrapping the main blizzard funnel: [phase, widthMul, speedMul, toneIndex]
    tornadoRibbons: [
      { phase: 0.0, widthMul: 1.05, speedMul: 1.0, bright: true },
      { phase: Math.PI * 0.52, widthMul: 0.90, speedMul: 1.08, bright: false },
      { phase: Math.PI * 1.02, widthMul: 1.02, speedMul: 0.96, bright: true },
      { phase: Math.PI * 1.54, widthMul: 0.85, speedMul: 1.12, bright: false },
    ],
    // Orbiting diamond shards along the blizzard tornado exterior: [heightFrac, phase, radMul, scale, speed, variant]
    orbitShards: [
      { h: 0.16, phase: 0.3, radMul: 1.32, scale: 0.66, speed: 1.25, variant: 1 },
      { h: 0.24, phase: 2.1, radMul: 1.28, scale: 0.72, speed: 1.15, variant: 0 },
      { h: 0.34, phase: 4.0, radMul: 1.24, scale: 0.62, speed: 1.30, variant: 1 },
      { h: 0.44, phase: 1.1, radMul: 1.20, scale: 0.68, speed: 1.18, variant: 0 },
      { h: 0.55, phase: 3.3, radMul: 1.18, scale: 0.58, speed: 1.28, variant: 1 },
      { h: 0.66, phase: 5.2, radMul: 1.16, scale: 0.64, speed: 1.10, variant: 0 },
      { h: 0.76, phase: 0.8, radMul: 1.14, scale: 0.52, speed: 1.22, variant: 1 },
      { h: 0.88, phase: 2.8, radMul: 1.12, scale: 0.56, speed: 1.05, variant: 0 },
    ],
    // Crystalline snowflakes caught in the blizzard wind
    snowflakes: [
      { h: 0.32, phase: 0.7, radMul: 0.92, size: 3.1, speed: 1.1 },
      { h: 0.52, phase: 2.4, radMul: 0.96, size: 3.6, speed: 0.95 },
      { h: 0.68, phase: 4.2, radMul: 0.94, size: 2.8, speed: 1.15 },
      { h: 0.82, phase: 1.5, radMul: 0.98, size: 3.4, speed: 1.02 },
      { h: 0.44, phase: 5.1, radMul: 1.04, size: 2.5, speed: 1.22 },
      { h: 0.74, phase: 3.6, radMul: 1.06, size: 2.7, speed: 0.92 },
    ],
    // Radial faceted ice crystal spike crown erupting around tornado base (Sheet frames 8-11)
    crownSpikes: [
      { ox: -1.5, a: -1.64, len: 39, w: 6.0, layer: 2 },
      { ox: 2.0,  a: -1.36, len: 41, w: 6.2, layer: 2 },
      { ox: -5.0, a: -1.94, len: 34, w: 5.4, layer: 1 },
      { ox: 5.5,  a: -1.08, len: 36, w: 5.5, layer: 1 },
      { ox: -9.5, a: -2.26, len: 27, w: 4.7, layer: 1 },
      { ox: 9.5,  a: -0.78, len: 28, w: 4.8, layer: 1 },
      { ox: -13.5, a: -2.56, len: 21, w: 4.1, layer: 0 },
      { ox: 13.5,  a: -0.48, len: 22, w: 4.1, layer: 0 },
      { ox: -17.0, a: -2.84, len: 14, w: 3.3, layer: 0 },
      { ox: 17.0,  a: -0.22, len: 15, w: 3.4, layer: 0 },
      { ox: -3.0, a: -1.78, len: 23, w: 4.4, layer: 3 },
      { ox: 0.5,  a: -1.52, len: 26, w: 4.6, layer: 3 },
      { ox: 3.8,  a: -1.24, len: 22, w: 4.2, layer: 3 },
    ],
    // Compact per-target crystal spike cluster for secondary / main target ground hits
    targetHitSpikes: [
      { ox: -1.0, a: -1.68, len: 26, w: 4.4, layer: 2 },
      { ox: 1.5,  a: -1.32, len: 28, w: 4.6, layer: 2 },
      { ox: -4.5, a: -2.06, len: 20, w: 3.8, layer: 1 },
      { ox: 4.5,  a: -0.96, len: 21, w: 3.9, layer: 1 },
      { ox: -8.0, a: -2.44, len: 14, w: 3.2, layer: 0 },
      { ox: 8.0,  a: -0.60, len: 14, w: 3.2, layer: 0 },
    ],
    // Curling frost-mist plumes ringing the tornado base & dissipation blast (Sheet frames 9-12)
    mistCurls: [
      { ox: -22, oy: -4,  dir: -1, rad: 8.8, baseAngle: -2.45, speed: 1.3, seed: 3 },
      { ox: -13, oy: -12, dir: -1, rad: 9.8, baseAngle: -2.05, speed: 1.4, seed: 7 },
      { ox: 13,  oy: -12, dir: 1,  rad: 9.8, baseAngle: -1.08, speed: 1.4, seed: 11 },
      { ox: 22,  oy: -4,  dir: 1,  rad: 8.8, baseAngle: -0.68, speed: 1.3, seed: 19 },
      { ox: -28, oy: -1,  dir: -1, rad: 7.4, baseAngle: -2.75, speed: 1.1, seed: 23 },
      { ox: 28,  oy: -1,  dir: 1,  rad: 7.4, baseAngle: -0.38, speed: 1.1, seed: 31 },
      { ox: -5,  oy: -18, dir: -1, rad: 8.5, baseAngle: -1.78, speed: 1.2, seed: 37 },
      { ox: 6,   oy: -17, dir: 1,  rad: 8.5, baseAngle: -1.34, speed: 1.2, seed: 41 },
    ],
  };

  const GROUND_Y = 146;
  const TAU = Math.PI * 2;
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = n => {
    const t = clamp(n);
    return t * t * (3 - 2 * t);
  };
  const easeOut = n => {
    const t = clamp(n);
    return 1 - (1 - t) * (1 - t);
  };
  const softScale = s => (s <= 2 ? Math.max(0.25, s) : 2 + (s - 2) * 0.35);
  const rnd = (a, b = 0) => {
    const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };

  function poly(g, pts, fill, alpha = 1) {
    if (pts.length < 3 || alpha <= 0.005) return;
    g.save();
    g.globalAlpha *= alpha;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    g.restore();
  }

  function strokePts(g, pts, color, width = 1, alpha = 1, closed = false, join = 'miter') {
    if (pts.length < 2 || alpha <= 0.005 || width <= 0.02) return;
    g.save();
    g.globalAlpha *= alpha;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    if (closed) g.closePath();
    g.lineJoin = join;
    g.lineCap = 'round';
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
    g.restore();
  }

  function radialGlow(g, x, y, rx, ry, innerCol, midCol, outerCol, alpha = 1) {
    if (rx <= 0.2 || ry <= 0.2 || alpha <= 0.005) return;
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    g.globalAlpha *= alpha;
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, innerCol);
    grad.addColorStop(0.42, midCol);
    grad.addColorStop(1, outerCol);
    g.fillStyle = grad;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }

  function starFlare(g, x, y, rx, ry, c, alpha = 1) {
    if (rx <= 0.2 || ry <= 0.2 || alpha <= 0.005) return;
    const ix = Math.max(0.55, rx * 0.16);
    const iy = Math.max(0.55, ry * 0.16);
    poly(g, [
      [x - rx, y], [x - ix, y - iy], [x, y - ry], [x + ix, y - iy],
      [x + rx, y], [x + ix, y + iy], [x, y + ry], [x - ix, y + iy],
    ], c.pale, alpha * 0.78);
    poly(g, [
      [x - rx * 0.62, y], [x - ix * 0.58, y - iy * 0.58], [x, y - ry * 0.62], [x + ix * 0.58, y - iy * 0.58],
      [x + rx * 0.62, y], [x + ix * 0.58, y + iy * 0.58], [x, y + ry * 0.62], [x - ix * 0.58, y + iy * 0.58],
    ], c.white, alpha);
  }

  function drawSnowflake(g, x, y, size, rot, c, alpha = 1) {
    if (size <= 0.6 || alpha <= 0.01) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    g.rotate(rot);
    const lw = Math.max(0.5, size * 0.18);
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      strokePts(g, [[-ca * size, -sa * size], [ca * size, sa * size]], c.ice, lw, 0.92);
      if (size >= 2.1) {
        for (const sgn of [-1, 1]) {
          const bx = ca * size * 0.56 * sgn;
          const by = sa * size * 0.56 * sgn;
          const bLen = size * 0.36;
          strokePts(
            g,
            [
              [bx + Math.cos(a + 0.72) * bLen * sgn, by + Math.sin(a + 0.72) * bLen * sgn],
              [bx, by],
              [bx + Math.cos(a - 0.72) * bLen * sgn, by + Math.sin(a - 0.72) * bLen * sgn],
            ],
            c.white,
            Math.max(0.42, lw * 0.75),
            0.85
          );
        }
      }
    }
    g.fillStyle = c.white;
    g.fillRect(-0.5, -0.5, 1.1, 1.1);
    g.restore();
  }

  function drawDiamondShard(g, x, y, s, angle, c, ink = 1, alpha = 1, variant = 0) {
    if (s <= 0.05 || alpha <= 0.005) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    g.rotate(angle);
    g.scale(s, s);
    if (variant % 2 === 0) {
      const outer = geometry.diamond;
      if (ink > 0) strokePts(g, outer, c.ink, Math.max(0.6, (ink * 0.95) / Math.max(0.45, s)), 0.9, true);
      poly(g, outer, c.cobalt);
      poly(g, [outer[0], outer[2], outer[3]], c.cyan);
      poly(g, [outer[0], [-1.2, -0.4], outer[3]], c.pale);
      poly(g, [outer[0], outer[1], [0.4, 0.2]], c.royal);
      strokePts(g, [[-2.3, 0.4], outer[0], [1.4, -2.5]], c.white, 0.7, 0.9);
    } else {
      const outer = geometry.shardLong;
      if (ink > 0) strokePts(g, outer, c.ink, Math.max(0.6, (ink * 0.95) / Math.max(0.45, s)), 0.9, true);
      poly(g, outer, c.sapphire);
      poly(g, [outer[0], [0.3, 4.9], outer[3], outer[4]], c.frost);
      poly(g, [outer[0], [-0.4, -0.8], outer[4]], c.pale);
      poly(g, [outer[0], outer[1], [0.2, 0.4]], c.cyan);
      strokePts(g, [[-2.0, -0.5], outer[0], [1.5, -2.2]], c.white, 0.65, 0.9);
    }
    g.restore();
  }

  function drawCrystalSpike(g, x, y, angle, len, halfW, c, ink = 1, alpha = 1, seed = 0) {
    if (len <= 0.8 || halfW <= 0.3 || alpha <= 0.005) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    g.rotate(angle);

    const shoulderL = 0.56 + 0.14 * rnd(seed, 3);
    const shoulderR = 0.52 + 0.14 * rnd(seed, 7);
    const ridgeY = (rnd(seed, 11) - 0.5) * halfW * 0.26;
    const midX = len * 0.48;

    const pts = [
      [0, -halfW * 0.62],
      [len * shoulderL, -halfW],
      [len, 0],
      [len * shoulderR, halfW * 0.94],
      [0, halfW * 0.58],
    ];

    if (ink > 0) {
      strokePts(g, pts, c.ink, Math.max(0.65, ink * 1.15), 0.92, true);
    }

    poly(g, pts, c.sapphire);
    poly(g, [[0, -halfW * 0.62], [len * shoulderL, -halfW], [len, 0], [midX, ridgeY], [0, 0]], c.frost);
    poly(g, [[len * shoulderL * 0.7, -halfW * 0.86], [len * shoulderL, -halfW], [len, 0], [midX, ridgeY]], c.sky);
    poly(g, [[0, 0], [midX, ridgeY], [len, 0], [len * shoulderR, halfW * 0.94], [0, halfW * 0.58]], c.cobalt);
    poly(g, [[midX, ridgeY], [len, 0], [len * shoulderR, halfW * 0.94], [len * 0.24, halfW * 0.52]], c.abyss, 0.72);
    poly(g, [[midX * 0.55, ridgeY * 0.5], [len * 0.82, -halfW * 0.36], [len, 0], [midX, ridgeY]], c.pale, 0.88);
    strokePts(g, [[len * shoulderL, -halfW], [len, 0], [midX, ridgeY], [0, 0]], c.ice, 0.72, 0.92);
    strokePts(g, [[len * 0.32, -halfW * 0.42], [len, 0]], c.white, 0.62, 0.92);

    g.restore();
  }

  function drawCurlPlume(g, x, y, rad, dir, rot, c, ink = 1, alpha = 1) {
    if (rad <= 0.8 || alpha <= 0.005) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    g.scale(dir, 1);
    g.rotate(rot);

    const outer = [];
    const inner = [];
    const segs = 12;
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const a = lerp(-Math.PI * 0.15, Math.PI * 1.45, f);
      const rMid = rad * lerp(1.04, 0.35, f);
      const thick = rad * 0.38 * Math.sin(Math.PI * clamp(f * 0.88 + 0.12));
      outer.push([Math.cos(a) * (rMid + thick), Math.sin(a) * (rMid + thick)]);
      inner.push([Math.cos(a) * Math.max(0.7, rMid - thick), Math.sin(a) * Math.max(0.7, rMid - thick)]);
    }
    const pts = outer.concat(inner.reverse());
    if (ink > 0) strokePts(g, pts, c.ink, Math.max(0.55, ink * 0.8), 0.68, true, 'round');
    poly(g, pts, c.royal, 0.84);

    const hiOuter = outer.slice(1, segs - 1);
    const hiInner = [];
    for (let i = 1; i < segs - 1; i++) {
      const f = i / segs;
      const a = lerp(-Math.PI * 0.15, Math.PI * 1.45, f);
      const rMid = rad * lerp(1.04, 0.35, f);
      hiInner.push([Math.cos(a) * rMid, Math.sin(a) * rMid]);
    }
    if (hiOuter.length >= 2) {
      poly(g, hiOuter.concat(hiInner.reverse()), c.sky, 0.8);
      strokePts(g, hiOuter.slice(0, -1), c.ice, Math.max(0.48, rad * 0.09), 0.85, false, 'round');
    }
    g.restore();
  }

  // Perspective snowflake / frost rune magic circle (used upright/tilted in casting and on ground in impact)
  function drawFrostRuneSeal(g, x, y, rx, ry, spin, widthMul, c, alpha = 1, shimmer = 0) {
    if (rx <= 1 || ry <= 0.5 || alpha <= 0.005) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);

    // 1. Soft frosty aura beneath the rune disk
    radialGlow(g, 0, 0, rx * 1.38, ry * 1.45, c.ice + 'bb', c.cyan + '55', c.abyss + '00', 0.82);

    // 2. Translucent sapphire-cobalt disc
    g.save();
    g.globalAlpha *= 0.38;
    g.beginPath();
    g.ellipse(0, 0, rx * 0.96, ry * 0.96, 0, 0, TAU);
    g.fillStyle = c.sapphire;
    g.fill();
    g.restore();

    // 3. Concentric outer & inner rune rings
    const ringDefs = [
      { r: 1.0, col: c.cyan, w: 1.35 * widthMul, a: 0.92 },
      { r: 0.86, col: c.ice, w: 0.9 * widthMul, a: 0.88 },
      { r: 0.64, col: c.sky, w: 0.72 * widthMul, a: 0.72 },
    ];
    for (let i = 0; i < ringDefs.length; i++) {
      const rd = ringDefs[i];
      g.save();
      g.globalAlpha *= rd.a;
      g.beginPath();
      g.ellipse(0, 0, rx * rd.r, ry * rd.r, 0, 0, TAU);
      g.strokeStyle = rd.col;
      g.lineWidth = Math.max(0.55, rd.w);
      g.stroke();
      g.restore();
    }

    // 4. 12-fold perimeter rune ticks & notches
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + spin;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const r0 = i % 2 === 0 ? 0.74 : 0.84;
      const r1 = i % 2 === 0 ? 1.06 : 0.97;
      strokePts(
        g,
        [[ca * rx * r0, sa * ry * r0], [ca * rx * r1, sa * ry * r1]],
        i % 2 === 0 ? c.white : c.sky,
        Math.max(0.5, (i % 2 === 0 ? 0.95 : 0.6) * widthMul),
        0.86
      );
    }

    // 5. Inner 6-fold snowflake rune hexagram
    const hex = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + spin * 0.7;
      const px = Math.cos(a) * rx * 0.76;
      const py = Math.sin(a) * ry * 0.76;
      hex.push([px, py]);
      if (i < 3) {
        const oppA = a + Math.PI;
        strokePts(
          g,
          [[px, py], [Math.cos(oppA) * rx * 0.76, Math.sin(oppA) * ry * 0.76]],
          c.pale,
          Math.max(0.55, 0.78 * widthMul),
          0.78
        );
      }
      // Subtle snowflake chevron near each tip
      const pMidX = Math.cos(a) * rx * 0.54;
      const pMidY = Math.sin(a) * ry * 0.54;
      const b1 = a + 0.45;
      const b2 = a - 0.45;
      strokePts(
        g,
        [
          [Math.cos(b1) * rx * 0.66, Math.sin(b1) * ry * 0.66],
          [pMidX, pMidY],
          [Math.cos(b2) * rx * 0.66, Math.sin(b2) * ry * 0.66],
        ],
        c.ice,
        Math.max(0.45, 0.58 * widthMul),
        0.72
      );
    }
    strokePts(g, hex, c.sky, Math.max(0.5, 0.62 * widthMul), 0.56, true);

    // 6. Optional vertical cold-light pillars rising off the seal (Sheet frame 1)
    if (shimmer > 0.02) {
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU + spin * 0.5;
        const sx = Math.cos(a) * rx * 0.78;
        const sy = Math.sin(a) * ry * 0.78;
        const h = (7 + 9 * (i % 2)) * shimmer;
        const grad = g.createLinearGradient(sx, sy, sx, sy - h);
        grad.addColorStop(0, c.ice + 'bb');
        grad.addColorStop(1, c.cyan + '00');
        g.save();
        g.globalAlpha *= shimmer * 0.72;
        g.fillStyle = grad;
        g.fillRect(sx - 0.8, sy - h, 1.6, h);
        g.restore();
      }
    }

    // 7. Bright central starburst on the seal core
    starFlare(g, 0, 0, rx * 0.34, ry * 0.58, c, 0.92);

    g.restore();
  }

  // Compact spinning frost-vortex seed (used in casting and traveling projectile)
  function drawStormSeed(g, r, spin, widthMul, ink, c, geom) {
    // Deep sapphire core disk
    g.save();
    g.beginPath();
    g.arc(0, 0, r * 0.72, 0, TAU);
    g.fillStyle = c.sapphire;
    g.globalAlpha *= 0.86;
    g.fill();
    g.restore();

    // 4 hooked icy vortex arms spiraling inward
    const armCount = 4;
    for (let i = 0; i < armCount; i++) {
      const baseA = (i / armCount) * TAU - spin;
      const outer = [];
      const inner = [];
      const steps = 11;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const a = baseA + f * 2.25;
        const rMid = r * lerp(0.20, 1.05, Math.pow(f, 0.82));
        const halfThick = r * 0.25 * Math.sin(Math.PI * clamp(f * 0.85 + 0.15)) * (1 - f * 0.22) * Math.sqrt(widthMul);
        outer.push([Math.cos(a) * (rMid + halfThick), Math.sin(a) * (rMid + halfThick)]);
        inner.push([Math.cos(a) * Math.max(0.7, rMid - halfThick), Math.sin(a) * Math.max(0.7, rMid - halfThick)]);
      }
      const armPoly = outer.concat(inner.reverse());
      if (ink > 0) strokePts(g, armPoly, c.ink, Math.max(0.6, ink * 1.0), 0.88, true, 'round');
      poly(g, armPoly, i % 2 === 0 ? c.cobalt : c.royal, 0.95);

      const hiOuter = [];
      const hiInner = [];
      for (let k = 1; k < steps; k++) {
        const f = k / steps;
        const a = baseA + f * 2.25;
        const rMid = r * lerp(0.20, 1.05, Math.pow(f, 0.82));
        const halfThick = r * 0.13 * Math.sin(Math.PI * clamp(f * 0.85 + 0.15));
        hiOuter.push([Math.cos(a) * (rMid + halfThick * 0.25), Math.sin(a) * (rMid + halfThick * 0.25)]);
        hiInner.push([Math.cos(a) * Math.max(0.5, rMid - halfThick * 1.1), Math.sin(a) * Math.max(0.5, rMid - halfThick * 1.1)]);
      }
      poly(g, hiOuter.concat(hiInner.reverse()), c.cyan, 0.92);
      strokePts(g, hiInner.slice().reverse(), c.pale, Math.max(0.5, 0.78 * (r / 12)), 0.9, false, 'round');
    }

    // Inner bright spiral streaks
    for (let i = 0; i < 3; i++) {
      const baseA = (i / 3) * TAU - spin * 1.45 + 0.4;
      const pts = [];
      for (let k = 0; k <= 7; k++) {
        const f = k / 7;
        const a = baseA + f * 1.5;
        const rr = r * lerp(0.14, 0.56, f);
        pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
      }
      strokePts(g, pts, i === 0 ? c.white : c.ice, Math.max(0.65, 1.1 * (r / 12) * widthMul), 0.94, false, 'round');
    }

    // Faceted icy diamond core at the eye of the seed
    radialGlow(g, 0, 0, r * 0.68, r * 0.68, c.white, c.ice + 'dd', c.cyan + '00', 0.95);
    drawDiamondShard(g, 0, 0, Math.max(0.45, (r / 12) * 0.85), -spin * 0.85, c, ink, 0.98, 0);
    starFlare(g, 0, 0, r * 0.52, r * 0.52, c, 0.9);
  }

  // Purple ward barrier ring + deflected ice shards
  function drawWardRing(g, x, y, u, scale, settings, c) {
    const t = clamp(u);
    if (t <= 0 || t >= 1) return;
    const s = settings ?? {};
    const sz = softScale(scale) * clamp(s.impact ?? 1, 0.35, 2.5);
    const ink = s.ink ?? 1;
    const fade = 1 - ease(clamp((t - 0.15) / 0.85));
    const r = (6 + 17 * easeOut(t)) * sz;

    g.save();
    g.globalAlpha *= fade;
    g.translate(x, y);

    radialGlow(g, 0, 0, r * 0.85, r * 1.35, c.wardCore + '88', c.wardMid + '44', c.wardDeep + '00', 0.85);

    g.beginPath();
    g.ellipse(0, 0, r * 0.42, r, 0, 0, TAU);
    g.strokeStyle = c.wardDeep;
    g.lineWidth = Math.max(0.8, 2.2 * sz * (ink > 0 ? 1 : 0.6));
    g.stroke();

    g.beginPath();
    g.ellipse(0, 0, r * 0.42, r, 0, 0, TAU);
    g.strokeStyle = c.wardRim;
    g.lineWidth = Math.max(0.6, 1.35 * sz);
    g.stroke();

    g.beginPath();
    g.ellipse(0, 0, r * 0.27, r * 0.72, 0, 0, TAU);
    g.strokeStyle = c.wardLight;
    g.lineWidth = Math.max(0.5, 0.85 * sz);
    g.stroke();

    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + t * 2.2;
      const sx = Math.cos(a) * r * 0.42;
      const sy = Math.sin(a) * r;
      g.fillStyle = i % 2 === 0 ? c.white : c.wardRim;
      const szPx = Math.max(1, 1.3 * sz);
      g.fillRect(Math.round(sx - szPx * 0.5), Math.round(sy - szPx * 0.5), szPx, szPx);
    }

    for (let i = 0; i < 4; i++) {
      const ang = Math.PI + (i - 1.5) * 0.48;
      const d = (4 + 14 * easeOut(t)) * sz;
      drawDiamondShard(
        g,
        Math.cos(ang) * d * 0.7,
        Math.sin(ang) * d + 5 * t * t * sz,
        0.34 * sz * (1 - 0.35 * t),
        ang + t * 4,
        c,
        ink,
        fade * 0.9,
        i
      );
    }
    g.restore();
  }

  // Casting phase (u=0..1): icy rune circle & condensing frost-crystal vortex seed at start (x=76, y=120)
  function casting(g, { u, scale = 1, settings, material: c, geometry: geom, start }) {
    if (u <= 0) return;
    const s = settings ?? {};
    const alpha = s.alpha ?? 1;
    const widthMul = clamp(s.width ?? 1, 0.35, 3);
    const ink = s.ink ?? 1;
    const seed = s.seed ?? 42;
    const trailMul = clamp(s.trail ?? 1, 0.2, 3);
    const particles = Math.max(2, Math.round(s.particles ?? 18));
    const rotMul = s.rotation ?? 1;

    const sc = softScale(scale);
    const sx0 = start?.x ?? 76;
    const sy0 = start?.y ?? 120;
    const open = easeOut(clamp(u * 2.2));
    const condense = ease(u);
    const pulse = 1 + Math.sin(u * 18) * 0.04;
    const spin = u * 7.6 * rotMul;
    const orbR = 11.5 * lerp(0.52, 1.05, condense) * pulse * Math.sqrt(widthMul);

    g.save();
    g.globalAlpha *= alpha;

    // Subtle ground frost reflection & miniature snowflake seal beneath caster hand on y=146
    drawFrostRuneSeal(g, sx0, GROUND_Y, 17 * sc * open, 4.4 * sc * open, spin * 0.55, widthMul * 0.8, c, 0.58 * open, (1 - condense) * 0.65);

    g.translate(sx0, sy0);
    g.scale(sc, sc);

    // Ambient icy frost halo
    radialGlow(g, 0, 0, orbR * 1.9, orbR * 1.9, c.ice + 'bb', c.cyan + '55', c.abyss + '00', 0.85 * open);

    // Tilted arcane icy rune circle spinning behind the vortex seed
    g.save();
    g.rotate(-0.22);
    drawFrostRuneSeal(g, 0, 0, 14.5 * open * Math.sqrt(widthMul), 18.5 * open, -spin * 0.45, widthMul * 0.78, c, 0.78 * open, 0);
    g.restore();

    // Outer curling frost mist wisps pulling inward
    const wispCount = Math.max(2, Math.round(4 * trailMul));
    for (let i = 0; i < wispCount; i++) {
      const a = (i / wispCount) * TAU + spin * 0.7 + rnd(i, seed) * 0.5;
      const dist = orbR * lerp(1.55, 1.02, condense) * (0.94 + 0.14 * Math.sin(u * 12 + i));
      drawCurlPlume(g, Math.cos(a) * dist, Math.sin(a) * dist, 3.0 * open, 1, a + 1.25, c, ink * 0.65, 0.56 * open);
    }

    // Condensing spinning frost-crystal vortex seed
    drawStormSeed(g, orbR, spin, widthMul, ink, c, geom);

    // Orbiting diamond ice shards + tiny crystalline snowflakes spiraling around seed
    const chipCount = Math.max(3, Math.round(particles * 0.45));
    for (let i = 0; i < chipCount; i++) {
      const spec = geom.vortexChips[i % geom.vortexChips.length];
      const extra = Math.floor(i / geom.vortexChips.length);
      const a = spec[0] - spin * spec[3] + rnd(i, seed + 17) * 0.8;
      const dist = (spec[1] + extra * 3.5) * lerp(1.25, 0.88, condense) * open;
      const cx = Math.cos(a) * dist;
      const cy = Math.sin(a) * dist;
      const shScale = spec[2] * (0.65 + 0.38 * open);
      drawDiamondShard(g, cx, cy, shScale, a + Math.PI * 0.5, c, ink, 0.94 * open, spec[4] + i);
    }

    const flakeCount = Math.max(2, Math.round(particles * 0.22));
    for (let i = 0; i < flakeCount; i++) {
      const a = (i / flakeCount) * TAU + spin * 0.55 + 0.4;
      const dist = (11 + 8 * rnd(i, seed + 29)) * open;
      drawSnowflake(g, Math.cos(a) * dist, Math.sin(a) * dist, 2.2 * open, spin + i, c, 0.82 * open);
    }

    g.restore();
  }

  // Projectile phase (u=0..1): traveling frost-vortex seed moving along (x, y) from start to scene.main
  function projectile(g, { x, y, u, scale = 1, settings, material: c, geometry: geom, scene, start, targets }) {
    const s = settings ?? {};
    const alpha = s.alpha ?? 1;
    const widthMul = clamp(s.width ?? 1, 0.3, 3);
    const ink = s.ink ?? 1;
    const trailMul = clamp(s.trail ?? 1, 0.2, 3);
    const particles = Math.max(2, Math.round(s.particles ?? 18));
    const seed = s.seed ?? 42;
    const rotMul = s.rotation ?? 1;

    const sc = softScale(scale);
    const sx0 = start?.x ?? 76;
    const sy0 = start?.y ?? 120;
    const main = scene?.main ?? targets?.[0] ?? { slot: 2, x: 240, y: 120, ward: false, width: 26 };
    const tx = scene?.contact ? scene.contact(main) : (main.x - (main.ward ? (main.width ?? 26) / 2 - 3 : 0));
    const ty = main.y ?? 120;
    const px = x ?? lerp(sx0, tx, clamp(u));
    const py = y ?? lerp(sy0, ty, clamp(u));

    const ang = Math.atan2(ty - sy0, Math.max(1, tx - sx0));
    const spin = u * 15.0 * rotMul;
    const r = 10.2 * (0.94 + 0.12 * Math.sin(u * 14)) * Math.sqrt(widthMul);
    const wakeLen = (30 + 24 * trailMul) * sc;

    g.save();
    g.globalAlpha *= alpha;

    // Subtle ground frost shimmer tracking underneath the zipping vortex seed
    radialGlow(g, px, GROUND_Y, 15 * sc, 3.8 * sc, c.ice + '99', c.cyan + '44', c.abyss + '00', 0.48);

    // Oriented frame along travel path
    g.translate(px, py);
    g.rotate(ang);
    g.scale(sc, sc);

    // 1. Trailing frost-mist wake ribbon behind seed (along -x in rotated frame)
    const wLen = wakeLen / Math.max(0.4, sc);
    const wH = 9.5 * widthMul;
    radialGlow(g, -wLen * 0.35, 0, wLen * 0.6, wH * 1.1, c.ice + 'aa', c.cyan + '44', c.abyss + '00', 0.68);

    const wakePts = [
      [0, 0],
      [-wLen * 0.24, -wH * 0.72],
      [-wLen * 0.56, -wH * 0.44],
      [-wLen, Math.sin(u * 22) * 2.2],
      [-wLen * 0.58, wH * 0.46],
      [-wLen * 0.24, wH * 0.72],
    ];
    poly(g, wakePts, c.sapphire, 0.52);
    poly(g, [
      [0, 0],
      [-wLen * 0.22, -wH * 0.42],
      [-wLen * 0.72, 0],
      [-wLen * 0.22, wH * 0.42],
    ], c.cyan, 0.62);
    strokePts(g, [[-wLen * 0.78, 0], [-2, 0]], c.ice, Math.max(0.7, 1.35 * widthMul), 0.84);

    // Curling frost-mist plumes streaming backward in the wake
    const mistCount = Math.max(3, Math.round(5 * trailMul));
    for (let i = 0; i < mistCount; i++) {
      const f = (i / mistCount + u * 2.4) % 1;
      const mx = -lerp(6, wLen * 0.92, f);
      const my = (rnd(i, seed + 12) - 0.5) * 12 * (0.4 + 0.6 * f) * widthMul;
      drawCurlPlume(g, mx, my, (3.2 - 1.6 * f) * Math.sqrt(widthMul), -1, -0.5 + f * 1.4, c, ink * 0.6, 0.66 * (1 - f));
    }

    // Trailing diamond shards & snowflakes shedding from the seed
    const trailShards = Math.max(3, Math.round(particles * 0.35));
    for (let i = 0; i < trailShards; i++) {
      const f = (rnd(i, seed + 33) + u * 2.1) % 1;
      const sx = -lerp(7, wLen * 0.98, f);
      const sy = (rnd(i, seed + 35) - 0.5) * 15 * (0.35 + 0.75 * f);
      drawDiamondShard(g, sx, sy, (0.42 - 0.16 * f) * (0.8 + 0.3 * rnd(i, seed + 37)), -spin * 0.6 + i, c, ink, 0.9 * (1 - f * 0.7), i);
    }

    const trailFlakes = Math.max(2, Math.round(particles * 0.18));
    for (let i = 0; i < trailFlakes; i++) {
      const f = (rnd(i, seed + 44) + u * 1.8) % 1;
      drawSnowflake(g, -lerp(9, wLen * 0.88, f), (rnd(i, seed + 46) - 0.5) * 13, 2.3 * (1 - 0.35 * f), spin + i, c, 0.85 * (1 - f));
    }

    // 2. Spinning frost-vortex seed core at (x, y)
    drawStormSeed(g, r, spin, widthMul, ink, c, geom);

    // 3. Tightly orbiting diamond shards around the traveling seed
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU - spin * 1.15;
      const ox = Math.cos(a) * (r * 1.28);
      const oy = Math.sin(a) * (r * 1.05);
      drawDiamondShard(g, ox, oy, 0.46, a + Math.PI * 0.5, c, ink, 0.94, i);
    }

    g.restore();
  }

  // Per-target ground frost crystal spike hit for unwarded targets during impact
  function drawTargetFrostHit(g, tx, t, sc, impactMul, widthMul, ink, particles, seed, c, geom, isMain) {
    const grow = easeOut(clamp((t - 0.04) / 0.24));
    const shatter = ease(clamp((t - 0.68) / 0.32));
    const spikeScale = grow * (1 - 0.88 * shatter) * (isMain ? 1.0 : 0.92);
    const fade = 1 - ease(clamp((t - 0.74) / 0.26));
    if (fade <= 0.01) return;

    const sz = sc * impactMul;
    g.save();
    g.globalAlpha *= fade;
    g.translate(tx, GROUND_Y);
    g.scale(sz, sz);

    // Ground flash & icy frost pool at target foot
    const flash = t < 0.26 ? 1 - t / 0.26 : 0;
    radialGlow(g, 0, -2, 18 * grow, 6 * grow, c.white, c.cyan + 'aa', c.abyss + '00', 0.85);
    if (flash > 0.02) {
      starFlare(g, 0, -4, 10 * flash * widthMul, 14 * flash, c, flash);
    }

    // Faceted ice crystal spike hit erupting under target
    if (spikeScale > 0.04) {
      const ordered = [...geom.targetHitSpikes].sort((a, b) => a.layer - b.layer);
      for (let i = 0; i < ordered.length; i++) {
        const sp = ordered[i];
        const jLen = 0.86 + 0.26 * rnd(i, seed + 61);
        const riseLift = shatter * 6 * (0.4 + rnd(i, seed + 65));
        drawCrystalSpike(
          g,
          sp.ox * spikeScale,
          -riseLift,
          sp.a,
          sp.len * jLen * spikeScale,
          sp.w * spikeScale * Math.sqrt(widthMul),
          c,
          ink,
          isMain ? 0.82 : 0.95,
          seed + i * 7
        );
      }
    }

    // Flying ice chips popping out on shatter (t > 0.65)
    if (t > 0.62) {
      const shT = clamp((t - 0.62) / 0.38);
      const chipCount = Math.max(3, Math.round(particles * 0.28));
      for (let i = 0; i < chipCount; i++) {
        const dir = -Math.PI * (0.14 + 0.72 * rnd(i, seed + 70));
        const dist = (8 + 22 * easeOut(shT)) * (0.7 + 0.5 * rnd(i, seed + 71));
        const sx = Math.cos(dir) * dist;
        const sy = Math.sin(dir) * dist + 14 * shT * shT;
        drawDiamondShard(g, sx, sy, 0.35 * (1 - 0.4 * shT), dir + shT * 4, c, ink, 1 - shT, i);
      }
    }

    g.restore();
  }

  // Draws a helical wind ribbon wrapped on the tapered tornado funnel, split into front/back depth segments
  function drawTornadoRibbonPass(g, backHalf, height, baseR, topR, spreadMul, phase, widthFrac, bright, spin, widthMul, ink, fade, swayAmp, c) {
    const steps = 28;
    const twists = TAU * 2.05;
    const ribbonPts = [];

    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const r = lerp(baseR, topR, Math.pow(f, 0.70)) * spreadMul;
      const cx = Math.sin(f * 3.4 - spin * 0.42) * swayAmp * (0.25 + 0.75 * f);
      const a = f * twists + phase - spin;
      const depth = Math.sin(a); // <0 behind, >=0 in front
      const px = cx + Math.cos(a) * r;
      const py = -f * height + depth * r * 0.24;
      const thick = lerp(2.2, 6.2, Math.sin(Math.PI * clamp(f * 0.86 + 0.14))) * widthFrac * Math.sqrt(widthMul) * fade;
      ribbonPts.push({ px, py, depth, thick, f });
    }

    // Group contiguous runs matching backHalf or frontHalf
    let run = [];
    const flush = () => {
      if (run.length < 3) {
        run = [];
        return;
      }
      const upper = [];
      const lower = [];
      for (let i = 0; i < run.length; i++) {
        const p = run[i];
        upper.push([p.px, p.py - p.thick * 0.55]);
        lower.push([p.px, p.py + p.thick * 0.55]);
      }
      const band = upper.concat(lower.reverse());
      if (backHalf) {
        poly(g, band, c.sapphire, 0.72 * fade);
        strokePts(g, upper, c.royal, Math.max(0.45, 0.8 * widthMul), 0.48 * fade, false, 'round');
      } else {
        if (ink > 0) strokePts(g, band, c.ink, Math.max(0.55, ink * 0.85), 0.62 * fade, true, 'round');
        poly(g, band, bright ? c.frost : c.royal, 0.90 * fade);

        // Inner sky/cyan highlight core
        const hiU = [];
        const hiL = [];
        for (let i = 0; i < run.length; i++) {
          const p = run[i];
          hiU.push([p.px, p.py - p.thick * 0.34]);
          hiL.push([p.px, p.py + p.thick * 0.16]);
        }
        poly(g, hiU.concat(hiL.reverse()), bright ? c.sky : c.cyan, 0.88 * fade);
        strokePts(g, hiU, bright ? c.white : c.ice, Math.max(0.55, 1.05 * widthMul * fade), 0.92 * fade, false, 'round');
      }
      run = [];
    };

    for (let i = 0; i < ribbonPts.length; i++) {
      const p = ribbonPts[i];
      const match = backHalf ? p.depth < 0.08 : p.depth >= -0.14;
      if (match) {
        run.push(p);
      } else {
        flush();
      }
    }
    flush();
  }

  // Draws the massive Ice Blizzard Tornado funnel & crown crystal eruption centered at (mainX, GROUND_Y)
  function drawBlizzardTornado(g, mainX, t, sc, impactMul, widthMul, trailMul, ink, particles, rotMul, seed, spreadSpan, c, geom) {
    // Timing aligned to Sheet frames 1-12:
    // 0..0.12: rune ignition & rising swirl
    // 0.08..0.72: roaring blizzard tornado with orbiting shards & snowflakes
    // 0.24..0.88: radial crystal spike crown erupting from base
    // 0.72..1.0: shatter & cold mist dissipation
    const sealOpen = easeOut(clamp(t / 0.16));
    const sealFade = 1 - ease(clamp((t - 0.76) / 0.24));
    const funnelGrow = easeOut(clamp((t - 0.03) / 0.24));
    const funnelRetract = ease(clamp((t - 0.62) / 0.24));
    const funnelVis = funnelGrow * (1 - funnelRetract);

    const spin = t * 18.5 * rotMul;
    const spreadMul = clamp(1 + (spreadSpan - 20) / 145, 1, 1.52);

    // Bounded height so normal/large/grand stay nicely framed within 320x180 above GROUND_Y=146
    const rawScale = sc * impactMul;
    const maxH = GROUND_Y - 12; // 134px max above ground
    const height = Math.min(maxH, 86 * rawScale) * lerp(0.18, 1.0, funnelGrow) * (1 - 0.22 * funnelRetract);
    const baseR = 7.2 * Math.min(rawScale, 2.2) * Math.sqrt(widthMul);
    const topR = Math.min(54, 34 * Math.min(rawScale, 2.0)) * Math.sqrt(widthMul);
    const swayAmp = 3.6 * Math.min(rawScale, 1.8) * widthMul;

    g.save();
    g.translate(mainX, GROUND_Y);

    // 1. Ground Snowflake Magic Circle Seal on y=146 (Sheet frames 1-12)
    if (sealFade > 0.01) {
      const sealRx = Math.min(68, (30 + 10 * easeOut(clamp(t / 0.35))) * Math.min(rawScale, 1.9) * spreadMul * Math.sqrt(widthMul));
      const sealRy = sealRx * 0.25;
      const shimmer = t < 0.20 ? 1 - t / 0.20 : 0;
      drawFrostRuneSeal(g, 0, 0, sealRx * sealOpen, sealRy * sealOpen, spin * 0.36, widthMul, c, sealFade * 0.96, shimmer);
    }

    // 2. Blizzard Tornado Funnel (active t < 0.86)
    if (funnelVis > 0.015 && height > 4) {
      // Back-side shards (depth < 0)
      const shardCount = Math.max(4, Math.round(particles * 0.45));
      const shardFade = funnelGrow * (1 - ease(clamp((t - 0.66) / 0.16)));
      const shardCoords = [];
      for (let i = 0; i < shardCount; i++) {
        const spec = geom.orbitShards[i % geom.orbitShards.length];
        const extra = Math.floor(i / geom.orbitShards.length);
        const hFrac = clamp(spec.h + extra * 0.08 + Math.sin(t * 5 + i) * 0.03, 0.08, 0.95);
        const ang = spec.phase - spin * spec.speed + rnd(i, seed + 101) * 1.4;
        const depth = Math.sin(ang);
        const r = lerp(baseR, topR, Math.pow(hFrac, 0.70)) * spreadMul * (spec.radMul + extra * 0.12);
        const cx = Math.sin(hFrac * 3.4 - spin * 0.42) * swayAmp * (0.25 + 0.75 * hFrac);
        shardCoords.push({
          sx: cx + Math.cos(ang) * r,
          sy: -hFrac * height + depth * r * 0.24,
          depth,
          scale: spec.scale * Math.min(rawScale, 1.85) * (0.65 + 0.35 * funnelGrow),
          rot: ang + Math.PI * 0.45,
          variant: spec.variant + i,
        });
      }

      if (shardFade > 0.02) {
        for (let i = 0; i < shardCoords.length; i++) {
          const sh = shardCoords[i];
          if (sh.depth < 0) drawDiamondShard(g, sh.sx, sh.sy, sh.scale, sh.rot, c, ink, shardFade * 0.85, sh.variant);
        }
      }

      // Soft ambient icy column glow behind funnel
      radialGlow(g, 0, -height * 0.56, topR * spreadMul * 1.28, height * 0.68, c.ice + '55', c.cyan + '33', c.abyss + '00', 0.75 * funnelVis);

      // Back half of helical wind ribbons
      for (let r = 0; r < geom.tornadoRibbons.length; r++) {
        const rb = geom.tornadoRibbons[r];
        drawTornadoRibbonPass(
          g, true, height, baseR, topR, spreadMul,
          rb.phase, rb.widthMul, rb.bright, spin * rb.speedMul,
          widthMul, ink, funnelVis, swayAmp, c
        );
      }

      // Solid tapered core vortex cone silhouette (deep sapphire/cobalt volume)
      const coneLeft = [];
      const coneRight = [];
      const segs = 14;
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const r = lerp(baseR * 0.82, topR * 0.92, Math.pow(f, 0.70)) * spreadMul;
        const cx = Math.sin(f * 3.4 - spin * 0.42) * swayAmp * (0.25 + 0.75 * f);
        coneLeft.push([cx - r, -f * height]);
        coneRight.push([cx + r, -f * height]);
      }
      const conePoly = coneLeft.concat(coneRight.reverse());
      if (ink > 0) strokePts(g, conePoly, c.ink, Math.max(0.7, ink * 1.15), 0.58 * funnelVis, true, 'round');

      g.save();
      g.globalAlpha *= 0.84 * funnelVis;
      const coneGrad = g.createLinearGradient(-topR * spreadMul, -height, topR * spreadMul, 0);
      coneGrad.addColorStop(0, c.abyss);
      coneGrad.addColorStop(0.35, c.sapphire);
      coneGrad.addColorStop(0.65, c.royal);
      coneGrad.addColorStop(1, c.cobalt);
      poly(g, conePoly, coneGrad);

      // Clipped diagonal frost-wind streaks inside funnel core
      g.beginPath();
      g.moveTo(conePoly[0][0], conePoly[0][1]);
      for (let i = 1; i < conePoly.length; i++) g.lineTo(conePoly[i][0], conePoly[i][1]);
      g.closePath();
      g.clip();
      for (let i = 0; i < 6; i++) {
        const f0 = (i / 6 + (t * 2.2) % 1) % 1;
        const f1 = clamp(f0 + 0.24, 0, 1);
        const y0 = -f0 * height;
        const y1 = -f1 * height;
        const r0 = lerp(baseR, topR, Math.pow(f0, 0.7)) * spreadMul;
        const r1 = lerp(baseR, topR, Math.pow(f1, 0.7)) * spreadMul;
        poly(g, [
          [-r0 * 0.9, y0], [r0 * 0.4, y0 - 4],
          [r1 * 0.9, y1], [-r1 * 0.2, y1 + 4],
        ], i % 2 === 0 ? c.frost : c.cyan, 0.36);
      }
      g.restore();

      // Wide swirling upper blizzard cloud canopy (Sheet frames 5-9)
      const capY = -height;
      const capRx = topR * spreadMul * 1.16;
      const capRy = capRx * 0.27;
      for (let tier = 0; tier < 3; tier++) {
        const ty = capY + tier * (height * 0.055);
        const trx = capRx * (1.06 - tier * 0.14);
        const try_ = capRy * (1.04 - tier * 0.1);
        const startA = spin * (1.1 + tier * 0.2) + tier * 2.1;
        const arcOuter = [];
        const arcInner = [];
        for (let k = 0; k <= 14; k++) {
          const f = k / 14;
          const a = startA + f * Math.PI * 1.38;
          const thick = (5.4 - tier * 1.1) * Math.sin(Math.PI * f) * Math.sqrt(widthMul);
          arcOuter.push([Math.cos(a) * (trx + thick), ty + Math.sin(a) * (try_ + thick * 0.35)]);
          arcInner.push([Math.cos(a) * Math.max(2, trx - thick), ty + Math.sin(a) * Math.max(1, try_ - thick * 0.35)]);
        }
        const capBand = arcOuter.concat(arcInner.reverse());
        if (ink > 0) strokePts(g, capBand, c.ink, Math.max(0.55, ink * 0.8), 0.55 * funnelVis, true, 'round');
        poly(g, capBand, tier === 0 ? c.cobalt : tier === 1 ? c.frost : c.sky, 0.85 * funnelVis);
        strokePts(g, arcOuter, tier === 2 ? c.white : c.ice, Math.max(0.65, 1.15 * widthMul), 0.88 * funnelVis, false, 'round');
      }

      // Front half of helical frost-wind ribbons
      for (let r = 0; r < geom.tornadoRibbons.length; r++) {
        const rb = geom.tornadoRibbons[r];
        drawTornadoRibbonPass(
          g, false, height, baseR, topR, spreadMul,
          rb.phase, rb.widthMul, rb.bright, spin * rb.speedMul,
          widthMul, ink, funnelVis, swayAmp, c
        );
      }

      // Crisp crystalline snowflakes orbiting along front wind bands
      const flakeCount = Math.max(3, Math.round(particles * 0.3));
      for (let i = 0; i < flakeCount; i++) {
        const sf = geom.snowflakes[i % geom.snowflakes.length];
        const a = sf.phase - spin * sf.speed + i * 0.7;
        if (Math.sin(a) < -0.1) continue;
        const hF = clamp(sf.h + (i >= geom.snowflakes.length ? 0.08 : 0), 0.14, 0.94);
        const r = lerp(baseR, topR, Math.pow(hF, 0.70)) * spreadMul * sf.radMul;
        const cx = Math.sin(hF * 3.4 - spin * 0.42) * swayAmp * (0.25 + 0.75 * hF);
        drawSnowflake(
          g,
          cx + Math.cos(a) * r,
          -hF * height + Math.sin(a) * r * 0.24,
          sf.size * Math.min(rawScale, 1.7),
          spin * 0.4 + i,
          c,
          funnelVis * 0.92
        );
      }

      // Front-side orbiting diamond ice shards (depth >= 0)
      if (shardFade > 0.02) {
        for (let i = 0; i < shardCoords.length; i++) {
          const sh = shardCoords[i];
          if (sh.depth >= 0) drawDiamondShard(g, sh.sx, sh.sy, sh.scale, sh.rot, c, ink, shardFade * 0.96, sh.variant);
        }
      }
    }

    // 3. Erupting Faceted Ice Crystal Spike Crown at Base (t = 0.22..0.90, Sheet frames 7-11)
    const crownGrow = easeOut(clamp((t - 0.22) / 0.30));
    const crownShatter = ease(clamp((t - 0.68) / 0.24));
    const crownScale = crownGrow * (1 - 0.85 * crownShatter) * Math.min(rawScale, 2.0);
    const crownFade = 1 - ease(clamp((t - 0.72) / 0.22));
    if (crownScale > 0.04 && crownFade > 0.01) {
      const ordered = [...geom.crownSpikes].sort((a, b) => a.layer - b.layer);
      for (let i = 0; i < ordered.length; i++) {
        const sp = ordered[i];
        const jLen = 0.88 + 0.24 * rnd(i, seed + 201);
        const jW = 0.9 + 0.2 * rnd(i, seed + 205);
        const lift = crownShatter * 7 * (0.4 + rnd(i, seed + 209));
        drawCrystalSpike(
          g,
          sp.ox * crownScale * spreadMul,
          -lift,
          sp.a,
          sp.len * jLen * crownScale,
          sp.w * jW * crownScale * Math.sqrt(widthMul),
          c,
          ink,
          crownFade * (sp.layer === 0 ? 0.86 : 0.98),
          i + seed + 210
        );
      }
    }

    // 4. Luminous White-Cyan Base Core Flash & Vortex Root on y=146
    const baseFlash = t < 0.76 ? 0.85 + 0.15 * Math.sin(t * 28) : 1 - clamp((t - 0.76) / 0.24);
    radialGlow(g, 0, -2, 24 * Math.min(rawScale, 1.9) * spreadMul, 10 * Math.min(rawScale, 1.9), c.white, c.ice + 'dd', c.cyan + '00', baseFlash * 0.92);
    if (t > 0.45 && t < 0.88) {
      const peak = Math.sin(Math.PI * clamp((t - 0.45) / 0.43));
      starFlare(g, 0, -3, 16 * peak * Math.min(rawScale, 1.8) * widthMul, 19 * peak * Math.min(rawScale, 1.8), c, peak);
    }

    // 5. Curling Frost-Mist Plumes fanning around base & dissipation (t = 0.12..1.0, Sheet frames 6-12)
    const mistWin = clamp((t - 0.10) / 0.88);
    if (mistWin > 0 && mistWin < 1) {
      const mistVis = Math.sin(Math.PI * Math.pow(mistWin, 0.72));
      const mistBurst = t > 0.68 ? 1 + 0.65 * easeOut((t - 0.68) / 0.32) : 1;
      const curlCount = Math.max(4, Math.round(geom.mistCurls.length * clamp(trailMul, 0.5, 1.7)));
      for (let i = 0; i < curlCount; i++) {
        const mc = geom.mistCurls[i % geom.mistCurls.length];
        const extra = Math.floor(i / geom.mistCurls.length);
        const expand = easeOut(mistWin);
        const cx = (mc.ox * spreadMul * (0.65 + 0.85 * expand) * mistBurst + extra * 6 * mc.dir) * Math.min(rawScale, 1.8);
        const cy = mc.oy * (0.55 + 0.7 * expand) * Math.min(rawScale, 1.8);
        const rad = mc.rad * (0.55 + 0.5 * expand) * (1 - 0.35 * mistWin) * Math.sqrt(trailMul) * Math.min(rawScale, 1.7);
        const rot = mc.baseAngle + mc.dir * mistWin * mc.speed * 1.5;
        drawCurlPlume(g, cx, cy, rad, mc.dir, rot, c, ink * 0.8, 0.78 * mistVis);
      }
    }

    // 6. Shattering Ice Chips & Twinkling Frost Motes (t = 0.68..1.0, Sheet frames 10-12)
    if (t > 0.66) {
      const shT = clamp((t - 0.66) / 0.34);
      const chipCount = Math.max(5, Math.round(particles * 0.95));
      for (let i = 0; i < chipCount; i++) {
        const dir = -Math.PI * (0.06 + 0.88 * rnd(i, seed + 301));
        const speed = (22 + 46 * rnd(i, seed + 302)) * spreadMul * Math.min(rawScale, 1.8);
        const flight = easeOut(clamp(shT * (0.9 + 0.25 * rnd(i, seed + 303))));
        const life = 1 - ease(clamp((shT - 0.45) / 0.55));
        if (life <= 0.01) continue;
        const sx = Math.cos(dir) * speed * flight;
        const sy = Math.sin(dir) * speed * flight - 4 + 24 * shT * shT;
        const shScale = (0.36 + 0.42 * rnd(i, seed + 304)) * Math.min(rawScale, 1.7) * (1 - 0.3 * shT);
        drawDiamondShard(g, sx, sy, shScale, dir + shT * 5.5, c, ink, life, i);
      }

      const moteCount = Math.max(4, Math.round(particles * 0.6));
      for (let i = 0; i < moteCount; i++) {
        const a = -Math.PI * rnd(i, seed + 320);
        const r = (14 + 42 * rnd(i, seed + 321)) * spreadMul * easeOut(shT) * Math.min(rawScale, 1.8);
        const mx = Math.cos(a) * r;
        const my = Math.sin(a) * r - 5 * shT;
        const fadeMote = (1 - shT) * (0.5 + 0.5 * Math.sin(t * 26 + i * 2));
        if (fadeMote <= 0.05) continue;
        g.save();
        g.globalAlpha *= fadeMote;
        g.fillStyle = i % 3 === 0 ? c.white : c.pale;
        const sz = i % 4 === 0 ? 1.6 : 1;
        g.fillRect(Math.round(mx), Math.round(my), sz, sz);
        g.restore();
      }
    }

    g.restore();
  }

  // Impact phase (u=0..1): massive Ice Blizzard Tornado erupting at scene.main.x & spreading across targets
  function impact(g, { u, scale = 1, settings, material: c, geometry: geom, scene, targets }) {
    const s = settings ?? {};
    const dur = Math.max(0.15, s.impactDuration ?? 1);
    const t = u / dur;
    if (t < 0 || t >= 1) return;

    const alpha = s.alpha ?? 1;
    const widthMul = clamp(s.width ?? 1, 0.3, 3);
    const ink = s.ink ?? 1;
    const impactMul = clamp(s.impact ?? 1, 0.25, 2.5);
    const trailMul = clamp(s.trail ?? 1, 0.2, 3);
    const particles = Math.max(3, Math.round(s.particles ?? 18));
    const rotMul = s.rotation ?? 1;
    const seed = s.seed ?? 42;

    const sc = softScale(scale);
    const list = targets && targets.length ? targets : [scene?.main ?? { slot: 2, x: 240, y: 120, ward: false, width: 26 }];
    const main = scene?.main ?? list[0];
    const mainX = main.x ?? 240;

    let minX = mainX;
    let maxX = mainX;
    for (let i = 0; i < list.length; i++) {
      minX = Math.min(minX, list[i].x);
      maxX = Math.max(maxX, list[i].x);
    }
    const spreadSpan = Math.max(20, maxX - minX);

    g.save();
    g.globalAlpha *= alpha;

    // 1. Massive Ice Blizzard Tornado funnel centered at scene.main.x on ground y=146
    drawBlizzardTornado(
      g,
      mainX,
      t,
      sc,
      impactMul,
      widthMul,
      trailMul,
      ink,
      particles,
      rotMul,
      seed,
      spreadSpan,
      c,
      geom
    );

    // 2. Per-target frost spike hits or purple ward rings across all targets in `targets`
    for (let i = 0; i < list.length; i++) {
      const trg = list[i];
      const isMain = trg.slot === main.slot;
      const delay = isMain ? 0 : 0.08;
      const localT = clamp((t - delay) / Math.max(0.2, 1 - delay));
      if (t < delay) continue;

      if (trg.ward) {
        const contactX = trg.x - ((trg.width ?? 26) / 2 - 3);
        drawWardRing(g, contactX, trg.y, localT, scale, s, c);
      } else {
        drawTargetFrostHit(
          g,
          trg.x,
          localT,
          sc,
          impactMul,
          widthMul,
          ink,
          particles,
          seed + trg.slot * 29,
          c,
          geom,
          isMain
        );
      }
    }

    g.restore();
  }

  registerVfxOverride('ice_storm', { geometry, material, casting, projectile, impact });
})();
