// water_wave — procedural Canvas 2D VFX override authored from lab/references/water_wave/sheet.png.
(() => {
  const material = {
    ink: '#0b1933',
    abyss: '#113163',
    deep: '#195096',
    cerulean: '#2478c9',
    azure: '#38a5e8',
    cyan: '#69d2fa',
    aqua: '#a6ecff',
    foam: '#dcf8ff',
    white: '#ffffff',
    mist: '#528ec2',
    wardOuter: '#654292',
    wardMid: '#a77bd4',
    wardRim: '#d3bbff',
    wardCore: '#f5ebff',
  };

  const geometry = {
    // Orbiting droplets during casting hydro-vortex: [angleOffset, radiusFactor, size, speedMul]
    castDrops: [
      [0.35, 1.24, 1.00, 1.15], [1.45, 1.38, 0.85, 0.95], [2.40, 1.18, 1.05, 1.25],
      [3.45, 1.42, 0.80, 1.05], [4.35, 1.28, 0.95, 1.20], [5.30, 1.35, 0.75, 0.90],
      [0.95, 1.48, 0.70, 1.30], [2.95, 1.52, 0.90, 0.85], [4.85, 1.16, 0.80, 1.35],
      [5.90, 1.45, 0.85, 1.00], [1.90, 1.32, 0.72, 1.10], [3.95, 1.50, 0.78, 0.95],
    ],
    // Spray droplets arcing over the curling wave crest: [arcFrac, liftOffset, size, phaseSpeed, isBubble]
    crestDrops: [
      [0.12, 5.5, 0.85, 1.30, 0], [0.24, 8.0, 1.00, 1.15, 0],
      [0.36, 9.5, 0.75, 1.40, 1], [0.48, 10.5, 1.10, 1.20, 0],
      [0.60, 9.0, 0.90, 1.35, 0], [0.72, 7.5, 0.80, 1.45, 1],
      [0.84, 6.0, 0.95, 1.25, 0], [0.94, 4.5, 0.75, 1.50, 0],
      [0.30, 12.0, 0.70, 1.10, 1], [0.66, 11.5, 0.85, 1.28, 0],
    ],
    // Crashing impact plumes: [angleFromUp, heightMul, widthMul, curlDir, baseShift]
    impactPlumes: [
      [0.00, 1.00, 1.05, 1, 0.0],
      [-0.36, 0.84, 0.92, -1, -2.2],
      [0.36, 0.82, 0.92, 1, 2.2],
      [-0.72, 0.68, 0.84, -1, -4.4],
      [0.72, 0.66, 0.84, 1, 4.4],
      [-1.08, 0.48, 0.76, -1, -6.5],
      [1.08, 0.46, 0.76, 1, 6.5],
    ],
    // Flying impact droplets & foam beads: [angle, reach, peakLift, size, isBubble]
    impactDrops: [
      [-2.52, 26, 26, 0.95, 0], [-2.22, 30, 35, 1.05, 0], [-1.92, 24, 42, 0.85, 1],
      [-1.68, 18, 46, 1.10, 0], [-1.42, 18, 45, 0.90, 1], [-1.18, 25, 41, 1.05, 0],
      [-0.90, 31, 34, 0.95, 0], [-0.62, 27, 25, 0.85, 1], [-2.78, 22, 16, 0.80, 0],
      [-0.34, 23, 15, 0.80, 0], [-2.05, 34, 29, 0.75, 1], [-1.55, 11, 49, 0.95, 0],
      [-1.02, 34, 28, 0.75, 1], [-2.38, 19, 24, 0.70, 1], [-0.76, 20, 23, 0.70, 0],
      [-1.78, 28, 37, 0.80, 0], [-1.28, 28, 36, 0.80, 1], [-2.65, 31, 18, 0.75, 0],
      [-0.48, 31, 17, 0.75, 0], [-1.50, 24, 38, 0.70, 1],
    ],
  };

  const GROUND_Y = 146;
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = n => {
    const t = clamp(n);
    return t * t * (3 - 2 * t);
  };
  const rnd = (a, b = 0) => {
    const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };

  function visualScale(scale) {
    if (scale <= 1) return Math.max(0.35, scale);
    return 1 + Math.min(1.55, (scale - 1) * 0.38);
  }

  function poly(g, pts, fill, alpha = 1) {
    if (alpha <= 0.005 || pts.length < 3) return;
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
    if (alpha <= 0.005 || pts.length < 2) return;
    g.save();
    g.globalAlpha *= alpha;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    if (closed) g.closePath();
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.lineWidth = Math.max(0.4, width);
    g.strokeStyle = color;
    g.stroke();
    g.restore();
  }

  function softGlow(g, x, y, rx, ry, innerColor, midColor, outerColor, alpha = 0.5) {
    if (alpha <= 0.005 || rx <= 0.2 || ry <= 0.2) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    g.scale(Math.max(0.05, rx), Math.max(0.05, ry));
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.45, midColor);
    grad.addColorStop(1, outerColor);
    g.fillStyle = grad;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }

  function starFlare(g, x, y, rx, ry, color, alpha = 1) {
    if (alpha <= 0.01 || rx <= 0.4 || ry <= 0.4) return;
    const kx = Math.max(0.65, rx * 0.16);
    const ky = Math.max(0.65, ry * 0.16);
    poly(g, [
      [x - rx, y], [x - kx, y - ky],
      [x, y - ry], [x + kx, y - ky],
      [x + rx, y], [x + kx, y + ky],
      [x, y + ry], [x - kx, y + ky],
    ], color, alpha);
  }

  function teardrop(g, x, y, len, rad, angle, c, ink = 1, alpha = 1) {
    if (alpha <= 0.01 || len < 0.8 || rad < 0.35) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    g.rotate(angle);
    g.beginPath();
    g.moveTo(len, 0);
    g.bezierCurveTo(len * 0.35, -rad, -len * 0.55, -rad * 1.15, -len * 0.72, 0);
    g.bezierCurveTo(-len * 0.55, rad * 1.15, len * 0.35, rad, len, 0);
    g.closePath();
    if (ink > 0) {
      g.lineWidth = Math.max(0.6, ink * 0.85);
      g.lineJoin = 'round';
      g.strokeStyle = c.ink;
      g.stroke();
    }
    g.fillStyle = c.cerulean;
    g.fill();

    // Bright upper crescent highlight
    g.beginPath();
    g.moveTo(len * 0.65, -rad * 0.15);
    g.quadraticCurveTo(0, -rad * 0.85, -len * 0.48, -rad * 0.25);
    g.quadraticCurveTo(0, -rad * 0.25, len * 0.65, -rad * 0.15);
    g.closePath();
    g.fillStyle = c.cyan;
    g.fill();

    // Specular bead
    g.fillStyle = c.white;
    g.fillRect(Math.round(-len * 0.22), Math.round(-rad * 0.42), Math.max(1, Math.round(len * 0.26)), 1);
    g.restore();
  }

  function foamBubble(g, x, y, r, c, ink = 1, alpha = 1) {
    if (alpha <= 0.01 || r < 0.6) return;
    g.save();
    g.globalAlpha *= alpha;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    if (ink > 0) {
      g.lineWidth = Math.max(0.55, ink * 0.65);
      g.strokeStyle = c.ink;
      g.stroke();
    }
    g.fillStyle = c.cerulean;
    g.fill();
    g.beginPath();
    g.arc(x, y, Math.max(0.3, r * 0.72), Math.PI * 0.9, Math.PI * 1.6);
    g.lineWidth = Math.max(0.55, r * 0.34);
    g.strokeStyle = c.aqua;
    g.stroke();
    g.fillStyle = c.white;
    g.fillRect(Math.round(x - r * 0.42), Math.round(y - r * 0.45), 1, 1);
    g.restore();
  }

  function waterRipple(g, cx, cy, rx, ry, c, alpha = 1) {
    if (alpha <= 0.01 || rx <= 0.5 || ry <= 0.2) return;
    g.save();
    g.globalAlpha *= alpha;
    g.strokeStyle = c.cerulean;
    g.lineWidth = 1.0;
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = c.cyan;
    g.lineWidth = 0.75;
    g.beginPath();
    g.ellipse(cx, cy, rx * 0.78, ry * 0.76, 0, Math.PI * 0.05, Math.PI * 0.95);
    g.stroke();
    g.strokeStyle = c.foam;
    g.lineWidth = 0.55;
    g.beginPath();
    g.ellipse(cx, cy, rx * 0.52, ry * 0.52, 0, Math.PI * 1.08, Math.PI * 1.92);
    g.stroke();
    g.restore();
  }

  // Purple ward barrier ring & deflected lateral water mist when target.ward is active.
  function drawWardRing(g, cx, cy, wu, sEff, c, ink = 1, alpha = 1) {
    if (wu < 0 || wu >= 1 || alpha <= 0.01) return;
    const fade = 1 - ease((wu - 0.35) / 0.65);
    const r = (6 + 17 * ease(wu / 0.8)) * sEff;
    const rx = r * 0.40;
    const ry = r;
    g.save();
    g.globalAlpha *= alpha * fade;

    softGlow(g, cx, cy, rx * 1.8, ry * 1.15, c.wardCore + '99', c.wardMid + '55', c.wardOuter + '00', 0.65);

    g.strokeStyle = c.wardOuter;
    g.lineWidth = Math.max(1.2, 2.2 * sEff);
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = c.wardRim;
    g.lineWidth = Math.max(0.8, 1.2 * sEff);
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    g.stroke();

    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + wu * 2.4;
      const sx = cx + Math.cos(a) * rx;
      const sy = cy + Math.sin(a) * ry;
      starFlare(g, sx, sy, 2.2 * sEff, 2.2 * sEff, i % 2 ? c.wardCore : c.wardRim, 0.95);
    }

    // Deflected lateral water droplets bouncing off the ward face
    for (let i = 0; i < 6; i++) {
      const dir = i % 2 === 0 ? -1 : -0.7;
      const ang = Math.PI + (i - 2.5) * 0.36;
      const dist = (6 + 18 * ease(wu)) * sEff;
      const dx = cx + Math.cos(ang) * dist * 0.7 * Math.abs(dir);
      const dy = Math.min(GROUND_Y - 1, cy + Math.sin(ang) * dist * 0.85 + 10 * wu * wu * sEff);
      teardrop(g, dx, dy, 2.8 * sEff, 1.05 * sEff, ang, c, ink, 0.85);
    }

    g.restore();
  }

  // Reference frames 1-3: swirling circular hydro-vortex orb with curved spiral arms & luminous aqua core.
  function drawHydroVortexOrb(g, cx, cy, radius, spin, stretch, c, ink, alpha) {
    if (radius < 1.5 || alpha <= 0.01) return;
    const armCount = 5;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(cx, cy);
    g.scale(1 + stretch * 0.16, 1 - stretch * 0.08);

    // Outer soft aura
    softGlow(g, 0, 0, radius * 1.45, radius * 1.45, c.aqua + '88', c.azure + '44', c.deep + '00', 0.6);

    // Base deep-blue vortex body with ink rim
    g.beginPath();
    g.arc(0, 0, radius * 0.82, 0, Math.PI * 2);
    if (ink > 0) {
      g.lineWidth = Math.max(0.7, ink * 1.05);
      g.strokeStyle = c.ink;
      g.stroke();
    }
    const baseGrad = g.createRadialGradient(0, 0, radius * 0.12, 0, 0, radius * 0.85);
    baseGrad.addColorStop(0, c.cyan);
    baseGrad.addColorStop(0.55, c.cerulean);
    baseGrad.addColorStop(1, c.abyss);
    g.fillStyle = baseGrad;
    g.fill();

    // Swept spiral crescent arms curling outward
    for (let i = 0; i < armCount; i++) {
      const a0 = spin + i * ((Math.PI * 2) / armCount);
      const pts = [];
      const innerPts = [];
      const hiPts = [];
      const steps = 14;
      for (let j = 0; j <= steps; j++) {
        const f = j / steps;
        const ang = a0 + f * 1.95;
        const rMid = radius * (0.18 + 0.88 * Math.pow(f, 0.82));
        const halfW = radius * (0.14 + 0.17 * Math.sin(Math.PI * Math.pow(f, 0.72))) * (1 - 0.52 * Math.pow(f, 2.2));
        const nx = Math.cos(ang);
        const ny = Math.sin(ang);
        pts.push([nx * (rMid + halfW), ny * (rMid + halfW)]);
        innerPts.push([nx * Math.max(0.5, rMid - halfW * 0.8), ny * Math.max(0.5, rMid - halfW * 0.8)]);
        if (j >= 1 && j <= steps - 1) {
          hiPts.push([nx * (rMid + halfW * 0.15), ny * (rMid + halfW * 0.15)]);
        }
      }
      const armPoly = pts.concat(innerPts.reverse());
      if (ink > 0) {
        strokePts(g, armPoly, c.ink, Math.max(0.65, ink * 0.95), 0.92, true);
      }
      poly(g, armPoly, i % 2 === 0 ? c.cerulean : c.deep, 0.96);
      strokePts(g, pts.slice(2, -1), c.azure, Math.max(0.9, radius * 0.12), 0.88);
      strokePts(g, hiPts, c.cyan, Math.max(0.75, radius * 0.085), 0.95);
      strokePts(g, hiPts.slice(0, 7), c.foam, Math.max(0.55, radius * 0.05), 0.9);
    }

    // Inner rapid-spin aqua spiral ribbons
    for (let i = 0; i < 3; i++) {
      const a0 = spin * 1.45 + i * ((Math.PI * 2) / 3) + 0.4;
      const arcPts = [];
      for (let j = 0; j <= 10; j++) {
        const f = j / 10;
        const ang = a0 + f * 1.55;
        const rr = radius * (0.10 + 0.42 * f);
        arcPts.push([Math.cos(ang) * rr, Math.sin(ang) * rr]);
      }
      strokePts(g, arcPts, c.aqua, Math.max(0.9, radius * 0.14), 0.95);
      strokePts(g, arcPts.slice(0, 6), c.white, Math.max(0.65, radius * 0.08), 0.95);
    }

    // Luminous aqua-white vortex core
    const coreR = Math.max(1.5, radius * 0.28);
    softGlow(g, 0, 0, coreR * 2.2, coreR * 2.2, c.white, c.aqua + 'cc', c.cyan + '00', 0.92);
    g.fillStyle = c.aqua;
    g.beginPath();
    g.arc(0, 0, coreR * 0.85, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = c.white;
    g.beginPath();
    g.arc(0, 0, coreR * 0.52, 0, Math.PI * 2);
    g.fill();

    g.restore();
  }

  // Reference frames 4-8: classic curling ocean tidal wave anchored on ground y = GROUND_Y.
  function drawTidalWave(g, wx, gy, grow, u, sEff, wMul, c, ink, alpha, seed) {
    if (alpha <= 0.01) return;
    const heightScale = 0.68 + 0.32 * wMul;
    const H = (22 + 23 * grow) * sEff * heightScale;
    const W = (33 + 27 * grow) * sEff * (0.85 + 0.15 * wMul);
    const curlDrop = lerp(0.47, 0.28, grow);
    const curlIn = lerp(0.30, 0.21, grow);
    const flutter = Math.sin(u * 14) * 0.03;

    g.save();
    g.globalAlpha *= alpha;
    g.translate(wx, gy);

    // Subtle ground glow under wave front
    softGlow(g, -W * 0.12, -2 * sEff, W * 0.55, 7 * sEff, c.aqua + '55', c.azure + '28', c.deep + '00', 0.55);

    const traceWavePath = (ctx) => {
      ctx.beginPath();
      // Back wake tail on ground
      ctx.moveTo(-W * 0.72, 0);
      // Concave sweeping back wall up to crown
      ctx.bezierCurveTo(
        -W * 0.48, -H * 0.07,
        -W * 0.32, -H * 0.40,
        -W * 0.17, -H * 0.74
      );
      // Rounded crest peak arching forward
      ctx.bezierCurveTo(
        -W * 0.04, -H * (0.98 + flutter),
        W * 0.15, -H * (1.04 + flutter),
        W * 0.30, -H * 0.87
      );
      // Overhanging hooked curl tip
      ctx.quadraticCurveTo(
        W * 0.42, -H * 0.68,
        W * 0.35, -H * curlDrop
      );
      // Sharp downward claw hook into barrel opening
      ctx.quadraticCurveTo(
        W * 0.30, -H * (curlDrop - 0.08),
        W * curlIn, -H * (curlDrop + 0.04)
      );
      // Hollow C-shaped under-curl pocket ceiling
      ctx.bezierCurveTo(
        W * 0.20, -H * 0.57,
        W * 0.05, -H * 0.61,
        -W * 0.05, -H * 0.43
      );
      // Steep inner face down to planted forward foot
      ctx.bezierCurveTo(
        -W * 0.11, -H * 0.25,
        -W * 0.03, -H * 0.10,
        W * 0.13, -H * 0.02
      );
      // Forward toe touching ground
      ctx.quadraticCurveTo(W * 0.18, 0, W * 0.10, 0);
      // Ruffled horizontal ground base skirt returning to tail
      ctx.quadraticCurveTo(-W * 0.05, -1.6 * sEff, -W * 0.20, 0);
      ctx.quadraticCurveTo(-W * 0.34, -1.4 * sEff, -W * 0.48, 0);
      ctx.quadraticCurveTo(-W * 0.60, -1.1 * sEff, -W * 0.72, 0);
      ctx.closePath();
    };

    // 1. Crisp dark navy ink outline around entire wave silhouette
    traceWavePath(g);
    if (ink > 0) {
      g.lineJoin = 'round';
      g.lineCap = 'round';
      g.lineWidth = Math.max(0.85, ink * 1.25 * Math.min(1.45, sEff));
      g.strokeStyle = c.ink;
      g.stroke();
    }

    // 2. Clipped interior ocean shading, striations, barrel shadow & inner aqua light-vein
    g.save();
    traceWavePath(g);
    g.clip();

    const bodyGrad = g.createLinearGradient(-W * 0.55, 0, W * 0.28, -H);
    bodyGrad.addColorStop(0, c.abyss);
    bodyGrad.addColorStop(0.28, c.deep);
    bodyGrad.addColorStop(0.65, c.cerulean);
    bodyGrad.addColorStop(1, c.azure);
    g.fillStyle = bodyGrad;
    g.fillRect(-W * 0.8, -H * 1.15, W * 1.3, H * 1.25);

    // Deep indigo barrel overhang shadow inside the curl ceiling
    g.save();
    g.beginPath();
    g.moveTo(-W * 0.08, -H * 0.46);
    g.bezierCurveTo(W * 0.05, -H * 0.72, W * 0.26, -H * 0.72, W * 0.36, -H * curlDrop);
    g.lineTo(W * 0.18, -H * 0.45);
    g.quadraticCurveTo(W * 0.04, -H * 0.52, -W * 0.08, -H * 0.46);
    g.closePath();
    g.fillStyle = c.abyss;
    g.globalAlpha *= 0.78;
    g.fill();
    g.restore();

    // Swept internal water flow striations (curved cerulean -> azure -> cyan ribs)
    g.save();
    g.globalAlpha *= 0.55;
    g.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const f = i / 5;
      const sx0 = lerp(-W * 0.48, W * 0.03, f);
      const sy0 = -H * 0.03;
      const cx1 = lerp(-W * 0.25, -W * 0.03, f);
      const cy1 = -H * (0.36 + 0.14 * f);
      const ex = lerp(-W * 0.06, W * 0.24, f);
      const ey = -H * (0.68 + 0.20 * Math.sin(f * Math.PI));
      g.beginPath();
      g.moveTo(sx0, sy0);
      g.quadraticCurveTo(cx1, cy1, ex, ey);
      g.lineWidth = Math.max(0.8, (1.1 + 0.5 * (1 - f)) * sEff);
      g.strokeStyle = i % 2 === 0 ? c.azure : c.cyan;
      g.stroke();
    }
    g.restore();

    // Iconic bright aqua-white inner light-vein (forked glowing caustic vein from lower base up into crest)
    const drawVein = (color, widthMul, op) => {
      g.save();
      g.globalAlpha *= op;
      g.strokeStyle = color;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.lineWidth = Math.max(0.55, widthMul * sEff);

      // Main rising spine vein
      g.beginPath();
      g.moveTo(W * 0.04, -H * 0.05);
      g.bezierCurveTo(-W * 0.04, -H * 0.18, -W * 0.09, -H * 0.38, -W * 0.03, -H * 0.58);
      g.quadraticCurveTo(W * 0.03, -H * 0.73, W * 0.14, -H * 0.84);
      g.stroke();

      // Secondary lower horizontal vein running toward tail
      g.beginPath();
      g.moveTo(W * 0.08, -H * 0.03);
      g.quadraticCurveTo(-W * 0.12, -H * 0.07, -W * 0.44, -H * 0.03);
      g.stroke();

      // Upper fork branch
      g.beginPath();
      g.moveTo(-W * 0.06, -H * 0.42);
      g.quadraticCurveTo(-W * 0.15, -H * 0.54, -W * 0.12, -H * 0.68);
      g.stroke();
      g.restore();
    };
    drawVein(c.cyan, 3.0, 0.58);
    drawVein(c.aqua, 1.7, 0.88);
    drawVein(c.white, 0.75, 0.95);

    // Lower ruffled base foam highlights along ground
    g.beginPath();
    g.moveTo(-W * 0.68, -0.8 * sEff);
    g.quadraticCurveTo(-W * 0.30, -2.5 * sEff, W * 0.14, -0.8 * sEff);
    g.lineWidth = Math.max(0.7, 1.3 * sEff);
    g.strokeStyle = c.cyan;
    g.stroke();

    g.restore(); // end clip

    // 3. Thick frothy white-cyan curling foam crest cap along crown & curl hook
    const drawFoamCap = (inset, fill, op) => {
      g.save();
      g.globalAlpha *= op;
      g.fillStyle = fill;
      g.beginPath();
      // Outer curve following upper crown -> overhanging curl tip
      g.moveTo(-W * 0.15, -H * (0.74 - inset * 0.02));
      g.bezierCurveTo(
        -W * 0.03, -H * (0.98 + flutter - inset * 0.015),
        W * 0.16, -H * (1.03 + flutter - inset * 0.015),
        W * 0.31, -H * (0.86 - inset * 0.01)
      );
      g.quadraticCurveTo(
        W * (0.41 - inset * 0.02), -H * 0.68,
        W * (0.35 - inset * 0.02), -H * curlDrop
      );
      g.quadraticCurveTo(
        W * 0.30, -H * (curlDrop - 0.06),
        W * (curlIn + 0.02), -H * (curlDrop + 0.04)
      );
      // Scalloped bubbly lower edge curling back up across the crest
      const lobes = 5;
      for (let i = lobes; i >= 0; i--) {
        const lf = i / lobes;
        const bx = lerp(-W * 0.11, W * 0.25, lf);
        const by = -H * (0.64 + 0.22 * Math.sin(lf * Math.PI * 0.88)) + inset * 1.4 * sEff;
        const sag = (2.1 + 1.1 * Math.sin(lf * 9 + u * 10 + seed)) * sEff;
        const mx = bx - W * 0.03;
        const my = by + sag;
        g.quadraticCurveTo(mx, my, bx, by);
      }
      g.closePath();
      g.fill();
      g.restore();
    };

    drawFoamCap(2.2, c.cyan, 0.92);
    drawFoamCap(1.0, c.aqua, 0.95);
    drawFoamCap(0.0, c.foam, 0.98);

    // Bright pure white highlight rim along upper crest crown
    g.beginPath();
    g.moveTo(-W * 0.08, -H * 0.84);
    g.bezierCurveTo(W * 0.04, -H * 0.98, W * 0.20, -H * 0.97, W * 0.31, -H * 0.80);
    g.quadraticCurveTo(W * 0.37, -H * 0.64, W * 0.33, -H * (curlDrop + 0.03));
    g.lineWidth = Math.max(0.8, 1.5 * sEff);
    g.lineCap = 'round';
    g.strokeStyle = c.white;
    g.stroke();

    // Small ink-outlined foam curl tip bead if ink > 0
    if (ink > 0) {
      g.beginPath();
      g.moveTo(W * 0.34, -H * curlDrop);
      g.quadraticCurveTo(W * 0.29, -H * (curlDrop - 0.07), W * curlIn, -H * (curlDrop + 0.04));
      g.lineWidth = Math.max(0.7, ink * 0.95);
      g.strokeStyle = c.ink;
      g.stroke();
    }

    g.restore();
  }

  // Reference frames 9-13 (and per-target projectile splashes):
  // Fanning water plumes tipped with foam curls + blinding white-aqua base splash + ground ripples.
  function drawSplashBurst(g, tx, gy, t, impScale, sEff, shape, c, ink, alpha, seed, partCount) {
    if (t < 0 || t >= 1 || alpha <= 0.01) return;

    const burstRise = ease(t / 0.22);
    const plumeFall = ease((t - 0.26) / 0.64);
    const heightEnv = clamp(burstRise * (1 - 0.85 * plumeFall));
    const spreadEnv = 0.62 + 0.56 * ease(t / 0.72);
    const fade = 1 - ease((t - 0.72) / 0.28);

    g.save();
    g.globalAlpha *= alpha * fade;

    // 1. Expanding elliptical ground ripples on y = GROUND_Y (prominent in Frames 11-13)
    const ripRx = (15 + 31 * ease(t / 0.76)) * impScale;
    const ripRy = (3.4 + 2.2 * Math.sin(Math.PI * t)) * sEff;
    waterRipple(g, tx, gy, ripRx, ripRy, c, 0.78 * (1 - 0.45 * t));
    if (t > 0.18) {
      waterRipple(g, tx, gy, ripRx * 0.64, ripRy * 0.68, c, 0.65 * (1 - 0.35 * t));
    }

    // 2. Low ruffled splash skirt / collar on the ground
    const skirtW = (18 + 16 * spreadEnv) * impScale;
    const skirtH = (7 + 4 * heightEnv) * impScale;
    const skirtPts = [
      [tx - skirtW, gy],
      [tx - skirtW * 0.86, gy - skirtH * 0.65],
      [tx - skirtW * 0.58, gy - skirtH * 0.42],
      [tx - skirtW * 0.34, gy - skirtH * 0.92],
      [tx, gy - skirtH * 0.62],
      [tx + skirtW * 0.34, gy - skirtH * 0.92],
      [tx + skirtW * 0.58, gy - skirtH * 0.42],
      [tx + skirtW * 0.86, gy - skirtH * 0.65],
      [tx + skirtW, gy],
    ];
    if (ink > 0) {
      strokePts(g, skirtPts, c.ink, Math.max(0.7, ink * 1.05), 0.88, true);
    }
    poly(g, skirtPts, c.cerulean, 0.92);
    poly(g, skirtPts.map(([px, py]) => [lerp(tx, px, 0.78), lerp(gy, py, 0.72)]), c.cyan, 0.85);

    // 3. Fanning water plumes tipped with foam curls (Frames 9-12)
    if (heightEnv > 0.08) {
      const maxH = 44 * impScale * heightEnv;
      for (let i = 0; i < shape.impactPlumes.length; i++) {
        const [angBase, hMul, wMul, curlDir, xOff] = shape.impactPlumes[i];
        const jH = 0.88 + 0.24 * rnd(i + 3, seed);
        const plumeH = maxH * hMul * jH;
        const plumeW = (4.2 + 2.4 * heightEnv) * wMul * impScale;
        const ang = angBase * (0.88 + 0.34 * spreadEnv) + (rnd(i + 11, seed) - 0.5) * 0.12;
        const bx = tx + xOff * impScale * 0.55;

        g.save();
        g.translate(bx, gy - 1 * sEff);
        g.rotate(ang);

        const tipCurlX = curlDir * plumeW * (1.25 + 0.45 * spreadEnv);
        const tracePlume = (ctx) => {
          ctx.beginPath();
          ctx.moveTo(-plumeW * 0.75, 0);
          ctx.bezierCurveTo(-plumeW * 0.85, -plumeH * 0.35, -plumeW * 0.55, -plumeH * 0.72, -plumeW * 0.15, -plumeH * 0.94);
          ctx.quadraticCurveTo(tipCurlX * 0.45, -plumeH * 1.06, tipCurlX, -plumeH * 0.86);
          ctx.quadraticCurveTo(tipCurlX * 0.65, -plumeH * 0.74, plumeW * 0.28, -plumeH * 0.82);
          ctx.bezierCurveTo(plumeW * 0.52, -plumeH * 0.58, plumeW * 0.80, -plumeH * 0.28, plumeW * 0.75, 0);
          ctx.closePath();
        };

        tracePlume(g);
        if (ink > 0) {
          g.lineJoin = 'round';
          g.lineWidth = Math.max(0.7, ink * 1.0);
          g.strokeStyle = c.ink;
          g.stroke();
        }
        const pGrad = g.createLinearGradient(0, 0, 0, -plumeH);
        pGrad.addColorStop(0, c.deep);
        pGrad.addColorStop(0.45, c.cerulean);
        pGrad.addColorStop(0.85, c.azure);
        pGrad.addColorStop(1, c.cyan);
        g.fillStyle = pGrad;
        g.fill();

        // Bright cyan/aqua central plume vein
        g.beginPath();
        g.moveTo(0, -1);
        g.quadraticCurveTo(-plumeW * 0.12, -plumeH * 0.52, tipCurlX * 0.35, -plumeH * 0.88);
        g.lineWidth = Math.max(0.7, plumeW * 0.36);
        g.lineCap = 'round';
        g.strokeStyle = c.cyan;
        g.stroke();

        // Frothy white-aqua curl cap at plume tip
        g.beginPath();
        g.moveTo(-plumeW * 0.22, -plumeH * 0.86);
        g.quadraticCurveTo(tipCurlX * 0.45, -plumeH * 1.04, tipCurlX * 0.96, -plumeH * 0.86);
        g.quadraticCurveTo(tipCurlX * 0.40, -plumeH * 0.76, plumeW * 0.12, -plumeH * 0.78);
        g.closePath();
        g.fillStyle = c.foam;
        g.fill();

        g.restore();
      }
    }

    // 4. Blinding white-aqua radial base splash & upward light streaks (Frames 9-12)
    const flashEnv = clamp(1 - ease((t - 0.10) / 0.72));
    if (flashEnv > 0.02) {
      const coreRx = (9 + 7 * burstRise) * impScale * (0.45 + 0.55 * flashEnv);
      const coreRy = (4.5 + 3.5 * burstRise) * impScale * (0.45 + 0.55 * flashEnv);
      softGlow(g, tx, gy - 3 * sEff, coreRx * 2.1, coreRy * 2.4, c.white, c.aqua + 'dd', c.cyan + '00', 0.92 * flashEnv);

      // Sharp radiating white-aqua streaks fanning upward from impact center
      const rayCount = 9;
      for (let i = 0; i < rayCount; i++) {
        const f = (i / (rayCount - 1)) - 0.5;
        const ra = -Math.PI * 0.5 + f * 2.15;
        const rLen = (14 + 16 * (1 - Math.abs(f) * 0.7)) * impScale * (0.35 + 0.65 * heightEnv) * flashEnv;
        const rx = tx + Math.cos(ra) * rLen;
        const ry = gy - 2 * sEff + Math.sin(ra) * rLen;
        const perpX = -Math.sin(ra) * 1.5 * sEff * flashEnv;
        const perpY = Math.cos(ra) * 1.5 * sEff * flashEnv;
        poly(g, [
          [tx - perpX, gy - 1.5 * sEff - perpY],
          [rx, ry],
          [tx + perpX, gy - 1.5 * sEff + perpY],
        ], i % 2 === 0 ? c.white : c.aqua, 0.88 * flashEnv);
      }

      g.fillStyle = c.aqua;
      g.beginPath();
      g.ellipse(tx, gy - 2 * sEff, coreRx, coreRy, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = c.white;
      g.beginPath();
      g.ellipse(tx, gy - 2 * sEff, coreRx * 0.68, coreRy * 0.64, 0, 0, Math.PI * 2);
      g.fill();
    }

    // 5. Flying teardrop water droplets & round foam beads arcing down under gravity
    const dropCount = Math.min(shape.impactDrops.length, Math.max(4, Math.round(partCount * 1.1)));
    for (let i = 0; i < dropCount; i++) {
      const [da, dReach, dLift, dSz, isBubble] = shape.impactDrops[i];
      const jA = (rnd(i, seed + 5) - 0.5) * 0.24;
      const jD = 0.84 + 0.32 * rnd(i + 23, seed + 5);
      const ang = da + jA;
      const flight = ease(t / 0.86);
      const px = tx + Math.cos(ang) * dReach * impScale * flight * jD * spreadEnv;
      const arcLift = dLift * impScale * Math.sin(Math.PI * clamp(t * 0.98));
      const gravity = 18 * t * t * impScale;
      const rawY = gy - 4 * sEff - arcLift + gravity;
      if (rawY > gy + 2) continue;
      const dAlpha = (1 - ease((t - 0.62) / 0.38)) * 0.96;
      if (dAlpha <= 0.02) continue;

      if (isBubble) {
        foamBubble(g, px, rawY, 1.85 * dSz * sEff, c, ink, dAlpha);
      } else {
        const vx = Math.cos(ang) * dReach * spreadEnv;
        const vy = -dLift * Math.PI * Math.cos(Math.PI * clamp(t * 0.98)) + 36 * t;
        teardrop(g, px, rawY, 3.3 * dSz * sEff, 1.25 * dSz * sEff, Math.atan2(vy, vx), c, ink, dAlpha);
      }
    }

    g.restore();
  }

  function casting(g, { u, scale, settings, geometry: shapeArg, material: cArg, start }) {
    if (u <= 0) return;
    const c = cArg || material;
    const shape = shapeArg || geometry;
    const sx = start?.x ?? 76;
    const sEff = visualScale(scale ?? 1);
    const wMul = clamp(settings?.width ?? 1, 0.35, 2.5);
    const ink = settings?.ink ?? 1;
    const alpha = clamp(settings?.alpha ?? 1);
    const seed = settings?.seed ?? 42;
    const partN = Math.min(shape.castDrops.length, Math.round(clamp(settings?.particles ?? 18, 4, 36) * 0.68));

    if (alpha <= 0.005) return;

    const grow = ease(u / 0.78);
    const pulse = 1 + 0.05 * Math.sin(u * Math.PI * 5);
    const baseR = clamp((7.5 + 9.5 * grow) * sEff * (0.82 + 0.18 * wMul) * pulse, 3.5, 44);
    // Position vortex orb near start (x=76, y=134..146) so it hugs ground baseline before erupting into wave
    const cy = Math.min(138, GROUND_Y - baseR * 0.62);
    const stretch = ease((u - 0.78) / 0.22);

    g.save();
    g.globalAlpha *= alpha;

    // Ground water pool ripple beneath the forming hydro-vortex
    waterRipple(g, sx, GROUND_Y, baseR * (0.75 + 0.35 * grow), 2.8 * sEff, c, 0.38 * grow);

    // Swirling circular hydro-vortex orb
    drawHydroVortexOrb(g, sx, cy, baseR, u * 7.2, stretch, c, ink, clamp(u * 6));

    // Orbiting water droplets & spray beads around the vortex rim
    for (let i = 0; i < partN; i++) {
      const [ang0, rFac, sz, spd] = shape.castDrops[i];
      const jitter = (rnd(i, seed) - 0.5) * 0.38;
      const frac = (u * spd * 1.15 + i * 0.14) % 1;
      const r = baseR * rFac * (0.90 + 0.18 * Math.sin(frac * Math.PI));
      const ang = ang0 + jitter + u * spd * 4.4;
      const dx = sx + Math.cos(ang) * r;
      const dy = Math.min(GROUND_Y - 1, cy + Math.sin(ang) * r);
      const tangent = ang + Math.PI * 0.5;
      const dAlpha = clamp(u * 4) * (0.45 + 0.55 * Math.sin(Math.PI * frac));
      if (i % 3 === 0) {
        foamBubble(g, dx, dy, 1.4 * sz * sEff, c, ink, dAlpha);
      } else {
        teardrop(g, dx, dy, 2.7 * sz * sEff, 1.05 * sz * sEff, tangent, c, ink, dAlpha);
      }
    }

    // Surge glint just before releasing into tidal wave
    if (u > 0.72) {
      const flare = ease((u - 0.72) / 0.28);
      starFlare(g, sx + baseR * 0.15, cy, 7 * sEff * flare, 9 * sEff * flare, c.white, flare * 0.85);
    }

    g.restore();
  }

  function projectile(g, { u, scale, settings, geometry: shapeArg, material: cArg, scene, start, targets }) {
    const c = cArg || material;
    const shape = shapeArg || geometry;
    const sx = start?.x ?? 76;
    const list = (targets && targets.length) ? targets : [{ slot: 2, x: 240, y: 120, ward: false, width: 26 }];
    const far = Math.max(...list.map(a => a.x ?? 240)) + 14;

    const sEff = visualScale(scale ?? 1);
    const wMul = clamp(settings?.width ?? 1, 0.35, 2.5);
    const impMul = clamp(settings?.impact ?? 1, 0.35, 2.5);
    const trailMul = clamp(settings?.trail ?? 1, 0.2, 2.5);
    const ink = settings?.ink ?? 1;
    const alpha = clamp(settings?.alpha ?? 1);
    const seed = settings?.seed ?? 42;
    const partN = Math.round(clamp(settings?.particles ?? 18, 4, 36));

    if (alpha <= 0.005) return;

    const wx = lerp(sx, far, clamp(u));
    const grow = clamp(ease(u / 0.82));
    const waveH = (22 + 23 * grow) * sEff * (0.68 + 0.32 * wMul);
    const waveW = (33 + 27 * grow) * sEff * (0.85 + 0.15 * wMul);

    g.save();
    g.globalAlpha *= alpha;

    // 1. Ground wake foam streaks & ripples trailing behind the surging wave
    const wakeLen = Math.min(wx - sx + 12 * sEff, (28 + 38 * grow) * sEff * clamp(trailMul, 0.35, 1.8));
    if (wakeLen > 3) {
      const wakeN = Math.max(2, Math.round(5 * clamp(trailMul, 0.3, 1.8)));
      for (let i = 0; i < wakeN; i++) {
        const f = (i / wakeN + u * 2.4) % 1;
        const rx = wx - waveW * 0.45 - wakeLen * f;
        const ry = GROUND_Y - (0.5 + (i % 2) * 1.3) * sEff;
        const segW = (5 + 6 * (1 - f)) * sEff;
        strokePts(g, [[rx, ry], [rx - segW, ry]], i % 2 ? c.aqua : c.cyan, 1.1 * sEff, (1 - f) * 0.72);
      }
      waterRipple(g, wx - waveW * 0.32, GROUND_Y, waveW * 0.48, 3.0 * sEff, c, 0.45);
    }

    // 2. Per-target hydro splash (or purple ward ring if target.ward) as wave passes each target
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      const contactX = scene?.contact ? scene.contact(a) : (a.x - (a.ward ? (a.width || 26) / 2 - 3 : 0));
      const hitU = clamp((contactX - sx) / Math.max(1, far - sx));
      if (u < hitU) continue;
      const localU = clamp((u - hitU) / Math.max(0.18, Math.min(0.42, 1 - hitU + 0.16)));
      if (a.ward) {
        drawWardRing(g, contactX, a.y ?? 120, localU, sEff, c, ink, 0.95);
      } else {
        drawSplashBurst(g, contactX, GROUND_Y, localU * 0.72, sEff * impMul * 0.62, sEff, shape, c, ink, 0.92, seed + i * 17, Math.round(partN * 0.65));
      }
    }

    // 3. Main curling ocean tidal wave sweeping along ground y = 146
    drawTidalWave(g, wx, GROUND_Y, grow, u, sEff, wMul, c, ink, 1, seed);

    // 4. Spray droplets & foam beads arcing over the top of the wave crest
    const dropN = Math.min(shape.crestDrops.length, Math.max(2, Math.round(partN * 0.55 * clamp(trailMul, 0.35, 1.6))));
    for (let i = 0; i < dropN; i++) {
      const [arcF, liftOff, sz, spd, isBubble] = shape.crestDrops[i];
      const f = (arcF + u * spd * 0.85) % 1;
      const px = wx + lerp(-waveW * 0.52, waveW * 0.36, f);
      const crestProfile = Math.sin(Math.PI * Math.pow(f, 0.85));
      const py = GROUND_Y - waveH * (0.34 + 0.70 * crestProfile) - liftOff * sEff * (0.5 + 0.5 * grow);
      const dAng = Math.atan2(-Math.cos(Math.PI * f) * 0.65, 1);
      const dAlpha = Math.sin(Math.PI * clamp(f)) * 0.95;
      if (dAlpha <= 0.03) continue;
      if (isBubble) {
        foamBubble(g, px, py, 1.45 * sz * sEff, c, ink, dAlpha);
      } else {
        teardrop(g, px, py, 2.8 * sz * sEff, 1.1 * sz * sEff, dAng, c, ink, dAlpha);
      }
    }

    g.restore();
  }

  function impact(g, { u, scale, settings, geometry: shapeArg, material: cArg, scene, targets }) {
    const c = cArg || material;
    const shape = shapeArg || geometry;
    const t = clamp(u / Math.max(0.25, settings?.impactDuration ?? 1));
    if (t < 0 || t >= 1) return;

    const list = (targets && targets.length) ? targets : [{ slot: 2, x: 240, y: 120, ward: false, width: 26 }];
    const far = Math.max(...list.map(a => a.x ?? 240)) + 14;

    const sEff = visualScale(scale ?? 1);
    const wMul = clamp(settings?.width ?? 1, 0.35, 2.5);
    const impMul = clamp(settings?.impact ?? 1, 0.35, 2.5);
    const ink = settings?.ink ?? 1;
    const alpha = clamp(settings?.alpha ?? 1);
    const seed = settings?.seed ?? 42;
    const partN = Math.round(clamp(settings?.particles ?? 18, 4, 36));
    const multiScale = list.length > 2 ? 0.84 : list.length === 2 ? 0.92 : 1.0;
    const impScale = clamp(sEff * impMul * multiScale, 0.35, 2.4);

    if (alpha <= 0.005) return;

    g.save();
    g.globalAlpha *= alpha;

    // Brief collapsing wave crest at far on early impact for seamless projectile -> impact handoff
    if (t < 0.13) {
      const collapse = 1 - ease(t / 0.13);
      drawTidalWave(g, far, GROUND_Y, 0.65 * collapse, 1 + t * 2, sEff * (0.75 + 0.25 * collapse), wMul, c, ink, 0.72 * collapse, seed);
    }

    // Crashing radial water splash burst across targets on ground y = 146 (respecting target.ward)
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      const tx = a.x ?? 240;
      const contactX = scene?.contact ? scene.contact(a) : (tx - (a.ward ? (a.width || 26) / 2 - 3 : 0));
      if (a.ward) {
        drawWardRing(g, contactX, a.y ?? 120, t, sEff, c, ink, 1);
        // Low ground water splash deflected in front of the warded target
        drawSplashBurst(g, contactX - 6 * sEff, GROUND_Y, clamp(t * 1.15), impScale * 0.45, sEff, shape, c, ink, 0.65, seed + i * 29, Math.round(partN * 0.45));
      } else {
        const stagger = list.length > 1 ? Math.min(0.05, i * 0.015) : 0;
        const localT = clamp((t - stagger) / Math.max(0.2, 1 - stagger));
        drawSplashBurst(g, tx, GROUND_Y, localT, impScale, sEff, shape, c, ink, 1, seed + i * 19, partN);
      }
    }

    g.restore();
  }

  registerVfxOverride('water_wave', { geometry, material, casting, projectile, impact });
})();
