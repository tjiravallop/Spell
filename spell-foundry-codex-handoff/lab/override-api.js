/* Per-ID authored override registry; no image assets in this runtime. */
const VFX_OVERRIDES = Object.create(null);
function registerVfxOverride(id, spec) {
 if (Object.hasOwn(VFX_OVERRIDES,id)) throw Error('Duplicate VFX override: '+id);
 const allowed=['geometry','material','casting','projectile','impact'];
 if(!/^[a-z][a-z0-9_]*$/.test(id)||Object.keys(spec).some(k=>!allowed.includes(k))) throw Error('Invalid override '+id);
 for(const k of ['casting','projectile','impact']) if(spec[k]!=null&&typeof spec[k]!=='function')throw Error('Invalid phase '+id+'/'+k);
 if((spec.geometry!=null||spec.material!=null)&&!['casting','projectile','impact'].some(k=>typeof spec[k]==='function'))throw Error('Geometry/material needs an authored phase: '+id);
 VFX_OVERRIDES[id]=Object.freeze({...spec});
}
function vfxPhase(id,phase,baseline,g,x,y,u,scale,settings={},...extra){
 const spec=VFX_OVERRIDES[id], fn=spec?.[phase];
 if(!fn)return baseline(g,x,y,u,scale,settings,...extra);
 g.save();try{return fn(g,{id,x,y,u,scale,settings,angle:phase==='projectile'?(extra[0]??0):0,small:phase==='impact'?(extra[0]??false):false,geometry:spec.geometry,material:spec.material,baseline});}finally{g.restore();}
}
