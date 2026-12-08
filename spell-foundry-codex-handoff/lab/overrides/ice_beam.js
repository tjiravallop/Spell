// ice_beam — procedural Canvas 2D VFX override authored from lab/references/ice_beam/sheet.png.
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
  };

  const geometry = {
    // Asymmetric faceted crystal crown for impact burst (angle in rad from -PI/2 up, length, halfWidth, tilt)
    impactSpikes: [
      { a: -1.48, len: 38, w: 6.8, layer: 1 },
      { a: -1.16, len: 46, w: 7.4, layer: 2 },
      { a: -1.82, len: 34, w: 6.2, layer: 1 },
      { a: -0.82, len: 41, w: 6.6, layer: 2 },
      { a: -2.18, len: 29, w: 5.4, layer: 1 },
      { a: -0.46, len: 32, w: 5.5, layer: 1 },
      { a: -2.52, len: 22, w: 4.5, layer: 0 },
      { a: -0.14, len: 24, w: 4.6, layer: 0 },
      { a: -1.32, len: 25, w: 5.2, layer: 3 },
      { a: -1.66, len: 23, w: 4.8, layer: 3 },
      { a: -0.98, len: 21, w: 4.5, layer: 3 },
      { a: 0.22, len: 16, w: 3.6, layer: 0 },
      { a: 2.88, len: 15, w: 3.5, layer: 0 },
    ],
    // Diamond shard polygons (normalized around 0,0, tip pointing -y)
    diamond: [
      [0, -5.2], [2.8, -0.7], [0, 5.2], [-2.8, 0.7],
    ],
    shardLong: [
      [0, -6.2], [2.4, -1.1], [1.3, 4.8], [-1.5, 5.2], [-2.4, -0.5],
    ],
    // Muzzle radial flare spikes
    muzzleSpikes: [
      { a: 0, len: 17, w: 3.2 },
      { a: -0.52, len: 13, w: 2.2 },
      { a: 0.52, len: 13, w: 2.2 },
      { a: -1.15, len: 10, w: 1.9 },
      { a: 1.15, len: 10, w: 1.9 },
      { a: -2.05, len: 8, w: 1.6 },
      { a: 2.05, len: 8, w: 1.6 },
      { a: Math.PI, len: 7, w: 1.5 },
    ],
  };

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

  function strokePts(g, pts, color, width = 1, alpha = 1, closed = false) {
    if (pts.length < 2 || alpha <= 0.005 || width <= 0.02) return;
    g.save();
    g.globalAlpha *= alpha;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    if (closed) g.closePath();
    g.lineJoin = 'miter';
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
    grad.addColorStop(0.38, midCol);
    grad.addColorStop(1, outerCol);
    g.fillStyle = grad;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }

  function starFlare(g, x, y, rx, ry, c, alpha = 1) {
    if (rx <= 0.2 || ry <= 0.2 || alpha <= 0.005) return;
    const ix = Math.max(0.6, rx * 0.16);
    const iy = Math.max(0.6, ry * 0.16);
    poly(g, [
      [x - rx, y], [x - ix, y - iy], [x, y - ry], [x + ix, y - iy],
      [x + rx, y], [x + ix, y + iy], [x, y + ry], [x - ix, y + iy],
    ], c.pale, alpha * 0.75);
    poly(g, [
      [x - rx * 0.65, y], [x - ix * 0.6, y - iy * 0.6], [x, y - ry * 0.65], [x + ix * 0.6, y - iy * 0.6],
      [x + rx * 0.65, y], [x + ix * 0.6, y + iy * 0.6], [x, y + ry * 0.65], [x - ix * 0.6, y + iy * 0.6],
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
      if (ink > 0) strokePts(g, outer, c.ink, Math.max(0.6, ink * 0.9 / Math.max(0.45, s)), 0.85, true);
      poly(g, outer, c.cobalt);
      poly(g, [outer[0], outer[2], outer[3]], c.cyan);
      poly(g, [outer[0], [-1.3, -0.4], outer[3]], c.pale);
      poly(g, [outer[0], outer[1], [0.4, 0.2]], c.royal);
      strokePts(g, [[-2.4, 0.4], outer[0], [1.4, -2.5]], c.white, 0.7, 0.9);
    } else {
      const outer = geometry.shardLong;
      if (ink > 0) strokePts(g, outer, c.ink, Math.max(0.6, ink * 0.9 / Math.max(0.45, s)), 0.85, true);
      poly(g, outer, c.sapphire);
      poly(g, [outer[0], [0.3, 4.9], outer[3], outer[4]], c.frost);
      poly(g, [outer[0], [-0.4, -0.8], outer[4]], c.pale);
      poly(g, [outer[0], outer[1], [0.2, 0.4]], c.cyan);
      strokePts(g, [[-2.0, -0.5], outer[0], [1.6, -2.2]], c.white, 0.65, 0.9);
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
    const ridgeY = (rnd(seed, 11) - 0.5) * halfW * 0.28;
    const midX = len * 0.48;

    const pts = [
      [0, -halfW * 0.58],
      [len * shoulderL, -halfW],
      [len, 0],
      [len * shoulderR, halfW * 0.92],
      [0, halfW * 0.55],
    ];

    if (ink > 0) {
      strokePts(g, pts, c.ink, Math.max(0.65, ink * 1.15), 0.9, true);
    }

    // Base shadow body
    poly(g, pts, c.sapphire);
    // Upper lit primary prism face
    poly(g, [[0, -halfW * 0.58], [len * shoulderL, -halfW], [len, 0], [midX, ridgeY], [0, 0]], c.frost);
    // Upper bright bevel near tip
    poly(g, [[len * shoulderL * 0.72, -halfW * 0.86], [len * shoulderL, -halfW], [len, 0], [midX, ridgeY]], c.sky);
    // Lower shaded prism face
    poly(g, [[0, 0], [midX, ridgeY], [len, 0], [len * shoulderR, halfW * 0.92], [0, halfW * 0.55]], c.cobalt);
    // Lower dark bevel
    poly(g, [[midX, ridgeY], [len, 0], [len * shoulderR, halfW * 0.92], [len * 0.25, halfW * 0.52]], c.abyss, 0.75);
    // Bright specular spine along ridge & upper crest
    poly(g, [[midX * 0.55, ridgeY * 0.5], [len * 0.82, -halfW * 0.36], [len, 0], [midX, ridgeY]], c.pale, 0.85);
    strokePts(g, [[len * shoulderL, -halfW], [len, 0], [midX, ridgeY], [0, 0]], c.ice, 0.75, 0.92);
    strokePts(g, [[len * 0.35, -halfW * 0.42], [len, 0]], c.white, 0.65, 0.9);

    g.restore();
  }

  function drawMistPuff(g, x, y, rx, ry, c, alpha = 1) {
    if (rx <= 0.4 || ry <= 0.4 || alpha <= 0.005) return;
    radialGlow(g, x, y, rx, ry, c.mistPale + '66', c.mist + '44', c.abyss + '00', alpha);
  }

  // Vertical/tilted icy rune ring at caster muzzle (matching Sheet Panel 1 & 2)
  function drawFrostRing(g, x, y, rx, ry, u, c, widthMul = 1, alpha = 1, swirlPhase = 0) {
    if (rx <= 0.5 || ry <= 0.5 || alpha <= 0.005) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);

    // Ambient icy ring glow
    radialGlow(g, 0, 0, rx * 1.85, ry * 1.55, c.cyan + '66', c.frost + '33', c.abyss + '00', 0.85);

    // Outer swirling frost arcs (3 energetic crescents orbiting the ring)
    for (let i = 0; i < 3; i++) {
      const a0 = i * (TAU / 3) + swirlPhase + u * 5.2;
      const a1 = a0 + 1.45;
      g.save();
      g.beginPath();
      g.ellipse(0, 0, rx * 1.18, ry * 1.16, 0, a0, a1);
      g.strokeStyle = i === 0 ? c.pale : c.cyan;
      g.lineWidth = (1.6 - i * 0.2) * widthMul;
      g.lineCap = 'round';
      g.globalAlpha *= 0.78;
      g.stroke();
      g.restore();
    }

    // Main double magic ring
    g.save();
    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, 0, TAU);
    g.strokeStyle = c.frost;
    g.lineWidth = 1.9 * widthMul;
    g.stroke();

    g.beginPath();
    g.ellipse(0, 0, rx * 0.94, ry * 0.94, 0, 0, TAU);
    g.strokeStyle = c.pale;
    g.lineWidth = 0.85 * widthMul;
    g.stroke();

    g.beginPath();
    g.ellipse(0, 0, rx * 0.66, ry * 0.66, 0, 0, TAU);
    g.strokeStyle = c.ice;
    g.lineWidth = 1.0 * widthMul;
    g.globalAlpha *= 0.88;
    g.stroke();
    g.restore();

    // Inner crystalline snowflake rune geometry (6-fold projected onto rx, ry)
    const ticks = 12;
    for (let i = 0; i < ticks; i++) {
      const ang = i * (TAU / ticks) + u * 2.1;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const rIn = i % 2 === 0 ? 0.56 : 0.76;
      const rOut = i % 2 === 0 ? 1.08 : 0.94;
      strokePts(
        g,
        [[ca * rx * rIn, sa * ry * rIn], [ca * rx * rOut, sa * ry * rOut]],
        i % 2 === 0 ? c.white : c.sky,
        i % 2 === 0 ? 0.95 * widthMul : 0.65 * widthMul,
        0.85
      );
    }

    // Subtle hexagonal rune web inside
    const hex = [];
    for (let i = 0; i < 6; i++) {
      const ang = i * (TAU / 6) + u * 2.1;
      hex.push([Math.cos(ang) * rx * 0.64, Math.sin(ang) * ry * 0.64]);
    }
    strokePts(g, hex, c.sky, 0.65 * widthMul, 0.55, true);

    g.restore();
  }

  function casting(g, { u, scale = 1, settings, material: c, start }) {
    if (u <= 0) return;
    const s = settings ?? {};
    const alpha = s.alpha ?? 1;
    const widthMul = clamp(s.width ?? 1, 0.35, 3);
    const ink = s.ink ?? 1;
    const seed = s.seed ?? 42;
    const particles = Math.max(2, Math.round(s.particles ?? 18));
    const sx0 = start?.x ?? 76;
    const sy0 = start?.y ?? 120;

    const open = ease(u * 2.4);
    const charge = ease(clamp((u - 0.25) / 0.75));
    const pulse = 1 + Math.sin(u * 18) * 0.05;

    g.save();
    g.globalAlpha *= alpha;
    g.translate(sx0, sy0);
    g.scale(scale, scale);

    // Cold mist gathering around muzzle
    for (let i = 0; i < 5; i++) {
      const ang = i * (TAU / 5) + u * 2.5 + rnd(i, seed) * 0.6;
      const dist = (18 - 10 * charge) * open;
      drawMistPuff(
        g,
        Math.cos(ang) * dist * 0.55,
        Math.sin(ang) * dist,
        (7 + 3 * rnd(i, seed + 1)) * open,
        (5 + 3 * rnd(i, seed + 2)) * open,
        c,
        0.42 * open
      );
    }

    // Concentric vertical frost rune sigil facing forward (+x)
    const rx = (9.5 * open * pulse) * Math.sqrt(widthMul);
    const ry = 20.5 * open * pulse;
    drawFrostRing(g, 0, 0, rx, ry, u, c, widthMul, 0.92 * open, 0);

    // Swirling energy ribbons spiraling inward around the ring
    for (let rIdx = 0; rIdx < 2; rIdx++) {
      const pts = [];
      const steps = 16;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const ang = t * Math.PI * 1.45 + rIdx * Math.PI + u * 6.5;
        const rad = lerp(24, 5, t) * open * (1 - 0.35 * charge);
        pts.push([Math.cos(ang) * rad * 0.52, Math.sin(ang) * rad * 1.02]);
      }
      strokePts(g, pts, rIdx === 0 ? c.cyan : c.pale, (1.4 - rIdx * 0.35) * widthMul, 0.65 * open);
    }

    // Converging faceted diamond shards spiraling inward to center
    const shardCount = Math.max(4, Math.round(particles * 0.55));
    for (let i = 0; i < shardCount; i++) {
      const phase = rnd(i, seed + 10);
      const prog = clamp((u * 1.25 - phase * 0.45) / 0.8);
      const inward = 1 - ease(prog);
      if (prog <= 0 || inward <= 0.05) continue;
      const ang = phase * TAU + u * 4.2 + i * 0.8;
      const rad = (10 + 18 * rnd(i, seed + 19)) * inward + 3;
      const sx = Math.cos(ang) * rad * 0.52;
      const sy = Math.sin(ang) * rad * 1.05;
      const shScale = (0.34 + 0.32 * rnd(i, seed + 23)) * Math.sin(Math.PI * clamp(prog));
      drawDiamondShard(g, sx, sy, shScale, ang + Math.PI * 0.5, c, ink, 0.9, i);
    }

    // Condensing bright central core & crystalline starburst
    const coreRad = (2.5 + 7.5 * charge) * open;
    radialGlow(g, 0, 0, coreRad * 1.8, coreRad * 1.8, c.white, c.sky + 'aa', c.frost + '00', 0.85);
    starFlare(g, 0, 0, coreRad * 1.15 * widthMul, coreRad * 1.55, c, 0.5 + 0.5 * charge);

    // Pre-release miniature crystal tips forming around muzzle at late u
    if (u > 0.55) {
      const tipGrow = ease((u - 0.55) / 0.45);
      for (let i = -1; i <= 1; i++) {
        drawCrystalSpike(g, 1, i * 2.5, i * 0.48, 8.5 * tipGrow, 2.1 * tipGrow * widthMul, c, ink, 0.9, i + seed);
      }
    }

    g.restore();
  }

  function projectile(g, { u, scale = 1, settings, material: c, geometry: geom, start, targets }) {
    const s = settings ?? {};
    const alpha = s.alpha ?? 1;
    const widthMul = clamp(s.width ?? 1, 0.25, 3);
    const ink = s.ink ?? 1;
    const impactMul = s.impact ?? 1;
    const trailMul = clamp(s.trail ?? 1, 0.2, 3);
    const particles = Math.max(2, Math.round(s.particles ?? 18));
    const seed = s.seed ?? 42;

    const sx0 = start?.x ?? 76;
    const sy0 = start?.y ?? 120;
    const target = targets?.[0] ?? { x: 240, y: 120, width: 26 };
    const dx = target.x - sx0;
    const dy = target.y - sy0;
    const dist = Math.hypot(dx, dy) || 1;
    const ang = Math.atan2(dy, dx);

    // Rapid beam extension (Panel 2 Release -> Panel 3 Sustain)
    const reach = easeOut(clamp(u / 0.18));
    const beamLen = dist * reach;
    const surge = u < 0.2 ? 1 + 0.22 * Math.sin(clamp(u / 0.2) * Math.PI) : 1 + 0.05 * Math.sin(u * 40);
    const th = scale * widthMul * surge;

    g.save();
    g.globalAlpha *= alpha;

    // 1. Beam body in rotated anchor-to-target frame
    g.save();
    g.translate(sx0, sy0);
    g.rotate(ang);

    // Frost vapor halo along beam
    const haloSteps = Math.max(4, Math.round(9 * trailMul));
    for (let i = 0; i < haloSteps; i++) {
      const f = (i + 0.5) / haloSteps;
      const hx = beamLen * f;
      const hy = Math.sin(f * 9 - u * 16 + i) * 2.4 * th;
      drawMistPuff(g, hx, hy, 18 * Math.sqrt(scale), (9 + 3 * Math.sin(i + u * 8)) * th, c, 0.34);
    }

    // Wide translucent frost glow envelope
    const outerH = 7.4 * th;
    const midH = 4.6 * th;
    const innerH = 2.4 * th;
    const coreH = Math.max(0.8, 1.15 * th);
    const neck = Math.min(14 * scale, beamLen * 0.25);

    if (beamLen > 2) {
      // Subtle dark-ice outer ink rim for crisp 16-bit silhouette readability
      if (ink > 0) {
        const inkPad = Math.min(1.4, ink * 0.85);
        poly(g, [
          [0, -(outerH * 0.55 + inkPad)],
          [neck, -(outerH + inkPad)],
          [beamLen - 4, -(outerH * 0.78 + inkPad)],
          [beamLen, 0],
          [beamLen - 4, outerH * 0.78 + inkPad],
          [neck, outerH + inkPad],
          [0, outerH * 0.55 + inkPad],
        ], c.ink, 0.55);
      }

      // Main deep-cobalt beam envelope
      poly(g, [
        [0, -outerH * 0.52],
        [neck, -outerH],
        [beamLen - 3, -outerH * 0.78],
        [beamLen, 0],
        [beamLen - 3, outerH * 0.78],
        [neck, outerH],
        [0, outerH * 0.52],
      ], c.sapphire, 0.92);

      // Faceted crystalline ridges / protruding ice teeth along upper and lower beam edge
      if (beamLen > 12) {
        const ridgeCount = Math.max(5, Math.round(beamLen / 11));
        const flowShift = (u * 4.8) % 1;
        for (let i = 0; i < ridgeCount; i++) {
          const t0 = clamp((i + flowShift * 0.6) / ridgeCount);
          const rx = lerp(6, Math.max(8, beamLen - 5), t0);
          const side = i % 2 === 0 ? -1 : 1;
          const j = rnd(i, seed + Math.floor(u * 12) % 3);
          const finH = (outerH * (0.95 + 0.58 * j));
          const finW = 7.5 + 5 * rnd(i + 3, seed);
          const tipX = clamp(rx + finW * 0.72, 2, beamLen);
          poly(g, [
            [Math.max(2, rx - finW * 0.45), side * midH * 0.45],
            [tipX, side * finH],
            [clamp(rx + finW, 3, beamLen), side * midH * 0.35],
          ], i % 3 === 0 ? c.cyan : c.royal, 0.88);
          strokePts(g, [
            [Math.max(2, rx - finW * 0.45), side * midH * 0.45],
            [tipX, side * finH],
          ], c.pale, Math.max(0.55, 0.7 * scale), 0.75);
        }
      }

      // Mid vivid frost-cyan layer
      poly(g, [
        [0, -midH * 0.55],
        [neck * 0.9, -midH],
        [beamLen - 2, -midH * 0.72],
        [beamLen, 0],
        [beamLen - 2, midH * 0.72],
        [neck * 0.9, midH],
        [0, midH * 0.55],
      ], c.frost, 0.95);

      // Internal diagonal crystal facets inside the beam body
      if (beamLen > 14) {
        const facetCount = Math.max(4, Math.round(beamLen / 16));
        for (let i = 0; i < facetCount; i++) {
          const fx = lerp(10, Math.max(12, beamLen - 8), ((i / facetCount + u * 2.4) % 1));
          const side = i % 2 === 0 ? -1 : 1;
          poly(g, [
            [fx - 6, 0],
            [fx + 2, side * midH * 0.85],
            [fx + 9, 0],
          ], c.sky, 0.58);
        }
      }

      // Swirling helical frost energy ribbons wrapping the beam
      if (trailMul > 0.25) {
        for (let rIdx = 0; rIdx < 2; rIdx++) {
          const pts = [];
          const segs = 26;
          for (let i = 0; i <= segs; i++) {
            const f = i / segs;
            const px = beamLen * f;
            const env = Math.sin(Math.PI * clamp(f * 0.92 + 0.08));
            const py = Math.sin(f * 15 - u * 28 + rIdx * Math.PI) * outerH * (0.85 + 0.35 * env);
            pts.push([px, py]);
          }
          strokePts(g, pts, rIdx === 0 ? c.cyan : c.ice, Math.max(0.7, (1.15 - rIdx * 0.3) * th), 0.78);
        }
      }

      // Bright sky-cyan inner beam
      poly(g, [
        [0, -innerH * 0.6],
        [neck * 0.7, -innerH],
        [beamLen - 1, -innerH * 0.68],
        [beamLen, 0],
        [beamLen - 1, innerH * 0.68],
        [neck * 0.7, innerH],
        [0, innerH * 0.6],
      ], c.pale, 0.96);

      // Pure white razor core with animated energy pulse nodes
      poly(g, [
        [0, -coreH * 0.7],
        [neck * 0.5, -coreH],
        [beamLen, -coreH * 0.55],
        [beamLen, coreH * 0.55],
        [neck * 0.5, coreH],
        [0, coreH * 0.7],
      ], c.white, 1);

      // Traveling luminous pulse chevrons along core
      for (let i = 0; i < 4; i++) {
        const pf = (i * 0.25 + u * 3.6) % 1;
        const px = beamLen * pf;
        if (px > 6 && px < beamLen - 4) {
          poly(g, [
            [px - 5, 0],
            [px + 1, -coreH * 1.9],
            [px + 5, 0],
            [px + 1, coreH * 1.9],
          ], c.white, 0.85);
        }
      }

      // Leading faceted ice spearhead while beam extends (u < 0.18)
      if (reach < 0.99 && beamLen > 3) {
        const tipLen = Math.min(beamLen, 18 * scale);
        drawCrystalSpike(g, beamLen - tipLen * 0.68, 0, 0, tipLen, 4.5 * th, c, ink, 0.98, seed + 5);
        starFlare(g, beamLen, 0, 7 * scale, 7 * th, c, 0.95);
      }

      // Flying diamond ice shards & frost sparks streaming along beam
      if (beamLen > 14) {
        const shardCount = Math.max(3, Math.round(particles * 0.55 * trailMul));
        for (let i = 0; i < shardCount; i++) {
          const f = (rnd(i, seed + 31) + u * (1.8 + 0.8 * rnd(i, seed + 33))) % 1;
          const sx = lerp(10, beamLen * 0.96, f);
          const side = i % 2 === 0 ? -1 : 1;
          const sy = side * (outerH * 0.95 + (4 + 8 * rnd(i, seed + 37)) * th * Math.sqrt(f));
          const sc = (0.30 + 0.34 * rnd(i, seed + 41)) * scale;
          drawDiamondShard(g, sx, sy, sc, Math.PI * 0.5 + side * 0.25, c, ink, 0.88, i);
        }
      }
    }

    // 2. Muzzle crystal flare & receding frost seal at start (0, 0 in beam space)
    const releaseBoost = u < 0.26 ? 1 + 0.55 * (1 - u / 0.26) : 1;
    g.save();
    g.scale(scale, scale);
    drawFrostRing(g, 0, 0, 8.5 * widthMul, 19 * releaseBoost, u + 0.5, c, widthMul, 0.85, 1.2);

    // Explosive radial crystal spikes at muzzle
    for (let i = 0; i < geom.muzzleSpikes.length; i++) {
      const sp = geom.muzzleSpikes[i];
      const spLen = sp.len * releaseBoost * (0.85 + 0.15 * Math.sin(u * 26 + i));
      drawCrystalSpike(g, 1, 0, sp.a, spLen, sp.w * widthMul, c, ink, 0.92, i + seed);
    }
    radialGlow(g, 2, 0, 16 * releaseBoost, 16 * releaseBoost * widthMul, c.white, c.cyan + 'aa', c.abyss + '00', 0.9);
    starFlare(g, 2, 0, 11 * releaseBoost, 14 * releaseBoost * widthMul, c, 1);
    g.restore();

    // 3. Continuous icy spike contact bloom at target end once beam reaches target
    if (reach >= 0.82) {
      const contactGrow = ease(clamp((u - 0.15) / 0.22));
      const cSize = scale * impactMul * (0.72 + 0.28 * contactGrow);
      g.save();
      g.translate(dist, 0);
      g.scale(cSize, cSize);

      radialGlow(g, 0, 0, 22, 22, c.white, c.sky + 'bb', c.abyss + '00', 0.85 * contactGrow);
      // Erupting crystal crown along impact plane
      const contactSpikes = [
        { a: -1.65, len: 22, w: 4.4 },
        { a: -1.18, len: 28, w: 5.2 },
        { a: -0.68, len: 24, w: 4.6 },
        { a: -2.18, len: 17, w: 3.6 },
        { a: 0.65, len: 18, w: 3.8 },
        { a: 1.22, len: 19, w: 4.0 },
        { a: -0.15, len: 20, w: 4.2 },
      ];
      for (let i = 0; i < contactSpikes.length; i++) {
        const sp = contactSpikes[i];
        const flicker = 0.88 + 0.14 * Math.sin(u * 28 + i * 1.9);
        drawCrystalSpike(
          g, 0, 0, sp.a,
          sp.len * contactGrow * flicker,
          sp.w * contactGrow,
          c, ink, 0.94, i + seed + 70
        );
      }
      starFlare(g, 0, 0, 12 * contactGrow, 13 * contactGrow, c, 0.95);
      g.restore();
    }

    g.restore();
    g.restore();
  }

  function impact(g, { u, scale = 1, settings, material: c, geometry: geom, start, targets }) {
    if (u < 0 || u >= 1) return;
    const s = settings ?? {};
    const alpha = s.alpha ?? 1;
    const widthMul = clamp(s.width ?? 1, 0.25, 3);
    const ink = s.ink ?? 1;
    const impactMul = s.impact ?? 1;
    const trailMul = clamp(s.trail ?? 1, 0.2, 3);
    const particles = Math.max(3, Math.round(s.particles ?? 18));
    const seed = s.seed ?? 42;

    const sx0 = start?.x ?? 76;
    const sy0 = start?.y ?? 120;
    const target = targets?.[0] ?? { x: 240, y: 120, width: 26 };
    const tx = target.x;
    const ty = target.y;

    g.save();
    g.globalAlpha *= alpha;

    // 1. Collapsing beam trail on early u (u = 0..0.28)
    if (u < 0.28) {
      const collapse = ease(u / 0.28);
      const beamAlpha = 1 - collapse;
      const dx = tx - sx0;
      const dy = ty - sy0;
      const dist = Math.hypot(dx, dy) || 1;
      const ang = Math.atan2(dy, dx);
      const tailStart = dist * collapse * 0.82;
      const th = scale * widthMul * (1 - collapse * 0.86);

      g.save();
      g.globalAlpha *= beamAlpha;
      g.translate(sx0, sy0);
      g.rotate(ang);

      if (dist - tailStart > 2 && th > 0.05) {
        const outerH = 6.2 * th;
        const innerH = 2.1 * th;
        poly(g, [
          [tailStart, -outerH * 0.3],
          [lerp(tailStart, dist, 0.4), -outerH],
          [dist, -outerH * 0.65],
          [dist, outerH * 0.65],
          [lerp(tailStart, dist, 0.4), outerH],
          [tailStart, outerH * 0.3],
        ], c.frost, 0.78);
        poly(g, [
          [tailStart, -innerH * 0.25],
          [lerp(tailStart, dist, 0.35), -innerH],
          [dist, -innerH * 0.5],
          [dist, innerH * 0.5],
          [lerp(tailStart, dist, 0.35), innerH],
          [tailStart, innerH * 0.25],
        ], c.white, 0.95);
      }

      // Fading muzzle rune ring at start
      if (u < 0.18) {
        const ringFade = 1 - u / 0.18;
        g.save();
        g.scale(scale, scale);
        drawFrostRing(g, 0, 0, 7 * widthMul * ringFade, 16 * ringFade, u, c, widthMul, 0.65 * ringFade, 2);
        g.restore();
      }
      g.restore();
    }

    // 2. Full ice crystal burst, radial spikes, shattering diamond shards & cold mist at targets[0]
    const size = scale * impactMul;
    const grow = easeOut(clamp((u + 0.04) / 0.20));
    const subside = ease(clamp((u - 0.42) / 0.58));
    const crystalScale = grow * (1 - 0.78 * subside);
    const crystalFade = 1 - ease(clamp((u - 0.56) / 0.44));

    g.save();
    g.translate(tx, ty);
    g.scale(size, size);

    // Cold mist dissipation cloud (Panel 4 -> Panel 5)
    const mistExpand = easeOut(clamp(u / 0.55));
    const mistFade = Math.sin(Math.PI * clamp(u * 0.95 + 0.05));
    const mistCount = Math.max(4, Math.round(7 * trailMul));
    for (let i = 0; i < mistCount; i++) {
      const ang = (i / mistCount) * TAU + rnd(i, seed + 90) * 0.5;
      const dist = (6 + 24 * mistExpand) * (0.6 + 0.5 * rnd(i, seed + 91));
      const mx = Math.cos(ang) * dist;
      const my = Math.sin(ang) * dist * 0.62 + 6 * u;
      drawMistPuff(g, mx, my, 10 + 11 * mistExpand, 7 + 7 * mistExpand, c, 0.45 * mistFade);
    }

    // Radial frost shockwave ring
    if (u < 0.52) {
      const shock = easeOut(u / 0.52);
      const shockFade = 1 - shock;
      const sr = 10 + 34 * shock;
      g.save();
      g.globalAlpha *= shockFade * 0.85;
      g.beginPath();
      g.ellipse(0, 2, sr, sr * 0.52, 0, 0, TAU);
      g.strokeStyle = c.pale;
      g.lineWidth = Math.max(0.6, 1.6 * (1 - shock * 0.6));
      g.stroke();
      g.restore();
    }

    // Main radial faceted ice crystal crown (back-to-front by layer)
    if (crystalScale > 0.04 && crystalFade > 0.01) {
      radialGlow(g, 0, -4, 30 * crystalScale, 26 * crystalScale, c.white, c.cyan + 'aa', c.abyss + '00', 0.8 * crystalFade);

      const ordered = [...geom.impactSpikes].sort((a, b) => a.layer - b.layer);
      for (let i = 0; i < ordered.length; i++) {
        const sp = ordered[i];
        const jLen = 0.88 + 0.24 * rnd(i, seed + 101);
        const jW = 0.9 + 0.2 * rnd(i, seed + 105);
        const ox = Math.cos(sp.a) * 3.5 * crystalScale;
        const oy = Math.sin(sp.a) * 2.5 * crystalScale;
        drawCrystalSpike(
          g,
          ox,
          oy,
          sp.a,
          sp.len * jLen * crystalScale,
          sp.w * jW * crystalScale,
          c,
          ink,
          crystalFade * (sp.layer === 0 ? 0.85 : 0.98),
          i + seed + 110
        );
      }
    }

    // Bright impact flash & radial light rays on early u
    if (u < 0.38) {
      const flash = 1 - ease(u / 0.38);
      radialGlow(g, 0, 0, 22 * (1 + u), 22 * (1 + u), c.white, c.ice + 'cc', c.cyan + '00', flash * 0.95);
      starFlare(g, 0, 0, 18 * flash + 4, 22 * flash + 4, c, flash);
    }

    // Shattering diamond shards & frost dust motes (Panel 4 -> Panel 5)
    const shardCount = Math.max(4, Math.round(particles * 0.9));
    for (let i = 0; i < shardCount; i++) {
      const dir = -Math.PI * (0.06 + 0.88 * rnd(i, seed + 120)) + (rnd(i, seed + 121) - 0.5) * 0.45;
      const speed = 18 + 38 * rnd(i, seed + 122);
      const flight = easeOut(clamp(u * (0.92 + 0.25 * rnd(i, seed + 123))));
      const life = 1 - ease(clamp((u - 0.55 - 0.15 * rnd(i, seed + 124)) / 0.45));
      if (life <= 0.01) continue;

      const sx = Math.cos(dir) * speed * flight;
      const sy = Math.sin(dir) * speed * flight + 18 * u * u;
      const rot = dir + Math.PI * 0.5 + (rnd(i, seed + 125) - 0.5) * 5 * u;
      const shScale = (0.36 + 0.46 * rnd(i, seed + 126)) * (0.4 + 0.6 * grow) * (1 - 0.35 * u);

      drawDiamondShard(g, sx, sy, shScale, rot, c, ink, life, i);
    }

    // Fine sparkling frost dust motes lingering in dissipation
    const moteCount = Math.max(4, Math.round(particles * 0.7));
    for (let i = 0; i < moteCount; i++) {
      const ang = rnd(i, seed + 140) * TAU;
      const rad = (8 + 30 * rnd(i, seed + 141)) * (0.3 + 0.85 * easeOut(u));
      const mx = Math.cos(ang) * rad;
      const my = Math.sin(ang) * rad * 0.72 - 6 * u;
      const twinkle = 0.5 + 0.5 * Math.sin(u * 20 + i * 2.3);
      const fadeMote = (1 - ease(clamp((u - 0.4) / 0.6))) * twinkle;
      if (fadeMote <= 0.05) continue;
      g.save();
      g.globalAlpha *= fadeMote;
      g.fillStyle = i % 3 === 0 ? c.white : c.pale;
      const sz = i % 4 === 0 ? 1.5 : 1;
      g.fillRect(Math.round(mx), Math.round(my), sz, sz);
      g.restore();
    }

    g.restore();
    g.restore();
  }

  registerVfxOverride('ice_beam', { geometry, material, casting, projectile, impact });
})();
