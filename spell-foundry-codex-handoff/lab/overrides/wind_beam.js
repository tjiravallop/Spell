// wind_beam — independent authoring entry. No reference raster access.
// Procedural Canvas 2D implementation authored from lab/references/wind_beam/sheet.png.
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
    leafDark: '#5b9636',
    leafMid: '#85c74e',
    leafLight: '#ccf086',
    leafVein: '#ebfac0',
  };

  const geometry = {
    // Helical slipstream ribbon profiles: [phase, ampMul, freq, speed, widthMul, tier].
    ribbons: [
      [0.0, 1.0, 0.095, 16.0, 1.0, 0],
      [Math.PI, 0.92, 0.095, 16.0, 0.88, 1],
      [1.7, 0.62, 0.145, 22.0, 0.58, 2],
    ],
    // Muzzle vortex ring tick offsets.
    ringArcs: [
      [0.1, 1.65, 1.04, 1.0],
      [2.1, 3.85, 0.96, 0.85],
      [4.3, 5.95, 1.08, 0.72],
    ],
    // Deterministic leaf scatter seeds [angle, distMul, scale, rotOffset].
    leaves: [
      [-2.4, 24, 0.72, 0.4],
      [-1.3, 36, 0.88, 1.2],
      [-0.4, 46, 0.78, 2.5],
      [0.5, 42, 0.92, 0.9],
      [1.4, 34, 0.82, 1.9],
      [2.3, 28, 0.68, 2.8],
      [-0.9, 52, 0.74, 0.2],
      [0.9, 50, 0.80, 1.6],
      [-1.9, 44, 0.66, 2.1],
      [1.9, 40, 0.70, 3.0],
    ],
    // Dark wind-tossed stone/turf chips around the outer impact cyclone [angle, dist, size, rot].
    debris: [
      [0.45, 36, 1.15, 0.3],
      [0.82, 42, 0.95, 1.2],
      [1.22, 34, 0.85, 2.1],
      [-0.65, 38, 0.75, 0.8],
      [0.20, 46, 1.05, 1.7],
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

  function strokePts(g, pts, color, width = 1, alpha = 1, closed = false) {
    if (pts.length < 2 || alpha <= 0.005 || width <= 0.02) return;
    g.save();
    g.globalAlpha *= alpha;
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

  function drawStar(g, x, y, rx, ry, color, alpha = 1) {
    if (rx < 0.2 || ry < 0.2 || alpha <= 0.01) return;
    const cx = Math.min(rx, ry) * 0.22;
    poly(g, [
      [x - rx, y], [x - cx, y - cx],
      [x, y - ry], [x + cx, y - cx],
      [x + rx, y], [x + cx, y + cx],
      [x, y + ry], [x - cx, y + cx],
    ], color, alpha);
  }

  function drawLeaf(g, x, y, s, angle, c, ink = 1, alpha = 1) {
    if (s <= 0.05 || alpha <= 0.01) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    g.rotate(angle);
    g.scale(s, s);
    g.beginPath();
    g.moveTo(-5.2, 0);
    g.quadraticCurveTo(0, -4.6, 5.6, -0.5);
    g.quadraticCurveTo(1.6, 3.8, -5.2, 0);
    g.closePath();
    if (ink > 0) {
      g.lineWidth = Math.max(0.6, ink * 1.0);
      g.strokeStyle = c.ink;
      g.stroke();
    }
    g.fillStyle = c.leafMid;
    g.fill();

    g.beginPath();
    g.moveTo(-5.0, 0);
    g.quadraticCurveTo(0, -4.4, 5.4, -0.5);
    g.lineTo(0, 0.1);
    g.closePath();
    g.fillStyle = c.leafLight;
    g.fill();

    strokePts(g, [[-4.0, 0], [4.5, -0.5]], c.leafVein, 0.55, 0.9);
    g.restore();
  }

  function drawDebris(g, x, y, s, angle, c, ink = 1, alpha = 1) {
    if (s <= 0.05 || alpha <= 0.01) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    g.rotate(angle);
    g.scale(s, s);
    const pts = [[-4.2, -1.0], [-1.5, -3.4], [3.2, -2.5], [4.4, 1.2], [0.8, 3.2], [-3.0, 2.2]];
    if (ink > 0) strokePts(g, pts, c.ink, Math.max(0.7, ink * 1.1), 0.95, true);
    poly(g, pts, c.deep);
    poly(g, [[-4.0, -1.0], [-1.5, -3.2], [2.8, -2.3], [0.2, 0.2]], c.teal);
    strokePts(g, [[-1.5, -3.2], [3.0, -2.3]], c.mint, 0.6, 0.75);
    g.restore();
  }

  function windRibbon(g, fn, widthFn, color, alpha = 1, steps = 28) {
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

  function drawCrescentArc(g, cx, cy, rx, ry, a0, a1, maxW, color, alpha = 1, steps = 18) {
    if (rx < 0.3 || ry < 0.3 || maxW < 0.08 || alpha <= 0.005) return;
    const outer = [];
    const inner = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = mix(a0, a1, t);
      const taper = Math.sin(Math.PI * t);
      const w = maxW * (0.15 + 0.85 * taper);
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      outer.push([cx + ca * (rx + w * 0.55), cy + sa * (ry + w * 0.55)]);
      inner.push([cx + ca * Math.max(0.2, rx - w * 0.45), cy + sa * Math.max(0.2, ry - w * 0.45)]);
    }
    poly(g, outer.concat(inner.reverse()), color, alpha);
  }

  function drawMuzzleVortex(g, x, y, angle, size, u, alpha, c, ink, arcs) {
    if (size <= 0.05 || alpha <= 0.01) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    g.rotate(angle);

    const rx = 7.2 * size;
    const ry = 23.0 * size;

    // Soft jade-aqua elliptical aura.
    g.save();
    g.globalAlpha *= 0.22;
    g.fillStyle = c.jade;
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.1, rx * 1.45), Math.max(0.1, ry * 1.24), 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha /= 0.22;

    g.globalAlpha *= 0.36;
    g.fillStyle = c.mint;
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.1, rx * 0.92), Math.max(0.1, ry * 0.86), 0, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // Subtle ink outline on outer vortex rim for 16-bit crispness.
    if (ink > 0) {
      g.save();
      g.globalAlpha *= 0.45;
      g.strokeStyle = c.ink;
      g.lineWidth = Math.max(0.7, ink * 1.1);
      g.beginPath();
      g.ellipse(0, 0, Math.max(0.1, rx * 1.06), Math.max(0.1, ry * 1.04), 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }

    // Main concentric tilted rings.
    g.strokeStyle = c.mint;
    g.lineWidth = Math.max(0.8, 1.3 * size);
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = c.aqua;
    g.lineWidth = Math.max(0.6, 0.95 * size);
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.1, rx * 0.72), Math.max(0.1, ry * 0.72), 0, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = c.white;
    g.lineWidth = Math.max(0.5, 0.75 * size);
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.1, rx * 0.42), Math.max(0.1, ry * 0.42), 0, 0, Math.PI * 2);
    g.stroke();

    // Rotating crescent wind wisps around the ring perimeter.
    const spin = u * 9.5;
    for (let i = 0; i < arcs.length; i++) {
      const [a0, a1, rMul, wMul] = arcs[i];
      drawCrescentArc(g, 0, 0, rx * rMul, ry * rMul, a0 + spin, a1 + spin, 2.2 * size * wMul, i % 2 === 0 ? c.pale : c.aqua, 0.85);
      drawCrescentArc(g, 0, 0, rx * (rMul + 0.16), ry * (rMul + 0.16), a0 - spin * 0.7 + 1.1, a1 - spin * 0.7 + 0.9, 1.4 * size * wMul, c.mint, 0.55);
    }

    // Orbiting bright wind motes along the elliptical halo.
    for (let i = 0; i < 8; i++) {
      const a = i * (Math.PI / 4) + spin * 1.15;
      const rM = 0.85 + (i % 3) * 0.16;
      const mx = Math.cos(a) * rx * rM;
      const my = Math.sin(a) * ry * rM;
      const ms = (i % 2 === 0 ? 1.5 : 1.0) * Math.min(2.2, Math.max(0.6, size * 0.8));
      poly(g, [[mx - ms, my], [mx, my - ms], [mx + ms, my], [mx, my + ms]], i % 2 === 0 ? c.white : c.pale, 0.9);
    }

    // Central bright muzzle star.
    drawStar(g, 0, 0, 6.5 * size, 8.5 * size, c.white, 0.95);
    g.restore();
  }

  function drawBeamSegment(g, sx, sy, ex, ey, startFrac, endFrac, bw, u, c, shape, settings, contactAmt) {
    const dx = ex - sx;
    const dy = ey - sy;
    const dist = Math.hypot(dx, dy) || 1;
    const angle = Math.atan2(dy, dx);
    const L0 = dist * startFrac;
    const L1 = dist * endFrac;
    const span = L1 - L0;
    if (span <= 1) return;

    const ink = settings.ink ?? 1;
    const trail = settings.trail ?? 1;
    const seed = settings.seed ?? 42;
    const flutter = Math.sin(u * 26) * 0.8;

    g.save();
    g.translate(sx, sy);
    g.rotate(angle);

    // 1. Broad translucent gale envelope & subtle dark teal ink/depth framing.
    const envPts = [];
    const envSteps = 20;
    for (let i = 0; i <= envSteps; i++) {
      const f = i / envSteps;
      const px = mix(L0, L1, f);
      const taper = (f < 0.08 ? easeOut(f / 0.08) : 1) * (endFrac < 0.98 && f > 0.88 ? clamp((1 - f) / 0.12) : 1);
      const w = (5.8 + 1.6 * Math.sin(f * 14 - u * 18)) * bw * taper;
      envPts.push([px, -w]);
    }
    for (let i = envSteps; i >= 0; i--) {
      const f = i / envSteps;
      const px = mix(L0, L1, f);
      const taper = (f < 0.08 ? easeOut(f / 0.08) : 1) * (endFrac < 0.98 && f > 0.88 ? clamp((1 - f) / 0.12) : 1);
      const w = (5.8 + 1.6 * Math.sin(f * 14 - u * 18 + 1.4)) * bw * taper;
      envPts.push([px, w]);
    }
    if (ink > 0) strokePts(g, envPts, c.ink, Math.max(0.7, ink * 1.1), 0.38, true);
    poly(g, envPts, c.teal, 0.28);

    // Helper to draw helical slipstream ribbons split into back-pass (behind core) and front-pass (in front of core).
    const drawHelixPass = (frontPass) => {
      for (let r = 0; r < shape.ribbons.length; r++) {
        const [phase, ampMul, freq, speed, widthMul, tier] = shape.ribbons[r];
        const segSteps = 32;
        const pts = [];
        const ws = [];
        for (let i = 0; i <= segSteps; i++) {
          const f = i / segSteps;
          const px = mix(L0, L1, f);
          const theta = px * freq - u * speed + phase;
          const env = (0.55 + 0.45 * Math.sin(Math.PI * f)) * (f < 0.06 ? f / 0.06 : 1);
          const amp = (7.4 + 2.4 * Math.sin(f * 5 + u * 8)) * bw * ampMul * env;
          const py = Math.sin(theta) * amp;
          const depth = Math.cos(theta);
          pts.push([px, py, depth]);
          ws.push((1.85 * widthMul * bw) * (0.4 + 0.6 * Math.sin(Math.PI * f)));
        }

        // Render sub-segments that belong to the requested depth pass.
        let run = [];
        const flush = () => {
          if (run.length < 2) { run = []; return; }
          const left = [];
          const right = [];
          for (let k = 0; k < run.length; k++) {
            const [px, py, w] = run[k];
            left.push([px, py - w]);
            right.push([px, py + w]);
          }
          const outerCol = tier === 0 ? c.mint : tier === 1 ? c.jade : c.aqua;
          const innerCol = tier === 0 ? c.aqua : tier === 1 ? c.mint : c.pale;
          poly(g, left.concat(right.reverse()), outerCol, frontPass ? 0.56 : 0.34);

          const cLeft = [];
          const cRight = [];
          for (let k = 0; k < run.length; k++) {
            const [px, py, w] = run[k];
            cLeft.push([px, py - w * 0.42]);
            cRight.push([px, py + w * 0.42]);
          }
          poly(g, cLeft.concat(cRight.reverse()), innerCol, frontPass ? 0.78 : 0.42);
          if (frontPass) {
            strokePts(g, run.map(([px, py, w]) => [px, py - w * 0.18]), c.white, Math.max(0.5, 0.65 * bw), 0.72);
          }
          run = [];
        };

        for (let i = 0; i < pts.length; i++) {
          const isFront = pts[i][2] >= 0;
          if (isFront === frontPass) {
            if (run.length === 0 && i > 0) {
              run.push([pts[i - 1][0], pts[i - 1][1], ws[i - 1] * 0.45]);
            }
            run.push([pts[i][0], pts[i][1], ws[i]]);
          } else if (run.length > 0) {
            run.push([pts[i][0], pts[i][1], ws[i] * 0.45]);
            flush();
          }
        }
        flush();
      }
    };

    // 2. Back-pass helical slipstream ribbons.
    drawHelixPass(false);

    // 3. Traveling pressure collar rings along the beam (back half).
    const ringCount = Math.max(2, Math.round(3 * trail));
    for (let i = 0; i < ringCount; i++) {
      const rf = (i / ringCount + u * 2.2) % 1;
      const rxPos = mix(L0 + 10, L1 - 8, rf);
      if (rxPos <= L0 + 2 || rxPos >= L1 - 2) continue;
      const rRad = (8.5 + 3.2 * Math.sin(rf * Math.PI)) * bw;
      drawCrescentArc(g, rxPos, 0, 2.6 * bw, rRad, Math.PI * 0.5, Math.PI * 1.5, 1.3 * bw, c.jade, 0.55, 10);
    }

    // 4. Razor-sharp multi-layered beam core.
    const tipF = endFrac < 0.99 ? L1 - Math.min(18, span * 0.3) : L1;
    // Outer aqua sheath.
    poly(g, [
      [L0, -2.2 * bw],
      [L0 + Math.min(14, span * 0.15), -3.8 * bw + flutter * 0.3],
      [tipF, -3.1 * bw],
      [L1, 0],
      [tipF, 3.1 * bw],
      [L0 + Math.min(14, span * 0.15), 3.8 * bw + flutter * 0.3],
      [L0, 2.2 * bw],
    ], c.aqua, 0.62);

    // Pale mint core body.
    poly(g, [
      [L0, -1.4 * bw],
      [L0 + Math.min(12, span * 0.15), -2.3 * bw],
      [tipF, -1.9 * bw],
      [L1, 0],
      [tipF, 1.9 * bw],
      [L0 + Math.min(12, span * 0.15), 2.3 * bw],
      [L0, 1.4 * bw],
    ], c.pale, 0.9);

    // Razor-sharp blinding white center spine.
    poly(g, [
      [L0, -0.8 * bw],
      [L0 + Math.min(10, span * 0.12), -1.25 * bw],
      [tipF, -1.05 * bw],
      [L1, 0],
      [tipF, 1.05 * bw],
      [L0 + Math.min(10, span * 0.12), 1.25 * bw],
      [L0, 0.8 * bw],
    ], c.core, 0.98);

    // 5. Traveling pressure collar rings (front half).
    for (let i = 0; i < ringCount; i++) {
      const rf = (i / ringCount + u * 2.2) % 1;
      const rxPos = mix(L0 + 10, L1 - 8, rf);
      if (rxPos <= L0 + 2 || rxPos >= L1 - 2) continue;
      const rRad = (8.5 + 3.2 * Math.sin(rf * Math.PI)) * bw;
      drawCrescentArc(g, rxPos, 0, 2.6 * bw, rRad, -Math.PI * 0.5, Math.PI * 0.5, 1.5 * bw, c.pale, 0.82, 10);
    }

    // 6. Front-pass helical slipstream ribbons braiding over the core.
    drawHelixPass(true);

    // 7. High-speed gale wind streaks along the beam.
    const streakCount = Math.max(3, Math.round(7 * trail));
    for (let i = 0; i < streakCount; i++) {
      const sf = (rnd(i, seed + 3) + u * (2.6 + rnd(i, seed + 7))) % 1;
      const xStart = mix(L0, L1 - 12, sf);
      const len = Math.min(L1 - xStart, (10 + 16 * rnd(i, seed + 13)) * Math.max(0.7, bw * 0.65));
      if (len < 3) continue;
      const side = i % 2 === 0 ? -1 : 1;
      const yOff = side * (3.5 + 7.5 * rnd(i, seed + 19)) * bw;
      strokePts(g, [[xStart, yOff], [xStart + len, yOff + side * 0.6 * bw]], i % 3 === 0 ? c.white : c.pale, Math.max(0.5, 0.75 * bw), 0.75);
    }

    // 8. Fluttering green leaves swept along the outer beam slipstreams.
    const leafCount = Math.max(2, Math.round((settings.particles ?? 18) * 0.35 * trail));
    for (let i = 0; i < leafCount; i++) {
      const lf = (rnd(i, seed + 23) + u * (1.8 + 0.7 * rnd(i, seed + 29))) % 1;
      const lx = mix(L0 + 12, L1 - 6, lf);
      const side = i % 2 === 0 ? -1 : 1;
      const ly = side * (6.5 + 9.5 * rnd(i, seed + 31)) * bw * (0.65 + 0.35 * Math.sin(lf * Math.PI * 2 + u * 6));
      const ls = (0.42 + 0.28 * rnd(i, seed + 37)) * Math.min(2.2, Math.max(0.65, bw * 0.75));
      drawLeaf(g, lx, ly, ls, side * 0.45 + u * 7.5 + i * 1.3, c, ink, 0.92);
    }

    // 9. Spearhead wind-cone flare if still extending (early u).
    if (endFrac < 0.99 && contactAmt < 0.1) {
      drawStar(g, L1, 0, 7 * bw, 5 * bw, c.core, 0.92);
    }

    g.restore();
  }

  function drawCycloneBurst(g, x, y, size, u, alpha, c, shape, settings, isSustainedContact = false) {
    if (size <= 0.05 || alpha <= 0.01) return;
    const ink = settings.ink ?? 1;
    const seed = settings.seed ?? 42;
    const spin = u * (isSustainedContact ? 14 : 10.5);
    const driftY = isSustainedContact ? 0 : -14 * ease((u - 0.55) / 0.45) * size;
    const driftX = isSustainedContact ? 0 : 8 * ease((u - 0.55) / 0.45) * size;

    g.save();
    g.globalAlpha *= alpha;
    g.translate(x + driftX, y + driftY);

    const R = (isSustainedContact ? 24 : 36 * (0.45 + 0.65 * easeOut(clamp(u / 0.28))) * (1 + 0.38 * ease(u))) * size;

    // 1. Deep emerald/teal cyclone backdrop disk & dark ink contrast swirls.
    g.save();
    g.globalAlpha *= isSustainedContact ? 0.34 : 0.42;
    g.fillStyle = c.deep;
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.2, R * 0.95), Math.max(0.2, R * 0.92), 0, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // Expanding outer air shockwave ring.
    if (!isSustainedContact) {
      const shockR = R * (0.95 + 0.35 * ease(u));
      const shockAlpha = 0.75 * (1 - ease((u - 0.35) / 0.55));
      if (shockAlpha > 0.02) {
        drawCrescentArc(g, 0, 0, shockR, shockR * 0.88, spin * 0.4, spin * 0.4 + Math.PI * 1.35, 2.2 * size, c.aqua, shockAlpha, 22);
        drawCrescentArc(g, 0, 0, shockR * 1.12, shockR * 0.98, spin * 0.4 + Math.PI, spin * 0.4 + Math.PI * 2.15, 1.5 * size, c.pale, shockAlpha * 0.85, 18);
      }
    }

    // 2. Spiraling cyclone wind arms (crimson/copper equivalent -> teal/aqua/white gale arms).
    const armCount = isSustainedContact ? 4 : 5;
    for (let i = 0; i < armCount; i++) {
      const baseAng = (i * Math.PI * 2) / armCount + spin;
      const reachMul = 0.82 + 0.25 * (i % 2);
      const fn = t => {
        const spiralA = baseAng + t * 2.55;
        const r = R * (0.12 + 0.92 * t) * reachMul;
        return [Math.cos(spiralA) * r, Math.sin(spiralA) * r * 0.90];
      };
      const wFn = t => Math.max(0.2, (isSustainedContact ? 3.2 : 4.6) * size * Math.sin(Math.PI * clamp(t * 0.92 + 0.05)) * (1 - 0.35 * t));
      if (ink > 0) windRibbon(g, fn, t => wFn(t) * 1.25, c.ink, 0.35, 20);
      windRibbon(g, fn, t => wFn(t) * 1.15, c.teal, 0.48, 20);
      windRibbon(g, fn, wFn, i % 2 === 0 ? c.mint : c.aqua, 0.74, 20);
      windRibbon(g, fn, t => wFn(t) * 0.38, c.white, 0.92, 20);
    }

    // 3. Sharp outer wind-slash crescent arcs whipping around the vortex.
    const slashFade = isSustainedContact ? 0.85 : (1 - ease((u - 0.45) / 0.45));
    if (slashFade > 0.02) {
      for (let i = 0; i < 4; i++) {
        const a0 = i * (Math.PI * 0.5) - spin * 1.25;
        const sr = R * (0.62 + 0.14 * (i % 2));
        drawCrescentArc(g, 0, 0, sr, sr * 0.92, a0, a0 + 1.45, 2.3 * size, i % 2 === 0 ? c.white : c.pale, 0.88 * slashFade, 14);
      }
    }

    // 4. Intense luminous white-mint cyclone center.
    const coreScale = isSustainedContact ? (0.85 + 0.15 * Math.sin(u * 18)) : (1 - ease((u - 0.30) / 0.55));
    if (coreScale > 0.03) {
      g.save();
      g.globalAlpha *= 0.65 * coreScale;
      g.fillStyle = c.aqua;
      g.beginPath();
      g.ellipse(0, 0, Math.max(0.1, 10 * size * coreScale), Math.max(0.1, 10 * size * coreScale), 0, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha /= 0.65;
      g.fillStyle = c.core;
      g.beginPath();
      g.ellipse(0, 0, Math.max(0.1, 4.8 * size * coreScale), Math.max(0.1, 4.8 * size * coreScale), 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
      drawStar(g, 0, 0, 12 * size * coreScale, 15 * size * coreScale, c.core, 0.95);
    }

    // 5. Scattering green leaves & wind-kicked debris chunks.
    const partSetting = settings.particles ?? 18;
    const leafCount = isSustainedContact
      ? Math.max(2, Math.round(partSetting * 0.25))
      : Math.min(shape.leaves.length, Math.max(3, Math.round(partSetting * 0.55)));
    for (let i = 0; i < leafCount; i++) {
      const [ang, distBase, ls, rot] = shape.leaves[i % shape.leaves.length];
      const t = isSustainedContact ? ((u * 1.4 + rnd(i, seed + 5)) % 1) : clamp(u * 1.12);
      const orbitA = ang + spin * 0.45 + (rnd(i, seed + 9) - 0.5) * 0.5;
      const dist = distBase * size * (0.28 + 0.95 * easeOut(t));
      const lx = Math.cos(orbitA) * dist;
      const ly = Math.sin(orbitA) * dist * 0.85 - (isSustainedContact ? 0 : 8 * t * size);
      const lAlpha = isSustainedContact ? Math.sin(Math.PI * t) : (1 - ease((t - 0.65) / 0.35));
      drawLeaf(g, lx, ly, ls * Math.min(2.0, Math.max(0.65, size * 0.72)), rot + spin * 0.8, c, ink, lAlpha);
    }

    // Dark debris shards swept into outer right rim (matching hero/impact reference).
    if (!isSustainedContact && u > 0.05 && u < 0.78) {
      const debFade = ease((u - 0.05) / 0.12) * (1 - ease((u - 0.45) / 0.33));
      for (let i = 0; i < shape.debris.length; i++) {
        const [ang, distBase, ds, rot] = shape.debris[i];
        const flight = easeOut(clamp(u * 1.25));
        const dAng = ang + u * 1.1;
        const dd = distBase * size * (0.42 + 0.75 * flight);
        drawDebris(g, Math.cos(dAng) * dd, Math.sin(dAng) * dd + 6 * size * u, ds * Math.min(1.8, Math.max(0.6, size * 0.68)), rot + u * 4, c, ink, debFade * 0.9);
      }
    }

    g.restore();
  }

  function casting(g, { x, y, u, scale, settings, geometry: shape, material: c, start, targets }) {
    if (u <= 0) return;
    const sx = start?.x ?? x ?? 76;
    const sy = start?.y ?? y ?? 120;
    const target = (targets && targets[0]) || { x: 240, y: 120 };
    const angle = Math.atan2(target.y - sy, target.x - sx);

    const appear = ease(u * 3.8);
    const charge = ease(u);
    const ringSize = scale * (0.35 + 0.72 * charge) * (settings.width ?? 1);
    const ink = settings.ink ?? 1;
    const seed = settings.seed ?? 42;

    g.globalAlpha *= settings.alpha ?? 1;

    // 1. Inward-spiraling translucent air currents converging at muzzle.
    g.save();
    g.translate(sx, sy);
    g.rotate(angle);
    for (const side of [-1, 1]) {
      const fn = t => {
        const spiral = (1 - t) * 4.2 + u * 8.0;
        const r = (28 * (1 - t * 0.78) + 4 * Math.sin(spiral)) * scale;
        return [-22 * (1 - t) * scale + Math.cos(spiral) * r * 0.32, side * Math.sin(spiral * 0.65 + 0.4) * r];
      };
      const wFn = t => Math.max(0.15, 3.2 * scale * Math.sin(Math.PI * t) * appear);
      windRibbon(g, fn, t => wFn(t) * 1.45, c.teal, 0.28 * appear, 22);
      windRibbon(g, fn, wFn, c.aqua, 0.58 * appear, 22);
      windRibbon(g, fn, t => wFn(t) * 0.35, c.white, 0.84 * appear, 22);
    }
    g.restore();

    // 2. Concentric emerald-mint vortex rings at caster muzzle.
    drawMuzzleVortex(g, sx, sy, angle, ringSize, u, appear, c, ink, shape.ringArcs);

    // Gathering bright charge orb at center of muzzle rings.
    const orbR = Math.max(0.2, (1.8 + 3.4 * charge) * scale);
    g.save();
    g.globalAlpha *= appear * 0.65;
    g.fillStyle = c.aqua;
    g.beginPath();
    g.ellipse(sx, sy, orbR * 1.4, orbR * 1.4, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha /= 0.65;
    g.fillStyle = c.core;
    g.beginPath();
    g.ellipse(sx, sy, orbR * 0.65, orbR * 0.65, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // 3. Swirling green leaves orbiting the charging rings.
    const leafCount = Math.max(3, Math.round((settings.particles ?? 18) * 0.35));
    for (let i = 0; i < leafCount; i++) {
      const ang = i * 2.1 + u * 6.5;
      const rad = (10 + 18 * rnd(i, seed + 4)) * scale * (1.15 - 0.4 * charge);
      const lx = sx + Math.cos(ang) * rad * 0.55;
      const ly = sy + Math.sin(ang) * rad * 1.15;
      const ls = (0.42 + 0.30 * rnd(i, seed + 8)) * Math.min(2.0, Math.max(0.65, scale * 0.7)) * appear;
      drawLeaf(g, lx, ly, ls, ang + u * 3, c, ink, appear * 0.92);
    }
  }

  function projectile(g, { x, y, u, scale, settings, geometry: shape, material: c, start, targets, scene }) {
    const sx = start?.x ?? 76;
    const sy = start?.y ?? 120;
    const target = (targets && targets[0]) || scene?.main || { x: x || 240, y: y || 120 };
    const tx = target.x;
    const ty = target.y;
    const angle = Math.atan2(ty - sy, tx - sx);

    const bw = scale * (settings.width ?? 1);
    const ink = settings.ink ?? 1;
    const reach = easeOut(clamp(u / 0.18));
    const contactAmt = ease(clamp((u - 0.14) / 0.14));

    g.globalAlpha *= settings.alpha ?? 1;

    // 1. Full multi-layered wind beam from start toward targets[0].
    drawBeamSegment(g, sx, sy, tx, ty, 0, reach, bw, u, c, shape, settings, contactAmt);

    // 2. Muzzle vortex spiral at start.
    const muzzlePulse = 1 + 0.12 * Math.sin(u * 20);
    drawMuzzleVortex(g, sx, sy, angle, bw * 1.05 * muzzlePulse, u + 0.4, 0.96, c, ink, shape.ringArcs);

    // 3. Swirling contact cyclone at targets[0] once beam reaches target.
    if (contactAmt > 0.01) {
      const contactSize = scale * (settings.impact ?? 1) * (0.55 + 0.45 * contactAmt);
      drawCycloneBurst(g, tx, ty, contactSize, u, contactAmt * 0.92, c, shape, settings, true);
    }
  }

  function impact(g, { x, y, u, scale, settings, geometry: shape, material: c, start, targets, scene }) {
    const t = u / (settings.impactDuration ?? 1);
    if (t < 0 || t >= 1) return;

    const sx = start?.x ?? 76;
    const sy = start?.y ?? 120;
    const target = (targets && targets[0]) || scene?.main || { x: x || 240, y: y || 120 };
    const tx = target.x;
    const ty = target.y;
    const angle = Math.atan2(ty - sy, tx - sx);

    const bw = scale * (settings.width ?? 1);
    const ink = settings.ink ?? 1;

    g.globalAlpha *= settings.alpha ?? 1;

    // 1. Collapsing wind stream on early u (pinching off from muzzle toward target).
    if (t < 0.28) {
      const collapse = ease(t / 0.28);
      const beamAlpha = 1 - collapse;
      const thinBw = bw * (1 - 0.65 * collapse);
      g.save();
      g.globalAlpha *= beamAlpha;
      drawBeamSegment(g, sx, sy, tx, ty, collapse * 0.82, 1.0, thinBw, 1 + t, c, shape, settings, 1);
      drawMuzzleVortex(g, sx, sy, angle, bw * (1 - 0.55 * collapse), 1.4 + t, 0.8 * beamAlpha, c, ink, shape.ringArcs);
      g.restore();
    }

    // 2. Full high-detail bursting wind cyclone, slash arcs, expanding rings & scattering leaves at targets[0].
    const fade = 1 - ease((t - 0.62) / 0.38);
    const impSize = scale * (settings.impact ?? 1);
    drawCycloneBurst(g, tx, ty, impSize, t, fade, c, shape, settings, false);
  }

  registerVfxOverride('wind_beam', { geometry, material, casting, projectile, impact });
})();
