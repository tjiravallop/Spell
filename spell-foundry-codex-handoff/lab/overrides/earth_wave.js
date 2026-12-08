// earth_wave — independent authoring entry. No reference raster access.
// Procedural Canvas 2D implementation authored from lab/references/earth_wave/sheet.png.
(() => {
  const material = {
    ink: '#2b1810',
    umber: '#4a2c1c',
    dark: '#6d452b',
    earth: '#8e5d38',
    ochre: '#b67e49',
    sand: '#d4a269',
    amber: '#e39e42',
    gold: '#eec178',
    pale: '#fae1a2',
    white: '#fff8df',
    dust: '#a47952',
    dustLight: '#d4ac7b',
    wardDark: '#4b3070',
    wardMid: '#8f62c7',
    wardLight: '#cbb7ff',
    wardCore: '#f5ebff',
  };

  const geometry = {
    // Faceted angular rock chunk templates centered near (0, 0).
    rockShapes: [
      [[-4.8, -1.0], [-2.5, -4.4], [1.7, -4.7], [4.9, -1.3], [3.7, 2.7], [-0.5, 4.0], [-4.0, 2.5]],
      [[-4.2, 0.5], [-3.2, -3.5], [0.9, -4.5], [4.4, -2.1], [4.6, 1.9], [0.7, 3.8], [-3.0, 2.9]],
      [[-3.8, -2.2], [0.3, -4.4], [4.0, -2.6], [4.7, 1.3], [1.5, 4.0], [-3.4, 2.7], [-4.6, -0.3]],
      [[-5.0, -0.4], [-2.0, -4.6], [2.4, -3.8], [5.0, 0.4], [2.7, 3.6], [-1.8, 4.1], [-4.4, 2.0]],
    ],
    // Orbiting rocks around casting vortex: [baseAngle, radiusMul, scale, tilt, seed].
    castOrbitRocks: [
      [0.2, 0.96, 0.68, 0.4, 1],
      [1.0, 1.12, 0.48, -0.5, 2],
      [1.8, 0.88, 0.60, 0.9, 3],
      [2.6, 1.06, 0.72, -0.3, 0],
      [3.4, 0.92, 0.50, 1.1, 2],
      [4.2, 1.14, 0.64, -0.8, 1],
      [5.0, 0.84, 0.46, 0.2, 3],
      [5.7, 1.02, 0.56, -0.6, 0],
      [0.6, 1.22, 0.40, 0.7, 1],
    ],
    // Heavy rock chunks arcing above the rolling wave crest: [phase, arcFrac, lift, scale, rotSpd, seed].
    waveCrestRocks: [
      [0.10, 0.86, 1.18, 0.86, 2.8, 0],
      [0.35, 0.72, 1.28, 0.72, -2.4, 1],
      [0.62, 0.95, 1.06, 0.92, 3.1, 2],
      [0.85, 0.56, 1.24, 0.64, -3.0, 3],
      [0.22, 0.42, 1.14, 0.76, 2.2, 1],
      [0.48, 0.26, 1.02, 0.62, -2.6, 0],
      [0.74, 0.64, 1.36, 0.54, 3.5, 2],
      [0.92, 0.14, 0.90, 0.52, -2.1, 3],
      [0.18, 1.04, 0.92, 0.68, 2.9, 0],
      [0.54, 0.48, 1.32, 0.48, -3.3, 2],
      [0.79, 0.34, 1.10, 0.58, 2.4, 1],
      [0.41, 0.80, 1.40, 0.44, -2.7, 3],
    ],
    // Asymmetric jagged crag pillars framing a bright central starburst gap on impact.
    crags: [
      { ox: -13.5, h: 0.78, w: 9.8, angle: -0.34, seed: 11 },
      { ox: 12.5, h: 0.96, w: 10.6, angle: 0.26, seed: 23 },
      { ox: -22.0, h: 0.48, w: 7.4, angle: -0.56, seed: 37 },
      { ox: 22.5, h: 0.56, w: 7.8, angle: 0.48, seed: 41 },
      { ox: -5.5, h: 0.58, w: 6.6, angle: -0.15, seed: 53 },
      { ox: 5.0, h: 0.64, w: 6.8, angle: 0.14, seed: 67 },
      { ox: 29.0, h: 0.32, w: 5.2, angle: 0.68, seed: 79 },
    ],
    // Parabolic rock debris trajectories: [dx, peakY, size, rotSpd, seed].
    boulders: [
      [-28, 36, 1.04, -2.4, 0],
      [-16, 52, 1.24, -1.9, 1],
      [-5, 58, 0.94, 2.2, 2],
      [11, 56, 1.32, 2.0, 3],
      [22, 44, 1.08, 2.6, 1],
      [34, 30, 0.84, 3.1, 0],
      [-36, 22, 0.76, -3.0, 2],
      [-11, 34, 0.72, -2.7, 3],
      [16, 28, 0.78, 2.9, 2],
      [28, 20, 0.68, 3.4, 1],
      [-22, 42, 0.64, -2.2, 0],
      [3, 40, 0.70, 1.7, 3],
    ],
  };

  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = n => { const t = clamp(n); return t * t * (3 - 2 * t); };
  const softScale = s => (s <= 2 ? s : 2 + (s - 2) * 0.35);
  const rnd = (a, b = 0) => {
    const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };

  function poly(g, pts, fill, alpha = 1) {
    if (alpha <= 0.005 || pts.length < 3) return;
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
    if (alpha <= 0.005 || width <= 0.05 || pts.length < 2) return;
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

  function radialGlow(g, cx, cy, rx, ry, inner, mid, outer, alpha = 1) {
    if (alpha <= 0.005 || rx <= 0.5 || ry <= 0.5) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(cx, cy);
    g.scale(rx, ry);
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.45, mid);
    grad.addColorStop(1, outer + '00');
    g.fillStyle = grad;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }

  function dustPuff(g, cx, cy, rx, ry, c, alpha) {
    if (alpha <= 0.01 || rx <= 0.5 || ry <= 0.5) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(cx, cy);
    g.scale(rx, ry);
    const grad = g.createRadialGradient(-0.22, -0.24, 0.05, 0, 0, 1);
    grad.addColorStop(0, c.dustLight + 'dd');
    grad.addColorStop(0.55, c.dust + 'aa');
    grad.addColorStop(0.85, c.earth + '44');
    grad.addColorStop(1, c.umber + '00');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(0, 0, 1, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  function billowCluster(g, cx, cy, w, h, c, alpha, seed = 0) {
    if (alpha <= 0.01 || w <= 1 || h <= 1) return;
    const puffs = [
      [-0.44, -0.18, 0.42, 0.48],
      [0.44, -0.20, 0.40, 0.46],
      [-0.18, -0.46, 0.44, 0.52],
      [0.20, -0.44, 0.42, 0.48],
      [0.00, -0.14, 0.52, 0.42],
    ];
    for (let i = 0; i < puffs.length; i++) {
      const [ox, oy, rx, ry] = puffs[i];
      const jx = (rnd(i, seed + 1) - 0.5) * 0.16;
      const jy = (rnd(i, seed + 2) - 0.5) * 0.12;
      dustPuff(g, cx + (ox + jx) * w, cy + (oy + jy) * h, rx * w, ry * h, c, alpha);
    }
  }

  function starFlare(g, x, y, rx, ry, c, alpha = 1) {
    if (alpha <= 0.01 || rx <= 0.5 || ry <= 0.5) return;
    poly(g, [
      [x - rx, y], [x - rx * 0.15, y - ry * 0.18],
      [x, y - ry], [x + rx * 0.15, y - ry * 0.18],
      [x + rx, y], [x + rx * 0.15, y + ry * 0.18],
      [x, y + ry], [x - rx * 0.15, y + ry * 0.18],
    ], c.white, alpha);
  }

  function heavyRock(g, x, y, s, angle, c, shapeList, seed = 0, ink = 1) {
    if (s <= 0.06) return;
    const pts = shapeList[Math.abs(seed) % shapeList.length];
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(s, s);
    if (ink > 0) {
      strokePts(g, pts, c.ink, Math.max(0.95, (ink * 1.45) / Math.max(0.45, s)), 1, true);
    }
    poly(g, pts, c.earth);
    poly(g, [pts[0], pts[1], pts[2], [0.5, -0.5], [-1.8, 0.4]], c.sand);
    poly(g, [pts[1], pts[2], [0.5, -0.5]], c.gold);
    poly(g, [[0.5, -0.5], pts[3], pts[4], pts[5], [-1.8, 0.4]], c.umber);
    strokePts(g, [pts[1], pts[2], [0.5, -0.5]], c.pale, 0.72);
    strokePts(g, [[-1.6, 0.4], [0.4, 1.3], [2.2, 2.4]], c.ink, 0.65);
    g.restore();
  }

  function cragPillar(g, x, y, h, w, angle, c, seed, ink = 1) {
    if (h < 1.5 || w < 0.8) return;
    const j = i => rnd(i, seed);
    const pts = [
      [-w * 0.72, 0],
      [-w * (0.86 + 0.12 * j(1)), -h * 0.24],
      [-w * 0.66, -h * 0.52],
      [-w * 0.92, -h * 0.60],
      [-w * 0.34, -h * 0.84],
      [w * 0.16, -h],
      [w * 0.50, -h * 0.84],
      [w * 0.64, -h * 0.56],
      [w * 0.90, -h * 0.38],
      [w * 0.62, -h * 0.16],
      [w * 0.46, 0],
    ];
    const spine = [w * 0.04, -h * 0.44];
    const hi = [w * 0.08, -h * 0.76];
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    if (ink > 0) strokePts(g, pts, c.ink, Math.max(0.95, ink * 1.45), 1, true);
    poly(g, pts, c.earth);
    poly(g, [pts[0], pts[1], pts[2], spine], c.ochre);
    poly(g, [pts[2], pts[3], pts[4], hi, spine], c.sand);
    poly(g, [pts[4], pts[5], hi], c.gold);
    poly(g, [pts[5], pts[6], pts[7], spine, hi], c.dark);
    poly(g, [pts[7], pts[8], pts[9], pts[10], spine], c.umber);
    strokePts(g, [pts[3], pts[4], pts[5], pts[6]], c.pale, 0.75, 0.92);
    strokePts(g, [pts[5], hi, spine], c.gold, 0.65, 0.78);
    // Rock striation + glowing seismic base fissure climbing up the pillar.
    strokePts(g, [[-w * 0.45, -h * 0.34], [0, -h * 0.40], [w * 0.42, -h * 0.28]], c.ink, 0.6, 0.65);
    strokePts(g, [[0, 0], [-w * 0.12, -h * 0.16], [w * 0.10, -h * 0.28], [-w * 0.04, -h * 0.40]], c.pale, 0.9, 0.9);
    g.restore();
  }

  function wardImpact(g, x, y, u, sz, c) {
    if (u <= 0 || u >= 1) return;
    const fade = 1 - ease(u);
    const rx = (5 + 11 * ease(u)) * sz;
    const ry = (11 + 21 * ease(u)) * sz;
    g.save();
    g.globalAlpha *= fade;
    radialGlow(g, x, y, rx * 1.5, ry * 1.15, c.wardCore, c.wardMid, c.wardDark, 0.48);

    g.strokeStyle = c.wardLight;
    g.lineWidth = Math.max(1, 1.5 * sz);
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = c.wardCore;
    g.lineWidth = Math.max(0.7, 0.9 * sz);
    g.beginPath();
    g.ellipse(x, y, rx * 0.68, ry * 0.68, 0, 0, Math.PI * 2);
    g.stroke();

    for (let i = 0; i < 10; i++) {
      const a = i * (Math.PI * 2 / 10) + u * 2.4;
      const px = x + Math.cos(a) * rx;
      const py = y + Math.sin(a) * ry;
      poly(g, [
        [px - 1.6 * sz, py], [px, py - 1.6 * sz],
        [px + 1.6 * sz, py], [px, py + 1.6 * sz],
      ], i % 2 === 0 ? c.wardCore : c.wardLight, 0.9);
    }
    starFlare(g, x - rx * 0.3, y, 4.5 * sz, 7.5 * sz, { white: c.wardCore }, 0.85);
    g.restore();
  }

  function groundShock(g, x, ground, r, alpha, c, seed) {
    if (alpha <= 0.01 || r <= 1) return;
    g.save();
    g.globalAlpha *= alpha;
    g.strokeStyle = c.gold;
    g.lineWidth = 1.1;
    g.beginPath();
    g.ellipse(x, ground, r, r * 0.22, 0, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = c.pale;
    g.lineWidth = 0.7;
    g.beginPath();
    g.ellipse(x, ground, r * 0.65, r * 0.14, 0, 0, Math.PI * 2);
    g.stroke();

    for (let i = 0; i < 7; i++) {
      const a = i * (Math.PI * 2 / 7) + (rnd(i, seed) - 0.5) * 0.35;
      const len = r * (0.62 + 0.48 * rnd(i, seed + 5));
      strokePts(g, [
        [x, ground],
        [x + Math.cos(a) * len * 0.45, ground + Math.sin(a) * len * 0.10],
        [x + Math.cos(a + 0.15) * len * 0.75, ground + Math.sin(a + 0.15) * len * 0.17],
        [x + Math.cos(a) * len, ground + Math.sin(a) * len * 0.22],
      ], i % 2 === 0 ? c.pale : c.amber, 0.85, 0.85);
    }
    g.restore();
  }

  function drawSwirlArm(g, rot, radius, thickness, c, ink) {
    const outer = [];
    const inner = [];
    const steps = 11;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const ang = rot + f * 2.15;
      const rMid = radius * (0.24 + 0.76 * f);
      const half = thickness * Math.sin(Math.pow(f, 0.65) * Math.PI) * 0.68 + 0.5;
      outer.push([Math.cos(ang) * (rMid + half), Math.sin(ang) * (rMid + half)]);
      inner.unshift([Math.cos(ang) * Math.max(1.2, rMid - half * 0.85), Math.sin(ang) * Math.max(1.2, rMid - half * 0.85)]);
    }
    const armPts = outer.concat(inner);
    if (ink > 0) strokePts(g, armPts, c.ink, Math.max(0.85, ink * 1.25), 0.92, true);
    poly(g, armPts, c.earth);
    // Sunlit inner edge & ochre ridge along the spiral arm.
    const hiPts = [];
    const midPts = [];
    for (let i = 1; i < steps; i++) {
      const f = i / steps;
      const ang = rot + f * 2.15;
      const rMid = radius * (0.24 + 0.76 * f);
      const half = thickness * Math.sin(Math.pow(f, 0.65) * Math.PI) * 0.68;
      hiPts.push([Math.cos(ang) * Math.max(1.5, rMid - half * 0.55), Math.sin(ang) * Math.max(1.5, rMid - half * 0.55)]);
      midPts.push([Math.cos(ang) * (rMid + half * 0.15), Math.sin(ang) * (rMid + half * 0.15)]);
    }
    strokePts(g, midPts, c.ochre, Math.max(1.2, thickness * 0.58), 0.92);
    strokePts(g, hiPts, c.sand, Math.max(0.8, thickness * 0.34), 0.92);
    strokePts(g, hiPts.slice(0, Math.ceil(hiPts.length * 0.65)), c.pale, Math.max(0.6, thickness * 0.18), 0.88);
  }

  function traceWaveBody(g, wx, ground, L, H, curl) {
    // Broad grounded tail on left (-L), concave rising back, towering rounded crest,
    // hooked curling overhang beak on front-right, and deep undercut pocket down to foot.
    const tipX = wx + L * (0.10 + 0.06 * curl);
    const tipY = ground - H * (0.58 - 0.15 * curl);
    const lipInX = wx - L * 0.07;
    const lipInY = ground - H * (0.58 - 0.04 * curl);
    const pocketX = wx - L * 0.25;
    const pocketY = ground - H * 0.30;
    const footX = wx - L * 0.03;

    g.beginPath();
    g.moveTo(wx - L, ground);
    g.lineTo(wx - L * 0.84, ground - H * 0.12);
    g.lineTo(wx - L * 0.72, ground - H * 0.20);
    g.lineTo(wx - L * 0.63, ground - H * 0.33);
    g.lineTo(wx - L * 0.50, ground - H * 0.44);
    g.lineTo(wx - L * 0.43, ground - H * 0.62);
    g.quadraticCurveTo(wx - L * 0.33, ground - H * 0.90, wx - L * 0.16, ground - H);
    g.bezierCurveTo(
      wx + L * 0.04, ground - H * 1.03,
      wx + L * 0.20, ground - H * 0.82,
      tipX, tipY
    );
    // Sharp hooked curling beak underside curving into hollow wave pocket.
    g.quadraticCurveTo(wx + L * 0.06, ground - H * 0.64, lipInX, lipInY);
    g.bezierCurveTo(
      wx - L * 0.18, ground - H * 0.60,
      pocketX - L * 0.06, pocketY + H * 0.06,
      pocketX, pocketY
    );
    g.quadraticCurveTo(wx - L * 0.16, ground - H * 0.11, footX, ground);
    g.closePath();
  }

  function drawSeismicVeins(g, wx, ground, L, H, curl, u, c, seed) {
    const coreX = wx - L * 0.25;
    const coreY = ground - H * 0.05;
    const tipX = wx + L * (0.08 + 0.05 * curl);
    const tipY = ground - H * (0.62 - 0.14 * curl);
    const flicker = 0.88 + 0.12 * Math.sin(u * 26 + seed);

    radialGlow(g, coreX, coreY, L * 0.22, H * 0.24, c.white, c.gold, c.amber, 0.92 * flicker);
    starFlare(g, coreX, coreY - H * 0.02, L * 0.11, H * 0.16, c, 0.95);

    const veins = [
      // Primary spine vein surging up from ground core all the way into the curling overhang!
      [
        [coreX, coreY],
        [wx - L * 0.29, ground - H * 0.28],
        [wx - L * 0.27, ground - H * 0.56],
        [wx - L * 0.16, ground - H * 0.81],
        [wx + L * 0.01, ground - H * 0.84],
        [tipX - L * 0.03, tipY - H * 0.04],
      ],
      // Secondary branch climbing into upper crest ridge.
      [
        [wx - L * 0.28, ground - H * 0.42],
        [wx - L * 0.36, ground - H * 0.64],
        [wx - L * 0.28, ground - H * 0.82],
        [wx - L * 0.14, ground - H * 0.90],
      ],
      // Back-slope fissure vein trailing left from the ground core.
      [
        [coreX, coreY],
        [wx - L * 0.42, ground - H * 0.22],
        [wx - L * 0.58, ground - H * 0.28],
        [wx - L * 0.74, ground - H * 0.14],
      ],
      // Front-pocket rim lightning vein arcing under the crest.
      [
        [coreX + L * 0.04, coreY],
        [wx - L * 0.17, ground - H * 0.22],
        [wx - L * 0.19, ground - H * 0.44],
        [wx - L * 0.06, ground - H * 0.63],
      ],
    ];

    for (let i = 0; i < veins.length; i++) {
      const pts = veins[i];
      const wBase = i === 0 ? 3.2 : 2.1;
      strokePts(g, pts, c.amber, wBase * flicker, 0.58);
      strokePts(g, pts, c.gold, wBase * 0.65, 0.88);
      strokePts(g, pts, c.pale, wBase * 0.38, 0.95);
      if (i <= 1) strokePts(g, pts, c.white, Math.max(0.65, wBase * 0.20), 0.98);
    }
  }

  function drawEarthWave(g, wx, ground, L, H, curl, u, c, shape, ink, trailFactor, seed) {
    // 1. Soft translucent tan dust wake behind the rolling wave (no dark outline).
    const dustCount = Math.max(4, Math.round(7 * Math.max(0.6, trailFactor)));
    for (let i = 0; i < dustCount; i++) {
      const f = i / Math.max(1, dustCount - 1);
      const dx = wx - L * (0.18 + 0.85 * f);
      const dy = ground - H * (0.06 + 0.22 * (1 - f)) - Math.sin(u * 12 + i * 2.1) * 2;
      dustPuff(g, dx, dy, L * (0.14 + 0.08 * f), H * (0.14 + 0.06 * (1 - f)), c, 0.42 * (1 - f * 0.35));
    }

    // 2. Sculpted earth-and-stone wave body with dark umber outline and internal strata.
    g.save();
    traceWaveBody(g, wx, ground, L, H, curl);
    g.fillStyle = c.earth;
    g.fill();

    g.save();
    traceWaveBody(g, wx, ground, L, H, curl);
    g.clip();

    // Deep umber shadow inside the curling pocket and along the lower ground skirt.
    poly(g, [
      [wx - L * 0.46, ground - H * 0.46],
      [wx - L * 0.14, ground - H * 0.72],
      [wx + L * 0.16, ground - H * 0.56],
      [wx + L * 0.04, ground],
      [wx - L * 0.48, ground],
    ], c.umber, 0.78);

    // Warm ochre mid-strata sweeping up the back slope into the crest.
    poly(g, [
      [wx - L * 0.92, ground],
      [wx - L * 0.65, ground - H * 0.36],
      [wx - L * 0.36, ground - H * 0.86],
      [wx - L * 0.08, ground - H * 1.02],
      [wx + L * 0.18, ground - H * 0.84],
      [wx + L * 0.16, ground - H * 0.54],
      [wx - L * 0.12, ground - H * 0.68],
      [wx - L * 0.32, ground - H * 0.36],
      [wx - L * 0.46, ground],
    ], c.ochre, 0.88);

    // Sunlit sand highlight along top curling crest & stepped rock shoulders.
    poly(g, [
      [wx - L * 0.46, ground - H * 0.62],
      [wx - L * 0.28, ground - H * 0.95],
      [wx - L * 0.04, ground - H * 1.04],
      [wx + L * 0.18, ground - H * 0.82],
      [wx + L * 0.14, ground - H * 0.56],
      [wx + L * 0.04, ground - H * 0.74],
      [wx - L * 0.15, ground - H * 0.84],
      [wx - L * 0.36, ground - H * 0.56],
    ], c.sand, 0.92);

    // Angular sculpted rock plates embedded along the crest shoulder and back slope.
    const plates = [
      [[-0.38, -0.58], [-0.26, -0.84], [-0.14, -0.78], [-0.22, -0.52]],
      [[-0.18, -0.88], [-0.02, -0.98], [0.08, -0.86], [-0.08, -0.78]],
      [[-0.64, -0.28], [-0.49, -0.44], [-0.38, -0.34], [-0.52, -0.18]],
      [[-0.82, -0.11], [-0.68, -0.21], [-0.59, -0.12], [-0.73, -0.02]],
    ];
    for (let i = 0; i < plates.length; i++) {
      const pts = plates[i].map(([px, py]) => [wx + px * L, ground + py * H]);
      poly(g, pts, i < 2 ? c.gold : c.sand, 0.72);
      if (ink > 0) strokePts(g, pts.slice(0, 3), c.umber, Math.max(0.7, ink * 0.9), 0.75);
    }

    // Embedded golden seismic energy veins surging from ground up into the curling beak.
    drawSeismicVeins(g, wx, ground, L, H, curl, u, c, seed);

    g.restore();

    // Crisp outer dark umber ink outline & inner curling lip edge.
    if (ink > 0) {
      traceWaveBody(g, wx, ground, L, H, curl);
      g.lineJoin = 'round';
      g.lineCap = 'round';
      g.lineWidth = Math.max(1.0, ink * 1.5);
      g.strokeStyle = c.ink;
      g.stroke();

      strokePts(g, [
        [wx - L * 0.19, ground - H * 0.42],
        [wx - L * 0.13, ground - H * 0.58],
        [wx + L * 0.02, ground - H * 0.62],
        [wx + L * (0.10 + 0.05 * curl), ground - H * (0.58 - 0.14 * curl)],
      ], c.pale, 0.9, 0.8);
    }
    g.restore();

    // 3. Grounded rubble skirt & pebbles sitting firmly on y = ground.
    const rubbleCount = 8;
    for (let i = 0; i < rubbleCount; i++) {
      const f = i / (rubbleCount - 1);
      const rx = wx - L * (0.90 - f * 0.92);
      const rs = (0.34 + 0.36 * rnd(i, seed + 14)) * clamp(H / 42, 0.55, 1.35);
      const ry = ground - 1.4 * rs;
      heavyRock(g, rx, ry, rs, (i - 3) * 0.45, c, shape.rockShapes, i + seed, ink);
    }

    // 4. Distinct outlined heavy rock chunks arcing above the wave crest & back slope.
    const rockCount = Math.min(shape.waveCrestRocks.length, Math.max(3, Math.round(10 * Math.max(0.45, trailFactor))));
    for (let i = 0; i < rockCount; i++) {
      const [phase, arcFrac, lift, rSize, rotSpd, rSeed] = shape.waveCrestRocks[i];
      const f = (arcFrac + u * 0.45) % 1.08;
      const rx = wx - L * (0.86 - f * 0.96);
      const envelope = Math.sin(clamp(f / 1.08) * Math.PI * 0.92);
      const ry = ground - H * (0.28 + 0.92 * envelope * lift);
      const rs = rSize * clamp(H / 46, 0.55, 1.35) * (0.7 + 0.3 * envelope);
      heavyRock(g, rx, ry, rs, phase * 6 + u * rotSpd, c, shape.rockShapes, rSeed + seed, ink);
    }
  }

  function casting(g, { u, scale, settings, geometry: shape, material: c, start }) {
    if (u <= 0) return;
    const sx = start?.x ?? 76;
    const ground = 146;
    const sz = softScale(scale ?? 1);
    const widthMul = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const seed = settings.seed ?? 42;
    const trailFactor = settings.trail ?? 1;

    const appear = ease(u * 4.5);
    const grow = lerp(0.46, 1.06, ease(u));
    const R = 21 * sz * grow * (0.82 + 0.18 * widthMul);
    const cx = sx;
    const cy = ground - Math.max(10 * sz, R * 0.62);
    const spin = u * 5.2;

    g.globalAlpha *= (settings.alpha ?? 1) * appear;

    // 1. Ground contact dust & subtle seismic spark on y = 146 under the vortex.
    dustPuff(g, cx, ground - 2 * sz, R * 0.95, 5.5 * sz, c, 0.55);
    groundShock(g, cx, ground, R * 0.85, 0.62 * appear, c, seed);

    // 2. Soft swirling tan dust halo behind the stone vortex (no outline).
    for (let i = 0; i < 6; i++) {
      const a = i * (Math.PI / 3) - spin * 0.7;
      dustPuff(
        g,
        cx + Math.cos(a) * R * 0.52,
        cy + Math.sin(a) * R * 0.52,
        R * 0.44,
        R * 0.38,
        c,
        0.44
      );
    }

    // 3. Golden-amber core aura + 5 sculpted ochre/earth spiral vortex arms.
    radialGlow(g, cx, cy, R * 1.15, R * 1.15, c.white, c.gold, c.amber, 0.74);

    g.save();
    g.translate(cx, cy);
    for (let i = 0; i < 5; i++) {
      drawSwirlArm(g, i * ((Math.PI * 2) / 5) + spin, R, Math.max(3.2, R * 0.28), c, ink);
    }

    // Luminous golden-white vortex core & rotating star flare.
    const coreR = R * 0.34;
    radialGlow(g, 0, 0, coreR * 1.9, coreR * 1.9, c.white, c.pale, c.amber, 0.96);
    poly(g, [
      [-coreR * 0.65, 0], [0, -coreR * 0.65],
      [coreR * 0.65, 0], [0, coreR * 0.65],
    ], c.white, 0.98);
    starFlare(g, 0, 0, coreR * 2.1, coreR * 2.1, c, 0.92);
    g.restore();

    // 4. Orbiting faceted dark-outlined rock chunks along the outer vortex rim.
    const rockCount = Math.min(shape.castOrbitRocks.length, Math.max(4, Math.round(8 * Math.max(0.5, trailFactor))));
    for (let i = 0; i < rockCount; i++) {
      const [baseA, rMul, rSize, tilt, rSeed] = shape.castOrbitRocks[i];
      const ang = baseA + spin * 1.12;
      const rx = cx + Math.cos(ang) * R * rMul;
      const ry = Math.min(ground - 1.5 * sz, cy + Math.sin(ang) * R * rMul);
      heavyRock(g, rx, ry, rSize * sz * (0.62 + 0.38 * grow), tilt + spin, c, shape.rockShapes, rSeed + seed, ink);
    }
  }

  function projectile(g, { x, u, scale, settings, geometry: shape, material: c, scene, start, targets }) {
    const sx = start?.x ?? 76;
    const ground = 146;
    const list = (targets && targets.length) ? targets : [{ slot: 2, x: x ?? 240, y: 120, ward: false, width: 26 }];
    const far = Math.max(...list.map(t => t.x)) + 14;

    const sz = softScale(scale ?? 1);
    const widthMul = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const trailFactor = settings.trail ?? 1;
    const seed = settings.seed ?? 42;

    const wx = lerp(sx + 10, far, clamp(u));
    const swell = ease(clamp(u * 1.8 + 0.25));
    const H = Math.min(82, (26 + 30 * swell) * sz * (0.78 + 0.22 * widthMul));
    const L = (46 + 34 * swell) * sz * (0.74 + 0.26 * widthMul);
    const curl = lerp(0.50, 1.0, ease(u));

    g.globalAlpha *= settings.alpha ?? 1;

    // 1. Per-target seismic hit or purple ward ring as the rolling wave passes each enemy slot.
    for (const trg of list) {
      const contactX = scene?.contact ? scene.contact(trg) : (trg.x - (trg.ward ? trg.width / 2 - 3 : 0));
      const passU = clamp((contactX - (sx + 10)) / Math.max(1, far - (sx + 10)));
      if (u < passU) continue;
      const hitU = clamp((u - passU) / 0.34);
      if (trg.ward) {
        wardImpact(g, contactX, trg.y, hitU, sz, c);
      } else {
        const hitFade = 1 - ease(hitU);
        groundShock(g, trg.x, ground, (12 + 16 * ease(hitU)) * sz, hitFade * 0.88, c, seed + trg.slot * 7);
        radialGlow(g, trg.x, trg.y + 8 * sz, 11 * sz, 15 * sz, c.white, c.gold, c.amber, hitFade * 0.72);
        starFlare(g, trg.x, trg.y + 6 * sz, 10 * sz, 14 * sz, c, hitFade * 0.85);
        for (let k = 0; k < 3; k++) {
          const sa = -2.2 + k * 0.85;
          const dist = (6 + 16 * ease(hitU)) * sz;
          heavyRock(
            g,
            trg.x + Math.cos(sa) * dist * 0.7,
            ground - Math.abs(Math.sin(sa)) * dist - 4 * sz,
            0.42 * sz * (1 - 0.3 * hitU),
            sa + hitU * 4,
            c,
            shape.rockShapes,
            trg.slot + k + seed,
            ink
          );
        }
      }
    }

    // 2. Massive cresting Earth/Stone Wave rolling along ground y = 146.
    drawEarthWave(g, wx, ground, L, H, curl, u, c, shape, ink, trailFactor, seed);
  }

  function impact(g, { x, u, scale, settings, geometry: shape, material: c, scene, targets }) {
    const dur = Math.max(0.2, settings.impactDuration ?? 1);
    const t = u / dur;
    if (t < 0 || t >= 1) return;

    const ground = 146;
    const list = (targets && targets.length) ? targets : [{ slot: 2, x: x ?? 240, y: 120, ward: false, width: 26 }];
    const far = Math.max(...list.map(a => a.x)) + 14;

    const sz = softScale(scale ?? 1);
    const impactMul = settings.impact ?? 1;
    const widthMul = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const seed = settings.seed ?? 42;
    const trailFactor = settings.trail ?? 1;
    const particlesSetting = settings.particles ?? 18;

    g.globalAlpha *= settings.alpha ?? 1;

    // 1. Brief collapsing crest remnant on very early impact (t < 0.16) for seamless handoff.
    if (t < 0.16) {
      const rem = 1 - ease(t / 0.16);
      g.save();
      g.globalAlpha *= rem * 0.72;
      const H = Math.min(82, 54 * sz * (0.78 + 0.22 * widthMul)) * (0.45 + 0.55 * rem);
      const L = 76 * sz * (0.74 + 0.26 * widthMul);
      drawEarthWave(g, far + 6 * (1 - rem), ground, L, H, 1, 1 + t, c, shape, ink, trailFactor * 0.5, seed);
      g.restore();
    }

    const grow = ease((t + 0.08) / 0.25);
    const sink = ease((t - 0.30) / 0.46);
    const fade = 1 - ease((t - 0.68) / 0.32);
    const dustAlpha = Math.sin(Math.PI * clamp(t * 1.03));
    const dustSpread = ease(t / 0.90);
    const clusterScale = list.length <= 1 ? 1 : lerp(0.90, 0.72, clamp((list.length - 1) / 4));
    const effSize = sz * impactMul * clusterScale;

    g.save();
    g.globalAlpha *= fade;

    // Allocate boulder count proportionally across unwarded targets so multi-target stays crisp.
    const unwarded = list.filter(a => !a.ward);
    const totalBoulders = Math.min(shape.boulders.length * Math.max(1, unwarded.length), Math.max(4, Math.round(particlesSetting * 0.65)));
    const perTargetBoulders = unwarded.length ? Math.max(3, Math.round(totalBoulders / unwarded.length)) : 0;

    for (const trg of list) {
      const tx = trg.x;
      const tSeed = seed + trg.slot * 17;

      if (trg.ward) {
        const contactX = scene?.contact ? scene.contact(trg) : (tx - trg.width / 2 + 3);
        wardImpact(g, contactX, trg.y, t, sz * impactMul, c);
        billowCluster(g, tx, ground, 22 * effSize * (0.7 + 0.5 * dustSpread), 14 * effSize, c, 0.32 * dustAlpha, tSeed);
        continue;
      }

      const R = (24 + 16 * grow + 8 * dustSpread) * effSize;
      const H = Math.min(86, 56 * effSize * grow * (1 - 0.86 * sink));

      // 2. Ground seismic fissure ring & radial golden cracks on y = 146.
      groundShock(g, tx, ground, R, (1 - 0.55 * sink) * 0.88, c, tSeed);

      // 3. Back billowing warm tan dust clouds flanking the base (Reference frames 9-12).
      const cloudW = (24 + 16 * dustSpread) * effSize;
      const cloudH = (16 + 10 * dustSpread) * effSize * (1 - 0.25 * sink);
      billowCluster(g, tx - 16 * effSize * (0.7 + 0.4 * dustSpread), ground - 2 * effSize, cloudW, cloudH, c, 0.58 * dustAlpha, tSeed + 3);
      billowCluster(g, tx + 17 * effSize * (0.7 + 0.4 * dustSpread), ground - 2 * effSize, cloudW, cloudH, c, 0.58 * dustAlpha, tSeed + 9);

      // 4. Asymmetric jagged stone crag pillars framing the central V-shaped burst gap.
      if (H > 1.8) {
        for (const crag of shape.crags) {
          const ch = H * crag.h;
          const cw = crag.w * effSize * (0.75 + 0.25 * widthMul) * grow;
          const cx = tx + crag.ox * effSize * (0.75 + 0.25 * grow);
          cragPillar(g, cx, ground, ch, cw, crag.angle, c, crag.seed + tSeed, ink);
        }
      }

      // 5. Golden seismic starburst rays shooting upward between the heavy rock pillars.
      if (t < 0.65) {
        const rayAlpha = (1 - ease(t / 0.65)) * 0.94;
        const burstH = Math.max(H * 0.88, 34 * effSize * grow);
        radialGlow(g, tx, ground - 3 * effSize, 18 * effSize * grow, 16 * effSize * grow, c.white, c.gold, c.amber, rayAlpha);
        for (let i = 0; i < 7; i++) {
          const ra = -0.78 + i * 0.26 + (rnd(i, tSeed + 21) - 0.5) * 0.14;
          const rLen = burstH * (0.62 + 0.42 * rnd(i, tSeed + 25));
          g.save();
          g.translate(tx, ground - 2 * effSize);
          g.rotate(ra);
          poly(g, [
            [0, 0],
            [-2.4 * effSize, -rLen * 0.30],
            [0, -rLen],
            [2.4 * effSize, -rLen * 0.28],
          ], i % 2 === 0 ? c.white : c.pale, rayAlpha * 0.88);
          g.restore();
        }
        starFlare(g, tx, ground - 4 * effSize, 14 * effSize * grow, 18 * effSize * grow, c, rayAlpha);
      }

      // 6. Front billowing dust puffs & settling ground rubble pebbles on y = 146.
      billowCluster(g, tx - 8 * effSize * (0.6 + 0.5 * dustSpread), ground, cloudW * 0.72, cloudH * 0.72, c, 0.46 * dustAlpha, tSeed + 15);
      billowCluster(g, tx + 9 * effSize * (0.6 + 0.5 * dustSpread), ground, cloudW * 0.72, cloudH * 0.72, c, 0.46 * dustAlpha, tSeed + 22);

      for (let i = 0; i < 6; i++) {
        const px = tx + (i - 2.5) * 8.5 * effSize + (rnd(i, tSeed + 31) - 0.5) * 4 * effSize;
        const ps = (0.34 + 0.32 * rnd(i, tSeed + 33)) * effSize * (1 - 0.25 * ease((t - 0.75) / 0.25));
        heavyRock(g, px, ground - 1.2 * ps, ps, i * 0.8 + rnd(i, tSeed), c, shape.rockShapes, i + tSeed, ink);
      }

      // 7. Heavy outlined rock boulders flying on asymmetric parabolic arcs & settling.
      const bCount = Math.min(shape.boulders.length, perTargetBoulders);
      for (let i = 0; i < bCount; i++) {
        const [dx, peakY, bSize, rotSpd, bSeed] = shape.boulders[i];
        const flight = clamp(t * 1.18);
        const rx = tx + dx * effSize * ease(flight * 1.18);
        const ry = ground - peakY * effSize * 4 * flight * (1 - flight);
        if (ry <= ground + 2) {
          const shrink = 1 - 0.28 * ease((t - 0.60) / 0.40);
          heavyRock(
            g,
            rx,
            Math.min(ground - 1.5 * effSize, ry),
            bSize * effSize * 0.74 * shrink,
            i * 1.1 + t * rotSpd,
            c,
            shape.rockShapes,
            bSeed + tSeed,
            ink
          );
        }
      }
    }

    g.restore();
  }

  registerVfxOverride('earth_wave', { geometry, material, casting, projectile, impact });
})();
