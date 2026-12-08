// ice_wave — procedural Canvas 2D VFX override authored from lab/references/ice_wave/sheet.png.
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
    // Faceted diamond & elongated shard silhouettes (normalized around 0,0, tip pointing -y)
    diamond: [
      [0, -5.2], [2.8, -0.7], [0, 5.2], [-2.8, 0.7],
    ],
    shardLong: [
      [0, -6.2], [2.4, -1.1], [1.3, 4.8], [-1.5, 5.2], [-2.4, -0.5],
    ],
    // Casting vortex orbiting ice chips: [angleOffset, dist, scale, speed, variant]
    vortexChips: [
      [0.35, 16.5, 0.56, 1.15, 0],
      [1.45, 19.0, 0.48, 0.95, 1],
      [2.60, 15.2, 0.52, 1.25, 0],
      [3.75, 20.5, 0.44, 0.90, 1],
      [4.85, 17.4, 0.58, 1.10, 0],
      [5.70, 14.2, 0.40, 1.30, 1],
    ],
    // Dorsal crystal spikes jutting backward/upward along the curling wave back:
    // [tBack (0=tail..1=crest), len, halfW, leanOffset, seed]
    waveDorsalSpikes: [
      [0.14, 9.5, 3.0, -0.22, 11],
      [0.30, 13.0, 3.6, -0.18, 23],
      [0.47, 15.5, 4.1, -0.12, 37],
      [0.64, 16.8, 4.2, -0.05, 51],
      [0.80, 14.2, 3.6, 0.08, 67],
      [0.92, 10.5, 2.8, 0.24, 83],
    ],
    // Chunky faceted ice blocks along the lower-left trailing body of the wave
    waveBaseChunks: [
      [-18.5, -5.5, 6.2, 4.6, -0.35, 5],
      [-10.0, -8.5, 7.0, 5.2, -0.20, 13],
      [-2.5, -13.0, 6.4, 4.8, -0.05, 21],
      [-23.5, -3.0, 4.8, 3.4, -0.45, 29],
    ],
    // Radial jagged crystal crown erupting upward from ground y=146 (matching Sheet frames 9-10)
    impactSpikes: [
      { ox: -1.5, a: -1.62, len: 42, w: 6.4, layer: 2 },
      { ox: 2.0,  a: -1.36, len: 45, w: 6.8, layer: 2 },
      { ox: -5.0, a: -1.92, len: 35, w: 5.6, layer: 1 },
      { ox: 5.5,  a: -1.06, len: 37, w: 5.8, layer: 1 },
      { ox: -9.5, a: -2.24, len: 27, w: 4.8, layer: 1 },
      { ox: 9.5,  a: -0.74, len: 29, w: 5.0, layer: 1 },
      { ox: -13,  a: -2.56, len: 20, w: 4.2, layer: 0 },
      { ox: 13,   a: -0.44, len: 21, w: 4.2, layer: 0 },
      { ox: -16,  a: -2.84, len: 14, w: 3.4, layer: 0 },
      { ox: 16,   a: -0.22, len: 15, w: 3.5, layer: 0 },
      { ox: -2.5, a: -1.74, len: 24, w: 4.5, layer: 3 },
      { ox: 0.5,  a: -1.50, len: 27, w: 4.8, layer: 3 },
      { ox: 4.0,  a: -1.22, len: 22, w: 4.3, layer: 3 },
    ],
    // Curling frost-mist plumes emerging around impact eruption (Sheet frames 10-12)
    mistCurls: [
      { ox: -14, oy: -22, dir: -1, rad: 9.5, baseAngle: -2.25, speed: 1.4, seed: 3 },
      { ox: -5,  oy: -34, dir: -1, rad: 10.5, baseAngle: -1.78, speed: 1.2, seed: 7 },
      { ox: 10,  oy: -31, dir: 1,  rad: 10.0, baseAngle: -1.18, speed: 1.3, seed: 11 },
      { ox: 17,  oy: -19, dir: 1,  rad: 8.8,  baseAngle: -0.62, speed: 1.5, seed: 19 },
      { ox: -21, oy: -10, dir: -1, rad: 7.5,  baseAngle: -2.65, speed: 1.1, seed: 23 },
      { ox: 22,  oy: -9,  dir: 1,  rad: 7.5,  baseAngle: -0.35, speed: 1.2, seed: 31 },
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
    grad.addColorStop(0.4, midCol);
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

  function drawDiamondShard(g, x, y, s, angle, c, ink = 1, alpha = 1, variant = 0) {
    if (s <= 0.05 || alpha <= 0.005) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    g.rotate(angle);
    g.scale(s, s);
    if (variant % 2 === 0) {
      const outer = geometry.diamond;
      if (ink > 0) strokePts(g, outer, c.ink, Math.max(0.6, ink * 0.95 / Math.max(0.45, s)), 0.9, true);
      poly(g, outer, c.cobalt);
      poly(g, [outer[0], outer[2], outer[3]], c.cyan);
      poly(g, [outer[0], [-1.2, -0.4], outer[3]], c.pale);
      poly(g, [outer[0], outer[1], [0.4, 0.2]], c.royal);
      strokePts(g, [[-2.3, 0.4], outer[0], [1.4, -2.5]], c.white, 0.7, 0.9);
    } else {
      const outer = geometry.shardLong;
      if (ink > 0) strokePts(g, outer, c.ink, Math.max(0.6, ink * 0.95 / Math.max(0.45, s)), 0.9, true);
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

  // Faceted angular ice chunk embedded on the wave's trailing lower flank
  function drawIceChunk(g, x, y, rx, ry, angle, c, ink = 1, alpha = 1, seed = 0) {
    if (rx <= 0.5 || ry <= 0.5 || alpha <= 0.005) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    g.rotate(angle);
    const j = i => 0.85 + 0.3 * rnd(seed, i);
    const pts = [
      [-rx * j(1), 0],
      [-rx * 0.55 * j(2), -ry * 0.95],
      [rx * 0.35 * j(3), -ry * 0.88],
      [rx * j(4), -ry * 0.15],
      [rx * 0.65 * j(5), ry * 0.72],
      [-rx * 0.45 * j(6), ry * 0.68],
    ];
    if (ink > 0) strokePts(g, pts, c.ink, Math.max(0.55, ink * 0.9), 0.82, true);
    poly(g, pts, c.cobalt);
    poly(g, [pts[0], pts[1], pts[2], [0, -ry * 0.12]], c.cyan);
    poly(g, [pts[1], pts[2], [0, -ry * 0.12]], c.pale, 0.85);
    poly(g, [[0, -ry * 0.12], pts[3], pts[4], pts[5]], c.sapphire);
    strokePts(g, [pts[0], pts[1], pts[2]], c.ice, 0.65, 0.85);
    g.restore();
  }

  // Curling comma-shaped frost-mist plume (matching Sheet frames 10-12)
  function drawCurlPlume(g, x, y, rad, dir, rot, c, ink = 1, alpha = 1) {
    if (rad <= 0.8 || alpha <= 0.005) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    g.scale(dir, 1);
    g.rotate(rot);

    const outer = [];
    const inner = [];
    const segs = 14;
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const a = lerp(-Math.PI * 0.15, Math.PI * 1.48, f);
      const rMid = rad * lerp(1.05, 0.36, f);
      const thick = rad * 0.38 * Math.sin(Math.PI * clamp(f * 0.88 + 0.12));
      outer.push([Math.cos(a) * (rMid + thick), Math.sin(a) * (rMid + thick)]);
      inner.push([Math.cos(a) * Math.max(0.8, rMid - thick), Math.sin(a) * Math.max(0.8, rMid - thick)]);
    }
    const pts = outer.concat(inner.reverse());
    if (ink > 0) strokePts(g, pts, c.ink, Math.max(0.55, ink * 0.85), 0.72, true, 'round');
    poly(g, pts, c.royal, 0.86);

    const hiOuter = outer.slice(1, segs - 1);
    const hiInner = [];
    for (let i = 1; i < segs - 1; i++) {
      const f = i / segs;
      const a = lerp(-Math.PI * 0.15, Math.PI * 1.48, f);
      const rMid = rad * lerp(1.05, 0.36, f);
      hiInner.push([Math.cos(a) * rMid, Math.sin(a) * rMid]);
    }
    if (hiOuter.length >= 2) {
      poly(g, hiOuter.concat(hiInner.reverse()), c.sky, 0.82);
      strokePts(g, hiOuter.slice(0, -1), c.ice, Math.max(0.5, rad * 0.09), 0.85, false, 'round');
    }
    g.restore();
  }

  // Purple ward barrier ring + deflected ice sparks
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

    // Deflected ice shards bouncing left off the ward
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

  // Casting phase (Sheet frames 1-3): spinning icy frost vortex orb near start (x=76, y=134..146)
  function casting(g, { u, scale = 1, settings, material: c, geometry: geom, start }) {
    if (u <= 0) return;
    const s = settings ?? {};
    const alpha = s.alpha ?? 1;
    const widthMul = clamp(s.width ?? 1, 0.35, 3);
    const ink = s.ink ?? 1;
    const seed = s.seed ?? 42;
    const trailMul = clamp(s.trail ?? 1, 0.2, 3);
    const particles = Math.max(2, Math.round(s.particles ?? 18));

    const sc = softScale(scale);
    const sx0 = start?.x ?? 76;
    const cy = lerp(134, 138.5, ease(u));
    const grow = lerp(0.54, 1.04, easeOut(u));
    const pulse = 1 + Math.sin(u * 16) * 0.04;
    const orbR = 14.5 * grow * pulse * Math.sqrt(widthMul);
    const spin = u * 7.2;

    g.save();
    g.globalAlpha *= alpha;

    // Subtle icy ground frost reflection kissing y=146 as vortex prepares wave release
    const groundWarm = ease(clamp((u - 0.25) / 0.75));
    radialGlow(g, sx0, GROUND_Y, 18 * sc * (0.4 + 0.6 * groundWarm), 4.5 * sc, c.ice + 'cc', c.cyan + '66', c.abyss + '00', 0.68 * (0.3 + 0.7 * groundWarm));

    g.translate(sx0, cy);
    g.scale(sc, sc);

    // Ambient icy mist halo
    radialGlow(g, 0, 0, orbR * 1.55, orbR * 1.55, c.ice + 'bb', c.cyan + '66', c.abyss + '00', 0.82);

    // Outer curling frost mist wisps (trail-scaled)
    const wispCount = Math.max(2, Math.round(4 * trailMul));
    for (let i = 0; i < wispCount; i++) {
      const a = (i / wispCount) * TAU + spin * 0.65 + rnd(i, seed) * 0.5;
      const dist = orbR * (0.95 + 0.22 * Math.sin(u * 10 + i));
      drawCurlPlume(g, Math.cos(a) * dist, Math.sin(a) * dist, 3.2 * grow, 1, a + 1.2, c, ink * 0.7, 0.62);
    }

    // Base deep sapphire disk behind spiral arms
    g.save();
    g.beginPath();
    g.arc(0, 0, orbR * 0.76, 0, TAU);
    g.fillStyle = c.sapphire;
    g.globalAlpha *= 0.86;
    g.fill();
    g.restore();

    // 4 primary hooked sapphire/aqua spiral arms wrapping around the vortex center
    const armCount = 4;
    for (let i = 0; i < armCount; i++) {
      const baseA = (i / armCount) * TAU - spin;
      const outerPts = [];
      const innerPts = [];
      const steps = 12;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const a = baseA + f * 2.15;
        const rMid = orbR * lerp(0.22, 1.02, Math.pow(f, 0.85));
        const halfThick = orbR * 0.26 * Math.sin(Math.PI * clamp(f * 0.86 + 0.14)) * (1 - f * 0.25) * Math.sqrt(widthMul);
        outerPts.push([Math.cos(a) * (rMid + halfThick), Math.sin(a) * (rMid + halfThick)]);
        innerPts.push([Math.cos(a) * Math.max(0.8, rMid - halfThick), Math.sin(a) * Math.max(0.8, rMid - halfThick)]);
      }
      const armPoly = outerPts.concat(innerPts.reverse());
      if (ink > 0) strokePts(g, armPoly, c.ink, Math.max(0.65, ink * 1.05), 0.9, true, 'round');
      poly(g, armPoly, i % 2 === 0 ? c.cobalt : c.royal, 0.96);

      // Bright frost/cyan inner crest ribbon along each arm
      const hiPts = [];
      const hiIn = [];
      for (let k = 1; k < steps; k++) {
        const f = k / steps;
        const a = baseA + f * 2.15;
        const rMid = orbR * lerp(0.22, 1.02, Math.pow(f, 0.85));
        const halfThick = orbR * 0.14 * Math.sin(Math.PI * clamp(f * 0.86 + 0.14));
        hiPts.push([Math.cos(a) * (rMid + halfThick * 0.2), Math.sin(a) * (rMid + halfThick * 0.2)]);
        hiIn.push([Math.cos(a) * Math.max(0.5, rMid - halfThick * 1.15), Math.sin(a) * Math.max(0.5, rMid - halfThick * 1.15)]);
      }
      poly(g, hiPts.concat(hiIn.reverse()), c.cyan, 0.92);
      strokePts(g, hiIn.slice().reverse(), c.pale, Math.max(0.55, 0.8 * grow), 0.9, false, 'round');
    }

    // 3 tight inner rapid-spin white-cyan spiral arcs
    for (let i = 0; i < 3; i++) {
      const baseA = (i / 3) * TAU - spin * 1.55 + 0.5;
      const arcPts = [];
      for (let k = 0; k <= 8; k++) {
        const f = k / 8;
        const a = baseA + f * 1.6;
        const r = orbR * lerp(0.14, 0.56, f);
        arcPts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      strokePts(g, arcPts, i === 0 ? c.white : c.ice, Math.max(0.7, 1.25 * grow * widthMul), 0.95, false, 'round');
    }

    // Glowing white-cyan central vortex core (brightest at late u)
    const coreBoost = lerp(0.65, 1.25, ease(u));
    radialGlow(g, 0, 0, 7.5 * coreBoost, 7.5 * coreBoost, c.white, c.ice + 'ee', c.cyan + '00', 0.98);
    starFlare(g, 0, 0, 6.5 * coreBoost, 6.5 * coreBoost, c, 0.95);

    // Orbiting diamond ice chips
    const chipCount = Math.max(3, Math.round(particles * 0.42));
    for (let i = 0; i < chipCount; i++) {
      const spec = geom.vortexChips[i % geom.vortexChips.length];
      const extraSeed = Math.floor(i / geom.vortexChips.length);
      const a = spec[0] - spin * spec[3] + rnd(i, seed + 17) * 0.9;
      const dist = (spec[1] + extraSeed * 3.5) * grow * (0.9 + 0.15 * Math.sin(u * 12 + i));
      const cx = Math.cos(a) * dist;
      const cyChip = Math.sin(a) * dist;
      const shScale = spec[2] * (0.72 + 0.36 * grow);
      drawDiamondShard(g, cx, cyChip, shScale, a + Math.PI * 0.5, c, ink, 0.94, spec[4] + i);
    }

    g.restore();
  }

  // Draws the curling crested Ice Wave anchored at ground (0, 0) moving +x
  function drawIceWaveBody(g, u, sc, widthMul, trailMul, ink, particles, seed, c, geom) {
    const swell = lerp(0.60, 1.06, easeOut(clamp(u * 1.35)));
    const W = swell * Math.sqrt(widthMul);
    const H = swell * (0.85 + 0.15 * widthMul);

    g.save();
    g.scale(sc, sc);

    // 1. Frosty ground wake gliding behind on y=0
    const wakeLen = (36 + 22 * trailMul) * swell;
    radialGlow(g, -wakeLen * 0.35, -1, wakeLen * 0.72, 4.5 * H, c.ice + 'bb', c.cyan + '55', c.abyss + '00', 0.72);
    for (let i = 0; i < Math.max(3, Math.round(6 * trailMul)); i++) {
      const f = (i / Math.max(3, Math.round(6 * trailMul)) + u * 2.2) % 1;
      const mx = -lerp(8 * W, wakeLen, f);
      const my = -2 - 4 * rnd(i, seed + 4) * (1 - f);
      drawCurlPlume(g, mx, my, (2.6 + 1.8 * (1 - f)) * swell, -1, -0.4 + f, c, ink * 0.65, 0.58 * (1 - f));
    }

    // 2. Main wave silhouette polygon (smooth outer back -> curled overhang -> concave pocket -> ground foot)
    const backCurve = [
      [-31 * W, 0],
      [-23 * W, -5.5 * H],
      [-15.5 * W, -13.5 * H],
      [-7.5 * W, -23.5 * H],
      [1.5 * W, -32.0 * H],
      [10.5 * W, -36.5 * H],
      [18.2 * W, -34.8 * H],
      [23.2 * W, -28.5 * H],
      [24.4 * W, -21.2 * H],
      [21.4 * W, -16.2 * H],
    ];
    const innerPocket = [
      [18.8 * W, -22.2 * H],
      [13.5 * W, -25.4 * H],
      [7.4 * W, -22.2 * H],
      [3.2 * W, -14.2 * H],
      [4.2 * W, -6.2 * H],
      [9.5 * W, -1.6 * H],
      [12.5 * W, 0],
    ];
    const wavePoly = backCurve.concat(innerPocket);

    // Dorsal crystal spikes jutting backward/upward along backCurve (drawn before main fill + crisp outline)
    const backSamples = [
      { x: -24.5 * W, y: -4.8 * H, a: -2.42 },
      { x: -17.5 * W, y: -11.8 * H, a: -2.30 },
      { x: -10.5 * W, y: -20.0 * H, a: -2.14 },
      { x: -2.5 * W,  y: -28.0 * H, a: -1.94 },
      { x: 5.5 * W,   y: -33.8 * H, a: -1.72 },
      { x: 13.5 * W,  y: -35.2 * H, a: -1.42 },
    ];
    for (let i = 0; i < geom.waveDorsalSpikes.length; i++) {
      const sp = geom.waveDorsalSpikes[i];
      const anchor = backSamples[i];
      const wobble = 0.92 + 0.1 * Math.sin(u * 22 + i * 1.7);
      drawCrystalSpike(
        g,
        anchor.x,
        anchor.y + 1.2 * H,
        anchor.a + sp[3],
        sp[1] * swell * wobble,
        sp[2] * swell * Math.sqrt(widthMul),
        c,
        ink,
        0.96,
        sp[4] + seed
      );
    }

    // Dark sapphire outline around main curling wave silhouette
    if (ink > 0) {
      strokePts(g, wavePoly, c.ink, Math.max(0.85, ink * 1.35), 0.95, true, 'round');
    }

    // Main deep sapphire wave body
    poly(g, wavePoly, c.sapphire, 0.98);

    // Clipped internal faceted ice/water shading so everything stays razor-crisp inside silhouette
    g.save();
    g.beginPath();
    g.moveTo(wavePoly[0][0], wavePoly[0][1]);
    for (let i = 1; i < wavePoly.length; i++) g.lineTo(wavePoly[i][0], wavePoly[i][1]);
    g.closePath();
    g.clip();

    // Sweeping cobalt/royal midtone body
    poly(g, [
      [-28 * W, 0], [-18 * W, -11 * H], [-4 * W, -26 * H], [10 * W, -35 * H],
      [22 * W, -29 * H], [22 * W, -17 * H], [16 * W, -25 * H], [6 * W, -24 * H],
      [0, -13 * H], [4 * W, 0],
    ], c.cobalt, 0.96);

    // Dark concave shadow pocket under the overhanging crest
    poly(g, [
      [1.5 * W, -15 * H], [7 * W, -25 * H], [15 * W, -27 * H], [21 * W, -22 * H],
      [18 * W, -14 * H], [12 * W, 0], [3 * W, 0],
    ], c.abyss, 0.72);

    // Sweeping frost-cyan ribbons curling from ground core up into the crest beak
    poly(g, [
      [-23 * W, 0], [-13 * W, -12 * H], [-1 * W, -25 * H], [11 * W, -34 * H],
      [20 * W, -31 * H], [23 * W, -22 * H], [20 * W, -20 * H], [16 * W, -27 * H],
      [7 * W, -27 * H], [-2 * W, -15 * H], [-4 * W, 0],
    ], c.royal, 0.95);

    poly(g, [
      [-18 * W, 0], [-9 * W, -11 * H], [2 * W, -24 * H], [12 * W, -32 * H],
      [20 * W, -29 * H], [22 * W, -22 * H], [17 * W, -27 * H], [8 * W, -27 * H],
      [-1 * W, -15 * H], [-5 * W, 0],
    ], c.frost, 0.94);

    // Internal diagonal faceted crystal planes (gives ice_beam-level icy refraction)
    for (let i = 0; i < 6; i++) {
      const f = i / 5;
      const fx = lerp(-16, 15, f) * W;
      const fy = lerp(-6, -29, Math.sin(f * Math.PI * 0.75)) * H;
      poly(g, [
        [fx - 4 * W, fy + 4 * H],
        [fx + 1 * W, fy - 4 * H],
        [fx + 6 * W, fy + 1 * H],
        [fx, fy + 6 * H],
      ], i % 2 === 0 ? c.cyan : c.sky, 0.52);
    }

    // Bright sky & ice highlights along the top crest arch & inner curl edge
    poly(g, [
      [-6 * W, -21 * H], [4 * W, -31 * H], [13 * W, -34.5 * H], [21 * W, -30 * H],
      [23.5 * W, -22 * H], [21 * W, -19 * H], [19 * W, -25.5 * H], [12 * W, -29.5 * H],
      [4 * W, -27 * H], [-4 * W, -18 * H],
    ], c.sky, 0.92);

    poly(g, [
      [1 * W, -28 * H], [11 * W, -34 * H], [19 * W, -31 * H], [22.8 * W, -23 * H],
      [20.5 * W, -24 * H], [15.5 * W, -30 * H], [8 * W, -31 * H],
    ], c.ice, 0.95);

    strokePts(g, [
      [-6 * W, -23 * H], [2 * W, -31 * H], [11 * W, -35 * H], [19 * W, -32 * H],
      [23 * W, -25 * H], [21.5 * W, -18 * H],
    ], c.white, Math.max(0.7, 1.15 * swell), 0.92, false, 'round');

    // Luminous white-cyan frost core surging along the ground base & up into the spine
    poly(g, [
      [-28 * W, 0], [-20 * W, -3.5 * H], [-9 * W, -5.5 * H], [-1 * W, -12 * H],
      [2 * W, -4.5 * H], [9 * W, -1.8 * H], [12 * W, 0],
    ], c.cyan, 0.92);
    poly(g, [
      [-24 * W, 0], [-15 * W, -2.5 * H], [-6 * W, -4.0 * H], [-1 * W, -8.5 * H],
      [2.5 * W, -3.2 * H], [8 * W, -1.0 * H], [10.5 * W, 0],
    ], c.pale, 0.96);
    poly(g, [
      [-19 * W, 0], [-11 * W, -1.6 * H], [-4 * W, -2.8 * H], [-1 * W, -5.2 * H],
      [2.5 * W, -1.8 * H], [7 * W, 0],
    ], c.white, 0.98);

    g.restore(); // end wave silhouette clip

    // 3. Faceted icy crystal chunks clustered on lower-left trailing body (Sheet frames 6-8)
    for (let i = 0; i < geom.waveBaseChunks.length; i++) {
      const ch = geom.waveBaseChunks[i];
      drawIceChunk(
        g,
        ch[0] * W,
        ch[1] * H,
        ch[2] * swell,
        ch[3] * swell,
        ch[4],
        c,
        ink,
        0.92,
        ch[5] + seed
      );
    }

    // 4. Luminous base glow hugging y=0
    radialGlow(g, -4 * W, -1.5 * H, 22 * W, 6.5 * H, c.white, c.ice + 'cc', c.cyan + '00', 0.85);

    // 5. Flying diamond ice shards detaching off the dorsal spikes & crest
    const shardCount = Math.max(3, Math.round(particles * 0.45));
    for (let i = 0; i < shardCount; i++) {
      const f = (rnd(i, seed + 31) + u * (1.7 + 0.6 * rnd(i, seed + 33))) % 1;
      const sx = lerp(12 * W, -30 * W, f);
      const arc = Math.sin(Math.PI * f) * 11 * H;
      const sy = lerp(-34 * H, -8 * H, f) - arc - 5 * rnd(i, seed + 37) * H;
      const shScale = (0.32 + 0.34 * rnd(i, seed + 41)) * swell * (1 - 0.35 * f);
      drawDiamondShard(g, sx, sy, shScale, -0.6 - f * 1.8, c, ink, 0.92 * (1 - 0.25 * f), i);
    }

    g.restore();
  }

  // Per-target frost splash when wave passes an unwarded target during projectile
  function drawWavePassContact(g, x, ty, age, scale, settings, c, seed) {
    const s = settings ?? {};
    const sc = softScale(scale) * clamp(s.impact ?? 1, 0.35, 2.5);
    const ink = s.ink ?? 1;
    const grow = easeOut(clamp(age * 3.4));
    const fade = 1 - ease(clamp((age - 0.32) / 0.68));
    if (fade <= 0.01) return;

    g.save();
    g.globalAlpha *= fade;
    g.translate(x, GROUND_Y);
    g.scale(sc, sc);

    radialGlow(g, 0, -4, 16 * grow, 14 * grow, c.white, c.cyan + 'aa', c.abyss + '00', 0.9);
    if (age < 0.38) {
      const fl = 1 - age / 0.38;
      starFlare(g, 0, (ty - GROUND_Y) * 0.45, 11 * fl, 14 * fl, c, fl);
    }

    const spikes = [
      { a: -1.65, len: 22, w: 4.2 },
      { a: -1.25, len: 25, w: 4.6 },
      { a: -2.05, len: 17, w: 3.6 },
      { a: -0.82, len: 18, w: 3.8 },
    ];
    for (let i = 0; i < spikes.length; i++) {
      const sp = spikes[i];
      drawCrystalSpike(
        g,
        (i - 1.5) * 2.5,
        0,
        sp.a,
        sp.len * grow * (1 - 0.45 * age),
        sp.w * grow,
        c,
        ink,
        0.92,
        seed + i * 7
      );
    }

    for (let i = 0; i < 4; i++) {
      const dir = -Math.PI * (0.2 + 0.6 * rnd(i, seed + 51));
      const d = (6 + 18 * easeOut(age)) * (0.7 + 0.4 * rnd(i, seed + 53));
      drawDiamondShard(
        g,
        Math.cos(dir) * d,
        Math.sin(dir) * d - 4,
        0.34 * (1 - 0.35 * age),
        dir + Math.PI * 0.5,
        c,
        ink,
        0.9,
        i
      );
    }
    g.restore();
  }

  // Projectile phase (Sheet frames 4-8): gliding Ice Wave from start.x to far = max(targets.x) + 14
  function projectile(g, { u, scale = 1, settings, material: c, geometry: geom, start, targets }) {
    const s = settings ?? {};
    const alpha = s.alpha ?? 1;
    const widthMul = clamp(s.width ?? 1, 0.3, 3);
    const ink = s.ink ?? 1;
    const trailMul = clamp(s.trail ?? 1, 0.2, 3);
    const particles = Math.max(2, Math.round(s.particles ?? 18));
    const seed = s.seed ?? 42;
    const sc = softScale(scale);

    const sx0 = start?.x ?? 76;
    const list = targets && targets.length ? targets : [{ slot: 2, x: 240, y: 120, ward: false, width: 26 }];
    const far = Math.max(...list.map(t => t.x)) + 14;
    const span = Math.max(1, far - sx0);
    const wx = lerp(sx0, far, clamp(u));

    g.save();
    g.globalAlpha *= alpha;

    // 1. Per-target contact splashes / purple ward rings triggered as wave passes each target
    for (let i = 0; i < list.length; i++) {
      const trg = list[i];
      const contactX = trg.x - (trg.ward ? ((trg.width ?? 26) / 2 - 3) : 0);
      const passU = clamp((contactX - sx0) / span, 0.01, 0.99);
      if (u >= passU) {
        const age = clamp((u - passU) / Math.max(0.14, 1 - passU));
        if (trg.ward) {
          drawWardRing(g, contactX, trg.y, age, scale, s, c);
        } else {
          drawWavePassContact(g, contactX, trg.y, age, scale, s, c, seed + trg.slot * 19);
        }
      }
    }

    // 2. Sweeping cresting Ice Wave on ground y=146
    g.save();
    g.translate(wx, GROUND_Y);
    drawIceWaveBody(g, u, sc, widthMul, trailMul, ink, particles, seed, c, geom);
    g.restore();

    g.restore();
  }

  // Draws a single target's radial jagged ice crystal spire eruption on ground y=146 (Sheet frames 9-12)
  function drawCrystalEruption(g, tx, t, size, widthMul, trailMul, ink, particles, seed, c, geom) {
    const grow = easeOut(clamp((t + 0.06) / 0.24));
    const shatter = ease(clamp((t - 0.34) / 0.66));
    const crystalScale = grow * (1 - 0.86 * shatter);
    const crystalFade = 1 - ease(clamp((t - 0.56) / 0.44));

    g.save();
    g.translate(tx, GROUND_Y);
    g.scale(size, size);

    // 1. Luminous icy ground pool & expanding shock ring on y=146
    const poolFade = 1 - ease(clamp((t - 0.42) / 0.58));
    radialGlow(g, 0, -1, 28 * grow, 7 * grow, c.white, c.ice + 'cc', c.cyan + '00', 0.92 * poolFade);
    if (t < 0.55) {
      const shock = easeOut(t / 0.55);
      const sr = 10 + 28 * shock;
      g.save();
      g.globalAlpha *= (1 - shock) * 0.85;
      g.beginPath();
      g.ellipse(0, 0, sr, sr * 0.26, 0, 0, TAU);
      g.strokeStyle = c.pale;
      g.lineWidth = Math.max(0.6, 1.5 * (1 - shock * 0.5));
      g.stroke();
      g.restore();
    }

    // 2. Radial jagged ice crystal crown erupting upward
    if (crystalScale > 0.04 && crystalFade > 0.01) {
      radialGlow(g, 0, -12 * crystalScale, 26 * crystalScale, 24 * crystalScale, c.white, c.cyan + '99', c.abyss + '00', 0.78 * crystalFade);

      const ordered = [...geom.impactSpikes].sort((a, b) => a.layer - b.layer);
      for (let i = 0; i < ordered.length; i++) {
        const sp = ordered[i];
        const jLen = 0.88 + 0.24 * rnd(i, seed + 101);
        const jW = 0.9 + 0.2 * rnd(i, seed + 105);
        const riseLift = shatter * 6 * (0.4 + rnd(i, seed + 109));
        drawCrystalSpike(
          g,
          sp.ox * crystalScale,
          -riseLift,
          sp.a,
          sp.len * jLen * crystalScale,
          sp.w * jW * crystalScale * Math.sqrt(widthMul),
          c,
          ink,
          crystalFade * (sp.layer === 0 ? 0.86 : 0.98),
          i + seed + 110
        );
      }
    }

    // 3. Blinding white-cyan base starburst flash (Sheet frames 9-10)
    if (t < 0.48) {
      const flash = 1 - ease(t / 0.48);
      radialGlow(g, 0, -4, 22 * (0.6 + flash), 18 * (0.6 + flash), c.white, c.ice + 'dd', c.cyan + '00', flash * 0.98);
      starFlare(g, 0, -4, (6 + 18 * flash) * Math.sqrt(widthMul), 8 + 24 * flash, c, flash);
    }

    // 4. Curling frost-mist plumes fanning outward & dissipating (Sheet frames 10-12)
    const curlWindow = clamp((t - 0.10) / 0.85);
    if (curlWindow > 0 && curlWindow < 1) {
      const curlVis = Math.sin(Math.PI * Math.pow(curlWindow, 0.72));
      const curlCount = Math.max(3, Math.round(geom.mistCurls.length * clamp(trailMul, 0.5, 1.8)));
      for (let i = 0; i < curlCount; i++) {
        const mc = geom.mistCurls[i % geom.mistCurls.length];
        const extra = Math.floor(i / geom.mistCurls.length);
        const expand = easeOut(curlWindow);
        const cx = mc.ox * (0.65 + 0.95 * expand) + extra * 5 * mc.dir;
        const cy = mc.oy * (0.55 + 0.75 * expand) + 12 * curlWindow * curlWindow;
        const rad = mc.rad * (0.55 + 0.55 * expand) * (1 - 0.35 * curlWindow) * Math.sqrt(trailMul);
        const rot = mc.baseAngle + mc.dir * curlWindow * mc.speed * 1.4;
        drawCurlPlume(g, cx, cy, rad, mc.dir, rot, c, ink, 0.88 * curlVis);
      }
    }

    // 5. Shattering diamond shards arcing upward & outward
    const shardCount = Math.max(4, Math.round(particles * 0.85));
    for (let i = 0; i < shardCount; i++) {
      const dir = -Math.PI * (0.08 + 0.84 * rnd(i, seed + 120)) + (rnd(i, seed + 121) - 0.5) * 0.4;
      const speed = 18 + 38 * rnd(i, seed + 122);
      const flight = easeOut(clamp(t * (0.9 + 0.25 * rnd(i, seed + 123))));
      const life = 1 - ease(clamp((t - 0.52 - 0.16 * rnd(i, seed + 124)) / 0.48));
      if (life <= 0.01) continue;

      const sx = Math.cos(dir) * speed * flight;
      const sy = Math.sin(dir) * speed * flight - 4 * grow + 22 * t * t;
      const rot = dir + Math.PI * 0.5 + (rnd(i, seed + 125) - 0.5) * 5.2 * t;
      const shScale = (0.36 + 0.44 * rnd(i, seed + 126)) * (0.45 + 0.55 * grow) * (1 - 0.35 * t);

      drawDiamondShard(g, sx, sy, shScale, rot, c, ink, life, i);
    }

    // 6. Crisp twinkling frost dust pixels lingering in dissipation
    const moteCount = Math.max(4, Math.round(particles * 0.65));
    for (let i = 0; i < moteCount; i++) {
      const a = -Math.PI * rnd(i, seed + 140);
      const r = (10 + 32 * rnd(i, seed + 141)) * (0.25 + 0.85 * easeOut(t));
      const mx = Math.cos(a) * r;
      const my = Math.sin(a) * r - 4 * t;
      const twinkle = 0.45 + 0.55 * Math.sin(t * 22 + i * 2.1);
      const fadeMote = (1 - ease(clamp((t - 0.38) / 0.62))) * twinkle;
      if (fadeMote <= 0.05) continue;
      g.save();
      g.globalAlpha *= fadeMote;
      g.fillStyle = i % 3 === 0 ? c.white : c.pale;
      const sz = i % 4 === 0 ? 1.5 : 1;
      g.fillRect(Math.round(mx), Math.round(my), sz, sz);
      g.restore();
    }

    g.restore();
  }

  // Impact phase (Sheet frames 9-12): radial crystal spire eruption across targets on ground y=146
  function impact(g, { u, scale = 1, settings, material: c, geometry: geom, scene, targets }) {
    const s = settings ?? {};
    const dur = Math.max(0.15, s.impactDuration ?? 1);
    const t = u / dur;
    if (t < 0 || t >= 1) return;

    const alpha = s.alpha ?? 1;
    const widthMul = clamp(s.width ?? 1, 0.3, 3);
    const ink = s.ink ?? 1;
    const impactMul = clamp(s.impact ?? 1, 0.2, 3);
    const trailMul = clamp(s.trail ?? 1, 0.2, 3);
    const particles = Math.max(3, Math.round(s.particles ?? 18));
    const seed = s.seed ?? 42;

    const sc = softScale(scale);
    const list = targets && targets.length ? targets : [{ slot: 2, x: 240, y: 120, ward: false, width: 26 }];
    const mainSlot = scene?.main?.slot;
    const multiDamp = list.length > 2 ? 0.86 : 1;

    g.save();
    g.globalAlpha *= alpha;

    // Brief collapsing wave-foam wash on far right right as impact detonates (t < 0.22)
    if (t < 0.22) {
      const farX = Math.max(...list.map(a => a.x)) + 14;
      const washFade = 1 - t / 0.22;
      radialGlow(g, farX - 6, GROUND_Y - 2, 22 * sc, 7 * sc, c.ice + '99', c.cyan + '44', c.abyss + '00', washFade * 0.72);
    }

    for (let i = 0; i < list.length; i++) {
      const trg = list[i];
      if (trg.ward) {
        const contactX = trg.x - ((trg.width ?? 26) / 2 - 3);
        drawWardRing(g, contactX, trg.y, t, scale, s, c);
      } else {
        const isMain = mainSlot != null ? trg.slot === mainSlot : i === 0;
        const slotWeight = list.length === 1 ? 1 : (isMain ? 1.0 : 0.88) * multiDamp;
        const size = sc * impactMul * slotWeight;
        drawCrystalEruption(
          g,
          trg.x,
          t,
          size,
          widthMul,
          trailMul,
          ink,
          particles,
          seed + trg.slot * 23,
          c,
          geom
        );
      }
    }

    g.restore();
  }

  registerVfxOverride('ice_wave', { geometry, material, casting, projectile, impact });
})();
