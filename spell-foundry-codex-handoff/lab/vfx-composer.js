const VFXComposer = (() => {
  const {forms,contacts}=ComposerShapes;
  const power={normal:1,large:1.8,grand:3};
  const powerScale=id=>power[id];
  const ascendedShots=new Map(),fusionShots=new Map();
  const rgb=hex=>[1,3,5].map(start=>parseInt(hex.slice(start,start+2),16));
  function shotTint(element,base){
    const {spell}=VFX_DATA.elements[element];
    const source=VFX_DATA.elements[base].spell;
    const luma=([r,g,b])=>.2126*r+.7152*g+.0722*b;
    const stops=['secondary','primary','rim','core'].map(name=>{
      const original=rgb(source[name]);
      return {level:luma(original),delta:rgb(spell[name]).map((value,i)=>value-original[i])};
    }).sort((a,b)=>a.level-b.level);
    stops.unshift({level:0,delta:[0,0,0]});
    // Apply the palette delta to original RGB. Keep alpha and the frame geometry intact.
    const color=(r,g,b)=>{
      const level=luma([r,g,b]);
      const index=stops.findIndex(stop=>stop.level>level);
      const hi=index===-1?stops.length-1:Math.max(1,index);
      const from=stops[hi-1],to=stops[hi];
      const blend=Math.max(0,Math.min(1,(level-from.level)/Math.max(1,to.level-from.level)));
      return [r,g,b].map((channel,i)=>Math.round(Math.max(0,Math.min(255,
        channel+from.delta[i]+(to.delta[i]-from.delta[i])*blend))));
    };
    return {
      hex:hex=>'#'+color(...rgb(hex)).map(n=>n.toString(16).padStart(2,'0')).join(''),
      pixels:data=>{
        for(let i=0;i<data.length;i+=4){
          if(!data[i+3])continue;
          const [r,g,b]=color(data[i],data[i+1],data[i+2]);
          data[i]=r;data[i+1]=g;data[i+2]=b;
        }
      },
    };
  }
  const fusionMask=VFX.canvas(320,180),fusionLayer=VFX.canvas(320,180);
  const maskContext=VFX.context(fusionMask),layerContext=VFX.context(fusionLayer);
  function mergeMaterials(g,primary,secondary,impact){
    if(impact){
      secondary(g);
      primary(g);
      return;
    }
    maskContext.clearRect(0,0,320,180);
    layerContext.clearRect(0,0,320,180);
    primary(maskContext);
    secondary(layerContext);
    layerContext.globalCompositeOperation='destination-in';
    layerContext.imageSmoothingEnabled=false;
    layerContext.drawImage(fusionMask,0,0);
    layerContext.globalCompositeOperation='source-over';
    g.save();
    g.imageSmoothingEnabled=false;
    g.drawImage(fusionMask,0,0);
    g.drawImage(fusionLayer,0,0);
    g.restore();
  }

  function fusionShot(element){
    if(fusionShots.has(element))return fusionShots.get(element);
    const [primary,secondary]=SpellGrammar.getElementComponents(element).map(id=>ArchivedShots[id]);
    const phases={};
    for(const phase of ['cast','projectile','impact']){
      phases[phase]=(g,x,y,u,scale,settings)=>{
        const impact=phase==='impact';
        mergeMaterials(g,
          ctx=>primary[phase](ctx,x,y,u,scale,settings),
          ctx=>secondary[phase](ctx,x-(impact?0:3*scale),y-(impact?0:2*scale),u,scale*.94,settings),impact);
        if(phase==='projectile')fusionAccent(g,element,x-9*scale,y,u,scale);
        if(impact)fusionDischarge(g,element,x,y,u,scale);
      };
    }
    const art={...phases,ward:primary.ward,review(g,x,y,mono){
      secondary.review(g,x-6,y+3,mono);
      primary.review(g,x,y-2,mono);
    },draw(g,p){
      const release=.25,contact=.65;
      const t=clamp(p.progress),settings=p.settings;
      let x=p.startX,y=p.startY,phase='Cast';
      g.save();
      g.globalAlpha*=settings.alpha??1;
      if(p.reduced||t>=contact){
        x=p.targetX;y=p.targetY;
        phase=p.blocked?'Ward / dissipation':'Impact / dissipation';
        const u=p.reduced?.26:(t-contact)/((1-contact)*(settings.impactDuration??1));
        if(u<1)(p.blocked?primary.ward:phases.impact)(g,x,y,u,p.scale,p.reduced?{...settings,reduced:true}:settings);
      }else if(t<release){
        phases.cast(g,x,y,t/release,p.scale,settings);
      }else{
        phase='Travel';
        const u=(t-release)/(contact-release);
        x+=(p.targetX-x)*u;
        y+=(p.targetY-y)*u-Math.sin(u*Math.PI)*(settings.curve??16);
        phases.projectile(g,x,y,u,p.scale,settings);
      }
      g.restore();
      return {phase,contact,front:null,pivot:[Math.round(x),Math.round(y)]};
    }};
    fusionShots.set(element,art);
    return art;
  }

  function archivedShot(o){
    if(o.shape!=='shot')return null;
    if(ArchivedShots[o.element])return ArchivedShots[o.element];
    const tier=VFX_DATA.elements[o.element]?.tier;
    if(tier===3)return fusionShot(o.element);
    if(tier!==2)return null;
    if(!ascendedShots.has(o.element)){
      const [base]=SpellGrammar.getElementComponents(o.element);
      ascendedShots.set(o.element,ArchivedShotFactories[base](shotTint(o.element,base)));
    }
    return ascendedShots.get(o.element);
  }
  function drawLegacy(ctx,options,t){
    const shot=archivedShot(options);
    const size=options.settings.size;
    if(shot){
      const scene=VFX.scene(options),target=scene.main;
      const info=shot.draw(ctx,{
        startX:76,startY:120,targetX:scene.contact(target),targetY:target.y,progress:t,
        scale:powerScale(options.power)*size,settings:options.settings,blocked:target.ward,reduced:options.reduced,
      });
      return {...info,targets:[target.slot+1]};
    }
    if(options.power==='normal')return VFX.draw(ctx,options,t);
    // Keep the fingerprinted renderer intact and pass the new Lab power through its size input.
    const originalScale=options.power==='large'?2:5;
    const settings={...options.settings,size:size*powerScale(options.power)/originalScale};
    return VFX.draw(ctx,{...options,settings},t);
  }
  const supported=new Set(['burn','freeze','pierce','seal','dispel','push','pull','blast','pair','barrage','devastation','light']);
  const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
  const frames=new Map();
  const budget=4*1024*1024;
  const bytesPerFrame=128*96*4;
  const authored=id=>['casting','projectile','impact'].some(phase=>typeof VFX_OVERRIDES[id]?.[phase]==='function');

  function recipe(words){
    const parsed=SpellGrammar.parseSpell(words);
    if(!parsed.ok)return parsed;
    const {spell}=parsed;
    const first=words[1],second=words[2],last=words[3];
    const elemental=id=>Object.hasOwn(VFX_DATA.elements,id);
    const pair=words.length===4&&elemental(first)&&(second==='pair'&&elemental(last)
      ?{mode:'sequence',elements:[first,last]}
      :last==='pair'&&elemental(second)?{mode:'converge',elements:[first,second]}:null);
    const elements=[...new Set(pair?pair.elements:spell.elements??(spell.element?[spell.element]:[]))];
    const fusion=elements.length===2?SpellGrammar.getFusedElementFromComponents(...elements):null;
    const element=fusion??elements[0];
    const preview=spell.type==='attack'&&Object.hasOwn(forms,spell.form)&&elements.length>0&&
      elements.every(id=>Object.hasOwn(VFX_DATA.elements,id));
    const blend=preview&&elements.length===2&&!fusion?elements:null;
    return {ok:true,preview,blend,pair,shape:spell.form,element,infusion:element??spell.effect,expression:parsed.expression,type:spell.type,
      power:spell.grand?'grand':spell.large?'large':'normal',
      modifiers:words.filter(word=>supported.has(word)),shots:Math.max(1,spell.shots??1),
      blasts:spell.blasts??(spell.waveBlast?1:0),cost:parsed.cost};
  }

  function modifierOptions(words){
    if(!words)return [];
    return [...supported].filter(word=>recipe([...words,word]).preview);
  }

  function raster(shape, element, palette, phase, u, settings, spell){
    const frame=Math.min(11,Math.floor(clamp(u)*12));
    const key=JSON.stringify([shape,element,spell?.blend,palette,phase,frame,settings.seed,settings.ink,settings.texture,settings.trail]);
    if(frames.has(key)){
      const hit=frames.get(key);frames.delete(key);frames.set(key,hit);return hit;
    }
    const canvas=VFX.canvas(128,96),g=VFX.context(canvas);
    const m=spell?.blend?ComposerMaterials.blend(spell.blend,palette):ComposerMaterials.resolve(element,palette),c=m.palette,t=(frame+.5)/12;
    g.translate(70,53);
    if(phase==='casting'){
      const radius=5+18*t;
      g.strokeStyle=c.rim;
      g.beginPath();g.ellipse(0,0,radius,radius*.24,0,0,Math.PI*2);g.stroke();
      g.save();g.translate(0,-8);g.rotate(Math.PI/2);
      ComposerMaterials.trail(g,m,12+24*t,t);g.restore();
      ComposerMaterials.particles(g,m,t,7,settings.seed);
    }else {
      if(forms[shape].tail&&settings.trail!==0)ComposerMaterials.trail(g,m,forms[shape].tail*(settings.trail??1),t);
      const body=forms[shape].body();
      g.scale(1,(.68+m.mass*.35)*(1+Math.sin(t*8)*m.flow*.09));
      if(settings.ink){g.strokeStyle=c.shadow;g.lineWidth=settings.ink*2;g.stroke(body);}
      const shading=g.createLinearGradient(0,-16,0,17);
      shading.addColorStop(0,c.rim);shading.addColorStop(.33,c.mid);shading.addColorStop(.34,c.shadow);
      shading.addColorStop(.49,c.shadow);shading.addColorStop(.5,c.mid);shading.addColorStop(1,c.shadow);
      g.fillStyle=shading;g.fill(body);
      g.save();g.clip(body);
      if((settings.texture??1)>0){
        for(let i=0;i<Math.round(3+m.facets*6);i++){
          const x=-39+i*8;
          g.fillStyle=i%2?c.rim:c.mid;
          g.beginPath();g.moveTo(x,-14);g.lineTo(x+5,-4);g.lineTo(x-4,13);g.closePath();
          g.globalAlpha=m.facets*.75;g.fill();
        }
        g.globalAlpha=1;
        if(m.branches>.18)ComposerMaterials.trail(g,m,34,t);
      }
      g.fillStyle=c.core;g.fillRect(-12,-3,12,2);g.restore();
    }
    if((frames.size+1)*bytesPerFrame>budget)frames.delete(frames.keys().next().value);
    frames.set(key,canvas);
    return canvas;
  }

  function stamp(g,options,phase,x,y,u,scale,angle,spell){
    const c=raster(options.shape,options.element,options.palette,phase,u,options.settings,spell);
    g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);g.imageSmoothingEnabled=false;
    g.drawImage(c,-70,-53);g.restore();
  }

  function impact(g,material,x,y,u,scale,ward,settings,spell){
    if(u<0||u>=1)return;
    const rise=clamp(u*5),fade=1-u;
    const c=material.palette;
    g.save();g.translate(x,y);g.scale(scale,scale);g.globalAlpha*=fade;
    if(ward){
      g.strokeStyle='#e7d5ff';g.beginPath();g.ellipse(0,0,4+5*u,8+13*u,0,0,Math.PI*2);g.stroke();
    }else {
      g.strokeStyle=c.rim;g.beginPath();g.ellipse(0,0,3+18*rise,2+4*rise,0,0,Math.PI*2);g.stroke();
      g.save();g.rotate(Math.PI/2);ComposerMaterials.trail(g,material,12+26*rise,u);g.restore();
      ComposerMaterials.particles(g,material,u,Math.min(24,settings.particles??12),settings.seed);
      const mods=spell?.modifiers??[];
      const blast=spell?.blasts??0;
      if(blast||mods.length)modifierMarks(g,c,mods,blast,u);
    }
    g.restore();
  }

  function modifierMarks(g,c,mods,blast,u){
    g.lineWidth=1;
    if(blast||mods.includes('devastation')){
      g.strokeStyle=c.core;
      for(let i=0;i<Math.max(1,blast);i++){
        const r=(7+32*u)*(.72+i*.22);
        g.beginPath();g.ellipse(0,0,r,r*.35,0,0,Math.PI*2);g.stroke();
      }
    }
    for(const word of mods){
      if(word==='burn'||word==='freeze'){
        g.fillStyle=word==='burn'?'#ffc259':'#dcf8ff';
        for(let i=-2;i<=2;i++)g.fillRect(i*6,-8-Math.round(u*15),2,4);
      }else if(['push','pull','pierce'].includes(word)){
        const dir=word==='pull'?-1:1;
        g.fillStyle=c.core;g.fillRect(2*dir,-6,12*dir,1);g.fillRect(6*dir,-3,13*dir,1);
      }else if(word==='seal'||word==='dispel'){
        g.strokeStyle=c.core;g.strokeRect(-9,-13,18,16);
      }
    }
  }

  const inheritedSpears=new Map();
  function inheritedSpear(options){
    if(options.shape!=='spear'||VFX_DATA.elements[options.element]?.tier===1)return null;
    if(inheritedSpears.has(options.element))return inheritedSpears.get(options.element);
    const [primary,secondary]=SpellGrammar.getElementComponents(options.element).map(id=>VFX_BY_ID[id+'_spear']);
    if(!secondary)return primary;
    const art={ward:primary.ward};
    for(const phase of ['cast','projectile','impact']){
      art[phase]=(g,x,y,u,scale,settings,extra)=>{
        const impact=phase==='impact';
        const angle=phase==='projectile'?(extra??0):0;
        const dx=impact?0:-4*scale,dy=impact?0:2*scale;
        mergeMaterials(g,
          ctx=>primary[phase](ctx,x,y,u,scale,settings,extra),
          ctx=>secondary[phase](ctx,x+dx*Math.cos(angle)-dy*Math.sin(angle),y+dx*Math.sin(angle)+dy*Math.cos(angle),
            u,scale*.9,settings,extra),impact);
        if(phase==='projectile')fusionAccent(g,options.element,x-10*scale,y,u,scale,angle);
        if(impact)fusionDischarge(g,options.element,x,y,u,scale);
      };
    }
    inheritedSpears.set(options.element,art);
    return art;
  }

  function drawInheritedSpear(g,options,time){
    const art=inheritedSpear(options);
    const components=SpellGrammar.getElementComponents(options.element);
    if(components.length===1)return drawLegacy(g,{...options,element:components[0],palette:'spell'},time);
    const scene=VFX.scene(options),settings=options.settings;
    const scale=powerScale(options.power)*settings.size;
    const start={x:76,y:146};
    const last=scene.list.at(-1),endX=scene.contact(last);
    const hit=scene.next?.slot!=null?.72:.65;
    const front=scene.next?hit*(scene.contact(scene.main)-start.x)/Math.max(1,endX-start.x):null;
    const release=Math.min(.25,(front??hit)*.56),turn=Math.min(release+.085,(front??hit)-.01);
    let x=start.x,y=start.y,phase='Cast';
    const mix=(a,b,t)=>a+(b-a)*t;
    g.save();
    try{
      g.globalAlpha*=settings.alpha??1;
      if(!options.reduced&&time<release)art.cast(g,x,y,time/release,scale,settings);
      else if(!options.reduced&&time<hit){
        phase='Travel';
        const passedFront=front!==null&&time>=front;
        const a=passedFront?scene.main:start;
        const b=front!==null&&!passedFront?scene.main:last;
        const aTime=passedFront?front:release,bTime=b===last?hit:front;
        const progress=clamp((time-aTime)/Math.max(.001,bTime-aTime));
        x=mix(passedFront?scene.contact(a):start.x,scene.contact(b),progress);
        y=mix(passedFront?a.y:start.y-62*scale*(settings.length??1),b.y,progress);
        const rotate=clamp((time-release)/Math.max(.001,turn-release));
        const angle=mix(-Math.PI/2,0,rotate*rotate*(3-2*rotate));
        art.projectile(g,x,y,clamp((time-release)/(hit-release)),scale,settings,angle);
      }else{
        phase=options.reduced?'Impact / reduced':last.ward?'Ward / dissipation':'Ground impact / dissipation';
        x=endX;y=start.y;
      }
      for(const target of scene.list){
        const small=target!==last,at=small?front:hit;
        if(!options.reduced&&(time<at||time>=1))continue;
        const duration=(small?Math.min(.22,1-at):1-at)*(settings.impactDuration??1);
        const u=(time-at)/Math.max(.001,duration),cx=scene.contact(target);
        if(target.ward)art.ward(g,cx,target.y,options.reduced?.22:u,scale);
        else art.impact(g,cx,start.y,options.reduced?.31:u,scale,settings,small);
      }
    }finally{g.restore();}
    return {phase,contact:hit,front,pivot:[Math.round(x),Math.round(y)],targets:scene.list.map(target=>target.slot+1)};
  }

  function inheritedBeam(options){
    if(options?.shape!=='beam')return null;
    const tier=VFX_DATA.elements[options.element]?.tier;
    if(!tier||tier===1)return null;
    return {element:options.element,components:SpellGrammar.getElementComponents(options.element)};
  }

  function drawInheritedBeam(g,options,time){
    const components=SpellGrammar.getElementComponents(options.element);
    const sampleTime=options.reduced&&time<.65?.78:time;
    if(components.length===1)return drawLegacy(g,{...options,element:components[0],palette:'spell'},sampleTime);
    const [primary,secondary]=components;
    const isImpact=Boolean(options.reduced||time>=.65);
    const settings=options.settings??VFX.defaults;
    let info=null;
    g.save();
    try{
      g.imageSmoothingEnabled=false;
      mergeMaterials(g,
        ctx=>{info=drawLegacy(ctx,{...options,element:primary,palette:'spell'},sampleTime);},
        ctx=>drawLegacy(ctx,{...options,element:secondary,palette:'spell'},sampleTime),
        isImpact);
      if(components.includes('lightning')){
        const scene=VFX.scene(options);
        const scale=powerScale(options.power)*(settings.size??1);
        g.globalAlpha*=settings.alpha??1;
        if(!isImpact&&time>=.22){
          const u=clamp((time-.22)/.43);
          const angle=Math.atan2(scene.main.y-120,scene.main.x-76);
          fusionAccent(g,options.element,(76+scene.main.x)*.5,(120+scene.main.y)*.5,u,scale,angle);
        }else if(isImpact){
          const u=options.reduced?.28:clamp((time-.65)/(.35*(settings.impactDuration??1)));
          if(u<.8)fusionDischarge(g,options.element,scene.main.x,scene.main.y,u,scale);
        }
      }
    }finally{g.restore();}
    if(info)return info;
    const scene=VFX.scene(options);
    return {phase:isImpact?'impact':'projectile',contact:.65,front:null,targets:[scene.main.slot+1],pivot:[scene.main.x,scene.main.y]};
  }

  function inheritedElement(shape,options){
    if(options?.shape!==shape)return null;
    const tier=VFX_DATA.elements[options.element]?.tier;
    if(!tier||tier<=1)return null;
    return {element:options.element,components:SpellGrammar.getElementComponents(options.element)};
  }

  function drawInheritedMerged(g,options,time,accentPoint){
    const components=SpellGrammar.getElementComponents(options.element);
    const sampleTime=options.reduced&&time<.65?.78:time;
    if(components.length===1)return drawLegacy(g,{...options,element:components[0],palette:'spell'},sampleTime);
    const [primary,secondary]=components;
    const isImpact=Boolean(options.reduced||time>=.65);
    const settings=options.settings??VFX.defaults;
    let info=null;
    g.save();
    try{
      g.imageSmoothingEnabled=false;
      mergeMaterials(g,
        ctx=>{info=drawLegacy(ctx,{...options,element:primary,palette:'spell'},sampleTime);},
        ctx=>drawLegacy(ctx,{...options,element:secondary,palette:'spell'},sampleTime),
        isImpact);
      if(components.includes('lightning')){
        const scene=VFX.scene(options);
        const scale=powerScale(options.power)*(settings.size??1);
        g.globalAlpha*=settings.alpha??1;
        if(!isImpact&&time>=.22){
          const u=clamp((time-.22)/.43);
          const [ax,ay,angle]=accentPoint(scene,sampleTime,scale);
          fusionAccent(g,options.element,ax,ay,u,scale,angle);
        }else if(isImpact){
          const u=options.reduced?.28:clamp((time-.65)/(.35*(settings.impactDuration??1)));
          if(u<.8){
            for(const target of scene.list){
              fusionDischarge(g,options.element,scene.contact(target),target.y,u,scale);
            }
          }
        }
      }
    }finally{g.restore();}
    if(info)return info;
    const scene=VFX.scene(options);
    return {phase:isImpact?'impact':'projectile',contact:.65,front:null,targets:scene.list.map(a=>a.slot+1),pivot:[scene.main.x,scene.main.y]};
  }

  function inheritedWave(options){
    return inheritedElement('wave',options);
  }

  function drawInheritedWave(g,options,time){
    return drawInheritedMerged(g,options,time,(scene,sampleTime,scale)=>{
      const far=Math.max(scene.main.x,...scene.ts.map(target=>target.x))+14;
      const wx=76+(far-76)*clamp(sampleTime/.78);
      return [wx,146-24*scale,0];
    });
  }

  function inheritedStorm(options){
    return inheritedElement('storm',options);
  }

  function drawInheritedStorm(g,options,time){
    return drawInheritedMerged(g,options,time,(scene,sampleTime)=>{
      const travel=clamp(sampleTime/.65);
      const tx=scene.contact(scene.main),ty=scene.main.y;
      return [76+(tx-76)*travel,120+(ty-120)*travel,Math.atan2(ty-120,tx-76)];
    });
  }

  function axeImpactMaterial(g,options,time){
    const scene=VFX.scene(options),target=scene.main;
    if(target.ward)return;
    const u=options.reduced?.29:(time-.65)/(.35*(options.settings.impactDuration??1));
    const scale=powerScale(options.power)*options.settings.size;
    if(options.element==='earth'){
      EarthAxe.heave(g,scene.contact(target),u,scale,options.settings);
      return;
    }
    const material=ComposerMaterials.resolve(options.element,'spell');
    impact(g,material,scene.contact(target),146,u,scale*(options.settings.impact??1),false,options.settings);
  }
  function drawChakram(g,o,time,spell){
    const scene=VFX.scene(o),target=scene.main;
    const {release,hit,caster,pivot,u}=ComposerShapes.motion('chakram',scene,time);
    const scale=powerScale(o.power)*o.settings.size;
    const {settings,element}=o;
    const context={scene,start:caster,scale,settings};
    const template=VFX_OVERRIDES.fire_chakram;
    let phase;
    g.save();
    try{
      if(!o.reduced&&time<hit){
        const casting=time<release;
        phase=casting?'Casting':'Travel';
        template[casting?'casting':'projectile'](g,{...context,u:casting?time/release:u,
          geometry:template.geometry,material:template.material});
      }else{
        phase=o.reduced?'Impact / reduced':target.ward?'Ward':'Impact / dissipation';
        const shot=spell?.blend?null:archivedShot({...o,shape:'shot'});
        const x=scene.contact(target),y=target.y;
        const progress=(time-hit)/((1-hit)*(settings.impactDuration??1));
        const sample=o.reduced?(element==='fire'||VFX_DATA.elements[element].tier===3?.26:.19):progress;
        g.globalAlpha*=settings.alpha??1;
        if(sample<1){
          if(shot){
            const frame=target.ward?shot.ward:shot.impact;
            frame(g,x,y,sample,scale,o.reduced?{...settings,reduced:true}:settings);
          }else{
            const material=spell?.blend?ComposerMaterials.blend(spell.blend,o.palette):ComposerMaterials.resolve(element,o.palette);
            impact(g,material,x,y,sample,scale*(settings.impact??1),target.ward,settings);
          }
        }
      }
    }finally{g.restore();}
    return {phase,contact:hit,front:null,pivot:pivot.map(Math.round),targets:[target.slot+1]};
  }
  function decorate(g,o,time,spell,info){
    const scene=VFX.scene(o);
    if(!o.reduced&&time<info.contact)return;
    const u=o.reduced?.28:clamp((time-info.contact)/(1-info.contact));
    const c=ComposerMaterials.resolve(o.element,o.palette).palette;
    for(const a of contacts(o.shape,scene)){
      if(a.ward)continue;
      g.save();g.translate(scene.contact(a),a.y);g.globalAlpha*=1-u;
      modifierMarks(g,c,spell.modifiers,spell.blasts,u);g.restore();
    }
  }

  function draw(g,o,time,spell){
    const shape=o.shape,sc=VFX.scene(o);
    const {form,targets,release,hit,caster,destination,u,pivot,contactAt}=ComposerShapes.motion(shape,sc,time);
    const scale=powerScale(o.power)*o.settings.size*(spell?.modifiers.includes('light')?.72:1);
    const m=spell?.blend?ComposerMaterials.blend(spell.blend,o.palette):ComposerMaterials.resolve(o.element,o.palette);
    g.save();
    g.globalAlpha*=o.settings.alpha;
    const id=o.element+'_'+shape,version=spell?.blend?null:VFX_OVERRIDES[id];
    const custom=(phase,x,y,phaseTime)=>{
      const fn=version?.[phase];
      if(!fn)return false;
      g.save();
      try{fn(g,{id,x,y,u:phaseTime,scale,settings:o.settings,geometry:version.geometry,material:version.material,
        angle:0,small:false,scene:sc,targets,start:caster,progress:time,contact:hit});}
      finally{g.restore();}
      return true;
    };
    if(o.reduced){
      for(const a of targets)impact(g,m,sc.contact(a),a.y,.28,scale,a.ward,o.settings,spell);
    }else if(time<release){
      const t=time/release;
      const y=shape==='spear'?146:caster.y;
      if(!custom('casting',caster.x,y,t)){
        g.globalAlpha*=t;
        stamp(g,o,'casting',caster.x,y,t,scale,0,spell);
      }
    }else{
      const phase=time<hit?'projectile':'impact';
      const phaseTime=phase==='impact'?(time-hit)/(1-hit):u;
      if(!custom(phase,pivot[0],pivot[1],phaseTime)){
        if(shape==='beam'&&time<hit+.13){
          const end=caster.x+(destination.x-caster.x)*u;
          g.strokeStyle=m.palette.mid;g.lineWidth=7*scale;
          g.beginPath();g.moveTo(caster.x,caster.y);g.lineTo(end,pivot[1]);g.stroke();
          g.strokeStyle=m.palette.core;g.lineWidth=2*scale;g.stroke();
          if(m.components.length>1&&end>caster.x){
            const dx=end-caster.x,dy=pivot[1]-caster.y;
            g.save();
            g.translate(end,pivot[1]);
            g.rotate(Math.atan2(dy,dx));
            g.scale(1,scale);
            ComposerMaterials.trail(g,m,Math.hypot(dx,dy),u);
            g.restore();
          }
        }else if(time<hit){
          const shotCount=Math.min(7,spell?.shots??1);
          for(let i=0;i<shotCount;i++){
            const fraction=clamp(u-i*.10);
            if(i&&fraction<=0)continue;
            const x=caster.x+(pivot[0]-caster.x)*(u?fraction/u:1);
            const y=pivot[1]+i*3;
            stamp(g,o,'projectile',x,y,fraction,scale,form.turn*fraction*(o.settings.rotation??1),spell);
          }
        }else if(form.follow&&time<hit+form.follow){
          stamp(g,o,'projectile',sc.main.x,sc.main.y,.6,scale,form.turn*time,spell);
        }
        for(const target of targets){
          const at=contactAt(target);
          const y=shape==='spear'&&!target.ward?146:target.y;
          impact(g,m,sc.contact(target),y,(time-at)/(1-at),scale*(o.settings.impact??1),target.ward,o.settings,spell);
        }
      }
    }
    g.restore();
    return {phase:o.reduced?'Impact / reduced':time<release?'Casting':time<hit?'Travel':'Impact',contact:hit,front:shape==='spear'&&targets.length>1?contactAt(targets[0]):null,pivot:pivot.map(Math.round),targets:targets.map(a=>a.slot+1)};
  }

  function fusionAccent(g,id,x,y,u,scale,angle=0){
    const components=SpellGrammar.getElementComponents(id);
    if(!components.includes('lightning'))return;
    g.save();
    g.translate(x,y);
    g.rotate(angle);
    g.scale(scale,scale);
    g.strokeStyle=SummonElementReference[id].aura.core;
    g.lineWidth=1;
    g.beginPath();
    g.moveTo(-22,0);
    for(let i=1;i<=7;i++)g.lineTo(-22+i*4,Math.sin(i*2.1+u*14)*5);
    g.stroke();
    g.restore();
  }

  function fusionDischarge(g,id,x,y,u,scale){
    if(u>=.8||!SpellGrammar.getElementComponents(id).includes('lightning'))return;
    g.save();
    g.translate(x,y);
    g.scale(scale,scale);
    g.globalAlpha*=Math.min(u*8,1)*(1-u/.8);
    g.strokeStyle=SummonElementReference[id].aura.core;
    g.lineWidth=1;
    const reach=12+23*Math.sqrt(u);
    for(const a of [-2.8,-1.95,-1.18,-.45]){
      g.beginPath();
      g.moveTo(0,0);
      for(let i=1;i<=5;i++){
        const f=i/5, bend=Math.sin(i*4.9+a+u*18)*5*f;
        g.lineTo(Math.cos(a)*reach*f-Math.sin(a)*bend,Math.sin(a)*reach*f+Math.cos(a)*bend);
      }
      g.stroke();
    }
    g.restore();
  }

  const standardStops=id=>{
    const {body,aura}=SummonElementReference[id];
    return [body.shadow,body.midtone,body.highlight,aura.light,aura.core];
  };
  const standardColors=new Map();
  function standardLut(elements){
    const key=elements.join('/');
    if(standardColors.has(key))return standardColors.get(key);
    const ramps=elements.map(id=>standardStops(id).map(rgb));
    const anchors=[0,76,150,212,255];
    const stops=anchors.map((level,i)=>[level,[0,1,2].map(channel=>
      Math.round(ramps.reduce((sum,ramp)=>sum+ramp[i][channel],0)/ramps.length))]);
    const lut=new Uint8Array(768);
    for(let i=0;i<=255;i++){
      const upper=Math.max(1,stops.findIndex(([level])=>level>=i));
      const [a,from]=stops[upper-1], [b,to]=stops[upper];
      for(let k=0;k<3;k++)lut[i*3+k]=Math.round(from[k]+(to[k]-from[k])*(i-a)/(b-a));
    }
    standardColors.set(key,lut);
    return lut;
  }
  function recolor(ctx,elements){
    const image=ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height),data=image.data;
    const lut=standardLut(elements);
    for(let i=0;i<data.length;i+=4){
      if(!data[i+3])continue;
      const r=data[i],g=data[i+1],b=data[i+2];
      // Ward contact uses a neutral lavender accent in the compositional renderer.
      if(Math.abs(r-231)<=1&&Math.abs(g-213)<=1&&Math.abs(b-255)<=1)continue;
      const bin=Math.round(.2126*r+.7152*g+.0722*b)*3;
      data[i]=lut[bin];data[i+1]=lut[bin+1];data[i+2]=lut[bin+2];
    }
    ctx.putImageData(image,0,0);
  }
  return {recipe,modifierOptions,draw,drawChakram,drawInheritedSpear,inheritedSpear,drawInheritedBeam,inheritedBeam,drawInheritedWave,inheritedWave,drawInheritedStorm,inheritedStorm,mergeMaterials,axeImpactMaterial,drawLegacy,archivedShot,powerScale,decorate,authored,standardStops,recolor,stats:()=>({count:frames.size,bytes:frames.size*bytesPerFrame,budget})};
})();
