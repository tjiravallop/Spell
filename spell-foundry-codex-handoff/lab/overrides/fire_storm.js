// fire_storm — procedural Canvas 2D artwork matching lab/references/fire_storm/sheet.png & hero.jpg.
(() => {
  const TAU = Math.PI * 2;
  const GROUND_Y = 146;

  const material = {
    ink: '#2c1218',
    deep: '#5c1b18',
    crimson: '#a62e1c',
    copper: '#db571e',
    amber: '#f68a28',
    gold: '#ffc348',
    pale: '#ffea94',
    core: '#fffdf0',
    smokeDark: '#4a2924',
    smokeMid: '#7b4a3d',
    smokeLight: '#a8715d',
    wardInk: '#2c1b47',
    wardDark: '#49306d',
    wardMid: '#8356ad',
    wardBright: '#d3bbff',
    wardCore: '#f5ebff',
  };

  const geometry = {
    // 4 spiraling flame arms converging around the casting rune ring
    castSpiralArms: [
      { offset: 0.0, sweep: 2.35, reach: 1.05, thick: 1.00 },
      { offset: 1.57, sweep: 2.20, reach: 0.96, thick: 0.92 },
      { offset: 3.14, sweep: 2.35, reach: 1.03, thick: 0.98 },
      { offset: 4.71, sweep: 2.15, reach: 0.94, thick: 0.88 },
    ],
    // 3 hooked vortex arms for the compact traveling fire-cyclone seed projectile
    seedArms: [
      { offset: 0.0, sweep: 2.25, reach: 1.04, thick: 1.02 },
      { offset: 2.09, sweep: 2.15, reach: 0.96, thick: 0.94 },
      { offset: 4.19, sweep: 2.20, reach: 1.00, thick: 0.98 },
    ],
    // Helical spiral ribbons wrapping around the main fire tornado funnel
    funnelRibbons: [
      { phase: 0.0, turns: 2.35, width: 1.15, hot: true },
      { phase: 2.1, turns: 2.20, width: 0.92, hot: true },
      { phase: 4.2, turns: 2.45, width: 0.78, hot: false },
    ],
    // Jagged upward-leaping base flame crown spikes (sheet frames 7-11)
    // [xRatio, heightMul, widthMul, lean]
    baseCrownSpikes: [
      [-0.96, 0.48, 0.72, -0.45],
      [-0.72, 0.76, 0.88, -0.32],
      [-0.46, 0.94, 0.96, -0.18],
      [-0.20, 1.05, 1.02, -0.06],
      [0.06, 1.08, 1.04, 0.08],
      [0.32, 0.96, 0.95, 0.20],
      [0.58, 0.80, 0.86, 0.34],
      [0.86, 0.56, 0.74, 0.48],
    ],
    // Billowing smoke collar puffs flanking the base and upper crown
    // [side, yNorm, radX, radY, drift]
    smokePuffs: [
      [-1.02, 0.06, 12.5, 6.2, -0.4],
      [-0.78, 0.11, 10.2, 5.4, -0.25],
      [0.82, 0.10, 11.0, 5.8, 0.3],
      [1.06, 0.05, 13.0, 6.4, 0.45],
      [-0.86, 0.78, 14.0, 6.8, -0.35],
      [0.84, 0.82, 14.5, 7.0, 0.35],
      [-0.36, 0.96, 16.0, 6.5, -0.15],
      [0.38, 0.94, 15.5, 6.4, 0.18],
    ],
  };

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = v => {
    const t = clamp(v);
    return t * t * (3 - 2 * t);
  };
  const easeOut = v => {
    const t = 1 - clamp(v);
    return 1 - t * t * t;
  };
  const hash = (i, salt, seed) => {
    const n = Math.sin(i * 127.1 + salt * 311.7 + seed * 74.7) * 43758.5453;
    return n - Math.floor(n);
  };

  function safeScale(scale) {
    const s = Math.max(0.2, scale ?? 1);
    return s <= 1.4 ? s : 1.4 + (s - 1.4) * 0.34;
  }

  function traceCmds(g, cmds) {
    g.beginPath();
    for (let i = 0; i < cmds.length; i++) {
      const cmd = cmds[i];
      const op = cmd[0];
      if (op === 'M') g.moveTo(cmd[1], cmd[2]);
      else if (op === 'L') g.lineTo(cmd[1], cmd[2]);
      else if (op === 'Q') g.quadraticCurveTo(cmd[1], cmd[2], cmd[3], cmd[4]);
      else if (op === 'C') g.bezierCurveTo(cmd[1], cmd[2], cmd[3], cmd[4], cmd[5], cmd[6]);
      else if (op === 'Z') g.closePath();
    }
  }

  function fillCurve(g, cmds, fill, strokeColor = null, lineWidth = 1, alpha = 1) {
    if (!cmds || cmds.length < 2 || alpha <= 0.01) return;
    g.save();
    g.globalAlpha *= alpha;
    traceCmds(g, cmds);
    if (strokeColor && lineWidth > 0) {
      g.lineJoin = 'round';
      g.lineCap = 'round';
      g.lineWidth = lineWidth;
      g.strokeStyle = strokeColor;
      g.stroke();
    }
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    g.restore();
  }

  function poly(g, pts, fill, strokeColor = null, lineWidth = 1, alpha = 1) {
    if (!pts || pts.length < 3 || alpha <= 0.01) return;
    g.save();
    g.globalAlpha *= alpha;
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) g.moveTo(pts[i][0], pts[i][1]);
      else g.lineTo(pts[i][0], pts[i][1]);
    }
    g.closePath();
    if (strokeColor && lineWidth > 0) {
      g.lineJoin = 'round';
      g.lineCap = 'round';
      g.lineWidth = lineWidth;
      g.strokeStyle = strokeColor;
      g.stroke();
    }
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    g.restore();
  }

  function strokePts(g, pts, color, lineWidth = 1, alpha = 1) {
    if (!pts || pts.length < 2 || lineWidth <= 0.05 || alpha <= 0.01) return;
    g.save();
    g.globalAlpha *= alpha;
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) g.moveTo(pts[i][0], pts[i][1]);
      else g.lineTo(pts[i][0], pts[i][1]);
    }
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.lineWidth = lineWidth;
    g.strokeStyle = color;
    g.stroke();
    g.restore();
  }

  function ellipseRing(g, x, y, rx, ry, color, width, alpha = 1, dash = null) {
    if (rx <= 0.25 || ry <= 0.25 || alpha <= 0.01 || width <= 0.05) return;
    g.save();
    g.globalAlpha *= alpha;
    g.strokeStyle = color;
    g.lineWidth = width;
    if (dash) g.setLineDash(dash);
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, TAU);
    g.stroke();
    g.restore();
  }

  function glow(g, x, y, rx, ry, c, alpha) {
    if (rx <= 0.3 || ry <= 0.3 || alpha <= 0.01) return;
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, c.core);
    grad.addColorStop(0.26, c.gold);
    grad.addColorStop(0.62, c.copper + '88');
    grad.addColorStop(1, c.crimson + '00');
    g.globalAlpha *= alpha;
    g.fillStyle = grad;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }

  function smokeGlow(g, x, y, rx, ry, c, alpha) {
    if (rx <= 0.4 || ry <= 0.4 || alpha <= 0.01) return;
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    const grad = g.createRadialGradient(0, 0, 0.1, 0, 0, 1);
    grad.addColorStop(0, c.smokeDark + 'cc');
    grad.addColorStop(0.55, c.smokeMid + '88');
    grad.addColorStop(1, c.smokeLight + '00');
    g.globalAlpha *= alpha;
    g.fillStyle = grad;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }

  function starburst(g, x, y, radius, spikes, rot, c, ink, alpha = 1, upperOnly = false) {
    if (radius <= 0.4 || alpha <= 0.01) return;
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.globalAlpha *= alpha;

    const buildFan = radMul => {
      const cmds = [];
      const startA = upperOnly ? -Math.PI + 0.14 : 0;
      const endA = upperOnly ? -0.14 : TAU;
      const step = (endA - startA) / spikes;
      if (upperOnly) cmds.push(['M', -radius * 0.92 * radMul, 1.0]);
      for (let i = 0; i < spikes; i++) {
        const a0 = startA + i * step;
        const aMid = a0 + step * 0.5;
        const a1 = a0 + step;
        const tipR = radius * radMul * (i % 2 === 0 ? 1.18 : 0.85);
        const valleyR = radius * radMul * 0.25;
        const sx = Math.cos(a0) * valleyR;
        const sy = Math.sin(a0) * valleyR;
        const tx = Math.cos(aMid) * tipR;
        const ty = Math.sin(aMid) * tipR;
        const ex = Math.cos(a1) * valleyR;
        const ey = Math.sin(a1) * valleyR;
        if (i === 0 && !upperOnly) cmds.push(['M', sx, sy]);
        else if (i === 0 && upperOnly) cmds.push(['Q', -radius * 0.45 * radMul, -radius * 0.04 * radMul, sx, sy]);
        cmds.push(['Q', Math.cos(aMid - step * 0.16) * tipR * 0.44, Math.sin(aMid - step * 0.16) * tipR * 0.44, tx, ty]);
        cmds.push(['Q', Math.cos(aMid + step * 0.16) * tipR * 0.44, Math.sin(aMid + step * 0.16) * tipR * 0.44, ex, ey]);
      }
      if (upperOnly) cmds.push(['Q', radius * 0.45 * radMul, -radius * 0.04 * radMul, radius * 0.92 * radMul, 1.0]);
      cmds.push(['Z']);
      return cmds;
    };

    fillCurve(g, buildFan(1.0), c.amber, ink > 0 ? c.ink : null, ink * 0.85, 1);
    fillCurve(g, buildFan(0.66), c.pale, null, 0, 1);
    g.beginPath();
    g.ellipse(0, upperOnly ? -radius * 0.05 : 0, Math.max(0.2, radius * 0.28), Math.max(0.2, radius * 0.22), 0, 0, TAU);
    g.fillStyle = c.core;
    g.fill();
    g.restore();
  }

  function crescentWisp(g, x, y, len, thick, angle, curl, c, ink, alpha = 1) {
    if (len <= 0.8 || thick <= 0.2 || alpha <= 0.01) return;
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.globalAlpha *= alpha;

    const cDir = curl >= 0 ? 1 : -1;
    const build = (l, w) => [
      ['M', -l * 0.46, w * 0.22 * cDir],
      ['C', -l * 0.08, -w * 1.2 * cDir, l * 0.48, -w * 0.96 * cDir, l * 0.65, w * 0.46 * cDir],
      ['C', l * 0.28, -w * 0.22 * cDir, -l * 0.10, -w * 0.26 * cDir, -l * 0.46, w * 0.22 * cDir],
      ['Z'],
    ];

    const grad = g.createLinearGradient(-len * 0.46, 0, len * 0.65, 0);
    grad.addColorStop(0, c.gold);
    grad.addColorStop(0.45, c.copper);
    grad.addColorStop(1, c.crimson);
    fillCurve(g, build(len, thick), grad, ink > 0 ? c.ink : null, Math.max(0.55, ink * 1.0));
    fillCurve(g, build(len * 0.62, thick * 0.50), c.pale);
    g.restore();
  }

  function drawSpiralArm(g, radius, rot, arm, c, ink, widthMul, alpha = 1, rxRatio = 1) {
    const segs = 18;
    const outer = [];
    const inner = [];
    const outerGold = [];
    const innerGold = [];

    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const theta = rot + arm.offset + f * arm.sweep;
      const rCenter = radius * (0.18 + 0.88 * easeOut(f) * arm.reach);
      const halfT = radius * 0.19 * arm.thick * widthMul * Math.sin(Math.PI * Math.pow(f, 0.70));
      const cos = Math.cos(theta) * rxRatio;
      const sin = Math.sin(theta);

      outer.push([cos * (rCenter + halfT), sin * (rCenter + halfT)]);
      inner.unshift([cos * Math.max(0.5, rCenter - halfT * 0.82), sin * Math.max(0.5, rCenter - halfT * 0.82)]);

      if (f <= 0.82) {
        const gf = f / 0.82;
        const gHalf = halfT * 0.46 * (1 - gf * 0.35);
        outerGold.push([cos * (rCenter + gHalf * 0.65), sin * (rCenter + gHalf * 0.65)]);
        innerGold.unshift([cos * Math.max(0.4, rCenter - gHalf), sin * Math.max(0.4, rCenter - gHalf)]);
      }
    }

    const grad = g.createRadialGradient(0, 0, radius * 0.08, 0, 0, radius * 1.1);
    grad.addColorStop(0, c.gold);
    grad.addColorStop(0.42, c.amber);
    grad.addColorStop(0.76, c.copper);
    grad.addColorStop(1, c.crimson);

    poly(g, outer.concat(inner), grad, ink > 0 ? c.ink : null, Math.max(0.65, ink * 1.15), alpha);
    if (outerGold.length >= 2) {
      poly(g, outerGold.concat(innerGold), c.pale, null, 0, alpha);
    }
  }

  function drawFlameEmblem(g, r, c, ink, alpha = 1) {
    if (r <= 1 || alpha <= 0.01) return;
    g.save();
    g.globalAlpha *= alpha;
    const outer = [
      ['M', 0, r * 0.72],
      ['C', -r * 0.72, r * 0.56, -r * 0.80, -r * 0.08, -r * 0.25, -r * 0.46],
      ['Q', -r * 0.32, -r * 0.16, -r * 0.04, -r * 0.96],
      ['C', r * 0.28, -r * 0.54, r * 0.82, -r * 0.04, r * 0.58, r * 0.52],
      ['Q', r * 0.36, r * 0.72, 0, r * 0.72],
      ['Z'],
    ];
    fillCurve(g, outer, c.gold, ink > 0 ? c.ink : null, Math.max(0.55, ink * 0.9));
    const mid = [
      ['M', 0, r * 0.56],
      ['C', -r * 0.42, r * 0.42, -r * 0.44, -r * 0.04, -r * 0.02, -r * 0.62],
      ['C', r * 0.38, -r * 0.10, r * 0.40, r * 0.44, 0, r * 0.56],
      ['Z'],
    ];
    fillCurve(g, mid, c.pale);
    const core = [
      ['M', 0, r * 0.36],
      ['Q', -r * 0.20, r * 0.10, 0, -r * 0.28],
      ['Q', r * 0.20, r * 0.10, 0, r * 0.36],
      ['Z'],
    ];
    fillCurve(g, core, c.core);
    g.restore();
  }

  function drawWardRing(g, x, y, u, s, w, c, alpha = 1) {
    if (u <= 0 || u >= 1) return;
    const expand = easeOut(u / 0.42);
    const fade = 1 - ease((u - 0.38) / 0.62);
    const rx = (5.5 + 10.5 * expand) * s * Math.max(0.75, w * 0.85);
    const ry = (11.5 + 17.5 * expand) * s;

    g.save();
    g.translate(x, y);
    g.globalAlpha *= alpha * fade;

    const grad = g.createRadialGradient(0, 0, 0, 0, 0, ry);
    grad.addColorStop(0, c.wardCore + 'aa');
    grad.addColorStop(0.45, c.wardMid + '55');
    grad.addColorStop(1, c.wardDark + '00');
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(0, 0, rx * 1.25, ry * 1.15, 0, 0, TAU);
    g.fill();

    ellipseRing(g, 0, 0, rx, ry, c.wardInk, Math.max(1.4, 2.5 * s), 0.9);
    ellipseRing(g, 0, 0, rx, ry, c.wardBright, Math.max(0.85, 1.3 * s), 0.98);
    ellipseRing(g, 0, 0, rx * 0.74, ry * 0.74, c.wardCore, Math.max(0.55, 0.8 * s), 0.92, [3 * s, 2.5 * s]);

    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + u * 2.8;
      const px = Math.cos(a) * rx;
      const py = Math.sin(a) * ry;
      const sz = Math.max(1, Math.round(1.5 * s));
      g.fillStyle = i % 2 === 0 ? c.wardCore : c.wardBright;
      g.fillRect(Math.round(px - sz * 0.5), Math.round(py - sz * 0.5), sz, sz);
    }
    g.restore();
  }

  function resolveScene(ctx) {
    const { x, y, start, targets, scene } = ctx;
    const sx = start?.x ?? 76;
    const sy = start?.y ?? 120;
    const main = scene?.main ?? targets?.[0] ?? { slot: 2, x: x || 240, y: y || 120, ward: false, width: 26 };
    const targetList = targets && targets.length ? targets : [main];
    const contactX = t => (scene && typeof scene.contact === 'function')
      ? scene.contact(t)
      : t.x - (t.ward ? (t.width ?? 26) * 0.5 - 3 : 0);
    return { sx, sy, main, targetList, contactX };
  }

  // ---------------------------------------------------------------------------
  // PHASE 1: CASTING (u = 0..1)
  // Swirling fiery rune ring & converging flame seed orb at start (x=76, y=120)
  // ---------------------------------------------------------------------------
  function casting(g, ctx) {
    const { u, scale, settings = {}, geometry: shape = geometry, material: c = material } = ctx;
    if (u <= 0) return;

    const { sx, sy } = resolveScene(ctx);
    const s = safeScale(scale);
    const w = clamp(settings.width ?? 1, 0.45, 2.2);
    const ink = settings.ink ?? 1;
    const trail = clamp(settings.trail ?? 1, 0, 2.5);
    const particles = settings.particles ?? 18;
    const seed = settings.seed ?? 42;
    const rotMul = settings.rotation ?? 1;
    const alpha = settings.alpha ?? 1;

    const open = ease(u * 2.1);
    const compress = 1 - 0.18 * ease((u - 0.65) / 0.35);
    const ringR = (21 * open * compress + 1.5 * Math.sin(u * 20) * u) * s * Math.max(0.75, 0.72 + 0.28 * w);
    const rx = ringR * 0.62;
    const ry = ringR;
    const spin = u * 4.4 * rotMul + seed * 0.03;

    g.save();
    g.globalAlpha *= alpha * ease(u * 5.5);

    // Subtle ground heat reflection directly under the casting ring
    glow(g, sx, GROUND_Y - 1 * s, rx * 1.45, 4.8 * s, c, 0.42 * open);

    g.save();
    g.translate(sx, sy);

    // Warm radiant aura
    glow(g, 0, 0, rx * 1.9, ry * 1.45, c, 0.68 * open);

    // Swirling fiery rune ring (matches hero.jpg Panel 1)
    ellipseRing(g, 0, 0, rx, ry, c.ink, Math.max(1.0, 2.4 * s * (ink > 0 ? 1 : 0)), 0.75 * open);
    ellipseRing(g, 0, 0, rx, ry, c.crimson, Math.max(1.0, 2.0 * s), 0.85 * open);
    ellipseRing(g, 0, 0, rx * 0.94, ry * 0.94, c.amber, Math.max(0.7, 1.2 * s), 0.92 * open, [4.5 * s, 2.8 * s]);
    ellipseRing(g, 0, 0, rx * 0.74, ry * 0.74, c.gold, Math.max(0.65, 1.05 * s), 0.94 * open);
    ellipseRing(g, 0, 0, rx * 0.54, ry * 0.54, c.pale, Math.max(0.5, 0.75 * s), 0.82 * open, [2.5 * s, 3.2 * s]);

    // Rotating rune ticks & cardinal diamond nodes around the portal ring
    const tickCount = 12;
    g.save();
    g.globalAlpha *= 0.88 * open;
    g.strokeStyle = c.pale;
    g.lineWidth = Math.max(0.6, 0.85 * s);
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * TAU + spin * 0.8;
      g.beginPath();
      g.moveTo(Math.cos(a) * rx * 0.68, Math.sin(a) * ry * 0.68);
      g.lineTo(Math.cos(a) * rx * 0.84, Math.sin(a) * ry * 0.84);
      g.stroke();
      if (i % 3 === 0) {
        const dx = Math.cos(a) * rx * 0.96;
        const dy = Math.sin(a) * ry * 0.96;
        const dr = 1.9 * s;
        poly(g, [[dx, dy - dr], [dx + dr * 0.8, dy], [dx, dy + dr], [dx - dr * 0.8, dy]], c.core, ink > 0 ? c.ink : null, ink * 0.6);
      }
    }
    g.restore();

    // Swept orbiting flame arcs circling the rune portal
    const arms = shape.castSpiralArms ?? geometry.castSpiralArms;
    for (let i = 0; i < arms.length; i++) {
      const arm = arms[i];
      drawSpiralArm(g, ringR * (0.98 + 0.14 * (1 - u)), -spin * 1.15, arm, c, ink * 0.75, w * 0.75, 0.78 * open, 0.70);
    }

    // Orbiting outer crescent flame wisps
    const wispCount = Math.max(2, Math.round(4 * Math.min(1.5, 0.4 + 0.6 * trail)));
    for (let i = 0; i < wispCount; i++) {
      const a = -spin * 1.4 + (i / wispCount) * TAU;
      const distX = rx * (1.14 + 0.14 * Math.sin(u * 10 + i));
      const distY = ry * (1.10 + 0.14 * Math.cos(u * 10 + i));
      const wx = Math.cos(a) * distX;
      const wy = Math.sin(a) * distY;
      const tang = Math.atan2(Math.cos(a) * distY, -Math.sin(a) * distX);
      crescentWisp(g, wx, wy, (6 + 5 * open) * s, 2.0 * s * w, tang, 1, c, ink * 0.6, 0.9 * open);
    }

    // Converging flame seed orb at the center of the rune ring
    const orbScale = lerp(0.32, 1.05, ease(u * 1.15)) * (1 + 0.12 * Math.sin(u * 26) * u);
    const orbR = 9.5 * s * orbScale * Math.max(0.8, w * 0.85);
    const orbGrad = g.createRadialGradient(-orbR * 0.2, -orbR * 0.2, 0.2, 0, 0, orbR);
    orbGrad.addColorStop(0, c.core);
    orbGrad.addColorStop(0.32, c.gold);
    orbGrad.addColorStop(0.70, c.copper);
    orbGrad.addColorStop(1, c.crimson);
    g.save();
    g.beginPath();
    g.ellipse(0, 0, orbR, orbR * 0.96, 0, 0, TAU);
    if (ink > 0) {
      g.lineWidth = Math.max(0.7, ink * 1.15);
      g.strokeStyle = c.ink;
      g.stroke();
    }
    g.fillStyle = orbGrad;
    g.fill();
    g.restore();

    // Inner flame emblem + swirling highlight inside the converging orb
    drawFlameEmblem(g, orbR * 0.92, c, ink * 0.55, 0.95);
    starburst(g, 0, 0, orbR * 0.62 * (0.65 + 0.45 * u), 4, spin * 1.3, c, 0, 0.85);

    // Inward-spiraling ember particles converging into the seed orb
    const n = Math.max(3, Math.round(particles * 0.72));
    for (let i = 0; i < n; i++) {
      const f = (hash(i, 1, seed) + u * 1.55) % 1;
      const dist = (1 - ease(f)) * (32 * s * (0.72 + 0.48 * hash(i, 2, seed)));
      const ang = hash(i, 3, seed) * TAU - f * 4.8 * rotMul;
      const px = Math.cos(ang) * dist * 0.78;
      const py = Math.sin(ang) * dist;
      const sz = Math.max(1, Math.round((1 + hash(i, 4, seed) * 1.1) * s));
      g.save();
      g.globalAlpha *= Math.sin(Math.PI * f) * 0.95;
      g.fillStyle = i % 3 === 0 ? c.core : i % 2 === 0 ? c.gold : c.amber;
      g.fillRect(Math.round(px - sz * 0.5), Math.round(py - sz * 0.5), sz, sz);
      g.restore();
    }

    // Final release flash & forward telegraph glint (u > 0.76)
    if (u > 0.76) {
      const surge = ease((u - 0.76) / 0.24);
      poly(g, [
        [-4 * s, 0],
        [0, -2.4 * s * surge],
        [18 * s * surge, 0],
        [0, 2.4 * s * surge],
      ], c.core, null, 0, 0.92 * surge);
    }

    g.restore();
    g.restore();
  }

  // ---------------------------------------------------------------------------
  // PHASE 2: PROJECTILE (u = 0..1)
  // Traveling fire-cyclone seed projectile from start to scene.main
  // (No main tornado spawned before impact!)
  // ---------------------------------------------------------------------------
  function projectile(g, ctx) {
    const { x, y, u, scale, settings = {}, geometry: shape = geometry, material: c = material, start, scene } = ctx;
    const s = safeScale(scale);
    const w = clamp(settings.width ?? 1, 0.45, 2.2);
    const ink = settings.ink ?? 1;
    const trail = clamp(settings.trail ?? 1, 0, 2.5);
    const particles = settings.particles ?? 18;
    const seed = settings.seed ?? 42;
    const rotMul = settings.rotation ?? 1;
    const alpha = settings.alpha ?? 1;

    // Smooth continuous travel from start (76, 120) to scene.main when scene+start exist;
    // falls back to explicit (x, y) if invoked standalone without scene/start.
    let px = x ?? 160;
    let py = y ?? 120;
    let dirAngle = 0;
    if (start && scene?.main) {
      const targetX = scene.contact ? scene.contact(scene.main) : scene.main.x;
      const targetY = scene.main.y ?? 120;
      const arcLift = 9 * s;
      px = lerp(start.x, targetX, u);
      py = lerp(start.y, targetY, u) - Math.sin(u * Math.PI) * arcLift;
      const dx = targetX - start.x;
      const dy = (targetY - start.y) - Math.cos(u * Math.PI) * Math.PI * arcLift;
      dirAngle = Math.atan2(dy, Math.max(1, dx));
    }

    const spin = -u * 14.5 * rotMul + seed * 0.07;
    const coreR = (11.5 + 2.2 * Math.sin(u * 18)) * s * Math.max(0.75, 0.72 + 0.28 * w);
    const wakeLen = Math.min((32 + 24 * easeOut(u * 1.4)) * s * Math.min(1.6, 0.35 + 0.65 * trail), Math.max(10 * s, px - 6));

    g.save();
    g.globalAlpha *= alpha;
    g.translate(px, py);

    // Subtle ground heat shadow skimming beneath the flying seed
    const groundDist = Math.max(6, GROUND_Y - py);
    const groundShadowAlpha = clamp(1 - groundDist / 65) * 0.36;
    if (groundShadowAlpha > 0.02) {
      glow(g, 0, groundDist, coreR * 1.45, 3.6 * s, c, groundShadowAlpha);
    }

    g.rotate(dirAngle);

    // 1. Trailing helical wake & flame wisps behind the seed
    if (trail > 0.05 && wakeLen > 3) {
      const wakeFade = ease(u * 6);
      const wakeH = coreR * 0.86 * w;
      const tailCmds = [
        ['M', 2 * s, -wakeH * 0.68],
        ['C', -wakeLen * 0.28, -wakeH * 1.05, -wakeLen * 0.66, -wakeH * 0.42 + Math.sin(u * 22) * 3 * s, -wakeLen, Math.sin(u * 16) * 2.5 * s],
        ['C', -wakeLen * 0.68, wakeH * 0.54 + Math.cos(u * 20) * 3 * s, -wakeLen * 0.28, wakeH * 0.98, 2 * s, wakeH * 0.68],
        ['Z'],
      ];
      const tailGrad = g.createLinearGradient(0, 0, -wakeLen, 0);
      tailGrad.addColorStop(0, c.copper + 'ee');
      tailGrad.addColorStop(0.5, c.crimson + 'bb');
      tailGrad.addColorStop(1, c.deep + '00');
      fillCurve(g, tailCmds, tailGrad, ink > 0 ? c.ink : null, Math.max(0.6, ink * 0.9), 0.85 * wakeFade);

      // Helical trailing flame ribbons coiling down the wake
      const ribbonCount = trail > 0.7 ? 2 : 1;
      for (let r = 0; r < ribbonCount; r++) {
        const phase = r * Math.PI - u * 22 * rotMul;
        const ptsTop = [];
        const ptsBot = [];
        const segs = 14;
        for (let i = 0; i <= segs; i++) {
          const f = i / segs;
          const rx = -f * wakeLen * 0.94;
          const amp = wakeH * (0.72 * (1 - f * 0.65));
          const ry = Math.sin(f * 6.8 + phase) * amp;
          const hw = (2.1 - r * 0.5) * s * (1 - f * 0.75) * Math.max(0.7, w * 0.8);
          ptsTop.push([rx, ry - hw]);
          ptsBot.unshift([rx, ry + hw]);
        }
        poly(g, ptsTop.concat(ptsBot), r === 0 ? c.gold : c.amber, null, 0, 0.9 * wakeFade);
      }

      // Detached crescent flame wisps peeling off the wake
      const wispN = Math.max(1, Math.round(3 * Math.min(1.5, trail)));
      for (let i = 0; i < wispN; i++) {
        const f = (hash(i, 11, seed) + u * 2.6) % 1;
        const wx = -wakeLen * (0.22 + 0.75 * f);
        const side = i % 2 === 0 ? -1 : 1;
        const wy = side * wakeH * (0.45 + 0.55 * f);
        crescentWisp(g, wx, wy, (6 + 4 * (1 - f)) * s, 1.8 * s * w, Math.PI + side * 0.45, side, c, ink * 0.55, Math.sin(Math.PI * f) * 0.88);
      }
    }

    // 2. Trailing ember sparks
    const sparkCount = Math.max(2, Math.round(particles * 0.65 * Math.min(1.5, 0.35 + 0.65 * trail)));
    for (let i = 0; i < sparkCount; i++) {
      const f = (hash(i, 21, seed) + u * (2.2 + 0.8 * hash(i, 22, seed))) % 1;
      const sxPos = -f * (wakeLen + 14 * s);
      const syPos = (hash(i, 23, seed) - 0.5) * coreR * (1.8 + f * 1.1);
      const sz = Math.max(1, Math.round((1 + (i % 3 === 0 ? 1 : 0)) * s * (1 - f * 0.4)));
      g.save();
      g.globalAlpha *= Math.sin(Math.PI * f) * 0.92;
      g.fillStyle = i % 3 === 0 ? c.core : i % 2 === 0 ? c.gold : c.amber;
      g.fillRect(Math.round(sxPos - sz * 0.5), Math.round(syPos - sz * 0.5), sz, sz);
      g.restore();
    }

    // 3. Spinning Fire-Cyclone Seed Core (compact vortex with hooked arms & helical ribbons)
    glow(g, 0, 0, coreR * 1.75, coreR * 1.55, c, 0.72);

    // Back helical ribbon loops wrapping behind the vortex core
    for (let i = 0; i < 2; i++) {
      const a = spin * 1.2 + i * Math.PI;
      const rx = coreR * 1.12;
      const ry = coreR * 0.55;
      g.save();
      g.rotate(i === 0 ? 0.42 : -0.42);
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, a, a + Math.PI * 0.85);
      if (ink > 0) {
        g.strokeStyle = c.ink;
        g.lineWidth = Math.max(1.2, 2.8 * s * w);
        g.stroke();
      }
      g.strokeStyle = c.crimson;
      g.lineWidth = Math.max(0.9, 1.9 * s * w);
      g.stroke();
      g.restore();
    }

    // Hooked spinning vortex arms (distinct cyclone silhouette, unlike a round shot)
    const arms = shape.seedArms ?? geometry.seedArms;
    for (let i = 0; i < arms.length; i++) {
      drawSpiralArm(g, coreR * 1.12, spin, arms[i], c, ink, w * 0.9, 0.98, 1);
    }

    // Swirled inner vortex ring + hollow/blazing cyclone eye
    ellipseRing(g, 0, 0, coreR * 0.46, coreR * 0.44, c.ink, Math.max(0.8, 1.4 * s * (ink > 0 ? 1 : 0)), 0.7);
    ellipseRing(g, 0, 0, coreR * 0.44, coreR * 0.42, c.gold, Math.max(0.8, 1.5 * s), 0.95);
    starburst(g, 0, 0, coreR * 0.56, 4, -spin * 0.8, c, ink * 0.5, 0.96);

    // Front helical flame ribbons crossing in front of the core
    for (let i = 0; i < 2; i++) {
      const a = spin * 1.2 + i * Math.PI + Math.PI;
      const rx = coreR * 1.16;
      const ry = coreR * 0.54;
      g.save();
      g.rotate(i === 0 ? 0.42 : -0.42);
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, a, a + Math.PI * 0.78);
      if (ink > 0) {
        g.strokeStyle = c.ink;
        g.lineWidth = Math.max(1.1, 2.5 * s * w);
        g.stroke();
      }
      g.strokeStyle = c.gold;
      g.lineWidth = Math.max(0.8, 1.6 * s * w);
      g.stroke();
      g.strokeStyle = c.pale;
      g.lineWidth = Math.max(0.45, 0.75 * s * w);
      g.stroke();
      g.restore();
    }

    g.restore();
  }

  // ---------------------------------------------------------------------------
  // IMPACT HELPERS: Fire Tornado + Ground Ring + Crown + Smoke + Target Hits
  // ---------------------------------------------------------------------------
  function drawGroundVortexRing(g, cx, groundY, radius, t, s, w, c, ink, alpha) {
    if (radius <= 1 || alpha <= 0.01) return;
    const ry = radius * 0.23;
    const rot = t * 14;

    g.save();
    g.translate(cx, groundY);
    g.globalAlpha *= alpha;

    // Ground glow pool
    glow(g, 0, -1 * s, radius * 1.45, ry * 2.2, c, 0.72);

    // Outer dark ink & crimson base bed
    g.beginPath();
    g.ellipse(0, 0, radius, ry, 0, 0, TAU);
    if (ink > 0) {
      g.strokeStyle = c.ink;
      g.lineWidth = Math.max(1.0, 2.2 * s);
      g.stroke();
    }
    const bedGrad = g.createRadialGradient(0, 0, radius * 0.08, 0, 0, radius);
    bedGrad.addColorStop(0, c.core);
    bedGrad.addColorStop(0.28, c.gold);
    bedGrad.addColorStop(0.65, c.copper + 'cc');
    bedGrad.addColorStop(1, c.crimson + '44');
    g.fillStyle = bedGrad;
    g.fill();

    // Segmented rotating concentric fire rings (matches sheet frames 1-11)
    ellipseRing(g, 0, 0, radius * 0.96, ry * 0.96, c.amber, Math.max(0.9, 1.7 * s * w), 0.92, [6 * s, 3 * s]);
    ellipseRing(g, 0, 0, radius * 0.72, ry * 0.72, c.gold, Math.max(0.75, 1.3 * s * w), 0.95);
    ellipseRing(g, 0, 0, radius * 0.45, ry * 0.45, c.pale, Math.max(0.6, 1.0 * s), 0.95);

    // Orbiting bright sparks & flame beads around the ring perimeter
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU - rot;
      const rr = radius * (0.78 + 0.20 * ((i % 3) / 2));
      const px = Math.cos(a) * rr;
      const py = Math.sin(a) * rr * 0.23;
      const sz = Math.max(1, Math.round((i % 2 === 0 ? 1.8 : 1.1) * s));
      g.fillStyle = i % 3 === 0 ? c.core : c.gold;
      g.fillRect(Math.round(px - sz * 0.5), Math.round(py - sz * 0.5), sz, sz);
    }

    g.restore();
  }

  function drawBaseFlameCrown(g, cx, groundY, baseR, crownH, t, s, w, c, ink, spikes, alpha) {
    if (crownH <= 1.5 || alpha <= 0.01) return;
    g.save();
    g.translate(cx, groundY);
    g.globalAlpha *= alpha;

    // Sharp jagged outer flame collar (matches sheet frames 7-11)
    for (let i = 0; i < spikes.length; i++) {
      const [xr, hMul, wMul, lean] = spikes[i];
      const jitter = 0.85 + 0.22 * Math.sin(t * 28 + i * 2.3);
      const bx = xr * baseR;
      const sh = crownH * hMul * jitter;
      const sw = 4.6 * s * w * wMul;
      const tipX = bx + lean * sh * 0.65;
      const tipY = -sh;

      const cmds = [
        ['M', bx - sw, 0],
        ['Q', bx - sw * 0.85, -sh * 0.42, tipX, tipY],
        ['Q', bx + sw * 0.85, -sh * 0.40, bx + sw, 0],
        ['Z'],
      ];
      const grad = g.createLinearGradient(bx, 0, tipX, tipY);
      grad.addColorStop(0, c.pale);
      grad.addColorStop(0.32, c.gold);
      grad.addColorStop(0.72, c.copper);
      grad.addColorStop(1, c.crimson);
      fillCurve(g, cmds, grad, ink > 0 ? c.ink : null, Math.max(0.55, ink * 0.9), 0.94);

      const innerCmds = [
        ['M', bx - sw * 0.48, 0],
        ['Q', bx - sw * 0.25, -sh * 0.36, lerp(bx, tipX, 0.72), tipY * 0.72],
        ['Q', bx + sw * 0.25, -sh * 0.34, bx + sw * 0.48, 0],
        ['Z'],
      ];
      fillCurve(g, innerCmds, c.core, null, 0, 0.9);
    }

    // Incandescent core flash right at the tornado base waist
    starburst(g, 0, -1.5 * s, Math.max(4, baseR * 0.52), 7, 0, c, ink * 0.5, 0.96, true);
    g.restore();
  }

  function drawFireTornadoFunnel(g, cx, groundY, funnelH, waistR, topR, t, spin, s, w, trail, c, ink, ribbons, bodyAlpha) {
    if (funnelH <= 3 || bodyAlpha <= 0.01) return;
    const segs = 22;

    // Helper for funnel centerline sway and radius at normalized height v in [0, 1]
    const centerXAt = v => cx + Math.sin(v * 4.2 - spin * 0.55) * (3.2 * s * v) + Math.cos(v * 7.5 - spin * 0.9) * (1.2 * s * v);
    const radiusAt = v => {
      // Narrow pinch around v=0.06, sweeping outward into a wide muscular bell-cap at v=0.88..1.0
      const flare = Math.pow(v, 1.25);
      const capTaper = v > 0.88 ? 1 - Math.pow((v - 0.88) / 0.12, 1.6) * 0.22 : 1;
      const baseFoot = v < 0.08 ? lerp(1.38, 1.0, ease(v / 0.08)) : 1.0;
      const ripple = 1 + 0.06 * Math.sin(v * 14 - spin * 1.4);
      return (waistR * baseFoot + (topR - waistR) * flare) * capTaper * ripple;
    };

    // Build outer funnel silhouette polygon
    const leftPts = [];
    const rightPts = [];
    for (let i = 0; i <= segs; i++) {
      const v = i / segs;
      const fx = centerXAt(v);
      const fy = groundY - v * funnelH;
      const rr = radiusAt(v);
      leftPts.push([fx - rr, fy]);
      rightPts.unshift([fx + rr, fy]);
    }
    // Rounded swirling top crown dome
    const topCx = centerXAt(1);
    const topY = groundY - funnelH;
    const topRx = radiusAt(1);
    const domePts = [
      [topCx + topRx * 0.62, topY - topRx * 0.12],
      [topCx, topY - topRx * 0.20],
      [topCx - topRx * 0.62, topY - topRx * 0.12],
    ];
    const funnelPoly = leftPts.concat(domePts, rightPts);

    g.save();
    g.globalAlpha *= bodyAlpha;

    // 1. Back-side helical bands (behind the funnel body for 3D depth)
    for (let r = 0; r < ribbons.length; r++) {
      const rb = ribbons[r];
      const segsR = 26;
      const ptsA = [];
      const ptsB = [];
      for (let i = 0; i <= segsR; i++) {
        const v = i / segsR;
        const ang = v * rb.turns * TAU + rb.phase - spin * 1.55;
        if (Math.sin(ang) >= 0.08) {
          if (ptsA.length >= 2) {
            poly(g, ptsA.concat(ptsB.reverse()), c.deep, ink > 0 ? c.ink : null, ink * 0.7, 0.82);
          }
          ptsA.length = 0;
          ptsB.length = 0;
          continue;
        }
        const fx = centerXAt(v);
        const fy = groundY - v * funnelH;
        const rr = radiusAt(v) * 1.07;
        const px = fx + Math.cos(ang) * rr;
        const py = fy + Math.sin(ang) * rr * 0.23;
        const thick = (1.6 + 2.4 * v) * s * w * rb.width;
        ptsA.push([px, py - thick]);
        ptsB.push([px, py + thick]);
      }
      if (ptsA.length >= 2) {
        poly(g, ptsA.concat(ptsB.reverse()), c.deep, ink > 0 ? c.ink : null, ink * 0.7, 0.82);
      }
    }

    // 2. Main funnel body silhouette + crisp dark ink outline
    const bodyGrad = g.createLinearGradient(cx, groundY, cx, topY - topRx * 0.2);
    bodyGrad.addColorStop(0.0, c.gold);
    bodyGrad.addColorStop(0.18, c.amber);
    bodyGrad.addColorStop(0.45, c.copper);
    bodyGrad.addColorStop(0.76, c.crimson);
    bodyGrad.addColorStop(1.0, c.deep);
    poly(g, funnelPoly, bodyGrad, ink > 0 ? c.ink : null, Math.max(0.85, ink * 1.45));

    // 3. Interior clipped swirling flame folds, smoke shadows, & glowing core column
    g.save();
    g.beginPath();
    for (let i = 0; i < funnelPoly.length; i++) {
      if (i === 0) g.moveTo(funnelPoly[i][0], funnelPoly[i][1]);
      else g.lineTo(funnelPoly[i][0], funnelPoly[i][1]);
    }
    g.closePath();
    g.clip();

    // Inner smoky dark folds curling across the upper bell (matches sheet frames 6-10)
    for (let i = 0; i < 6; i++) {
      const v0 = 0.24 + i * 0.12;
      const y0 = groundY - v0 * funnelH;
      const r0 = radiusAt(v0);
      const sx0 = centerXAt(v0) - r0 * 0.95;
      const ex0 = centerXAt(v0 + 0.14) + r0 * 0.95;
      const ey0 = groundY - (v0 + 0.14) * funnelH;
      const foldCmds = [
        ['M', sx0, y0 + 2 * s],
        ['Q', centerXAt(v0 + 0.06), y0 - 4 * s * Math.sin(spin + i), ex0, ey0 - 1 * s],
        ['L', ex0, ey0 - (5.5 + 2.5 * v0) * s],
        ['Q', centerXAt(v0 + 0.06), y0 - (7.5 + 3 * v0) * s, sx0, y0 - (4 + 2 * v0) * s],
        ['Z'],
      ];
      fillCurve(g, foldCmds, i >= 3 ? c.smokeDark : c.deep, null, 0, i >= 3 ? 0.62 : 0.48);
    }

    // Blazing central inner core column tapering upward from the ground waist
    const coreLeft = [];
    const coreRight = [];
    for (let i = 0; i <= 16; i++) {
      const v = i / 16;
      const fx = centerXAt(v);
      const fy = groundY - v * funnelH * 0.88;
      const cr = radiusAt(v) * lerp(0.62, 0.20, Math.pow(v, 0.7));
      coreLeft.push([fx - cr, fy]);
      coreRight.unshift([fx + cr, fy]);
    }
    const coreGrad = g.createLinearGradient(cx, groundY, cx, groundY - funnelH * 0.88);
    coreGrad.addColorStop(0.0, c.core);
    coreGrad.addColorStop(0.28, c.pale);
    coreGrad.addColorStop(0.65, c.amber);
    coreGrad.addColorStop(1.0, c.crimson + '00');
    poly(g, coreLeft.concat(coreRight), coreGrad, null, 0, 0.88);

    // Diagonal ascending copper/amber/gold interior swirl bands
    for (let b = 0; b < 5; b++) {
      const fOff = b * 0.20;
      const pts1 = [];
      const pts2 = [];
      for (let i = 0; i <= 18; i++) {
        const v = clamp(0.04 + (i / 18) * 0.92);
        const ang = v * 12.5 + fOff * TAU - spin * 1.45;
        const fx = centerXAt(v) + Math.cos(ang) * radiusAt(v) * 0.82;
        const fy = groundY - v * funnelH + Math.sin(ang) * radiusAt(v) * 0.16;
        const bw = (1.6 + 1.8 * v) * s * w;
        pts1.push([fx, fy - bw]);
        pts2.unshift([fx, fy + bw]);
      }
      poly(g, pts1.concat(pts2), b % 2 === 0 ? c.amber : c.copper, null, 0, 0.68);
    }

    g.restore(); // end funnel clip

    // 4. Front-side helical blazing spiral ribbons (gold -> pale -> white-hot!)
    for (let r = 0; r < ribbons.length; r++) {
      const rb = ribbons[r];
      const segsR = 32;
      let segA = [];
      let segB = [];
      let segCoreA = [];
      let segCoreB = [];

      const flushSegment = () => {
        if (segA.length >= 2) {
          const outerCol = rb.hot ? c.gold : c.amber;
          poly(g, segA.concat(segB.reverse()), outerCol, ink > 0 ? c.ink : null, Math.max(0.45, ink * 0.75), 0.95);
          if (rb.hot && segCoreA.length >= 2) {
            poly(g, segCoreA.concat(segCoreB.reverse()), r === 0 ? c.core : c.pale, null, 0, 0.96);
          }
        }
        segA = [];
        segB = [];
        segCoreA = [];
        segCoreB = [];
      };

      for (let i = 0; i <= segsR; i++) {
        const v = i / segsR;
        const ang = v * rb.turns * TAU + rb.phase - spin * 1.55;
        if (Math.sin(ang) < -0.08) {
          flushSegment();
          continue;
        }
        const fx = centerXAt(v);
        const fy = groundY - v * funnelH;
        const rr = radiusAt(v) * 1.03;
        const px = fx + Math.cos(ang) * rr;
        const py = fy + Math.sin(ang) * rr * 0.24;
        const frontWeight = clamp((Math.sin(ang) + 0.1) / 1.1);
        const thick = (1.2 + 2.3 * v) * s * w * rb.width * (0.55 + 0.45 * frontWeight);
        const coreThick = thick * 0.48;
        segA.push([px, py - thick]);
        segB.push([px, py + thick]);
        segCoreA.push([px, py - coreThick]);
        segCoreB.push([px, py + coreThick]);
      }
      flushSegment();
    }

    // 5. Detached flame wisps peeling off the upper rim & edges (respects trail)
    const wispCount = Math.max(2, Math.round(6 * Math.min(1.5, 0.35 + 0.65 * trail)));
    for (let i = 0; i < wispCount; i++) {
      const f = (i / wispCount + t * 1.8) % 1;
      const v = 0.25 + 0.74 * f;
      const ang = v * 11 - spin * 1.6 + i * 1.3;
      const rr = radiusAt(v) * 1.14;
      const wx = centerXAt(v) + Math.cos(ang) * rr;
      const wy = groundY - v * funnelH + Math.sin(ang) * rr * 0.22;
      const tang = Math.atan2(Math.cos(ang) * 0.24 * rr - 14 * s, -Math.sin(ang) * rr);
      crescentWisp(g, wx, wy, (6.5 + 5 * v) * s, (1.6 + 1.1 * v) * s * w, tang, Math.cos(ang) >= 0 ? 1 : -1, c, ink * 0.55, 0.9 * Math.sin(Math.PI * f));
    }

    g.restore();
  }

  function drawSmokeSwirls(g, cx, groundY, funnelH, topR, baseR, puffs, t, spin, s, c, alpha) {
    if (alpha <= 0.01) return;
    g.save();
    g.globalAlpha *= alpha;
    for (let i = 0; i < puffs.length; i++) {
      const [side, yNorm, rx0, ry0, drift] = puffs[i];
      const wobble = Math.sin(t * 10 + i * 1.9) * 3 * s;
      const expand = 1 + 0.45 * ease((t - 0.55) / 0.45);
      const px = cx + side * (yNorm > 0.5 ? topR : baseR) * (0.95 + 0.25 * expand) + drift * 14 * s * Math.max(0, t - 0.5) + wobble;
      const py = groundY - yNorm * funnelH - 12 * s * Math.max(0, t - 0.6);
      const rx = rx0 * s * expand;
      const ry = ry0 * s * expand;
      smokeGlow(g, px, py, rx, ry, c, 0.78);
    }
    g.restore();
  }

  function drawTargetHitBurst(g, target, groundY, localT, impScale, w, particles, seed, c, ink, isMain) {
    if (localT <= 0 || localT >= 1) return;
    const burst = easeOut(localT / 0.25);
    const fade = 1 - ease((localT - 0.35) / 0.65);
    if (fade <= 0.01) return;

    const tx = target.x;
    const ty = target.y;

    g.save();
    g.globalAlpha *= fade;

    // Ground scorch ring & ember splash at target feet (especially visible on adjacent targets!)
    const footR = (isMain ? 12 : 16) * impScale * burst;
    ellipseRing(g, tx, groundY, footR, footR * 0.24, c.amber, Math.max(0.8, 1.3 * impScale), 0.78);
    glow(g, tx, ty, (isMain ? 13 : 17) * impScale * burst, (isMain ? 14 : 18) * impScale * burst, c, isMain ? 0.45 : 0.72);

    if (!isMain) {
      // Adjacent targets engulfed by side-sweeping flame licks & chest flare
      for (let i = 0; i < 4; i++) {
        const ang = -Math.PI * 0.5 + (i - 1.5) * 0.46;
        const len = (11 + 8 * hash(i, 71, seed)) * impScale * burst;
        const px = tx + Math.cos(ang) * 7 * impScale;
        const py = groundY - 4 * impScale + Math.sin(ang) * len * 0.45;
        crescentWisp(g, px, py, len, 2.6 * impScale * w, ang, i % 2 ? 1 : -1, c, ink * 0.6, 0.92);
      }
      starburst(g, tx, ty, 10 * impScale * burst, 5, localT * 3, c, ink * 0.55, 0.92);
    } else {
      // Main target chest starburst inside the lower tornado core
      starburst(g, tx, ty, 12 * impScale * burst, 6, localT * 4, c, 0, 0.85);
    }

    // Per-target flying ember sparks
    const n = Math.max(2, Math.round(particles * (isMain ? 0.25 : 0.38)));
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI * (0.1 + 0.8 * hash(i, 74, seed));
      const dist = (6 + 20 * hash(i, 75, seed)) * impScale * easeOut(localT);
      const ex = tx + Math.cos(ang) * dist;
      const ey = ty + Math.sin(ang) * dist - 8 * localT * localT * impScale;
      const sz = Math.max(1, Math.round((1 + (i % 2)) * impScale));
      g.fillStyle = i % 3 === 0 ? c.core : c.gold;
      g.fillRect(Math.round(ex), Math.round(ey), sz, sz);
    }

    g.restore();
  }

  // ---------------------------------------------------------------------------
  // PHASE 3: IMPACT (u = 0..1)
  // Massive Fire Tornado funnel erupting on ground y=146 centered at scene.main.x,
  // spreading heat/embers across adjacent targets + per-target hit/ward ring,
  // then dissolving cleanly into drifting smoke curls and embers (u = 0.72..1.0).
  // ---------------------------------------------------------------------------
  function impact(g, ctx) {
    const { u, scale, settings = {}, geometry: shape = geometry, material: c = material } = ctx;
    const t = u / Math.max(0.1, settings.impactDuration ?? 1);
    if (t < 0 || t >= 1) return;

    const { main, targetList, contactX } = resolveScene(ctx);
    const s = safeScale(scale);
    const w = clamp(settings.width ?? 1, 0.45, 2.2);
    const ink = settings.ink ?? 1;
    const imp = clamp(settings.impact ?? 1, 0.35, 2.2);
    const trail = clamp(settings.trail ?? 1, 0, 2.5);
    const particles = settings.particles ?? 18;
    const seed = settings.seed ?? 42;
    const rotMul = settings.rotation ?? 1;
    const alpha = settings.alpha ?? 1;

    const impScale = s * imp;
    const wMul = Math.max(0.72, 0.70 + 0.30 * w);
    const cx = main.x;
    const spin = t * 13.5 * rotMul + seed * 0.05;

    // Envelope matching sheet.png:
    // t=0.00..0.14: ignition ground ring + thin rising spiral arcs (frames 1-3)
    // t=0.12..0.72: full tornado funnel eruption & sustain (frames 4-10)
    // t=0.72..1.00: clean dissolution into drifting smoke curls & embers (frames 11-16)
    const ringGrow = easeOut(t / 0.16);
    const ringFade = 1 - ease((t - 0.70) / 0.30);
    const funnelRise = easeOut((t - 0.06) / 0.30);
    const funnelBodyFade = 1 - ease((t - 0.64) / 0.18);
    const dissolveT = clamp((t - 0.68) / 0.32);

    const maxH = Math.min(132, 90 * impScale);
    const funnelH = maxH * (0.28 + 0.72 * funnelRise) * (1 - 0.10 * dissolveT);
    const groundRingR = (14 + 22 * ringGrow) * impScale * wMul;
    const waistR = (4.8 + 2.8 * funnelRise) * impScale * wMul;
    const topR = (13 + 22 * funnelRise) * impScale * wMul * (1 + 0.18 * dissolveT);

    g.save();
    g.globalAlpha *= alpha;

    // 1. Wide ambient heat glow behind the storm
    const ambientAlpha = (0.58 * funnelRise + 0.25 * ringGrow) * (1 - ease((t - 0.60) / 0.38));
    if (ambientAlpha > 0.01) {
      glow(g, cx, GROUND_Y - funnelH * 0.45, topR * 1.85, funnelH * 0.75 + 16 * impScale, c, ambientAlpha);
    }

    // 2. Back billowing smoke puffs behind upper crown & ground collar
    const smokeVis = Math.sin(Math.PI * clamp((t - 0.16) / 0.84));
    if (smokeVis > 0.01) {
      drawSmokeSwirls(
        g, cx, GROUND_Y, funnelH, topR, groundRingR * 0.92,
        shape.smokePuffs ?? geometry.smokePuffs,
        t, spin, impScale, c, smokeVis * 0.72
      );
    }

    // 3. Blazing fiery ground ring at y=146 (frames 1-15)
    if (ringFade > 0.01) {
      drawGroundVortexRing(g, cx, GROUND_Y, groundRingR * (1 - 0.18 * dissolveT), t, impScale, w, c, ink * 0.75, ringFade);
    }

    // 4. Early ignition rising vortex arcs (frames 1-4, t = 0.00..0.24)
    if (t < 0.24) {
      const earlyFade = Math.sin(Math.PI * clamp(t / 0.24));
      const arcH = maxH * 0.62 * easeOut(t / 0.20);
      for (let i = 0; i < 4; i++) {
        const pts = [];
        for (let j = 0; j <= 12; j++) {
          const v = j / 12;
          const a = v * 4.5 + i * 1.57 - spin * 1.4;
          const rr = lerp(groundRingR * 0.78, topR * 0.72, v * 0.7);
          pts.push([cx + Math.cos(a) * rr, GROUND_Y - v * arcH + Math.sin(a) * rr * 0.22]);
        }
        strokePts(g, pts, i % 2 === 0 ? c.gold : c.amber, Math.max(0.9, 1.8 * impScale * w), 0.86 * earlyFade);
      }
    }

    // 5. Main Fire Tornado Funnel (frames 4-11, t = 0.06..0.82)
    if (t >= 0.06 && funnelBodyFade > 0.01) {
      drawFireTornadoFunnel(
        g, cx, GROUND_Y, funnelH, waistR, topR,
        t, spin, impScale, w, trail, c, ink,
        shape.funnelRibbons ?? geometry.funnelRibbons,
        funnelBodyFade * ease((t - 0.06) / 0.10)
      );
    }

    // 6. Fiery Base Flame Crown Collar (peaking around frames 7-10, t = 0.18..0.82)
    const crownEnv = ease((t - 0.12) / 0.16) * (1 - ease((t - 0.66) / 0.22));
    if (crownEnv > 0.01) {
      const surgeCrown = 1 + 0.36 * Math.sin(Math.PI * clamp((t - 0.48) / 0.26));
      const crownH = 23 * impScale * surgeCrown * crownEnv;
      drawBaseFlameCrown(
        g, cx, GROUND_Y, groundRingR * 0.96, crownH,
        t, impScale, w, c, ink,
        shape.baseCrownSpikes ?? geometry.baseCrownSpikes,
        crownEnv
      );
    }

    // 7. Clean Dissolution Phase (t = 0.66..1.0, frames 11-16):
    // Thinning spiral flame wisps + rising curling smoke clouds
    if (t > 0.64) {
      const d = clamp((t - 0.64) / 0.36);
      const wispAlpha = (1 - ease(d / 0.78)) * 0.88;
      if (wispAlpha > 0.02) {
        const ribbons = shape.funnelRibbons ?? geometry.funnelRibbons;
        for (let r = 0; r < ribbons.length; r++) {
          const rb = ribbons[r];
          const pts = [];
          for (let i = 0; i <= 20; i++) {
            const v = i / 20;
            const ang = v * rb.turns * TAU + rb.phase - spin * 1.25;
            const rr = lerp(waistR * 1.4, topR * (1.1 + 0.35 * d), Math.pow(v, 1.1));
            pts.push([cx + Math.cos(ang) * rr, GROUND_Y - v * funnelH * (1 + 0.12 * d) + Math.sin(ang) * rr * 0.22]);
          }
          strokePts(g, pts, r === 0 ? c.gold : c.amber, Math.max(0.7, (2.2 - 1.5 * d) * impScale * w), wispAlpha);
        }
      }

      // Drifting curling smoke clouds rising out of the dying vortex
      const smokeDissolve = Math.sin(Math.PI * d) * 0.78;
      if (smokeDissolve > 0.01) {
        for (let i = 0; i < 8; i++) {
          const v = 0.12 + (i / 7) * 0.84;
          const a = v * 5.8 + i * 1.2 - spin * 0.45;
          const rr = lerp(waistR * 1.6, topR * 1.15, v) * (1 + 0.42 * d);
          const sxPos = cx + Math.cos(a) * rr * 0.78;
          const syPos = GROUND_Y - v * funnelH - (10 + 18 * hash(i, 81, seed)) * d * impScale;
          smokeGlow(g, sxPos, syPos, (10 + 9 * v + 7 * d) * impScale, (6.5 + 4.5 * d) * impScale, c, smokeDissolve);
        }
      }
    }

    // 8. Spreading heat waves & per-target hits / purple ward rings across adjacent `targets`
    for (let i = 0; i < targetList.length; i++) {
      const target = targetList[i];
      const isMain = target === main || target.slot === main.slot;
      const delay = isMain ? 0.04 : 0.14;
      const localT = clamp((t - delay) / 0.80);
      if (localT <= 0 || localT >= 1) continue;

      if (target.ward) {
        drawWardRing(g, contactX(target), target.y, localT, s, w, c, 0.98);
      } else {
        drawTargetHitBurst(g, target, GROUND_Y, localT, impScale, w, particles, seed + target.slot * 29, c, ink, isMain);
      }

      // Sweeping ground heat arc from main tornado out to adjacent targets
      if (!isMain && t < 0.72) {
        const arcFade = Math.sin(Math.PI * clamp((t - 0.08) / 0.64)) * 0.82;
        if (arcFade > 0.02) {
          const midX = lerp(cx, contactX(target), 0.52);
          const dir = target.x >= cx ? 1 : -1;
          strokePts(
            g,
            [
              [cx + dir * groundRingR * 0.45, GROUND_Y - 2 * impScale],
              [midX, GROUND_Y - (8 + 4 * Math.sin(t * 24 + i)) * impScale],
              [contactX(target), GROUND_Y - 3 * impScale],
            ],
            target.ward ? c.wardBright : c.gold,
            Math.max(0.8, 1.6 * impScale * w),
            arcFade
          );
        }
      }
    }

    // 9. Rising spiraling embers across the full tornado lifetime (t = 0..1)
    const emberCount = Math.max(4, Math.round(particles * 1.15));
    for (let i = 0; i < emberCount; i++) {
      const startDelay = hash(i, 91, seed) * 0.35;
      const life = clamp((t - startDelay) / 0.78);
      if (life <= 0 || life >= 1) continue;
      const v = clamp(life * (0.85 + 0.35 * hash(i, 92, seed)));
      const ang = v * (6.5 + 4 * hash(i, 93, seed)) - spin * 0.8 + i * 1.7;
      const spread = lerp(groundRingR * 0.65, topR * 1.45, v) * (0.75 + 0.5 * hash(i, 94, seed));
      const ex = cx + Math.cos(ang) * spread;
      const ey = GROUND_Y - v * (funnelH + 22 * impScale);
      const sz = Math.max(1, Math.round((1 + (i % 3 === 0 ? 1 : 0)) * impScale * (1 - life * 0.45)));
      g.save();
      g.globalAlpha *= Math.sin(Math.PI * life) * 0.94;
      g.fillStyle = i % 3 === 0 ? c.core : i % 2 === 0 ? c.gold : c.amber;
      g.fillRect(Math.round(ex - sz * 0.5), Math.round(ey - sz * 0.5), sz, sz);
      g.restore();
    }

    g.restore();
  }

  registerVfxOverride('fire_storm', { geometry, material, casting, projectile, impact });
})();
