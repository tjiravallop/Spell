#!/usr/bin/env python3
"""Rebuild the offline lab. A review state is mandatory; changed VFX must be the active unlocked ID.
Uses only Python standard library. Run from this directory: python build.py --review-state vfx-review-state.json
"""
from pathlib import Path
import argparse,base64,hashlib,json,re,sys,zipfile
P=Path(__file__).resolve().parent
sha=lambda b:hashlib.sha256(b).hexdigest()
a=argparse.ArgumentParser();a.add_argument('--review-state',type=Path,required=True);a.add_argument('--output',type=Path,default=P/'rebuilt-lab.html');args=a.parse_args()
old=json.loads((P/'reference-registry.json').read_text()); state=json.loads(args.review_state.read_text()); assert state['schema']==2,'Review state schema mismatch'
entries=old['entries']; active=state.get('active');approved=state.get('approved',{}); assert active is None or active in entries,'Unknown active ID';assert active not in approved,'Active ID is approved'
api=(P/'override-api.js').read_text(); engine=(P/'vfx-engine.js').read_text(); data=(P/'element-materials.js').read_text(); ui=(P/'lab-ui.js').read_text(); shared=sha((api+engine+data).encode());new=json.loads(json.dumps(old));new['sharedRevision']=shared
# The locked artwork keeps its dependency fingerprint; the new renderer is versioned independently.
sources=P.parent/'game-source-readonly'
shields=(sources/'shields.js').read_text(encoding='utf-8')
words=(sources/'words(1).js').read_text(encoding='utf-8')
import_line="import { shieldLayers } from './shields.js';"
assert words.count(import_line)==1,'Spell grammar imports changed'
def without_exports(source):
 return re.sub(r'^export (?=(?:const|let|function|class)\b)','',source,flags=re.M)
grammar='const SpellGrammar=(()=>{\n'+without_exports(shields)+'\n'+without_exports(words.replace(import_line,''))+'\nreturn {parseSpell,getElementComponents,getFusedElementFromComponents,getSpellCatalog,WORDS};})();'
composer='\n'.join((P/name).read_text(encoding='utf-8') for name in ('composer-materials.js','composer-shapes.js','reference-axe.js','earth-axe.js','vfx-composer.js','shield-preview.js','special-preview.js','special-blackhole.js','special-death.js','special-timestop.js','special-ascension.js','special-meteor.js','special-heal.js','special-empower.js','special-bless.js'))
aura_source=(P/'summon-aura-v2.js').read_text(encoding='utf-8')
composer+='\n'+without_exports(aura_source)
exact_ids={id for id,e in entries.items() if e['assets']}
material_sources={}
shape_sources={}
for id in sorted(exact_ids):
 e=entries[id]
 material_sources.setdefault(e['element'],[]).append(id)
 shape_sources.setdefault(e['shape'],[]).append(id)
element_data=json.loads(data.split('const VFX_DATA = ',1)[1].strip().rstrip(';'))['elements']
# The raster exception is limited to the original six basic Shot renderers.
shot_ids=('fire','ice','lightning','earth','water','wind')
shot_root='Spell-Foundry-Basic-Shots/archive-readonly/per-id/'
shot_parts={}
with zipfile.ZipFile(P.parent/'archive-readonly/Spell-Foundry-Basic-Shots-All-6.zip') as z:
 for element in shot_ids:
  base=f'{shot_root}{element}_shot/{element}-shot'
  source='\n'.join(z.read(base+suffix).decode('utf-8-sig') for suffix in ('-pixels.js','-vfx.js'))
  shot_parts[element+'_shot']=source
def shot_factory(element):
 source=shot_parts[element+'_shot']
 if element=='fire':
  token='const D=FIRE_SHOT_PIXELS,'
  assert source.count(token)==1,'Unexpected archived Fire palette entry point'
  source=source.replace(token,'const D=tint?{...FIRE_SHOT_PIXELS,palette:FIRE_SHOT_PIXELS.palette.map(tint.hex)}:FIRE_SHOT_PIXELS,')
 else:
  token='g.putImageData(im,0,0)'
  assert source.count(token)==1,'Unexpected archived Shot raster entry point'
  source=source.replace(token,'if(tint)tint.pixels(im.data);'+token)
 return f"'{element}':tint=>{{\n"+source+'\nreturn '+element.title()+'ShotVFX;\n}'
archive_script='const ArchivedShotFactories=Object.freeze({'+','.join(shot_factory(element) for element in shot_ids)+'});'
archive_script+='\nconst ArchivedShots=Object.freeze(Object.fromEntries(Object.entries(ArchivedShotFactories).map(([id,create])=>[id,create()])));'
summon_reference=json.loads((P/'summon-element-reference.json').read_text(encoding='utf-8'))
assert set(summon_reference)==set(element_data),'Summon palette coverage does not match the Lab elements'
summon_source='const SummonElementReference=Object.freeze('+json.dumps(summon_reference,separators=(',',':'))+');'
new['composerRevision']=sha((grammar+summon_source+composer+archive_script).encode())
assets={};owners={};modules=[];changed=[]
def add_assets(id,entry,directory):
 for asset in entry['assets']:
  path=asset['path'];assert path.startswith('references/'+directory+'/'),f'Cross-ID path {path}';file=(P/path).resolve();assert file.is_relative_to((P/'references'/directory).resolve()),f'Invalid path {path}'
  raw=file.read_bytes(); h=sha(raw); assert h==asset['sha256'],f'Original reference changed {id}: requires explicit registry revision';assert h not in owners,f'Duplicate reference {id} / {owners.get(h)}';owners[h]=id
  mime={'.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg'}[file.suffix.lower()];assets[path]='data:'+mime+';base64,'+base64.b64encode(raw).decode()
