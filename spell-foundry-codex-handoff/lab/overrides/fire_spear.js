// fire_spear — independent authoring entry. No reference raster access.
// Replace individual hooks with authored Canvas code; null = V0.19 draft, NOT approved.
(() => {
  const material = {
    ink: '#301722', umber: '#592020', red: '#9f3022', copper: '#d95924',
    amber: '#f1882c', gold: '#ffc259', pale: '#ffe694', white: '#fff6d8',
    ash: '#9a6650',
  };
  const geometry = {
    blade: [[0,0],[-14,-7],[-22,-12],[-23,-7],[-32,-6],[-29,-3],[-36,0],[-29,3],[-32,6],[-23,7],[-22,12],[-14,7]],
    upper: [[-1,0],[-14,-6],[-21,-10],[-23,-5],[-30,-4],[-24,-1]],
    lower: [[-1,0],[-14,6],[-21,10],[-23,5],[-30,4],[-23,1]],
    inset: [[-8,0],[-20,-5],[-25,-3],[-23,0],[-26,3],[-20,5]],
    embers: [[-23,23],[-15,42],[-8,29],[7,49],[13,29],[22,36],[29,19]],
  };
  const clamp = n => Math.max(0,Math.min(1,n));
  const ease = n => { const t = clamp(n); return t*t*(3-2*t); };

  function facet(g, points, color) {
    g.beginPath();
    for (const [x,y] of points) g.lineTo(x,y);
    g.closePath();
    g.fillStyle = color;
    g.fill();
  }

  function shaft(g, c) {
    facet(g,[[-62,-2],[-59,-3],[-29,-3],[-26,0],[-29,3],[-59,3],[-62,2]],c.ink);
    facet(g,[[-60,-1],[-58,-2],[-29,-2],[-29,2],[-58,2],[-60,1]],c.umber);
    g.fillStyle = c.gold;
    g.fillRect(-59,-2,30,1);
    g.fillStyle = c.copper;
    g.fillRect(-59,1,30,1);
    for (const x of [-57,-52,-47,-42,-37]) g.fillRect(x,-1,1,2);
    facet(g,[[-62,0],[-60,-2],[-57,0],[-60,2]],c.pale);
  }

  function blade(g, shape, colors, ink) {
    if (ink > 0) {
      g.beginPath();
      for (const [x,y] of shape.blade) g.lineTo(x,y);
      g.closePath();
      g.lineJoin = 'miter';
      g.lineWidth = ink * 2;
      g.strokeStyle = colors.ink;
      g.stroke();
    }
    facet(g,shape.blade,colors.gold);
    facet(g,shape.lower,colors.copper);
    facet(g,shape.upper,colors.pale);
    facet(g,shape.inset,colors.umber);
    facet(g,[[-8,0],[-22,-3],[-18,0],[-22,3]],colors.amber);
    facet(g,[[-1,0],[-14,-7],[-20,-9],[-13,-4]],colors.white);
    facet(g,[[-28,0],[-31,-2],[-35,0],[-31,2]],colors.pale);
  }

  function seal(g, radius, opacity, colors) {
    g.save();
    g.globalAlpha *= opacity;
    g.strokeStyle = colors.copper;
    g.beginPath();
    g.ellipse(0,0,radius,radius*.22,0,0,Math.PI*2);
    g.stroke();
    g.strokeStyle = colors.gold;
    g.beginPath();
    g.ellipse(0,0,radius*.83,radius*.16,0,0,Math.PI*2);
    g.stroke();
    for (let i=0;i<12;i++) {
      const a = i*Math.PI/6;
      g.fillStyle = i%3===0 ? colors.pale : colors.amber;
      g.fillRect(Math.round(Math.cos(a)*radius*.72),Math.round(Math.sin(a)*radius*.14),2,1);
    }
    g.restore();
  }

  function coil(g, radius, height, time, colors) {
    g.save();
    g.globalAlpha *= ease(time*4);
    for (let i=0;i<2;i++) {
      const y = -height*(.12+i*.45);
      const sway = Math.sin(time*4+i*2)*radius*.23;
      g.beginPath();
      g.moveTo(-radius*.64+sway,y+height*.08);
      g.bezierCurveTo(-radius*1.24,y-height*.19,radius*1.35,y+height*.04,radius*.65-sway,y-height*.34);
      g.bezierCurveTo(radius*.96,y+height*.05,-radius*.88,y-height*.13,-radius*.64+sway,y+height*.08);
      g.fillStyle = i===0 ? colors.gold : colors.amber;
      g.fill();
    }
    g.restore();
  }

  function casting(g, {x,y,u,scale,settings,geometry: shape,material: c}) {
    if (u<=0) return;
    const sigil = ease(u*4);
    const rise = ease((u-.29)/.65);
    const length = settings.length ?? 1;
    g.translate(x,y);
    g.scale(scale,scale);
    seal(g,Math.max(1,22*sigil),sigil,c);
    g.save();
    g.globalAlpha *= sigil;
    facet(g,[[0,-10*sigil],[3,0],[0,3],[-4,0]],c.pale);
    g.restore();
    if (rise>0) {
      g.save();
      g.translate(0,-62*length*rise);
      g.rotate(-Math.PI/2);
      g.scale(length*rise,settings.width ?? 1);
      shaft(g,c);
      blade(g,shape,c,settings.ink ?? 1);
      g.restore();
    }
    coil(g,15+10*rise,16+49*ease(u),u,c);
  }

  function projectile(g, {x,y,u,scale,settings,angle,geometry: shape,material: c}) {
    const travel = ease(u);
    const tail = 64+travel*26;
    const flicker = Math.sin(u*18)*2;
    g.translate(x,y);
    g.rotate(angle);
    g.scale(scale*(settings.length ?? 1),scale*(settings.width ?? 1));
    facet(g,[[-17,0],[-36,-4],[-48,-8],[-tail*.81,-9-flicker],[-tail,-17-flicker],[-tail*.8,-5],[-tail*.66,-1],[-tail*.87,7],[-tail*.97,15],[-tail*.69,9],[-46,5],[-31,4]],c.umber);
    facet(g,[[-14,0],[-41,-3],[-tail*.64,-6],[-tail*.91,-13-flicker],[-tail*.73,-5],[-tail*.58,0],[-tail*.72,4],[-tail*.9,11],[-tail*.64,6],[-40,4]],c.copper);
    facet(g,[[-14,0],[-45,-2],[-tail*.68,-4],[-tail*.83,-9-flicker],[-tail*.62,-2],[-tail*.55,1],[-tail*.78,7],[-49,4]],c.gold);
    facet(g,[[-17,0],[-37,-1],[-tail*.68,1],[-43,2]],c.white);
    g.beginPath();
    g.moveTo(-25,-2);
    g.bezierCurveTo(-tail*.59,-5,-tail*.71,-3,-tail*.98,-13-flicker);
    g.quadraticCurveTo(-tail*.81,-2,-tail*.66,0);
    g.quadraticCurveTo(-tail*.84,5,-tail*.93,12);
    g.bezierCurveTo(-tail*.77,6,-tail*.51,4,-25,2);
    g.closePath();
    g.fillStyle = c.amber;
    g.fill();
    facet(g,[[-24,0],[-tail*.59,-2],[-tail*.79,-6-flicker],[-tail*.68,0],[-tail*.78,5],[-tail*.53,2]],c.pale);
    const sparks = Math.round(4*(settings.trail ?? 1));
    g.fillStyle = c.amber;
    for (let i=0;i<sparks;i++) {
      const drift = (u*1.6+i*.37)%1;
      g.fillRect(Math.round(-tail*(.48+drift*.54)),Math.round((i%2 ? -1 : 1)*(6+drift*10)),i%3===0 ? 2 : 1,1);
    }
    shaft(g,c);
    blade(g,shape,c,settings.ink ?? 1);
  }

  function impact(g, {x,y,u,scale,settings,small,geometry: shape,material: c}) {
    if (u<0||u>=1) return;
    const expand = ease(u/.28);
    const collapse = ease((u-.34)/.42);
    const heat = 1-ease((u-.47)/.53);
    const h = (7+40*expand)*(1-.94*collapse)*(small ? .62 : 1);
    const r = 8+22*ease(u*3);
    const size = scale*(settings.impact ?? 1)*(small ? .70 : 1);
    g.translate(x,y);
    g.scale(size,size);
    seal(g,r,heat*.8,c);
    g.save();
    g.globalAlpha *= heat;
    facet(g,[[-r,2],[-r*.59,-2],[-9,-1],[0,-4],[8,-1],[r*.46,-3],[r,1],[r*.62,3],[9,2],[-2,4]],c.copper);
    facet(g,[[-14,1],[-7,-4],[-5,-h*.47],[-9,-h*.77],[-2,-h*.58],[2,-h],[5,-h*.66],[13,-h*.87],[10,-h*.37],[19,-h*.43],[10,-5],[15,0]],c.amber);
    facet(g,[[-9,1],[-4,-h*.39],[0,-h*.24],[2,-h*.87],[6,-h*.4],[12,-h*.55],[7,-3],[10,0]],c.pale);
    facet(g,[[-7,0],[1,-h*.48],[6,0],[1,3]],c.white);
    if (!small && u>.14&&u<.65) coil(g,r*.78,h*.79,u,c);
    g.restore();
    for (const [dx,dy] of shape.embers) {
      const t = clamp(u*1.32);
      const ex = Math.round(dx*ease(t*1.45)), ey = Math.round(-dy*4*t*(1-t));
      if (u<.65&&expand>.06) {
        facet(g,[[ex-2,ey],[ex-1,ey-3],[ex+1,ey-4],[ex+2,ey-1],[ex+1,ey+1]],c.umber);
        facet(g,[[ex-1,ey-3],[ex+1,ey-4],[ex+1,ey-1]],c.amber);
      }
    }
    if (!small && u>.44) {
      g.save();
      const drift = ease((u-.44)/.56);
      g.globalAlpha *= .19*Math.sin(Math.PI*drift);
      g.fillStyle = c.ash;
      for (let i=0;i<6;i++) {
        const dx = (i-2.5)*r*.26+drift*7;
        const dy = -(5+Math.sin(i*2.1)**2*7)*drift;
        g.beginPath();
        g.ellipse(dx,dy,4+7*drift,3+4*drift,0,0,Math.PI*2);
        g.fill();
      }
      g.restore();
    }
  }

  registerVfxOverride('fire_spear',{geometry,material,casting,projectile,impact});
})();
