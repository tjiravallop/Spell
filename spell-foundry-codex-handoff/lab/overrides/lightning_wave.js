// lightning_wave — independent authoring entry.
// Procedural Canvas 2D implementation authored from lab/references/lightning_wave/sheet.png.
(() => {
  const GROUND_Y = 146;

  const material = {
    ink: '#17102e',
    coronaDeep: '#3b1c86',
    corona: '#6633d4',
    coronaBright: '#8e58f7',
    lavender: '#c9b4ff',
    goldDeep: '#ffb81c',
    gold: '#ffe238',
    pale: '#fff38a',
    cream: '#fff9c4',
    white: '#fffef4',
    wardDeep: '#49306d',
    wardMid: '#8356ad',
    wardBright: '#d3bbff',
    wardCore: '#f5ebff',
  };

  const geometry = {
    // 4 asymmetric spiral arms for the casting vortex (frames 1-3)
    // [baseAngle, sweepRad, widthScale, startRadiusRatio]
    spiralArms: [
      [0.15, 2.35, 1.05, 0.96],
      [1.72, 2.15, 0.92, 0.92],
      [3.28, 2.40, 1.00, 0.98],
      [4.86, 2.05, 0.88, 0.90],
    ],
    // Backward-swept jagged lightning fins along the wave back slope (frames 4-8)
    // [spinePosT, lengthRatio, angleOffset, finWidthRatio]
    crestSpikes: [
      [0.16, 0.34, -2.72, 0.85],
      [0.32, 0.48, -2.56, 1.00],
      [0.48, 0.62, -2.44, 1.15],
      [0.64, 0.68, -2.36, 1.20],
      [0.78, 0.56, -2.48, 1.05],
      [0.88, 0.38, -2.70, 0.85],
    ],
    // Branching internal lightning veins inside the wave body [startT, endT, bulgeRatio, widthRatio]
    innerArcs: [
      [0.12, 0.48, 0.24, 0.82],
      [0.24, 0.62, 0.30, 0.90],
      [0.38, 0.76, 0.26, 0.88],
      [0.52, 0.88, 0.20, 0.85],
      [0.65, 0.95, 0.14, 0.78],
    ],
    // 11 upward-fanning asymmetric radial burst rays from ground y=146 (frames 9-11)
    // [angleRad, lengthRatio, bendDir, widthRatio]
    impactRays: [
      [-2.94, 0.78, -1, 0.85],
      [-2.60, 0.94, 1, 0.96],
      [-2.25, 0.88, -1, 0.92],
      [-1.92, 1.05, 1, 1.08],
      [-1.62, 1.14, -1, 1.15],
      [-1.34, 1.08, 1, 1.10],
      [-1.02, 0.96, -1, 0.98],
      [-0.70, 1.00, 1, 1.02],
      [-0.40, 0.86, -1, 0.90],
      [-0.18, 0.74, 1, 0.82],
      [-1.48, 0.84, -1, 0.88],
    ],
    // Overhead curling and detached zigzag spark arcs for dissipation (frame 12)
    // [cxRatio, cyRatio, radiusRatio, startAng, endAng]
    dissipateArcs: [
      [0.15, -0.44, 0.36, -2.35, 0.35],
      [-0.24, -0.34, 0.24, -2.85, -1.15],
      [0.32, -0.18, 0.20, -1.25, 0.25],
    ],
  };

  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = n => {
    const t = clamp(n);
    return t * t * (3 - 2 * t);
  };
  const easeOut = n => {
    const t = 1 - clamp(n);
    return 1 - t * t * t;
  };
  const rnd = (a, b = 0) => {
    const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };

  function tracePoly(g, pts) {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
  }

  function poly(g, pts, fill, alpha = 1) {
    if (alpha <= 0.005 || pts.length < 3) return;
    g.save();
    g.globalAlpha *= alpha;
    tracePoly(g, pts);
    g.fillStyle = fill;
    g.fill();
    g.restore();
  }

  function strokePts(g, pts, color, width = 1, alpha = 1, closed = false) {
    if (alpha <= 0.005 || width <= 0.02 || pts.length < 2) return;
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

  function glowHalo(g, x, y, rx, ry, inner, mid, outer, alpha = 0.5) {
    if (alpha <= 0.005 || rx <= 0.25 || ry <= 0.25) return;
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.32, mid);
    grad.addColorStop(0.72, outer);
    grad.addColorStop(1, 'rgba(59, 28, 134, 0)');
    g.globalAlpha *= alpha;
    g.fillStyle = grad;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }

  function starFlare(g, x, y, rOuter, rInner, points, rot, color, alpha = 1) {
    if (alpha <= 0.005 || rOuter <= 0.3) return;
    const pts = [];
    const total = points * 2;
    for (let i = 0; i < total; i++) {
      const a = rot + (i * Math.PI) / points;
      const r = i % 2 === 0 ? rOuter : rInner;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    poly(g, pts, color, alpha);
  }

  function buildBoltPts(x0, y0, x1, y1, segments, jitter, seed, bend = 0) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist;
    const ny = dx / dist;
    const pts = [[x0, y0]];
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const env = Math.sin(Math.PI * t);
      const zig = (rnd(i * 3.1, seed) - 0.5) * 2 * jitter * (0.35 + 0.65 * env);
      const bow = Math.sin(Math.PI * t) * bend;
      pts.push([
        x0 + dx * t + nx * (zig + bow),
        y0 + dy * t + ny * (zig + bow),
      ]);
    }
    pts.push([x1, y1]);
    return pts;
  }

  // Crisp violet-purple plasma sheath wrapping bright electric yellow-white core (no muddy brown blending)
  function drawSheathedBolt(g, pts, c, w = 1, ink = 1, alpha = 1, sheathBoost = 1) {
    if (alpha <= 0.005 || pts.length < 2) return;
    const sw = w * sheathBoost;
    if (ink > 0) {
      strokePts(g, pts, c.ink, sw * 4.4 + ink * 0.9, alpha * 0.55);
    }
    strokePts(g, pts, c.coronaDeep, sw * 3.9, alpha * 0.92);
    strokePts(g, pts, c.corona, sw * 3.0, alpha * 0.98);
    strokePts(g, pts, c.coronaBright, sw * 2.25, alpha * 0.85);
    strokePts(g, pts, c.gold, Math.max(0.95, w * 1.45), alpha);
    strokePts(g, pts, c.pale, Math.max(0.65, w * 0.88), alpha);
    strokePts(g, pts, c.white, Math.max(0.45, w * 0.46), alpha);
  }

  // Inner bright yellow-white arc without heavy dark border (for inside already-purple wave body)
  function drawInnerElectricArc(g, pts, c, w = 1, alpha = 1) {
    if (alpha <= 0.005 || pts.length < 2) return;
    strokePts(g, pts, c.coronaBright, w * 2.2, alpha * 0.65);
    strokePts(g, pts, c.goldDeep, w * 1.65, alpha * 0.9);
    strokePts(g, pts, c.gold, w * 1.25, alpha * 0.98);
    strokePts(g, pts, c.pale, Math.max(0.65, w * 0.72), alpha);
    strokePts(g, pts, c.white, Math.max(0.4, w * 0.36), alpha);
  }

  function drawForkedBolt(g, x0, y0, x1, y1, c, {
    segments = 6,
    jitter = 5,
    seed = 1,
    width = 1,
    ink = 1,
    alpha = 1,
    bend = 0,
    branches = 2,
    branchScale = 0.44,
    sheathBoost = 1,
    innerOnly = false,
  } = {}) {
    const pts = buildBoltPts(x0, y0, x1, y1, segments, jitter, seed, bend);
    if (innerOnly) {
      drawInnerElectricArc(g, pts, c, width, alpha);
    } else {
      drawSheathedBolt(g, pts, c, width, ink, alpha, sheathBoost);
    }
    if (branches > 0 && pts.length > 3) {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = -dy / dist;
      const ny = dx / dist;
      for (let b = 0; b < branches; b++) {
        const idx = Math.min(pts.length - 2, Math.max(1, Math.floor(((b + 1) / (branches + 1)) * (pts.length - 1))));
        const [bx, by] = pts[idx];
        const side = (rnd(b + 7, seed) > 0.5 ? 1 : -1) * (b % 2 === 0 ? 1 : -1);
        const len = dist * branchScale * (0.55 + 0.45 * rnd(b + 11, seed));
        const fwd = 0.55 + 0.35 * rnd(b + 19, seed);
        const ex = bx + (dx / dist) * len * fwd + nx * side * len * 0.65;
        const ey = by + (dy / dist) * len * fwd + ny * side * len * 0.65;
        const sub = buildBoltPts(bx, by, ex, ey, Math.max(3, Math.floor(segments * 0.6)), jitter * 0.55, seed + 31 + b * 7);
        if (innerOnly) {
          drawInnerElectricArc(g, sub, c, width * 0.68, alpha * 0.92);
        } else {
          drawSheathedBolt(g, sub, c, width * 0.72, ink * 0.75, alpha * 0.94, sheathBoost * 1.05);
        }
      }
    }
    return pts;
  }

  // Tapered jagged violet plasma fin wrapping a bright electric yellow core (for wave back crests)
  function drawLightningCrestFin(g, bx, by, ex, ey, finW, c, ink, seed) {
    const dx = ex - bx;
    const dy = ey - by;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist;
    const ny = dx / dist;

    const spine = buildBoltPts(bx, by, ex, ey, 4, finW * 0.45, seed);
    const left = [];
    const right = [];
    for (let i = 0; i < spine.length; i++) {
      const f = i / (spine.length - 1);
      const w = finW * (1 - f * 0.82) * (i === 1 ? 1.15 : 1);
      left.push([spine[i][0] + nx * w, spine[i][1] + ny * w]);
      right.push([spine[i][0] - nx * w * 0.75, spine[i][1] - ny * w * 0.75]);
    }
    const finPoly = left.concat(right.reverse());
    if (ink > 0) strokePts(g, finPoly, c.ink, 1.0 + ink * 0.65, 0.65, true);
    poly(g, finPoly, c.coronaDeep, 0.92);
    // Inner vivid violet fill
    const midLeft = left.map((p, i) => [lerp(spine[i][0], p[0], 0.65), lerp(spine[i][1], p[1], 0.65)]);
    const midRight = right.map((p, i) => [lerp(spine[spine.length - 1 - i][0], p[0], 0.65), lerp(spine[spine.length - 1 - i][1], p[1], 0.65)]);
    poly(g, midLeft.concat(midRight), c.corona, 0.96);
    strokePts(g, left, c.coronaBright, Math.max(0.5, finW * 0.25), 0.85);
    // Bright yellow-white lightning core inside the fin
    strokePts(g, spine, c.gold, Math.max(0.9, finW * 0.55), 0.98);
    strokePts(g, spine, c.pale, Math.max(0.55, finW * 0.32), 1.0);
    strokePts(g, spine, c.white, Math.max(0.35, finW * 0.16), 1.0);
  }

  function drawWardRing(g, wx, wy, targetW, u, widthMul, ink, seed, c, intensity = 1) {
    if (intensity <= 0.01) return;
    const rx = Math.max(6, targetW * 0.52) * (0.85 + 0.32 * easeOut(u));
    const ry = Math.max(12, targetW * 0.94) * (0.88 + 0.25 * easeOut(u));
    const tick = Math.floor(u * 24);
    g.save();
    g.translate(wx, wy);
    g.globalAlpha *= intensity;

    glowHalo(g, 0, 0, rx * 1.35, ry * 1.2, c.wardCore, c.wardBright, c.wardDeep, 0.45);

    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    g.save();
    g.fillStyle = c.wardDeep;
    g.globalAlpha *= 0.25;
    g.fill();
    g.restore();

    if (ink > 0) {
      g.strokeStyle = c.ink;
      g.lineWidth = (2.1 + ink * 0.7) * widthMul;
      g.stroke();
    }
    g.strokeStyle = c.wardMid;
    g.lineWidth = 2.4 * widthMul;
    g.stroke();
    g.strokeStyle = c.wardBright;
    g.lineWidth = 1.3 * widthMul;
    g.stroke();
    g.strokeStyle = c.wardCore;
    g.lineWidth = 0.65 * widthMul;
    g.stroke();

    g.beginPath();
    g.ellipse(0, 0, rx * 0.72, ry * 0.74, 0, 0, Math.PI * 2);
    g.strokeStyle = c.wardBright;
    g.lineWidth = 0.8 * widthMul;
    g.stroke();

    const ticks = 12;
    for (let i = 0; i < ticks; i++) {
      const a = (i / ticks) * Math.PI * 2 + u * 2.2;
      starFlare(g, Math.cos(a) * rx, Math.sin(a) * ry, 2.5 * widthMul, 0.65 * widthMul, 4, a, i % 2 === 0 ? c.wardCore : c.wardBright, 0.92);
    }

    for (let i = 0; i < 3; i++) {
      const a0 = Math.PI + (i - 1) * 0.55;
      const px = Math.cos(a0) * rx;
      const py = Math.sin(a0) * ry;
      const ex = px - (6 + 7 * rnd(i, tick + seed)) * widthMul;
      const ey = py + (i - 1) * 7 * widthMul;
      drawSheathedBolt(g, buildBoltPts(px, py, ex, ey, 3, 2.2, tick + i * 11 + seed), c, 0.52 * widthMul, ink * 0.5, 0.88, 1.0);
    }

    g.restore();
  }

  // Reference frames 1-3: crackling golden-white spiral plasma vortex near start (x=76, y=134..146)
  function casting(g, { x, y, u, scale, settings, geometry: shape, material: c, start }) {
    if (u <= 0) return;
    const s = settings ?? {};
    const effScale = Math.min(scale ?? 1, 2.35);
    if (effScale <= 0.01) return;

    const widthMul = s.width ?? 1;
    const ink = s.ink ?? 1;
    const trailMul = s.trail ?? 1;
    const particles = Math.round(s.particles ?? 18);
    const seed = s.seed ?? 42;

    const sx = start?.x ?? x ?? 76;
    const grow = ease(u / 0.85);
    const fade = ease(u * 5.5);
    const pulse = 1 + 0.1 * Math.sin(u * Math.PI * 10);
    const radius = (7 + 12.5 * grow) * effScale * (0.8 + 0.2 * widthMul) * pulse;
    const cy = Math.min(GROUND_Y - radius * 0.62, lerp(134, 137, grow));
    const tick = Math.floor(u * 24);
    const rot = u * 7.8;

    g.save();
    g.globalAlpha *= (s.alpha ?? 1) * fade;
    g.translate(sx, cy);

    glowHalo(g, 0, 0, radius * 1.45, radius * 1.4, c.gold, c.corona, c.coronaDeep, 0.45);

    // Jagged outer violet-indigo electric corona silhouette
    const rimVerts = 22;
    const outerPoly = [];
    const midPoly = [];
    for (let i = 0; i < rimVerts; i++) {
      const a = (i / rimVerts) * Math.PI * 2 + rot * 0.35;
      const spike = i % 2 === 0 ? 1.18 + 0.18 * rnd(i, tick + seed) : 0.86 + 0.1 * rnd(i + 9, tick + seed);
      const rOut = radius * spike;
      const rMid = radius * (spike * 0.82 + 0.04);
      outerPoly.push([Math.cos(a) * rOut, Math.sin(a) * rOut]);
      midPoly.push([Math.cos(a) * rMid, Math.sin(a) * rMid]);
    }
    if (ink > 0) strokePts(g, outerPoly, c.ink, 1.4 * widthMul + ink * 0.8, 0.65, true);
    poly(g, outerPoly, c.coronaDeep, 0.82);
    poly(g, midPoly, c.corona, 0.92);
    strokePts(g, midPoly, c.coronaBright, 0.8 * widthMul, 0.8, true);

    // Frame 3 prominent upper-left electric horn whip
    if (u > 0.38) {
      const hornMix = ease((u - 0.38) / 0.62);
      const hx0 = Math.cos(-2.35) * radius * 0.65;
      const hy0 = Math.sin(-2.35) * radius * 0.65;
      const hx1 = Math.cos(-2.42) * radius * (1.28 + 0.35 * hornMix);
      const hy1 = Math.sin(-2.42) * radius * (1.28 + 0.35 * hornMix);
      drawForkedBolt(g, hx0, hy0, hx1, hy1, c, {
        segments: 5,
        jitter: 2.8 * effScale,
        seed: tick + seed + 19,
        width: 0.78 * widthMul * hornMix,
        ink: ink * 0.7,
        alpha: 0.95 * hornMix,
        bend: -2.2 * effScale,
        branches: 1,
        sheathBoost: 1.0,
      });
    }

    // 4 swirling golden-white spiral plasma arms curling into the core
    const armCount = shape.spiralArms.length;
    for (let k = 0; k < armCount; k++) {
      const [baseA, sweep, wRatio, rRatio] = shape.spiralArms[k];
      const segs = 11;
      const leftPts = [];
      const rightPts = [];
      const spinePts = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const r = lerp(radius * rRatio, 1.5 * effScale, f);
        const ang = baseA + rot + f * sweep;
        const jit = (rnd(i + k * 13, tick + seed) - 0.5) * radius * 0.08 * (1 - f * 0.6);
        const cx = Math.cos(ang) * (r + jit);
        const cyLocal = Math.sin(ang) * (r + jit);
        spinePts.push([cx, cyLocal]);
        const nx = -Math.sin(ang);
        const ny = Math.cos(ang);
        const halfW = (0.7 + 2.8 * Math.sin(Math.PI * Math.pow(f, 0.75))) * effScale * widthMul * wRatio;
        leftPts.push([cx + nx * halfW, cyLocal + ny * halfW]);
        rightPts.push([cx - nx * halfW, cyLocal - ny * halfW]);
      }
      poly(g, leftPts.concat(rightPts.reverse()), c.goldDeep, 0.92);
      strokePts(g, spinePts, c.gold, 2.0 * effScale * widthMul * wRatio, 0.96);
      strokePts(g, spinePts, c.pale, 1.15 * effScale * widthMul * wRatio, 0.98);
      strokePts(g, spinePts, c.white, Math.max(0.55, 0.55 * effScale * widthMul), 1.0);
    }

    // Outer crackling electric corona wisps snapping around perimeter
    const wispCount = Math.max(2, Math.round(4 * trailMul));
    for (let i = 0; i < wispCount; i++) {
      const a0 = i * ((Math.PI * 2) / wispCount) + rot * 0.7 + rnd(i, seed) * 0.9;
      const a1 = a0 + 0.95;
      const r0 = radius * (0.85 + 0.2 * rnd(i, tick));
      const r1 = radius * (1.08 + 0.24 * rnd(i + 3, tick));
      drawSheathedBolt(
        g,
        buildBoltPts(Math.cos(a0) * r0, Math.sin(a0) * r0, Math.cos(a1) * r1, Math.sin(a1) * r1, 4, 2.4 * effScale, tick + i * 17 + seed),
        c,
        0.55 * widthMul,
        ink * 0.6,
        0.92,
        1.0
      );
    }

    // Blinding spiral hub core
    const hubR = (3.4 + 3.2 * grow) * effScale;
    glowHalo(g, 0, 0, hubR * 1.85, hubR * 1.85, c.white, c.cream, c.gold, 0.96);
    starFlare(g, 0, 0, hubR * 1.45, hubR * 0.28, 4, rot * 0.8, c.pale, 0.95);
    starFlare(g, 0, 0, hubR * 0.95, hubR * 0.22, 4, rot * 0.8 + Math.PI / 4, c.white, 1.0);

    // Spiraling electric spark motes
    const sparkCount = Math.min(24, Math.round(particles * 0.75));
    for (let i = 0; i < sparkCount; i++) {
      const phase = (rnd(i, seed + 17) + u * 1.55) % 1;
      const pull = 1 - ease(phase);
      const ang = rnd(i + 5, seed) * Math.PI * 2 + u * (5 + rnd(i, 3) * 3);
      const dist = radius * (0.4 + 1.05 * pull);
      const px = Math.round(Math.cos(ang) * dist);
      const py = Math.round(Math.sin(ang) * dist);
      g.save();
      g.globalAlpha *= 0.45 + 0.55 * Math.sin(phase * Math.PI);
      g.fillStyle = i % 3 === 0 ? c.lavender : i % 2 === 0 ? c.gold : c.white;
      g.fillRect(px, py, i % 4 === 0 ? 2 : 1, 1);
      g.restore();
    }

    g.restore();
  }

  // Sweeping concave S-curve crest spline matching frames 4-8 in sheet.png
  function evalWaveSpine(t, L, H) {
    if (t < 0.70) {
      const f = t / 0.70;
      // Smooth concave tsunami curve: stays low along rear ground then rises steeply to crest
      const x = lerp(-L, -L * 0.08, Math.pow(f, 0.82));
      const y = -H * Math.pow(f, 1.85) * 0.95;
      return [x, y];
    }
    const f = (t - 0.70) / 0.30;
    // Arching crest shoulder curling downward into hooked beak
    const ang = lerp(-Math.PI * 0.52, 0.44, f);
    const rx = L * 0.22;
    const ry = H * 0.52;
    const x = -L * 0.08 + Math.cos(ang) * rx;
    const y = -H * 0.44 + Math.sin(ang) * ry;
    return [x, y];
  }

  function drawCrestWave(g, wx, groundY, L, H, u, widthMul, ink, trailMul, particles, tick, seed, c, shape) {
    g.save();
    g.translate(wx, groundY);

    // 1. Backward-swept jagged violet-bordered lightning crest fins behind main wave body
    const spikeCount = Math.max(3, Math.round(shape.crestSpikes.length * clamp(trailMul, 0.45, 1.5)));
    for (let i = 0; i < spikeCount; i++) {
      const [tPos, lenRatio, angOff, finWRatio] = shape.crestSpikes[i % shape.crestSpikes.length];
      const [bx, by] = evalWaveSpine(tPos, L, H);
      const len = H * lenRatio * (0.45 + 0.55 * u) * (0.85 + 0.28 * rnd(i, tick + seed));
      const ang = angOff + (rnd(i + 5, tick + seed) - 0.5) * 0.16;
      const ex = bx + Math.cos(ang) * len;
      const ey = Math.min(-2, by + Math.sin(ang) * len);
      drawLightningCrestFin(g, bx, Math.min(-1, by - 1), ex, ey, (2.6 + 1.6 * u) * widthMul * finWRatio, c, ink, tick * 7 + i * 19 + seed);
    }

    // 2. Build full concave cresting wave polygon with open C-curve undercut pocket
    const outerTop = [];
    const segs = 22;
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const [sx, sy] = evalWaveSpine(f, L, H);
      const crestEnv = f > 0.08 && f < 0.88 ? Math.sin(Math.PI * ((f - 0.08) / 0.80)) : 0;
      const tooth = (i % 2 === 1 ? 1.0 : 0.35) * crestEnv * (3.2 + 3.4 * rnd(i, tick + seed)) * widthMul;
      const pad = (2.2 + 4.4 * Math.sin(Math.PI * f)) * widthMul + tooth;
      outerTop.push([sx - crestEnv * 2.5 * widthMul, Math.min(-1, sy - pad * 0.65)]);
    }

    const [tipX, tipY] = evalWaveSpine(1, L, H);
    outerTop.push([tipX + 3.2 * widthMul, tipY + 1.6 * widthMul]);

    // Deep smooth concave C-curve pocket beneath the curling beak
    const pocketPts = [
      [tipX - 1.2 * widthMul, tipY + 0.4 * widthMul],
      [tipX - L * 0.04, -H * 0.60],
      [-L * 0.10, -H * 0.62],
      [-L * 0.21, -H * 0.42],
      [-L * 0.24, -H * 0.18],
      [-L * 0.19, -2.0],
      [-L * 0.32, 0],
      [-L, 0],
    ];
    const outerWavePoly = outerTop.concat(pocketPts);

    // Outer dark ink rim + deep purple base silhouette
    if (ink > 0) {
      strokePts(g, outerWavePoly, c.ink, 1.5 * widthMul + ink * 0.9, 0.72, true);
    }
    poly(g, outerWavePoly, c.coronaDeep, 0.96);

    // Secondary trailing plasma swell on rear tail in larger wave frames (frames 7-8)
    if (u > 0.42) {
      const swellMix = ease((u - 0.42) / 0.58);
      const sH = H * 0.38 * swellMix;
      const sL = L * 0.36;
      const sx0 = -L * 0.96;
      const swellPts = [
        [sx0, 0],
        [sx0 + sL * 0.22, -sH * 0.42],
        [sx0 + sL * 0.48, -sH],
        [sx0 + sL * 0.78, -sH * 0.80],
        [sx0 + sL * 0.92, -sH * 0.36],
        [sx0 + sL * 0.68, -sH * 0.40],
        [sx0 + sL * 0.52, 0],
      ];
      if (ink > 0) strokePts(g, swellPts, c.ink, 1.0 + ink * 0.6, 0.6 * swellMix, true);
      poly(g, swellPts, c.corona, 0.92 * swellMix);
      drawInnerElectricArc(
        g,
        buildBoltPts(sx0 + 3, -1.5, sx0 + sL * 0.74, -sH * 0.76, 4, 1.8 * widthMul, tick + seed + 33),
        c,
        0.72 * widthMul,
        0.95 * swellMix
      );
    }

    // 3. Clipped internal glowing violet -> electric gold plasma gradient & branching lightning veins
    g.save();
    tracePoly(g, outerWavePoly);
    g.clip();

    // Vivid electric purple interior fill
    poly(g, outerWavePoly, c.corona, 0.92);

    // Glowing gold-yellow plasma core wash radiating from ground foot and crest spine
    const bodyGrad = g.createRadialGradient(-L * 0.28, -H * 0.22, H * 0.08, -L * 0.26, -H * 0.34, Math.max(L * 0.68, H * 0.92));
    bodyGrad.addColorStop(0, c.pale);
    bodyGrad.addColorStop(0.28, c.gold);
    bodyGrad.addColorStop(0.58, 'rgba(142, 88, 247, 0.75)');
    bodyGrad.addColorStop(1, 'rgba(102, 51, 212, 0)');
    g.fillStyle = bodyGrad;
    g.fillRect(-L - 6, -H - 12, L * 1.4, H + 16);

    // Bright electric lavender rim glow along the upper outer contour
    strokePts(g, outerTop, c.coronaBright, 2.2 * widthMul, 0.88);
    strokePts(g, outerTop, c.lavender, 0.9 * widthMul, 0.72);

    // Branching golden-yellow internal lightning veins weaving through the purple wave body
    for (let i = 0; i < shape.innerArcs.length; i++) {
      const [t0, t1, bulgeR, wRatio] = shape.innerArcs[i];
      const [p0x, p0y] = evalWaveSpine(t0, L, H);
      const [p1x, p1y] = evalWaveSpine(t1, L, H);
      const midX = (p0x + p1x) * 0.5 - L * bulgeR * 0.22;
      const midY = (p0y + p1y) * 0.5 - H * bulgeR * 0.18;
      const segA = buildBoltPts(p0x, p0y, midX, midY, 4, 2.5 * widthMul, tick + i * 13 + seed);
      const segB = buildBoltPts(midX, midY, p1x, p1y, 4, 2.5 * widthMul, tick + i * 17 + seed + 5);
      drawInnerElectricArc(g, segA.concat(segB.slice(1)), c, 0.92 * widthMul * wRatio, 0.98);

      // Additional forked sub-vein shooting up toward the back crest
      const fx = midX - L * 0.08;
      const fy = midY - H * 0.14;
      drawInnerElectricArc(g, buildBoltPts(midX, midY, fx, fy, 3, 1.8 * widthMul, tick + i * 23 + seed), c, 0.65 * widthMul, 0.92);
    }

    // Thick glowing basal golden plasma sheet along ground floor inside body
    const basePts = [
      [-L * 0.96, 0],
      [-L * 0.78, -H * 0.14],
      [-L * 0.42, -H * 0.28],
      [-L * 0.24, -H * 0.15],
      [-L * 0.28, 0],
    ];
    poly(g, basePts, c.gold, 0.72);

    g.restore();

    // 4. Blazing white-gold leading curl crescent & main wave spine (tapered thick blade)
    const spineSegs = 18;
    const spineLeft = [];
    const spineRight = [];
    const spineCenter = [];
    for (let i = 0; i <= spineSegs; i++) {
      const f = i / spineSegs;
      const [sx, sy] = evalWaveSpine(f, L, H);
      const j = (rnd(i * 3, tick + seed + 11) - 0.5) * 1.6 * widthMul * Math.sin(Math.PI * f);
      const cx = sx + j * 0.5;
      const cy = sy + j * 0.35;
      spineCenter.push([cx, cy]);

      const [nxPtX, nxPtY] = evalWaveSpine(Math.min(1, f + 0.02), L, H);
      const dx = nxPtX - sx;
      const dy = nxPtY - sy;
      const d = Math.hypot(dx, dy) || 1;
      const nx = -dy / d;
      const ny = dx / d;
      // Swells thickest in the crest arch & leading hook shoulder (f = 0.55..0.88), tapers at tail and tip
      const thickness = (1.1 + 3.1 * Math.sin(Math.PI * Math.pow(f, 1.1))) * widthMul * (f > 0.68 ? 1.15 - (f - 0.68) * 1.8 : 1);
      const hw = Math.max(0.45, thickness);
      spineLeft.push([cx + nx * hw, cy + ny * hw]);
      spineRight.push([cx - nx * hw * 0.85, cy - ny * hw * 0.85]);
    }
    const coreBlade = spineLeft.concat(spineRight.reverse());
    poly(g, coreBlade, c.goldDeep, 0.92);
    poly(g, spineLeft.map((p, i) => [lerp(spineCenter[i][0], p[0], 0.68), lerp(spineCenter[i][1], p[1], 0.68)])
      .concat(spineRight.map((p, i) => [lerp(spineCenter[spineCenter.length - 1 - i][0], p[0], 0.68), lerp(spineCenter[spineCenter.length - 1 - i][1], p[1], 0.68)])), c.gold, 0.98);
    strokePts(g, spineCenter, c.pale, Math.max(1.3, 2.0 * widthMul), 1.0);
    strokePts(g, spineCenter, c.white, Math.max(0.8, 1.1 * widthMul), 1.0);

    // Extra hot white-gold leading curl hook edge & tip star
    const curlPts = [];
    for (let i = 0; i <= 8; i++) {
      curlPts.push(evalWaveSpine(lerp(0.60, 1.0, i / 8), L, H));
    }
    strokePts(g, curlPts, c.white, Math.max(1.1, 1.55 * widthMul), 1.0);
    starFlare(g, tipX, tipY, 5.2 * widthMul, 1.3 * widthMul, 4, u * 4, c.white, 0.96);

    // 5. Crisp ground runner core along y=146 (continuous blazing base from rear tail under curl pocket)
    const runnerLeft = -L * 1.04;
    const runnerRight = tipX + 3 * widthMul;
    const groundPts = buildBoltPts(runnerLeft, -0.5, runnerRight, -0.5, 10, 1.1 * widthMul, tick + seed + 7);
    drawSheathedBolt(g, groundPts, c, 0.95 * widthMul, ink * 0.55, 0.98, 0.85);
    strokePts(g, [[runnerLeft + L * 0.08, -0.5], [runnerRight - 1, -0.5]], c.white, 1.2 * widthMul, 0.96);

    // 6. Crackling pixel sparks flying off crest & wake
    const sparkCount = Math.min(24, Math.round(particles * 0.75 * clamp(trailMul, 0.4, 1.5)));
    for (let i = 0; i < sparkCount; i++) {
      const f = rnd(i, seed + 51);
      const [sx, sy] = evalWaveSpine(f, L, H);
      const drift = ((u * 2.2 + rnd(i + 3, seed)) % 1);
      const px = Math.round(sx - drift * (10 + 18 * rnd(i, 9)) * widthMul);
      const py = Math.round(Math.min(-1, sy - drift * (4 + 10 * rnd(i, 13)) * widthMul));
      g.save();
      g.globalAlpha *= 1 - drift * 0.82;
      g.fillStyle = i % 3 === 0 ? c.lavender : i % 2 === 0 ? c.gold : c.white;
      g.fillRect(px, py, i % 4 === 0 ? 2 : 1, 1);
      g.restore();
    }

    g.restore();
  }

  // Reference frames 4-8: sweeping cresting Lightning Wave across ground y=146
  function projectile(g, { x, y, u, scale, settings, geometry: shape, material: c, scene, start, targets }) {
    const s = settings ?? {};
    const effScale = Math.min(scale ?? 1, 2.45);
    if (effScale <= 0.01) return;

    const widthMul = Math.min(2.4, effScale * (s.width ?? 1));
    const ink = s.ink ?? 1;
    const trailMul = s.trail ?? 1;
    const particles = Math.round(s.particles ?? 18);
    const seed = s.seed ?? 42;
    const impactMul = s.impact ?? 1;

    const sx = start?.x ?? 76;
    const targetList = targets && targets.length ? targets : [{ slot: 2, x: x ?? 210, y: y ?? 120, ward: false, width: 26 }];
    const far = Math.max(...targetList.map(a => a.x)) + 14;
    const travelU = clamp(u);
    const wx = lerp(sx + 6 * effScale, far, travelU);
    const tick = Math.floor(u * 28);

    // Wave grows smoothly from Frame 4 (low surging crest) to Frame 8 (towering tsunami crest)
    const swell = ease(travelU * 0.92 + 0.08);
    const waveL = lerp(38, 72, swell) * effScale * (0.78 + 0.22 * (s.tail ?? 1));
    const waveH = lerp(22, 48, swell) * effScale * (0.7 + 0.3 * (s.width ?? 1));

    g.save();
    g.globalAlpha *= s.alpha ?? 1;

    // Ground static wake trail behind wave
    const wakeStart = Math.max(sx, wx - waveL * 1.45);
    const wakeEnd = wx - waveL * 0.85;
    if (wakeEnd > wakeStart + 4) {
      const wakeFade = 0.65 * (1 - travelU * 0.3);
      const wakePts = buildBoltPts(wakeStart, GROUND_Y - 1, wakeEnd, GROUND_Y - 1, 6, 1.4 * effScale, tick + seed + 77);
      drawSheathedBolt(g, wakePts, c, 0.55 * widthMul, ink * 0.45, wakeFade, 0.9);
    }

    // Main sweeping cresting wave
    drawCrestWave(g, wx, GROUND_Y, waveL, waveH, travelU, widthMul, ink, trailMul, particles, tick, seed, c, shape);

    // Per-target electric arc hit (or purple ward ring if target.ward) as the wave sweeps past each target
    for (let i = 0; i < targetList.length; i++) {
      const a = targetList[i];
      const hitU = clamp((a.x - sx) / Math.max(1, far - sx));
      if (travelU < hitU - 0.04) continue;
      const localU = clamp((travelU - (hitU - 0.04)) / 0.34);
      const hitFade = Math.sin(Math.PI * Math.pow(localU, 0.65));
      if (hitFade <= 0.02) continue;

      if (a.ward) {
        const contactX = scene?.contact ? scene.contact(a) : a.x - (a.width ?? 26) * 0.4;
        drawWardRing(g, contactX, a.y, a.width ?? 26, localU, widthMul * 0.72, ink, seed + i * 29, c, hitFade);
      } else {
        const burstScale = Math.min(effScale, 1.8) * impactMul * hitFade;
        drawForkedBolt(g, a.x, GROUND_Y, a.x + (rnd(i, tick) - 0.5) * 6, a.y - 14 * effScale, c, {
          segments: 5,
          jitter: 4.5 * burstScale,
          seed: tick * 11 + i * 23 + seed,
          width: 0.78 * widthMul,
          ink: ink * 0.7,
          alpha: hitFade * 0.96,
          branches: 2,
          branchScale: 0.45,
          sheathBoost: 1.15,
        });
        starFlare(g, a.x, a.y, 12 * burstScale, 2.6 * burstScale, 6, u * 6 + i, c.coronaBright, 0.85 * hitFade);
        starFlare(g, a.x, a.y, 9.5 * burstScale, 2.0 * burstScale, 6, u * 6 + i, c.gold, 0.94 * hitFade);
        starFlare(g, a.x, a.y, 5.5 * burstScale, 1.3 * burstScale, 4, -u * 8, c.white, 1.0 * hitFade);
      }
    }

    g.restore();
  }

  // Ground-anchored electric impact burst on y=146 (matching reference frames 9-12)
  function drawGroundBurst(g, tx, groundY, iu, burstScale, widthMul, ink, trailMul, particles, tick, seed, c, shape) {
    g.save();
    g.translate(tx, groundY);

    const erupt = ease(iu / 0.22);
    const fanFade = 1 - ease((iu - 0.38) / 0.34);
    const tallFade = Math.sin(Math.PI * clamp((iu - 0.32) / 0.48));
    const diss = clamp((iu - 0.58) / 0.42);
    const dissAlpha = diss > 0 ? Math.sin(Math.PI * Math.pow(diss, 0.6)) * (1 - diss * 0.2) : 0;

    // Crisp ground electric shockwave ellipse (no blurry fog)
    if (iu < 0.60) {
      const ringT = easeOut(iu / 0.60);
      const ringAlpha = 1 - ease(iu / 0.60);
      const rx = (11 + 32 * ringT) * burstScale;
      const ry = (3.2 + 7.5 * ringT) * burstScale;
      g.save();
      g.globalAlpha *= ringAlpha * 0.9;
      g.beginPath();
      g.ellipse(0, -1, rx, ry, 0, 0, Math.PI * 2);
      g.strokeStyle = c.corona;
      g.lineWidth = Math.max(0.4, (2.8 - 1.8 * iu) * widthMul);
      g.stroke();
      g.strokeStyle = c.gold;
      g.lineWidth = Math.max(0.3, (1.4 - 0.8 * iu) * widthMul);
      g.stroke();
      g.strokeStyle = c.white;
      g.lineWidth = 0.65 * widthMul;
      g.stroke();
      g.restore();
    }

    // Frames 9-10: Violet-sheathed radiating forked golden-white tendrils & tight white-gold starburst
    if (fanFade > 0.01) {
      g.save();
      g.globalAlpha *= fanFade;

      const coreR = (14 + 18 * erupt) * burstScale;
      const rayReach = (24 + 31 * erupt) * burstScale;
      const lean = lerp(0.30, 0, ease(iu / 0.28));

      // Back jagged violet-purple plasma web connecting the base of the rays (matches frame 9-10 silhouette)
      const webPts = [[-coreR * 1.15, 0]];
      for (let i = 0; i <= 14; i++) {
        const frac = i / 14;
        const a = lerp(-Math.PI + 0.08, -0.08, frac);
        const r = i % 2 === 0 ? coreR * (1.25 + 0.42 * rnd(i, tick + seed)) : coreR * 0.62;
        webPts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      webPts.push([coreR * 1.15, 0]);
      if (ink > 0) strokePts(g, webPts, c.ink, 1.2 + ink * 0.7, 0.65, true);
      poly(g, webPts, c.coronaDeep, 0.88);

      // 11 radiating crooked forked tendrils wrapped in thick vivid purple plasma sheath
      for (let i = 0; i < shape.impactRays.length; i++) {
        const [baseAng, lenMul, bDir, wMul] = shape.impactRays[i];
        const a = clamp(baseAng + lean + Math.sin(i * 1.7 + iu * 6) * 0.07, -Math.PI + 0.06, -0.06);
        const r = rayReach * lenMul;
        drawForkedBolt(
          g,
          Math.cos(a) * 2 * burstScale,
          Math.sin(a) * 2 * burstScale,
          Math.cos(a) * r,
          Math.sin(a) * r,
          c,
          {
            segments: 6,
            jitter: 4.8 * burstScale,
            seed: tick * 5 + i * 23 + seed,
            width: 0.94 * wMul * widthMul * (0.55 + 0.45 * fanFade),
            ink: ink * 0.8,
            alpha: 0.98,
            bend: bDir * 3.4 * burstScale,
            branches: iu < 0.45 ? 2 : 1,
            branchScale: 0.44,
            sheathBoost: 1.32,
          }
        );
      }

      // Tight crisp ground starburst anchored right on y=146 (purple rim -> yellow -> pale -> white)
      const crownPts = (rOut, rIn, spikes, phase) => {
        const pts = [];
        for (let i = 0; i <= spikes * 2; i++) {
          const frac = i / (spikes * 2);
          const a = lerp(-Math.PI, 0, frac);
          const r = i % 2 === 0 ? rOut * (0.82 + 0.34 * rnd(i, phase)) : rIn;
          pts.push([Math.cos(a) * r, Math.sin(a) * r]);
        }
        pts.push([rOut * 0.9, 1], [-rOut * 0.9, 1]);
        return pts;
      };
      poly(g, crownPts(coreR * 1.12, coreR * 0.34, 9, tick + seed), c.corona, 0.92);
      poly(g, crownPts(coreR * 0.92, coreR * 0.28, 9, tick + seed + 3), c.gold, 0.98);
      poly(g, crownPts(coreR * 0.68, coreR * 0.22, 7, tick + seed + 7), c.pale, 1.0);
      poly(g, crownPts(coreR * 0.44, coreR * 0.16, 5, tick + seed + 11), c.white, 1.0);

      // Tight white-yellow core flash (small & crisp, no muddy halo)
      glowHalo(g, 0, -2 * burstScale, 9 * burstScale, 5.5 * burstScale, c.white, c.cream, c.gold, 0.92);
      g.restore();
    }

    // Frame 11: Tall Y-forked central lightning bolts + crisp glowing ground strip
    if (tallFade > 0.01) {
      g.save();
      g.globalAlpha *= tallFade;

      const stripW = 26 * burstScale * (1 - clamp((iu - 0.35) / 0.5) * 0.45);
      drawSheathedBolt(g, buildBoltPts(-stripW, -1, stripW, -1, 7, 1.7 * burstScale, tick + seed + 41), c, 0.9 * widthMul, ink * 0.6, 0.98, 1.15);

      const tallCount = Math.max(2, Math.round(3 * clamp(trailMul, 0.5, 1.4)));
      for (let i = 0; i < tallCount; i++) {
        const ang = -Math.PI / 2 + (i - (tallCount - 1) / 2) * 0.36;
        const len = (36 + 16 * rnd(i, seed + 17)) * burstScale;
        drawForkedBolt(g, (i - 1) * 3 * burstScale, -2, Math.cos(ang) * len, Math.sin(ang) * len, c, {
          segments: 6,
          jitter: 5.2 * burstScale,
          seed: tick * 9 + i * 31 + seed,
          width: 0.88 * widthMul,
          ink: ink * 0.75,
          alpha: 0.98,
          branches: 2,
          branchScale: 0.46,
          sheathBoost: 1.28,
        });
      }
      g.restore();
    }

    // Frame 12: Crackling dissipating zigzag arcs & tight ground ember flash
    if (dissAlpha > 0.01) {
      g.save();
      g.globalAlpha *= dissAlpha;

      const emberW = (17 - 8 * diss) * burstScale;
      drawSheathedBolt(g, buildBoltPts(-emberW, -1, emberW, -1, 6, 1.6 * burstScale, tick + seed + 83), c, 0.72 * widthMul, ink * 0.5, 0.95, 1.1);
      glowHalo(g, 0, -1, 7 * burstScale * (1 - diss * 0.45), 3.8 * burstScale, c.white, c.cream, c.gold, 0.85);

      for (let i = 0; i < shape.dissipateArcs.length; i++) {
        const [cxR, cyR, rR, a0, a1] = shape.dissipateArcs[i];
        if (rnd(i + tick * 2, seed + 91) < diss * 0.45) continue;
        const span = 44 * burstScale;
        const arcCx = cxR * span;
        const arcCy = cyR * span - diss * 6 * burstScale;
        const arcR = rR * span * (1 - diss * 0.28);
        const arcSegs = 6;
        const pts = [];
        for (let j = 0; j <= arcSegs; j++) {
          const f = j / arcSegs;
          const a = lerp(a0, a1, f);
          const jr = arcR + (rnd(j + i * 7, tick + seed) - 0.5) * 4.5 * burstScale;
          pts.push([arcCx + Math.cos(a) * jr, arcCy + Math.sin(a) * jr]);
        }
        drawSheathedBolt(g, pts, c, 0.66 * widthMul * (1 - diss * 0.35), ink * 0.5, 0.94, 1.15);
      }
      g.restore();
    }

    // Flying electric spark motes across full impact duration
    const sparkCount = Math.min(26, particles);
    for (let i = 0; i < sparkCount; i++) {
      const life = 0.45 + 0.55 * rnd(i, seed + 31);
      if (iu >= life) continue;
      const pFrac = iu / life;
      const a = lerp(-Math.PI + 0.1, -0.1, rnd(i, seed + 13));
      const dist = (6 + 42 * easeOut(pFrac) * (0.45 + 0.55 * rnd(i + 7, seed))) * burstScale;
      const px = Math.round(Math.cos(a) * dist);
      const py = Math.round(Math.min(0, Math.sin(a) * dist));
      const pAlpha = ease(iu * 10) * (1 - ease(pFrac));
      g.save();
      g.globalAlpha *= pAlpha;
      g.fillStyle = i % 4 === 0 ? c.white : i % 3 === 0 ? c.lavender : i % 2 === 0 ? c.gold : c.coronaBright;
      const sz = i % 5 === 0 && pFrac < 0.5 ? 2 : 1;
      g.fillRect(px, py, sz, sz);
      g.restore();
    }

    g.restore();
  }

  // Reference frames 9-12: explosive electric arc burst across targets on ground y=146
  function impact(g, { x, y, u, scale, settings, geometry: shape, material: c, scene, targets }) {
    const s = settings ?? {};
    const dur = Math.max(0.15, s.impactDuration ?? 1);
    const iu = u / dur;
    if (iu < 0 || iu >= 1) return;

    const effScale = Math.min(scale ?? 1, 2.3);
    if (effScale <= 0.01) return;

    const widthMul = Math.min(2.3, effScale * (s.width ?? 1));
    const ink = s.ink ?? 1;
    const trailMul = s.trail ?? 1;
    const particles = Math.round(s.particles ?? 18);
    const seed = s.seed ?? 42;
    const burstScale = Math.min(effScale, 2.2) * (s.impact ?? 1);
    const tick = Math.floor(iu * 26);

    const targetList = targets && targets.length ? targets : [{ slot: 2, x: x ?? 210, y: y ?? 120, ward: false, width: 26 }];
    const far = Math.max(...targetList.map(a => a.x)) + 14;

    g.save();
    g.globalAlpha *= s.alpha ?? 1;

    // 1. Brief collapsing wave-end curl at far edge (iu = 0..0.20) for seamless handoff
    if (iu < 0.20) {
      const collapse = 1 - ease(iu / 0.20);
      g.save();
      g.globalAlpha *= collapse * 0.85;
      drawCrestWave(
        g,
        far + 10 * effScale * (1 - collapse),
        GROUND_Y,
        46 * effScale * collapse,
        36 * effScale * collapse,
        1,
        widthMul * 0.85,
        ink * 0.6,
        trailMul * 0.7,
        Math.round(particles * 0.4),
        tick,
        seed + 5,
        c,
        shape
      );
      g.restore();
    }

    // 2. Ground-hugging connecting arc bridges between adjacent enemy slots during peak impact
    if (targetList.length > 1 && iu < 0.68) {
      const bridgeAlpha = (1 - ease((iu - 0.3) / 0.38)) * 0.88;
      for (let i = 0; i < targetList.length - 1; i++) {
        const a = targetList[i];
        const b = targetList[i + 1];
        const pts = buildBoltPts(a.x, GROUND_Y - 2, b.x, GROUND_Y - 2, 5, 3.0 * burstScale, tick + i * 19 + seed);
        drawSheathedBolt(g, pts, c, 0.62 * widthMul, ink * 0.5, bridgeAlpha, 1.1);
      }
    }

    // 3. Per-target ground starburst & radiating tendrils (or purple ward ring if target.ward)
    for (let i = 0; i < targetList.length; i++) {
      const a = targetList[i];
      const stagger = targetList.length > 1 ? (i / targetList.length) * 0.08 : 0;
      const evalIu = iu < stagger ? 0.01 : clamp((iu - stagger) / (1 - stagger));

      if (a.ward) {
        const contactX = scene?.contact ? scene.contact(a) : a.x - (a.width ?? 26) * 0.4;
        const wardFade = 1 - ease((evalIu - 0.55) / 0.45);
        drawWardRing(g, contactX, a.y, a.width ?? 26, evalIu, widthMul * 0.88, ink, seed + i * 37, c, wardFade);
        if (evalIu < 0.55) {
          const gf = 1 - ease(evalIu / 0.55);
          drawSheathedBolt(
            g,
            buildBoltPts(contactX - 10 * burstScale, GROUND_Y - 1, contactX + 4 * burstScale, GROUND_Y - 1, 4, 2 * burstScale, tick + i),
            c,
            0.55 * widthMul,
            ink * 0.5,
            gf * 0.85,
            1.1
          );
        }
      } else {
        drawGroundBurst(g, a.x, GROUND_Y, evalIu, burstScale, widthMul, ink, trailMul, particles, tick + i * 3, seed + i * 29, c, shape);
      }
    }

    g.restore();
  }

  registerVfxOverride('lightning_wave', { geometry, material, casting, projectile, impact });
})();
