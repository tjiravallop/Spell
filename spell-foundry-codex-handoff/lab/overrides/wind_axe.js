// wind_axe — independent authoring entry. No reference raster access.
// Procedural Canvas 2D implementation authored from lab/references/wind_axe/sheet.png.
(() => {
  const material = {
    ink: '#123631',
    deep: '#1d4f46',
    teal: '#2d7564',
    jade: '#43947c',
    mint: '#68c2a5',
    aqua: '#9be8cc',
    pale: '#d2faea',
    white: '#f2fff9',
    goldCore: '#e8f59a',
    leafMid: '#85c74e',
    leafLight: '#ccf086',
    leafVein: '#ebfac0',
  };

  const geometry = {
    leftBlade: [
      [-3, -6], [-10, -11], [-16, -15], [-19, -9], [-20, 0], [-19, 9], [-16, 15], [-10, 11], [-3, 6],
    ],
    rightBlade: [
      [3, -6], [10, -11], [16, -15], [19, -9], [20, 0], [19, 9], [16, 15], [10, 11], [3, 6],
    ],
    leftEdge: [
      [-13, -13], [-16, -15], [-19, -9], [-20, 0], [-19, 9], [-16, 15], [-13, 13], [-15, 7], [-16, 0], [-15, -7],
    ],
    rightEdge: [
      [13, -13], [16, -15], [19, -9], [20, 0], [19, 9], [16, 15], [13, 13], [15, 7], [16, 0], [15, -7],
    ],
    coreDiamond: [[0, -7], [5, 0], [0, 7], [-5, 0]],
    leaves: [
      [-24, 28, 0.90, 0.3], [-16, 46, 1.0, 1.2], [-8, 36, 0.78, 2.1],
      [7, 50, 1.05, 0.7], [15, 40, 0.90, 2.5], [25, 44, 0.82, 1.6],
      [30, 22, 0.72, 2.9], [-30, 19, 0.68, 0.8], [20, 24, 0.76, 1.9],
    ],
  };

  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const ease = n => { const t = clamp(n); return t * t * (3 - 2 * t); };
  const rnd = (a, b = 0) => {
    const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };

  function poly(g, pts, fill, alpha = 1) {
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
    g.save();
    g.globalAlpha *= alpha;
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) g.moveTo(pts[i][0], pts[i][1]);
      else g.lineTo(pts[i][0], pts[i][1]);
    }
    if (closed) g.closePath();
    g.lineJoin = 'miter';
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
    g.restore();
  }

  function drawLeaf(g, x, y, s, angle, c) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(s, s);
    g.beginPath();
    g.moveTo(-5, 0);
    g.quadraticCurveTo(0, -4.5, 5.5, -0.5);
    g.quadraticCurveTo(1.5, 3.8, -5, 0);
    g.closePath();
    g.fillStyle = c.leafMid;
    g.fill();
    g.beginPath();
    g.moveTo(-5, 0);
    g.quadraticCurveTo(0, -4.5, 5.5, -0.5);
    g.lineTo(0, 0);
    g.closePath();
    g.fillStyle = c.leafLight;
    g.fill();
    strokePts(g, [[-4, 0], [4.5, -0.5]], c.leafVein, 0.5, 0.9);
    g.restore();
  }

  function drawAxe(g, shape, c, ink = 1) {
    // Handle
    const shaft = [[-2.2, -13], [0, -16], [2.2, -13], [2.0, 29], [0, 33], [-2.0, 29]];
    if (ink > 0) strokePts(g, shaft, c.ink, Math.max(0.9, ink * 1.4), 1, true);
    poly(g, shaft, c.deep);
    poly(g, [[-1.2, -13], [0.4, -15], [0.8, 29], [-1.0, 29]], c.jade);
    g.fillStyle = c.pale;
    g.fillRect(-0.5, -10, 1, 38);
    // Pommel gem
    poly(g, [[0, 27], [2.8, 30], [0, 33.5], [-2.8, 30]], c.aqua);
    poly(g, [[0, 28.5], [1.4, 30], [0, 31.8], [-1.4, 30]], c.white);

    // Crescent blades
    for (const [bladePts, edgePts, dir] of [
      [shape.leftBlade, shape.leftEdge, -1],
      [shape.rightBlade, shape.rightEdge, 1],
    ]) {
      if (ink > 0) strokePts(g, bladePts, c.ink, Math.max(1.0, ink * 1.6), 1, true);
      poly(g, bladePts, c.teal);
      poly(g, [[dir * 4, -4], [dir * 12, -9], [dir * 14, 0], [dir * 12, 9], [dir * 4, 4]], c.jade);
      poly(g, [[dir * 5, -2], [dir * 11, -5], [dir * 12, 0], [dir * 11, 5], [dir * 5, 2]], c.mint);
      poly(g, edgePts, c.pale);
      strokePts(g, edgePts.slice(1, 7), c.white, 0.9, 0.95);
    }

    // Center hub & luminous core diamond
    const hub = [[0, -9], [6, -3], [6, 3], [0, 9], [-6, 3], [-6, -3]];
    if (ink > 0) strokePts(g, hub, c.ink, Math.max(0.9, ink * 1.4), 1, true);
    poly(g, hub, c.jade);
    poly(g, shape.coreDiamond, c.aqua);
    poly(g, [[0, -4.5], [3, 0], [0, 4.5], [-3, 0]], c.goldCore);
    poly(g, [[0, -2.2], [1.6, 0], [0, 2.2], [-1.6, 0]], c.white);
  }

  function seal(g, radius, opacity, c) {
    if (radius <= 0.5 || opacity <= 0.01) return;
    g.save();
    g.globalAlpha *= opacity;
    g.fillStyle = c.jade;
    g.globalAlpha *= 0.20;
    g.beginPath();
    g.ellipse(0, 0, radius, radius * 0.23, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha /= 0.20;
    g.strokeStyle = c.aqua;
    g.lineWidth = 0.95;
    g.beginPath();
    g.ellipse(0, 0, radius, radius * 0.23, 0, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = c.pale;
    g.lineWidth = 0.65;
    g.beginPath();
    g.ellipse(0, 0, radius * 0.76, radius * 0.16, 0, 0, Math.PI * 2);
    g.stroke();
    for (let i = 0; i < 14; i++) {
      const a = i * Math.PI / 7;
      g.fillStyle = i % 2 === 0 ? c.white : c.aqua;
      g.fillRect(Math.round(Math.cos(a) * radius * 0.87), Math.round(Math.sin(a) * radius * 0.19), 2, 1);
    }
    poly(g, [[-7, 0], [0, -2.4], [7, 0], [0, 2.4]], c.white);
    g.restore();
  }

  function windRibbon(g, fn, widthFn, color, alpha = 1, steps = 26) {
    const left = [];
    const right = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const [x, y] = fn(t);
      const [nx, ny] = fn(Math.min(1, t + 0.005));
      const ang = Math.atan2(ny - y, nx - x) + Math.PI / 2;
      const w = widthFn(t);
      left.push([x + Math.cos(ang) * w, y + Math.sin(ang) * w]);
      right.push([x - Math.cos(ang) * w, y - Math.sin(ang) * w]);
    }
    poly(g, left.concat(right.reverse()), color, alpha);
  }

  function casting(g, { x, y, u, scale, settings, geometry: shape, material: c, start }) {
    if (u <= 0) return;
    const groundY = (start?.y ?? y) + 26;
    const gx = start?.x ?? x;
    const sigil = ease(u * 4);
    const rise = ease((u - 0.22) / 0.68);
    const length = settings.length ?? 1;
    const width = settings.width ?? 1;
    const ink = settings.ink ?? 1;

    g.translate(gx, groundY);
    g.scale(scale, scale);

    // 1. Ground seal
    seal(g, Math.max(1, 24 * sigil), sigil, c);

    // 2. Double-spiral translucent wind ribbons
    const H = 68 * ease(u);
    const swayA = t => [Math.sin(t * 6.5 - u * 4.2) * (7 + 16 * Math.sin(Math.PI * t)) * sigil, -H * t];
    const swayB = t => [Math.sin(t * 6.5 - u * 4.2 + Math.PI) * (6 + 14 * Math.sin(Math.PI * t)) * sigil, -H * t];
    const wFn = t => Math.max(0.1, 5.0 * Math.sin(Math.PI * t) * sigil);

    windRibbon(g, swayA, t => wFn(t) * 1.45, c.mint, 0.24 * sigil);
    windRibbon(g, swayA, wFn, c.aqua, 0.50 * sigil);
    windRibbon(g, swayA, t => wFn(t) * 0.35, c.white, 0.80 * sigil);
    windRibbon(g, swayB, t => wFn(t) * 1.2, c.jade, 0.20 * sigil);
    windRibbon(g, swayB, t => wFn(t) * 0.45, c.pale, 0.64 * sigil);

    // 3. Rising double-headed Wind Battle Axe
    if (rise > 0.02) {
      g.save();
      g.translate(0, -34 * length * rise);
      g.scale(width * (0.45 + 0.55 * rise), length * (0.45 + 0.55 * rise));
      drawAxe(g, shape, c, ink);
      g.restore();
    }

    // 4. Swirling green leaves
    for (let i = 0; i < 7; i++) {
      const ang = i * 2.1 + u * 5.0;
      const lx = Math.cos(ang) * (10 + 15 * rnd(i, 6)) * sigil;
      const ly = -7 - rnd(i, 11) * 56 * ease(u);
      drawLeaf(g, lx, ly, (0.45 + 0.30 * rnd(i, 9)) * sigil, ang * 0.8, c);
    }
  }

  function projectile(g, { x, y, u, scale, settings, geometry: shape, material: c }) {
    const length = settings.length ?? 1;
    const width = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const rot = u * Math.PI * 4.5 * (settings.rotation ?? 1);
    const tail = 50 + ease(u) * 22;
    const wave = Math.sin(u * 14) * 2.2;

    g.translate(x, y);
    g.scale(scale * length, scale * width);

    // 1. Broad translucent wind wake behind spinning axe
    poly(g, [
      [-4, -8], [-tail * 0.44, -15 - wave], [-tail, -7], [-tail * 0.78, 0],
      [-tail * 0.94, 9 + wave], [-tail * 0.42, 14], [-4, 8],
    ], c.teal, 0.38);
    poly(g, [
      [-4, -5], [-tail * 0.42, -10 - wave * 0.6], [-tail * 0.76, -2],
      [-tail * 0.62, 1], [-tail * 0.75, 8], [-tail * 0.38, 9], [-4, 5],
    ], c.aqua, 0.52);
    poly(g, [[-4, -2.5], [-tail * 0.46, -4.5], [-tail * 0.62, 0], [-tail * 0.42, 4.5], [-4, 2.5]], c.white, 0.82);

    // 2. Spinning wind-slash arc around the axe
    g.save();
    g.rotate(rot);
    g.strokeStyle = c.aqua;
    g.lineWidth = 2.2;
    g.globalAlpha *= 0.72;
    g.beginPath();
    g.arc(0, 0, 22, -0.9, 1.9);
    g.stroke();
    g.strokeStyle = c.white;
    g.lineWidth = 1.0;
    g.beginPath();
    g.arc(0, 0, 21, -0.5, 1.4);
    g.stroke();
    g.restore();

    // 3. Spinning Wind Battle Axe
    g.save();
    g.rotate(rot);
    drawAxe(g, shape, c, ink);
    g.restore();

    // 4. Fluttering green leaves
    const n = Math.max(2, Math.round(6 * (settings.trail ?? 1)));
    const seed = settings.seed ?? 42;
    for (let i = 0; i < n; i++) {
      const f = (rnd(i, seed + 5) + u * 1.1) % 1;
      const lx = -14 - f * tail * 0.95;
      const ly = (rnd(i, seed + 11) - 0.5) * 26;
      drawLeaf(g, lx, ly, 0.48 + 0.30 * rnd(i, seed + 14), u * 4 + i, c);
    }
  }

  function impact(g, { x, y, u, scale, settings, geometry: shape, material: c, targets }) {
    if (u < 0 || u >= 1) return;
    const target = targets?.[0];
    if (target?.ward) {
      const WC = ['#37235f', '#654292', '#a77bd4', '#e7d5ff', '#fff'];
      g.save();
      g.translate(x, y);
      g.scale(scale, scale);
      g.globalAlpha *= 1 - u;
      const r = 6 + 18 * u;
      g.strokeStyle = WC[3];
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(0, 0, r * 0.42, r, 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();
      return;
    }

    const groundY = 146;
    const grow = ease(u / 0.24);
    const collapse = ease((u - 0.50) / 0.46);
    const fade = 1 - ease((u - 0.66) / 0.34);
    const size = scale * (settings.impact ?? 1);
    const ink = settings.ink ?? 1;
    const R = 33 * grow * (1 + 0.18 * collapse);
    const H = 56 * grow * (1 - 0.72 * collapse);

    g.translate(x, groundY);
    g.scale(size, size);
    g.save();
    g.globalAlpha *= fade;

    // 1. Ground wind-ring seal
    seal(g, Math.max(4, R), fade * 0.88, c);

    // 2. Low swirling mist/wind dome during dissipation (u > 0.32)
    if (u > 0.28) {
      const dom = ease((u - 0.28) / 0.72);
      const domFade = Math.sin(Math.PI * dom) * 0.42;
      g.save();
      g.globalAlpha *= domFade;
      g.fillStyle = c.mint;
      g.beginPath();
      g.ellipse(0, -8 * (1 - 0.4 * dom), R * 0.92, 12 * (1 - 0.3 * dom), 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    // 3. Upward-curling cyclone wind ribbons around impact
    if (H > 2) {
      for (const dir of [-1, 1]) {
        const fn = t => [dir * Math.sin(t * 4.2 + u * 3.2) * (10 + 20 * t) * grow, -H * (0.12 + 0.88 * t)];
        const wFn = t => Math.max(0.2, 4.4 * Math.sin(Math.PI * t) * (1 - collapse * 0.5));
        windRibbon(g, fn, t => wFn(t) * 1.4, c.mint, 0.28);
        windRibbon(g, fn, wFn, c.aqua, 0.54);
        windRibbon(g, fn, t => wFn(t) * 0.32, c.white, 0.82);
      }

      // Kicked-up small turf/pebbles at base
      if (u < 0.72) {
        for (let i = 0; i < 6; i++) {
          const px = (i - 2.5) * R * 0.26;
          const py = -2 - Math.abs(Math.sin(i * 1.9)) * 5 * grow * (1 - collapse);
          poly(g, [[px - 2, py], [px - 1, py - 2.2], [px + 2, py - 1.8], [px + 2.2, py + 0.5]], c.deep, 0.85);
        }
      }
    }

    // 4. Embedded slamming Wind Axe (tilted cleave angle)
    if (u < 0.76) {
      const axeAlpha = u > 0.54 ? 1 - (u - 0.54) / 0.22 : 1;
      g.save();
      g.globalAlpha *= axeAlpha;
      g.translate(0, -14 * (1 - 0.3 * ease(u)));
      g.rotate(-0.34);
      drawAxe(g, shape, c, ink);
      if (u < 0.55) {
        g.strokeStyle = c.aqua;
        g.lineWidth = 2.4;
        g.beginPath();
        g.arc(0, 0, 26 * grow, -1.6, 0.7);
        g.stroke();
        g.strokeStyle = c.white;
        g.lineWidth = 1.1;
        g.beginPath();
        g.arc(0, 0, 25 * grow, -1.3, 0.4);
        g.stroke();
      }
      g.restore();
    }

    // 5. Flying green leaves
    const count = Math.min(shape.leaves.length, Math.max(3, Math.round((settings.particles ?? 18) * 0.5)));
    for (let i = 0; i < count; i++) {
      const [dx, peakY, ls, rot] = shape.leaves[i];
      const t = clamp(u * 1.18);
      const lx = dx * ease(t * 1.28);
      const ly = -peakY * 4 * t * (1 - t);
      if (ly <= 2) {
        drawLeaf(g, lx, ly, ls * 0.56, rot + u * 4, c);
      }
    }

    // 6. Initial vertical cleave flash
    if (u < 0.16) {
      poly(g, [[-3, 0], [-1, -56], [0, -64], [1, -56], [3, 0]], c.white, 1 - u / 0.16);
    }

    g.restore();
  }

  registerVfxOverride('wind_axe', { geometry, material, casting, projectile, impact });
})();
