// wind_storm — independent authoring entry. No reference raster access.
// Procedural Canvas 2D implementation authored from lab/references/wind_storm/sheet.png and hero.jpg.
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
    wardColors: ['#37235f', '#654292', '#a77bd4', '#e7d5ff', '#ffffff'],
  };

  const geometry = {
    // Detached crescent wind-blade wisps for casting vortex orb: [angle, rMul, len, thick].
    castWisps: [
      [-2.35, 1.06, 9.2, 2.3],
      [-1.30, 1.12, 8.0, 2.0],
      [-0.35, 1.04, 7.6, 1.9],
      [2.45, 1.05, 8.2, 2.0],
      [0.85, 0.98, 7.2, 1.8],
    ],
    // Jagged radial floor blast flare spikes at tornado base: [angle, lenMul, widthMul, tier].
    blastSpikes: [
      [-2.94, 0.95, 0.85, 0],
      [-2.74, 1.14, 1.05, 1],
      [-2.52, 0.98, 0.92, 0],
      [-2.28, 1.18, 1.00, 1],
      [-2.02, 0.92, 0.88, 0],
      [-1.76, 1.06, 0.95, 1],
      [-1.57, 0.88, 0.85, 0],
      [-1.38, 1.08, 0.95, 1],
      [-1.12, 0.94, 0.88, 0],
      [-0.86, 1.18, 1.02, 1],
      [-0.62, 0.98, 0.92, 0],
      [-0.40, 1.14, 1.05, 1],
      [-0.20, 0.94, 0.85, 0],
    ],
    // Orbiting green leaves around tornado funnel & ground rings: [hFrac, phase, rMul, size, spinMul].
    orbitLeaves: [
      [0.06, 0.40, 1.24, 0.72, 1.1],
      [0.14, 2.35, 1.30, 0.66, -1.3],
      [0.24, 4.10, 1.26, 0.76, 1.0],
      [0.36, 1.15, 1.28, 0.68, -1.1],
      [0.48, 3.25, 1.22, 0.78, 1.2],
      [0.58, 5.20, 1.26, 0.64, -1.4],
      [0.70, 0.85, 1.20, 0.74, 0.9],
      [0.80, 2.95, 1.18, 0.70, -1.2],
      [0.88, 4.75, 1.15, 0.68, 1.1],
      [0.18, 5.65, 1.38, 0.62, -0.9],
      [0.64, 1.95, 1.34, 0.65, 1.3],
      [0.42, 0.05, 1.36, 0.60, -1.0],
    ],
    // Graceful drifting wind arcs during dissipation (u = 0.72..1.0): [xOff, y0, y1, rx, ry, a0, a1, thick].
    dissipateArcs: [
      [-10, -24, -44, 20, 10, 2.75, 4.25, 2.2],
      [12, -32, -58, 24, 11, -1.10, 0.35, 2.4],
      [-4, -46, -74, 26, 10, 2.90, 4.60, 2.0],
      [6, -16, -34, 18, 8, -0.85, 0.55, 1.8],
      [-14, -54, -80, 22, 9, 3.25, 5.10, 1.7],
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

  function strokePts(g, pts, color, width = 1, alpha = 1, closed = false, join = 'round') {
    if (pts.length < 2 || alpha <= 0.005 || width <= 0.02) return;
    g.save();
    g.globalAlpha *= alpha;
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) g.moveTo(pts[i][0], pts[i][1]);
      else g.lineTo(pts[i][0], pts[i][1]);
    }
    if (closed) g.closePath();
    g.lineJoin = join;
    g.lineCap = 'round';
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
    g.restore();
  }

  function windRibbon(g, fn, widthFn, color, alpha = 1, steps = 22) {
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
      const w = Math.max(0.04, widthFn(t));
      left.push([px + ax * w, py + ay * w]);
      right.push([px - ax * w, py - ay * w]);
    }
    poly(g, left.concat(right.reverse()), color, alpha);
  }

  function drawStar(g, x, y, rx, ry, color, alpha = 1) {
    if (rx < 0.2 || ry < 0.2 || alpha <= 0.01) return;
    const cx = Math.min(rx, ry) * 0.24;
    poly(g, [
      [x - rx, y], [x - cx, y - cx],
      [x, y - ry], [x + cx, y - cx],
      [x + rx, y], [x + cx, y + cx],
      [x, y + ry], [x - cx, y + cx],
    ], color, alpha);
  }

  function drawLeaf(g, x, y, s, angle, c, alpha = 1, ink = 1) {
    if (s <= 0.05 || alpha <= 0.01) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    g.rotate(angle);
    g.scale(s, s);

    // Subtle dark forest outline for 16-bit crispness
    if (ink > 0) {
      g.beginPath();
      g.moveTo(-5.2, 0);
      g.quadraticCurveTo(0, -4.8, 5.8, -0.5);
      g.quadraticCurveTo(1.5, 4.1, -5.2, 0);
      g.closePath();
      g.strokeStyle = c.ink;
      g.lineWidth = Math.max(0.55, 0.85 * ink);
      g.stroke();
    }

    // Lower darker leaf half
    g.beginPath();
    g.moveTo(-5, 0);
    g.quadraticCurveTo(0, -4.5, 5.5, -0.5);
    g.quadraticCurveTo(1.5, 3.8, -5, 0);
    g.closePath();
    g.fillStyle = c.leafDark;
    g.fill();

    // Mid green body
    g.beginPath();
    g.moveTo(-4.6, 0);
    g.quadraticCurveTo(0, -4.2, 5.1, -0.5);
    g.quadraticCurveTo(1.3, 2.5, -4.6, 0);
    g.closePath();
    g.fillStyle = c.leafMid;
    g.fill();

    // Sunlit upper lime half + crisp vein
    g.beginPath();
    g.moveTo(-4.8, 0);
    g.quadraticCurveTo(0, -4.3, 5.3, -0.5);
    g.lineTo(0, 0);
    g.closePath();
    g.fillStyle = c.leafLight;
    g.fill();
    strokePts(g, [[-4.0, 0], [4.5, -0.5]], c.leafVein, 0.55, 0.92);

    g.restore();
  }

  function drawCrescentBlade(g, x, y, len, thick, angle, curl, c, ink = 1, alpha = 1, bright = false) {
    if (len < 1.2 || thick < 0.25 || alpha <= 0.01) return;
    const steps = 10;
    const outer = [];
    const inner = [];
    const mid = [];
    const hl = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const s = t - 0.5;
      const px = s * len;
      const arch = (0.25 - s * s) * len * curl;
      const taper = Math.sin(Math.PI * t);
      const w = thick * (0.12 + 0.88 * taper);
      outer.push([px, -arch - w * 0.55]);
      inner.push([px, -arch + w * 0.45]);
      mid.push([px, -arch + w * 0.10]);
      hl.push([px, -arch + w * 0.30]);
    }

    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    g.rotate(angle);

    const fullPts = outer.concat(inner.slice().reverse());
    if (ink > 0) {
      strokePts(g, fullPts, c.ink, Math.max(0.6, ink * 1.05), 0.88, true);
    }
    poly(g, fullPts, bright ? c.mint : c.jade, 0.95);
    poly(g, mid.concat(inner.slice().reverse()), bright ? c.pale : c.aqua, 0.92);
    strokePts(g, hl.slice(1, -1), c.white, Math.max(0.42, thick * 0.24), 0.92);

    g.restore();
  }

  // Purple Ward deflection barrier matching engine ward style.
  function drawWardRing(g, x, y, u, scale, c, alpha = 1) {
    if (u < 0 || u >= 1 || alpha <= 0.01) return;
    const WC = c.wardColors;
    const fade = 1 - ease(u);
    const r = (6 + 19 * easeOut(u)) * scale;
    g.save();
    g.globalAlpha *= alpha * fade;
    g.translate(x, y);

    g.save();
    g.globalAlpha *= 0.28;
    g.fillStyle = WC[1];
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.2, r * 0.46), Math.max(0.2, r * 1.05), 0, 0, Math.PI * 2);
    g.fill();
    g.restore();

    g.strokeStyle = WC[2];
    g.lineWidth = Math.max(0.8, 1.5 * scale);
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.2, r * 0.42), Math.max(0.2, r), 0, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = WC[3];
    g.lineWidth = Math.max(0.5, 0.9 * scale);
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.2, r * 0.34), Math.max(0.2, r * 0.82), 0, 0, Math.PI * 2);
    g.stroke();

    strokePts(g, [[0, -r * 0.95], [0, r * 0.95]], WC[4], Math.max(0.8, 1.4 * scale), 0.88);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12 + u * 2.6;
      const sx = Math.cos(a) * r * 0.42;
      const sy = Math.sin(a) * r;
      drawStar(g, sx, sy, 1.6 * scale, 1.6 * scale, i % 2 === 0 ? WC[4] : WC[3], 0.92);
    }
    g.restore();
  }

  // Per-target gale hit slash as the tornado sweeps across unwarded slots.
  function drawTargetWindHit(g, tx, groundY, enemyY, u, scale, isMain, c, ink, widthMul) {
    if (u < 0 || u >= 1) return;
    const grow = easeOut(clamp(u / 0.24));
    const fade = 1 - ease(clamp((u - 0.36) / 0.64));
    if (fade <= 0.01) return;

    const cy = mix(groundY - 11 * scale, enemyY, 0.52);
    g.save();
    g.globalAlpha *= fade * (isMain ? 0.72 : 0.88);
    g.translate(tx, cy);
    g.scale(scale * widthMul, scale);

    // Tight translucent swirling gale slash wisps hugging the target
    const r = (isMain ? 13 : 10.5) + 6.5 * grow;
    const arcFn = t => {
      const a = mix(-2.25, 0.65, t);
      return [Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.96];
    };
    const wFn = t => Math.max(0.15, (isMain ? 2.1 : 2.5) * Math.sin(Math.PI * t) * (1 - 0.35 * u));
    windRibbon(g, arcFn, t => wFn(t) * 1.3, c.mint, 0.52, 12);
    windRibbon(g, arcFn, wFn, c.aqua, 0.78, 12);
    windRibbon(g, arcFn, t => wFn(t) * 0.40, c.white, 0.90, 12);

    if (!isMain) {
      // Secondary counter-swirl wisp & light ground gust hugging adjacent target
      const gustFn = t => {
        const a = mix(0.85, 3.35, t);
        return [Math.cos(a) * (r * 0.72), 4 * grow + Math.sin(a) * (r * 0.52)];
      };
      const gw = t => Math.max(0.12, 1.8 * Math.sin(Math.PI * t) * (1 - 0.3 * u));
      windRibbon(g, gustFn, gw, c.mint, 0.55, 10);
      windRibbon(g, gustFn, t => gw(t) * 0.45, c.pale, 0.78, 10);
      drawStar(g, 0, -1, 4.2 * (1 - u * 0.55), 5.6 * (1 - u * 0.55), c.core, 0.78);
    } else {
      drawStar(g, 0, -2, 4.8 * (1 - u * 0.65), 4.8 * (1 - u * 0.65), c.core, 0.68);
    }

    g.restore();
  }

  // Casting phase: swirling emerald-mint gale vortex ring & fluttering green leaves at start.
  function casting(g, { x, y, u, scale, settings, geometry: shape, material: c, start }) {
    if (u <= 0) return;
    const sx = start?.x ?? x ?? 76;
    const sy = start?.y ?? y ?? 120;
    const appear = easeOut(clamp(u * 3.8));
    const condense = ease(clamp((u - 0.65) / 0.35));
    const widthMul = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const rotMul = settings.rotation ?? 1;
    const seed = settings.seed ?? 42;
    const spin = -u * 9.5 * rotMul;
    const R = (8 + 13 * easeOut(clamp(u / 0.72))) * (1 - 0.24 * condense) * scale;

    g.save();
    g.globalAlpha *= settings.alpha ?? 1;
    g.translate(sx, sy);
    g.scale(widthMul, 1);

    // 1. Soft emerald-mint radial vortex glow
    g.save();
    g.globalAlpha *= 0.26 * appear;
    g.fillStyle = c.jade;
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.2, R * 1.15), Math.max(0.2, R * 1.10), 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha /= 0.26;
    g.globalAlpha *= 0.42 * appear;
    g.fillStyle = c.mint;
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.2, R * 0.74), Math.max(0.2, R * 0.72), 0, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // 2. Outer & inner swirling gale vortex rings (matching hero.jpg panel 1-2)
    for (let ringIdx = 0; ringIdx < 2; ringIdx++) {
      const rRing = R * (ringIdx === 0 ? 1.02 : 0.66);
      const segCount = ringIdx === 0 ? 3 : 2;
      for (let k = 0; k < segCount; k++) {
        const baseA = spin * (ringIdx === 0 ? 0.85 : 1.25) + (k * Math.PI * 2) / segCount;
        const arcSpan = ringIdx === 0 ? 1.65 : 2.15;
        const fn = t => {
          const a = baseA + t * arcSpan;
          const rr = rRing * (1.04 - 0.12 * t * condense);
          return [Math.cos(a) * rr, Math.sin(a) * rr * 0.94];
        };
        const wFn = t => Math.max(0.2, R * (ringIdx === 0 ? 0.14 : 0.11) * Math.sin(Math.PI * t));
        if (ink > 0) windRibbon(g, fn, t => wFn(t) * 1.22, c.ink, 0.75 * appear, 14);
        windRibbon(g, fn, wFn, ringIdx === 0 ? c.mint : c.aqua, 0.90 * appear, 14);
        windRibbon(g, fn, t => wFn(t) * 0.42, c.white, 0.94 * appear, 14);
      }
    }

    // 3. Inward-curling spiral gale arms feeding the forming cyclone seed
    const armCount = 4;
    for (let i = 0; i < armCount; i++) {
      const baseA = (i * Math.PI * 2) / armCount + spin;
      const reach = R * (0.94 + 0.06 * (i % 2));
      const fn = t => {
        const a = baseA + t * (2.1 + 0.6 * condense);
        const rr = reach * (0.14 + 0.86 * (1 - t));
        return [Math.cos(a) * rr, Math.sin(a) * rr * 0.94];
      };
      const wFn = t => Math.max(0.2, R * 0.20 * Math.sin(Math.PI * (0.08 + 0.88 * t)) * (0.5 + 0.5 * t));
      if (ink > 0) windRibbon(g, fn, t => wFn(t) * 1.22, c.ink, 0.78 * appear, 16);
      windRibbon(g, fn, wFn, i % 2 === 0 ? c.jade : c.mint, 0.92 * appear, 16);
      windRibbon(g, fn, t => wFn(t) * 0.58, c.aqua, 0.92 * appear, 16);
      windRibbon(g, fn, t => wFn(t) * 0.25, c.white, 0.96 * appear, 16);
    }

    // 4. Detached crescent wind wisps around the perimeter
    const wispCount = Math.min(
      shape.castWisps.length,
      Math.max(2, Math.round((settings.particles ?? 18) * 0.25))
    );
    for (let i = 0; i < wispCount; i++) {
      const [wa, rMul, len, thick] = shape.castWisps[i];
      const ang = wa + spin * 0.65 + (rnd(i, seed + 3) - 0.5) * 0.3;
      const dist = R * rMul * (1 - 0.16 * condense);
      const wScale = (R / 18) * (0.7 + 0.3 * appear);
      drawCrescentBlade(
        g,
        Math.cos(ang) * dist,
        Math.sin(ang) * dist * 0.94,
        len * wScale,
        thick * wScale,
        ang + Math.PI * 0.54,
        0.52,
        c,
        ink,
        0.86 * appear,
        i % 2 === 0
      );
    }

    // 5. Fluttering green leaves drawn into the vortex ring
    const leafCount = Math.max(2, Math.round((settings.particles ?? 18) * 0.28));
    for (let i = 0; i < leafCount; i++) {
      const baseA = (i * Math.PI * 2) / leafCount + rnd(i, seed + 7) * 0.8;
      const ang = baseA + spin * 0.75;
      const dist = R * (0.55 + 0.55 * rnd(i, seed + 11)) * (1 - 0.30 * condense);
      const ls = (0.46 + 0.28 * rnd(i, seed + 13)) * scale * appear;
      drawLeaf(g, Math.cos(ang) * dist, Math.sin(ang) * dist * 0.92, ls, ang + Math.PI * 0.4, c, 0.94 * appear, ink);
    }

    // 6. Luminous white-mint seed core intensifying as casting completes
    const coreR = R * (0.20 + 0.16 * condense);
    g.save();
    g.globalAlpha *= (0.72 + 0.28 * condense) * appear;
    g.fillStyle = c.pale;
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.2, coreR * 1.45), Math.max(0.2, coreR * 1.45), 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = c.core;
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.2, coreR * 0.85), Math.max(0.2, coreR * 0.85), 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    drawStar(g, 0, 0, R * (0.34 + 0.22 * condense), R * (0.34 + 0.22 * condense), c.core, 0.96 * appear);

    g.restore();
  }

  // Projectile phase: tight spinning emerald-white wind sphere with spiraling air tails & leaves.
  function projectile(g, { x, y, u, scale, settings, material: c, scene, start }) {
    const ink = settings.ink ?? 1;
    const widthMul = settings.width ?? 1;
    const trailMul = settings.trail ?? 1;
    const tailMul = (settings.tail ?? 1) * (0.65 + 0.35 * trailMul);
    const rotMul = settings.rotation ?? 1;
    const seed = settings.seed ?? 42;

    const main = scene?.main;
    const sx = start?.x ?? 76;
    const sy = start?.y ?? 120;
    const tx = main ? (scene?.contact ? scene.contact(main) : main.x) : x + 40;
    const ty = main?.y ?? y;
    const flightAngle = Math.atan2(ty - sy, Math.max(8, tx - sx));

    const R = (10.8 + 1.8 * Math.sin(u * Math.PI)) * scale;
    const tailLen = (44 + 14 * easeOut(u)) * scale * tailMul;
    const spin = -u * 15.5 * rotMul;
    const wave = Math.sin(u * 18) * 2.0 * scale * widthMul;

    g.save();
    g.globalAlpha *= settings.alpha ?? 1;
    g.translate(x, y);
    g.rotate(flightAngle);

    // 1. Broad translucent aerodynamic wind-slipstream envelope trailing behind the seed
    g.save();
    g.globalAlpha *= 0.32;
    g.beginPath();
    g.moveTo(R * 0.2, 0);
    g.bezierCurveTo(-tailLen * 0.28, -R * 1.15 * widthMul, -tailLen * 0.65, -R * 1.25 * widthMul - wave, -tailLen, -R * 0.45 * widthMul);
    g.quadraticCurveTo(-tailLen * 0.80, 0, -tailLen * 0.96, R * 0.48 * widthMul);
    g.bezierCurveTo(-tailLen * 0.62, R * 1.20 * widthMul - wave * 0.5, -tailLen * 0.26, R * 1.12 * widthMul, R * 0.2, 0);
    g.closePath();
    g.fillStyle = c.mint;
    g.fill();
    g.restore();

    // 2. Twin spiraling helical air tails weaving backward from the cyclone seed
    for (let sIdx = 0; sIdx < 2; sIdx++) {
      const phase = sIdx * Math.PI + u * 14 * rotMul;
      const tailFn = t => {
        const px = -R * 0.25 - t * tailLen;
        const amp = (2.5 + 8.5 * Math.pow(t, 0.75)) * scale * widthMul;
        const py = Math.sin(t * 7.2 - phase) * amp;
        return [px, py];
      };
      const tw = t => Math.max(0.18, (3.2 * (1 - 0.78 * t) * Math.sin(Math.PI * (0.06 + 0.90 * t))) * scale * widthMul);
      if (ink > 0) windRibbon(g, tailFn, t => tw(t) * 1.25, c.ink, 0.62, 18);
      windRibbon(g, tailFn, tw, sIdx === 0 ? c.jade : c.mint, 0.85, 18);
      windRibbon(g, tailFn, t => tw(t) * 0.52, c.aqua, 0.90, 18);
      windRibbon(g, tailFn, t => tw(t) * 0.22, c.white, 0.94, 18);
    }

    // Fine speed-streak slipstream filaments
    const streakCount = Math.max(2, Math.round(4 * trailMul));
    for (let i = 0; i < streakCount; i++) {
      const f = (rnd(i, seed + 19) + u * 2.6) % 1;
      const sx0 = -R * 0.4 - f * tailLen * 0.78;
      const sy0 = (rnd(i, seed + 23) - 0.5) * R * 1.5 * widthMul;
      const sl = (7 + 9 * rnd(i, seed + 27)) * scale * tailMul;
      strokePts(g, [[sx0, sy0], [sx0 - sl, sy0]], i % 2 === 0 ? c.white : c.aqua, Math.max(0.5, 0.85 * scale), 0.74 * (1 - f * 0.75));
    }

    // 3. Tight spinning emerald-white wind sphere (no main tornado yet!)
    g.save();
    g.scale(1, widthMul);

    // Outer emerald halo
    g.save();
    g.globalAlpha *= 0.34;
    g.fillStyle = c.jade;
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.2, R * 1.15), Math.max(0.2, R * 1.12), 0, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // Outlined dark-teal sphere base
    if (ink > 0) {
      g.save();
      g.strokeStyle = c.ink;
      g.lineWidth = Math.max(0.7, 1.35 * ink * scale);
      g.beginPath();
      g.ellipse(0, 0, Math.max(0.2, R * 0.96), Math.max(0.2, R * 0.94), 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
    g.save();
    g.globalAlpha *= 0.88;
    g.fillStyle = c.teal;
    g.beginPath();
    g.ellipse(0, 0, Math.max(0.2, R * 0.92), Math.max(0.2, R * 0.90), 0, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // 4 tight spinning spiral arms coiled inside the sphere
    for (let i = 0; i < 4; i++) {
      const baseA = (i * Math.PI * 0.5) + spin;
      const armFn = t => {
        const a = baseA + t * 2.15;
        const rr = R * (0.14 + 0.82 * easeOut(t));
        return [Math.cos(a) * rr, Math.sin(a) * rr * 0.96];
      };
      const aw = t => Math.max(0.2, R * 0.25 * Math.sin(Math.PI * (0.12 + 0.82 * t)));
      if (ink > 0) windRibbon(g, armFn, t => aw(t) * 1.18, c.ink, 0.72, 14);
      windRibbon(g, armFn, aw, i % 2 === 0 ? c.mint : c.jade, 0.94, 14);
      windRibbon(g, armFn, t => aw(t) * 0.58, c.aqua, 0.94, 14);
      windRibbon(g, armFn, t => aw(t) * 0.26, c.white, 0.96, 14);
    }

    // Outer razor crescent blades hugging the spinning seed
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3 + spin * 1.1;
      const rr = R * 0.96;
      drawCrescentBlade(
        g,
        Math.cos(a) * rr,
        Math.sin(a) * rr,
        R * 0.78,
        R * 0.20,
        a + Math.PI * 0.52,
        0.55,
        c,
        ink,
        0.90,
        i === 0
      );
    }

    // Blazing white-mint cyclone seed eye
    g.save();
    g.globalAlpha *= 0.88;
    g.fillStyle = c.pale;
    g.beginPath();
    g.ellipse(R * 0.08, 0, Math.max(0.2, R * 0.42), Math.max(0.2, R * 0.40), 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = c.core;
    g.beginPath();
    g.ellipse(R * 0.10, 0, Math.max(0.2, R * 0.24), Math.max(0.2, R * 0.24), 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    drawStar(g, R * 0.10, 0, R * 0.52, R * 0.52, c.core, 0.98);

    g.restore();

    // 4. Fluttering green leaves whipped along the cyclone seed & spiraling tail
    const leafCount = Math.max(2, Math.round((settings.particles ?? 18) * 0.30 * trailMul));
    for (let i = 0; i < leafCount; i++) {
      const f = (rnd(i, seed + 5) + u * 1.45) % 1;
      const lx = R * 0.2 - f * tailLen * 0.90;
      const side = i % 2 === 0 ? -1 : 1;
      const ly = side * (R * 0.55 + R * 0.85 * rnd(i, seed + 9)) * (0.45 + 0.55 * f) * widthMul;
      const ls = (0.46 + 0.28 * rnd(i, seed + 13)) * scale;
      drawLeaf(g, lx, ly, ls, side * 0.5 + u * 6 + i, c, 0.94 * (1 - f * 0.35), ink);
    }

    g.restore();
  }

  // Draw concentric swirling ground wind rings on y = 146 (sheet.png frames 1-7 & 11-12).
  function drawGroundWindRings(g, maxRx, spin, t, ringVis, dissipate, c, ink) {
    if (ringVis <= 0.01 || maxRx <= 1) return;
    const squash = 0.24;

    // Soft emerald-mint ground glow ellipse
    g.save();
    g.globalAlpha *= 0.28 * ringVis;
    g.fillStyle = c.jade;
    g.beginPath();
    g.ellipse(0, -1.5, Math.max(0.2, maxRx * 1.04), Math.max(0.2, maxRx * squash * 1.15), 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha /= 0.28;
    g.globalAlpha *= 0.36 * ringVis * (1 - dissipate * 0.7);
    g.fillStyle = c.mint;
    g.beginPath();
    g.ellipse(0, -1.5, Math.max(0.2, maxRx * 0.62), Math.max(0.2, maxRx * squash * 0.72), 0, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // 3 concentric broken swirling wind-ribbon rings
    const ringSpecs = [
      { rMul: 1.00, segs: 3, span: 1.55, thick: 2.3, col: c.jade, hi: c.aqua, speed: 1.0 },
      { rMul: 0.76, segs: 3, span: 1.75, thick: 2.0, col: c.mint, hi: c.pale, speed: 1.35 },
      { rMul: 0.50, segs: 2, span: 2.25, thick: 1.8, col: c.aqua, hi: c.white, speed: 1.7 },
    ];
    for (let rIdx = 0; rIdx < ringSpecs.length; rIdx++) {
      const rs = ringSpecs[rIdx];
      const rx = maxRx * rs.rMul * (1 + 0.10 * dissipate);
      const ry = rx * squash;
      const thick = rs.thick * (1 - 0.35 * dissipate);
      for (let k = 0; k < rs.segs; k++) {
        const a0 = spin * rs.speed + (k * Math.PI * 2) / rs.segs + rIdx * 0.7;
        const fn = f => {
          const a = a0 + f * rs.span;
          return [Math.cos(a) * rx, -1.5 + Math.sin(a) * ry];
        };
        const wFn = f => Math.max(0.18, thick * Math.sin(Math.PI * f));
        if (ink > 0 && dissipate < 0.75) {
          windRibbon(g, fn, f => wFn(f) * 1.24, c.ink, 0.55 * ringVis * (1 - dissipate), 14);
        }
        windRibbon(g, fn, wFn, rs.col, 0.86 * ringVis, 14);
        windRibbon(g, fn, f => wFn(f) * 0.45, rs.hi, 0.94 * ringVis, 14);
      }
    }

    // Center white-mint swirl glint on ground
    if (dissipate < 0.82) {
      const cAlpha = ringVis * (1 - dissipate / 0.82);
      g.save();
      g.globalAlpha *= 0.82 * cAlpha;
      g.fillStyle = c.pale;
      g.beginPath();
      g.ellipse(0, -1.5, Math.max(0.2, maxRx * 0.24), Math.max(0.2, maxRx * squash * 0.30), 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
      drawStar(g, 0, -1.5, maxRx * 0.22, maxRx * 0.11, c.core, 0.88 * cAlpha);
    }
  }

  // Jagged floor blast flare erupting around tornado base (sheet.png frames 7-10).
  function drawFloorBlastFlare(g, blastVis, baseR, t, shape, c, ink, seed) {
    if (blastVis <= 0.01) return;
    const flareR = (25 + 11 * Math.sin(Math.PI * clamp((t - 0.42) / 0.38))) * blastVis;
    const pulse = 0.92 + 0.08 * Math.sin(t * 28);

    g.save();
    g.globalAlpha *= blastVis;

    // 1. Outer jagged emerald-teal & mint blast spikes fanning out from floor core
    for (let layer = 0; layer < 3; layer++) {
      const lenScale = (layer === 0 ? 1.05 : layer === 1 ? 0.82 : 0.55) * pulse;
      const col = layer === 0 ? c.jade : layer === 1 ? c.aqua : c.white;
      const pts = [[-flareR * lenScale * 1.08, 0]];
      for (let i = 0; i < shape.blastSpikes.length; i++) {
        const [ang, lMul, wMul, tier] = shape.blastSpikes[i];
        const jitter = 0.90 + 0.20 * rnd(i + layer * 13, seed + Math.floor(t * 14));
        const rTip = flareR * lMul * lenScale * jitter * (layer === 2 && tier === 0 ? 0.78 : 1.0);
        const rValley = flareR * 0.34 * lenScale * wMul;
        const tx = Math.cos(ang) * rTip;
        const ty = Math.sin(ang) * rTip * 0.74 - 1.0;
        pts.push([tx, ty]);
        if (i < shape.blastSpikes.length - 1) {
          const nextAng = shape.blastSpikes[i + 1][0];
          const midAng = (ang + nextAng) * 0.5;
          pts.push([Math.cos(midAng) * rValley, Math.sin(midAng) * rValley * 0.62 - 1.0]);
        }
      }
      pts.push([flareR * lenScale * 1.08, 0]);

      if (layer === 0 && ink > 0) {
        strokePts(g, pts, c.ink, Math.max(0.75, 1.25 * ink), 0.82, true, 'miter');
      }
      poly(g, pts, col, layer === 0 ? 0.92 : layer === 1 ? 0.90 : 0.96);
    }

    // 2. Blazing white-mint half-ellipse impact core at ground base
    g.save();
    g.globalAlpha *= 0.88;
    g.fillStyle = c.pale;
    g.beginPath();
    g.ellipse(0, -1.2, Math.max(0.2, flareR * 0.52), Math.max(0.2, flareR * 0.28), 0, Math.PI, Math.PI * 2);
    g.fill();
    g.fillStyle = c.core;
    g.beginPath();
    g.ellipse(0, -0.6, Math.max(0.2, flareR * 0.32), Math.max(0.2, flareR * 0.17), 0, Math.PI, Math.PI * 2);
    g.fill();
    g.restore();

    g.restore();
  }

  // Main Emerald Gale Tornado erupting on ground y=146 centered at scene.main.x and sweeping across targets.
  function impact(g, { x, y, u, scale, settings, geometry: shape, material: c, scene, targets }) {
    const t = u / Math.max(0.05, settings.impactDuration ?? 1);
    if (t < 0 || t >= 1) return;

    const groundY = 146;
    const main = scene?.main ?? targets?.[0] ?? { slot: 2, x: x || 240, y: y || 120, ward: false, width: 26 };
    const list = targets && targets.length ? targets : [main];
    const centerX = main.x;

    const impSize = scale * (settings.impact ?? 1);
    const widthMul = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const seed = settings.seed ?? 42;
    const rotMul = settings.rotation ?? 1;
    const alpha = settings.alpha ?? 1;

    // Phase envelopes matched to sheet.png (frames 1..12)
    const ringAppear = easeOut(clamp(t / 0.12));
    const funnelRise = easeOut(clamp((t - 0.01) / 0.24));
    const bodyAppear = ease(clamp((t - 0.04) / 0.18));
    const bodyDissolve = ease(clamp((t - 0.62) / 0.18));
    const bodySolid = bodyAppear * (1 - bodyDissolve);
    const ribbonVis = easeOut(clamp((t - 0.03) / 0.14)) * (1 - ease(clamp((t - 0.72) / 0.22)));
    const blastVis = easeOut(clamp((t - 0.42) / 0.14)) * (1 - ease(clamp((t - 0.68) / 0.16)));
    const dissipate = ease(clamp((t - 0.70) / 0.30));
    const globalFade = 1 - ease(clamp((t - 0.80) / 0.20));

    const spin = -t * 11.5 * rotMul;
    const H = (18 + 62 * funnelRise) * (1 + 0.05 * Math.sin(t * Math.PI));
    const baseR = 4.5 + 3.5 * funnelRise;
    const topR = 13 + 23 * funnelRise * (1 + 0.12 * dissipate);
    const swayAmp = mix(9.5, 3.2, ease(clamp((t - 0.16) / 0.30))) + 5.0 * dissipate;

    // Parametric tornado spine & radius at height fraction h in [0..1]
    const cxAt = h => swayAmp * Math.sin(h * Math.PI * 1.65 - spin * 0.42) * Math.sin(Math.PI * Math.pow(h, 0.75));
    const rAt = h => baseR + (topR - baseR) * Math.pow(h, 1.25);

    g.save();
    g.globalAlpha *= alpha;

    // 1. Sweeping horizontal gale skirts reaching adjacent target slots on the floor
    if (list.length > 1 && t < 0.84) {
      const minX = Math.min(...list.map(a => a.x));
      const maxX = Math.max(...list.map(a => a.x));
      const sweepVis = easeOut(clamp((t - 0.08) / 0.20)) * (1 - ease(clamp((t - 0.56) / 0.28)));
      if (sweepVis > 0.02) {
        for (const [edgeX, dir] of [[minX - 10 * impSize, -1], [maxX + 10 * impSize, 1]]) {
          const span = Math.abs(edgeX - centerX);
          if (span < 8) continue;
          const fn = f => [
            mix(centerX, edgeX, f),
            groundY - Math.pow(f, 1.7) * 9 * impSize - 1.5,
          ];
          const wFn = f => Math.max(0.2, 2.8 * impSize * Math.sin(Math.PI * (0.05 + 0.90 * f)) * (1 - 0.35 * f));
          if (ink > 0) windRibbon(g, fn, f => wFn(f) * 1.22, c.ink, 0.55 * sweepVis, 14);
          windRibbon(g, fn, wFn, c.mint, 0.78 * sweepVis, 14);
          windRibbon(g, fn, f => wFn(f) * 0.45, c.white, 0.88 * sweepVis, 14);
        }
      }
    }

    // 2. Main Emerald Gale Tornado centered at (scene.main.x, groundY)
    g.save();
    g.translate(centerX, groundY);
    g.scale(impSize * widthMul, impSize);
    g.globalAlpha *= globalFade;

    // 2a. Ground wind rings (strong in frames 1-7, lingering softly in frames 11-12)
    const groundRingRx = (26 + 14 * easeOut(clamp(t / 0.45))) * ringAppear;
    const ringAlpha = ringAppear * (1 - 0.35 * blastVis) * (1 - 0.45 * dissipate);
    drawGroundWindRings(g, groundRingRx, spin * 1.15, t, ringAlpha, dissipate, c, ink);

    // Precompute orbiting leaves so back leaves render behind the funnel and front leaves in front
    const leafCount = Math.min(
      shape.orbitLeaves.length,
      Math.max(4, Math.round((settings.particles ?? 18) * 0.62))
    );
    const backLeaves = [];
    const frontLeaves = [];
    for (let i = 0; i < leafCount; i++) {
      const [hFrac, phase, rMul, lSize, spinMul] = shape.orbitLeaves[i];
      const appearL = easeOut(clamp((t - i * 0.015) / 0.16));
      if (appearL <= 0.02) continue;
      const orbAng = phase + spin * 0.82 * spinMul + (rnd(i, seed + 17) - 0.5) * 0.35;
      const hCur = clamp(hFrac * (0.35 + 0.72 * funnelRise) + dissipate * (0.14 * (i % 2 === 0 ? 1 : -1)));
      const rad = (rAt(hCur) * rMul + 6) * (1 + 0.55 * dissipate);
      const lx = cxAt(hCur) + Math.cos(orbAng) * rad;
      const ly = -hCur * H + Math.sin(orbAng) * rad * 0.24 - 2;
      const depth = Math.sin(orbAng);
      const item = {
        x: lx,
        y: ly,
        s: lSize * (0.85 + 0.25 * depth) * appearL * (1 - 0.25 * dissipate),
        rot: orbAng + t * 8 * spinMul + i,
        alpha: (0.78 + 0.22 * depth) * appearL * (1 - 0.35 * dissipate),
      };
      if (depth < 0) backLeaves.push(item);
      else frontLeaves.push(item);
    }

    for (const lf of backLeaves) {
      drawLeaf(g, lf.x, lf.y, lf.s, lf.rot, c, lf.alpha, ink);
    }

    // Helper for helical tornado ribbons (back-facing or front-facing passes)
    const drawHelixPasses = (frontPass) => {
      if (ribbonVis <= 0.01) return;
      const armCount = 4;
      const turns = 1.65;
      const steps = 28;
      for (let k = 0; k < armCount; k++) {
        const baseTheta = (k * Math.PI * 2) / armCount + spin;
        let seg = [];
        const flushSeg = () => {
          if (seg.length < 4) {
            seg = [];
            return;
          }
          const segFn = f => {
            const idx = clamp(f * (seg.length - 1), 0, seg.length - 1);
            const i0 = Math.floor(idx);
            const i1 = Math.min(seg.length - 1, i0 + 1);
            const fr = idx - i0;
            return [mix(seg[i0].x, seg[i1].x, fr), mix(seg[i0].y, seg[i1].y, fr)];
          };
          const avgH = seg[Math.floor(seg.length / 2)].h;
          const baseW = (1.6 + 2.4 * avgH) * (0.65 + 0.35 * funnelRise) * (1 - 0.35 * dissipate);
          const wFn = f => Math.max(0.15, baseW * Math.sin(Math.PI * f));
          const subSteps = Math.min(20, Math.max(8, seg.length));
          if (frontPass) {
            if (ink > 0 && bodySolid > 0.1) {
              windRibbon(g, segFn, f => wFn(f) * 1.24, c.ink, 0.58 * ribbonVis * bodySolid, subSteps);
            }
            windRibbon(g, segFn, f => wFn(f) * 1.05, c.mint, 0.82 * ribbonVis, subSteps);
            windRibbon(g, segFn, f => wFn(f) * 0.68, c.aqua, 0.92 * ribbonVis, subSteps);
            windRibbon(g, segFn, f => wFn(f) * 0.32, c.white, 0.96 * ribbonVis, subSteps);
          } else {
            windRibbon(g, segFn, f => wFn(f) * 0.92, c.deep, 0.55 * ribbonVis, subSteps);
            windRibbon(g, segFn, f => wFn(f) * 0.45, c.teal, 0.48 * ribbonVis, subSteps);
          }
          seg = [];
        };

        for (let i = 0; i <= steps; i++) {
          const h = i / steps;
          const theta = baseTheta - h * turns * Math.PI * 2;
          const sVal = Math.sin(theta);
          const isFront = sVal >= -0.05;
          if (isFront === frontPass) {
            const rr = rAt(h) * (frontPass ? 1.02 : 0.94);
            const px = cxAt(h) + Math.cos(theta) * rr;
            const py = -h * H + sVal * rr * 0.24;
            seg.push({ x: px, y: py, h });
          } else {
            flushSeg();
          }
        }
        flushSeg();
      }
    };

    // 2b. Back-side helical wind ribbons behind the funnel body
    drawHelixPasses(false);

    // 2c. Emerging spiral tendrils (early onset transitioning rapidly into full funnel)
    const tendrilVis = easeOut(clamp((t - 0.01) / 0.10)) * (1 - ease(clamp((t - 0.20) / 0.12)));
    if (tendrilVis > 0.02) {
      for (let i = 0; i < 3; i++) {
        const phase = (i * Math.PI * 2) / 3 + spin * 0.85;
        const tFn = h => {
          const ang = phase - h * 5.2;
          const rr = rAt(h) * (0.7 + 0.3 * h);
          return [cxAt(h) + Math.cos(ang) * rr, -h * H * 0.88 + Math.sin(ang) * rr * 0.24];
        };
        const tw = h => Math.max(0.18, (2.2 + 1.8 * h) * Math.sin(Math.PI * (0.08 + 0.84 * h)) * tendrilVis);
        windRibbon(g, tFn, tw, c.mint, 0.84 * tendrilVis, 18);
        windRibbon(g, tFn, h => tw(h) * 0.44, c.white, 0.92 * tendrilVis, 18);
      }
    }

    // 2d. Twisting Emerald/Mint/Aqua Funnel Body (open, feathered top — no flat solid lid)
    if (bodySolid > 0.02) {
      const steps = 18;
      const leftWall = [];
      const rightWall = [];
      for (let i = 0; i <= steps; i++) {
        const h = i / steps;
        const cx = cxAt(h);
        // Taper upper rim slightly inward above h=0.84 so the crown swirls open naturally
        const topPinch = h > 0.84 ? 1 - 0.14 * ((h - 0.84) / 0.16) : 1;
        const rr = rAt(h) * topPinch;
        leftWall.push([cx - rr, -h * H]);
        rightWall.push([cx + rr, -h * H]);
      }
      g.save();
      g.globalAlpha *= bodySolid;

      // Crisp dark forest-teal ink contour along lower/mid funnel walls (fading out before upper crown)
      if (ink > 0) {
        const inkWallEnd = Math.floor(steps * 0.72);
        strokePts(g, leftWall.slice(0, inkWallEnd), c.ink, Math.max(0.75, 1.25 * ink), 0.58, false);
        strokePts(g, rightWall.slice(0, inkWallEnd), c.ink, Math.max(0.75, 1.25 * ink), 0.58, false);
      }

      // Horizontal emerald-mint-jade directional shading gradient (with feathered top opacity)
      const bodyGrad = g.createLinearGradient(-topR, -H * 0.5, topR, -H * 0.5);
      bodyGrad.addColorStop(0.0, c.teal);
      bodyGrad.addColorStop(0.28, c.mint);
      bodyGrad.addColorStop(0.54, c.aqua);
      bodyGrad.addColorStop(0.80, c.jade);
      bodyGrad.addColorStop(1.0, c.deep);

      // Draw stacked funnel slices so opacity feathers smoothly into mist at the top (no hard lid)
      for (let i = 0; i < steps; i++) {
        const h0 = i / steps;
        const h1 = (i + 1) / steps;
        const topFade = 1 - ease(clamp((h0 - 0.58) / 0.38));
        if (topFade <= 0.01) continue;
        const [lx0, y0] = leftWall[i];
        const [rx0] = rightWall[i];
        const [lx1, y1] = leftWall[i + 1];
        const [rx1] = rightWall[i + 1];
        g.save();
        g.globalAlpha *= 0.82 * topFade;
        g.beginPath();
        g.moveTo(lx0, y0 + 0.35);
        g.lineTo(lx1, y1 - 0.35);
        g.lineTo(rx1, y1 - 0.35);
        g.lineTo(rx0, y0 + 0.35);
        g.closePath();
        g.fillStyle = bodyGrad;
        g.fill();
        if (h0 < 0.45) {
          const stemBoost = 1 - h0 / 0.45;
          g.globalAlpha *= 0.42 * stemBoost;
          g.fillStyle = c.pale;
          g.fill();
        }
        g.restore();
      }

      g.restore();
    }

    // 2e. Front-side crisp spiral air ribbons wrapping up the funnel (frames 4-10)
    drawHelixPasses(true);

    // 2f. Open, airy swirling storm crown canopy (overlapping translucent spiral ribbons, no solid lid)
    const crownVis = ease(clamp((t - 0.10) / 0.16)) * (1 - ease(clamp((t - 0.68) / 0.18)));
    if (crownVis > 0.02) {
      const topCx = cxAt(1);
      const topY = -H * 0.94;
      const cRx = topR * 1.10;
      const cRy = topR * 0.32;

      g.save();
      g.globalAlpha *= crownVis;

      // Outer airy misty emerald-mint swirl ribbons framing the open top canopy
      for (let tier = 0; tier < 2; tier++) {
        const yOff = tier === 0 ? 2.5 : -3.5;
        const rMul = tier === 0 ? 1.04 : 0.88;
        const count = tier === 0 ? 3 : 4;
        for (let i = 0; i < count; i++) {
          const a0 = spin * (tier === 0 ? 0.85 : 1.12) + (i * Math.PI * 2) / count + tier * 0.55;
          const arcSpan = tier === 0 ? 2.15 : 1.75;
          const arcFn = f => {
            const a = a0 + f * arcSpan;
            const flare = 0.90 + 0.14 * Math.sin(Math.PI * f);
            return [
              topCx + Math.cos(a) * cRx * rMul * flare,
              topY + yOff + Math.sin(a) * cRy * (0.95 + 0.20 * tier) - f * 2.5,
            ];
          };
          const cw = f => Math.max(0.18, (tier === 0 ? 3.8 : 2.9) * Math.sin(Math.PI * f) * (0.65 + 0.35 * funnelRise));
          windRibbon(g, arcFn, f => cw(f) * 1.45, tier === 0 ? c.teal : c.jade, 0.30, 16);
          windRibbon(g, arcFn, cw, tier === 0 ? c.mint : c.aqua, 0.66, 16);
          windRibbon(g, arcFn, f => cw(f) * 0.44, tier === 0 ? c.pale : c.white, 0.84, 16);
        }
      }

      g.restore();
    }

    // 2g. Jagged floor blast flare at base (sheet.png frames 7-10)
    drawFloorBlastFlare(g, blastVis, baseR, t, shape, c, ink, seed);

    // 2h. Clean dissipation into drifting wind arcs & fading wisps (u = 0.72..1.0, frames 11-12)
    if (t > 0.66) {
      const arcPhase = clamp((t - 0.66) / 0.34);
      const arcAlpha = easeOut(clamp(arcPhase / 0.25)) * (1 - ease(clamp((arcPhase - 0.35) / 0.65)));
      if (arcAlpha > 0.01) {
        for (let i = 0; i < shape.dissipateArcs.length; i++) {
          const [xOff, y0, y1, rx, ry, a0, a1, thick] = shape.dissipateArcs[i];
          const drift = arcPhase * 12;
          const yc = mix(y0, y1, arcPhase) - drift * 0.35;
          const fn = f => {
            const a = mix(a0, a1, f) + arcPhase * 0.45 * (i % 2 === 0 ? 1 : -1);
            return [xOff + Math.cos(a) * (rx + drift * 0.4), yc + Math.sin(a) * ry];
          };
          const wFn = f => Math.max(0.15, thick * Math.sin(Math.PI * f) * (1 - arcPhase * 0.55));
          windRibbon(g, fn, wFn, i % 2 === 0 ? c.mint : c.aqua, 0.78 * arcAlpha, 14);
          windRibbon(g, fn, f => wFn(f) * 0.42, c.white, 0.84 * arcAlpha, 14);
        }
      }
    }

    // 2i. Front-side orbiting green leaves
    for (const lf of frontLeaves) {
      drawLeaf(g, lf.x, lf.y, lf.s, lf.rot, c, lf.alpha, ink);
    }

    g.restore(); // end tornado local transform

    // 3. Per-target wind hit or purple ward ring across all targeted slots
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      const delay = a === main ? 0.0 : 0.12;
      if (t < delay) continue;
      const localT = clamp((t - delay) / Math.max(0.25, 1 - delay));
      const contactX = scene?.contact ? scene.contact(a) : (a.x - (a.ward ? (a.width ?? 26) / 2 - 3 : 0));
      if (a.ward) {
        drawWardRing(g, contactX, a.y, localT, impSize, c, 0.96);
      } else {
        drawTargetWindHit(g, a.x, groundY, a.y, localT, impSize, a === main, c, ink, widthMul);
      }
    }

    g.restore();
  }

  registerVfxOverride('wind_storm', { geometry, material, casting, projectile, impact });
})();
