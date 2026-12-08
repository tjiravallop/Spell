// lightning_beam — independent authoring entry.
// Procedural Canvas 2D implementation authored from lab/references/lightning_beam/sheet.png.
(() => {
  const material = {
    ink: '#17102e',
    coronaDeep: '#34277a',
    corona: '#5a48c7',
    coronaBright: '#8577f2',
    lavender: '#cbc8ff',
    amberDeep: '#c96810',
    amber: '#f29b1d',
    gold: '#ffc93c',
    pale: '#ffeb85',
    cream: '#fff6c7',
    white: '#fffdf2',
  };

  const geometry = {
    // 11 asymmetric radial burst directions [angleRad, lengthRatio, branchDir, widthRatio]
    impactRays: [
      [-2.82, 0.96, 1, 1.05],
      [-2.24, 0.78, -1, 0.85],
      [-1.72, 1.02, 1, 1.1],
      [-1.18, 0.74, -1, 0.8],
      [-0.64, 1.05, 1, 1.12],
      [-0.14, 0.90, -1, 0.95],
      [0.36, 1.00, 1, 1.05],
      [0.88, 0.84, -1, 0.9],
      [1.46, 0.94, 1, 0.95],
      [2.05, 0.72, -1, 0.8],
      [2.62, 0.88, 1, 0.92],
    ],
    // Outer ring arc spans [startAngle, span, radiusFactor, speed]
    castArcs: [
      [0.15, 1.35, 1.0, 5.2],
      [2.10, 1.15, 1.0, 5.2],
      [4.05, 1.45, 1.0, 5.2],
      [0.75, 1.05, 0.76, -6.8],
      [2.65, 1.25, 0.76, -6.8],
      [4.65, 1.10, 0.76, -6.8],
    ],
    // Detached zigzag spark shards for dissipation phase [angle, minR, maxR, len, tilt]
    dissipateShards: [
      [-2.55, 14, 42, 14, 0.3],
      [-1.75, 18, 48, 16, -0.4],
      [-0.85, 16, 46, 15, 0.25],
      [-0.20, 14, 38, 13, -0.3],
      [0.55, 16, 44, 15, 0.45],
      [1.25, 12, 36, 12, -0.25],
      [2.15, 15, 40, 14, 0.35],
      [2.85, 13, 35, 11, -0.4],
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
    if (alpha <= 0.005 || rx <= 0.2 || ry <= 0.2) return;
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.35, mid);
    grad.addColorStop(0.75, outer);
    grad.addColorStop(1, 'rgba(52, 39, 122, 0)');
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

  function drawLayeredBolt(g, pts, c, w = 1, ink = 1, alpha = 1, violetBias = 0) {
    if (alpha <= 0.005 || pts.length < 2) return;
    if (ink > 0) {
      strokePts(g, pts, c.ink, w * 3.6 + ink * 0.9, alpha * 0.55);
    }
    strokePts(g, pts, c.coronaDeep, w * 3.1, alpha * (0.36 + violetBias * 0.2));
    strokePts(g, pts, c.corona, w * 2.2, alpha * (0.58 + violetBias * 0.25));
    strokePts(g, pts, c.amber, w * 1.45, alpha * 0.9);
    strokePts(g, pts, c.gold, w * 1.05, alpha * 0.96);
    strokePts(g, pts, c.pale, Math.max(0.7, w * 0.65), alpha);
    strokePts(g, pts, c.white, Math.max(0.45, w * 0.36), alpha);
  }

  function drawForkedBolt(g, x0, y0, x1, y1, c, {
    segments = 7,
    jitter = 6,
    seed = 1,
    width = 1,
    ink = 1,
    alpha = 1,
    bend = 0,
    branches = 2,
    branchScale = 0.42,
    violetBias = 0,
  } = {}) {
    const pts = buildBoltPts(x0, y0, x1, y1, segments, jitter, seed, bend);
    drawLayeredBolt(g, pts, c, width, ink, alpha, violetBias);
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
        const ex = bx + (dx / dist) * len * fwd + nx * side * len * 0.68;
        const ey = by + (dy / dist) * len * fwd + ny * side * len * 0.68;
        const sub = buildBoltPts(bx, by, ex, ey, Math.max(3, Math.floor(segments * 0.6)), jitter * 0.55, seed + 31 + b * 7);
        drawLayeredBolt(g, sub, c, width * 0.62, ink * 0.7, alpha * 0.88, violetBias + 0.15);
      }
    }
    return pts;
  }

  function drawCastRing(g, x, y, radius, u, widthMul, ink, trailMul, seed, c, shape) {
    if (radius <= 1) return;
    const rx = radius * 0.56;
    const ry = radius;
    const tick = Math.floor(u * 26);
    g.save();
    g.translate(x, y);
    g.rotate(-0.08);

    // Ambient violet-gold halo behind sigil
    glowHalo(g, 0, 0, rx * 1.45, ry * 1.28, c.gold, c.corona, c.coronaDeep, 0.38);

    // Outer and inner concentric broken jagged electric rings
    for (const [startA, span, rFactor, speed] of shape.castArcs) {
      const segs = 12;
      const pts = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const a = startA + u * speed + t * span;
        const n = (rnd(i + Math.round(startA * 10), tick + seed) - 0.5) * radius * 0.12;
        const crx = rx * rFactor + n * 0.6;
        const cry = ry * rFactor + n;
        pts.push([Math.cos(a) * crx, Math.sin(a) * cry]);
      }
      if (ink > 0) strokePts(g, pts, c.ink, (1.8 + ink * 0.7) * widthMul, 0.5);
      strokePts(g, pts, c.corona, 2.3 * widthMul, 0.55);
      strokePts(g, pts, c.gold, 1.35 * widthMul, 0.92);
      strokePts(g, pts, c.white, 0.6 * widthMul, 0.95);
    }

    // Crisp electric rune ticks around ring perimeter
    const ticks = 12;
    for (let i = 0; i < ticks; i++) {
      const a = (i / ticks) * Math.PI * 2 + u * 2.4;
      const r0 = 0.82;
      const r1 = i % 3 === 0 ? 1.06 : 0.94;
      const p0 = [Math.cos(a) * rx * r0, Math.sin(a) * ry * r0];
      const p1 = [Math.cos(a) * rx * r1, Math.sin(a) * ry * r1];
      strokePts(g, [p0, p1], i % 2 === 0 ? c.pale : c.coronaBright, 0.9 * widthMul, 0.85);
    }

    // Whipping plasma tendrils arcing around ring and into core
    const tendrilCount = Math.max(2, Math.round(5 * trailMul));
    for (let i = 0; i < tendrilCount; i++) {
      const a0 = i * ((Math.PI * 2) / tendrilCount) + u * 7.2 + rnd(i, seed) * 1.4;
      const a1 = a0 + 0.85 + rnd(i + 5, seed) * 0.5;
      const sx = Math.cos(a0) * rx * (0.95 + 0.25 * rnd(i + 1, tick));
      const sy = Math.sin(a0) * ry * (0.95 + 0.25 * rnd(i + 1, tick));
      const ex = Math.cos(a1) * rx * 0.22;
      const ey = Math.sin(a1) * ry * 0.22;
      drawForkedBolt(g, sx, sy, ex, ey, c, {
        segments: 5,
        jitter: radius * 0.24,
        seed: tick + i * 17 + seed,
        width: 0.72 * widthMul,
        ink: ink * 0.7,
        alpha: 0.92,
        branches: 1,
        branchScale: 0.4,
        violetBias: i % 2 === 0 ? 0.3 : 0,
      });
    }

    g.restore();
  }

  function drawTargetBurst(g, tx, ty, burstScale, u, tick, widthMul, ink, trailMul, seed, c, intensity, shape) {
    if (intensity <= 0.01) return;
    g.save();
    g.translate(tx, ty);
    g.globalAlpha *= intensity;

    // Outer violet-gold plasma bloom
    const haloR = 26 * burstScale;
    glowHalo(g, 0, 0, haloR * 1.25, haloR * 1.1, c.white, c.gold, c.corona, 0.68);

    // Jagged starburst silhouette
    const outerStar = 16 * burstScale * (0.88 + 0.22 * Math.sin(u * 42));
    starFlare(g, 0, 0, outerStar * 1.15, outerStar * 0.28, 8, u * 4.5, c.corona, 0.65);
    starFlare(g, 0, 0, outerStar, outerStar * 0.25, 8, u * 4.5 + 0.12, c.gold, 0.92);
    starFlare(g, 0, 0, outerStar * 0.68, outerStar * 0.18, 6, -u * 6, c.white, 0.98);

    // Crackling target discharge tendrils
    const boltCount = Math.max(3, Math.round(6 * trailMul));
    for (let i = 0; i < boltCount; i++) {
      const ray = shape.impactRays[(i * 2) % shape.impactRays.length];
      const ang = ray[0] + Math.sin(tick * 1.7 + i) * 0.22;
      const len = (16 + 14 * rnd(i, tick + seed)) * burstScale * ray[1];
      drawForkedBolt(g, 0, 0, Math.cos(ang) * len, Math.sin(ang) * len, c, {
        segments: 5,
        jitter: 4.5 * burstScale,
        seed: tick * 13 + i * 29 + seed,
        width: 0.75 * widthMul,
        ink: ink * 0.75,
        alpha: 0.95,
        branches: 1,
        branchScale: 0.45,
        violetBias: i % 3 === 0 ? 0.35 : 0,
      });
    }

    // Blinding center orb
    glowHalo(g, 0, 0, 9 * burstScale, 9 * burstScale, c.white, c.cream, c.pale, 0.95);
    g.restore();
  }

  function casting(g, { x, y, u, scale, settings, geometry: shape, material: c, start }) {
    if (u <= 0) return;
    const sx = start?.x ?? x;
    const sy = start?.y ?? y;
    const s = settings ?? {};
    const widthMul = s.width ?? 1;
    const ink = s.ink ?? 1;
    const trailMul = s.trail ?? 1;
    const seed = s.seed ?? 42;
    const particles = Math.round(s.particles ?? 18);
    const effScale = Math.min(scale ?? 1, 2.35);

    const fade = ease(u * 6);
    const gather = ease(u / 0.78);
    const surge = 1 + 0.15 * Math.sin(u * Math.PI * 14) * ease((u - 0.5) / 0.5);
    const ringRadius = (10 + 15 * gather) * effScale * surge;
    const tick = Math.floor(u * 24);

    g.save();
    g.globalAlpha *= (s.alpha ?? 1) * fade;

    drawCastRing(g, sx, sy, ringRadius, u, widthMul, ink, trailMul, seed, c, shape);

    // High-voltage electric arc orb at muzzle
    const orbR = (4.5 + 6.5 * gather) * effScale * surge;
    glowHalo(g, sx, sy, orbR * 2.1, orbR * 2.1, c.white, c.gold, c.corona, 0.85);
    starFlare(g, sx, sy, orbR * 1.45, orbR * 0.25, 4, u * 5.5, c.pale, 0.92);
    starFlare(g, sx, sy, orbR * 0.95, orbR * 0.2, 4, u * 5.5 + Math.PI / 4, c.white, 0.98);

    // Gathering pixel sparks spiraling into the orb
    const sparkCount = Math.min(20, Math.round(particles * 0.65));
    for (let i = 0; i < sparkCount; i++) {
      const phase = (rnd(i, seed + 17) + u * 1.45) % 1;
      const pull = 1 - ease(phase);
      const ang = rnd(i + 5, seed) * Math.PI * 2 + u * (4 + rnd(i, 3) * 3);
      const dist = (6 + 22 * pull) * effScale;
      const px = Math.round(sx + Math.cos(ang) * dist * 0.72);
      const py = Math.round(sy + Math.sin(ang) * dist);
      g.save();
      g.globalAlpha *= 0.4 + 0.6 * Math.sin(phase * Math.PI);
      g.fillStyle = i % 3 === 0 ? c.lavender : i % 2 === 0 ? c.gold : c.white;
      g.fillRect(px, py, i % 4 === 0 ? 2 : 1, 1);
      g.restore();
    }

    // Subtle pre-discharge forward arc flicker near end of casting
    if (u > 0.72) {
      const pre = ease((u - 0.72) / 0.28);
      drawForkedBolt(g, sx, sy, sx + (14 + 10 * pre) * effScale, sy + (rnd(tick, seed) - 0.5) * 10 * effScale, c, {
        segments: 4,
        jitter: 4 * effScale,
        seed: tick + seed + 91,
        width: 0.7 * widthMul,
        ink,
        alpha: pre * 0.85,
        branches: 1,
        violetBias: 0.25,
      });
    }

    g.restore();
  }

  function projectile(g, { x, y, u, scale, settings, geometry: shape, material: c, start, targets }) {
    const sx = start?.x ?? 76;
    const sy = start?.y ?? 120;
    const target = targets?.[0] ?? { x, y, width: 26 };
    const tx = target.x;
    const ty = target.y;
    const s = settings ?? {};
    const widthMul = s.width ?? 1;
    const ink = s.ink ?? 1;
    const trailMul = s.trail ?? 1;
    const seed = s.seed ?? 42;
    const effScale = Math.min(scale ?? 1, 2.5);
    const beamWidth = Math.min(scale ?? 1, 2.6) * widthMul;
    const burstScale = Math.min(scale ?? 1, 2.2) * (s.impact ?? 1);

    const dx = tx - sx;
    const dy = ty - sy;
    const totalDist = Math.hypot(dx, dy) || 1;
    const ang = Math.atan2(dy, dx);

    // Rapid beam extension across screen in early u (0..0.16), then full sustained beam
    const reach = ease(u / 0.16);
    const curDist = totalDist * reach;
    const ex = sx + (dx / totalDist) * curDist;
    const ey = sy + (dy / totalDist) * curDist;
    const tick = Math.floor(u * 28);
    const throb = 1 + 0.14 * Math.sin(u * 40) + 0.08 * Math.cos(u * 67);

    g.save();
    g.globalAlpha *= s.alpha ?? 1;

    // Expanding & shattering cast ring during initial release (u = 0..0.38)
    if (u < 0.38) {
      const releaseFade = 1 - ease(u / 0.38);
      g.save();
      g.globalAlpha *= releaseFade;
      drawCastRing(g, sx, sy, (25 + 14 * ease(u / 0.38)) * effScale, 1 + u * 1.2, widthMul, ink, trailMul, seed + 3, c, shape);
      g.restore();
    }

    // Main multi-layered beam in beam-aligned coordinates
    if (curDist > 1) {
      g.save();
      g.translate(sx, sy);
      g.rotate(ang);

      const segs = Math.max(8, Math.round(curDist / 11));
      const coreH = 2.4 * beamWidth * throb;
      const outerH = 8.2 * beamWidth * throb;

      // 1. Wide soft violet-blue outer corona envelope
      const buildEnvelope = (halfW, wobbleAmp) => {
        const top = [];
        const bot = [];
        for (let i = 0; i <= segs; i++) {
          const f = i / segs;
          const px = curDist * f;
          const taper = f < 0.08 ? 0.55 + 0.45 * (f / 0.08) : f > 0.92 ? 1.15 : 1 + 0.15 * Math.sin(f * Math.PI);
          const w = halfW * taper + (rnd(i, tick + seed) - 0.5) * wobbleAmp;
          top.push([px, -w]);
          bot.push([px, w]);
        }
        return top.concat(bot.reverse());
      };

      if (ink > 0) {
        poly(g, buildEnvelope(outerH + ink * 1.1, 1.5 * beamWidth), c.ink, 0.36);
      }
      poly(g, buildEnvelope(outerH, 2.2 * beamWidth), c.coronaDeep, 0.42);
      poly(g, buildEnvelope(outerH * 0.72, 1.8 * beamWidth), c.corona, 0.58);
      poly(g, buildEnvelope(outerH * 0.48, 1.3 * beamWidth), c.amber, 0.84);
      poly(g, buildEnvelope(coreH * 1.45, 0.8 * beamWidth), c.gold, 0.92);

      // 2. Blinding white-gold jagged core spine
      const corePts = buildBoltPts(0, 0, curDist, 0, Math.max(10, segs), 1.65 * beamWidth, tick + seed + 5);
      strokePts(g, corePts, c.pale, Math.max(1.5, coreH * 1.25), 0.96);
      strokePts(g, corePts, c.white, Math.max(0.9, coreH * 0.72), 1.0);

      // 3. Helical wrapping lightning forks weaving along and branching off the beam
      const wrapCount = Math.max(1, Math.round(2.6 * trailMul));
      for (let w = 0; w < wrapCount; w++) {
        const wrapSegs = Math.max(8, Math.round(curDist / 13));
        const pts = [];
        const phase = u * (14 + w * 4) + w * 2.15;
        const amp = (7.5 + w * 3.8) * beamWidth;
        for (let i = 0; i <= wrapSegs; i++) {
          const f = i / wrapSegs;
          const env = Math.sin(Math.PI * Math.min(1, f * 1.05));
          const px = curDist * f;
          const wave = Math.sin(f * Math.PI * (3.2 + w * 0.8) - phase) * amp * (0.25 + 0.75 * env);
          const jit = (rnd(i * 5 + w * 19, tick + seed) - 0.5) * 4.2 * beamWidth;
          pts.push([px, wave + jit]);
        }
        drawLayeredBolt(g, pts, c, 0.72 * beamWidth, ink * 0.65, 0.94, w % 2 === 1 ? 0.35 : 0);

        // Sharp branching forks shooting outward from wrapping strand crests
        const forkCount = Math.max(1, Math.round(3 * trailMul));
        for (let k = 0; k < forkCount; k++) {
          const fIdx = Math.min(pts.length - 2, Math.max(1, Math.floor(((k + 0.5) / forkCount) * (pts.length - 1))));
          const [fx, fy] = pts[fIdx];
          const sign = fy >= 0 ? 1 : -1;
          const fLen = (11 + 12 * rnd(k + w * 7, tick + seed)) * beamWidth;
          const ex = fx + fLen * (0.65 + 0.45 * rnd(k, seed + 1));
          const ey = fy + sign * fLen * (0.7 + 0.5 * rnd(k + 3, seed));
          const sub = buildBoltPts(fx, fy, ex, ey, 4, 2.8 * beamWidth, tick + seed + k * 13 + w * 5);
          drawLayeredBolt(g, sub, c, 0.52 * beamWidth, ink * 0.5, 0.85, 0.25);
        }
      }

      // 4. Tip spear-flash while beam is extending to target
      if (reach < 0.98) {
        glowHalo(g, curDist, 0, 14 * beamWidth, 9 * beamWidth, c.white, c.gold, c.corona, 0.9);
        starFlare(g, curDist, 0, 12 * beamWidth, 2.2 * beamWidth, 4, 0, c.white, 0.95);
      }

      // 5. High-speed spark motes streaking down the beam corridor
      const sparkCount = Math.max(2, Math.round(7 * trailMul));
      for (let i = 0; i < sparkCount; i++) {
        const f = (rnd(i, seed + 41) + u * 2.8) % 1;
        const sxLocal = curDist * f;
        const syLocal = (rnd(i + 9, tick + seed) - 0.5) * 20 * beamWidth;
        g.fillStyle = i % 3 === 0 ? c.lavender : i % 2 === 0 ? c.gold : c.white;
        g.fillRect(Math.round(sxLocal), Math.round(syLocal), i % 3 === 0 ? 3 : 2, 1);
      }

      g.restore();
    }

    // Muzzle discharge starburst & forward spikes at caster hand
    g.save();
    g.translate(sx, sy);
    const muzzlePulse = (1.18 - 0.25 * ease(u / 0.35)) * effScale;
    glowHalo(g, 0, 0, 17 * muzzlePulse, 17 * muzzlePulse, c.white, c.gold, c.corona, 0.88);
    starFlare(g, 0, 0, 15 * muzzlePulse, 2.4 * muzzlePulse, 6, ang + u * 3, c.gold, 0.88);
    starFlare(g, 0, 0, 10 * muzzlePulse, 1.8 * muzzlePulse, 4, ang, c.white, 0.98);
    for (let i = 0; i < 4; i++) {
      const ma = ang + (i - 1.5) * 0.45 + (rnd(i, tick) - 0.5) * 0.2;
      const mLen = (10 + 9 * rnd(i + 4, tick + seed)) * muzzlePulse;
      drawLayeredBolt(g, buildBoltPts(0, 0, Math.cos(ma) * mLen, Math.sin(ma) * mLen, 3, 2 * effScale, tick + i), c, 0.55 * widthMul, ink * 0.6, 0.9);
    }
    g.restore();

    // Continuous electric burst at targets[0] once beam arrives
    if (reach > 0.86) {
      const connect = ease((reach - 0.86) / 0.14);
      drawTargetBurst(g, tx, ty, burstScale * (0.78 + 0.28 * u), u, tick, widthMul, ink, trailMul, seed, c, connect, shape);
    }

    g.restore();
  }

  function impact(g, { x, y, u, scale, settings, geometry: shape, material: c, start, targets }) {
    if (u < 0 || u >= 1) return;
    const sx = start?.x ?? 76;
    const sy = start?.y ?? 120;
    const target = targets?.[0] ?? { x, y, width: 26 };
    const tx = target.x;
    const ty = target.y;
    const s = settings ?? {};
    const widthMul = s.width ?? 1;
    const ink = s.ink ?? 1;
    const trailMul = s.trail ?? 1;
    const seed = s.seed ?? 42;
    const particles = Math.round(s.particles ?? 18);
    const impactScale = Math.min(scale ?? 1, 2.2) * (s.impact ?? 1);
    const beamWidth = Math.min(scale ?? 1, 2.5) * widthMul;
    const tick = Math.floor(u * 26);

    g.save();
    g.globalAlpha *= s.alpha ?? 1;

    // 1. Collapsing arc trail & muzzle afterglow on early u (0..0.34)
    if (u < 0.34) {
      const collapse = 1 - ease(u / 0.34);
      const dx = tx - sx;
      const dy = ty - sy;
      const dist = Math.hypot(dx, dy) || 1;
      const trailWidth = beamWidth * collapse * 0.95;

      // Snapping central residual beam core breaking into jittering arcs
      drawForkedBolt(g, sx, sy, tx, ty, c, {
        segments: Math.max(8, Math.round(dist / 15)),
        jitter: (4 + 8 * (1 - collapse)) * beamWidth,
        seed: tick * 7 + seed + 101,
        width: Math.max(0.35, trailWidth),
        ink: ink * collapse,
        alpha: collapse * 0.92,
        branches: Math.round(2 * trailMul),
        branchScale: 0.25,
        violetBias: 0.35,
      });

      // Second fractured helical remnant fading along the beam path
      const remSegs = 8;
      for (let i = 0; i < remSegs; i++) {
        if (rnd(i, tick + seed) < 0.35 * (1 - collapse)) continue;
        const f0 = i / remSegs;
        const f1 = (i + 0.65) / remSegs;
        const nx = -dy / dist;
        const ny = dx / dist;
        const off = (i % 2 === 0 ? 1 : -1) * (6 + 5 * (1 - collapse)) * beamWidth;
        const p0x = lerp(sx, tx, f0) + nx * off;
        const p0y = lerp(sy, ty, f0) + ny * off;
        const p1x = lerp(sx, tx, f1) + nx * off * 0.5;
        const p1y = lerp(sy, ty, f1) + ny * off * 0.5;
        drawLayeredBolt(g, buildBoltPts(p0x, p0y, p1x, p1y, 3, 2.5 * beamWidth, tick + i), c, 0.5 * beamWidth, ink * 0.5, collapse * 0.72, 0.4);
      }

      // Muzzle dissipation flash at start
      if (u < 0.22) {
        const mf = 1 - ease(u / 0.22);
        glowHalo(g, sx, sy, 12 * mf * Math.min(scale ?? 1, 2), 12 * mf * Math.min(scale ?? 1, 2), c.white, c.gold, c.corona, mf * 0.7);
      }
    }

    // 2. Electric shockwave rings expanding from targets[0] (0..0.68)
    const expand = easeOut(u / 0.42);
    const burstFade = 1 - ease((u - 0.32) / 0.42);
    if (u < 0.74 && burstFade > 0.01) {
      const shockR = (10 + 38 * easeOut(u / 0.62)) * impactScale;
      const shockFade = (1 - ease(u / 0.68));
      g.save();
      g.translate(tx, ty);
      g.globalAlpha *= shockFade;
      g.beginPath();
      g.ellipse(0, 0, shockR * 0.92, shockR * 0.85, 0, 0, Math.PI * 2);
      g.strokeStyle = c.corona;
      g.lineWidth = Math.max(0.2, (3.4 - 2.2 * u) * widthMul);
      g.stroke();
      g.strokeStyle = c.gold;
      g.lineWidth = Math.max(0.2, (1.6 - 0.9 * u) * widthMul);
      g.stroke();
      g.strokeStyle = c.white;
      g.lineWidth = Math.max(0.2, 0.7 * widthMul);
      g.stroke();

      // Secondary inner ground/target compression ring
      if (u < 0.45) {
        const innerR = (6 + 22 * easeOut(u / 0.45)) * impactScale;
        g.globalAlpha *= 1 - ease(u / 0.45);
        g.beginPath();
        g.ellipse(0, 0, innerR, innerR * 0.36, 0, 0, Math.PI * 2);
        g.strokeStyle = c.pale;
        g.lineWidth = 1.4 * widthMul;
        g.stroke();
      }
      g.restore();
    }

    // 3. Full Plasma Starburst & Branching Lightning Tendrils (Impact Frame 4)
    if (burstFade > 0.01) {
      g.save();
      g.translate(tx, ty);
      g.globalAlpha *= burstFade;

      const coreR = (18 + 20 * expand) * impactScale;
      glowHalo(g, 0, 0, coreR * 1.65, coreR * 1.55, c.white, c.gold, c.corona, 0.78);

      // Multi-pointed jagged starburst
      starFlare(g, 0, 0, coreR * 1.35, coreR * 0.24, 10, u * 1.6, c.corona, 0.72);
      starFlare(g, 0, 0, coreR * 1.15, coreR * 0.22, 10, u * 1.6 + 0.14, c.amber, 0.92);
      starFlare(g, 0, 0, coreR * 0.92, coreR * 0.18, 8, -u * 2.1, c.gold, 0.96);
      starFlare(g, 0, 0, coreR * 0.56, coreR * 0.14, 6, u * 3.0, c.white, 1.0);

      // 11 radiating crooked forked lightning tendrils matching reference frame 4
      const rayReach = (26 + 34 * expand) * impactScale;
      for (let i = 0; i < shape.impactRays.length; i++) {
        const [baseAng, lenMul, bDir, wMul] = shape.impactRays[i];
        const a = baseAng + Math.sin(i * 1.9 + u * 5) * 0.08;
        const r = rayReach * lenMul;
        const innerStart = 3 * impactScale;
        drawForkedBolt(
          g,
          Math.cos(a) * innerStart,
          Math.sin(a) * innerStart,
          Math.cos(a) * r,
          Math.sin(a) * r,
          c,
          {
            segments: 6,
            jitter: 6.2 * impactScale,
            seed: tick * 5 + i * 23 + seed,
            width: 0.92 * wMul * widthMul * (0.45 + 0.55 * burstFade),
            ink: ink * 0.85,
            alpha: 0.96,
            bend: bDir * 4.5 * impactScale,
            branches: u < 0.55 ? 2 : 1,
            branchScale: 0.44,
            violetBias: i % 3 === 0 ? 0.35 : 0.1,
          }
        );
      }

      // Blinding white-gold center core flash
      glowHalo(g, 0, 0, 12 * impactScale * (1 - u * 0.5), 12 * impactScale * (1 - u * 0.5), c.white, c.cream, c.gold, 0.98);
      g.restore();
    }

    // 4. Crackling Spark Dissipation (Dissipation Frame 5, u = 0.38..1.0)
    if (u > 0.35) {
      const diss = clamp((u - 0.35) / 0.65);
      const dissAlpha = Math.sin(Math.PI * Math.pow(diss, 0.65)) * (1 - diss * 0.25);
      if (dissAlpha > 0.01) {
        g.save();
        g.translate(tx, ty);

        // Broken detached lightning fragments snapping outward and flickering out
        for (let i = 0; i < shape.dissipateShards.length; i++) {
          const [ang, minR, maxR, len, tilt] = shape.dissipateShards[i];
          const flicker = rnd(i + tick * 3, seed + 77) > (0.18 + diss * 0.55);
          if (!flicker) continue;
          const r = lerp(minR, maxR, easeOut(diss)) * impactScale;
          const cx = Math.cos(ang) * r;
          const cy = Math.sin(ang) * r;
          const segLen = len * impactScale * (1 - diss * 0.55);
          const dir = ang + tilt;
          const p0x = cx - Math.cos(dir) * segLen * 0.5;
          const p0y = cy - Math.sin(dir) * segLen * 0.5;
          const p1x = cx + Math.cos(dir) * segLen * 0.5;
          const p1y = cy + Math.sin(dir) * segLen * 0.5;
          const pts = buildBoltPts(p0x, p0y, p1x, p1y, 4, 3.2 * impactScale, tick + i * 19 + seed);
          drawLayeredBolt(g, pts, c, 0.68 * widthMul * (1 - diss * 0.45), ink * 0.6, dissAlpha * 0.92, i % 2 === 0 ? 0.35 : 0);
        }

        // Lingering center cross-arc flicker matching frame 5 center spark
        if (diss < 0.72) {
          const centerFade = 1 - ease(diss / 0.72);
          const span = (16 - 7 * diss) * impactScale;
          drawLayeredBolt(
            g,
            buildBoltPts(-span * 0.5, span * 0.75, span * 0.6, -span * 0.7, 5, 3.5 * impactScale, tick + seed + 205),
            c,
            0.7 * widthMul,
            ink * 0.5,
            centerFade * 0.85,
            0.2
          );
        }
        g.restore();
      }
    }

    // 5. Crisp flying electric spark particles across full impact duration
    const sparkCount = Math.min(28, particles);
    for (let i = 0; i < sparkCount; i++) {
      const life = Math.min(1, (0.48 + 0.52 * rnd(i, seed + 31)) * (s.lifetime ?? 1));
      if (u >= life) continue;
      const pFrac = u / life;
      const a = rnd(i, seed + 13) * Math.PI * 2;
      const dist = (8 + 44 * easeOut(pFrac) * (0.45 + 0.55 * rnd(i + 7, seed))) * impactScale;
      const px = Math.round(tx + Math.cos(a) * dist);
      const py = Math.round(ty + Math.sin(a) * dist - 4 * pFrac * impactScale);
      const pAlpha = ease(u * 10) * (1 - ease(pFrac));
      g.save();
      g.globalAlpha *= pAlpha;
      g.fillStyle = i % 4 === 0 ? c.white : i % 3 === 0 ? c.lavender : i % 2 === 0 ? c.gold : c.amber;
      const sz = i % 5 === 0 && pFrac < 0.5 ? 2 : 1;
      g.fillRect(px, py, sz, sz);
      g.restore();
    }

    g.restore();
  }

  registerVfxOverride('lightning_beam', { geometry, material, casting, projectile, impact });
})();
