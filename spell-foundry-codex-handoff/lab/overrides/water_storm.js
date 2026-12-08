// water_storm — procedural Canvas 2D VFX override authored from lab/references/water_storm/sheet.png & hero.jpg.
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
    // Orbiting droplets during casting hydro-sigil: [angleOffset, radiusFactor, size, speedMul, isBubble]
    castDrops: [
      [0.25, 1.26, 1.00, 1.15, 0], [1.18, 1.44, 0.85, 0.95, 1], [2.10, 1.20, 1.05, 1.25, 0],
      [3.05, 1.48, 0.80, 1.05, 0], [3.95, 1.30, 0.95, 1.20, 1], [4.85, 1.40, 0.78, 0.92, 0],
      [5.70, 1.22, 0.88, 1.32, 0], [0.75, 1.56, 0.72, 1.28, 1], [2.62, 1.54, 0.90, 0.88, 0],
      [4.42, 1.18, 0.82, 1.38, 0], [5.30, 1.50, 0.76, 1.02, 1], [1.65, 1.35, 0.74, 1.12, 0],
    ],
    // Trailing spray along the vortex seed projectile: [backFrac, latSign, latAmp, size, phaseOff, isBubble]
    projDrops: [
      [0.18, -1, 0.55, 0.95, 0.2, 0], [0.30, 1, 0.65, 0.85, 1.4, 1],
      [0.42, -1, 0.80, 1.00, 2.5, 0], [0.54, 1, 0.72, 0.80, 3.6, 0],
      [0.66, -1, 0.92, 0.90, 4.7, 1], [0.78, 1, 0.85, 0.75, 5.8, 0],
      [0.88, -1, 0.68, 0.70, 1.1, 0], [0.96, 1, 0.52, 0.68, 2.9, 1],
      [0.36, 1, 0.95, 0.78, 4.1, 0], [0.60, -1, 0.45, 0.82, 5.1, 0],
    ],
    // Helical water bands wrapping up the waterspout column: [phaseOff, widthMul, tier, hasFoam]
    funnelBands: [
      [0.00, 1.05, 0, 1],
      [1.26, 0.92, 1, 1],
      [2.51, 1.00, 0, 1],
      [3.77, 0.88, 1, 0],
      [5.03, 0.96, 0, 1],
    ],
    // Outer detached swirling ribbons around the upper canopy & waist: [hFrac, rMul, phaseOff, span, speedMul]
    canopyWisps: [
      [0.94, 1.18, 0.4, 1.45, 1.0],
      [0.86, 1.24, 2.5, 1.35, 1.15],
      [0.74, 1.16, 4.6, 1.25, 0.95],
      [0.54, 1.28, 1.3, 1.15, 1.25],
      [0.36, 1.35, 3.7, 1.10, 1.10],
    ],
    // Erupting crown splash plumes around the base: [angleFromUp, heightMul, widthMul, curlDir, baseXOff]
    crownPlumes: [
      [-1.08, 0.58, 0.76, -1, -7.5],
      [1.08, 0.58, 0.76, 1, 7.5],
      [-0.78, 0.82, 0.88, -1, -5.2],
      [0.78, 0.82, 0.88, 1, 5.2],
      [-0.46, 0.96, 0.96, -1, -3.0],
      [0.46, 0.96, 0.96, 1, 3.0],
      [-0.18, 0.86, 0.90, -1, -1.2],
      [0.18, 0.86, 0.90, 1, 1.2],
    ],
    // Flying water droplets & foam beads ejected during storm impact: [angle, reach, peakLift, size, swirlOff, isBubble]
    stormDrops: [
      [-2.58, 28, 30, 0.95, 0.4, 0], [-2.26, 34, 42, 1.05, 1.1, 0], [-1.96, 28, 52, 0.85, 1.9, 1],
      [-1.68, 22, 58, 1.10, 2.7, 0], [-1.42, 22, 56, 0.92, 3.4, 1], [-1.14, 29, 50, 1.05, 4.2, 0],
      [-0.86, 35, 40, 0.95, 5.0, 0], [-0.56, 29, 28, 0.85, 5.8, 1], [-2.82, 25, 18, 0.80, 0.8, 0],
      [-0.30, 25, 18, 0.80, 2.2, 0], [-2.08, 40, 36, 0.78, 3.1, 1], [-1.55, 15, 62, 0.98, 4.5, 0],
      [-1.00, 40, 35, 0.78, 5.4, 1], [-2.42, 22, 27, 0.72, 1.6, 1], [-0.72, 22, 26, 0.72, 3.9, 0],
      [-1.80, 33, 46, 0.84, 2.4, 0], [-1.26, 33, 45, 0.84, 4.9, 1], [-2.70, 36, 21, 0.76, 0.2, 0],
      [-0.44, 36, 20, 0.76, 3.5, 0], [-1.52, 27, 48, 0.74, 5.9, 1],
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
    return 1 + Math.min(1.22, (scale - 1) * 0.305);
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

    g.beginPath();
    g.moveTo(len * 0.65, -rad * 0.15);
    g.quadraticCurveTo(0, -rad * 0.85, -len * 0.48, -rad * 0.25);
    g.quadraticCurveTo(0, -rad * 0.25, len * 0.65, -rad * 0.15);
    g.closePath();
    g.fillStyle = c.cyan;
    g.fill();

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

  function waterRipple(g, cx, cy, rx, ry, c, alpha = 1, spin = 0) {
    if (alpha <= 0.01 || rx <= 0.5 || ry <= 0.2) return;
    g.save();
    g.globalAlpha *= alpha;
    g.strokeStyle = c.cerulean;
    g.lineWidth = 1.05;
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = c.cyan;
    g.lineWidth = 0.8;
    g.beginPath();
    g.ellipse(cx, cy, rx * 0.78, ry * 0.76, 0, spin + 0.15, spin + Math.PI * 0.95);
    g.stroke();

    g.strokeStyle = c.aqua;
    g.lineWidth = 0.7;
    g.beginPath();
    g.ellipse(cx, cy, rx * 0.64, ry * 0.64, 0, spin + Math.PI * 1.1, spin + Math.PI * 1.92);
    g.stroke();

    g.strokeStyle = c.foam;
    g.lineWidth = 0.55;
    g.beginPath();
    g.ellipse(cx, cy, rx * 0.45, ry * 0.45, 0, -spin + 0.3, -spin + Math.PI * 0.85);
    g.stroke();
    g.restore();
  }

  // Purple ward barrier ring & deflected lateral water droplets when target.ward is active.
  function drawWardRing(g, cx, cy, wu, sEff, c, ink = 1, alpha = 1) {
    if (wu < 0 || wu >= 1 || alpha <= 0.01) return;
    const fade = 1 - ease((wu - 0.38) / 0.62);
    const r = (6 + 17 * ease(wu / 0.75)) * sEff;
    const rx = r * 0.40;
    const ry = r;
    g.save();
    g.globalAlpha *= alpha * fade;

    softGlow(g, cx, cy, rx * 1.85, ry * 1.15, c.wardCore + '99', c.wardMid + '55', c.wardOuter + '00', 0.65);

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
      const a = (i / 10) * Math.PI * 2 + wu * 2.6;
      const sx = cx + Math.cos(a) * rx;
      const sy = cy + Math.sin(a) * ry;
      starFlare(g, sx, sy, 2.2 * sEff, 2.2 * sEff, i % 2 ? c.wardCore : c.wardRim, 0.95);
    }

    for (let i = 0; i < 6; i++) {
      const ang = Math.PI + (i - 2.5) * 0.36;
      const dist = (6 + 18 * ease(wu)) * sEff;
      const dx = cx + Math.cos(ang) * dist * 0.68;
      const dy = Math.min(GROUND_Y - 1, cy + Math.sin(ang) * dist * 0.85 + 9 * wu * wu * sEff);
      teardrop(g, dx, dy, 2.7 * sEff, 1.0 * sEff, ang, c, ink, 0.85);
    }

    g.restore();
  }

  // Hero panel 1: luminous cerulean hydro-sigil ring with central water-drop emblem & curling ribbons.
  function drawHydroSigil(g, cx, cy, radius, spin, c, ink, alpha) {
    if (radius < 2 || alpha <= 0.01) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(cx, cy);

    softGlow(g, 0, 0, radius * 1.55, radius * 1.55, c.aqua + '88', c.azure + '44', c.deep + '00', 0.65);

    // Outer rotating arcane hydro-sigil ring
    const sigR = radius * 1.12;
    g.strokeStyle = c.cerulean;
    g.lineWidth = Math.max(1.0, radius * 0.11);
    g.beginPath();
    g.arc(0, 0, sigR, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = c.cyan;
    g.lineWidth = Math.max(0.6, radius * 0.045);
    g.beginPath();
    g.arc(0, 0, sigR * 0.84, 0, Math.PI * 2);
    g.stroke();

    // Runic notches & cardinal diamonds along the sigil
    const tickN = 12;
    for (let i = 0; i < tickN; i++) {
      const a = spin * 0.55 + (i / tickN) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      if (i % 3 === 0) {
        starFlare(g, ca * sigR, sa * sigR, radius * 0.14, radius * 0.14, c.aqua, 0.95);
      } else {
        strokePts(g, [
          [ca * sigR * 0.86, sa * sigR * 0.86],
          [ca * sigR * 1.08, sa * sigR * 1.08],
        ], c.foam, Math.max(0.6, radius * 0.04), 0.78);
      }
    }

    // 3 curling crescent water ribbons spiraling around the sigil
    const armCount = 3;
    for (let i = 0; i < armCount; i++) {
      const a0 = -spin * 1.35 + i * ((Math.PI * 2) / armCount);
      const pts = [];
      const innerPts = [];
      const hiPts = [];
      const steps = 14;
      for (let j = 0; j <= steps; j++) {
        const f = j / steps;
        const ang = a0 + f * 2.1;
        const rMid = radius * (0.42 + 0.68 * Math.pow(f, 0.85));
        const halfW = radius * (0.09 + 0.14 * Math.sin(Math.PI * Math.pow(f, 0.72))) * (1 - 0.55 * Math.pow(f, 2));
        const nx = Math.cos(ang);
        const ny = Math.sin(ang);
        pts.push([nx * (rMid + halfW), ny * (rMid + halfW)]);
        innerPts.push([nx * Math.max(0.5, rMid - halfW * 0.8), ny * Math.max(0.5, rMid - halfW * 0.8)]);
        if (j >= 1 && j <= steps - 1) hiPts.push([nx * (rMid + halfW * 0.2), ny * (rMid + halfW * 0.2)]);
      }
      const armPoly = pts.concat(innerPts.reverse());
      if (ink > 0) strokePts(g, armPoly, c.ink, Math.max(0.6, ink * 0.85), 0.9, true);
      poly(g, armPoly, c.cerulean, 0.94);
      strokePts(g, hiPts, c.cyan, Math.max(0.7, radius * 0.08), 0.94);
      strokePts(g, hiPts.slice(0, 7), c.white, Math.max(0.5, radius * 0.045), 0.9);
    }

    // Central luminous hydro droplet emblem inside the sigil
    const dR = radius * 0.44;
    g.beginPath();
    g.moveTo(0, -dR * 1.15);
    g.bezierCurveTo(dR * 0.72, -dR * 0.35, dR * 0.92, dR * 0.45, 0, dR * 0.88);
    g.bezierCurveTo(-dR * 0.92, dR * 0.45, -dR * 0.72, -dR * 0.35, 0, -dR * 1.15);
    g.closePath();
    if (ink > 0) {
      g.lineWidth = Math.max(0.6, ink * 0.9);
      g.strokeStyle = c.ink;
      g.stroke();
    }
    const dropGrad = g.createRadialGradient(0, dR * 0.1, dR * 0.08, 0, 0, dR);
    dropGrad.addColorStop(0, c.white);
    dropGrad.addColorStop(0.45, c.aqua);
    dropGrad.addColorStop(0.85, c.cerulean);
    dropGrad.addColorStop(1, c.deep);
    g.fillStyle = dropGrad;
    g.fill();

    // Inner specular highlight
    g.fillStyle = c.white;
    g.beginPath();
    g.ellipse(-dR * 0.22, dR * 0.05, Math.max(0.6, dR * 0.16), Math.max(0.9, dR * 0.28), -0.3, 0, Math.PI * 2);
    g.fill();

    g.restore();
  }

  // Spinning hydro-vortex seed projectile sphere with swirling foam ribbons.
  function drawVortexSeedSphere(g, cx, cy, radius, spin, c, ink, alpha) {
    if (radius < 1.5 || alpha <= 0.01) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(cx, cy);

    softGlow(g, 0, 0, radius * 1.55, radius * 1.55, c.aqua + '88', c.azure + '44', c.deep + '00', 0.68);

    // Spherical body with ink rim
    g.beginPath();
    g.arc(0, 0, radius * 0.86, 0, Math.PI * 2);
    if (ink > 0) {
      g.lineWidth = Math.max(0.7, ink * 1.05);
      g.strokeStyle = c.ink;
      g.stroke();
    }
    const sphereGrad = g.createRadialGradient(-radius * 0.18, -radius * 0.18, radius * 0.1, 0, 0, radius * 0.88);
    sphereGrad.addColorStop(0, c.aqua);
    sphereGrad.addColorStop(0.42, c.azure);
    sphereGrad.addColorStop(0.78, c.cerulean);
    sphereGrad.addColorStop(1, c.abyss);
    g.fillStyle = sphereGrad;
    g.fill();

    // 4 rapid-spinning spiral foam ribbons wrapping around the seed sphere
    const armCount = 4;
    for (let i = 0; i < armCount; i++) {
      const a0 = spin + i * ((Math.PI * 2) / armCount);
      const pts = [];
      const innerPts = [];
      const hiPts = [];
      const steps = 13;
      for (let j = 0; j <= steps; j++) {
        const f = j / steps;
        const ang = a0 + f * 2.05;
        const rMid = radius * (0.16 + 0.92 * Math.pow(f, 0.82));
        const halfW = radius * (0.12 + 0.16 * Math.sin(Math.PI * Math.pow(f, 0.72))) * (1 - 0.56 * Math.pow(f, 2));
        const nx = Math.cos(ang);
        const ny = Math.sin(ang);
        pts.push([nx * (rMid + halfW), ny * (rMid + halfW)]);
        innerPts.push([nx * Math.max(0.5, rMid - halfW * 0.8), ny * Math.max(0.5, rMid - halfW * 0.8)]);
        if (j >= 1 && j <= steps - 1) hiPts.push([nx * (rMid + halfW * 0.22), ny * (rMid + halfW * 0.22)]);
      }
      const armPoly = pts.concat(innerPts.reverse());
      if (ink > 0) strokePts(g, armPoly, c.ink, Math.max(0.6, ink * 0.9), 0.9, true);
      poly(g, armPoly, i % 2 === 0 ? c.cerulean : c.deep, 0.95);
      strokePts(g, hiPts, c.cyan, Math.max(0.7, radius * 0.10), 0.94);
      strokePts(g, hiPts.slice(0, 6), c.foam, Math.max(0.5, radius * 0.055), 0.94);
    }

    // Inner bright aqua-white eye
    const coreR = Math.max(1.4, radius * 0.28);
    softGlow(g, 0, 0, coreR * 2.1, coreR * 2.1, c.white, c.aqua + 'cc', c.cyan + '00', 0.9);
    g.fillStyle = c.aqua;
    g.beginPath();
    g.arc(0, 0, coreR * 0.85, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = c.white;
    g.beginPath();
    g.arc(0, 0, coreR * 0.5, 0, Math.PI * 2);
    g.fill();

    g.restore();
  }

  // Sheet.png Rows 1-4: Massive Waterspout Maelstrom Tornado column rising from ground y = GROUND_Y.
  function drawWaterspoutFunnel(g, cx, gy, t, rise, funnelFade, sEff, impScale, wMul, shape, c, ink, alpha) {
    const funnelEnv = rise * funnelFade;
    if (funnelEnv <= 0.02 || alpha <= 0.01) return;

    const H = (54 + 14 * rise + 4 * Math.sin(t * 10)) * impScale * (0.28 + 0.72 * rise) * lerp(0.74, 1, funnelFade);
    const topR = (25 + 9 * rise) * impScale * (0.76 + 0.24 * wMul) * (0.58 + 0.42 * funnelFade);
    const baseR = (10 + 4 * rise) * impScale * (0.76 + 0.24 * wMul) * (0.65 + 0.35 * funnelFade);
    const slices = 22;
    const spin = t * 22;

    const radiusAt = (f) => {
      // Wide base collar -> narrow twisting waist at ~0.26 -> wide flaring saucer canopy at top
      const waist = 0.26 + 0.16 * Math.exp(-Math.pow(f / 0.14, 2));
      const flare = Math.pow(f, 1.55) * 0.76;
      return lerp(baseR * 0.85, topR, clamp(waist * 0.42 + flare));
    };
    const swayAt = (f) => Math.sin(f * 4.4 - spin * 0.55) * (1.8 + 2.6 * f) * sEff * funnelFade;

    const leftPts = [];
    const rightPts = [];
    for (let i = 0; i <= slices; i++) {
      const f = i / slices;
      const sx = cx + swayAt(f);
      const sy = gy - f * H;
      const rr = radiusAt(f);
      leftPts.push([sx - rr, sy]);
      rightPts.push([sx + rr, sy]);
    }
    const topCenter = [cx + swayAt(1), gy - H];
    const topRy = Math.max(2.2, topR * 0.23);

    g.save();
    g.globalAlpha *= alpha * clamp(funnelEnv * 1.25);

    // 1. Atmospheric abyss-to-cyan glow behind the funnel
    softGlow(g, topCenter[0], gy - H * 0.56, topR * 1.35, H * 0.65, c.cyan + '55', c.cerulean + '33', c.abyss + '00', 0.65 * funnelEnv);

    // 2. Full funnel silhouette path (including curved upper saucer rim)
    const traceFunnel = (ctx) => {
      ctx.beginPath();
      ctx.moveTo(leftPts[0][0], leftPts[0][1]);
      for (let i = 1; i < leftPts.length; i++) ctx.lineTo(leftPts[i][0], leftPts[i][1]);
      ctx.ellipse(topCenter[0], topCenter[1], topR, topRy, 0, Math.PI, Math.PI * 2, false);
      for (let i = rightPts.length - 1; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
      ctx.closePath();
    };

    traceFunnel(g);
    if (ink > 0) {
      g.lineJoin = 'round';
      g.lineCap = 'round';
      g.lineWidth = Math.max(0.85, ink * 1.15 * Math.min(1.4, sEff));
      g.strokeStyle = c.ink;
      g.stroke();
    }

    // 3. Clipped internal shading, back-side spiral depth & glowing central vortex spine
    g.save();
    traceFunnel(g);
    g.clip();

    const bodyGrad = g.createLinearGradient(cx - topR, gy - H, cx + topR, gy);
    bodyGrad.addColorStop(0, c.abyss);
    bodyGrad.addColorStop(0.32, c.deep);
    bodyGrad.addColorStop(0.68, c.cerulean);
    bodyGrad.addColorStop(1, c.abyss);
    g.fillStyle = bodyGrad;
    g.fillRect(cx - topR * 1.4, gy - H - topRy * 1.4, topR * 2.8, H + topRy * 2.4);

    // Back-side darker spiral depth bands (moving opposite in X to front bands)
    for (let b = 0; b < 4; b++) {
      const bPhase = b * (Math.PI / 2) + spin * 0.85;
      const backA = [];
      const backB = [];
      for (let i = 0; i <= slices; i++) {
        const f = i / slices;
        const rr = radiusAt(f);
        const sx = cx + swayAt(f);
        const sy = gy - f * H;
        const ang = bPhase + f * 9.0;
        const xOff = -Math.sin(ang) * rr * 0.85;
        const thick = (1.6 + 2.6 * f) * sEff;
        backA.push([sx + xOff, sy - thick * 0.5]);
        backB.push([sx + xOff, sy + thick * 0.5]);
      }
      poly(g, backA.concat(backB.reverse()), c.abyss, 0.65);
    }

    // Bright glowing central vortex column spine (signature look of sheet.png!)
    const spineA = [];
    const spineB = [];
    for (let i = 0; i <= slices; i++) {
      const f = i / slices;
      const sx = cx + swayAt(f) + Math.sin(f * 10 - spin) * (1.2 + 1.8 * f) * sEff;
      const sy = gy - f * H;
      const halfW = lerp(baseR * 0.22, topR * 0.16, f) * (0.85 + 0.15 * Math.sin(f * 12 - spin));
      spineA.push([sx - halfW, sy]);
      spineB.push([sx + halfW, sy]);
    }
    poly(g, spineA.concat(spineB.reverse()), c.cyan, 0.72);
    strokePts(g, spineA.map((p, i) => [(p[0] + spineB[i][0]) * 0.5, p[1]]), c.aqua, Math.max(1.1, 2.2 * sEff), 0.88);
    strokePts(g, spineA.slice(0, 12).map((p, i) => [(p[0] + spineB[i][0]) * 0.5, p[1]]), c.white, Math.max(0.7, 1.1 * sEff), 0.9);

    g.restore(); // end clip

    // 4. Front-side thick overlapping helical water bands & frothy foam spiral crests
    for (let b = 0; b < shape.funnelBands.length; b++) {
      const [phaseOff, wB, tier, hasFoam] = shape.funnelBands[b];
      const topStrip = [];
      const botStrip = [];
      const crestPts = [];
      let segStarted = false;

      const flushSegment = () => {
        if (topStrip.length >= 2) {
          const bandPoly = topStrip.concat(botStrip.slice().reverse());
          if (ink > 0) strokePts(g, bandPoly, c.ink, Math.max(0.55, ink * 0.8), 0.82, true);
          poly(g, bandPoly, tier === 0 ? c.cerulean : c.azure, 0.95);
          strokePts(g, crestPts, c.cyan, Math.max(0.9, 1.65 * sEff * wB), 0.92);
          if (hasFoam) {
            strokePts(g, crestPts, c.foam, Math.max(0.6, 0.95 * sEff * wB), 0.96);
          }
        }
        topStrip.length = 0;
        botStrip.length = 0;
        crestPts.length = 0;
        segStarted = false;
      };

      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const ang = phaseOff + f * 9.8 - spin;
        const cosA = Math.cos(ang);
        if (cosA > -0.12) {
          const sinA = Math.sin(ang);
          const rr = radiusAt(f) * 1.04;
          const sx = cx + swayAt(f) + sinA * rr;
          const sy = gy - f * H + cosA * rr * 0.22;
          const halfT = (1.15 + 2.4 * f) * sEff * wB * (0.65 + 0.35 * cosA);
          topStrip.push([sx, sy - halfT]);
          botStrip.push([sx, sy + halfT]);
          crestPts.push([sx, sy - halfT * 0.45]);
          segStarted = true;
        } else if (segStarted) {
          flushSegment();
        }
      }
      flushSegment();
    }

    // 5. Layered upper saucer canopy swirls & frothy crown rim (sheet.png Rows 2-3)
    for (let ringIdx = 0; ringIdx < 3; ringIdx++) {
      const frac = 0.84 + ringIdx * 0.08;
      const rr = topR * (0.76 + ringIdx * 0.14);
      const ry = rr * 0.24;
      const cyTop = gy - H * frac;
      const cxTop = cx + swayAt(frac);
      const rot = -spin * (1.1 + ringIdx * 0.15) + ringIdx * 2.1;

      g.save();
      g.strokeStyle = ringIdx === 0 ? c.azure : ringIdx === 1 ? c.cyan : c.foam;
      g.lineWidth = Math.max(0.8, (2.2 - ringIdx * 0.4) * sEff);
      g.lineCap = 'round';
      g.beginPath();
      g.ellipse(cxTop, cyTop, rr, ry, 0, rot, rot + Math.PI * 1.35);
      g.stroke();

      g.strokeStyle = c.white;
      g.lineWidth = Math.max(0.55, (1.1 - ringIdx * 0.2) * sEff);
      g.beginPath();
      g.ellipse(cxTop, cyTop, rr * 0.96, ry * 0.94, 0, rot + 0.2, rot + Math.PI * 0.85);
      g.stroke();
      g.restore();
    }

    // 6. Detached curling water wisps orbiting outside the funnel (sheet.png Frames 3-14)
    for (let i = 0; i < shape.canopyWisps.length; i++) {
      const [hF, rMul, pOff, span, spd] = shape.canopyWisps[i];
      if (rise < hF * 0.45) continue;
      const rr = radiusAt(hF) * rMul;
      const wy = gy - H * hF;
      const wx = cx + swayAt(hF);
      const aStart = pOff - spin * spd * 0.82;
      const wPts = [];
      const wSteps = 10;
      for (let j = 0; j <= wSteps; j++) {
        const wf = j / wSteps;
        const a = aStart + wf * span;
        const rCur = rr * (0.94 + 0.14 * Math.sin(wf * Math.PI));
        wPts.push([wx + Math.sin(a) * rCur, wy + Math.cos(a) * rCur * 0.24 - wf * 3.2 * sEff]);
      }
      if (ink > 0) strokePts(g, wPts, c.ink, Math.max(0.8, 1.8 * sEff), 0.72 * funnelEnv);
      strokePts(g, wPts, i % 2 === 0 ? c.azure : c.cyan, Math.max(0.8, 1.5 * sEff), 0.9 * funnelEnv);
      strokePts(g, wPts.slice(1, -1), c.foam, Math.max(0.55, 0.8 * sEff), 0.88 * funnelEnv);
    }

    g.restore();
  }

  // Sheet.png Rows 2-3: Erupting crown of fanning splash plumes + blinding aqua-white base starburst.
  function drawCrownSplash(g, cx, gy, t, plumeEnv, sEff, impScale, shape, c, ink, alpha, seed) {
    if (alpha <= 0.01) return;

    g.save();
    g.globalAlpha *= alpha;

    // 1. Low ruffled ground splash collar around the vortex base
    if (plumeEnv > 0.04) {
      const collarW = (17 + 15 * plumeEnv) * impScale;
      const collarH = (6 + 5 * plumeEnv) * impScale;
      const collarPts = [
        [cx - collarW, gy],
        [cx - collarW * 0.86, gy - collarH * 0.65],
        [cx - collarW * 0.56, gy - collarH * 0.42],
        [cx - collarW * 0.32, gy - collarH * 0.92],
        [cx, gy - collarH * 0.58],
        [cx + collarW * 0.32, gy - collarH * 0.92],
        [cx + collarW * 0.56, gy - collarH * 0.42],
        [cx + collarW * 0.86, gy - collarH * 0.65],
        [cx + collarW, gy],
      ];
      if (ink > 0) strokePts(g, collarPts, c.ink, Math.max(0.7, ink * 1.0), 0.85 * plumeEnv, true);
      poly(g, collarPts, c.cerulean, 0.92 * plumeEnv);
      poly(g, collarPts.map(([px, py]) => [lerp(cx, px, 0.76), lerp(gy, py, 0.72)]), c.cyan, 0.85 * plumeEnv);
    }

    // 2. Symmetrical fanning crown of tall water plumes tipped with foam curls
    if (plumeEnv > 0.06) {
      const maxH = 46 * impScale * plumeEnv;
      const spread = 0.78 + 0.34 * ease(t / 0.72);
      for (let i = 0; i < shape.crownPlumes.length; i++) {
        const [angBase, hMul, wMul, curlDir, baseOff] = shape.crownPlumes[i];
        const jH = 0.90 + 0.20 * rnd(i + 7, seed);
        const plumeH = maxH * hMul * jH;
        const plumeW = (3.8 + 2.2 * plumeEnv) * wMul * impScale;
        const ang = angBase * spread;
        const bx = cx + baseOff * impScale * 0.65;

        g.save();
        g.translate(bx, gy - 1 * sEff);
        g.rotate(ang);

        const tipCurlX = curlDir * plumeW * (1.2 + 0.45 * spread);
        const tracePlume = (ctx) => {
          ctx.beginPath();
          ctx.moveTo(-plumeW * 0.75, 0);
          ctx.bezierCurveTo(-plumeW * 0.82, -plumeH * 0.36, -plumeW * 0.52, -plumeH * 0.74, -plumeW * 0.14, -plumeH * 0.95);
          ctx.quadraticCurveTo(tipCurlX * 0.45, -plumeH * 1.06, tipCurlX, -plumeH * 0.86);
          ctx.quadraticCurveTo(tipCurlX * 0.62, -plumeH * 0.74, plumeW * 0.26, -plumeH * 0.82);
          ctx.bezierCurveTo(plumeW * 0.50, -plumeH * 0.58, plumeW * 0.78, -plumeH * 0.28, plumeW * 0.75, 0);
          ctx.closePath();
        };

        tracePlume(g);
        if (ink > 0) {
          g.lineJoin = 'round';
          g.lineWidth = Math.max(0.65, ink * 0.95);
          g.strokeStyle = c.ink;
          g.stroke();
        }
        const pGrad = g.createLinearGradient(0, 0, 0, -plumeH);
        pGrad.addColorStop(0, c.deep);
        pGrad.addColorStop(0.45, c.cerulean);
        pGrad.addColorStop(0.84, c.azure);
        pGrad.addColorStop(1, c.cyan);
        g.fillStyle = pGrad;
        g.fill();

        g.beginPath();
        g.moveTo(0, -1);
        g.quadraticCurveTo(-plumeW * 0.1, -plumeH * 0.52, tipCurlX * 0.35, -plumeH * 0.88);
        g.lineWidth = Math.max(0.65, plumeW * 0.34);
        g.lineCap = 'round';
        g.strokeStyle = c.cyan;
        g.stroke();

        g.beginPath();
        g.moveTo(-plumeW * 0.20, -plumeH * 0.86);
        g.quadraticCurveTo(tipCurlX * 0.45, -plumeH * 1.03, tipCurlX * 0.94, -plumeH * 0.86);
        g.quadraticCurveTo(tipCurlX * 0.38, -plumeH * 0.76, plumeW * 0.12, -plumeH * 0.78);
        g.closePath();
        g.fillStyle = c.foam;
        g.fill();

        g.restore();
      }
    }

    // 3. Blinding white-aqua radial base vortex core & upward light rays (sheet.png Rows 2-3)
    const flashEnv = clamp(ease(t / 0.15) * (1 - ease((t - 0.52) / 0.34)));
    if (flashEnv > 0.02) {
      const coreRx = (9 + 6 * plumeEnv) * impScale * (0.45 + 0.55 * flashEnv);
      const coreRy = (4.2 + 3.0 * plumeEnv) * impScale * (0.45 + 0.55 * flashEnv);
      softGlow(g, cx, gy - 2.5 * sEff, coreRx * 2.2, coreRy * 2.5, c.white, c.aqua + 'dd', c.cyan + '00', 0.92 * flashEnv);

      const rayCount = 9;
      for (let i = 0; i < rayCount; i++) {
        const f = (i / (rayCount - 1)) - 0.5;
        const ra = -Math.PI * 0.5 + f * 2.15;
        const rLen = (14 + 17 * (1 - Math.abs(f) * 0.68)) * impScale * (0.35 + 0.65 * Math.max(plumeEnv, 0.35)) * flashEnv;
        const rx = cx + Math.cos(ra) * rLen;
        const ry = gy - 2 * sEff + Math.sin(ra) * rLen;
        const perpX = -Math.sin(ra) * 1.45 * sEff * flashEnv;
        const perpY = Math.cos(ra) * 1.45 * sEff * flashEnv;
        poly(g, [
          [cx - perpX, gy - 1.5 * sEff - perpY],
          [rx, ry],
          [cx + perpX, gy - 1.5 * sEff + perpY],
        ], i % 2 === 0 ? c.white : c.aqua, 0.88 * flashEnv);
      }

      g.fillStyle = c.aqua;
      g.beginPath();
      g.ellipse(cx, gy - 2 * sEff, coreRx, coreRy, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = c.white;
      g.beginPath();
      g.ellipse(cx, gy - 2 * sEff, coreRx * 0.66, coreRy * 0.62, 0, 0, Math.PI * 2);
      g.fill();
    }

    g.restore();
  }

  // Per-target localized hydro hit geyser & impact flash for targets in the AoE.
  function drawTargetHydroHit(g, tx, ty, gy, localT, impScale, sEff, c, ink, alpha, isMain) {
    if (localT <= 0 || localT >= 1 || alpha <= 0.01) return;
    const burst = clamp(ease(localT / 0.22) * (1 - ease((localT - 0.55) / 0.35)));
    const fade = 1 - ease((localT - 0.65) / 0.35);

    g.save();
    g.globalAlpha *= alpha * fade;

    // Ground ripple under each hit target
    const rRx = (10 + 18 * ease(localT / 0.72)) * impScale * (isMain ? 1.0 : 0.78);
    waterRipple(g, tx, gy, rRx, rRx * 0.21, c, 0.75 * fade, localT * 4);

    if (!isMain && burst > 0.04) {
      // Secondary swirling hydro-column splash enveloping adjacent target
      const h = (26 + 10 * burst) * impScale * burst;
      const w = (8 + 4 * burst) * impScale;
      for (let side of [-1, 1]) {
        const pts = [];
        for (let i = 0; i <= 10; i++) {
          const f = i / 10;
          const ang = localT * 14 + f * 4.5 + (side < 0 ? Math.PI : 0);
          pts.push([tx + Math.sin(ang) * w * (0.4 + 0.6 * f), gy - f * h]);
        }
        if (ink > 0) strokePts(g, pts, c.ink, Math.max(0.7, 1.8 * sEff), 0.75 * burst);
        strokePts(g, pts, side > 0 ? c.azure : c.cyan, Math.max(0.8, 1.5 * sEff), 0.9 * burst);
        strokePts(g, pts.slice(2, 8), c.foam, Math.max(0.5, 0.8 * sEff), 0.85 * burst);
      }
    }

    // Body-level aqua hit flash & spiral splash ring at target center (tx, ty)
    if (burst > 0.04) {
      softGlow(g, tx, ty, 13 * sEff * burst, 13 * sEff * burst, c.white, c.aqua + 'cc', c.cyan + '00', 0.75 * burst);
      starFlare(g, tx, ty, 7 * sEff * burst, 9 * sEff * burst, c.white, 0.85 * burst);
    }

    g.restore();
  }

  function casting(g, { u, scale, settings, geometry: shapeArg, material: cArg, start }) {
    if (u <= 0) return;
    const c = cArg || material;
    const shape = shapeArg || geometry;
    const sx = start?.x ?? 76;
    const sy = start?.y ?? 120;
    const sEff = visualScale(scale ?? 1);
    const wMul = clamp(settings?.width ?? 1, 0.35, 2.5);
    const ink = settings?.ink ?? 1;
    const alpha = clamp(settings?.alpha ?? 1);
    const seed = settings?.seed ?? 42;
    const partN = Math.min(shape.castDrops.length, Math.round(clamp(settings?.particles ?? 18, 4, 36) * 0.65));

    if (alpha <= 0.005) return;

    const grow = ease(u / 0.70);
    const condense = ease((u - 0.80) / 0.20);
    const pulse = 1 + 0.05 * Math.sin(u * Math.PI * 5);
    const baseR = clamp((9 + 9.5 * grow - 3 * condense) * sEff * (0.82 + 0.18 * wMul) * pulse, 4, 42);

    g.save();
    g.globalAlpha *= alpha;

    // Subtle ground ripple beneath caster hand
    waterRipple(g, sx, GROUND_Y, baseR * (0.8 + 0.35 * grow), 2.6 * sEff, c, 0.34 * grow, u * 3);

    // Swirling cerulean hydro-sigil + central water-drop orb at start (x=76, y=120)
    drawHydroSigil(g, sx, sy, baseR, u * 6.5, c, ink, clamp(u * 6));

    // Orbiting water droplets & foam bubbles
    for (let i = 0; i < partN; i++) {
      const [ang0, rFac, sz, spd, isBubble] = shape.castDrops[i];
      const jitter = (rnd(i, seed) - 0.5) * 0.35;
      const frac = (u * spd * 1.15 + i * 0.13) % 1;
      const r = baseR * rFac * (1 - 0.22 * condense) * (0.90 + 0.16 * Math.sin(frac * Math.PI));
      const ang = ang0 + jitter + u * spd * 4.6;
      const dx = sx + Math.cos(ang) * r;
      const dy = Math.min(GROUND_Y - 1, sy + Math.sin(ang) * r);
      const tangent = ang + Math.PI * 0.5;
      const dAlpha = clamp(u * 4) * (0.45 + 0.55 * Math.sin(Math.PI * frac));
      if (isBubble) {
        foamBubble(g, dx, dy, 1.45 * sz * sEff, c, ink, dAlpha);
      } else {
        teardrop(g, dx, dy, 2.7 * sz * sEff, 1.05 * sz * sEff, tangent, c, ink, dAlpha);
      }
    }

    if (u > 0.74) {
      const flare = ease((u - 0.74) / 0.26);
      starFlare(g, sx, sy, 8 * sEff * flare, 10 * sEff * flare, c.white, 0.88 * flare);
    }

    g.restore();
  }

  function projectile(g, { x, y, u, scale, settings, geometry: shapeArg, material: cArg, scene, start }) {
    const c = cArg || material;
    const shape = shapeArg || geometry;
    const sx = start?.x ?? 76;
    const sy = start?.y ?? 120;
    const mainX = scene?.main ? (scene.contact ? scene.contact(scene.main) : scene.main.x) : 240;
    const mainY = scene?.main?.y ?? 120;

    const px = x ?? lerp(sx, mainX, clamp(u));
    const py = y ?? lerp(sy, mainY, clamp(u));

    const sEff = visualScale(scale ?? 1);
    const wMul = clamp(settings?.width ?? 1, 0.35, 2.5);
    const trailMul = clamp(settings?.trail ?? 1, 0.2, 2.5);
    const ink = settings?.ink ?? 1;
    const alpha = clamp(settings?.alpha ?? 1);
    const seed = settings?.seed ?? 42;
    const partN = Math.min(shape.projDrops.length, Math.max(2, Math.round(clamp(settings?.particles ?? 18, 4, 36) * 0.55 * clamp(trailMul, 0.4, 1.6))));

    if (alpha <= 0.005) return;

    const flightAng = Math.atan2(mainY - sy, Math.max(1, mainX - sx));
    const dirX = Math.cos(flightAng);
    const dirY = Math.sin(flightAng);
    const perpX = -dirY;
    const perpY = dirX;

    const pulse = 1 + 0.08 * Math.sin(u * Math.PI * 6);
    const orbR = clamp((9.5 + 3.2 * ease(u / 0.45)) * sEff * (0.82 + 0.18 * wMul) * pulse, 4, 34);
    const distFromStart = Math.hypot(px - sx, py - sy);
    const trailLen = Math.min(distFromStart + 10 * sEff, (26 + 24 * ease(u / 0.45)) * sEff * clamp(trailMul, 0.35, 1.8));

    g.save();
    g.globalAlpha *= alpha;

    // Subtle ground ripple tracking under the traveling storm seed
    waterRipple(g, px, GROUND_Y, orbR * (0.7 + 0.45 * u), 2.3 * sEff, c, 0.25 + 0.22 * u, u * 6);

    // 1. Twin sinuous spiral wake ribbons trailing behind the seed sphere
    if (trailLen > 3) {
      for (let rIdx = 0; rIdx < 2; rIdx++) {
        const sign = rIdx === 0 ? 1 : -1;
        const pts = [];
        const steps = 14;
        for (let i = 0; i <= steps; i++) {
          const f = i / steps;
          const back = trailLen * f;
          const wave = Math.sin(f * 7.5 - u * 18 + rIdx * Math.PI) * orbR * 0.48 * Math.sin(Math.PI * Math.pow(f, 0.7)) * sign;
          pts.push([
            px - dirX * back + perpX * wave,
            py - dirY * back + perpY * wave,
          ]);
        }
        if (ink > 0) strokePts(g, pts, c.ink, Math.max(0.8, orbR * 0.34), 0.72);
        strokePts(g, pts, rIdx === 0 ? c.cerulean : c.azure, Math.max(0.9, orbR * 0.28), 0.9);
        strokePts(g, pts.slice(0, 10), c.cyan, Math.max(0.65, orbR * 0.15), 0.92);
        strokePts(g, pts.slice(0, 6), c.foam, Math.max(0.45, orbR * 0.07), 0.9);
      }
    }

    // 2. Trailing droplets & foam bubbles along the slipstream
    for (let i = 0; i < partN; i++) {
      const [backF, latSign, latAmp, sz, pOff, isBubble] = shape.projDrops[i];
      const f = (backF + u * 1.4) % 1;
      const back = trailLen * (0.15 + 0.92 * f);
      const lat = latSign * orbR * latAmp * (0.55 + 0.55 * Math.sin(f * 6 + pOff + seed));
      const dx = px - dirX * back + perpX * lat;
      const dy = Math.min(GROUND_Y - 1, py - dirY * back + perpY * lat);
      const dAlpha = (1 - f) * 0.92;
      if (dAlpha <= 0.03) continue;
      if (isBubble) {
        foamBubble(g, dx, dy, 1.4 * sz * sEff, c, ink, dAlpha);
      } else {
        teardrop(g, dx, dy, 2.7 * sz * sEff, 1.0 * sz * sEff, flightAng, c, ink, dAlpha);
      }
    }

    // 3. Spinning hydro-vortex seed sphere (no premature tornado)
    drawVortexSeedSphere(g, px, py, orbR, u * 15, c, ink, 1);

    // Leading shimmer when approaching contact
    if (u > 0.82) {
      const lead = ease((u - 0.82) / 0.18);
      starFlare(g, px, py, 7 * sEff * lead, 9 * sEff * lead, c.white, 0.82 * lead);
    }

    g.restore();
  }

  function impact(g, { u, scale, settings, geometry: shapeArg, material: cArg, scene, targets }) {
    const c = cArg || material;
    const shape = shapeArg || geometry;
    const t = clamp(u / Math.max(0.25, settings?.impactDuration ?? 1));
    if (t < 0 || t >= 1) return;

    const list = (targets && targets.length) ? targets : [{ slot: 2, x: 240, y: 120, ward: false, width: 26 }];
    const main = scene?.main ?? list[Math.floor(list.length / 2)];
    const mainX = main.x ?? 240;

    const sEff = visualScale(scale ?? 1);
    const wMul = clamp(settings?.width ?? 1, 0.35, 2.5);
    const impMul = clamp(settings?.impact ?? 1, 0.35, 2.5);
    const ink = settings?.ink ?? 1;
    const alpha = clamp(settings?.alpha ?? 1);
    const seed = settings?.seed ?? 42;
    const partN = Math.round(clamp(settings?.particles ?? 18, 4, 36));
    const impScale = clamp(sEff * impMul, 0.35, 2.25);

    if (alpha <= 0.005) return;

    const rise = ease(t / 0.24);
    const funnelFade = 1 - ease((t - 0.68) / 0.18);
    const plumeEnv = clamp(ease((t - 0.16) / 0.20) * (1 - ease((t - 0.66) / 0.22)));
    const rippleFade = 1 - ease((t - 0.72) / 0.28);

    g.save();
    g.globalAlpha *= alpha;

    // 1. Concentric swirling aqua ground ripples on y = 146 (lingering calmly during u=0.72..1.0)
    if (rippleFade > 0.01) {
      const baseRx = (18 + 38 * ease(t / 0.82)) * impScale;
      const baseRy = (3.8 + 4.8 * ease(t / 0.75)) * sEff;
      softGlow(g, mainX, GROUND_Y, baseRx * 1.15, baseRy * 1.8, c.aqua + '66', c.azure + '33', c.deep + '00', 0.65 * rippleFade);
      waterRipple(g, mainX, GROUND_Y, baseRx, baseRy, c, 0.85 * rippleFade, t * 8);
      waterRipple(g, mainX, GROUND_Y, baseRx * 0.72, baseRy * 0.74, c, 0.78 * rippleFade, -t * 10);
      waterRipple(g, mainX, GROUND_Y, baseRx * 0.44, baseRy * 0.46, c, 0.72 * rippleFade, t * 12);

      // Subtle storm surge pool spanning across all targets in the AoE
      if (list.length > 1) {
        const minX = Math.min(...list.map(a => a.x ?? mainX));
        const maxX = Math.max(...list.map(a => a.x ?? mainX));
        const spanMid = (minX + maxX) * 0.5;
        const spanRx = Math.max(baseRx, (maxX - minX) * 0.58 + 16 * impScale);
        waterRipple(g, spanMid, GROUND_Y, spanRx * (0.4 + 0.6 * ease(t / 0.5)), baseRy * 1.05, c, 0.52 * rippleFade, t * 5);
      }
    }

    // 2. Massive Waterspout Maelstrom Tornado centered at scene.main.x on ground y = 146
    drawWaterspoutFunnel(g, mainX, GROUND_Y, t, rise, funnelFade, sEff, impScale, wMul, shape, c, ink, 1);

    // 3. Erupting crown of splash plumes & blinding base starburst around the tornado base
    drawCrownSplash(g, mainX, GROUND_Y, t, plumeEnv, sEff, impScale, shape, c, ink, 1 - ease((t - 0.78) / 0.22), seed);

    // 4. Per-target hydro hit or purple ward barrier ring across `targets`
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      const tx = a.x ?? mainX;
      const ty = a.y ?? 120;
      const contactX = scene?.contact ? scene.contact(a) : (tx - (a.ward ? (a.width || 26) / 2 - 3 : 0));
      const isMain = a === main || Math.abs(tx - mainX) < 1;
      const stagger = isMain ? 0 : 0.08;
      const localT = clamp((t - stagger) / Math.max(0.2, 1 - stagger));
      if (localT <= 0 || localT >= 1) continue;

      if (a.ward) {
        drawWardRing(g, contactX, ty, localT, sEff, c, ink, 0.96);
        // Deflected ground splash in front of the warded target
        const defFade = 1 - ease((localT - 0.62) / 0.38);
        waterRipple(g, contactX - 6 * sEff, GROUND_Y, (8 + 12 * localT) * sEff, 2.5 * sEff, c, 0.7 * defFade, localT * 6);
      } else {
        drawTargetHydroHit(g, tx, ty, GROUND_Y, localT, impScale, sEff, c, ink, 0.94, isMain);
      }
    }

    // 5. Flying water droplets & foam bubbles arcing outward from the maelstrom & plumes
    const dropN = Math.min(shape.stormDrops.length, Math.max(4, Math.round(partN * 1.1)));
    for (let i = 0; i < dropN; i++) {
      const [da, dReach, dLift, dSz, swirlOff, isBubble] = shape.stormDrops[i];
      const jA = (rnd(i, seed + 9) - 0.5) * 0.24;
      const jD = 0.82 + 0.34 * rnd(i + 17, seed + 9);
      const ang = da + jA;
      const flight = ease(t / 0.86);
      const swirlX = Math.sin(t * 14 + swirlOff) * 4.5 * sEff * (1 - t);
      const px = mainX + Math.cos(ang) * dReach * impScale * flight * jD + swirlX;
      const arcLift = dLift * impScale * Math.sin(Math.PI * clamp(t * 0.96));
      const gravity = 20 * t * t * impScale;
      const rawY = GROUND_Y - 5 * sEff - arcLift + gravity;
      if (rawY > GROUND_Y + 2) continue;
      const dAlpha = (1 - ease((t - 0.65) / 0.35)) * 0.96;
      if (dAlpha <= 0.02) continue;

      if (isBubble) {
        foamBubble(g, px, rawY, 1.8 * dSz * sEff, c, ink, dAlpha);
      } else {
        const vx = Math.cos(ang) * dReach;
        const vy = -dLift * Math.PI * Math.cos(Math.PI * clamp(t * 0.96)) + 40 * t;
        teardrop(g, px, rawY, 3.2 * dSz * sEff, 1.2 * dSz * sEff, Math.atan2(vy, vx), c, ink, dAlpha);
      }
    }

    g.restore();
  }

  registerVfxOverride('water_storm', { geometry, material, casting, projectile, impact });
})();
