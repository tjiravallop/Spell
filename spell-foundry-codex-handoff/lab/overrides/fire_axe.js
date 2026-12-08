// fire_axe — independent authoring entry. No reference raster access.
// Procedural Canvas 2D implementation authored from lab/references/fire_axe/sheet.png with enhanced fire VFX.
(() => {
  const material = {
    ink: '#2b1318',
    umber: '#571e1e',
    crimson: '#9e2e20',
    copper: '#d95722',
    amber: '#f28c2c',
    gold: '#ffc65c',
    pale: '#ffe99c',
    white: '#fff8de',
    smoke: '#6e493b',
    smokeLight: '#9c6c54',
  };

  const geometry = {
    // Double-headed crescent battle axe centered at (0,0) when upright (handle down +y, head at -y).
    // In local axe-head coords, head center is at (0,0), handle extends down to y = +30.
    leftBlade: [[-3,-7],[-11,-9],[-22,-17],[-22,-10],[-25,-2],[-25,3],[-21,11],[-22,17],[-11,10],[-3,6]],
    rightBlade: [[3,-7],[11,-9],[22,-17],[22,-10],[25,-2],[25,3],[21,11],[22,17],[11,10],[3,6]],
    leftEdge: [[-22,-17],[-22,-10],[-25,-2],[-25,3],[-21,11],[-22,17],[-16,11],[-19,3],[-19,-3],[-16,-10]],
    rightEdge: [[22,-17],[22,-10],[25,-2],[25,3],[21,11],[22,17],[16,11],[19,3],[19,-3],[16,-10]],
    coreDiamond: [[0, -7], [5, 0], [0, 7], [-5, 0]],
    // Asymmetric embers & charred chunks for impact burst [dx, peakY, size, isRock].
    burst: [
      [-26, 28, 0.85, 1], [-17, 46, 1.0, 0], [-9, 36, 0.75, 1],
      [7, 50, 1.05, 0], [15, 40, 0.90, 1], [25, 44, 0.80, 0],
      [30, 22, 0.70, 1], [-31, 19, 0.65, 0], [20, 24, 0.75, 0],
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

  function drawAxe(g, shape, c, ink = 1) {
    // Handle (from y = -12 down to y = +32)
    const shaft = [[-2.2, -13], [0, -16], [2.2, -13], [2.0, 29], [0, 33], [-2.0, 29]];
    if (ink > 0) strokePts(g, shaft, c.ink, Math.max(1, ink * 1.5), 1, true);
    poly(g, shaft, c.umber);
    poly(g, [[-1.2, -13], [0.4, -15], [0.8, 29], [-1.0, 29]], c.crimson);
    g.fillStyle = c.gold;
    g.fillRect(-1, -10, 1, 38);
    g.fillStyle = c.copper;
    for (let y = 15; y < 28; y += 3) g.fillRect(-1, y, 3, 1);
    // Pommel gem
    poly(g, [[0, 27], [2.8, 30], [0, 33.5], [-2.8, 30]], c.gold);
    poly(g, [[0, 28.5], [1.4, 30], [0, 31.8], [-1.4, 30]], c.white);

    // Left & right crescent axe blades
    for (const [bladePts, edgePts, dir] of [
      [shape.leftBlade, shape.leftEdge, -1],
      [shape.rightBlade, shape.rightEdge, 1],
    ]) {
      if (ink > 0) strokePts(g, bladePts, c.ink, Math.max(1.1, ink * 1.7), 1, true);
      poly(g, bladePts, c.umber);
      poly(g, [[dir*5,-4],[dir*21,-15],[dir*16,-6],[dir*18,2],[dir*6,3]], c.copper);
      poly(g, [[dir*7,4],[dir*18,5],[dir*21,14],[dir*11,8]], c.crimson);
      // Inner molten veins
      poly(g, [[dir * 4, -4], [dir * 12, -9], [dir * 14, 0], [dir * 12, 9], [dir * 4, 4]], c.crimson);
      poly(g, [[dir * 5, -2], [dir * 11, -5], [dir * 12, 0], [dir * 11, 5], [dir * 5, 2]], c.copper);
      // Bright heated cutting edge
      poly(g, edgePts, c.pale);
      strokePts(g, edgePts.slice(1, 7), c.pale, 0.9, 0.95);
    }

    // Center hub & glowing fire core diamond
    const hub = [[0, -9], [6, -3], [6, 3], [0, 9], [-6, 3], [-6, -3]];
    if (ink > 0) strokePts(g, hub, c.ink, Math.max(1, ink * 1.4), 1, true);
    poly(g, hub, c.copper);
    poly(g, shape.coreDiamond, c.amber);
    poly(g, [[0, -4.5], [3, 0], [0, 4.5], [-3, 0]], c.pale);
    poly(g, [[0, -2.2], [1.6, 0], [0, 2.2], [-1.6, 0]], c.white);
  }

  function seal(g, radius, opacity, c) {
    if (radius <= 0.5 || opacity <= 0.01) return;
    g.save();
    g.globalAlpha *= opacity;
    g.fillStyle = c.copper;
    g.globalAlpha *= 0.22;
    g.beginPath();
    g.ellipse(0, 0, radius, radius * 0.23, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha /= 0.22;
    g.strokeStyle = c.gold;
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(0, 0, radius, radius * 0.23, 0, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = c.pale;
    g.lineWidth = 0.7;
    g.beginPath();
    g.ellipse(0, 0, radius * 0.76, radius * 0.16, 0, 0, Math.PI * 2);
    g.stroke();
    for (let i = 0; i < 14; i++) {
      const a = i * Math.PI / 7;
      g.fillStyle = i % 2 === 0 ? c.white : c.amber;
      g.fillRect(Math.round(Math.cos(a) * radius * 0.87), Math.round(Math.sin(a) * radius * 0.19), 2, 1);
    }
    poly(g, [[-7, 0], [0, -2.5], [7, 0], [0, 2.5]], c.white);
    g.restore();
  }

  function flameTongue(g, x, y, h, w, lean, c, alpha = 1) {
    if (h < 1 || w < 0.5) return;
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    g.beginPath();
    g.moveTo(-w, 0);
    g.quadraticCurveTo(-w * 1.1, -h * 0.45, lean, -h);
    g.quadraticCurveTo(w * 1.1, -h * 0.45, w, 0);
    g.closePath();
    g.fillStyle = c.copper;
    g.fill();

    g.beginPath();
    g.moveTo(-w * 0.62, 0);
    g.quadraticCurveTo(-w * 0.55, -h * 0.4, lean * 0.85, -h * 0.8);
    g.quadraticCurveTo(w * 0.55, -h * 0.4, w * 0.62, 0);
    g.closePath();
    g.fillStyle = c.gold;
    g.fill();

    g.beginPath();
    g.moveTo(-w * 0.28, 0);
    g.quadraticCurveTo(0, -h * 0.35, lean * 0.5, -h * 0.52);
    g.quadraticCurveTo(w * 0.25, -h * 0.25, w * 0.28, 0);
    g.closePath();
    g.fillStyle = c.white;
    g.fill();
    g.restore();
  }

  function flameRibbon(g, radius, height, u, c) {
    g.save();
    g.globalAlpha *= ease(u * 3.5);
    for (let i = 0; i < 2; i++) {
      const yb = -height * (0.14 + i * 0.40);
      const sway = Math.sin(u * 5 + i * 2.2) * radius * 0.24;
      g.beginPath();
      g.moveTo(-radius * 0.72 + sway, yb + height * 0.08);
      g.bezierCurveTo(-radius * 1.32, yb - height * 0.18, radius * 1.40, yb + height * 0.06, radius * 0.70 - sway, yb - height * 0.38);
      g.bezierCurveTo(radius * 0.96, yb + height * 0.04, -radius * 0.92, yb - height * 0.12, -radius * 0.72 + sway, yb + height * 0.08);
      g.closePath();
      g.fillStyle = i === 0 ? c.gold : c.amber;
      g.fill();
    }
    g.restore();
  }

  const ground = 146;
  const turnIn = Math.PI + .34;
  const fitX = (x, width) => Math.max(1, Math.min(x - 2, 318 - x)) / width;
  const weaponScale = (scale, x, settings) =>
    Math.min(scale, fitX(x, 38 * Math.max(settings.width ?? 1, settings.length ?? 1)), 2.65);

  function verticalExtents(angle, length, width) {
    const side = Math.abs(Math.sin(angle)) * width;
    const axis = Math.cos(angle) * length;
    const blade = 27 * side + 19 * Math.abs(axis);
    return {
      above: Math.max(blade, 4 * side + Math.max(-35 * axis, 17 * axis)),
      below: Math.max(blade, 4 * side + Math.max(35 * axis, -17 * axis)),
    };
  }

  function casting(g, { u, scale, settings, geometry: shape, material: c, start }) {
    if (u <= 0) return;
    const sigil = ease(u * 4);
    const rise = ease((u - .28) / .66);
    const length = settings.length ?? 1;
    const width = settings.width ?? 1;
    const size = weaponScale(scale, start.x, settings);
    g.translate(start.x, ground);
    g.scale(size, size);
    g.globalAlpha *= settings.alpha ?? 1;
    seal(g, 23 * sigil, sigil, c);
    flameRibbon(g, 18 + 6 * rise, 13 + 45 * ease(u), u, c);
    if (rise > 0) {
      g.translate(0, -34 * length * rise);
      g.scale(width * rise, length * rise);
      drawAxe(g, shape, c, settings.ink);
    }
  }

  function projectile(g, { u, scale, settings, geometry: shape, material: c, start, scene }) {
    const length = settings.length ?? 1;
    const width = settings.width ?? 1;
    const launchScale = weaponScale(scale, start.x, settings);
    const targetX = scene.contact(scene.main);
    const targetY = scene.main.y;
    const px = start.x + (targetX - start.x) * u;
    const py = ground - 34 * length * launchScale;
    const angle = turnIn * (settings.rotation ?? 1) * u;
    const extents = verticalExtents(angle,length,width);
    const size = Math.min(weaponScale(scale,px,settings),176/(extents.above+extents.below));
    const travelY = py + (targetY - py) * u - Math.sin(u * Math.PI) * 6;
    g.translate(px,clamp(travelY,2+extents.above*size,178-extents.below*size));
    g.globalAlpha *= settings.alpha ?? 1;
    g.scale(size, size);
    const sparks = Math.round(6 * (settings.trail ?? 1));
    const glow = ease(u * 5);
    g.save();
    g.globalAlpha *= glow;
    for (let i = 0; i < sparks; i++) {
      const f = (rnd(i, settings.seed ?? 42) + u * 1.6) % 1;
      const dx = -(12 + 28 * f) * Math.min(1, (px - 3) / (42 * size));
      const dy = (rnd(i, 9) - .5) * 20;
      g.fillStyle = i % 2 ? c.gold : c.copper;
      g.fillRect(Math.round(dx), Math.round(dy), f < .4 ? 2 : 1, 1);
    }
    g.restore();
    g.rotate(angle);
    g.scale(width, length);
    drawAxe(g, shape, c, settings.ink);
  }

  function impact(g, { x, y, u, scale, settings, geometry: shape, material: c, targets }) {
    const reduced = settings.fireAxeReduced;
    const t = reduced ? .29 : u / (settings.impactDuration ?? 1);
    if (t < 0 || t >= 1) return;
    g.globalAlpha *= settings.alpha ?? 1;
    if (targets[0]?.ward) {
      const size = Math.min(scale, fitX(x, 12), 3);
      g.translate(x,y);
      g.scale(size,size);
      g.globalAlpha *= 1 - t;
      g.strokeStyle = '#e7d5ff';
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(0,0,4+8*t,8+15*t,0,0,Math.PI*2);
      g.stroke();
      return;
    }

    const size = Math.min(scale * (settings.impact ?? 1), fitX(x, 39), 2.75);
    const slam = ease(t / .17);
    const angle = turnIn * (settings.rotation ?? 1);
    if (t < .69) {
      const length = settings.length ?? 1, width = settings.width ?? 1;
      const lastExtents = verticalExtents(angle,length,width);
      const flightSize = Math.min(weaponScale(scale,x,settings),176/(lastExtents.above+lastExtents.below));
      const contactY = clamp(y,2+lastExtents.above*flightSize,178-lastExtents.below*flightSize);
      const landingAngle = angle + .25 * slam;
      const extents = verticalExtents(landingAngle,length,width);
      const sin = Math.sin(landingAngle) * width, cos = Math.cos(landingAngle) * length;
      const lowest = Math.max(33.5*cos,-16*cos,...shape.leftBlade.map(([x,y])=>x*sin+y*cos),
        ...shape.rightBlade.map(([x,y])=>x*sin+y*cos));
      const plantedY = ground + 1 - lowest * flightSize;
      const centerY = contactY + (plantedY - contactY) * slam;
      const axeSize = Math.min(flightSize,(178-centerY)/extents.below,(centerY-2)/extents.above);
      g.save();
      g.globalAlpha *= 1 - ease((t - .46) / .23);
      g.translate(x, centerY);
      g.rotate(landingAngle);
      g.scale(axeSize * width, axeSize * length);
      drawAxe(g, shape, c, settings.ink);
      g.restore();
    }
    const burst = ease((t - .04) / .18);
    if (burst <= 0) return;
    g.translate(x,ground);
    g.scale(size,size);
    const heat = 1 - ease((t - .21) / .60);
    const dust = Math.sin(Math.PI * ease((t - .25) / .75));

    if (dust > 0) {
      for (let i = 0; i < 6; i++) {
        const dx = (i - 2.5) * 9;
        const dy = -3 - rnd(i, 19) * 13 * dust;
        g.save();
        g.globalAlpha *= dust * .45;
        g.fillStyle = i % 2 ? c.smokeLight : c.smoke;
        g.beginPath();
        g.ellipse(dx,dy,8+rnd(i,21)*5,5+rnd(i,20)*4,0,0,Math.PI*2);
        g.fill();
        g.restore();
      }
    }
    const residue = burst * (1 - ease((t - .59) / .40));
    strokePts(g,[[-28,2],[-13,2],[-6,0],[0,2],[8,0],[19,2],[28,1]],c.amber,1.3,residue);
    poly(g,[[-35,1],[-22,-2],[-10,-1],[-3,-5],[5,-2],[18,-2],[34,1],[19,3],[-11,4]],c.copper,heat);
    const slash = burst * (1 - ease((t - .25) / .34));
    g.save();
    g.globalAlpha *= slash;
    g.beginPath();
    g.moveTo(-30,0);
    g.bezierCurveTo(-20,-6,-12,-29,14,-34);
    g.bezierCurveTo(5,-26,-3,-19,-9,-9);
    g.quadraticCurveTo(-17,0,-30,0);
    g.fillStyle = c.amber;
    g.fill();
    strokePts(g,[[-27,0],[-19,-4],[-12,-12],[-5,-23],[7,-30]],c.pale,1.4);
    g.restore();
    flameTongue(g,5,0,29*burst*heat,7*burst,10,c,heat);
    flameTongue(g,14,1,15*burst*heat,5*burst,11,c,heat);
    poly(g,[[-11,1],[1,-5],[12,0],[5,3]],c.white,heat*burst);
    const count = Math.min(shape.burst.length, Math.round((settings.particles ?? 18) * .5));
    for (let i = 0; i < count; i++) {
      const [dx, peak, width, rock] = shape.burst[i];
      const flight = clamp((t - .07) * 1.24);
      const px = dx * ease(flight * 1.35);
      const py = -peak * .7 * 4 * flight * (1 - flight);
      if (flight <= 0 || flight >= 1) continue;
      poly(g,[[px-width,py],[px,py-width*2],[px+width*2,py],[px,py+width]],rock ? c.umber : c.gold,heat);
      if (rock) poly(g,[[px-width,py],[px,py-width*2],[px+width,py-1]],c.copper,heat);
    }
  }

  registerVfxOverride('fire_axe', { geometry, material, casting, projectile, impact });
})();
