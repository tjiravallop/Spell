// lightning_storm — independent authoring entry.
// Procedural Canvas 2D implementation authored from lab/references/lightning_storm/sheet.png and hero.jpg.
(() => {
  const GROUND_Y = 146;

  const material = {
    ink: '#121029',
    cloudAbyss: '#161b42',
    cloudDeep: '#222d68',
    cloudMid: '#344998',
    cloudLight: '#5473cc',
    cloudRim: '#8cb3f5',
    cloudMist: '#c2dbff',
    boltBlueDeep: '#2e5ae8',
    boltBlue: '#5c94ff',
    boltCyan: '#9cd0ff',
    boltIce: '#e0f4ff',
    coronaDeep: '#3b1c86',
    corona: '#6633d4',
    coronaBright: '#8e58f7',
    lavender: '#c9b4ff',
    goldDeep: '#ffb81c',
    gold: '#ffe238',
    pale: '#fff38a',
    white: '#fffef8',
    wardDeep: '#49306d',
    wardMid: '#8356ad',
    wardBright: '#d3bbff',
    wardCore: '#f5ebff',
  };

  const geometry = {
    // Rotating broken electric sigil arcs for casting [startAngle, span, radiusFactor, speed]
    castArcs: [
      [0.2, 1.45, 1.0, 5.4],
      [2.25, 1.2, 1.0, 5.4],
      [4.2, 1.35, 1.0, 5.4],
      [0.85, 1.1, 0.72, -7.2],
      [2.85, 1.25, 0.72, -7.2],
      [4.95, 1.05, 0.72, -7.2],
    ],
    // Hooked vortex arms for the traveling thunder-orb projectile [baseAngle, sweepRad, radiusRatio, widthRatio]
    orbArms: [
      [0.0, 2.1, 1.02, 1.05],
      [2.09, 1.95, 0.96, 0.95],
      [4.18, 2.05, 1.0, 1.0],
    ],
    // Volumetric thundercloud crown lobes [cxRatio, cyRatio, rxRatio, ryRatio, shadeTier]
    cloudLobes: [
      [-0.74, 0.14, 0.34, 0.42, 0],
      [0.74, 0.14, 0.34, 0.42, 0],
      [-0.48, -0.06, 0.38, 0.48, 1],
      [0.48, -0.04, 0.38, 0.46, 1],
      [-0.2, -0.22, 0.42, 0.54, 2],
      [0.22, -0.2, 0.4, 0.5, 2],
      [0.0, -0.3, 0.44, 0.52, 3],
      [-0.56, 0.24, 0.32, 0.3, 1],
      [0.56, 0.24, 0.32, 0.3, 1],
    ],
    // Radial jagged ground burst spikes for peak discharge (frames 11-12) [angleRad, lengthRatio, widthRatio, bendDir]
    groundSpikes: [
      [-2.92, 0.76, 0.85, -1],
      [-2.62, 0.94, 0.95, 1],
      [-2.34, 0.86, 0.9, -1],
      [-2.04, 1.06, 1.08, 1],
      [-1.76, 1.18, 1.15, -1],
      [-1.52, 1.24, 1.2, 1],
      [-1.28, 1.14, 1.1, -1],
      [-0.98, 1.02, 1.02, 1],
      [-0.7, 0.92, 0.92, -1],
      [-0.42, 0.88, 0.88, 1],
      [-0.18, 0.72, 0.82, -1],
    ],
    // Detached storm wisps & spark arcs during late dissipation (frames 13-16) [cxRatio, cyRatio, radiusRatio, a0, a1]
    dissipateWisps: [
      [-0.18, -0.78, 0.38, -2.55, -0.65],
      [0.14, -0.6, 0.32, -2.2, -0.3],
      [-0.24, -0.38, 0.26, -2.8, -1.05],
      [0.26, -0.26, 0.24, -1.65, 0.15],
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
    grad.addColorStop(1, 'rgba(22, 27, 66, 0)');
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
      pts.push([x0 + dx * t + nx * (zig + bow), y0 + dy * t + ny * (zig + bow)]);
    }
    pts.push([x1, y1]);
    return pts;
  }

  // Uniform multi-layered lightning stroke supporting storm (cyan-blue), plasma (violet-gold), and hybrid modes.
  function drawLayeredBolt(g, pts, c, w = 1, ink = 1, alpha = 1, mode = 'storm', sheathBoost = 1) {
    if (alpha <= 0.005 || pts.length < 2) return;
    const sw = w * sheathBoost;
    if (ink > 0) {
      strokePts(g, pts, c.ink, sw * 4.1 + ink * 0.85, alpha * 0.5);
    }
    if (mode === 'plasma') {
      strokePts(g, pts, c.coronaDeep, sw * 3.6, alpha * 0.86);
      strokePts(g, pts, c.corona, sw * 2.7, alpha * 0.94);
      strokePts(g, pts, c.coronaBright, sw * 2.0, alpha * 0.84);
      strokePts(g, pts, c.gold, Math.max(0.9, w * 1.4), alpha);
      strokePts(g, pts, c.pale, Math.max(0.6, w * 0.85), alpha);
      strokePts(g, pts, c.white, Math.max(0.4, w * 0.44), alpha);
    } else if (mode === 'hybrid') {
      strokePts(g, pts, c.coronaDeep, sw * 3.6, alpha * 0.75);
      strokePts(g, pts, c.boltBlueDeep, sw * 2.9, alpha * 0.9);
      strokePts(g, pts, c.boltBlue, sw * 2.1, alpha * 0.96);
      strokePts(g, pts, c.pale, Math.max(0.75, w * 1.1), alpha);
      strokePts(g, pts, c.white, Math.max(0.45, w * 0.5), alpha);
    } else {
      strokePts(g, pts, c.boltBlueDeep, sw * 3.7, alpha * 0.72);
      strokePts(g, pts, c.boltBlue, sw * 2.7, alpha * 0.92);
      strokePts(g, pts, c.boltCyan, sw * 1.85, alpha * 0.98);
      strokePts(g, pts, c.boltIce, Math.max(0.7, w * 1.15), alpha);
      strokePts(g, pts, c.white, Math.max(0.45, w * 0.55), alpha);
    }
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
    mode = 'storm',
    sheathBoost = 1,
  } = {}) {
    const pts = buildBoltPts(x0, y0, x1, y1, segments, jitter, seed, bend);
    drawLayeredBolt(g, pts, c, width, ink, alpha, mode, sheathBoost);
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
        const fwd = 0.5 + 0.35 * rnd(b + 19, seed);
        const ex = bx + (dx / dist) * len * fwd + nx * side * len * 0.65;
        const ey = by + (dy / dist) * len * fwd + ny * side * len * 0.65;
        const sub = buildBoltPts(bx, by, ex, ey, Math.max(3, Math.floor(segments * 0.6)), jitter * 0.55, seed + 31 + b * 7);
        drawLayeredBolt(g, sub, c, width * 0.66, ink * 0.7, alpha * 0.92, mode, sheathBoost);
      }
    }
    return pts;
  }

  function drawSparkMotes(g, count, radiusFn, posFn, alphaFn, colorFn) {
    for (let i = 0; i < count; i++) {
      const a = alphaFn(i);
      if (a <= 0.02) continue;
      const [px, py] = posFn(i);
      const sz = radiusFn(i);
      g.save();
      g.globalAlpha *= a;
      g.fillStyle = colorFn(i);
      g.fillRect(Math.round(px), Math.round(py), sz, sz);
      g.restore();
    }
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
      drawLayeredBolt(g, buildBoltPts(px, py, ex, ey, 3, 2.2, tick + i * 11 + seed), c, 0.52 * widthMul, ink * 0.5, 0.88, 'plasma', 1.0);
    }

    g.restore();
  }

  function drawCastSigil(g, sx, sy, radius, u, widthMul, ink, trailMul, seed, c, shape) {
    if (radius <= 1) return;
    const rx = radius * 0.62;
    const ry = radius;
    const tick = Math.floor(u * 26);

    g.save();
    g.translate(sx, sy);
    g.rotate(-0.08);

    glowHalo(g, 0, 0, rx * 1.55, ry * 1.35, c.gold, c.corona, c.coronaDeep, 0.42);

    // Outer and inner broken jagged electric sigil rings
    for (const [startA, span, rFactor, speed] of shape.castArcs) {
      const segs = 11;
      const pts = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const a = startA + u * speed + f * span;
        const n = (rnd(i + Math.round(startA * 10), tick + seed) - 0.5) * radius * 0.11;
        pts.push([Math.cos(a) * (rx * rFactor + n * 0.65), Math.sin(a) * (ry * rFactor + n)]);
      }
      if (ink > 0) strokePts(g, pts, c.ink, (1.7 + ink * 0.65) * widthMul, 0.5);
      strokePts(g, pts, c.corona, 2.2 * widthMul, 0.68);
      strokePts(g, pts, c.gold, 1.25 * widthMul, 0.94);
      strokePts(g, pts, c.white, 0.55 * widthMul, 0.96);
    }

    // Electric rune ticks around sigil perimeter
    const ticks = 12;
    for (let i = 0; i < ticks; i++) {
      const a = (i / ticks) * Math.PI * 2 + u * 2.6;
      const r0 = 0.8;
      const r1 = i % 3 === 0 ? 1.08 : 0.94;
      strokePts(
        g,
        [[Math.cos(a) * rx * r0, Math.sin(a) * ry * r0], [Math.cos(a) * rx * r1, Math.sin(a) * ry * r1]],
        i % 2 === 0 ? c.pale : c.coronaBright,
        0.85 * widthMul,
        0.85
      );
    }

    // Arcing golden-white/violet tendrils snapping into core
    const tendrilCount = Math.max(2, Math.round(4 * trailMul));
    for (let i = 0; i < tendrilCount; i++) {
      const a0 = i * ((Math.PI * 2) / tendrilCount) + u * 7.6 + rnd(i, seed) * 1.4;
      const a1 = a0 + 0.9;
      const p0x = Math.cos(a0) * rx * (0.94 + 0.2 * rnd(i + 1, tick));
      const p0y = Math.sin(a0) * ry * (0.94 + 0.2 * rnd(i + 1, tick));
      const p1x = Math.cos(a1) * rx * 0.18;
      const p1y = Math.sin(a1) * ry * 0.18;
      drawForkedBolt(g, p0x, p0y, p1x, p1y, c, {
        segments: 5,
        jitter: radius * 0.22,
        seed: tick + i * 17 + seed,
        width: 0.68 * widthMul,
        ink: ink * 0.6,
        alpha: 0.94,
        branches: 1,
        mode: i % 2 === 0 ? 'plasma' : 'hybrid',
      });
    }

    g.restore();
  }

  // Casting (u=0..1): crackling electric sigil & plasma spark orb at start (x=76, y=120)
  function casting(g, { x, y, u, scale, settings, geometry: shape, material: c, start }) {
    if (u <= 0) return;
    const s = settings ?? {};
    const effScale = Math.min(scale ?? 1, 2.25);
    if (effScale <= 0.01) return;

    const sx = start?.x ?? x ?? 76;
    const sy = start?.y ?? y ?? 120;
    const widthMul = Math.min(2.3, effScale * (s.width ?? 1));
    const ink = s.ink ?? 1;
    const trailMul = s.trail ?? 1;
    const particles = Math.round(s.particles ?? 18);
    const seed = s.seed ?? 42;

    const fade = ease(u * 5.5);
    const gather = ease(u / 0.8);
    const pulse = 1 + 0.13 * Math.sin(u * Math.PI * 12);
    const sigilR = (9 + 14.5 * gather) * effScale * pulse;
    const tick = Math.floor(u * 24);

    g.save();
    g.globalAlpha *= (s.alpha ?? 1) * fade;

    drawCastSigil(g, sx, sy, sigilR, u, widthMul, ink, trailMul, seed, c, shape);

    // Swirling miniature storm-vortex ribbons feeding the plasma orb
    for (let k = 0; k < 3; k++) {
      const baseA = k * ((Math.PI * 2) / 3) + u * 8.4;
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const f = i / 8;
        const r = lerp(sigilR * 0.85, 2.0 * effScale, f);
        const a = baseA + f * 2.1;
        pts.push([sx + Math.cos(a) * r * 0.72, sy + Math.sin(a) * r]);
      }
      strokePts(g, pts, c.coronaBright, 1.3 * widthMul, 0.75);
      strokePts(g, pts, c.gold, 0.7 * widthMul, 0.9);
    }

    // Pulsing plasma spark orb at muzzle
    const orbR = (4.2 + 5.6 * gather) * effScale * pulse;
    glowHalo(g, sx, sy, orbR * 2.1, orbR * 2.1, c.white, c.gold, c.corona, 0.88);
    starFlare(g, sx, sy, orbR * 1.48, orbR * 0.25, 6, u * 5.2, c.coronaBright, 0.82);
    starFlare(g, sx, sy, orbR * 1.24, orbR * 0.22, 4, u * 5.2, c.gold, 0.96);
    starFlare(g, sx, sy, orbR * 0.82, orbR * 0.18, 4, u * 5.2 + Math.PI / 4, c.white, 1.0);

    // Pre-launch storm spark discharge near end of cast
    if (u > 0.66) {
      const pre = ease((u - 0.66) / 0.34);
      const ex = sx + (14 + 9 * pre) * effScale;
      const ey = sy + (rnd(tick, seed + 5) - 0.5) * 11 * effScale;
      drawForkedBolt(g, sx, sy, ex, ey, c, {
        segments: 4,
        jitter: 3.4 * effScale,
        seed: tick + seed + 88,
        width: 0.68 * widthMul * pre,
        ink: ink * 0.65,
        alpha: pre * 0.9,
        branches: 1,
        mode: 'hybrid',
      });
    }

    // Spiraling electric spark motes drawn into orb
    const sparkCount = Math.min(22, Math.round(particles * 0.7));
    drawSparkMotes(
      g,
      sparkCount,
      i => (i % 4 === 0 ? 2 : 1),
      i => {
        const phase = (rnd(i, seed + 17) + u * 1.5) % 1;
        const pull = 1 - ease(phase);
        const ang = rnd(i + 5, seed) * Math.PI * 2 + u * (5 + rnd(i, 3) * 3);
        const dist = (5 + 20 * pull) * effScale;
        return [sx + Math.cos(ang) * dist * 0.74, sy + Math.sin(ang) * dist];
      },
      i => {
        const phase = (rnd(i, seed + 17) + u * 1.5) % 1;
        return 0.4 + 0.6 * Math.sin(phase * Math.PI);
      },
      i => (i % 3 === 0 ? c.lavender : i % 2 === 0 ? c.gold : c.white)
    );

    g.restore();
  }

  // Traveling thunder-orb vortex sphere with forked arc trail (never spawns tornado early)
  function drawThunderOrb(g, ox, oy, radius, u, widthMul, ink, trailMul, tick, seed, c, shape) {
    g.save();
    g.translate(ox, oy);

    // Outer indigo-violet electric aura
    glowHalo(g, 0, 0, radius * 2.0, radius * 1.9, c.boltIce, c.boltBlue, c.cloudDeep, 0.72);

    // Jagged outer electric storm ring around sphere
    const rimPts = [];
    const rimSegs = 20;
    for (let i = 0; i < rimSegs; i++) {
      const a = (i / rimSegs) * Math.PI * 2 + u * 9;
      const r = radius * (i % 2 === 0 ? 1.16 + 0.16 * rnd(i, tick + seed) : 0.88 + 0.08 * rnd(i + 5, tick));
      rimPts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    if (ink > 0) strokePts(g, rimPts, c.ink, 1.3 * widthMul + ink * 0.7, 0.62, true);
    poly(g, rimPts, c.cloudDeep, 0.86);

    // 3 hooked swirling storm-cloud vortex arms rotating around a bright eye
    const rot = u * 14.5;
    for (let k = 0; k < shape.orbArms.length; k++) {
      const [baseA, sweep, rRatio, wRatio] = shape.orbArms[k];
      const segs = 10;
      const outer = [];
      const inner = [];
      const ridge = [];
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const r = lerp(radius * 0.22, radius * rRatio * 1.06, f);
        const a = baseA + rot + f * sweep;
        const nx = Math.cos(a);
        const ny = Math.sin(a);
        const halfW = (0.8 + 2.8 * Math.sin(Math.PI * Math.pow(f, 0.7))) * widthMul * wRatio;
        outer.push([nx * (r + halfW), ny * (r + halfW)]);
        inner.push([nx * Math.max(0.5, r - halfW * 0.75), ny * Math.max(0.5, r - halfW * 0.75)]);
        ridge.push([nx * r, ny * r]);
      }
      poly(g, outer.concat(inner.reverse()), c.cloudMid, 0.94);
      strokePts(g, ridge, c.cloudRim, 1.35 * widthMul * wRatio, 0.9);
      strokePts(g, ridge, c.boltCyan, 0.72 * widthMul * wRatio, 0.96);
    }

    // Surface lightning cage bolts snapping across sphere
    const cageCount = Math.max(2, Math.round(4 * clamp(trailMul, 0.5, 1.5)));
    for (let i = 0; i < cageCount; i++) {
      const a0 = i * ((Math.PI * 2) / cageCount) + rot * 0.5 + rnd(i, tick) * 0.5;
      const a1 = a0 + 1.65;
      const r0 = radius * (0.86 + 0.25 * rnd(i, tick + 3));
      const r1 = radius * (0.94 + 0.3 * rnd(i + 7, tick));
      drawLayeredBolt(
        g,
        buildBoltPts(Math.cos(a0) * r0, Math.sin(a0) * r0, Math.cos(a1) * r1, Math.sin(a1) * r1, 4, radius * 0.26, tick + i * 19 + seed),
        c,
        0.58 * widthMul,
        ink * 0.5,
        0.95,
        i % 2 === 0 ? 'storm' : 'hybrid'
      );
    }

    // Blinding pulsing core eye
    glowHalo(g, 0, 0, radius * 0.68, radius * 0.68, c.white, c.boltIce, c.boltBlue, 0.96);
    starFlare(g, 0, 0, radius * 0.78, radius * 0.16, 4, rot * 0.4, c.pale, 0.94);
    starFlare(g, 0, 0, radius * 0.56, radius * 0.13, 4, rot * 0.4 + Math.PI / 4, c.white, 1.0);

    g.restore();
  }

  // Projectile (u=0..1): REQUIRED traveling thunder-orb moving from start to scene.main
  function projectile(g, { x, y, u, scale, settings, geometry: shape, material: c, scene, start, targets }) {
    const s = settings ?? {};
    const effScale = Math.min(scale ?? 1, 2.2);
    if (effScale <= 0.01) return;

    const sx = start?.x ?? 76;
    const sy = start?.y ?? 120;
    const main = scene?.main ?? targets?.[0] ?? { x: x ?? 210, y: y ?? 120 };
    const ox = x ?? lerp(sx, main.x, clamp(u));
    const oy = y ?? lerp(sy, main.y, clamp(u));

    const widthMul = Math.min(2.2, effScale * (s.width ?? 1));
    const ink = s.ink ?? 1;
    const trailMul = s.trail ?? 1;
    const particles = Math.round(s.particles ?? 18);
    const seed = s.seed ?? 42;
    const tick = Math.floor(u * 28);

    const dx = ox - sx;
    const dy = oy - sy;
    const dist = Math.hypot(dx, dy) || 1;
    const dirX = dx / dist;
    const dirY = dy / dist;
    const nx = -dirY;
    const ny = dirX;

    g.save();
    g.globalAlpha *= s.alpha ?? 1;

    // 1. Brief fading cast-sigil burst at start (u = 0..0.28)
    if (u < 0.28) {
      const releaseFade = 1 - ease(u / 0.28);
      g.save();
      g.globalAlpha *= releaseFade;
      drawCastSigil(g, sx, sy, (23 + 12 * ease(u / 0.28)) * effScale, 1 + u * 1.4, widthMul, ink, trailMul, seed + 5, c, shape);
      g.restore();
    }

    // 2. Tapered storm-vapor wake & forked lightning trail behind the orb
    const wakeLen = Math.min(dist, (38 + 26 * clamp(trailMul, 0.35, 1.8)) * effScale);
    const orbR = (10.5 + 2.5 * Math.sin(u * Math.PI * 6)) * effScale;

    if (wakeLen > 3) {
      const tailX = ox - dirX * wakeLen;
      const tailY = oy - dirY * wakeLen;
      const wakePts = [
        [ox - dirX * orbR * 0.25 + nx * orbR * 0.68, oy - dirY * orbR * 0.25 + ny * orbR * 0.68],
        [ox - dirX * wakeLen * 0.45 + nx * orbR * 0.44, oy - dirY * wakeLen * 0.45 + ny * orbR * 0.44],
        [tailX, tailY],
        [ox - dirX * wakeLen * 0.45 - nx * orbR * 0.44, oy - dirY * wakeLen * 0.45 - ny * orbR * 0.44],
        [ox - dirX * orbR * 0.25 - nx * orbR * 0.68, oy - dirY * orbR * 0.25 - ny * orbR * 0.68],
      ];
      poly(g, wakePts, c.cloudDeep, 0.56);
      poly(g, wakePts.map(p => [lerp(ox, p[0], 0.72), lerp(oy, p[1], 0.72)]), c.cloudMid, 0.5);

      // Primary & secondary forked arc trails snapping backward
      const trailCount = Math.max(1, Math.round(2.4 * trailMul));
      for (let i = 0; i < trailCount; i++) {
        const reach = wakeLen * (0.72 + 0.38 * rnd(i, seed + 13));
        const off = (i - (trailCount - 1) / 2) * 5.2 * effScale;
        const ex = ox - dirX * reach + nx * off;
        const ey = oy - dirY * reach + ny * off;
        drawForkedBolt(g, ox - dirX * orbR * 0.3, oy - dirY * orbR * 0.3, ex, ey, c, {
          segments: 5,
          jitter: 4.5 * effScale,
          seed: tick * 7 + i * 23 + seed,
          width: (0.78 - i * 0.12) * widthMul,
          ink: ink * 0.65,
          alpha: 0.94 - i * 0.12,
          branches: i === 0 ? 2 : 1,
          branchScale: 0.4,
          mode: i === 0 ? 'storm' : 'hybrid',
        });
      }
    }

    // 3. Main crackling thunder-orb vortex sphere at (ox, oy)
    drawThunderOrb(g, ox, oy, orbR, u, widthMul, ink, trailMul, tick, seed, c, shape);

    // 4. Wake spark motes streaming behind orb
    const sparkCount = Math.min(24, Math.round(particles * 0.75 * clamp(trailMul, 0.4, 1.5)));
    drawSparkMotes(
      g,
      sparkCount,
      i => (i % 4 === 0 ? 2 : 1),
      i => {
        const f = (rnd(i, seed + 41) + u * 2.2) % 1;
        const back = f * wakeLen * 1.15;
        const spread = (rnd(i + 9, seed) - 0.5) * orbR * (1.2 + f * 1.1);
        return [ox - dirX * back + nx * spread, oy - dirY * back + ny * spread];
      },
      i => {
        const f = (rnd(i, seed + 41) + u * 2.2) % 1;
        return 0.92 * (1 - f);
      },
      i => (i % 3 === 0 ? c.boltCyan : i % 2 === 0 ? c.gold : c.white)
    );

    // 5. Subtle ground static pre-spark under main target right before impact (u > 0.82)
    if (u > 0.82) {
      const pre = ease((u - 0.82) / 0.18);
      const tx = scene?.contact ? scene.contact(main) : main.x;
      const rx = (8 + 10 * pre) * effScale;
      g.save();
      g.globalAlpha *= pre * 0.75;
      g.beginPath();
      g.ellipse(tx, GROUND_Y - 1, rx, rx * 0.24, 0, 0, Math.PI * 2);
      g.strokeStyle = c.boltCyan;
      g.lineWidth = 1.0 * widthMul;
      g.stroke();
      g.restore();
    }

    g.restore();
  }

  // Elliptical ground electric vortex ring on y=146 (sheet.png frames 1-15)
  function drawGroundRing(g, cx, groundY, rx, ry, u, widthMul, c, alpha = 1, swirlBoost = 1) {
    if (alpha <= 0.01 || rx <= 1) return;
    g.save();
    g.translate(cx, groundY - 1);
    g.globalAlpha *= alpha;

    glowHalo(g, 0, 0, rx * 1.25, ry * 1.55, c.boltIce, c.boltBlue, c.cloudDeep, 0.55);

    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = c.boltBlueDeep;
    g.save();
    g.globalAlpha *= 0.28;
    g.fill();
    g.restore();

    g.strokeStyle = c.boltBlueDeep;
    g.lineWidth = 2.8 * widthMul;
    g.stroke();
    g.strokeStyle = c.boltBlue;
    g.lineWidth = 1.8 * widthMul;
    g.stroke();
    g.strokeStyle = c.boltCyan;
    g.lineWidth = 1.05 * widthMul;
    g.stroke();

    // Inner bright ring
    g.beginPath();
    g.ellipse(0, 0, rx * 0.72, ry * 0.72, 0, 0, Math.PI * 2);
    g.strokeStyle = c.boltIce;
    g.lineWidth = 0.85 * widthMul;
    g.stroke();
    g.strokeStyle = c.white;
    g.lineWidth = 0.45 * widthMul;
    g.stroke();

    // Sweeping swirling electric blades around the ring rim
    const bladeCount = Math.max(2, Math.round(4 * swirlBoost));
    for (let i = 0; i < bladeCount; i++) {
      const a0 = i * ((Math.PI * 2) / bladeCount) + u * 16;
      const pts = [];
      for (let j = 0; j <= 6; j++) {
        const f = j / 6;
        const a = a0 + f * 1.1;
        const rMul = lerp(0.95, 1.16, f);
        pts.push([Math.cos(a) * rx * rMul, Math.sin(a) * ry * rMul - f * ry * 1.4]);
      }
      strokePts(g, pts, c.boltCyan, 1.1 * widthMul, 0.82);
      strokePts(g, pts, c.white, 0.5 * widthMul, 0.9);
    }

    g.restore();
  }

  // Wide overhanging dark indigo-blue thundercloud crown (sheet.png frames 5-11)
  function drawThunderCloudCrown(g, cx, topY, crownRx, crownRy, iu, widthMul, ink, seed, c, shape, alpha = 1) {
    if (alpha <= 0.01 || crownRx <= 2) return;
    g.save();
    g.translate(cx, topY);
    g.globalAlpha *= alpha;

    // Ambient dark storm backdrop glow
    glowHalo(g, 0, 0, crownRx * 1.25, crownRy * 1.35, c.boltBlue, c.cloudDeep, c.cloudAbyss, 0.42);

    const lobePalette = [c.cloudAbyss, c.cloudDeep, c.cloudMid, c.cloudLight];
    for (let i = 0; i < shape.cloudLobes.length; i++) {
      const [xR, yR, rxR, ryR, tier] = shape.cloudLobes[i];
      const wobble = Math.sin(iu * 18 + i * 1.7) * 1.2;
      const lx = xR * crownRx + wobble;
      const ly = yR * crownRy;
      const lrx = rxR * crownRx;
      const lry = ryR * crownRy;

      g.beginPath();
      g.ellipse(lx, ly, lrx, lry, 0, 0, Math.PI * 2);
      if (ink > 0 && tier <= 1) {
        g.strokeStyle = c.ink;
        g.lineWidth = (1.1 + ink * 0.6) * widthMul;
        g.stroke();
      }
      g.fillStyle = lobePalette[tier];
      g.fill();

      // Lit upper-inner storm ridge on cloud lobe
      if (tier >= 1) {
        g.beginPath();
        g.ellipse(lx - lrx * 0.08, ly - lry * 0.16, lrx * 0.72, lry * 0.52, -0.1, Math.PI * 0.95, Math.PI * 2.05);
        g.strokeStyle = tier >= 2 ? c.cloudRim : c.cloudLight;
        g.lineWidth = Math.max(0.8, 1.3 * widthMul);
        g.stroke();
      }
    }

    // Swirling elliptical cloud motion bands across the crown cap
    for (let i = 0; i < 4; i++) {
      const phase = ((iu * 2.8 + i * 0.25) % 1);
      const a0 = lerp(-Math.PI * 0.92, -Math.PI * 0.2, phase);
      const a1 = a0 + 0.85;
      const bandRx = crownRx * (0.48 + 0.14 * i);
      const bandRy = crownRy * (0.26 + 0.09 * i);
      const pts = [];
      for (let j = 0; j <= 8; j++) {
        const a = lerp(a0, a1, j / 8);
        pts.push([Math.cos(a) * bandRx, Math.sin(a) * bandRy - crownRy * 0.12]);
      }
      strokePts(g, pts, i % 2 === 0 ? c.cloudRim : c.cloudMist, 1.05 * widthMul, 0.58 * Math.sin(phase * Math.PI));
    }

    // Glowing storm-eye throat at underside center where core lightning erupts
    glowHalo(g, 0, crownRy * 0.26, crownRx * 0.42, crownRy * 0.34, c.white, c.boltIce, c.boltBlue, 0.9);
    starFlare(g, 0, crownRy * 0.26, crownRx * 0.26, crownRx * 0.04, 4, iu * 7, c.white, 0.92);

    // Subtle lightning arcs flickering inside the cloud cap
    const tick = Math.floor(iu * 24);
    for (let i = 0; i < 2; i++) {
      if (rnd(i + tick, seed + 53) < 0.35) continue;
      const sx = (i === 0 ? -1 : 1) * crownRx * (0.18 + 0.38 * rnd(i, tick + seed));
      const sy = (rnd(i + 3, tick) - 0.5) * crownRy * 0.45;
      drawLayeredBolt(
        g,
        buildBoltPts(0, crownRy * 0.24, sx, sy, 4, 2.2 * widthMul, tick + i * 13 + seed),
        c,
        0.52 * widthMul,
        0,
        0.85,
        'storm'
      );
    }

    g.restore();
  }

  // Tapered 3D swirling storm-cloud funnel with clipped helical cloud ribbons (sheet.png frames 4-12)
  function drawTornadoFunnel(g, cx, groundY, H, effScale, iu, widthMul, ink, trailMul, tick, seed, c, funnelAlpha = 1, dissolveMix = 0) {
    if (funnelAlpha <= 0.01 || H <= 4) return;
    const segs = 22;
    const swayAt = f => Math.sin(f * Math.PI * 1.45 - iu * 17) * (2.2 + 2.6 * f) * effScale;
    const radiusAt = f => {
      const foot = f < 0.14 ? (1 - f / 0.14) * 5.2 : 0;
      const taper = 6.2 + 16.5 * Math.pow(f, 1.32);
      return (taper + foot) * effScale * (1 - dissolveMix * 0.28);
    };

    const leftPts = [];
    const rightPts = [];
    const spinePts = [];
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const py = groundY - f * H;
      const px = cx + swayAt(f);
      const r = radiusAt(f);
      const bumpL = Math.sin(f * 16 - iu * 26) * 1.5 * effScale;
      const bumpR = Math.cos(f * 15 - iu * 24) * 1.5 * effScale;
      spinePts.push([px, py]);
      leftPts.push([px - r + bumpL, py]);
      rightPts.push([px + r + bumpR, py]);
    }
    const funnelPoly = leftPts.concat(rightPts.slice().reverse());

    g.save();
    g.globalAlpha *= funnelAlpha;

    // 1. Dark ink rim + deep indigo funnel silhouette
    if (ink > 0 && dissolveMix < 0.5) {
      strokePts(g, funnelPoly, c.ink, (1.1 + ink * 0.65) * widthMul, 0.58 * (1 - dissolveMix * 2), true);
    }
    poly(g, funnelPoly, dissolveMix > 0.35 ? c.cloudMid : c.cloudAbyss, 0.94);

    // 2. Clipped internal volumetric shading & diagonal helical swirling cloud bands
    g.save();
    tracePoly(g, funnelPoly);
    g.clip();

    const bodyGrad = g.createLinearGradient(cx - 22 * effScale, 0, cx + 22 * effScale, 0);
    bodyGrad.addColorStop(0, c.cloudAbyss);
    bodyGrad.addColorStop(0.28, c.cloudDeep);
    bodyGrad.addColorStop(0.5, c.boltBlueDeep);
    bodyGrad.addColorStop(0.75, c.cloudMid);
    bodyGrad.addColorStop(1, c.cloudAbyss);
    g.fillStyle = bodyGrad;
    g.fillRect(cx - 34 * effScale, groundY - H - 4, 68 * effScale, H + 8);

    // 7 diagonal wrapping spiral cloud bands climbing/spinning around the funnel
    const bandCount = 7;
    for (let b = 0; b < bandCount; b++) {
      const phase = (b / bandCount + iu * 3.8) % 1;
      const fMid = lerp(0.06, 0.96, phase);
      const r = radiusAt(fMid) * 1.15;
      const xCenter = cx + swayAt(fMid);
      const yCenter = groundY - fMid * H;
      const tilt = (4.2 + 5.5 * fMid) * effScale;
      const bandThick = (3.4 + 4.8 * fMid) * effScale;

      const bandTop = [];
      const bandBot = [];
      for (let j = 0; j <= 8; j++) {
        const s = j / 8;
        const bx = lerp(xCenter - r, xCenter + r, s);
        const curve = Math.sin(s * Math.PI) * 2.4 * effScale;
        const by = lerp(yCenter - tilt * 0.5, yCenter + tilt * 0.5, s) + curve;
        bandTop.push([bx, by - bandThick * 0.45]);
        bandBot.push([bx, by + bandThick * 0.55]);
      }
      poly(g, bandTop.concat(bandBot.slice().reverse()), dissolveMix > 0.35 ? c.cloudLight : c.cloudMid, 0.85);
      strokePts(g, bandTop, c.cloudRim, Math.max(0.8, 1.35 * widthMul), 0.72);
      strokePts(g, bandBot, c.cloudAbyss, Math.max(0.8, 1.1 * widthMul), 0.65);
    }

    g.restore();

    // 3. External swirling storm-vapor ribbons orbiting outside the funnel (gives dynamic air motion)
    const ribbonCount = Math.max(2, Math.round(3 * clamp(trailMul, 0.5, 1.4)));
    for (let k = 0; k < ribbonCount; k++) {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const f = i / 14;
        const a = f * Math.PI * 3.1 + k * ((Math.PI * 2) / ribbonCount) - iu * 18;
        const r = radiusAt(f) * (1.16 + 0.16 * Math.sin(f * Math.PI));
        const px = cx + swayAt(f) + Math.cos(a) * r;
        const py = groundY - f * H + Math.sin(a) * r * 0.22;
        pts.push([px, py]);
      }
      strokePts(g, pts, c.cloudLight, 1.6 * widthMul, 0.52);
      strokePts(g, pts, c.cloudMist, 0.75 * widthMul, 0.68);
    }

    // 4. Blazing main forked white-blue lightning bolt arcing from crown eye down the funnel core
    const topPt = spinePts[spinePts.length - 1];
    const botPt = spinePts[0];
    const midPt = spinePts[Math.floor(spinePts.length * 0.52)];
    const boltAlpha = 1 - dissolveMix * 0.55;

    const upperSeg = drawForkedBolt(g, topPt[0], topPt[1] + 2 * effScale, midPt[0] + (rnd(tick, seed) - 0.5) * 6 * effScale, midPt[1], c, {
      segments: 5,
      jitter: 5.5 * effScale,
      seed: tick * 7 + seed + 11,
      width: 1.05 * widthMul * (1 - dissolveMix * 0.35),
      ink: ink * 0.55,
      alpha: boltAlpha,
      branches: 2,
      branchScale: 0.45,
      mode: 'storm',
    });
    const joint = upperSeg[upperSeg.length - 1];
    drawForkedBolt(g, joint[0], joint[1], botPt[0], botPt[1] - 2 * effScale, c, {
      segments: 5,
      jitter: 4.8 * effScale,
      seed: tick * 9 + seed + 29,
      width: 1.02 * widthMul * (1 - dissolveMix * 0.35),
      ink: ink * 0.55,
      alpha: boltAlpha,
      branches: 2,
      branchScale: 0.42,
      mode: 'storm',
    });

    // Secondary helical arc wrapping around the funnel surface
    const wrapPts = [];
    for (let i = 0; i <= 10; i++) {
      const f = lerp(0.1, 0.94, i / 10);
      const a = f * 7.4 - iu * 20;
      const r = radiusAt(f) * 1.05;
      wrapPts.push([
        cx + swayAt(f) + Math.cos(a) * r + (rnd(i, tick + seed) - 0.5) * 2.5 * effScale,
        groundY - f * H + Math.sin(a) * r * 0.2,
      ]);
    }
    drawLayeredBolt(g, wrapPts, c, 0.64 * widthMul * (1 - dissolveMix * 0.35), ink * 0.4, 0.9 * boltAlpha, 'storm');

    g.restore();
  }

  // Rising spiral storm wisps during formation (sheet.png frames 1-4)
  function drawRisingSpiralWisps(g, cx, groundY, riseFrac, effScale, widthMul, tick, seed, c) {
    const H = 74 * effScale * ease(riseFrac);
    const baseR = 24 * effScale;
    g.save();
    for (let k = 0; k < 3; k++) {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const f = i / 14;
        const a = k * ((Math.PI * 2) / 3) + f * 4.4 - riseFrac * 10;
        const r = lerp(baseR, 14 * effScale, Math.sin(f * Math.PI * 0.7));
        pts.push([cx + Math.cos(a) * r, groundY - f * H + Math.sin(a) * r * 0.2]);
      }
      strokePts(g, pts, c.cloudMid, 2.4 * widthMul, 0.68);
      strokePts(g, pts, c.cloudRim, 1.2 * widthMul, 0.82);
      if (k < 2) {
        const boltSub = pts.map((p, idx) => [
          p[0] + (rnd(idx + k * 7, tick + seed) - 0.5) * 3.5 * effScale,
          p[1] + (rnd(idx + k * 11, tick + seed) - 0.5) * 2.0 * effScale,
        ]);
        drawLayeredBolt(g, boltSub, c, 0.56 * widthMul, 0, 0.88, 'storm');
      }
    }
    g.restore();
  }

  // Violent radial jagged ground burst spikes (sheet.png frames 10-13)
  function drawGroundSpikeBurst(g, cx, groundY, burstU, burstScale, widthMul, ink, tick, seed, c, shape) {
    if (burstU <= 0 || burstU >= 1) return;
    const pop = Math.sin(Math.PI * Math.pow(burstU, 0.58));
    if (pop <= 0.02) return;

    const maxReach = (28 + 30 * easeOut(Math.min(1, burstU * 1.45))) * burstScale;

    g.save();
    g.translate(cx, groundY - 1);
    g.globalAlpha *= pop;

    // Sharp jagged crystal-lightning spikes radiating upward from ground contact
    for (let i = 0; i < shape.groundSpikes.length; i++) {
      const [ang, lenRatio, wRatio, bendDir] = shape.groundSpikes[i];
      const len = maxReach * lenRatio * (0.86 + 0.24 * rnd(i, tick + seed));
      const baseHalfW = (2.8 + 1.8 * wRatio) * widthMul * pop;
      const nx = -Math.sin(ang);
      const ny = Math.cos(ang);
      const midX = Math.cos(ang) * len * 0.48 + nx * bendDir * 2.2 * burstScale;
      const midY = Math.sin(ang) * len * 0.48 + ny * bendDir * 2.2 * burstScale;
      const tipX = Math.cos(ang) * len;
      const tipY = Math.sin(ang) * len;

      const outerSpike = [
        [nx * baseHalfW, ny * baseHalfW * 0.35],
        [midX + nx * baseHalfW * 0.42, midY + ny * baseHalfW * 0.42],
        [tipX, tipY],
        [midX - nx * baseHalfW * 0.42, midY - ny * baseHalfW * 0.42],
        [-nx * baseHalfW, -ny * baseHalfW * 0.35],
      ];
      if (ink > 0) strokePts(g, outerSpike, c.ink, 0.9 + ink * 0.4, 0.45, true);
      poly(g, outerSpike, c.boltBlueDeep, 0.88);
      poly(g, outerSpike.map(p => [p[0] * 0.84, p[1] * 0.84]), c.boltBlue, 0.95);
      strokePts(g, [[0, 0], [midX, midY], [tipX * 0.94, tipY * 0.94]], c.boltCyan, 1.3 * widthMul * wRatio, 0.98);
      strokePts(g, [[0, 0], [midX, midY], [tipX * 0.86, tipY * 0.86]], c.white, 0.7 * widthMul * wRatio, 1.0);
    }

    // Blinding center flash & golden-white starburst at ground core
    const coreR = (10 + 9 * pop) * burstScale;
    glowHalo(g, 0, -2 * burstScale, coreR * 1.45, coreR * 0.85, c.white, c.boltIce, c.boltBlue, 0.96);
    starFlare(g, 0, -2 * burstScale, coreR * 1.1, coreR * 0.24, 7, tick * 0.2, c.pale, 0.86);
    starFlare(g, 0, -2 * burstScale, coreR * 0.78, coreR * 0.18, 5, -tick * 0.3, c.white, 1.0);

    g.restore();
  }

  // Per-target storm lightning strike or purple ward deflection
  function drawTargetStrike(g, target, mainX, topY, iu, effScale, burstScale, widthMul, ink, tick, seed, c, scene) {
    const isMain = Math.abs(target.x - mainX) < 1;
    if (target.ward) {
      const contactX = scene?.contact ? scene.contact(target) : target.x - (target.width ?? 26) * 0.4;
      const wardU = clamp((iu - 0.06) / 0.78);
      const wardFade = 1 - ease((iu - 0.56) / 0.38);
      if (wardU > 0 && wardFade > 0.01) {
        drawWardRing(g, contactX, target.y, target.width ?? 26, wardU, widthMul * 0.88, ink, seed + target.slot * 37, c, wardFade);
      }
      if (!isMain && iu > 0.08 && iu < 0.78) {
        const arcFade = Math.sin(Math.PI * clamp((iu - 0.08) / 0.7));
        drawForkedBolt(g, mainX, topY + 12 * effScale, contactX, target.y, c, {
          segments: 5,
          jitter: 4.5 * effScale,
          seed: tick * 11 + target.slot * 19 + seed,
          width: 0.78 * widthMul,
          ink: ink * 0.55,
          alpha: arcFade * 0.94,
          branches: 1,
          mode: 'storm',
        });
      }
      return;
    }

    if (isMain) {
      // Crisp electric shock star & arc ticks directly on main target body during tornado strike
      if (iu > 0.08 && iu < 0.8) {
        const hitAlpha = Math.sin(Math.PI * clamp((iu - 0.08) / 0.72));
        starFlare(g, target.x, target.y, 12 * burstScale, 2.5 * burstScale, 6, iu * 8, c.boltCyan, 0.78 * hitAlpha);
        starFlare(g, target.x, target.y, 7.5 * burstScale, 1.6 * burstScale, 4, -iu * 10, c.white, 0.96 * hitAlpha);
      }
      return;
    }

    // Adjacent targets: forked storm lightning arcing from thundercloud crown down to target & ground
    if (iu > 0.08 && iu < 0.82) {
      const strikeU = clamp((iu - 0.08) / 0.74);
      const strikeFade = Math.sin(Math.PI * Math.pow(strikeU, 0.55));
      if (strikeFade <= 0.01) return;

      const srcX = mainX + (target.x > mainX ? 1 : -1) * 16 * effScale;
      const srcY = topY + 10 * effScale;
      drawForkedBolt(g, srcX, srcY, target.x, target.y, c, {
        segments: 6,
        jitter: 5.0 * effScale,
        seed: tick * 13 + target.slot * 29 + seed,
        width: 0.86 * widthMul,
        ink: ink * 0.65,
        alpha: strikeFade * 0.96,
        branches: 2,
        branchScale: 0.42,
        mode: 'storm',
      });
      // Continue strike down to target's ground spot
      drawLayeredBolt(
        g,
        buildBoltPts(target.x, target.y, target.x + (rnd(target.slot, tick) - 0.5) * 4, GROUND_Y - 1, 3, 2.5 * effScale, tick + target.slot * 17),
        c,
        0.72 * widthMul,
        ink * 0.5,
        strikeFade * 0.9,
        'storm'
      );

      // Per-target starburst & ground mini-ring
      glowHalo(g, target.x, target.y, 14 * burstScale, 14 * burstScale, c.white, c.boltCyan, c.boltBlueDeep, 0.75 * strikeFade);
      starFlare(g, target.x, target.y, 13 * burstScale, 2.4 * burstScale, 6, iu * 9 + target.slot, c.boltCyan, 0.88 * strikeFade);
      starFlare(g, target.x, target.y, 8 * burstScale, 1.6 * burstScale, 4, -iu * 11, c.white, 0.98 * strikeFade);
      drawGroundRing(g, target.x, GROUND_Y, 13 * burstScale, 3.2 * burstScale, iu, widthMul * 0.65, c, strikeFade * 0.75, 0.6);
    }
  }

  // Impact (u=0..1): massive Tempest Thunderhead Tornado erupting at scene.main.x, y=146 across targets
  function impact(g, { x, y, u, scale, settings, geometry: shape, material: c, scene, targets }) {
    const s = settings ?? {};
    const dur = Math.max(0.15, s.impactDuration ?? 1);
    const iu = u / dur;
    if (iu < 0 || iu >= 1) return;

    const rawScale = scale ?? 1;
    const effScale = rawScale <= 1 ? Math.max(0.2, rawScale) : Math.min(1.85, 1 + (rawScale - 1) * 0.45);
    if (effScale <= 0.01) return;

    const widthMul = Math.min(2.2, effScale * (s.width ?? 1));
    const ink = s.ink ?? 1;
    const trailMul = s.trail ?? 1;
    const particles = Math.round(s.particles ?? 18);
    const seed = s.seed ?? 42;
    const burstScale = Math.min(effScale, 1.8) * (s.impact ?? 1);
    const tick = Math.floor(iu * 28);

    const targetList = targets && targets.length ? targets : [{ slot: 2, x: x ?? 210, y: y ?? 120, ward: false, width: 26 }];
    const main = scene?.main ?? targetList[0];
    const mainX = main.x;

    g.save();
    g.globalAlpha *= s.alpha ?? 1;

    // 0. Brief thunder-orb collapse flash on touchdown (iu = 0..0.08) for seamless handoff
    if (iu < 0.08) {
      const col = 1 - ease(iu / 0.08);
      glowHalo(g, mainX, lerp(main.y, GROUND_Y, ease(iu / 0.08)), 16 * effScale * col, 14 * effScale * col, c.white, c.boltIce, c.boltBlue, col * 0.9);
    }

    // 1. Ground electric vortex ring on y=146 (sheet.png frames 1-15)
    const ringGrow = ease(iu / 0.16);
    const ringDiss = iu > 0.76 ? 1 - ease((iu - 0.76) / 0.24) : 1;
    const ringRx = (15 + 21 * ringGrow + (iu > 0.72 ? (iu - 0.72) * 30 : 0)) * effScale;
    const ringRy = ringRx * 0.23;
    drawGroundRing(g, mainX, GROUND_Y, ringRx, ringRy, iu, widthMul, c, ringDiss * 0.94, clamp(trailMul, 0.5, 1.5));

    // 2. Frames 1-3: rising spiral storm wisps before full funnel condenses (iu = 0..0.14)
    if (iu < 0.14) {
      const wispAlpha = iu < 0.08 ? ease(iu / 0.04) : 1 - ease((iu - 0.08) / 0.06);
      g.save();
      g.globalAlpha *= wispAlpha;
      drawRisingSpiralWisps(g, mainX, GROUND_Y, clamp(iu / 0.13), effScale, widthMul, tick, seed, c);
      g.restore();
    }

    // 3. Frames 4-12: main Tempest Thunderhead Tornado funnel & overhanging crown (iu = 0.04..0.82)
    const rise = ease(clamp((iu - 0.04) / 0.18));
    const funnelH = 84 * effScale * (0.4 + 0.6 * rise);
    const topY = GROUND_Y - funnelH - (iu > 0.68 ? ease((iu - 0.68) / 0.32) * 14 * effScale : 0);

    if (iu >= 0.04 && iu < 0.82) {
      const formIn = ease((iu - 0.04) / 0.08);
      const dissolveMix = iu > 0.62 ? ease((iu - 0.62) / 0.2) : 0;
      const funnelAlpha = formIn * (1 - dissolveMix * 0.96);

      drawTornadoFunnel(g, mainX, GROUND_Y, funnelH, effScale, iu, widthMul, ink, trailMul, tick, seed, c, funnelAlpha, dissolveMix);

      // Wide dark indigo thundercloud crown capping the funnel (established by iu = 0.20)
      const crownGrow = ease(clamp((iu - 0.05) / 0.16));
      const crownAlpha = crownGrow * (1 - dissolveMix * 0.98);
      const crownRx = lerp(22, 41, crownGrow) * effScale;
      const crownRy = lerp(9, 17, crownGrow) * effScale;
      drawThunderCloudCrown(g, mainX, topY, crownRx, crownRy, iu, widthMul, ink, seed, c, shape, crownAlpha);
    }

    // 4. Ground-hugging arc bridges linking adjacent targets during active storm (iu = 0.12..0.76)
    if (targetList.length > 1 && iu > 0.12 && iu < 0.76) {
      const bridgeAlpha = Math.sin(Math.PI * clamp((iu - 0.12) / 0.64)) * 0.88;
      for (let i = 0; i < targetList.length - 1; i++) {
        const a = targetList[i];
        const b = targetList[i + 1];
        drawLayeredBolt(
          g,
          buildBoltPts(a.x, GROUND_Y - 2, b.x, GROUND_Y - 2, 5, 2.8 * burstScale, tick + i * 19 + seed),
          c,
          0.62 * widthMul,
          ink * 0.45,
          bridgeAlpha,
          'storm'
        );
      }
    }

    // 5. Per-target electric strike or purple ward shield across all targets in scene
    for (let i = 0; i < targetList.length; i++) {
      drawTargetStrike(g, targetList[i], mainX, topY, iu, effScale, burstScale, widthMul, ink, tick, seed, c, scene);
    }

    // 6. Frames 10-13: explosive jagged ground burst spikes at main.x, y=146 (iu = 0.52..0.84)
    if (iu > 0.52 && iu < 0.84) {
      const burstU = clamp((iu - 0.52) / 0.32);
      drawGroundSpikeBurst(g, mainX, GROUND_Y, burstU, burstScale, widthMul, ink, tick, seed, c, shape);
    }

    // 7. Frames 13-16: clean dissipation into fading storm wisps & crackling spark arcs (iu = 0.72..1.0)
    if (iu > 0.72) {
      const diss = clamp((iu - 0.72) / 0.28);
      const dissAlpha = Math.sin(Math.PI * Math.pow(diss, 0.55)) * (1 - diss);
      if (dissAlpha > 0.01) {
        g.save();
        g.globalAlpha *= dissAlpha;

        // Rising curving pale storm-vapor wisps
        for (let i = 0; i < shape.dissipateWisps.length; i++) {
          const [cxR, cyR, rR, a0, a1] = shape.dissipateWisps[i];
          const span = 82 * effScale;
          const wcx = mainX + cxR * span;
          const wcy = GROUND_Y + cyR * span - diss * 10 * effScale;
          const wr = rR * span * (1 + diss * 0.2);
          const pts = [];
          for (let j = 0; j <= 7; j++) {
            const a = lerp(a0, a1, j / 7);
            pts.push([wcx + Math.cos(a) * wr, wcy + Math.sin(a) * wr * 0.55]);
          }
          strokePts(g, pts, c.cloudRim, 1.8 * widthMul * (1 - diss * 0.5), 0.75);
          strokePts(g, pts, c.cloudMist, 0.85 * widthMul * (1 - diss * 0.5), 0.85);

          if (i < 2 && rnd(i + tick * 2, seed + 71) > diss * 0.5) {
            drawLayeredBolt(
              g,
              buildBoltPts(pts[1][0], pts[1][1], pts[5][0], pts[5][1], 4, 2.6 * effScale, tick + i * 17 + seed),
              c,
              0.5 * widthMul * (1 - diss * 0.4),
              0,
              0.85,
              'storm'
            );
          }
        }
        g.restore();
      }
    }

    // 8. Swirling & bursting electric spark motes across full impact duration
    const sparkCount = Math.min(26, particles);
    drawSparkMotes(
      g,
      sparkCount,
      i => (i % 5 === 0 ? 2 : 1),
      i => {
        const life = 0.55 + 0.45 * rnd(i, seed + 31);
        const f = clamp(iu / life);
        const a = rnd(i, seed + 13) * Math.PI * 2 + iu * (7 + rnd(i, 3) * 4);
        const r = (10 + 38 * easeOut(f) * (0.45 + 0.55 * rnd(i + 7, seed))) * effScale;
        const riseY = (14 + 78 * rnd(i + 19, seed)) * ease(f) * effScale;
        return [mainX + Math.cos(a) * r, Math.min(GROUND_Y - 1, GROUND_Y - riseY)];
      },
      i => {
        const life = 0.55 + 0.45 * rnd(i, seed + 31);
        if (iu >= life) return 0;
        const f = iu / life;
        return ease(iu * 10) * (1 - ease(f));
      },
      i => (i % 4 === 0 ? c.white : i % 3 === 0 ? c.boltCyan : i % 2 === 0 ? c.gold : c.boltBlue)
    );

    g.restore();
  }

  registerVfxOverride('lightning_storm', { geometry, material, casting, projectile, impact });
})();
