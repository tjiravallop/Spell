/* Standalone UI, versioned presets and mock event controls. */
(()=>{
 const $=id=>document.getElementById(id), D=VFX_DATA, E=VFX, copy=x=>JSON.parse(JSON.stringify(x));
 const base={shape:'spear',element:'earth',power:'normal',palette:'spell',enemies:3,enemySize:1,distance:240,target:2,wards:[false,false,false,false,false],debug:false,reduced:false,settings:{...E.defaults}};
 let o=copy(base),time=.4,playing=false,loop=true,speed=1,mode='battlefield',last=0,frameTime=0,store={schema:1,version:E.VERSION,presets:{},approvals:{}},errors=[],bg=null,dirty=true;
 const main=$('screen'),g=E.context(main),fx=E.canvas(320,180),fg=E.context(fx),key=()=>[o.shape,o.element,o.power,o.palette].join('/'),fingerprint=()=>JSON.stringify([E.VERSION,o.shape,o.element,o.power,o.palette,o.settings]);
 const controls=[['ink','Ink width',0,2,1],['levels','Shading levels',2,12,1],['contrast','Contrast',.3,2,.1],['highlight','Highlight',0,2,.1],['core','Core intensity',0,2,.1],['texture','Texture',0,2,.1],['alpha','Alpha',.1,1,.05],['size','Visual size',.5,1.7,.1],['length','Spear length',.5,1.6,.1,['spear']],['width','Projectile width',.5,1.6,.1],['tail','Shot tail',.3,1.7,.1,['shot','storm']],['trail','Trail density',0,2,.1,['shot','spear','axe','chakram','storm']],['rotation','Rotation speed',0,2,.1,['axe','chakram']],['curve','Shot arc lift',0,30,1,['shot']],['impact','Impact size',.5,2,.1],['impactDuration','Impact duration',.4,1.5,.1],['particles','Particles',0,48,1],['lifetime','Particle lifetime',.2,2,.1],['seed','Seed',0,1000,1]];

 const R=REFERENCE_REGISTRY.entries, reviewKey='spell-foundry-reference-review-v020';
 const currentId=()=>o.element+'_'+o.shape;
 const effectRefs=REFERENCE_REGISTRY.effectReferences??{};
 let selectedEffect=null;
 const viewingEffect=()=>mode==='reference-comparison'&&selectedEffect;
 let reviewState={schema:2,active:null,approved:{},presets:{},seen:[]};
 let seededApprovals={}, revokedSeedApprovals={}, seedReviewRevision=null;
 const phases=['cast','projectile','impact'];
 let comparisonKey='',showHero=false,composedSpell=null;
 const hasAuthoredPreview=id=>!!VFX_BY_ID[id]||VFXComposer.authored(id);
 const usesLegacy=id=>isLocked(id)||(R[id]?.referenceStatus==='registered'&&hasAuthoredPreview(id));
 function isLocked(id=currentId()){return !!reviewState.approved[id];}
 function editable(id=currentId()){return !viewingEffect()&&reviewState.active===id&&!isLocked(id)&&R[id]?.referenceStatus==='registered';}
 function stateText(id){
  const a=reviewState.approved[id];
  if(a)return a.revision===R[id].revision?'Approved / locked':'Revision conflict / locked';
  if(R[id].referenceStatus==='missing')return 'Composed preview / no exact reference';
  return reviewState.active===id?'In review / editable':'Review required';
 }
 function regMsg(t){$('reg-message').textContent=t;}
 function saveReview(){try{localStorage.setItem(reviewKey,JSON.stringify({...reviewState,revokedSeedApprovals,seedReviewRevision}));}catch(e){regMsg('Local storage unavailable. Export review state to retain locks.');}}
 function normalizeSettings(p){const s={};for(const [id,,min,max,step] of controls){const n=Number(p?.[id]);s[id]=Number.isFinite(n)?Math.max(min,Math.min(max,n)):E.defaults[id];if(step===1)s[id]=Math.round(s[id]);}return s;}
 function presetId(k){const [shape,element,power,palette]=k.split('/');return ['normal','large','grand'].includes(power)&&['spell','summon'].includes(palette)&&R[element+'_'+shape]?element+'_'+shape:null;}
 function validateReview(raw){if(raw?.schema!==2||!raw.approved||!raw.presets)throw Error('Expected registry review state schema 2');const v={schema:2,active:null,approved:{},presets:{},seen:[]};for(const [id,a] of Object.entries(raw.approved)){if(a?.revision&&REVIEW_STATE_SEED.supersededApprovals?.[id]===a.revision)continue;if(!R[id]||R[id].referenceStatus!=='registered'||typeof a?.revision!=='string'||!a.settings||a.id!==id)throw Error('Invalid approval '+id);const settings={};for(const [k,q] of Object.entries(a.settings)){if(presetId(k)!==id)throw Error('Cross-ID approval '+k);settings[k]=normalizeSettings(q);}if(Object.keys(settings).length!==6)throw Error('Approval must contain six variant snapshots');v.approved[id]={id,revision:a.revision,approvedAt:String(a.approvedAt||''),settings};}for(const [k,q] of Object.entries(raw.presets)){if(!presetId(k))throw Error('Invalid preset '+k);v.presets[k]=normalizeSettings(q);}if(raw.active&&R[raw.active]?.referenceStatus==='registered'&&!v.approved[raw.active]){v.active=raw.active;v.seen=Array.isArray(raw.seen)?raw.seen.filter(x=>phases.includes(x)):[];}return v;}
 function loadVariant(){const id=currentId(),k=key();o.settings=copy(reviewState.approved[id]?.settings[k]??reviewState.presets[k]??E.defaults);}
 function jump(id){if(!R[id])return;const q=R[id];$('tier').value='all';o.shape=q.shape;o.element=q.element;elements();selectPair();}
 function inventory(){const box=$('reg-inventory');box.replaceChildren(...Object.keys(R).map(id=>{const row=document.createElement('div');row.className='registry-row';const b=document.createElement('button');b.textContent=id;b.onclick=()=>jump(id);const t=document.createElement('span');t.textContent=stateText(id);row.append(b,t);return row;}));}
 function updateRegistry(){const id=currentId(),e=R[id],locked=isLocked(id),ok=editable(id);$('reg-id').textContent=id;$('reg-state').textContent=stateText(id);$('reg-state').className=locked?'approved':'draft';const n=Object.keys(reviewState.approved).length;$('reg-summary').textContent=`${Object.values(R).filter(entry=>entry.referenceStatus==='registered').length} registered / ${Object.keys(R).length} total · ${n} locked · Active review: ${reviewState.active??'none'} · ${e.referenceStatus==='registered'?e.assets.length+' original asset(s) · '+e.revision.slice(0,12):'No exact image. Composed preview is unapproved.'}`;$('reg-select').value=id;$('reg-begin').disabled=!!viewingEffect()||!!reviewState.active||locked||e.referenceStatus!=='registered';$('reg-cancel').disabled=!reviewState.active||reviewState.active===id;$('save').disabled=!ok;$('reset').disabled=!ok;$('duplicate').disabled=true;$('approve').disabled=!ok||o.power!=='normal'||o.palette!=='spell'||!phases.every(x=>reviewState.seen.includes(x));$('revoke').disabled=!!viewingEffect()||!locked||!!reviewState.active;for(const [k] of controls)$('set-'+k).disabled=!ok;$('approval').textContent=stateText(id);$('approval').className=locked?'approved':'draft';$('notice').textContent=locked?'Approved snapshot locked. Explicit revoke required to edit; revision conflicts remain locked.':ok?'Only this VFX ID may be edited. Compare all 3 phases in Normal / Spell before approving.':'Read-only preview. Begin a review to edit a registered VFX ID.';inventory();}
 function rememberSettings(){if(editable()){reviewState.presets[key()]=copy(o.settings);reviewState.seen=[];saveReview();}}
 function startReview(){if(viewingEffect()||reviewState.active||isLocked()||R[currentId()].referenceStatus!=='registered')return;reviewState.active=currentId();reviewState.seen=[];saveReview();mode='reference-comparison';$('view').value=mode;dirty=true;updateRegistry();}
 function approveID(){if(!editable()||o.power!=='normal'||o.palette!=='spell'||!phases.every(x=>reviewState.seen.includes(x)))return;if(!confirm('Approve and lock '+currentId()+'? Normal / Spell art is reviewed; all six variant settings snapshots will be locked.'))return;const id=currentId(),settings={};reviewState.presets[key()]=copy(o.settings);for(const power of ['normal','large','grand'])for(const palette of ['spell','summon']){const k=[o.shape,o.element,power,palette].join('/');settings[k]=copy(reviewState.presets[k]??E.defaults);}reviewState.approved[id]={id,revision:R[id].revision,approvedAt:new Date().toISOString(),settings};reviewState.active=null;reviewState.seen=[];saveReview();loadVariant();sync();regMsg('Approved and locked '+id+'. Export state for future builds.');}
 function revokeID(){const id=currentId();if(viewingEffect()||!isLocked()||reviewState.active||!confirm('Explicitly revoke approval for '+id+'?'))return;const a=reviewState.approved[id];for(const [k,q] of Object.entries(a.settings))reviewState.presets[k]=copy(q);if(seededApprovals[id])revokedSeedApprovals[id]=seededApprovals[id];
  delete reviewState.approved[id];saveReview();sync();regMsg('Approval explicitly revoked. Begin review to edit again.');}
 function importReview(raw){const incoming=validateReview(raw);for(const [id,a] of Object.entries(reviewState.approved)){if(incoming.approved[id]&&JSON.stringify(a)!==JSON.stringify(incoming.approved[id]))throw Error('Conflicting locked approval '+id);}if(reviewState.active&&incoming.active&&reviewState.active!==incoming.active)throw Error('Another VFX ID is already in review');for(const [k,q] of Object.entries(incoming.presets)){const id=presetId(k);if(reviewState.approved[id]||incoming.approved[id])continue;if(reviewState.active&&reviewState.active!==id)continue;reviewState.presets[k]=q;}Object.assign(reviewState.approved,incoming.approved);reviewState.active=reviewState.active??incoming.active;if(reviewState.approved[reviewState.active])reviewState.active=null;reviewState.seen=[];saveReview();selectPair();}
 function activeSpecial(){
  const {id,entry,parsed}=selectedEffect??{};
  return entry?.recipe?.join(' ')===parsed?.ids?.join(' ')?SpecialPreview.get(id):null;
 }
 function showEffect(id,parsed=null){
  const entry=Object.hasOwn(effectRefs,id)?effectRefs[id]:null;
  selectedEffect=id?{id,entry,parsed:parsed??(entry?.recipe?SpellGrammar.parseSpell(entry.recipe):null)}:null;
  $('effect-ref-select').value=entry?id:'';
  $('shield-power').value='normal';
  playing=false;
  setTime(activeSpecial()?.poses[1]??.5);
  mode='reference-comparison';
  $('view').value=mode;
  comparisonKey='';
  updateRegistry();
 }
 function compareEffect(){
  const {id,entry,parsed}=selectedEffect;
  const shield=parsed?.spell?.form==='shield';
  const ward=id==='neutral_ward';
  const special=activeSpecial();
  const hasPreview=shield||ward||!!special;
  const basePower=entry?.element&&parsed?.ids?.filter(word=>word!=='large'&&word!=='grand').join(' ')===entry.recipe.join(' ');
  const q=$('compare-canvas').getContext('2d');
  const win=$('compare-original');
  $('shield-controls').hidden=!hasPreview;
  $('shield-size-label').hidden=!shield;
  $('special-poses').hidden=!special;
  $('play-shield').textContent=special?'Play spell':ward?'Play ward':'Play shield';
  $('shield-cycle-label').textContent=special?'Spell cycle':ward?'Ward cycle':'Shield cycle';
  $('shield-power').disabled=!basePower;
  $('attack-compare-controls').hidden=true;
  $('attack-compare-note').hidden=true;
  $('reference-focus').hidden=true;
  $('compare-canvas').hidden=!hasPreview;
  const power=parsed?.spell?.grand?'grand':parsed?.ids?.includes('large')?'large':'normal';
  $('shield-power').value=power;
  const exact=entry&&(entry.category==='ward'||entry.recipe?.join(' ')===parsed?.ids?.join(' '));
  const asset=exact&&(effectRefs[entry.referenceFrom]??entry).assets[0];
  const key=JSON.stringify(['effect',id,asset?.path??null]);
  if(comparisonKey!==key){
   comparisonKey=key;
   win.replaceChildren();
   win.style.aspectRatio='';
   if(asset){
    const img=document.createElement('img');
    img.alt=entry.title;
    img.src=REFERENCE_ASSETS[asset.path];
    img.onerror=()=>{win.textContent='Reference could not load. Keep the references folder beside the HTML.';};
    win.append(img);
   }else win.textContent='No exact reference registered for this recipe.';
   $('compare-original-caption').textContent=(entry?.title??id)+(asset?' · '+(entry.referenceFrom?'Shared with '+entry.referenceFrom+' · ':'')+asset.source+' · SHA '+asset.sha256.slice(0,12):'');
  }
  const details=parsed?.ok?' · '+parsed.ids.join(' ')+' · '+parsed.cost+' mana':'';
  $('compare-render-caption').textContent=id+details+(special?(REVIEW_STATE_SEED.approvedEffects?.[id]?' · Approved / locked':' · Procedural draft / unapproved'):ward?' · Elementless Ward draft / unapproved':shield?' · Shield draft / unapproved':' · '+(asset?'Reference only':'Registered spell ID / preview pending'));
  if(!hasPreview)return;
  $('shield-time').value=Math.round(time*1000);
  q.setTransform(3,0,0,3,0,0);
  if(special)SpecialPreview.draw(q,special,time);
  else if(ward)ShieldPreview.drawWard(q,time,o.reduced);
  else ShieldPreview.draw(q,parsed,time,o.reduced);
  q.setTransform(1,0,0,1,0,0);
 }
 function compare(){
  if(viewingEffect()){compareEffect();return;}
  $('shield-controls').hidden=true;
  $('attack-compare-controls').hidden=false;
  $('attack-compare-note').hidden=false;
  $('compare-canvas').hidden=false;
  const id=currentId(),e=R[id],phase=$('compare-phase').value,u=Number($('compare-progress').value)/100;const q=$('compare-canvas').getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,960,540);const zoom=Number($('ref-zoom').value),pan=Number($('ref-pan').value)/100;const mk=JSON.stringify([id,phase,showHero,zoom,pan]);if(mk!==comparisonKey){comparisonKey=mk;const win=$('compare-original');win.replaceChildren();const direct=e.assets.find(a=>a.role===phase),sheet=e.assets.find(a=>a.role==='sheet'),hero=e.assets.find(a=>a.role==='hero');const asset=showHero&&phase==='projectile'&&hero?hero:direct??sheet;$('compare-hero').hidden=!(phase==='projectile'&&hero);$('reference-focus').hidden=!(asset&&asset===sheet);if(asset){const img=document.createElement('img');img.alt=e.title+' '+asset.role;img.onload=()=>{dirty=true;};img.onerror=()=>{win.textContent="Reference could not load. Extract the ZIP and keep the references folder beside the HTML.";};img.src=REFERENCE_ASSETS[asset.path];win.append(img);win.style.aspectRatio='';img.style.transform='';if(asset===sheet&&e.phaseRows[phase]){const [a,b]=e.phaseRows[phase];win.style.aspectRatio=String(asset.width/(asset.height*(b-a)*zoom));img.style.width=(zoom*100)+'%';img.style.transform=`translateY(-${a*100}%)`;img.style.position='absolute';img.style.top='0';img.style.left=(-(zoom-1)*pan*100)+'%';}else img.style.position='static';$('compare-original-caption').textContent=asset.source+' · '+asset.role+' · Original SHA '+asset.sha256.slice(0,12);}else{win.style.aspectRatio='';win.textContent='Missing reference — no substitute.';$('compare-original-caption').textContent='No original assigned to '+id;}}
 $('compare-percent').textContent=Math.round(u*100)+'%';$('compare-render-caption').textContent=id+' · '+phase+' · normalised phase '+Math.round(u*100)+'% · '+o.power+' / '+o.palette;
 const archivedArt=VFXComposer.archivedShot(o),art=archivedArt||VFX_BY_ID[id], authoredPhase=VFXComposer.authored(id)&&o.palette==='spell';
 const spearArt=VFXComposer.inheritedSpear(o),beamArt=VFXComposer.inheritedBeam(o),waveArt=VFXComposer.inheritedWave(o),stormArt=VFXComposer.inheritedStorm(o),phaseArt=art||spearArt;
 const standalonePhase=archivedArt||spearArt||(art&&o.palette==='spell');
 q.save();
 q.scale(3,3);
 if(standalonePhase){
  const z=VFXComposer.powerScale(o.power)*o.settings.size;
  const x=phase==='projectile'?190:160,y=phase==='projectile'?90:phase==='cast'&&o.shape==='shot'?110:145;
  q.globalAlpha=o.settings.alpha;
  phaseArt[phase==='cast'?'cast':phase](q,x,y,u,z,o.settings);
  if(spearArt)$('compare-render-caption').textContent+=D.elements[o.element].tier===3
   ?' / two Tier 1 Spear components / Fusion palette':' / inherited Tier 1 Spear';
  if(archivedArt&&D.elements[o.element].tier===2)$('compare-render-caption').textContent+=' / inherited Tier 1 Shot frames';
  if(archivedArt&&D.elements[o.element].tier===3)$('compare-render-caption').textContent+=' / two Tier 1 Shot components / Fusion palette';
 }else if(beamArt||waveArt||stormArt){
  const t=phase==='cast'?.219*u:phase==='projectile'?.22+.429*u:.65+.349*u;
  const preview={...o,reduced:false,wards:o.wards.map(()=>false)};
  const entry=beamArt?['Beam',VFXComposer.drawInheritedBeam]:waveArt?['Wave',VFXComposer.drawInheritedWave]:['Storm',VFXComposer.drawInheritedStorm];
  q.imageSmoothingEnabled=false;
  entry[1](q,preview,t);
  $('compare-render-caption').textContent+=D.elements[o.element].tier===3
   ?` / two Tier 1 ${entry[0]} components / Fusion palette`:` / inherited Tier 1 ${entry[0]}`;
 }else if(o.shape==='chakram'||o.shape==='axe'||authoredPhase){
  const start=phase==='cast'?0:phase==='projectile'?.22:.65;
  const end=phase==='cast'?.22:phase==='projectile'?.65:1;
  const t=start+(end-start)*Math.min(u,.999);
  const preview={...o,reduced:false,wards:o.wards.map(()=>false)};
  if(o.shape==='chakram'){
   VFXComposer.drawChakram(q,preview,t);
   $('compare-render-caption').textContent+=' · Fire Chakram form / elemental Shot impact';
  }else if(o.shape==='axe'){
   drawAxePreview(q,preview,t);
   const tier=D.elements[o.element].tier;
   if(isEarthAxe(o))$('compare-render-caption').textContent+=' · inherited double axe / earth impact / draft';
   else if(tier===2)$('compare-render-caption').textContent+=' · inherited Tier 1 Axe';
   else if(tier===3)$('compare-render-caption').textContent+=' · merged Tier 1 Axe materials / Fusion palette';
  }else VFXComposer.drawLegacy(q,preview,t);
 }else{
  const t=phase==='cast'?.20*u:phase==='projectile'?.25+.39*u:.65+.35*u;
  VFXComposer.draw(q,o,t);
  const layers=e.referenceLayers;
  const sources=[...new Set([...layers.inheritedShape,...layers.inheritedMaterial])];
  $('compare-render-caption').textContent+=' · composed / unapproved'+(sources.length?' · derived from '+sources.join(', '):'');
 }
 q.restore();
 if($('color-standard').value==='summon'||usesFusionShot(o,phase==='impact')||spearArt||beamArt||waveArt||stormArt||usesInheritedAxe(o)||(o.shape==='chakram'&&o.element!=='fire'&&phase!=='impact'))VFXComposer.recolor(q,[o.element]);
 if(((standalonePhase&&!spearArt)||authoredPhase)&&$('compare-original').querySelector('img')?.naturalWidth>0&&editable()&&o.power==='normal'&&o.palette==='spell'&&!reviewState.seen.includes(phase)){
  reviewState.seen.push(phase);
  saveReview();
  updateRegistry();
 }
 }

 function log(x){errors.push(String(x));$('errors').textContent=errors.slice(-8).join('\n');}window.addEventListener('error',e=>log(e.message));window.addEventListener('unhandledrejection',e=>log(e.reason));
 function options(el,values){el.replaceChildren(...values.map(v=>{const a=document.createElement('option');a.value=typeof v==='string'?v:v[0];a.textContent=typeof v==='string'?v:v[1];return a;}));}
 options($('shape'),D.forms);options($('power'),['normal','large','grand']);options($('palette'),[['spell','Spell palette'],['summon','Summon material palette']]);options($('tier'),[['all','All 27 elements'],['1','Tier 1 · Basic'],['2','Tier 2 · Ascended'],['3','Fusion · 15']]);
 function elements(){const t=$('tier').value;options($('element'),Object.entries(D.elements).filter(([id,e])=>t==='all'||String(e.tier)===t).map(([id,e])=>[id,id+' · '+e.material]));if(!Array.from($('element').options).some(a=>a.value===o.element))o.element=$('element').value;$('element').value=o.element;}
 function makeControls(){for(const [id,label,min,max,step,shapes] of controls){const row=document.createElement('label');row.className='range';row.id='row-'+id;const name=document.createElement('span');name.textContent=label;const val=document.createElement('output');val.id='val-'+id;const inp=document.createElement('input');Object.assign(inp,{type:'range',id:'set-'+id,min,max,step,value:o.settings[id]});inp.oninput=()=>{if(!editable()){inp.value=o.settings[id];return;}o.settings[id]=Number(inp.value);val.value=inp.value;rememberSettings();changed();};row.append(name,val,inp);$(['ink','levels','contrast','highlight','core','texture','alpha'].includes(id)?'material-controls':'shape-controls').append(row);}}
 function updateStatus(){const k=key(),approved=store.approvals[k]===fingerprint();$('approval').textContent=approved?'Approved locally · current version':store.approvals[k]?'Review required · settings changed':(((o.shape==='shot'&&['fire','ice','lightning','earth','water','wind'].includes(o.element)&&o.palette==='spell')||(o.shape==='spear'&&['fire','ice','lightning','wind','water','earth'].includes(o.element)&&o.palette==='spell'))?(o.shape==='spear'?'Procedural · review required':'Procedural · review required'):'Redrawn · review required');$('approval').className=approved?'approved':'draft';const words=activeRecipe()?.words??formulaWords();$('formula').textContent=words?words.join(' + ')+' · parseSpell OK':'Not validated';updateModifiers();$('components').textContent=`Tier ${D.elements[o.element].tier===3?'Fusion':D.elements[o.element].tier} · family ${D.elements[o.element].family} · ${D.elements[o.element].components.join(' + ')}`;}
 function changed(){dirty=true;updateStatus();updateRegistry();}
 function sync(){for(const id of ['shape','power','palette','enemies','enemySize','distance','target'])$(id).value=o[id];$('debug').checked=o.debug;$('reduced').checked=o.reduced;elements();for(const [id,,,,,shapes] of controls){$('set-'+id).value=o.settings[id];$('val-'+id).value=o.settings[id];$('row-'+id).hidden=!!shapes&&!shapes.includes(o.shape);if(id==='tail'&&['shot','storm'].includes(o.shape)&&D.elements[o.element].material!=='flame'&&!['liquid','mud','vortex','electricWater','steamWater'].includes(D.elements[o.element].material))$('row-'+id).hidden=true;if(id==='ink'&&o.shape==='beam')$('row-'+id).hidden=true;if(o.shape==='beam'&&['levels','contrast','highlight','core','texture'].includes(id))$('row-'+id).hidden=true;if(o.shape==='wave'&&id==='trail')$('row-'+id).hidden=true;if(o.shape==='shot'&&['fire','ice','lightning','earth','water','wind'].includes(o.element)&&o.palette==='spell'&&['ink','levels','contrast','highlight','core','texture','lifetime'].includes(id))$('row-'+id).hidden=true;if(o.shape==='spear'&&['fire','ice','lightning','wind','water','earth'].includes(o.element)&&o.palette==='spell'&&['levels','contrast','highlight','core','texture','lifetime'].includes(id))$('row-'+id).hidden=true;}
 const sc=E.scene(o);if(!sc.ts.some(t=>t.slot===o.target))o.target=sc.main.slot;options($('target'),sc.ts.map(t=>[t.slot,'Slot '+(t.slot+1)]));$('target').value=o.target;$('wardlist').replaceChildren(...sc.ts.map(t=>{const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.checked=o.wards[t.slot];i.onchange=()=>{o.wards[t.slot]=i.checked;dirty=true;};l.append(i,' Slot '+(t.slot+1));return l;}));
 const profile=SummonElementReference[o.element];
 const palette=$('color-standard').value==='summon'
  ?Object.fromEntries(['Shadow','Midtone','Highlight','Aura light','Aura core'].map((name,i)=>[name,VFXComposer.standardStops(o.element)[i]]))
  :E.pal(o.element,o.palette);
 $('summon-effect-ref').textContent='Aura: '+profile.aura.kind+' · Invoke: '+profile.invoke.formation+' / '+profile.invoke.motifs.join(' + ')+' · Travel: '+profile.combat.travel+' · Impact: '+profile.combat.impact;
 $('swatches').replaceChildren(...Object.entries(palette).map(([n,c])=>{const b=document.createElement('div');b.className='swatch';const v=document.createElement('i');v.style.background=c;const t=document.createElement('span');t.textContent=n+' '+c;b.append(v,t);return b;}));const mark=D.elements[o.element].summon.summonMark;$('mark').textContent=mark?mark.join('\n'):'No source mark';changed();}
 function selectPair(){
  selectedEffect=null;
  $('effect-ref-select').value='';
  if(composedSpell&&!activeRecipe()){
   composedSpell=null;
   $('compose-words').value='';
   $('compose-status').textContent='';
  }
  loadVariant();showHero=false;comparisonKey='';sync();
 }
 for(const id of ['shape','element','power','palette'])$(id).onchange=()=>{o[id]=$(id).value;selectPair();};$('tier').onchange=()=>{elements();selectPair();};
 for(const id of ['enemies','enemySize','distance','target'])$(id).onchange=()=>{o[id]=Number($(id).value);sync();};$('debug').onchange=()=>{o.debug=$('debug').checked;dirty=true;};$('reduced').onchange=()=>{o.reduced=$('reduced').checked;playing=false;if(o.reduced)setTime((viewingEffect()&&activeSpecial()?.poses[1])||.78);dirty=true;};
 function setTime(t){time=Math.max(0,Math.min(1,t));dirty=true;}
 $('timeline').oninput=()=>{playing=false;setTime(Number($('timeline').value)/1000);};$('cast').onclick=()=>{if(mode==='reference-comparison'||mode.endsWith('-refs')||mode==='lightning-hero'||mode==='shapes'||mode==='silhouette'){mode='battlefield';$('view').value=mode;updateRegistry();}setTime(o.reduced?.78:0);playing=!o.reduced;};$('replay').onclick=$('cast').onclick;$('play').onclick=()=>{if(o.reduced){setTime(.78);return;}if(time>=1)setTime(0);playing=true;};$('pause').onclick=()=>{playing=false;};$('loop').onchange=()=>{loop=$('loop').checked;};$('speed').onchange=()=>{speed=Number($('speed').value);};$('prev').onclick=()=>{playing=false;setTime(time-1/E.FRAMES);};$('next').onclick=()=>{playing=false;setTime(time+1/E.FRAMES);};$('view').onchange=()=>{mode=$('view').value;dirty=true;updateRegistry();};
 $('save').onclick=()=>{if(editable()){reviewState.presets[key()]=copy(o.settings);saveReview();regMsg('Saved '+key());}};
 $('reset').onclick=()=>{if(!editable())return;o.settings=copy(E.defaults);rememberSettings();sync();};$('approve').onclick=approveID;$('revoke').onclick=revokeID;$('duplicate').onclick=()=>{};
 function download(name,data,type='text/plain'){const u=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 const exportState=()=>download('vfx-review-state.json',JSON.stringify({...reviewState,approvedEffects:REVIEW_STATE_SEED.approvedEffects,supersededApprovals:REVIEW_STATE_SEED.supersededApprovals},null,2),'application/json');$('reg-export').onclick=exportState;$('export-json').onclick=exportState;
 const importState=async e=>{try{if(e.target.files[0])importReview(JSON.parse(await e.target.files[0].text()));regMsg('Review state imported without overwriting locked IDs.');}catch(e){regMsg(e.message);}finally{e.target.value='';}};$('reg-import').onchange=importState;$('import-json').onchange=importState;
 $('reg-begin').onclick=startReview;$('reg-cancel').onclick=()=>{if(reviewState.active)jump(reviewState.active);};$('reg-compare').onclick=()=>{selectedEffect=null;$('effect-ref-select').value='';mode='reference-comparison';$('view').value=mode;dirty=true;updateRegistry();};$('reg-select').onchange=()=>jump($('reg-select').value);$('compare-phase').onchange=()=>{showHero=false;dirty=true;};$('compare-progress').oninput=()=>{dirty=true;};$('ref-zoom').onchange=()=>{dirty=true;};$('ref-pan').oninput=()=>{dirty=true;};$('compare-hero').onclick=()=>{showHero=!showHero;dirty=true;};
 $('effect-ref-select').onchange=()=>showEffect($('effect-ref-select').value);
 $('shield-time').oninput=()=>{playing=false;setTime(Number($('shield-time').value)/1000);};
 $('play-shield').onclick=()=>{setTime(o.reduced?(activeSpecial()?.poses[1]??.5):0);playing=!o.reduced;};
 $('special-poses').onclick=event=>{
  const pose=event.target.closest('button[data-pose]');
  const effect=activeSpecial();
  if(!pose||!effect)return;
  playing=false;
  setTime(effect.poses[Number(pose.dataset.pose)]);
 };
 $('shield-power').onchange=()=>{
  const {id,entry}=selectedEffect;
  const power=$('shield-power').value;
  const words=power==='large'?[...entry.recipe,'large']:power==='grand'?['grand',...entry.recipe]:entry.recipe;
  showEffect(id,SpellGrammar.parseSpell(words));
 };
 $('export-engine').onclick=()=>download('vfx-engine.js',$('data-source').textContent+'\n'+$('engine-source').textContent+'\n'+$('archive-shot-source').textContent+'\n'+$('composer-source').textContent,'text/javascript');$('export-html').onclick=()=>{const clone=document.documentElement.cloneNode(true);clone.querySelector('#compare-original').replaceChildren();clone.querySelector('#reg-inventory').replaceChildren();clone.querySelector('#material-controls').replaceChildren();clone.querySelector('#shape-controls').replaceChildren();download('vfx-spell-lab.html','<!DOCTYPE html>\n'+clone.outerHTML,'text/html');};
 $('bgfile').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{bg=im;dirty=true;URL.revokeObjectURL(im.src);};im.src=URL.createObjectURL(f);};
 function check(g,w,h){for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){g.fillStyle=(x/8+y/8)%2?'#33323e':'#454452';g.fillRect(x,y,8,8);}}
 function formulaWords(){return D.grammar[[o.shape,o.element,o.power].join('/')];}
 function activeRecipe(){
  return composedSpell?.shape===o.shape&&composedSpell.element===o.element&&composedSpell.power===o.power?composedSpell:null;
 }
 function updateModifiers(){
  const input=$('modifier'),words=formulaWords(),active=activeRecipe();
  const available=VFXComposer.modifierOptions(words);
  const matches=active&&available.find(word=>[...words,word].join('/')===active.words.join('/'));
  const custom=!!active&&!matches&&active.words.join('/')!==words?.join('/');
  options(input,[['','None'],...available,...(custom?[['custom','Custom spell words']]:[])]);
  input.value=matches||(custom?'custom':'');
 }
 function playModifierPreview(){
  mode='battlefield';
  $('view').value=mode;
  setTime(o.reduced?.78:0);
  playing=!o.reduced;
 }
 $('modifier').onchange=()=>{
  const word=$('modifier').value;
  if(word==='custom')return;
  if(!word){$('compose-reset').onclick();return;}
  const words=[...formulaWords(),word];
  const result=VFXComposer.recipe(words);
  if(!result.ok)return;
  composedSpell={...result,words};
  $('compose-words').value=words.join(' ');
  $('compose-status').textContent=word+' active · '+result.cost+' mana · Lab preview';
  changed();
  playModifierPreview();
 };
 const wordIds=Object.keys(SpellGrammar.WORDS);
 $('spell-word-count').textContent=wordIds.length+' game word IDs';
 $('spell-word-ids').textContent=wordIds.join(' · ');
 $('compose-words').oninput=()=>{
  const input=$('compose-words').value.toLowerCase().trimStart().replace(/[,+\s]+/g,' ');
  const suggestions=$('spell-suggestions');
  if(!input){suggestions.replaceChildren();return;}
  const matches=[];
  for(const [words,parsed] of SpellGrammar.getSpellCatalog()){
   if(words.startsWith(input)){
    matches.push([words,parsed.expression]);
    if(matches.length===24)break;
   }
  }
  options(suggestions,matches);
 };
 function infusionNote(id){
  const profile=SummonElementReference[id];
  if(!profile)return '';
  return ' · '+id+' palette '+VFXComposer.standardStops(id).join(' / ')+' · Summon FX ref: '+profile.invoke.motifs.join(' + ')+' / '+profile.combat.impact;
 }
 $('compose-form').onsubmit=event=>{
  event.preventDefault();
  const words=$('compose-words').value.trim().toLowerCase().split(/[,+\s]+/).filter(Boolean);
  const result=VFXComposer.recipe(words);
  playing=false;
  if(result.ok&&!result.preview){
   const parsed=SpellGrammar.parseSpell(words);
   const {spell}=parsed;
   if(spell.form==='shield'||effectRefs[spell.form]){
    const explicit=Object.keys(effectRefs).find(id=>effectRefs[id].recipe?.join(' ')===words.join(' '));
    const shieldId=SummonElementReference[spell.effect]?spell.effect+'_shield':'neutral_shield';
    const id=explicit??(spell.form==='shield'?shieldId:spell.form);
    composedSpell=null;
    showEffect(id,parsed);
    $('compose-status').textContent=parsed.expression+' · '+parsed.cost+' mana · '+(spell.form==='shield'?'Shield preview':activeSpecial()?'Spell preview':'Registered in spell references');
    return;
   }
  }
  if(!result.ok||!result.preview){
   composedSpell=null;
   changed();
   $('compose-status').textContent=result.ok
    ?result.expression+' · '+result.cost+' mana · Valid in game / preview unavailable ('+result.shape+')'+infusionNote(result.infusion)
    :result.error;
   return;
  }
  composedSpell={...result,words};
  $('tier').value='all';
  Object.assign(o,{shape:result.shape,element:result.element,power:result.power});
  selectPair();
  const pairLabel=result.pair?.mode==='converge'?' · simultaneous fusion':
   result.pair?.mode==='sequence'?' · sequential elements':'';
  $('compose-status').textContent=words.join(' + ')+' · '+result.cost+' mana · preview'+pairLabel;
  playModifierPreview();
 };
 $('compose-reset').onclick=()=>{
  composedSpell=null;
  $('compose-words').value='';
  $('compose-status').textContent='';
  changed();
 };
 $('color-standard').onchange=()=>sync();
 const paletteSurface=E.canvas(320,180),paletteContext=E.context(paletteSurface);
 function usesFusionShot(options,impact){
  return D.elements[options.element].tier===3&&(options.shape==='shot'||(options.shape==='chakram'&&impact));
 }
 function drawPreview(ctx,options,t){
  const spell=composedSpell?.shape===options.shape&&composedSpell.element===options.element&&composedSpell.power===options.power?composedSpell:null;
  return spell?.pair?drawElementPair(ctx,options,t,spell):drawElementPreview(ctx,options,t,spell);
 }
 function drawElementPair(ctx,options,t,spell){
  const [first,second]=spell.pair.elements;
  if(spell.pair.mode==='sequence'){
   const firstRound=t<.5&&!options.reduced;
   return drawElementPreview(ctx,{...options,element:firstRound?first:second},firstRound?t*2:Math.max(0,(t-.5)*2));
  }
  const contact=.65,localContact=options.shape==='spear'&&E.scene(options).next?.slot!=null?.72:.65;
  if(options.reduced||t>=contact){
   const progress=localContact+(1-localContact)*Math.max(0,(t-contact)/(1-contact));
   const info=drawElementPreview(ctx,options,progress,{...spell,pair:null,modifiers:[],shots:1,colorElements:spell.pair.elements});
   return {...info,contact};
  }
  const u=t/contact;
  const offset=Math.sin(Math.PI*u)*15;
  const sample=localContact*Math.min(u,.999);
  ctx.save();
  ctx.translate(0,offset);
  drawElementPreview(ctx,{...options,element:second},sample);
  ctx.restore();
  ctx.save();
  ctx.translate(0,-offset);
  const info=drawElementPreview(ctx,{...options,element:first},sample);
  ctx.restore();
  return {...info,contact,phase:info.phase==='Cast'||info.phase==='Casting'?info.phase:'Twin travel / converging'};
 }
 function drawElementPreview(ctx,options,t,spell){
  const inheritedChakram=options.shape==='chakram'&&options.element!=='fire'&&!options.reduced&&t<.65;
  const fusionShot=usesFusionShot(options,options.reduced||t>=.65);
  if($('color-standard').value==='original'&&!inheritedChakram&&!fusionShot&&!spell?.colorElements&&!VFXComposer.inheritedSpear(options)&&!VFXComposer.inheritedBeam(options)&&!VFXComposer.inheritedWave(options)&&!VFXComposer.inheritedStorm(options)&&!usesInheritedAxe(options))return drawUncoloredPreview(ctx,options,t,spell);
  paletteContext.clearRect(0,0,320,180);
  const info=drawUncoloredPreview(paletteContext,options,t,spell);
  const elements=(spell?.element===options.element&&spell.shape===options.shape?(spell.colorElements??spell.blend):null)??[options.element];
  const ward=options.shape!=='beam'&&info.targets.length===1&&options.wards[info.targets[0]-1]&&
   (options.reduced||t>=info.contact);
  if(!ward)VFXComposer.recolor(paletteContext,elements);
  ctx.drawImage(paletteSurface,0,0);
  return info;
 }
 function isEarthAxe(options){return options.shape==='axe'&&options.element==='earth';}
 function usesInheritedAxe(options){return options.shape==='axe'&&D.elements[options.element].tier>1;}
 function scaleAxe(options){
  return {...options,settings:{...options.settings,size:options.settings.size*.6}};
 }
 function drawAxePreview(ctx,options,t){
  const scaled=scaleAxe(options);
  if(!usesInheritedAxe(options))return drawBaseAxe(ctx,scaled,t);
  const [primary,secondary]=SpellGrammar.getElementComponents(options.element);
  const first={...scaled,element:primary},second={...scaled,element:secondary};
  if(!secondary)return drawBaseAxe(ctx,first,t);
  const impact=options.reduced||t>=.65;
  if(impact&&E.scene(options).main.ward)return drawBaseAxe(ctx,first,t);
  let info;
  VFXComposer.mergeMaterials(ctx,g=>{info=drawBaseAxe(g,first,t);},g=>{
   if(impact&&['fire','wind','earth'].includes(secondary))VFXComposer.axeImpactMaterial(g,second,t);
   else drawBaseAxe(g,second,t);
  },impact);
  return info;
 }
 function drawBaseAxe(ctx,options,t){
  if(isEarthAxe(options))return EarthAxe.draw(ctx,options,t);
  const exact={...options,palette:'spell'};
  if(!options.reduced)return VFXComposer.drawLegacy(ctx,exact,t);
  const settings={...options.settings,fireAxeReduced:true,referenceAxeReduced:true};
  const info=VFXComposer.drawLegacy(ctx,{...exact,settings},.755);
  return {...info,phase:'Impact / reduced'};
 }
 function drawUncoloredPreview(ctx, options, t,spell){
  const id=options.element+'_'+options.shape;
  if(options.shape==='axe'&&spell?.blend)return VFXComposer.draw(ctx,scaleAxe(options),t,spell);
  if(options.shape!=='chakram'&&options.shape!=='axe'&&(!VFXComposer.inheritedSpear(options)||spell?.blend)&&(!VFXComposer.inheritedBeam(options)||spell?.blend)&&(!VFXComposer.inheritedWave(options)||spell?.blend)&&(!VFXComposer.inheritedStorm(options)||spell?.blend)&&(spell?.blend||(!VFXComposer.archivedShot(options)&&!usesLegacy(id))))return VFXComposer.draw(ctx,options,t,spell);
  if(spell?.modifiers.length){
   const base=spell.modifiers.includes('light')?{...options,settings:{...options.settings,size:options.settings.size*.72}}:options;
   const info=drawExactPreview(ctx,base,t,spell);
   if(!options.reduced){
    for(let i=1;i<Math.min(7,spell.shots);i++){
     const offset=i*.11;
     if(t>offset)drawExactPreview(ctx,base,(t-offset)/(1-offset),spell);
    }
   }
   VFXComposer.decorate(ctx,options,t,spell,info);
   return info;
  }
  return drawExactPreview(ctx,options,t,spell);
 }
 function drawExactPreview(ctx,options,t,spell){
  if(options.shape==='axe')return drawAxePreview(ctx,options,t);
  if(options.shape==='chakram')return VFXComposer.drawChakram(ctx,options,t,spell);
  if(VFXComposer.inheritedSpear(options))return VFXComposer.drawInheritedSpear(ctx,options,t);
  if(VFXComposer.inheritedBeam(options))return VFXComposer.drawInheritedBeam(ctx,options,t);
  if(VFXComposer.inheritedWave(options))return VFXComposer.drawInheritedWave(ctx,options,t);
  if(VFXComposer.inheritedStorm(options))return VFXComposer.drawInheritedStorm(ctx,options,t);
  return VFXComposer.drawLegacy(ctx,options,t);
 }
 function drawShapeReview(ctx,options,shape,x,y,mono){
  if(shape==='chakram'||shape==='axe'){
   paletteContext.clearRect(0,0,320,180);
   const icon={...options,shape,reduced:false,enemies:1,target:2,distance:210,power:'normal',settings:{...options.settings,size:.8}};
   const info=shape==='axe'?drawAxePreview(paletteContext,icon,.43):VFXComposer.drawChakram(paletteContext,icon,.43);
   if(mono){
    paletteContext.globalCompositeOperation='source-in';
    paletteContext.fillStyle='#e8e6e1';
    paletteContext.fillRect(0,0,320,180);
    paletteContext.globalCompositeOperation='source-over';
   }else if($('color-standard').value==='summon'||usesInheritedAxe(icon)||(shape==='chakram'&&options.element!=='fire')){
    VFXComposer.recolor(paletteContext,[options.element]);
   }
   ctx.drawImage(paletteSurface,x-info.pivot[0],y-info.pivot[1]);
   return;
  }
  const preview={...options,shape};
  const archive=VFXComposer.archivedShot(preview),spear=VFXComposer.inheritedSpear(preview),beam=VFXComposer.inheritedBeam(preview),wave=VFXComposer.inheritedWave(preview),storm=VFXComposer.inheritedStorm(preview);
  const inherited=spear||beam||wave||storm;
  const paint=(g,px,py)=>{
   if(spear)spear.projectile(g,px+26,py,.7,.62,options.settings);
   else if(beam||wave||storm){
    const icon={...preview,reduced:false,enemies:1,enemySize:1,target:2,distance:240,power:'normal',wards:[false,false,false,false,false],settings:{...options.settings,size:1}};
    const cfg=beam?{scale:.45,ox:-158,oy:-120,t:.45,draw:VFXComposer.drawInheritedBeam}
     :wave?{scale:.55,ox:-148,oy:-122,t:.48,draw:VFXComposer.drawInheritedWave}
     :{scale:.42,ox:-240,oy:-108,t:.78,draw:VFXComposer.drawInheritedStorm};
    g.save();
    g.translate(px,py);
    g.scale(cfg.scale,cfg.scale);
    g.translate(cfg.ox,cfg.oy);
    g.imageSmoothingEnabled=false;
    cfg.draw(g,icon,cfg.t);
    g.restore();
   }
   else if(archive)archive.review(g,px,py,mono);
   else E.review(g,options,shape,px,py,mono);
  };
  if((mono&&!inherited)||($('color-standard').value==='original'&&!usesFusionShot(preview,false)&&!inherited)){paint(ctx,x,y);return;}
  paletteContext.clearRect(0,0,320,180);
  paint(paletteContext,160,90);
  if(mono){
   paletteContext.globalCompositeOperation='source-in';
   paletteContext.fillStyle='#e8e6e1';
   paletteContext.fillRect(0,0,320,180);
   paletteContext.globalCompositeOperation='source-over';
  }else VFXComposer.recolor(paletteContext,[options.element]);
  ctx.drawImage(paletteSurface,x-160,y-90);
 }
 function render(){const started=performance.now();fg.clearRect(0,0,320,180);const info=drawPreview(fg,o,time);g.clearRect(0,0,320,180);
 if(mode==='battlefield'){if(bg){g.drawImage(bg,0,0,320,180);}else E.background(g,o);g.drawImage(fx,0,0);}
 else if(mode==='shapes'||mode==='silhouette'){g.fillStyle='#171822';g.fillRect(0,0,320,180);for(let i=0;i<D.forms.length;i++){const shape=D.forms[i],xx=(i%3)*106,yy=Math.floor(i/3)*60;g.strokeStyle='#393744';g.strokeRect(xx+.5,yy+.5,105,59);drawShapeReview(g,o,shape,xx+58,yy+30,mode==='silhouette');g.font='8px monospace';g.fillStyle='#d8d3df';g.fillText(shape.toUpperCase(),xx+5,yy+9);}}
 else if(mode==='wind-refs'){WindShotVFX.board(g);}
 else if(mode==='water-refs'){WaterShotVFX.board(g);}
 else if(mode==='earth-refs'){EarthShotVFX.board(g);}
 else if(mode==='lightning-refs'){LightningShotVFX.board(g);}
 else if(mode==='lightning-hero'){LightningShotVFX.heroBoard(g);}
 else if(mode==='ice-refs'){IceShotVFX.board(g);}
 else if(mode==='earth-spear-refs'){EarthSpearVFX.board(g);}else if(mode==='water-spear-refs'){WaterSpearVFX.board(g);}else if(mode==='wind-spear-refs'){WindSpearVFX.board(g);}else if(mode==='lightning-spear-refs'){LightningSpearVFX.board(g);}else if(mode==='ice-spear-refs'){IceSpearVFX.board(g);}else if(mode==='fire-spear-refs'){FireSpearVFX.board(g);}else if(mode==='fire-refs'){FireShotVFX.board(g);}else if(mode==='contact'){check(g,320,180);for(let i=0;i<6;i++){const c=E.canvas(320,180),q=E.context(c);drawPreview(q,o,i/5);let x=i%2*160,y=Math.floor(i/2)*60;g.drawImage(c,0,85,320,95,x,y,160,48);g.fillStyle='#fff';g.font='8px monospace';g.fillText(Math.round(i/5*100)+'%',x+4,y+56);}}
 else if(mode==='ink'){check(g,320,180);for(let i=0;i<3;i++){let c=E.canvas(320,180),q=E.context(c);drawPreview(q,{...o,settings:{...o.settings,ink:i}},time);g.drawImage(c,0,70,320,100,0,i*60,320,55);g.fillStyle='#fff';g.font='8px monospace';g.fillText('Ink '+i,5,i*60+10);}}
 else if(mode==='zoom'){check(g,320,180);const [x,y]=info.pivot;g.drawImage(fx,Math.max(0,Math.min(240,x-40)),Math.max(0,Math.min(135,y-22)),80,45,0,0,320,180);}
 else {if(mode==='alpha')check(g,320,180);g.drawImage(fx,0,0);}
 const detail=$('detail-screen');const comparing=mode==='reference-comparison';$('compare-panel').hidden=!comparing;$('screenbox').hidden=comparing;detail.hidden=mode!=='hi-detail';main.hidden=mode==='hi-detail';if(comparing)compare();if(mode==='hi-detail'){const q=detail.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,960,540);q.save();q.scale(3,3);q.imageSmoothingEnabled=false;E.background(q,o);drawPreview(q,o,time);q.restore();}const a=E.stats(),composed=VFXComposer.stats();$('timeline').value=Math.round(time*1000);$('frame').textContent=`${Math.round(time*100)}% · frame ${Math.round(time*E.FRAMES)}/${E.FRAMES}`;$('phase').textContent=info.phase;$('debugtext').textContent=`Mock event · slots ${info.targets.join(', ')} | contact ${Math.round(info.contact*100)}%${info.front!==null?' / front '+Math.round(info.front*100)+'%':''} | pivot ${info.pivot.join(', ')}\nCache ${a.count} frames · ${(a.bytes/1048576).toFixed(2)} / 16 MiB · hits ${a.hits} · misses ${a.misses}\nComposer cache ${composed.count} frames · ${(composed.bytes/1048576).toFixed(2)} / 4 MiB\nRender ${frameTime.toFixed(2)} ms (last frame, not benchmark)`;frameTime=performance.now()-started;dirty=false;}
 function tick(now){let dt=Math.min(100,now-last);last=now;if(playing){time+=dt*speed/((viewingEffect()&&activeSpecial()?.ms)||1250);if(time>=1){if(loop)time%=1;else{time=1;playing=false;}}dirty=true;}if(dirty){try{render();}catch(e){log(e.stack||e);playing=false;dirty=false;}}requestAnimationFrame(tick);}
 function resize(){const width=$('screenbox').clientWidth,scale=Math.max(1,Math.floor(width/320));main.style.width=320*scale+'px';main.style.height=180*scale+'px';}window.addEventListener('resize',resize);
 function restoreReview(){
  if(typeof REVIEW_STATE_SEED!=='undefined')reviewState=validateReview(REVIEW_STATE_SEED);
  seededApprovals={...reviewState.approved};
  const seedActive=reviewState.active;
  seedReviewRevision=seedActive?R[seedActive].revision:null;
  const saved=localStorage.getItem(reviewKey);
  if(!saved)return;
  const raw=JSON.parse(saved),local=validateReview(raw);
  for(const [id,approval] of Object.entries(seededApprovals)){
   // A confirmed revoke applies only to the exact approval in this build.
   if(JSON.stringify(raw.revokedSeedApprovals?.[id])===JSON.stringify(approval)){
    revokedSeedApprovals[id]=approval;
    delete reviewState.approved[id];
   }
  }
  for(const [id,approval] of Object.entries(local.approved)){
   const locked=reviewState.approved[id];
   if(!locked)reviewState.approved[id]=approval;
   else if(JSON.stringify(locked)!==JSON.stringify(approval))regMsg('Local approval conflict retained in source seed: '+id);
  }
  Object.assign(reviewState.presets,local.presets);
  const matchesSeed=!seedActive||raw.seedReviewRevision===seedReviewRevision||
   (!Object.hasOwn(raw,'seedReviewRevision')&&local.active===seedActive);
  if(matchesSeed&&(local.active||Object.hasOwn(raw,'revokedSeedApprovals'))){
   reviewState.active=local.active;
   reviewState.seen=local.seen;
  }
  if(reviewState.approved[reviewState.active]){
   reviewState.active=null;
   reviewState.seen=[];
  }
 }
 try{restoreReview();}catch(e){regMsg('Review state unavailable or invalid: '+e.message);}
 makeControls();options($('reg-select'),Object.keys(R).map(id=>[id,id]));
 const effectSelector=$('effect-ref-select');
 options(effectSelector,[['','Choose a spell reference']]);
 for(const [category,label] of [['shield','Shield'],['ward','Ward'],['special','Special spells']]){
  const group=document.createElement('optgroup');
  group.label=label;
  options(group,Object.entries(effectRefs).filter(([,e])=>e.category===category).map(([id,e])=>[id,e.title]));
  effectSelector.append(group);
 }
 loadVariant();sync();resize();requestAnimationFrame(tick);
 window.__lab={get reviewState(){return copy(reviewState)},get currentId(){return currentId()},get state(){return copy(o)},setTime,stats:E.stats,get errors(){return errors.slice()},render,drawPreview,engine:E};
})();
