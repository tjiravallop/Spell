// fire_chakram — procedural artwork for its exact reference.
(() => {
  const material = {
    ink:'#39191d', deep:'#65231d', red:'#a83921', copper:'#db6026',
    amber:'#f59032', gold:'#ffc15a', pale:'#ffe29b', core:'#fff5d6', ash:'#a76e50',
  };
  const geometry = {
    // Four swept cutting blades with a visible hole through the hub.
    blade:[[7,-3],[13,-9],[23,-7],[28,-1],[27,5],[23,10],[15,12],[17,8],[20,5],[19,1],[14,0],[8,3]],
    bevel:[[13,-9],[23,-7],[28,-1],[27,5],[23,10],[15,12],[21,8],[24,2],[22,-3],[16,-5]],
    face:[[9,-2],[16,-5],[22,-3],[24,2],[21,6],[17,7],[19,2],[14,0]],
    sparks:[[-31,16],[-22,25],[-14,32],[-5,20],[7,32],[15,24],[24,19],[31,12]],
  };
  const turn = Math.PI*4+.34;
  const ground = 146;
  const clamp = (n,min=0,max=1) => Math.max(min,Math.min(max,n));
  const pulse = n => { const t=clamp(n); return t*t*(3-2*t); };

  function poly(g,points,color) {
    g.beginPath();
    points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.closePath();
    g.fillStyle=color;
    g.fill();
  }

  function ellipse(g,x,y,rx,ry,color,width=1) {
    g.beginPath();
    g.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    g.strokeStyle=color;
    g.lineWidth=width;
    g.stroke();
  }

  function disc(g,shape,c,angle,open,ink) {
    g.save();
    g.rotate(-.27);
    g.scale(1,open);
    g.rotate(angle);
    if(ink>0)ellipse(g,0,0,10,10,c.ink,4+ink*2);
    ellipse(g,0,0,10,10,c.copper,4);
    ellipse(g,0,0,11,11,c.gold,1.1);
    for(let i=0;i<4;i++){
      g.save();
      g.rotate(i*Math.PI/2);
      if(ink>0){
        g.beginPath();
        shape.blade.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));
        g.closePath();
        g.strokeStyle=c.ink;
        g.lineWidth=ink*1.6;
        g.stroke();
      }
      poly(g,shape.blade,c.deep);
      poly(g,shape.face,c.copper);
      poly(g,shape.bevel,c.gold);
      poly(g,[[16,-7],[23,-7],[28,-1],[25,-2],[21,-5]],c.core);
      poly(g,[[10,-1],[14,-3],[19,0],[15,1],[17,3],[12,2]],c.pale);
      g.restore();
    }
    g.restore();
  }

  function flameArc(g,radius,angle,c,alpha) {
    g.save();
    g.rotate(angle);
    g.globalAlpha*=alpha;
    g.beginPath();
    g.moveTo(-radius,2);
    g.bezierCurveTo(-radius*.91,-radius*.82,radius*.34,-radius*.72,radius*.91,-radius*.23);
    g.bezierCurveTo(radius*.38,-radius*.52,-radius*.47,-radius*.50,-radius,2);
    g.closePath();
    g.fillStyle=c.amber;
    g.fill();
    g.beginPath();
    g.moveTo(-radius*.78,-radius*.20);
    g.quadraticCurveTo(-radius*.06,-radius*.72,radius*.61,-radius*.42);
    g.strokeStyle=c.pale;
    g.lineWidth=1;
    g.stroke();
    g.restore();
  }

  const sizeAt=(x,scale,radius)=>Math.min(scale,Math.max(1,Math.min(x-2,318-x))/radius,3);
  const spin=(u,settings)=>turn*u*(settings.rotation??1);
  const tilt=u=>.58+Math.sin(u*Math.PI*2)*.12;

  function casting(g,{u,scale,settings,start,geometry:shape,material:c}) {
    if(u<=0)return;
    const size=sizeAt(start.x,scale,30*(settings.width??1));
    const glow=pulse(u/.36),rise=pulse((u-.26)/.68);
    g.globalAlpha*=settings.alpha??1;
    g.translate(start.x,ground);
    g.scale(size,size);
    ellipse(g,0,0,22*glow,5*glow,c.copper,1.2);
    ellipse(g,0,0,16*glow,3*glow,c.gold);
    poly(g,[[-7*glow,1],[0,-13*glow],[7*glow,1],[0,3*glow]],c.core);
    g.save();
    g.translate(0,-8-21*rise);
    flameArc(g,9+15*glow,-.38+u*.6,c,glow);
    g.restore();
    if(rise>0){
      g.translate(0,-29*rise);
      g.scale(rise*(settings.width??1),rise);
      disc(g,shape,c,-(1-rise)*.9,tilt(0),settings.ink??1);
    }
  }

  function projectile(g,{u,scale,settings,start,scene,geometry:shape,material:c}) {
    const targetX=scene.contact(scene.main);
    const x=start.x+(targetX-start.x)*u;
    const width=settings.width??1;
    const size=sizeAt(x,scale,30*width);
    const fromY=ground-29*sizeAt(start.x,scale,30*width);
    const y=fromY+(scene.main.y-fromY)*u-Math.sin(u*Math.PI)*8;
    g.globalAlpha*=settings.alpha??1;
    g.translate(x,y);
    g.scale(size,size);
    const trail=settings.trail??1;
    const span=Math.min((24+25*u)*trail,Math.max(0,(x-3)/size));
    if(span>1&&u>.01){
      const power=pulse(u*5);
      g.save();
      g.globalAlpha*=power*.82;
      g.beginPath();
      g.moveTo(3,-8);
      g.bezierCurveTo(-9,-11,-span*.58,-9,-span,8);
      g.bezierCurveTo(-span*.61,3,-19,13,4,6);
      g.closePath();
      g.fillStyle=c.red;
      g.fill();
      poly(g,[[4,-3],[-14,-3],[-span,8],[-18,2],[4,3]],c.gold);
      g.fillStyle=c.amber;
      for(let i=0;i<4;i++){
        const f=(i*.23+u*1.7)%1;
        g.fillRect(Math.round(-span*f),Math.round((i%2?1:-1)*(9+f*7)),2,1);
      }
      g.restore();
    }
    g.scale(width,1);
    disc(g,shape,c,spin(u,settings),tilt(u),settings.ink??1);
  }

  function impact(g,{x,y,u,scale,settings,targets,geometry:shape,material:c}) {
    const t=u/(settings.impactDuration??1);
    if(t<0||t>=1)return;
    g.globalAlpha*=settings.alpha??1;
    if(targets[0]?.ward){
      const local=sizeAt(x,scale,14);
      g.translate(x,y);
      g.scale(local,local);
      g.globalAlpha*=1-t;
      ellipse(g,0,0,5+7*t,11+9*t,'#e7d5ff',1.4);
      return;
    }
    const sweep=pulse(t/.24);
    const heat=1-pulse((t-.32)/.68);
    const width=settings.width??1;
    if(t<.58){
      const size=sizeAt(x,scale,30*width);
      g.save();
      g.globalAlpha*=1-pulse((t-.22)/.36);
      g.translate(x,y+(ground-17*size-y)*sweep);
      g.scale(size*width,size);
      disc(g,shape,c,spin(1,settings)+sweep*.85,.58-sweep*.18,settings.ink??1);
      g.restore();
    }
    if(sweep<=0)return;
    const size=sizeAt(x,scale*(settings.impact??1),36);
    g.translate(x,ground);
    g.scale(size,size);
    g.save();
    g.globalAlpha*=heat;
    const spread=6+26*sweep;
    ellipse(g,0,0,spread,spread*.13,c.copper,1.3);
    flameArc(g,spread,.18,c,(1-pulse((t-.24)/.46))*sweep);
    poly(g,[[-spread,1],[-9,-2],[-5,-8],[-2,-2],[6,-4],[spread,1],[6,3],[-9,3]],c.gold);
    const flare=sweep*(1-pulse((t-.23)/.49));
    poly(g,[[-20,0],[-19,-8*flare],[-23,-23*flare],[-12,-11*flare],[-8,0]],c.amber);
    poly(g,[[-7,0],[-5,-12*flare],[-1,-27*flare],[1,-10*flare],[5,0]],c.pale);
    poly(g,[[4,0],[13,-8*flare],[20,-18*flare],[17,-7*flare],[13,1]],c.amber);
    poly(g,[[-12,1],[-3,-3],[6,-2],[12,1],[0,3]],c.core);
    const count=Math.min(shape.sparks.length,Math.round((settings.particles??18)*.5));
    for(let i=0;i<count;i++){
      const [dx,peak]=shape.sparks[i];
      const f=clamp(t*1.3);
      const px=Math.round(dx*f),py=Math.round(-peak*4*f*(1-f));
      g.fillStyle=i%3===0?c.pale:c.amber;
      g.fillRect(px,py,i%3===0?2:1,1);
    }
    g.restore();
    const ash=Math.sin(Math.PI*pulse((t-.34)/.66));
    if(ash>0){
      g.globalAlpha*=ash*.26;
      g.fillStyle=c.ash;
      for(let i=0;i<5;i++){
        g.beginPath();
        g.ellipse((i-2)*9,-3-(i%3)*3*ash,9,4+4*ash,0,0,Math.PI*2);
        g.fill();
      }
    }
  }

  registerVfxOverride('fire_chakram',{geometry,material,casting,projectile,impact});
})();
