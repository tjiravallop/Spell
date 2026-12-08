#!/usr/bin/env python3
"""Build with original guard, then externalize read-only comparison references.
Output must be in this directory, alongside references/. Standard library only.
"""
from pathlib import Path
import argparse, json, re, subprocess, sys, tempfile, shutil
P=Path(__file__).resolve().parent
ap=argparse.ArgumentParser();ap.add_argument('--review-state',type=Path,required=True);ap.add_argument('--output',type=Path,default=P/'OPEN-LAB.rebuilt.html');a=ap.parse_args()
out=a.output.resolve();assert out.parent==P,'Output must be alongside references/'
with tempfile.TemporaryDirectory() as d:
 tmp=Path(d)/'guarded.html'
 subprocess.run([sys.executable,str(P/'build.py'),'--review-state',str(a.review_state.resolve()),'--output',str(tmp)],check=True)
 registry=json.loads(tmp.with_suffix('.registry.json').read_text())
 assets={x['path']:x['path'] for e in (*registry['entries'].values(),*registry.get('effectReferences',{}).values()) for x in e['assets']}
 html=tmp.read_text(); pattern=r'(<script id="reference-image-source">).*?(</script>)'
 html,n=re.subn(pattern,lambda m:m.group(1)+'const REFERENCE_ASSETS='+json.dumps(assets,separators=(',',':'))+';'+m.group(2),html,count=1,flags=re.S);assert n==1
 out.write_text(html,encoding='utf-8');shutil.copyfile(tmp.with_suffix('.registry.json'),out.with_suffix('.registry.json'))
 print('External reference build:',out)
