#!/usr/bin/env python3
"""Check complete translations against the current edition and rebuild the public index."""
import pathlib, json, hashlib, sys
root=pathlib.Path('drama'); trans=root/'translations'; trans.mkdir(exist_ok=True)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
index={};eligible=0
for w in json.loads((root/'catalog.json').read_text()):
    f=root/(w.get('text') or w['id']+'.txt');m=trans/(w['id']+'.json'); en=trans/(w['id']+'.en.txt')
    if w.get('bibliography_only') or not f.exists():continue
    eligible+=1
    if not m.is_file() or not en.is_file():continue
    rec=json.loads(m.read_text())
    a=f.read_text(encoding='utf-8-sig').rstrip().splitlines();b=en.read_text().rstrip().splitlines()
    if rec.get('status')!='complete' or rec.get('source_sha256')!=sha(f) or rec.get('translation_sha256')!=sha(en) or len(a)!=len(b) or any(bool(x.strip())!=bool(y.strip()) for x,y in zip(a,b)):
        print('Not indexed:',w['id'],file=sys.stderr);continue
    rec['lines']=len(a);index[w['id']]=rec
(trans/'index.json').write_text(json.dumps(index,ensure_ascii=False,indent=2)+'\n')
print(f'Validated complete draft translations: {len(index)} / {eligible}')
if '--require-all' in sys.argv and len(index)!=eligible:sys.exit(1)
