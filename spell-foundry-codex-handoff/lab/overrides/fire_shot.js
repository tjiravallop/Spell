// Fire Shot: three hand-authored Canvas phases, informed by the archived V0.6 review.
(() => {
  const material = {
    ember:'#56171e', red:'#9c2222', scarlet:'#cc3620', orange:'#ea581d',
    amber:'#ff8425', gold:'#ffb333', pale:'#ffdc62', light:'#ffed9c', white:'#fff6d8',
  };
  const geometry = {
    orb:'M-13 1 Q-15 -7 -8 -12 Q-3 -16 4 -13 Q12 -12 15 -4 Q17 3 11 11 Q5 16 -4 14 Q-12 12 -13 1Z',
    hot:'M-9 4 C-9 -1 -6 -6 -2 -7 Q3 -10 8 -6 C4 -6 3 -3 1 -2 Q6 -4 9 -2 Q12 1 8 7 Q5 11 0 10 Q4 8 4 6 C-1 8 -7 9 -9 4Z',
    wrap:'M-15 5 C-16 -2 -11 -10 -2 -12 Q3 -14 10 -10 C3 -12 -2 -9 -5 -6 Q-9 -2 -9 1 Q-8 10 4 12 Q-8 16 -15 5Z',
    curl:'M-24 6 C-24 -4 -11 -12 2 -14 C14 -17 17 -24 9 -26 C24 -26 29 -17 22 -9 C32 -4 26 7 17 10 C20 5 20 0 12 -2 C8 -3 3 -1 -5 1 C-16 4 -20 10 -12 14 Q-25 13 -24 6Z',
    curlCore:'M-23 6 C-21 -3 -8 -8 3 -11 C13 -14 19 -19 17 -23 Q25 -18 19 -12 Q24 -7 21 0 C16 -6 9 -6 0 -3 C-13 0 -20 5 -17 10 Q-23 10 -23 6Z',
    plume:'M-6 1 C-9 -4 -9 -10 -5 -15 C-1 -19 4 -16 3 -22 Q9 -17 6 -10 C8 -10 9 -6 5 -2 Q2 2 -6 1Z',
    plumeCore:'M-3 1 Q-6 -5 -2 -10 Q0 -14 2 -12 Q4 -14 4 -16 Q7 -10 4 -5 Q5 0 1 1Z',
    bloom:[[-1,1,-1.15,.66],[-3,0,-.85,1],[-2,-1,-.52,1.18],[3,-1,-.24,1],[4,-2,.14,1.24],[5,0,.53,1.08],[5,2,.83,.92],[1,3,1.16,.74]],
  };
  const clamp=n=>Math.max(0,Math.min(1,n));
  const ease=n=>{const t=clamp(n);return t*t*(3-2*t);};
  const rnd=(i,seed)=>{const n=Math.sin(i*127.1+seed*311.7)*43758.5453;return n-Math.floor(n);};
  const pathCache=new Map();

  function fill(g,outline,color) {
    if(!pathCache.has(outline))pathCache.set(outline,new Path2D(outline));
    g.fillStyle=color;
    g.fill(pathCache.get(outline));
  }

  function core(g,shape,c,angle) {
    fill(g,shape.orb,c.red);
    g.save();
    g.rotate(angle);
    g.scale(.93,.93);
    fill(g,shape.orb,c.orange);
    fill(g,shape.wrap,c.amber);
    g.rotate(2.21);
    fill(g,shape.wrap,c.gold);
    g.rotate(-1.3);
    fill(g,shape.hot,c.pale);
    g.scale(.67,.67);
    fill(g,shape.hot,c.light);
    fill(g,'M-4 2 Q-3 -2 1 -4 Q6 -5 6 -1 Q4 -3 2 0 Q2 3 4 4 Q-1 7 -4 2Z',c.white);
    g.restore();
  }

  // Constrain the local drawing at large sizes while leaving the contact pivot fixed.
  const fit=(x,y,scale,left,right,top,bottom)=>Math.min(scale,
    Math.max(1,x-1)/left,Math.max(1,319-x)/right,
    Math.max(1,y-1)/top,Math.max(1,179-y)/bottom);

  function casting(g,{x,y,u,scale,settings,geometry:shape,material:c}) {
    if(u<=0)return;
    const gather=ease(u/.73);
    const size=fit(x,y,scale,36,36,36,36);
    const radius=(.31+.69*gather)*(1-.24*ease((u-.74)/.26));
    g.globalAlpha*=ease(u*6);
    g.translate(x,y);
    g.scale(size*radius,size*radius);
    const phase=.28+u*3.6;
    g.save();
    g.rotate(phase);
    for(let i=0;i<2;i++){
      g.rotate(Math.PI);
      fill(g,shape.curl,c.scarlet);
      fill(g,shape.curlCore,c.gold);
      fill(g,'M-21 5 C-17 -3 -1 -6 7 -10 Q17 -14 21 -18 C19 -9 9 -7 0 -5 Q-16 0 -21 5Z',c.light);
    }
    g.restore();
    g.scale(.77,.77);
    core(g,shape,c,phase*.8);
    const count=Math.round(5*(settings.trail??1));
    for(let i=0;i<count;i++){
      const a=i*2.39+u*4,r=28-8*gather+rnd(i,17)*5;
      g.fillStyle=i%2?c.gold:c.orange;
      g.fillRect(Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*r),i%3?1:2,1);
    }
  }

  function projectile(g,{x,y,u,scale,settings,geometry:shape,material:c}) {
    const width=settings.width??1,tail=settings.tail??1;
    const wobble=1+.035*Math.sin(u*Math.PI*10);
    const size=fit(x,y,scale,13+53*tail,15,16*width,16*width);
    g.translate(x,y);
    g.scale(size,size*width*wobble);
    const flare=ease(u*12);
    g.save();
    g.translate(-9,0);
    g.scale(tail*flare,1);
    const bend=Math.sin(u*Math.PI*6)*1.35;
    g.translate(0,bend);
    fill(g,'M4 -11 C-6 -15 -13 -7 -21 -12 Q-19 -8 -16 -7 C-28 -10 -30 -2 -51 -3 C-43 1 -41 4 -34 4 Q-43 6 -45 7 C-31 10 -25 4 -19 9 Q-14 14 3 11 Z',c.red);
    fill(g,'M5 -9 C-8 -13 -13 -4 -25 -6 Q-33 -6 -42 -2 C-28 -1 -31 4 -39 6 C-20 7 -19 3 -13 8 Q-6 11 5 9 Z',c.orange);
    fill(g,'M5 -6 Q-6 -10 -15 -4 Q-24 0 -34 0 Q-24 3 -19 1 Q-14 0 -10 5 Q-4 9 5 5Z',c.gold);
    fill(g,'M5 -4 Q-4 -6 -13 -2 L-25 1 Q-13 0 -6 4 Q1 6 5 4Z',c.pale);
    g.restore();
    g.translate(-2,0);
    const ignition=.62+.38*ease(u/.17);
    g.scale(ignition,ignition);
    core(g,shape,c,u*2.4);
  }

  function impact(g,{x,y,u,scale,settings,geometry:shape,material:c}) {
    if(u>=1)return;
    const expansion=ease(u/.26);
    const cooling=ease((u-.42)/.54);
    const heat=1-cooling;
    const size=fit(x,y,scale*(settings.impact??1),35,35,38,32);
    g.translate(x,y);
    g.scale(size,size);
    g.save();
    g.globalAlpha*=heat;
    g.scale(.24+.84*expansion,.24+.84*expansion);
    for(const [dx,dy,angle,mass] of shape.bloom){
      g.save();
      g.translate(dx,dy+5);
      g.rotate(angle+Math.sin(u*7+angle)*.09);
      g.scale(mass, mass*(1-.39*cooling));
      fill(g,shape.plume,c.red);
      g.translate(1,1);
      fill(g,shape.plume,c.orange);
      fill(g,shape.plumeCore,c.gold);
      g.scale(.64,.64);
      fill(g,shape.plumeCore,c.pale);
      g.restore();
    }
    g.save();
    const tongueCount=5;
    for(let i=0;i<tongueCount;i++){
      g.save();
      g.translate((i-2)*4,3);
      g.rotate((i-2)*.32);
      g.scale(.58,.55+(i%2)*.15);
      fill(g,shape.plume,c.amber);
      fill(g,shape.plumeCore,c.light);
      g.restore();
    }
    g.translate(0,6);
    g.scale(.67,.67);
    core(g,shape,c,u);
    g.restore();
    g.save();
    g.globalAlpha*=expansion;
    fill(g,'M-20 -7 C-34 -25 -16 -35 -8 -26 C-19 -32 -29 -20 -20 -7Z',c.gold);
    fill(g,'M18 1 C30 -7 31 -20 27 -23 C38 -18 31 -7 18 1Z',c.gold);
    fill(g,'M-15 4 Q-24 8 -29 3 Q-27 13 -14 11 Q-31 19 -10 15 Q2 23 11 12 Q-5 14 -15 4Z',c.amber);
    fill(g,'M-15 7 L-6 3 L1 -5 L2 3 L15 -3 L9 6 L20 10 L7 9 L2 17 L-2 10 L-13 14 L-8 8 Z',c.light);
    fill(g,'M-8 7 L-1 4 L4 0 L3 5 L10 7 L4 8 L1 12 L-1 8Z',c.white);
    g.restore();
    g.restore();
    const count=Math.min(24,settings.particles??18);
    for(let i=0;i<count;i++){
      const seed=settings.seed??42;
      const a=rnd(i,seed)*Math.PI*2;
      const limit=Math.min(1,(.56+.44*rnd(i,41))*(settings.lifetime??1));
      if(u>=limit)continue;
      const d=(5+26*Math.sqrt(u))*rnd(i,23);
      const px=Math.round(Math.cos(a)*d),py=Math.round(Math.sin(a)*d-5*u);
      g.save();
      g.globalAlpha*=ease(u*8)*(1-u/limit);
      g.fillStyle=i%3===0?c.gold:c.orange;
      g.fillRect(px,py,i%4===0?2:1,1);
      g.restore();
    }
  }

  registerVfxOverride('fire_shot',{geometry,material,casting,projectile,impact});
})();
