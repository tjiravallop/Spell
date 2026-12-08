/* Reusable material behavior derived from the exact Shot, Spear and Axe boards. */
const ComposerMaterials = (() => {
  const base = {
    fire: { flow: 1, facets: 0, branches: 0, mass: .65, curls: .4, lift: 1.2 },
    ice: { flow: .12, facets: 1, branches: .16, mass: .77, curls: 0, lift: .92 },
    lightning: { flow: .18, facets: .25, branches: 1, mass: .38, curls: .12, lift: 1.12 },
    earth: { flow: .06, facets: .85, branches: .06, mass: 1.35, curls: .08, lift: .51 },
    water: { flow: .87, facets: .08, branches: 0, mass: 1, curls: .91, lift: .71 },
    wind: { flow: .71, facets: .05, branches: .12, mass: .44, curls: 1, lift: 1.25 },
  };
  const advanced = {
    akki: { flow: 1.25, lift: 1.42 }, heman: { facets: 1.35, mass: 1.02 },
    asani: { branches: 1.3, lift: 1.38 }, pathaphi: { facets: 1.12, mass: 1.55 },
    wari: { curls: 1.26, mass: 1.22 }, vayu: { curls: 1.32, lift: 1.55 },
  };
  const profiles = new Map();
  function resolve(id, palette) {
    const key = id + '/' + palette;
    if (profiles.has(key)) return profiles.get(key);
    const components = SpellGrammar.getElementComponents(id);
    const first = base[components[0]];
    const second = base[components[1]];
    const traits = second
      ? Object.fromEntries(Object.keys(first).map(k => [k, Math.max(first[k],second[k])*.78 + Math.min(first[k],second[k])*.22]))
      : {...first,...advanced[id]};
    const colors = components.map(component=>VFX.pal(component,palette));
    const result = { ...traits, components, colors, palette: VFX.pal(id,palette) };
    profiles.set(key,result);
    return result;
  }
  function blend(elements,palette){
    const materials=elements.map(id=>resolve(id,palette));
    const [first,second]=materials;
    const traits=Object.fromEntries(Object.keys(base.fire).map(key=>
      [key,Math.max(first[key],second[key])*.78+Math.min(first[key],second[key])*.22]));
    const colors=materials.map(m=>m.palette);
    const merged=Object.fromEntries(['shadow','mid','light','rim','core','spark'].map(key=>{
      const channels=[1,3,5].map(i=>Math.round((parseInt(colors[0][key].slice(i,i+2),16)+parseInt(colors[1][key].slice(i,i+2),16))/2));
      return [key,'#'+channels.map(value=>value.toString(16).padStart(2,'0')).join('')];
    }));
    return {...traits,components:materials.map(m=>m.components[0]),colors,palette:merged};
  }
  function trace(ctx, kind, span, width, u) {
    ctx.beginPath();
    ctx.moveTo(0,0);
    if (kind==='lightning') {
      for (let i=1;i<=6;i++) ctx.lineTo(-span*i/6, Math.sin(i*7+Math.floor(u*12))*width);
    } else if(kind==='earth'||kind==='ice') {
      ctx.lineTo(-span*.26,-width);
      ctx.lineTo(-span*.52,-width*.55);
      ctx.lineTo(-span,-width*.15);
      ctx.lineTo(-span*.54,width*.57);
      ctx.closePath();
    } else {
      const turn=kind==='wind' ? -1 : 1;
      ctx.bezierCurveTo(-span*.24,-width*turn,-span*.58,width*turn,-span,-width*.56*turn);
      ctx.bezierCurveTo(-span*.67,width*.22*turn,-span*.34,width*turn,0,0);
    }
  }
  function trail(ctx, material, span, u) {
    material.components.forEach((kind,i)=>{
      const c=material.colors[i];
      ctx.save();
      ctx.translate(0,i*4-1);
      trace(ctx,kind,span*(1-i*.22),4+material.mass*2,u+i*.31);
      ctx.fillStyle=c.mid;
      ctx.strokeStyle=c.rim;
      ctx.lineWidth=1.4;
      ctx.globalAlpha*=.7;
      if(kind!=='lightning')ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  }
  function particles(ctx, material, u, count, seed) {
    for(let i=0;i<count;i++){
      const k=(i*73+seed*31)%127/127;
      const component=i%material.components.length;
      const kind=material.components[component];
      const c=material.colors[component];
      const angle=i*2.399;
      const x=Math.round(Math.cos(angle)*(10+k*27)*u);
      const y=Math.round((Math.sin(angle)*8-(kind==='earth'?26:35)*Math.sin(Math.PI*u))*material.lift*(.4+k));
      ctx.fillStyle=i%3===0?c.core:c.rim;
      if(kind==='ice'||kind==='earth'){
        ctx.beginPath();ctx.moveTo(x-2,y);ctx.lineTo(x+1,y-3);ctx.lineTo(x+3,y+1);ctx.closePath();ctx.fill();
      }else if(kind==='wind'){
        ctx.fillRect(x,y,3,1);ctx.fillRect(x+1,y-1,2,1);
      }else ctx.fillRect(x,y,kind==='water'?2:1,kind==='water'?3:1);
    }
  }
  return {resolve,blend,trail,particles};
})();
