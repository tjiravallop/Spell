// wind_spear — independent authoring entry. No reference raster access.
// Procedural Canvas 2D implementation authored from lab/references/wind_spear/sheet.webp.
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
    leafDark: '#5b9636',
    leafMid: '#85c74e',
    leafLight: '#ccf086',
    leafVein: '#ebfac0',
  };

  const geometry = {
    // Sleek aerodynamic spearhead with swept-back winged guard barbs.
    blade: [
      [0, 0], [-12, -4.5], [-20, -8.5], [-23, -5.5], [-29, -10.5], [-26, -4.0], [-32, -3.2],
      [-28, 0], [-32, 3.2], [-26, 4.0], [-29, 10.5], [-23, 5.5], [-20, 8.5], [-12, 4.5],
    ],
    upper: [[0, 0], [-12, -4.5], [-20, -8.5], [-23, -4.5], [-25, -2.0], [-17, -0.8]],
    lower: [[0, 0], [-12, 4.5], [-20, 8.5], [-23, 4.5], [-25, 2.0], [-17, 0.8]],
    inset: [[-9, 0], [-18, -3.5], [-24, -2.5], [-22, 0], [-24, 2.5], [-18, 3.5]],
    core: [[-8, 0], [-15, -2.2], [-21, 0], [-15, 2.2]],
    // Leaf positions for impact scatter [angle, dist, scale, rotOffset].
    leaves: [
      [-1.1, 24, 0.90, 0.3], [-0.5, 36, 1.05, 1.4], [0.2, 44, 0.85, 2.1],
      [0.8, 32, 0.95, 0.8], [1.3, 22, 0.78, 2.7], [-0.8, 46, 0.80, 1.9],
      [0.5, 26, 0.75, 3.1], [-1.4, 18, 0.70, 0.5],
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

  function drawShaft(g, c, ink = 1) {
    const outer = [[-63, 0], [-60, -1.8], [-28, -2.2], [-25, 0], [-28, 2.2], [-60, 1.8]];
    if (ink > 0) strokePts(g, outer, c.ink, Math.max(0.9, ink * 1.4), 1, true);
    poly(g, outer, c.deep);
    poly(g, [[-61, 0], [-59, -1.6], [-28, -1.8], [-28, 0]], c.jade);
    g.fillStyle = c.aqua;
    g.fillRect(-58, -1.6, 29, 0.8);
    // Winged notches along the shaft.
    for (const rx of [-55, -49, -43, -37, -32]) {
      poly(g, [[rx - 1.2, -1.2], [rx - 2.4, -2.8], [rx + 1.2, 0], [rx - 2.4, 2.8], [rx - 1.2, 1.2]], c.teal);
      strokePts(g, [[rx - 2.4, -2.8], [rx + 1.2, 0]], c.pale, 0.55, 0.85);
    }
    // Glowing mint-white core channel.
    g.fillStyle = c.white;
    g.fillRect(-57, -0.4, 28, 0.8);
    poly(g, [[-63, 0], [-60, -1.6], [-57, 0], [-60, 1.6]], c.pale);
  }

  function drawHead(g, shape, c, ink = 1) {
    if (ink > 0) strokePts(g, shape.blade, c.ink, Math.max(1.0, ink * 1.7), 1, true);
    poly(g, shape.blade, c.jade);
    poly(g, shape.lower, c.deep);
    poly(g, shape.upper, c.aqua);
    poly(g, shape.inset, c.teal);
    // Razor top bevel & tip highlight.
    poly(g, [[0, 0], [-12, -4.5], [-18, -6.8], [-11, -2.2]], c.pale);
    strokePts(g, [[-12, -4.5], [0, 0], [-12, 4.5]], c.white, 0.85);
    // Swept-back wing barbs.
    poly(g, [[-23, -5.5], [-29, -10.5], [-26, -4.0]], c.pale);
    poly(g, [[-23, 5.5], [-29, 10.5], [-26, 4.0]], c.deep);
    // Luminous wind-core diamond.
    poly(g, shape.core, c.aqua);
    poly(g, [[-10, 0], [-15, -1.3], [-19, 0], [-15, 1.3]], c.white);
  }

  function seal(g, radius, opacity, c) {
    if (radius <= 0.5 || opacity <= 0.01) return;
    g.save();
    g.globalAlpha *= opacity;
    g.fillStyle = c.jade;
    g.globalAlpha *= 0.18;
    g.beginPath();
    g.ellipse(0, 0, radius, radius * 0.23, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha /= 0.18;
    g.strokeStyle = c.aqua;
    g.lineWidth = 0.9;
    g.beginPath();
    g.ellipse(0, 0, radius, radius * 0.23, 0, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = c.pale;
    g.lineWidth = 0.65;
    g.beginPath();
    g.ellipse(0, 0, radius * 0.74, radius * 0.16, 0, 0, Math.PI * 2);
    g.stroke();
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      g.fillStyle = i % 2 === 0 ? c.white : c.aqua;
      g.fillRect(Math.round(Math.cos(a) * radius * 0.86), Math.round(Math.sin(a) * radius * 0.19), 2, 1);
    }
    poly(g, [[-6, 0], [0, -2.2], [6, 0], [0, 2.2]], c.white);
    g.restore();
  }

  function windRibbon(g, fn, widthFn, color, alpha = 1, steps = 28) {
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

  function casting(g, { x, y, u, scale, settings, geometry: shape, material: c }) {
    if (u <= 0) return;
    const sigil = ease(u * 4);
    const rise = ease((u - 0.26) / 0.66);
    const length = settings.length ?? 1;
    const width = settings.width ?? 1;
    const ink = settings.ink ?? 1;

    g.translate(x, y);
    g.scale(scale, scale);

    // 1. Ground seal.
    seal(g, Math.max(1, 24 * sigil), sigil, c);

    // 2. Translucent double-spiral wind ribbons rising around the center.
    const H = 68 * ease(u);
    const swayA = t => [Math.sin(t * 6.8 - u * 4.0) * (7 + 15 * Math.sin(Math.PI * t)) * sigil, -H * t];
    const swayB = t => [Math.sin(t * 6.8 - u * 4.0 + Math.PI) * (6 + 13 * Math.sin(Math.PI * t)) * sigil, -H * t];
    const wFn = t => Math.max(0.1, 5.2 * Math.sin(Math.PI * t) * sigil);

    windRibbon(g, swayA, t => wFn(t) * 1.5, c.mint, 0.24 * sigil);
    windRibbon(g, swayA, wFn, c.aqua, 0.48 * sigil);
    windRibbon(g, swayA, t => wFn(t) * 0.35, c.white, 0.78 * sigil);

    windRibbon(g, swayB, t => wFn(t) * 1.2, c.jade, 0.20 * sigil);
    windRibbon(g, swayB, t => wFn(t) * 0.45, c.pale, 0.62 * sigil);

    // 3. Rising Wind Spear (vertical, tip pointing up).
    if (rise > 0.01) {
      g.save();
      g.translate(0, -62 * length * rise);
      g.rotate(-Math.PI / 2);
      g.scale(length * rise, width);
      drawShaft(g, c, ink);
      drawHead(g, shape, c, ink);
      g.restore();
    }

    // 4. Swirling green leaves in the rising wind currents.
    for (let i = 0; i < 7; i++) {
      const ang = i * 2.2 + u * 4.8;
      const lx = Math.cos(ang) * (10 + 15 * rnd(i, 4)) * sigil;
      const ly = -8 - rnd(i, 6) * 56 * ease(u);
      const ls = (0.45 + 0.32 * rnd(i, 9)) * sigil;
      drawLeaf(g, lx, ly, ls, ang * 0.8, c);
    }
  }

  function projectile(g, { x, y, u, scale, settings, angle, geometry: shape, material: c }) {
    const travel = ease(u);
    const length = settings.length ?? 1;
    const width = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const tail = 74 + travel * 24;
    const wave = Math.sin(u * 12) * 1.6;

    g.translate(x, y);
    g.rotate(angle);
    g.scale(scale * length, scale * width);

    // 1. Broad translucent aerodynamic wind-cone envelope (behind spear).
    g.save();
    g.globalAlpha *= 0.32;
    g.beginPath();
    g.moveTo(-4, 0);
    g.bezierCurveTo(-tail * 0.25, -14, -tail * 0.55, -17 - wave, -tail, -6);
    g.quadraticCurveTo(-tail * 0.82, 0, -tail, 7);
    g.bezierCurveTo(-tail * 0.55, 16 - wave * 0.5, -tail * 0.25, 14, -4, 0);
    g.closePath();
    g.fillStyle = c.mint;
    g.fill();
    g.restore();

    // 2. Sweeping curved slipstream ribbons & bright white-mint wind lines.
    for (const side of [-1, 1]) {
      poly(g, [
        [-10, side * 1.5],
        [-tail * 0.34, side * 11.5],
        [-tail * 0.72, side * (12.0 + wave * 0.5)],
        [-tail * 0.94, side * 3.5],
        [-tail * 0.64, side * 7.2],
        [-tail * 0.30, side * 5.2],
      ], c.aqua, 0.45);
      poly(g, [
        [-14, side * 1.0],
        [-tail * 0.40, side * 6.5],
        [-tail * 0.76, side * 4.2],
        [-tail * 0.42, side * 2.4],
      ], c.pale, 0.72);
    }

    // 3. Razor-sharp central wind-streamline spine.
    poly(g, [
      [-16, 0],
      [-tail * 0.45, -1.8],
      [-tail * 0.92, 0],
      [-tail * 0.45, 1.8],
    ], c.white, 0.88);

    // 4. Crisp outlined shaft & spearhead on top.
    drawShaft(g, c, ink);
    drawHead(g, shape, c, ink);

    // 5. Fluttering green leaves along the slipstream edges.
    const leafCount = Math.max(2, Math.round(6 * (settings.trail ?? 1)));
    const seed = settings.seed ?? 42;
    for (let i = 0; i < leafCount; i++) {
      const f = (rnd(i, seed + 5) + u * 0.9) % 1;
      const lx = -22 - f * (tail * 0.80);
      const side = i % 2 === 0 ? -1 : 1;
      const ly = side * (9 + 8 * rnd(i, seed + 11)) * (0.5 + 0.5 * f);
      const ls = 0.48 + 0.32 * rnd(i, seed + 14);
      drawLeaf(g, lx, ly, ls, side * 0.4 + u * 3 + i, c);
    }
  }

  function impact(g, { x, y, u, scale, settings, small, geometry: shape, material: c }) {
    if (u < 0 || u >= 1) return;
    const grow = ease(u / 0.25);
    const collapse = ease((u - 0.52) / 0.46);
    const fade = 1 - ease((u - 0.68) / 0.32);
    const size = scale * (settings.impact ?? 1) * (small ? 0.66 : 1);
    const R = 34 * grow * (1 + 0.20 * collapse);
    const H = 68 * grow * (1 - 0.78 * collapse);

    g.translate(x, y);
    g.scale(size, size);
    g.save();
    g.globalAlpha *= fade;

    // 1. Ground shockwave seal.
    seal(g, Math.max(3, R), fade * 0.85, c);

    // 2. Low swirling ground vortex ring (prominent during dissipation u > 0.35).
    if (u > 0.20) {
      const vortex = ease((u - 0.20) / 0.45);
      const vr = R * (0.75 + 0.35 * vortex);
      const vh = 8 + 14 * (1 - collapse);
      g.save();
      g.globalAlpha *= 0.38 * (1 - collapse * 0.5);
      g.beginPath();
      g.ellipse(0, -vh * 0.45, vr, vh * 0.55, 0, 0, Math.PI * 2);
      g.fillStyle = c.mint;
      g.fill();
      g.restore();
      g.strokeStyle = c.pale;
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(0, -vh * 0.5, vr * 0.86, vh * 0.34, 0, 0.2, Math.PI * 1.65);
      g.stroke();
    }

    // 3. Upward-sweeping cyclone wind ribbons & central vertical wind-spire.
    if (H > 2) {
      // Central vertical white-mint wind lance flash.
      poly(g, [[-4 * grow, 0], [-1.5, -H * 0.55], [0, -H * 1.05], [1.5, -H * 0.55], [4 * grow, 0]], c.white, 0.85 * (1 - collapse * 0.8));
      poly(g, [[-9 * grow, 0], [-5, -H * 0.45], [0, -H * 0.92], [5, -H * 0.45], [9 * grow, 0]], c.aqua, 0.42 * (1 - collapse * 0.6));

      // Crisscrossing cyclone wind ribbons curling outward & upward.
      for (const dir of [-1, 1]) {
        const fn = t => [
          dir * Math.sin(t * 4.5 + u * 3) * (10 + 22 * t) * grow,
          -H * (0.15 + 0.85 * t),
        ];
        const wFn = t => Math.max(0.2, 4.8 * Math.sin(Math.PI * t) * (1 - collapse * 0.5));
        windRibbon(g, fn, t => wFn(t) * 1.5, c.mint, 0.30);
        windRibbon(g, fn, wFn, c.aqua, 0.55);
        windRibbon(g, fn, t => wFn(t) * 0.32, c.white, 0.82);
      }

      // Small kicked-up turf/pebbles around the base ring (frames 3-6).
      if (u < 0.72) {
        for (let i = 0; i < 6; i++) {
          const px = (i - 2.5) * R * 0.28;
          const py = -2 - Math.abs(Math.sin(i * 1.7)) * 6 * grow * (1 - collapse);
          poly(g, [[px - 2, py], [px - 1, py - 2.5], [px + 2, py - 2], [px + 2.5, py + 0.5]], c.deep, 0.85);
        }
      }
    }

    // 4. Green leaves flung upward & outward in the wind vortex.
    const leafCount = Math.min(shape.leaves.length, Math.max(3, Math.round((settings.particles ?? 18) * (small ? 0.3 : 0.45))));
    for (let i = 0; i < leafCount; i++) {
      const [ang, dist, ls, rot] = shape.leaves[i];
      const t = clamp(u * 1.15);
      const lx = Math.sin(ang + u * 2.2) * dist * ease(t * 1.2);
      const ly = -(10 + dist * 1.1) * Math.sin(Math.PI * clamp(t * 0.85)) - 4 * t;
      drawLeaf(g, lx, ly, ls * 0.58, rot + u * 4, c);
    }

    // 5. Brief embedded wind-spear flash on initial contact.
    if (u < 0.14 && !small) {
      g.save();
      g.globalAlpha *= 1 - u / 0.14;
      g.rotate(Math.PI / 2);
      drawHead(g, shape, c, settings.ink ?? 1);
      g.restore();
    }

    g.restore();
  }

  registerVfxOverride('wind_spear', { geometry, material, casting, projectile, impact });
})();
