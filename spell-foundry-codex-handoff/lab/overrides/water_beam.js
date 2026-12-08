// water_beam — procedural Canvas 2D VFX override authored from lab/references/water_beam/sheet.png.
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
  };

  const geometry = {
    // Gathering droplets for casting: [angleOffset, radiusFactor, size, speedMul]
    castDrops: [
      [0.2, 1.35, 1.0, 1.1], [1.1, 1.55, 0.85, 0.9], [2.0, 1.25, 1.1, 1.2],
      [2.9, 1.60, 0.75, 1.0], [3.7, 1.40, 0.95, 1.15], [4.6, 1.50, 0.80, 0.95],
      [5.4, 1.30, 1.05, 1.25], [0.65, 1.15, 0.70, 1.3], [1.75, 1.70, 0.90, 0.85],
      [2.55, 1.42, 0.80, 1.05], [3.35, 1.20, 0.65, 1.35], [4.25, 1.65, 0.95, 0.90],
      [5.05, 1.35, 0.75, 1.15], [5.95, 1.55, 0.85, 1.0],
    ],
    // Beam spray beads: [phaseOffset, side, radialAmp, size, speed]
    beamDrops: [
      [0.04, -1, 10.5, 1.05, 1.35], [0.11, 1, 9.0, 0.90, 1.20],
      [0.18, -1, 7.2, 0.75, 1.45], [0.26, 1, 12.0, 1.10, 1.15],
      [0.33, -1, 13.0, 0.95, 1.30], [0.41, 1, 7.8, 0.80, 1.50],
      [0.49, -1, 8.6, 1.00, 1.25], [0.57, 1, 11.4, 0.85, 1.40],
      [0.64, -1, 11.8, 0.75, 1.55], [0.72, 1, 9.6, 1.05, 1.18],
      [0.80, -1, 8.0, 0.90, 1.38], [0.88, 1, 13.2, 0.80, 1.28],
      [0.94, -1, 10.0, 0.70, 1.42], [0.45, 1, 14.2, 0.95, 1.12],
    ],
    // Curling splash waves at impact: [angle, reach, height, curlDir, width, layer]
    impactWaves: [
      [-Math.PI * 0.78, 34, 15, -1, 0.95, 0],
      [-Math.PI * 0.48, 36, 17, 1, 1.05, 1],
      [-Math.PI * 0.18, 32, 14, 1, 0.90, 0],
      [Math.PI * 0.16, 30, 13, 1, 0.85, 1],
      [Math.PI * 0.82, 29, 13, -1, 0.85, 0],
      [-Math.PI * 0.95, 25, 11, -1, 0.75, 1],
      [-Math.PI * 0.02, 27, 12, 1, 0.80, 1],
    ],
    // Impact droplets & bubbles: [angle, dist, peakLift, size, isBubble]
    impactDrops: [
      [-2.55, 36, 22, 1.05, 0], [-2.15, 42, 31, 0.95, 1], [-1.80, 38, 36, 1.15, 0],
      [-1.45, 44, 38, 0.85, 1], [-1.05, 40, 34, 1.10, 0], [-0.68, 43, 27, 0.90, 1],
      [-0.32, 37, 18, 1.00, 0], [0.18, 34, 10, 0.85, 0], [0.55, 28, 7, 0.75, 1],
      [2.60, 29, 8, 0.80, 0], [2.95, 35, 12, 0.95, 1], [-2.85, 31, 14, 0.80, 0],
      [-2.35, 26, 20, 0.70, 1], [-1.62, 30, 28, 0.80, 0], [-1.25, 29, 25, 0.75, 1],
      [-0.85, 32, 22, 0.85, 0], [-0.48, 25, 15, 0.70, 1], [-0.08, 29, 11, 0.85, 0],
      [-1.95, 46, 33, 0.75, 1], [-0.90, 46, 29, 0.75, 1],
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
    return 1 + Math.min(1.65, (scale - 1) * 0.42);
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
    grad.addColorStop(0.42, midColor);
    grad.addColorStop(1, outerColor);
    g.fillStyle = grad;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }

  function starFlare(g, x, y, rx, ry, c, alpha = 1) {
    if (alpha <= 0.01 || rx <= 0.4 || ry <= 0.4) return;
    const kx = Math.max(0.7, rx * 0.16);
    const ky = Math.max(0.7, ry * 0.16);
    poly(g, [
      [x - rx, y], [x - kx, y - ky],
      [x, y - ry], [x + kx, y - ky],
      [x + rx, y], [x + kx, y + ky],
      [x, y + ry], [x - kx, y + ky],
    ], c.white, alpha);
  }

  // Tapered crescent arc along a tilted ellipse — builds flowing hydro-vortex rings.
  function crescentArc(g, cx, cy, rx, ry, a0, a1, thickness, rot, fill, alpha = 1, inkWidth = 0, inkColor = null) {
    if (alpha <= 0.005 || rx <= 0.5 || ry <= 0.5 || thickness <= 0.2) return;
    const steps = 16;
    const outer = [];
    const inner = [];
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const a = a0 + (a1 - a0) * f;
      const w = Math.sin(Math.PI * f) * thickness;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const ox = (rx + w * 0.55) * ca;
      const oy = (ry + w * 0.55) * sa;
      const ix = Math.max(0.2, rx - w * 0.45) * ca;
      const iy = Math.max(0.2, ry - w * 0.45) * sa;
      outer.push([cx + ox * cosR - oy * sinR, cy + ox * sinR + oy * cosR]);
      inner.push([cx + ix * cosR - iy * sinR, cy + ix * sinR + iy * cosR]);
    }
    const pts = outer.concat(inner.reverse());
    if (inkWidth > 0 && inkColor) {
      strokePts(g, pts, inkColor, inkWidth, alpha * 0.85, true);
    }
    poly(g, pts, fill, alpha);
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

    // Specular core bead
    g.fillStyle = c.white;
    g.fillRect(Math.round(-len * 0.22), Math.round(-rad * 0.42), Math.max(1, Math.round(len * 0.26)), 1);
    g.restore();
  }

  function foamBubble(g, x, y, r, c, alpha = 1) {
    if (alpha <= 0.01 || r < 0.6) return;
    g.save();
    g.globalAlpha *= alpha;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.save();
    g.fillStyle = c.deep;
    g.globalAlpha *= 0.35;
    g.fill();
    g.restore();
    g.lineWidth = Math.max(0.6, r * 0.24);
    g.strokeStyle = c.cyan;
    g.stroke();
    // Upper-left bright specular arc
    g.beginPath();
    g.arc(x, y, Math.max(0.3, r * 0.72), Math.PI * 0.95, Math.PI * 1.55);
    g.lineWidth = Math.max(0.6, r * 0.28);
    g.strokeStyle = c.white;
    g.stroke();
    g.restore();
  }

  // Stylized curling water wave crest (woodblock / 16-bit splash claw).
  function curledWave(g, ox, oy, angle, reach, height, curlDir, thickness, c, ink = 1, alpha = 1) {
    if (alpha <= 0.01 || reach < 2 || height < 1.5) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(ox, oy);
    g.rotate(angle);
    const w = Math.max(2.5, height * 0.45 * thickness);
    const s = curlDir >= 0 ? 1 : -1;

    g.beginPath();
    g.moveTo(0, -w * 0.45);
    g.bezierCurveTo(reach * 0.36, -w * 0.95, reach * 0.78, -height * 0.55 * s - w * 0.25, reach, -height * 0.22 * s);
    g.quadraticCurveTo(reach * 1.07, height * 0.22 * s, reach * 0.79, height * 0.36 * s);
    g.quadraticCurveTo(reach * 0.87, height * 0.05 * s, reach * 0.68, 0);
    g.bezierCurveTo(reach * 0.45, w * 0.25, reach * 0.22, w * 0.52, 0, w * 0.45);
    g.closePath();

    if (ink > 0) {
      g.lineJoin = 'round';
      g.lineWidth = Math.max(0.7, ink * 1.05);
      g.strokeStyle = c.ink;
      g.stroke();
    }
    const grad = g.createLinearGradient(0, -w, reach, height * 0.35 * s);
    grad.addColorStop(0, c.deep);
    grad.addColorStop(0.55, c.cerulean);
    grad.addColorStop(1, c.azure);
    g.fillStyle = grad;
    g.fill();

    // Inner bright cyan spine
    g.beginPath();
    g.moveTo(reach * 0.08, -w * 0.22);
    g.bezierCurveTo(reach * 0.40, -w * 0.55, reach * 0.76, -height * 0.38 * s, reach * 0.96, -height * 0.14 * s);
    g.quadraticCurveTo(reach * 0.76, -height * 0.06 * s, reach * 0.52, -w * 0.05);
    g.closePath();
    g.fillStyle = c.cyan;
    g.fill();

    // Crisp white seafoam crest at the curl tip
    g.beginPath();
    g.moveTo(reach * 0.64, -height * 0.22 * s);
    g.quadraticCurveTo(reach * 0.88, -height * 0.34 * s, reach * 1.01, -height * 0.10 * s);
    g.quadraticCurveTo(reach * 0.92, height * 0.16 * s, reach * 0.79, height * 0.24 * s);
    g.quadraticCurveTo(reach * 0.83, -height * 0.02 * s, reach * 0.64, -height * 0.22 * s);
    g.closePath();
    g.fillStyle = c.foam;
    g.fill();

    g.restore();
  }

  function waterRipple(g, cx, cy, rx, ry, c, alpha = 1) {
    if (alpha <= 0.01 || rx <= 0.5 || ry <= 0.2) return;
    g.save();
    g.globalAlpha *= alpha;
    g.strokeStyle = c.cyan;
    g.lineWidth = 0.85;
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = c.foam;
    g.lineWidth = 0.55;
    g.beginPath();
    g.ellipse(cx, cy, rx * 0.68, ry * 0.65, 0, Math.PI * 0.08, Math.PI * 0.92);
    g.stroke();
    g.restore();
  }

  // Concentric swirling hydro-vortex rings around the caster muzzle (start.x, start.y).
  function drawMuzzleVortex(g, cx, cy, baseR, spin, open, c, ink, alpha, pressure = 0) {
    if (open <= 0.01 || alpha <= 0.01) return;
    const aspect = 0.44;
    const tilt = -0.07;
    const rOuter = Math.max(2, baseR * open);
    const rMid = rOuter * 0.68;
    const rInner = rOuter * 0.38;

    softGlow(g, cx, cy, rOuter * 0.95, rOuter * 1.35, c.aqua + '88', c.azure + '44', c.deep + '00', alpha * 0.42);

    // Outer broken liquid ring (3 staggered arcs)
    for (let i = 0; i < 3; i++) {
      const a0 = spin + i * (Math.PI * 2 / 3);
      const a1 = a0 + Math.PI * 0.54;
      crescentArc(g, cx, cy, rOuter * aspect, rOuter, a0, a1, 3.0 * (0.65 + 0.35 * open), tilt, c.cerulean, alpha * 0.90, ink > 0 ? Math.max(0.6, ink * 0.8) : 0, c.ink);
      crescentArc(g, cx, cy, rOuter * aspect, rOuter, a0 + 0.14, a1 - 0.14, 1.5 * open, tilt, c.cyan, alpha * 0.95);
      crescentArc(g, cx, cy, rOuter * aspect, rOuter, a0 + 0.34, a1 - 0.30, 0.7 * open, tilt, c.white, alpha * 0.85);
    }

    // Middle counter-rotating hydro ring
    const midVis = ease((open - 0.15) / 0.5);
    if (midVis > 0.02) {
      for (let i = 0; i < 2; i++) {
        const a0 = -spin * 1.35 + i * Math.PI;
        const a1 = a0 + Math.PI * 0.72;
        crescentArc(g, cx, cy, rMid * aspect, rMid, a0, a1, 2.3 * midVis, tilt, c.azure, alpha * 0.88);
        crescentArc(g, cx, cy, rMid * aspect, rMid, a0 + 0.22, a1 - 0.22, 1.0 * midVis, tilt, c.foam, alpha * 0.92);
      }
    }

    // Inner rapid-spin ring
    const inVis = ease((open - 0.28) / 0.55);
    if (inVis > 0.02) {
      for (let i = 0; i < 2; i++) {
        const a0 = spin * 2.1 + i * Math.PI + 0.6;
        const a1 = a0 + Math.PI * 0.65;
        crescentArc(g, cx, cy, rInner * aspect, rInner, a0, a1, 1.6 * inVis, tilt, c.aqua, alpha * 0.95);
      }
    }

    // Central pressurized orb
    const orbR = (2.8 + 2.4 * pressure) * open * (baseR / 21);
    softGlow(g, cx, cy, orbR * 2.6, orbR * 2.6, c.white, c.cyan + 'aa', c.cerulean + '00', alpha * 0.75);
    g.save();
    g.globalAlpha *= alpha;
    g.fillStyle = c.cyan;
    g.beginPath();
    g.arc(cx, cy, Math.max(0.6, orbR * 1.15), 0, Math.PI * 2);
    g.fill();
    g.fillStyle = c.white;
    g.beginPath();
    g.arc(cx, cy, Math.max(0.4, orbR * 0.65), 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  // Draws the multi-layered water beam and spiraling liquid streams from (0,0) to (beamLen,0).
  function drawHydroBeam(g, beamLen, thickness, phase, tailFade, reach, c, ink, alpha) {
    if (beamLen < 2 || thickness <= 0.05 || alpha <= 0.01) return;
    const bw = thickness;
    const steps = Math.max(12, Math.min(44, Math.round(beamLen / 4)));

    // 1. Outer deep-blue pressure envelope & soft glow
    const topOuter = [];
    const botOuter = [];
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = beamLen * f;
      const flareStart = 1 + 0.42 * Math.exp(-x * 0.11);
      const flareEnd = reach > 0.9 ? 1 + 0.35 * Math.pow(f, 5) : 1 - 0.55 * Math.pow(f, 4);
      const ripple = 1 + 0.14 * Math.sin(x * 0.19 - phase * 2.2);
      const hw = 5.8 * bw * flareStart * flareEnd * ripple * tailFade;
      topOuter.push([x, -hw]);
      botOuter.push([x, hw]);
    }
    const envPts = topOuter.concat(botOuter.reverse());
    if (ink > 0) {
      strokePts(g, envPts, c.ink, Math.max(0.8, ink * 1.2), alpha * 0.72, true);
    }
    poly(g, envPts, c.abyss, alpha * 0.52);

    // 2. Back-half of spiraling helical streams (behind the bright core jet)
    const drawHelix = (frontPass) => {
      for (let stream = 0; stream < 2; stream++) {
        const offset = stream * Math.PI;
        const freq = stream === 0 ? 0.095 : 0.125;
        const speed = stream === 0 ? 1.8 : 2.35;
        const ampScale = stream === 0 ? 8.8 : 6.4;
        const ribbonW = (stream === 0 ? 2.4 : 1.7) * bw * tailFade;

        let segUpper = [];
        let segLower = [];
        const flush = () => {
          if (segUpper.length < 2) {
            segUpper = [];
            segLower = [];
            return;
          }
          const pts = segUpper.concat(segLower.reverse());
          if (ink > 0) {
            strokePts(g, pts, c.ink, Math.max(0.6, ink * 0.8), alpha * (frontPass ? 0.75 : 0.45), true);
          }
          poly(g, pts, frontPass ? (stream === 0 ? c.azure : c.cyan) : c.deep, alpha * (frontPass ? 0.92 : 0.78));
          if (frontPass) {
            strokePts(g, segUpper, stream === 0 ? c.foam : c.white, Math.max(0.7, ribbonW * 0.42), alpha * 0.92);
          }
          segUpper = [];
          segLower = [];
        };

        for (let i = 0; i <= steps + 6; i++) {
          const f = i / (steps + 6);
          const x = beamLen * f;
          const arg = x * freq - phase * speed + offset;
          const z = Math.cos(arg); // > 0 in front of core, < 0 behind core
          const isFront = z >= 0;
          const taper = Math.sin(Math.PI * Math.min(1, f * 1.04)) * (0.45 + 0.55 * (1 - f * 0.25));
          const envAmp = ampScale * bw * (0.35 + 0.65 * taper);
          const cy = Math.sin(arg) * envAmp;
          const w = ribbonW * (0.45 + 0.55 * Math.sin(Math.PI * f)) * (0.75 + 0.25 * Math.abs(z));

          if (isFront === frontPass) {
            segUpper.push([x, cy - w * 0.55]);
            segLower.push([x, cy + w * 0.55]);
          } else {
            // Bridge one sample at crossing for continuity
            if (segUpper.length > 0) {
              segUpper.push([x, cy - w * 0.45]);
              segLower.push([x, cy + w * 0.45]);
              flush();
            }
          }
        }
        flush();
      }
    };

    drawHelix(false);

    // 3. Central high-pressure water column (cerulean -> azure -> cyan -> white core)
    const buildBand = (halfW, jitterAmp = 0) => {
      const top = [];
      const bot = [];
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const x = beamLen * f;
        const neck = 1 + 0.55 * Math.exp(-x * 0.14);
        const tipTaper = reach < 0.92 ? (1 - 0.75 * Math.pow(f, 5)) : (1 + 0.20 * Math.pow(f, 6));
        const pulse = 1 + jitterAmp * Math.sin(x * 0.28 - phase * 3.8);
        const hw = Math.max(0.35, halfW * bw * neck * tipTaper * pulse * tailFade);
        top.push([x, -hw]);
        bot.push([x, hw]);
      }
      return top.concat(bot.reverse());
    };

    poly(g, buildBand(3.6, 0.12), c.cerulean, alpha * 0.92);
    poly(g, buildBand(2.4, 0.08), c.cyan, alpha * 0.95);
    poly(g, buildBand(1.45, 0.05), c.aqua, alpha * 0.98);
    poly(g, buildBand(0.75, 0.04), c.white, alpha);

    // 4. Front-half of spiraling helical streams & breaking foam crests
    drawHelix(true);

    // 5. Pressurized spearhead jet tip while beam is extending
    if (reach < 0.96) {
      const tipX = beamLen;
      const tipR = 7.5 * bw;
      poly(g, [
        [tipX + tipR * 0.9, 0],
        [tipX - tipR * 0.6, -tipR * 0.75],
        [tipX - tipR * 0.25, 0],
        [tipX - tipR * 0.6, tipR * 0.75],
      ], c.cyan, alpha * 0.95);
      poly(g, [
        [tipX + tipR * 0.75, 0],
        [tipX - tipR * 0.3, -tipR * 0.35],
        [tipX - tipR * 0.3, tipR * 0.35],
      ], c.white, alpha);
    }
  }

  function casting(g, { u, scale, settings, geometry: shapeArg, material: cArg, start }) {
    if (u <= 0) return;
    const c = cArg || material;
    const shape = shapeArg || geometry;
    const sx = start?.x ?? 76;
    const sy = start?.y ?? 120;
    const sEff = visualScale(scale ?? 1);
    const wMul = clamp(settings?.width ?? 1, 0.4, 2.5);
    const ink = settings?.ink ?? 1;
    const alpha = clamp(settings?.alpha ?? 1);
    const seed = settings?.seed ?? 42;
    const partN = Math.min(shape.castDrops.length, Math.round(clamp(settings?.particles ?? 18, 4, 36) * 0.75));

    const open = ease(u / 0.28);
    const charge = ease(u);
    const pulse = 1 + 0.08 * Math.sin(u * Math.PI * 6);
    const baseR = clamp(20 * sEff * (0.88 + 0.12 * wMul) * pulse, 4, 48);

    g.save();
    g.globalAlpha *= alpha;

    // Subtle water aura on floor directly beneath caster muzzle
    if (open > 0.15) {
      waterRipple(g, sx, GROUND_Y, baseR * 0.75 * open, 2.8 * sEff * open, c, 0.28 * open);
    }

    // Gathering spiral water ribbons feeding into the vortex
    for (let i = 0; i < 2; i++) {
      const pts = [];
      const dir = i === 0 ? 1 : -1;
      for (let j = 0; j <= 14; j++) {
        const f = j / 14;
        const ang = u * 7.5 + i * Math.PI + f * 2.8 * dir;
        const rad = baseR * (1.25 - f * 0.95) * open;
        pts.push([sx + Math.cos(ang) * rad * 0.50, sy + Math.sin(ang) * rad]);
      }
      strokePts(g, pts, c.azure, 1.6 * sEff * open, 0.65 * open);
      strokePts(g, pts.slice(4), c.foam, 0.8 * sEff * open, 0.85 * open);
    }

    // Concentric swirling hydro-vortex rings and glowing orb
    drawMuzzleVortex(g, sx, sy, baseR, u * 5.2, open, c, ink, 0.95, charge);

    // Gathering droplets spiraling inward
    for (let i = 0; i < partN; i++) {
      const [ang0, rFac, sz, spd] = shape.castDrops[i];
      const jitter = (rnd(i, seed) - 0.5) * 0.45;
      const frac = (u * spd + i * 0.13) % 1;
      const inv = 1 - frac;
      const r = baseR * rFac * (0.28 + 0.92 * inv);
      const ang = ang0 + jitter + frac * 3.6;
      const dx = sx + Math.cos(ang) * r * 0.58;
      const dy = sy + Math.sin(ang) * r;
      const tangent = Math.atan2(sy - dy, sx - dx);
      const dropAlpha = Math.sin(Math.PI * frac) * open;
      teardrop(g, dx, dy, (3.2 + 1.6 * frac) * sz * sEff, 1.3 * sz * sEff, tangent, c, ink, dropAlpha);
    }

    // Building release flare near the end of casting
    if (u > 0.62) {
      const flare = ease((u - 0.62) / 0.38);
      starFlare(g, sx, sy, 9 * sEff * flare, 14 * sEff * flare, c, flare * 0.9);
    }
    g.restore();
  }

  function projectile(g, { u, scale, settings, geometry: shapeArg, material: cArg, scene, start, targets }) {
    const c = cArg || material;
    const shape = shapeArg || geometry;
    const sx = start?.x ?? 76;
    const sy = start?.y ?? 120;
    const target = (targets && targets[0]) || scene?.main || { x: 240, y: 120 };
    const tx = target.x ?? 240;
    const ty = target.y ?? 120;

    const dx = tx - sx;
    const dy = ty - sy;
    const dist = Math.max(4, Math.hypot(dx, dy));
    const ang = Math.atan2(dy, dx);

    const sEff = visualScale(scale ?? 1);
    const wMul = clamp(settings?.width ?? 1, 0.35, 2.6);
    const impMul = clamp(settings?.impact ?? 1, 0.35, 2.5);
    const trailMul = clamp(settings?.trail ?? 1, 0.2, 2.5);
    const ink = settings?.ink ?? 1;
    const alpha = clamp(settings?.alpha ?? 1);
    const seed = settings?.seed ?? 42;

    const reach = ease(u / 0.16);
    const beamLen = dist * reach;
    const phase = u * 16;
    const pulse = 1 + 0.08 * Math.sin(u * 28);
    const beamThickness = sEff * wMul * pulse;

    g.save();
    g.globalAlpha *= alpha;

    // 1. Muzzle hydro-vortex rings at caster anchor
    const vortexR = clamp(21 * sEff * (0.9 + 0.12 * wMul), 5, 46);
    drawMuzzleVortex(g, sx, sy, vortexR, 5.2 + u * 11, 1, c, ink, 0.92, 1);

    // 2. Release corona burst on early projectile u (matches Panel 2: Release)
    if (u < 0.28) {
      const flash = Math.sin(Math.PI * clamp(u / 0.28));
      starFlare(g, sx + 2 * Math.cos(ang), sy + 2 * Math.sin(ang), 18 * sEff * flash, 22 * sEff * flash, c, flash * 0.95);
      for (let i = 0; i < 6; i++) {
        const sa = ang + (i - 2.5) * 0.42;
        const sl = (10 + 10 * rnd(i, seed + 3)) * sEff * flash;
        strokePts(g, [[sx, sy], [sx + Math.cos(sa) * sl, sy + Math.sin(sa) * sl]], c.foam, 1.3 * sEff, flash * 0.85);
      }
    }

    // 3. Rotated local beam coordinate space from (sx, sy) toward (tx, ty)
    g.save();
    g.translate(sx, sy);
    g.rotate(ang);

    drawHydroBeam(g, beamLen, beamThickness, phase, 1, reach, c, ink, 1);

    // 4. Flying water droplets & foam beads streaking along the beam
    const dropCount = Math.min(shape.beamDrops.length, Math.round(shape.beamDrops.length * clamp(trailMul, 0.25, 1.5)));
    for (let i = 0; i < dropCount; i++) {
      const [off, side, amp, sz, spd] = shape.beamDrops[i];
      const f = (off + u * spd * 1.45) % 1;
      const px = beamLen * (0.04 + 0.93 * f);
      if (px > beamLen - 2) continue;
      const wobble = Math.sin(f * 10 + i * 1.7 + u * 8) * 2.2 * sEff;
      const py = side * amp * sEff * wMul * (0.65 + 0.35 * Math.sin(Math.PI * f)) + wobble;
      const dAng = Math.atan2(side * 1.5, 10);
      const dAlpha = Math.sin(Math.PI * clamp(f * 1.05)) * 0.92;
      teardrop(g, px, py, 3.6 * sz * sEff, 1.25 * sz * sEff, dAng, c, ink, dAlpha);
    }

    g.restore();

    // 5. Splashing water crown & mist churn at targets[0] once the beam lands
    if (reach > 0.78) {
      const crown = ease((u - 0.12) / 0.22);
      const crownScale = sEff * impMul * (0.75 + 0.25 * Math.sin(u * 22)) * crown;
      softGlow(g, tx, ty, 20 * crownScale, 20 * crownScale, c.white, c.cyan + 'aa', c.deep + '00', 0.75 * crown);

      for (let i = 0; i < 6; i++) {
        const wa = ang + Math.PI + (i - 2.5) * 0.56 + Math.sin(u * 18 + i) * 0.14;
        const wLen = (13 + (i % 2) * 6) * crownScale;
        const wH = (6.5 + (i % 3) * 1.8) * crownScale;
        curledWave(g, tx, ty, wa, wLen, wH, i % 2 ? 1 : -1, 0.9, c, ink, 0.88 * crown);
      }
      starFlare(g, tx, ty, 10 * crownScale, 12 * crownScale, c, 0.92 * crown);

      // Ground cascade ripple below target chest
      waterRipple(g, tx, GROUND_Y, 16 * crownScale, 3.4 * sEff * crown, c, 0.45 * crown);
    }

    g.restore();
  }

  function impact(g, { u, scale, settings, geometry: shapeArg, material: cArg, scene, start, targets }) {
    const c = cArg || material;
    const shape = shapeArg || geometry;
    const t = clamp(u / Math.max(0.25, settings?.impactDuration ?? 1));
    if (t < 0 || t >= 1) return;

    const sx = start?.x ?? 76;
    const sy = start?.y ?? 120;
    const target = (targets && targets[0]) || scene?.main || { x: 240, y: 120 };
    const tx = target.x ?? 240;
    const ty = target.y ?? 120;

    const dx = tx - sx;
    const dy = ty - sy;
    const dist = Math.max(4, Math.hypot(dx, dy));
    const ang = Math.atan2(dy, dx);

    const sEff = visualScale(scale ?? 1);
    const wMul = clamp(settings?.width ?? 1, 0.35, 2.6);
    const impMul = clamp(settings?.impact ?? 1, 0.35, 2.4);
    const ink = settings?.ink ?? 1;
    const alpha = clamp(settings?.alpha ?? 1);
    const seed = settings?.seed ?? 42;
    const impScale = clamp(sEff * impMul, 0.35, 2.4);

    g.save();
    g.globalAlpha *= alpha;

    // 1. Collapsing hydro jet on early impact (u = 0 .. 0.24) for seamless projectile -> impact handoff
    if (t < 0.25) {
      const collapse = 1 - ease(t / 0.25);
      const vortexR = clamp(21 * sEff * (0.9 + 0.12 * wMul) * (0.6 + 0.4 * collapse), 4, 46);
      drawMuzzleVortex(g, sx, sy, vortexR, 16 + t * 14, collapse, c, ink, 0.85 * collapse, collapse);

      g.save();
      g.translate(sx, sy);
      g.rotate(ang);
      drawHydroBeam(g, dist, sEff * wMul * collapse, 16 + t * 14, collapse, 1, c, ink, collapse);
      g.restore();
    }

    // 2. Crashing splash burst & swirling water vortex at targets[0] (Panel 4 -> Panel 5)
    const expand = ease(t / 0.18);
    const crestFade = 1 - ease((t - 0.34) / 0.50);
    const mistFade = 1 - ease((t - 0.52) / 0.48);

    // Expanding ground ripples & surge wave at floor y = 146
    const floorR = (14 + 34 * ease(t / 0.65)) * impScale;
    waterRipple(g, tx, GROUND_Y, floorR, 4.8 * sEff, c, 0.72 * mistFade);
    if (t > 0.14) {
      waterRipple(g, tx, GROUND_Y, floorR * 0.68, 3.0 * sEff, c, 0.60 * mistFade);
    }
    if (crestFade > 0.02) {
      for (const dir of [-1, 1]) {
        curledWave(g, tx, GROUND_Y, dir > 0 ? -0.18 : Math.PI + 0.18, 28 * impScale * expand, 11 * impScale * crestFade, dir, 0.9, c, ink, 0.82 * crestFade);
      }
    }

    // Soft aqua mist / spray cloud expanding outward during dissipation
    if (t > 0.20 && mistFade > 0.01) {
      const drift = ease((t - 0.20) / 0.80);
      for (let i = 0; i < 6; i++) {
        const ma = -Math.PI * (0.1 + 0.8 * (i / 5));
        const mr = (8 + 20 * drift + (i % 2) * 5) * impScale;
        const mx = tx + Math.cos(ma) * mr;
        const my = Math.min(GROUND_Y - 2, ty + Math.sin(ma) * mr * 0.75 - drift * 6);
        softGlow(g, mx, my, (10 + 9 * drift) * impScale, (7 + 6 * drift) * impScale, c.aqua + '55', c.mist + '33', c.deep + '00', 0.48 * mistFade);
      }
    }

    // Swirling hydro-vortex rings around impact center (matches Panel 4 circular water vortex)
    if (crestFade > 0.02) {
      const swirlR = (11 + 22 * expand) * impScale;
      softGlow(g, tx, ty, swirlR * 1.15, swirlR * 1.15, c.white, c.cyan + '99', c.deep + '00', 0.68 * crestFade);
      for (let i = 0; i < 4; i++) {
        const a0 = t * 5.2 + i * (Math.PI * 0.5);
        const a1 = a0 + Math.PI * 0.44;
        crescentArc(g, tx, ty, swirlR * 0.88, swirlR * 0.82, a0, a1, 3.2 * impScale * crestFade, 0, c.cerulean, 0.85 * crestFade, ink > 0 ? Math.max(0.6, ink * 0.8) : 0, c.ink);
        crescentArc(g, tx, ty, swirlR * 0.88, swirlR * 0.82, a0 + 0.12, a1 - 0.10, 1.5 * impScale * crestFade, 0, c.foam, 0.92 * crestFade);
      }
      for (let i = 0; i < 3; i++) {
        const a0 = -t * 6.5 + i * (Math.PI * 2 / 3);
        const a1 = a0 + Math.PI * 0.50;
        crescentArc(g, tx, ty, swirlR * 0.50, swirlR * 0.48, a0, a1, 2.2 * impScale * crestFade, 0, c.cyan, 0.88 * crestFade);
      }

      // Layered crashing water crest waves
      for (const [wa, wReach, wH, curlDir, wThick, layer] of shape.impactWaves) {
        const grow = ease((t - layer * 0.04) / 0.22);
        if (grow <= 0.01) continue;
        const rReach = wReach * impScale * grow * (0.78 + 0.22 * (1 - crestFade));
        const rH = wH * impScale * grow * (0.45 + 0.55 * crestFade);
        curledWave(g, tx, ty, wa + Math.sin(t * 7 + wa) * 0.08, rReach, rH, curlDir, wThick, c, ink, crestFade * (layer === 0 ? 0.9 : 0.96));
      }
    }

    // Core impact flash on early u
    if (t < 0.42) {
      const flash = 1 - ease(t / 0.42);
      starFlare(g, tx, ty, 17 * impScale * flash, 17 * impScale * flash, c, flash * 0.95);
      g.save();
      g.fillStyle = c.white;
      g.globalAlpha *= flash;
      g.beginPath();
      g.arc(tx, ty, Math.max(1, 5.5 * impScale * flash), 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    // 3. Bursting water droplets & floating bubbles (Panel 4 -> Panel 5 dissipation)
    const count = Math.min(shape.impactDrops.length, Math.round(clamp(settings?.particles ?? 18, 4, 36) * 1.1));
    for (let i = 0; i < count; i++) {
      const [da, dDist, dLift, dSz, isBubble] = shape.impactDrops[i];
      const jitterA = (rnd(i, seed) - 0.5) * 0.25;
      const jitterD = 0.85 + 0.30 * rnd(i + 19, seed);
      const flight = ease(t / 0.88);
      const px = tx + Math.cos(da + jitterA) * dDist * impScale * flight * jitterD;
      const gravity = 28 * t * t * impScale;
      const rawY = ty + Math.sin(da + jitterA) * dDist * impScale * flight * jitterD - dLift * impScale * Math.sin(Math.PI * clamp(t * 1.05)) + gravity;
      const py = Math.min(GROUND_Y, rawY);
      const pAlpha = (1 - ease((t - 0.48) / 0.52)) * (rawY > GROUND_Y + 4 ? 0.35 : 0.95);
      if (pAlpha <= 0.02) continue;

      if (isBubble) {
        foamBubble(g, px, py, 2.1 * dSz * impScale, c, pAlpha * 0.9);
      } else {
        const vx = Math.cos(da + jitterA) * dDist;
        const vy = Math.sin(da + jitterA) * dDist + 36 * t;
        teardrop(g, px, py, 3.6 * dSz * impScale, 1.4 * dSz * impScale, Math.atan2(vy, vx), c, ink, pAlpha);
      }
    }

    g.restore();
  }

  registerVfxOverride('water_beam', { geometry, material, casting, projectile, impact });
})();
