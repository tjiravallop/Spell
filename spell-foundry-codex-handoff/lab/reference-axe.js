/* Reference-led double-blade axes. Each ID supplies its silhouette, facets and material. */
const ReferenceAxe = (() => {
  const ground=146;
  const turn=Math.PI*2.66;
  const clamp=n=>Math.min(1,Math.max(0,n));
  const ease=n=>{const t=clamp(n);return t*t*(3-2*t);};
  const lerp=(a,b,t)=>a+(b-a)*t;
  const scaleAt=(x,scale,width=1)=>Math.min(scale,2.55,Math.max(1,Math.min(x-3,317-x))/(38*Math.max(1,width)));

  function fill(g,points,color){
    g.fillStyle=color;
    g.beginPath();
    for(const [x,y] of points)g.lineTo(x,y);
    g.closePath();
    g.fill();
  }
  function line(g,points,color,width=1){
    g.strokeStyle=color;g.lineWidth=width;
    g.beginPath();
    for(const [x,y] of points)g.lineTo(x,y);
    g.stroke();
  }
  function ring(g,x,y,r,c,width=1){
    g.strokeStyle=c;g.lineWidth=width;
    g.beginPath();g.ellipse(x,y,r,Math.max(.2,r*.21),0,0,Math.PI*2);g.stroke();
  }
  const paths=new Map();
  function path(source){
    if(!paths.has(source))paths.set(source,new Path2D(source));
    return paths.get(source);
  }
  function weapon(g,d,c,ink){
    fill(g,[[-2.6,-12],[2.5,-12],[2.1,d.handle-4],[0,d.handle],[-2.1,d.handle-4]],c.dark);
    line(g,[[-.7,-6],[-.7,d.handle-4]],c.rim,1.2);
    for(const y of [8,15,22])line(g,[[-2,y],[2,y-1]],c.mid);
    fill(g,d.pommel,c.mid);
    for(const side of [-1,1]){
      g.save();g.scale(side,1);
      const blade=path(d.blade);
      if(ink){g.strokeStyle=c.dark;g.lineWidth=1+ink;g.lineJoin='round';g.stroke(blade);}
      g.fillStyle=c.ink;g.fill(blade);
      g.save();g.clip(blade);
      g.fillStyle=c.mid;g.fill(path(d.face));
      g.fillStyle=c.hot;g.fill(path(d.edge));
      g.strokeStyle=c.rim;g.lineWidth=1;g.stroke(path(d.trim));
      for(const motif of d.details)line(g,motif,c.detail,.8);
      g.restore();g.restore();
    }
    fill(g,[[0,-13],[5,-6],[4,3],[0,8],[-4,3],[-5,-6]],c.mid);
    fill(g,[[0,-8],[2,-4],[0,3],[-2,-4]],c.core);
  }
  function bolt(g,x,y,u,c){
    const trace=[[0,0]];
    for(let i=1;i<=5;i++)trace.push([i*x/5,i*y/5+Math.sin(i*7+u*34)*3]);
    line(g,trace,c.hot,2.1);line(g,trace,c.core,.8);
  }
  function chip(g,x,y,size,u,c,kind){
    g.save();g.translate(x,y);
    if(kind==='water'){
      g.scale(size,size);g.rotate(.35*Math.sin(u*6));
      fill(g,[[0,-4],[2,-1],[2,2],[0,3],[-2,1]],c.hot);
      fill(g,[[0,-3],[1,-1],[0,1]],c.core);
    }else{
      g.rotate(u*6);g.scale(size,size);
      fill(g,[[-2,1],[0,-4],[3,0],[1,3]],c.mid);
      fill(g,[[0,-4],[3,0],[0,1]],c.rim);
    }
    g.restore();
  }
  function stream(g,span,u,c,width){
    g.beginPath();g.moveTo(0,-2);
    g.bezierCurveTo(-span*.28,-8,-span*.36,5,-span,3);
    g.bezierCurveTo(-span*.5,2,-span*.28,1,0,1);
    g.closePath();g.fillStyle=c.mid;g.fill();
    g.beginPath();g.moveTo(-span,3);g.quadraticCurveTo(-span*.4,4+Math.sin(u*12)*width,1,-2);
    g.strokeStyle=c.hot;g.lineWidth=1.4;g.stroke();
  }
  function casting(g,{u,scale,settings,start,geometry:d,material:c}){
    if(u<=0)return;
    const power=ease(u*4),rise=ease((u-.28)/.62),width=settings.width??1;
    const s=scaleAt(start.x,scale,width);
    g.globalAlpha*=settings.alpha??1;
    g.translate(start.x,ground);g.scale(s,s);
    ring(g,0,0,22*power,c.mid,2);ring(g,0,0,17*power,c.rim);
    g.save();g.translate(4,-7-24*rise);g.rotate(-.62);
    if(d.kind==='lightning')bolt(g,-15,13,u,c);else stream(g,19+12*rise,u,c,4);
    g.restore();
    if(rise<=0)return;
    g.translate(0,-d.handle*rise);g.scale(width*rise,rise);
    weapon(g,d,c,settings.ink??1);
  }
  function flight(g,{u,scale,settings,start,scene,geometry:d,material:c}){
    const width=settings.width??1;
    const x=lerp(start.x,scene.contact(scene.main),u);
    const launchY=ground-d.handle*scaleAt(start.x,scale,width);
    const size=scaleAt(x,scale,width),angle=(turn+d.landing)*u*(settings.rotation??1);
    const bound=Math.min(87,size*(d.handle*Math.abs(Math.cos(angle))+28*width*Math.abs(Math.sin(angle))));
    const y=Math.min(178-bound,Math.max(2+bound,lerp(launchY,scene.main.y,u)-6*Math.sin(u*Math.PI)));
    g.globalAlpha*=settings.alpha??1;g.translate(x,y);g.scale(size,size);
    const span=Math.min((21+14*u)*(settings.trail??1),Math.max(0,(x-4)/size));
    if(span>1){
      g.save();g.globalAlpha*=ease(u*6);
      if(d.kind==='water'){stream(g,span,u,c,5);g.translate(-4,6);stream(g,span*.71,u+.4,c,4);}
      else if(d.kind==='lightning'){bolt(g,-span,-7,u,c);g.translate(-3,6);bolt(g,-span*.75,4,u+.35,c);}
      else for(let i=0;i<5;i++){
        const f=(i*.19+u*1.4)%1;
        chip(g,-8-span*.78*f,(i%2?1:-1)*(5+6*f),.5+f*.24,u,c,d.kind);
      }
      g.restore();
    }
    g.rotate(angle);g.scale(width,1);weapon(g,d,c,settings.ink??1);
  }
  function impact(g,{x,y,u,scale,settings,targets,geometry:d,material:c}){
    const t=settings.referenceAxeReduced?.3:u/(settings.impactDuration??1);
    if(t<0||t>=1)return;
    g.globalAlpha*=settings.alpha??1;
    if(targets[0]?.ward){
      g.translate(x,y);
      g.globalAlpha*=1-t;
      g.strokeStyle='#e7d5ff';g.lineWidth=1.2;
      g.beginPath();g.ellipse(0,0,6+t*6,11+t*12,0,0,Math.PI*2);g.stroke();return;
    }
    const s=Math.min(2.35,scaleAt(x,scale*(settings.impact??1)));
    const grow=ease(t/.21),fade=1-ease((t-.41)/.59);
    g.translate(x,ground);g.scale(s,s);
    g.globalAlpha*=fade;
    ring(g,0,0,5+29*grow,c.mid,1.6);
    ring(g,0,-1,3+20*grow,c.hot);
    if(d.kind==='ice'){
      for(const [dx,h,w,lean] of [[-17,18,5,-10],[-10,28,6,-5],[0,40,8,3],[10,31,6,9],[21,21,5,9]]){
        const top=lean*grow+dx;
        fill(g,[[dx-w,0],[dx-w,-h*.33*grow],[top,-h*grow],[dx+w,-h*.29*grow],[dx+w,1]],c.mid);
        fill(g,[[dx-3,0],[top,-h*grow],[dx+w,-h*.29*grow]],c.rim);
        line(g,[[dx,0],[top,-h*grow]],c.core,.8);
      }
    }else if(d.kind==='lightning'){
      for(const [dx,dy] of [[-31,-10],[-22,-29],[-9,-36],[6,-41],[18,-30],[32,-13]])bolt(g,dx*grow,dy*grow,t,c);
    }else{
      for(const side of [-1,1]){
        g.save();g.scale(side*grow,grow);
        g.beginPath();g.moveTo(0,2);g.bezierCurveTo(5,-24,20,-37,32,-22);
        g.quadraticCurveTo(34,-16,23,-13);
        g.bezierCurveTo(28,-29,15,-23,10,-7);g.quadraticCurveTo(27,-7,34,0);
        g.closePath();g.fillStyle=c.mid;g.fill();
        g.beginPath();g.moveTo(1,1);g.bezierCurveTo(12,-29,27,-34,32,-22);
        g.strokeStyle=c.rim;g.lineWidth=1.6;g.stroke();g.restore();
      }
    }
    const count=Math.min(13,Math.round((settings.particles??18)*.65));
    for(let i=0;i<count;i++){
      const f=clamp(t*1.16),dx=(i%2?1:-1)*(10+i*1.65);
      const dy=-(10+(i*7)%20)*4*f*(1-f);
      chip(g,dx*ease(f*1.45),dy,.56+(i%3)*.14,t,c,d.kind);
    }
    fill(g,[[-8,1],[-2,-2],[0,-10*grow],[3,-3],[8,1],[0,3]],c.core);
  }
  return {casting,projectile:flight,impact};
})();
