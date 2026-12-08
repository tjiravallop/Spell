// fire_wave — procedural Canvas 2D artwork matching lab/references/fire_wave/sheet.png.
(() => {
  const TAU = Math.PI * 2;
  const GROUND_Y = 146;

  const material = {
    ink: '#2c1218',
    deep: '#5e1a18',
    crimson: '#a62c1c',
    copper: '#dd551e',
    amber: '#f68928',
    gold: '#ffc348',
    pale: '#ffea94',
    core: '#fffdf0',
    ash: '#7a4a3b',
    wardInk: '#2c1b47',
    wardDark: '#49306d',
    wardMid: '#8356ad',
    wardBright: '#d3bbff',
    wardCore: '#f5ebff',
  };

  const geometry = {
    // 4 spiraling flame arms for the casting vortex (frames 1-3)
    spiralArms: [
      { offset: 0.0, sweep: 2.35, reach: 1.04, thick: 1.0 },
      { offset: 1.57, sweep: 2.25, reach: 0.96, thick: 0.92 },
      { offset: 3.14, sweep: 2.35, reach: 1.02, thick: 0.98 },
      { offset: 4.71, sweep: 2.2, reach: 0.94, thick: 0.88 },
    ],
    // Organic backward-curling flame tongues along the wave's back slope (frames 4-8)
    crestLicks: [
      { t: 0.18, reach: 0.16, sweep: 0.10, width: 0.09 },
      { t: 0.42, reach: 0.21, sweep: 0.12, width: 0.11 },
      { t: 0.68, reach: 0.19, sweep: 0.11, width: 0.10 },
    ],
    // Organic curling eruption plumes for ground impact (frames 9-11)
    // [angleFromUp, heightMul, widthMul, curlDir, sway]
    eruptionPlumes: [
      [-1.18, 0.48, 0.72, -1, 0.18],
      [-0.82, 0.74, 0.86, -1, 0.24],
      [-0.42, 0.90, 0.98, -1, 0.22],
      [-0.04, 1.08, 1.12, 1, 0.20],
      [0.36, 0.92, 0.96, 1, 0.24],
      [0.76, 0.74, 0.84, 1, 0.22],
      [1.14, 0.50, 0.70, 1, 0.18],
    ],
    // Detached curling flame tongues & cinders for eruption & dissipation (frames 10-12)
    // [vx, peakY, size, curlDir, delay]
    cinderArcs: [
      [-34, 28, 0.88, -1, 0.04],
      [-24, 46, 1.04, -1, 0.02],
      [-12, 56, 0.98, -1, 0.00],
      [2, 62, 1.12, 1, 0.00],
      [16, 54, 1.00, 1, 0.02],
      [28, 42, 0.92, 1, 0.04],
      [36, 25, 0.80, 1, 0.06],
      [-18, 34, 0.74, 1, 0.08],
      [14, 32, 0.76, -1, 0.09],
      [0, 44, 0.84, -1, 0.05],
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
    return s <= 1.4 ? s : 1.4 + (s - 1.4) * 0.36;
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
    if (!cmds || cmds.length < 2) return;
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

  function strokeCurve(g, cmds, strokeColor, lineWidth = 1, alpha = 1) {
    if (!cmds || cmds.length < 2 || lineWidth <= 0.05 || alpha <= 0.01) return;
    g.save();
    g.globalAlpha *= alpha;
    traceCmds(g, cmds);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.lineWidth = lineWidth;
    g.strokeStyle = strokeColor;
    g.stroke();
    g.restore();
  }

  function poly(g, pts, fill, strokeColor = null, lineWidth = 1) {
    if (!pts || pts.length < 3) return;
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
  }

  function glow(g, x, y, rx, ry, c, alpha) {
    if (rx <= 0.25 || ry <= 0.25 || alpha <= 0.01) return;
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

  function starburst(g, x, y, radius, spikes, rot, c, ink, alpha = 1, upperOnly = false) {
    if (radius <= 0.5 || alpha <= 0.01) return;
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.globalAlpha *= alpha;

    const buildFan = (radMul) => {
      const cmds = [];
      const count = upperOnly ? spikes : spikes;
      const startA = upperOnly ? -Math.PI + 0.14 : 0;
      const endA = upperOnly ? -0.14 : TAU;
      const step = (endA - startA) / count;
      if (upperOnly) cmds.push(['M', -radius * 0.92 * radMul, 1.2]);
      for (let i = 0; i < count; i++) {
        const a0 = startA + i * step;
        const aMid = a0 + step * 0.5;
        const a1 = a0 + step;
        const tipR = radius * radMul * (i % 2 === 0 ? 1.18 : 0.86);
        const valleyR = radius * radMul * 0.26;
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
      if (upperOnly) cmds.push(['Q', radius * 0.45 * radMul, -radius * 0.04 * radMul, radius * 0.92 * radMul, 1.2]);
      cmds.push(['Z']);
      return cmds;
    };

    fillCurve(g, buildFan(1.0), c.gold, ink > 0 ? c.ink : null, ink * 0.85, 1);
    fillCurve(g, buildFan(0.66), c.pale, null, 0, 1);
    g.beginPath();
    g.ellipse(0, upperOnly ? -radius * 0.06 : 0, Math.max(0.2, radius * 0.30), Math.max(0.2, radius * 0.22), 0, 0, TAU);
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
      ['M', -l * 0.45, w * 0.22 * cDir],
      ['C', -l * 0.08, -w * 1.2 * cDir, l * 0.48, -w * 0.95 * cDir, l * 0.64, w * 0.46 * cDir],
      ['C', l * 0.28, -w * 0.22 * cDir, -l * 0.10, -w * 0.26 * cDir, -l * 0.45, w * 0.22 * cDir],
      ['Z'],
    ];

    const grad = g.createLinearGradient(-len * 0.45, 0, len * 0.64, 0);
    grad.addColorStop(0, c.gold);
    grad.addColorStop(0.45, c.copper);
    grad.addColorStop(1, c.crimson);
    fillCurve(g, build(len, thick), grad, ink > 0 ? c.ink : null, Math.max(0.6, ink * 1.05));
    fillCurve(g, build(len * 0.64, thick * 0.52), c.pale);
    g.restore();
  }

  function drawSpiralArm(g, radius, rot, arm, c, ink, widthMul, alpha = 1) {
    const segs = 18;
    const outer = [];
    const inner = [];
    const innerGold = [];
    const outerGold = [];

    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const theta = rot + arm.offset + f * arm.sweep;
      const rCenter = radius * (0.16 + 0.90 * easeOut(f) * arm.reach);
      const halfT = radius * 0.21 * arm.thick * widthMul * Math.sin(Math.PI * Math.pow(f, 0.72));
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);

      outer.push([cos * (rCenter + halfT), sin * (rCenter + halfT)]);
      inner.unshift([cos * Math.max(0.5, rCenter - halfT * 0.85), sin * Math.max(0.5, rCenter - halfT * 0.85)]);

      if (f <= 0.82) {
        const gf = f / 0.82;
        const gHalf = halfT * 0.48 * (1 - gf * 0.35);
        outerGold.push([cos * (rCenter + gHalf * 0.65), sin * (rCenter + gHalf * 0.65)]);
        innerGold.unshift([cos * Math.max(0.4, rCenter - gHalf), sin * Math.max(0.4, rCenter - gHalf)]);
      }
    }

    const pts = outer.concat(inner);
    const grad = g.createRadialGradient(0, 0, radius * 0.1, 0, 0, radius * 1.1);
    grad.addColorStop(0, c.gold);
    grad.addColorStop(0.4, c.amber);
    grad.addColorStop(0.75, c.copper);
    grad.addColorStop(1, c.crimson);

    g.save();
    g.globalAlpha *= alpha;
    poly(g, pts, grad, ink > 0 ? c.ink : null, Math.max(0.7, ink * 1.2));
    if (outerGold.length >= 2) {
      poly(g, outerGold.concat(innerGold), c.pale);
    }
    g.restore();
  }

  function drawWardFlash(g, x, y, u, s, w, c, alpha = 1) {
    if (u <= 0 || u >= 1) return;
    const expand = easeOut(u / 0.45);
    const fade = 1 - ease((u - 0.35) / 0.65);
    const rx = (5 + 10 * expand) * s * Math.max(0.75, w * 0.85);
    const ry = (11 + 17 * expand) * s;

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

    g.strokeStyle = c.wardDark;
    g.lineWidth = Math.max(1.2, 2.2 * s);
    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, 0, TAU);
    g.stroke();

    g.strokeStyle = c.wardBright;
    g.lineWidth = Math.max(0.8, 1.25 * s);
    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, 0, TAU);
    g.stroke();

    g.strokeStyle = c.wardCore;
    g.lineWidth = Math.max(0.5, 0.75 * s);
    g.beginPath();
    g.ellipse(0, 0, rx * 0.72, ry * 0.72, 0, 0, TAU);
    g.stroke();

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + u * 2.4;
      const px = Math.cos(a) * rx;
      const py = Math.sin(a) * ry;
      const sz = Math.max(1, Math.round(1.5 * s));
      g.fillStyle = i % 2 === 0 ? c.wardCore : c.wardBright;
      g.fillRect(Math.round(px - sz * 0.5), Math.round(py - sz * 0.5), sz, sz);
    }
    g.restore();
  }

  function drawContactSplash(g, x, groundY, targetY, u, impScale, w, c, ink, seed) {
    if (u <= 0 || u >= 1) return;
    const burst = easeOut(u / 0.28);
    const fade = 1 - ease((u - 0.3) / 0.7);
    const midY = lerp(groundY - 4 * impScale, targetY + 4 * impScale, 0.45);

    g.save();
    g.globalAlpha *= fade;
    glow(g, x, midY, 16 * impScale * burst, 18 * impScale * burst, c, 0.72);
    starburst(g, x, groundY - 3 * impScale, 12 * impScale * burst, 5, 0, c, ink * 0.75, 0.92, true);

    for (let i = 0; i < 4; i++) {
      const ang = -Math.PI * 0.5 + (i - 1.5) * 0.48;
      const len = (12 + 10 * hash(i, 9, seed)) * impScale * burst;
      const px = x + Math.cos(ang) * len * 0.65;
      const py = groundY + Math.sin(ang) * len;
      crescentWisp(g, px, py, len * 0.55, 3.0 * impScale * w, ang + Math.PI * 0.5, i % 2 ? 1 : -1, c, ink * 0.6, 0.9);
    }
    g.restore();
  }

  function buildWaveCurves(tailX, footX, groundY, crestX, crestY, hookX, hookY, pocketX, pocketY, licks, s, u) {
    const span = Math.max(14, footX - tailX);
    const height = Math.max(10, groundY - crestY);
    const cmds = [];

    // Ground back tail sweeping gracefully upward into an S-curved flame shoulder
    const t0x = tailX;
    const t0y = groundY;
    const tailTipX = tailX - span * 0.06;
    const tailTipY = groundY - height * 0.09;
    cmds.push(['M', t0x, t0y]);
    cmds.push(['Q', tailX - span * 0.05, groundY - height * 0.02, tailTipX, tailTipY]);

    // Smooth back slope studded with backward-curling organic Bezier flame tongues
    let curX = tailX + span * 0.07;
    let curY = groundY - height * 0.14;
    cmds.push(['Q', tailX + span * 0.01, groundY - height * 0.07, curX, curY]);

    const slopeTopX = crestX - span * 0.10;
    const slopeTopY = crestY + height * 0.06;

    for (let i = 0; i < licks.length; i++) {
      const l = licks[i];
      const nextT = l.t;
      const flutter = Math.sin(u * 13 + i * 2.1) * 1.6 * s;
      const baseX = lerp(tailX + span * 0.08, slopeTopX, nextT);
      const baseY = lerp(groundY - height * 0.15, slopeTopY, Math.pow(nextT, 0.86));

      // Smooth concave approach to the flame tongue outer belly
      const tipX = baseX - span * l.sweep - flutter * 0.6;
      const tipY = baseY - height * l.reach - flutter;
      const notchX = baseX + span * 0.045;
      const notchY = baseY - height * (l.reach * 0.36);

      // Outer sweeping belly curling into a pointed tip
      cmds.push(['C',
        lerp(curX, baseX, 0.45), lerp(curY, baseY, 0.45) - height * 0.04,
        baseX - span * (l.sweep * 0.25), baseY - height * (l.reach * 0.72),
        tipX, tipY
      ]);
      // Concave scooped underside returning into the rising wave shoulder
      cmds.push(['C',
        tipX + span * (l.sweep * 0.38), tipY + height * (l.reach * 0.12),
        notchX - span * 0.03, notchY - height * 0.05,
        notchX, notchY
      ]);
      curX = notchX;
      curY = notchY;
    }

    // Sweeping Bezier arch over the crest and curling downward-inward to the pointed hook tip
    cmds.push(['C',
      curX + span * 0.06, curY - height * 0.12,
      crestX - span * 0.12, crestY - height * 0.03,
      crestX + span * 0.04, crestY
    ]);
    cmds.push(['C',
      lerp(crestX, hookX, 0.56), crestY - height * 0.02,
      hookX + span * 0.04, lerp(crestY, hookY, 0.54),
      hookX, hookY
    ]);

    // Deep smooth concave C-curve pocket curling inward under the hook tip down to the planted foot
    cmds.push(['C',
      hookX - span * 0.01, hookY - height * 0.13,
      pocketX + span * 0.09, pocketY - height * 0.20,
      pocketX, pocketY
    ]);
    cmds.push(['C',
      pocketX - span * 0.10, lerp(pocketY, groundY, 0.32),
      lerp(pocketX, footX, 0.32), groundY - height * 0.15,
      footX, groundY
    ]);

    // Ground baseline ripple back to tail
    cmds.push(['C',
      lerp(footX, tailX, 0.32), groundY + 1.1 * s,
      lerp(footX, tailX, 0.66), groundY - 0.5 * s,
      t0x, t0y
    ]);
    cmds.push(['Z']);
    return cmds;
  }

  function drawFireWave(g, frontX, groundY, u, s, w, trail, particles, seed, c, ink, shape) {
    const grow = ease(Math.min(1, u * 1.35 + 0.18));
    const waveLen = lerp(42, 82, grow) * s * clamp(0.7 + 0.3 * w, 0.7, 1.45);
    const rawH = lerp(25, 52, ease(u * 0.85 + 0.15)) * s * w;
    const waveH = Math.min(132, Math.max(14, rawH));

    const hookX = frontX;
    const tailX = Math.max(4, hookX - waveLen);
    const span = Math.max(16, hookX - tailX);

    const crestX = tailX + span * 0.66;
    const crestY = groundY - waveH;
    const curlDrop = lerp(0.56, 0.40, ease(u));
    const hookY = groundY - waveH * curlDrop;
    const pocketX = crestX - span * 0.04;
    const pocketY = groundY - waveH * 0.45;
    const footX = hookX - span * 0.06;

    // Warm ground heat glow underneath the sweeping wave
    glow(g, lerp(tailX, footX, 0.55), groundY - waveH * 0.28, span * 0.62, waveH * 0.54, c, 0.42);

    const waveCmds = buildWaveCurves(
      tailX, footX, groundY, crestX, crestY, hookX, hookY, pocketX, pocketY, shape.crestLicks, s, u
    );

    // 1. Outer wave silhouette + crisp dark ink outline
    const outerGrad = g.createLinearGradient(tailX, crestY, footX, groundY);
    outerGrad.addColorStop(0, c.crimson);
    outerGrad.addColorStop(0.38, c.copper);
    outerGrad.addColorStop(0.76, c.amber);
    outerGrad.addColorStop(1, c.deep);

    g.save();
    fillCurve(g, waveCmds, outerGrad, ink > 0 ? c.ink : null, Math.max(0.9, ink * 1.45));

    // Clip all interior flame layers strictly inside the smooth wave silhouette
    traceCmds(g, waveCmds);
    g.clip();

    // 2. Smooth flowing inner copper-amber flame body curving up into the crest & hook
    const midCmds = [
      ['M', tailX + span * 0.07, groundY + 1],
      ['C', tailX + span * 0.24, groundY - waveH * 0.22, tailX + span * 0.40, groundY - waveH * 0.58, crestX - span * 0.04, crestY + waveH * 0.09],
      ['C', lerp(crestX, hookX, 0.55), crestY + waveH * 0.05, hookX - span * 0.01, lerp(crestY, hookY, 0.58), hookX - span * 0.02, hookY + waveH * 0.02],
      ['C', hookX - span * 0.04, hookY - waveH * 0.08, pocketX + span * 0.09, pocketY - waveH * 0.14, pocketX + span * 0.02, pocketY + waveH * 0.02],
      ['C', pocketX - span * 0.06, lerp(pocketY, groundY, 0.42), lerp(pocketX, footX, 0.4), groundY - waveH * 0.12, footX - span * 0.04, groundY + 1],
      ['Z'],
    ];
    const midGrad = g.createLinearGradient(tailX, groundY, hookX, crestY);
    midGrad.addColorStop(0, c.copper);
    midGrad.addColorStop(0.42, c.amber);
    midGrad.addColorStop(0.84, c.gold);
    midGrad.addColorStop(1, c.pale);
    fillCurve(g, midCmds, midGrad);

    // 3. Flowing curved internal flame ribbons following the wave sweep
    for (let i = 0; i < 4; i++) {
      const f = i / 4;
      const sx0 = lerp(tailX + span * 0.14, tailX + span * 0.44, f);
      const sy0 = groundY - waveH * (0.03 + f * 0.06);
      const waveSwing = Math.sin(u * 12 + i * 1.7) * 1.8 * s;
      const ribCmds = [
        ['M', sx0, sy0],
        ['C',
          lerp(sx0, crestX, 0.42), groundY - waveH * (0.28 + f * 0.14) + waveSwing,
          crestX - span * (0.14 - f * 0.04), crestY + waveH * (0.26 - f * 0.06) - waveSwing,
          lerp(crestX, hookX, 0.34 + f * 0.14), lerp(crestY + waveH * 0.14, hookY, f * 0.45)
        ],
      ];
      strokeCurve(g, ribCmds, i % 2 === 0 ? c.gold : c.copper, Math.max(0.8, (2.5 - f * 0.35) * s * w), 0.9);
    }

    // 4. Signature curved branching white-gold basal seam -> crest spine -> hook tip (matches sheet frames 4-8)
    const hubX = tailX + span * 0.47;
    const hubY = groundY - waveH * 0.19;
    const baseTailX = tailX + span * 0.09;
    const baseFootX = footX - span * 0.06;

    const spineCmds = [
      ['M', baseTailX, groundY - 2.0 * s],
      ['C',
        lerp(baseTailX, hubX, 0.55), groundY - waveH * 0.06,
        hubX - span * 0.06, hubY + waveH * 0.04,
        hubX, hubY
      ],
      ['C',
        hubX + span * 0.08, groundY - waveH * 0.44,
        crestX - span * 0.06, crestY + waveH * 0.16,
        crestX + span * 0.04, crestY + waveH * 0.11
      ],
      ['C',
        lerp(crestX, hookX, 0.56), crestY + waveH * 0.08,
        hookX - span * 0.02, lerp(crestY, hookY, 0.65),
        hookX - span * 0.03, hookY - waveH * 0.02
      ],
    ];
    const footBranchCmds = [
      ['M', hubX - span * 0.02, hubY + waveH * 0.02],
      ['C',
        lerp(hubX, baseFootX, 0.42), groundY - waveH * 0.08,
        lerp(hubX, baseFootX, 0.78), groundY - waveH * 0.04,
        baseFootX, groundY - 1.8 * s
      ],
    ];
    const backVeinCmds = [
      ['M', lerp(baseTailX, hubX, 0.68), groundY - waveH * 0.12],
      ['Q', tailX + span * 0.40, groundY - waveH * 0.42, tailX + span * 0.46, groundY - waveH * 0.64],
    ];

    strokeCurve(g, spineCmds, c.gold, Math.max(1.8, 5.4 * s * w), 0.92);
    strokeCurve(g, footBranchCmds, c.gold, Math.max(1.4, 3.8 * s * w), 0.88);
    strokeCurve(g, backVeinCmds, c.gold, Math.max(1.0, 2.2 * s * w), 0.82);

    strokeCurve(g, spineCmds, c.pale, Math.max(1.1, 2.8 * s * w), 0.96);
    strokeCurve(g, footBranchCmds, c.pale, Math.max(0.9, 2.0 * s * w), 0.92);
    strokeCurve(g, backVeinCmds, c.pale, Math.max(0.6, 1.1 * s * w), 0.85);

    strokeCurve(g, spineCmds, c.core, Math.max(0.6, 1.3 * s * w), 0.98);
    strokeCurve(g, footBranchCmds, c.core, Math.max(0.5, 0.9 * s * w), 0.95);

    // Bright ground junction & hook tip incandescent glows
    glow(g, hubX, groundY - 2.5 * s, span * 0.20, waveH * 0.16, c, 0.86);
    glow(g, hookX - 3 * s, hookY + 1 * s, 7.5 * s, 7.5 * s, c, 0.84);
    g.restore();

    // 5. Detached curling flame wisps & sparks peeling off the back crest (frames 4-8)
    const lickCount = Math.max(2, Math.round(5 * Math.min(1.5, trail)));
    for (let i = 0; i < lickCount; i++) {
      const f = (hash(i, 15, seed) + u * 1.85) % 1;
      const lx = lerp(tailX + span * 0.12, crestX + span * 0.12, f);
      const arcY = groundY - waveH * (0.28 + 0.78 * Math.sin(Math.PI * (0.22 + 0.7 * f)));
      const ly = arcY - (4 + 6 * hash(i, 16, seed)) * s;
      const len = (6.5 + 4.5 * hash(i, 17, seed)) * s * Math.min(1.3, 0.7 + 0.3 * trail);
      const lw = (1.6 + 1.1 * hash(i, 18, seed)) * s * w;
      const ang = -0.35 + f * 0.75;
      crescentWisp(g, lx, ly, len, lw, ang, 1, c, ink * 0.55, 0.88 * Math.sin(Math.PI * f));
    }

    const sparkCount = Math.max(2, Math.round(particles * 0.45 * trail));
    for (let i = 0; i < sparkCount; i++) {
      const f = (hash(i, 23, seed) + u * 2.2) % 1;
      const px = tailX + span * (0.05 + 0.85 * f) - f * 12 * s;
      const py = groundY - (2 + hash(i, 24, seed) * waveH * 0.95);
      const sz = Math.max(1, Math.round((1 + hash(i, 25, seed) * 1.1) * s));
      g.save();
      g.globalAlpha *= 0.85 * Math.sin(Math.PI * f);
      g.fillStyle = i % 3 === 0 ? c.core : i % 2 === 0 ? c.gold : c.amber;
      g.fillRect(Math.round(px), Math.round(py), sz, sz);
      g.restore();
    }
  }

  function drawOrganicPlume(g, ang, h, hw, curlDir, sway, t, c, ink, alpha) {
    if (h < 2 || hw < 0.4 || alpha <= 0.01) return;
    g.save();
    g.rotate(ang);
    g.globalAlpha *= alpha;

    const flutter = Math.sin(t * 14 + ang * 3) * hw * 0.25;
    const tipX = curlDir * h * sway + flutter;
    const tipY = -h;

    const buildPlume = (heightMul, widthMul) => {
      const H = h * heightMul;
      const W = hw * widthMul;
      const tx = tipX * heightMul;
      const ty = -H;
      const dir = curlDir >= 0 ? 1 : -1;

      return [
        ['M', -W * 0.82, 0],
        // Left lower flare sweeping up into a curved flame side-lick
        ['C', -W * 1.25, -H * 0.16, -W * 1.32, -H * 0.42, -W * 0.78 - dir * W * 0.35, -H * 0.56],
        // Smooth concave notch above side-lick curling upward into hooked flame tip
        ['Q', -W * 0.45, -H * 0.46, -W * 0.48 + tx * 0.42, -H * 0.68],
        ['C', -W * 0.42 + tx * 0.65, -H * 0.86, tx - dir * W * 0.35, ty + H * 0.08, tx, ty],
        // Curving back down the trailing edge with a gentle counter-swell
        ['C', tx + dir * W * 0.32, ty + H * 0.18, W * 0.72 + tx * 0.45, -H * 0.74, W * 0.68, -H * 0.52],
        ['C', W * 1.22, -H * 0.38, W * 1.15, -H * 0.14, W * 0.82, 0],
        ['Z'],
      ];
    };

    const outerCmds = buildPlume(1.0, 1.0);
    const grad = g.createLinearGradient(0, 0, tipX, tipY);
    grad.addColorStop(0, c.gold);
    grad.addColorStop(0.28, c.amber);
    grad.addColorStop(0.64, c.copper);
    grad.addColorStop(1, c.crimson);
    fillCurve(g, outerCmds, grad, ink > 0 ? c.ink : null, Math.max(0.75, ink * 1.15));

    const midCmds = buildPlume(0.76, 0.56);
    fillCurve(g, midCmds, c.pale);

    const coreCmds = [
      ['M', -hw * 0.28, 0],
      ['Q', -hw * 0.22, -h * 0.24, tipX * 0.28, -h * 0.44],
      ['Q', hw * 0.24, -h * 0.20, hw * 0.28, 0],
      ['Z'],
    ];
    fillCurve(g, coreCmds, c.core);
    g.restore();
  }

  function drawEruption(g, x, groundY, t, impScale, w, trail, particles, seed, c, ink, shape) {
    const rise = easeOut(t / 0.25);
    const attachedFade = 1 - ease((t - 0.34) / 0.42);
    const overallFade = 1 - ease((t - 0.62) / 0.38);
    if (overallFade <= 0.01) return;

    const maxH = Math.min(132, 54 * impScale * Math.max(0.7, w));
    const baseR = 26 * impScale * Math.max(0.75, w * 0.9);

    g.save();
    g.translate(x, groundY);
    g.globalAlpha *= overallFade;

    // 1. Ambient eruption glow & fiery ground bed
    glow(g, 0, -maxH * 0.24, baseR * 1.55, maxH * 0.75, c, 0.72 * (1 - t * 0.55));
    if (t < 0.78) {
      const bedW = baseR * (0.8 + 0.35 * rise) * (1 - ease((t - 0.45) / 0.33));
      const bedH = 4.5 * impScale * (1 - t * 0.5);
      if (bedW > 1 && bedH > 0.4) {
        g.save();
        g.beginPath();
        g.ellipse(0, 0, bedW, bedH, 0, 0, TAU);
        g.fillStyle = c.crimson;
        g.fill();
        g.beginPath();
        g.ellipse(0, -0.5 * impScale, bedW * 0.72, bedH * 0.7, 0, 0, TAU);
        g.fillStyle = c.amber;
        g.fill();
        g.restore();
      }
    }

    // 2. Radiating organic curved flame plumes (frames 9-11)
    if (attachedFade > 0.02) {
      const plumeScale = rise * (1 - 0.62 * ease((t - 0.34) / 0.44));
      for (let i = 0; i < shape.eruptionPlumes.length; i++) {
        const [ang, hMul, wMul, curlDir, sway] = shape.eruptionPlumes[i];
        const j = 0.88 + 0.24 * hash(i, 31, seed);
        const h = maxH * hMul * j * plumeScale;
        const hw = (5.4 + 1.5 * hash(i, 32, seed)) * impScale * w * wMul * (0.45 + 0.55 * attachedFade);
        drawOrganicPlume(g, ang, h, hw, curlDir, sway, t, c, ink, attachedFade);
      }
    }

    // 3. Blinding white-gold base starburst flash (frames 9-11)
    const flashScale = rise * (1 - 0.78 * ease((t - 0.18) / 0.62));
    if (flashScale > 0.04) {
      starburst(g, 0, -1.5 * impScale, 25 * impScale * flashScale, 7, 0, c, ink * 0.65, 0.98, true);
    }

    // 4. Detached flying flame tongues & curling crescents (frames 10-12)
    if (t > 0.08) {
      const arcCount = Math.min(shape.cinderArcs.length, Math.max(3, Math.round(shape.cinderArcs.length * Math.min(1.2, 0.45 + 0.55 * trail))));
      for (let i = 0; i < arcCount; i++) {
        const [vx, peakY, cSize, curlDir, delay] = shape.cinderArcs[i];
        const f = clamp((t - 0.08 - delay) / 0.85);
        if (f <= 0 || f >= 1) continue;
        const cx = vx * easeOut(f) * impScale * (0.9 + 0.25 * hash(i, 41, seed));
        const cy = Math.min(0, -peakY * impScale * (1.15 * Math.sin(Math.PI * Math.min(0.88, f * 0.82)) + 0.35 * f));
        const len = (9 + 5 * cSize) * impScale * (1 - 0.45 * f);
        const thick = (2.5 + 0.9 * cSize) * impScale * w * (1 - 0.35 * f);
        const ang = Math.atan2(-peakY * (1 - f * 1.3), vx || 0.01) + curlDir * f * 1.4;
        const wAlpha = Math.sin(Math.PI * f) * 0.95;
        crescentWisp(g, cx, cy, len, thick, ang, curlDir, c, ink * 0.7, wAlpha);
      }
    }

    // 5. Subtle dissipating ash wisps in late fade (frames 11-12)
    if (t > 0.38) {
      const ashT = ease((t - 0.38) / 0.62);
      const ashAlpha = Math.sin(Math.PI * ashT) * 0.25;
      if (ashAlpha > 0.01) {
        g.save();
        g.globalAlpha *= ashAlpha;
        g.fillStyle = c.ash;
        for (let i = 0; i < 5; i++) {
          const ax = (i - 2) * 9 * impScale + Math.sin(i * 2.1 + ashT * 3) * 4 * impScale;
          const ay = -(8 + (16 + 14 * hash(i, 51, seed)) * ashT) * impScale;
          g.beginPath();
          g.ellipse(ax, ay, (4 + 5 * ashT) * impScale, (3 + 3.5 * ashT) * impScale, 0, 0, TAU);
          g.fill();
        }
        g.restore();
      }
    }

    // 6. Rising glowing ember specks
    const emberCount = Math.max(4, Math.round(particles * 0.85));
    for (let i = 0; i < emberCount; i++) {
      const life = clamp((t - hash(i, 61, seed) * 0.16) / 0.82);
      if (life <= 0 || life >= 1) continue;
      const spreadA = -Math.PI * (0.1 + 0.8 * hash(i, 62, seed));
      const spd = (18 + 38 * hash(i, 63, seed)) * impScale;
      const ex = Math.cos(spreadA) * spd * easeOut(life) + Math.sin(life * 9 + i) * 3 * impScale;
      const ey = Math.min(0, Math.sin(spreadA) * spd * easeOut(life) - 10 * life * life * impScale);
      const sz = Math.max(1, Math.round((1 + (i % 3 === 0 ? 1 : 0)) * impScale * (1 - life * 0.45)));
      g.save();
      g.globalAlpha *= 1 - ease((life - 0.45) / 0.55);
      g.fillStyle = i % 3 === 0 ? c.core : i % 2 === 0 ? c.gold : c.amber;
      g.fillRect(Math.round(ex - sz * 0.5), Math.round(ey - sz * 0.5), sz, sz);
      g.restore();
    }

    g.restore();
  }

  function resolveScene(ctx) {
    const { x, y, start, targets, scene } = ctx;
    const sx = start?.x ?? 76;
    const sy = start?.y ?? 120;
    const targetList = targets && targets.length
      ? targets
      : [{ slot: 2, x: x || 240, y: y || 120, ward: false, width: 26 }];
    const allTargets = scene?.ts && scene.ts.length ? scene.ts : targetList;
    const far = Math.max(...allTargets.map(t => t.x)) + 14;
    const contactX = t => (scene && typeof scene.contact === 'function')
      ? scene.contact(t)
      : t.x - (t.ward ? (t.width ?? 26) * 0.5 - 3 : 0);
    return { sx, sy, targetList, far, contactX };
  }

  function casting(g, ctx) {
    const { u, scale, settings = {}, geometry: shape = geometry, material: c = material } = ctx;
    if (u <= 0) return;

    const { sx, sy } = resolveScene(ctx);
    const s = safeScale(scale);
    const w = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const particles = settings.particles ?? 18;
    const seed = settings.seed ?? 42;
    const alpha = settings.alpha ?? 1;

    const open = ease(u * 1.4);
    const radius = lerp(7.5, 17.5, open) * s * Math.max(0.7, 0.7 + 0.3 * w);
    const vx = sx + (3 + 4 * open) * s;
    const vy = Math.min(GROUND_Y - radius * 0.72, lerp(sy + 14, GROUND_Y - 15 * s, open));
    const rot = -u * 5.2 + seed * 0.05;

    g.save();
    g.globalAlpha *= alpha * ease(u * 6);

    glow(g, vx, GROUND_Y - 1 * s, radius * 1.35, 5.5 * s, c, 0.48 * open);

    g.save();
    g.translate(vx, vy);

    glow(g, 0, 0, radius * 1.65, radius * 1.65, c, 0.65 * open);

    for (let i = 0; i < shape.spiralArms.length; i++) {
      drawSpiralArm(g, radius, rot, shape.spiralArms[i], c, ink, w, 0.96);
    }

    g.beginPath();
    g.ellipse(0, 0, Math.max(0.5, radius * 0.34), Math.max(0.5, radius * 0.34), 0, 0, TAU);
    g.fillStyle = c.gold;
    g.fill();
    starburst(g, 0, 0, radius * 0.48, 6, rot * 0.7, c, ink * 0.4, 0.95);

    const wispCount = Math.max(2, Math.round(2 + 4 * open * Math.min(1.5, settings.trail ?? 1)));
    for (let i = 0; i < wispCount; i++) {
      const a = rot * 1.15 + (i / wispCount) * TAU + hash(i, 3, seed) * 0.4;
      const dist = radius * (1.05 + 0.25 * hash(i, 4, seed));
      const wx = Math.cos(a) * dist;
      const wy = Math.sin(a) * dist;
      const wLen = (4.5 + 4 * open) * s;
      crescentWisp(g, wx, wy, wLen, 1.8 * s * w, a + Math.PI * 0.55, 1, c, ink * 0.55, 0.9 * open);
    }

    const sparkN = Math.max(3, Math.round(particles * 0.45));
    for (let i = 0; i < sparkN; i++) {
      const f = (hash(i, 5, seed) + u * 1.6) % 1;
      const a = f * TAU + i * 1.3;
      const d = radius * (0.9 + 0.7 * (1 - f));
      const px = Math.cos(a) * d;
      const py = Math.sin(a) * d;
      const sz = Math.max(1, Math.round((1 + hash(i, 6, seed) * 0.8) * s));
      g.fillStyle = i % 2 === 0 ? c.core : c.amber;
      g.fillRect(Math.round(px), Math.round(py), sz, sz);
    }

    g.restore();

    if (u > 0.72) {
      const surge = ease((u - 0.72) / 0.28);
      strokeCurve(
        g,
        [['M', vx - 6 * s, GROUND_Y - 1], ['Q', vx + 5 * s * surge, GROUND_Y - 2.2 * s, vx + 16 * s * surge, GROUND_Y - 1.2 * s]],
        c.pale,
        Math.max(1, 2.2 * s),
        0.85 * surge
      );
    }

    g.restore();
  }

  function projectile(g, ctx) {
    const { u, scale, settings = {}, geometry: shape = geometry, material: c = material } = ctx;
    const { sx, targetList, far, contactX } = resolveScene(ctx);

    const s = safeScale(scale);
    const w = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const imp = settings.impact ?? 1;
    const trail = settings.trail ?? 1;
    const particles = settings.particles ?? 18;
    const seed = settings.seed ?? 42;
    const alpha = settings.alpha ?? 1;

    const launchX = sx + 12 * s;
    const frontX = lerp(launchX, far, clamp(u));

    g.save();
    g.globalAlpha *= alpha;

    drawFireWave(g, frontX, GROUND_Y, u, s, w, trail, particles, seed, c, ink, shape);

    const travelSpan = Math.max(1, far - launchX);
    for (let i = 0; i < targetList.length; i++) {
      const target = targetList[i];
      const cx = contactX(target);
      const hitU = clamp((cx - launchX) / travelSpan);
      if (u < hitU - 0.03) continue;
      const localU = clamp((u - (hitU - 0.03)) / 0.42);
      if (localU <= 0 || localU >= 1) continue;

      if (target.ward) {
        drawWardFlash(g, cx, target.y, localU, s, w, c, 0.95);
      } else {
        drawContactSplash(g, target.x, GROUND_Y, target.y, localU, s * imp, w, c, ink, seed + target.slot * 19);
      }
    }

    g.restore();
  }

  function impact(g, ctx) {
    const { u, scale, settings = {}, geometry: shape = geometry, material: c = material } = ctx;
    const t = u / Math.max(0.1, settings.impactDuration ?? 1);
    if (t < 0 || t >= 1) return;

    const { targetList, far, contactX } = resolveScene(ctx);
    const s = safeScale(scale);
    const w = settings.width ?? 1;
    const ink = settings.ink ?? 1;
    const imp = settings.impact ?? 1;
    const trail = settings.trail ?? 1;
    const particles = settings.particles ?? 18;
    const seed = settings.seed ?? 42;
    const alpha = settings.alpha ?? 1;

    g.save();
    g.globalAlpha *= alpha;

    if (t < 0.14) {
      const dissolve = 1 - ease(t / 0.14);
      g.save();
      g.globalAlpha *= dissolve * 0.72;
      drawFireWave(g, far + 4 * s * t, GROUND_Y, 1, s * (1 - 0.12 * t), w, trail * 0.5, particles * 0.3, seed, c, ink, shape);
      g.restore();
    }

    const multiScale = targetList.length > 2 ? 0.88 : targetList.length === 2 ? 0.94 : 1.0;
    const impScale = s * imp * multiScale;

    for (let i = 0; i < targetList.length; i++) {
      const target = targetList[i];
      if (target.ward) {
        drawWardFlash(g, contactX(target), target.y, t, s, w, c, 1);
      } else {
        drawEruption(
          g,
          target.x,
          GROUND_Y,
          t,
          impScale,
          w,
          trail,
          particles,
          seed + target.slot * 23,
          c,
          ink,
          shape
        );
      }
    }

    g.restore();
  }

  registerVfxOverride('fire_wave', { geometry, material, casting, projectile, impact });
})();