for id,e in new.get('effectReferences',{}).items():
 assert re.fullmatch(r'[a-z_]+',id) and id not in entries,f'Invalid effect ID {id}'
 assert e['category'] in ('shield','ward','special'),f'Invalid effect category {id}'
 status=e['referenceStatus']
 if status=='shared':
  source=new['effectReferences'].get(e['referenceFrom'])
  assert id=='neutral_ward' and e['referenceFrom']=='neutral_shield' and not e['assets'] and source['referenceStatus']=='registered',f'Invalid shared reference {id}'
 else:
  assert status==('registered' if e['assets'] else 'missing'),f'Reference status mismatch {id}'
 assert e.get('element','neutral') in {*element_data,'neutral'},f'Unknown element in {id}'
 add_assets(id,e,'_ward' if id in ('neutral_ward','elemental_ward') else id)
for id,e in new['entries'].items():
 assert id==e['element']+'_'+e['shape'],f'ID mismatch {id}'
 add_assets(id,e,id)
 mod=(P/'overrides'/f'{id}.js').read_text(); match=re.findall(r'registerVfxOverride\(\s*[\'\"]([^\'\"]+)',mod);assert match==[id],f'Override must register only {id}';modules.append(mod)
 material=element_data[e['element']]
 components=material['components']
 inherited_material=sorted({ref for component in components for ref in material_sources.get(component,[]) if ref!=id})
 e['referenceLayers']={
  'exact':id if id in exact_ids else None,
  'inheritedShape':[ref for ref in shape_sources.get(e['shape'],[]) if ref!=id],
  'inheritedMaterial':inherited_material,
  'composite':components if material['tier']==3 else [],
  'individualOverride':bool(re.search(r'\bregisterVfxOverride\(.*?\b(?:casting|projectile|impact)\s*[,}]',mod,re.S))
 }
 archive_revision=sha(shot_parts[id].encode()) if id in shot_parts else ''
 if archive_revision:e['archivedShotRevision']=archive_revision
 axe_revision=sha((P/'reference-axe.js').read_text(encoding='utf-8').encode()) if 'ReferenceAxe.casting(' in mod else ''
 rev=sha((shared+id+''.join(x['sha256'] for x in e['assets'])+mod+archive_revision+axe_revision).encode()); e['revision']=rev
 if rev!=old['entries'][id]['revision']:changed.append(id)
special_source=(P/'special-preview.js').read_text(encoding='utf-8')
for id,lock in state.get('approvedEffects',{}).items():
 entry=new['effectReferences'].get(id)
 assert entry and entry['category']=='special' and entry['referenceStatus']=='registered',f'Special reference missing: {id}'
 source='' if id in ('fill','blast','detonate') else (P/f'special-{id}.js').read_text(encoding='utf-8')
 revision=sha((id+special_source+source+''.join(asset['sha256'] for asset in entry['assets'])).encode())
 assert revision==lock['revision'],f'BLOCKED: approved special VFX revision conflict: {id}'
for id,lock in approved.items():
 assert id in entries and lock['id']==id,f'Unknown or mismatched approval {id}'
 assert lock['revision']==new['entries'][id]['revision'],f'BLOCKED: approved VFX revision conflict: {id}'
assert not changed or (len(changed)==1 and changed[0]==active and entries[active]['referenceStatus']=='registered'),f'BLOCKED: changes outside one active registered ID: {changed}'
# Only changes in active module can pass; shared art/engine changes require an explicit coordinated migration, not this build path.
if any(re.search(r'data:image/|\bnew\s+Image\s*\(|\bREFERENCE_ASSETS\b|\bcreateImageBitmap\b',x) for x in [api,engine,composer,*modules]):sys.exit('BLOCKED: image access in procedural renderer')
html=(P/'template.html').read_text(); scripts={'data-source':data,'engine-source':api+'\n'+'\n'.join(modules)+'\n'+engine,'registry-source':'const REFERENCE_REGISTRY=Object.freeze('+json.dumps(new,separators=(',',':'))+');','reference-image-source':'const REFERENCE_ASSETS='+json.dumps(assets,separators=(',',':'))+';','archive-shot-source':archive_script,'composer-source':grammar+'\n'+summon_source+'\n'+composer,'ui-source':ui}
# Seed review state from supplied export to retain approval locks in a new standalone file even if file URL/localStorage changes.
# Merge logic in UI still protects existing local locked snapshots. No auto-approval.
state_json=json.dumps(state,separators=(',',':')).replace('<','\\u003c');scripts['registry-source']+='\nconst REVIEW_STATE_SEED='+state_json+';'
for id,code in scripts.items():
 assert '</script' not in code.lower(),f'Unsafe script text {id}';pat=r'(<script id="'+id+r'">).*?(</script>)';html,n=re.subn(pat,lambda m:m.group(1)+code+m.group(2),html,count=1,flags=re.S);assert n==1,id
args.output.write_text(html);args.output.with_suffix('.registry.json').write_text(json.dumps(new,indent=2));print('PASS. changed IDs:',changed,'; locked:',len(approved),'; output:',args.output)
