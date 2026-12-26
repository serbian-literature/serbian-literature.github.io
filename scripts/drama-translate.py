#!/usr/bin/env python3
"""Produce complete, line-aligned, explicitly unreviewed machine translations."""
import argparse, hashlib, json, os, re, time, pathlib, unicodedata
import ctranslate2, sentencepiece
p=argparse.ArgumentParser();p.add_argument('--root',default='drama');p.add_argument('--model',default='model8');p.add_argument('--shard',type=int,default=0);p.add_argument('--shards',type=int,default=1);p.add_argument('--limit',type=int,default=0);p.add_argument('--threads',type=int,default=4);p.add_argument('--output',default=None);p.add_argument('--model-label',default='Helsinki-NLP OPUS-MT tc-big-zls-en (INT8 CTranslate2)')
a=p.parse_args();root=pathlib.Path(a.root);out=pathlib.Path(a.output or root/'translations');out.mkdir(parents=True,exist_ok=True)
sp=sentencepiece.SentencePieceProcessor(model_file=str(pathlib.Path(a.model)/'source.spm'));tp=sentencepiece.SentencePieceProcessor(model_file=str(pathlib.Path(a.model)/'target.spm'))
tr=ctranslate2.Translator(a.model,device='cpu',compute_type='int8',inter_threads=1,intra_threads=a.threads)
cyr='абвгдђежзијклљмнњопрстћуфхцчџш';lat='a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š'.split()
tab=str.maketrans(dict(zip(cyr,lat))|dict(zip(cyr.upper(),[x.upper() for x in lat])))
def translit(s):return s.translate(tab)
def segment(s):
    # Split separately at sentence boundaries to reduce omitted clauses.
    chunks=re.split(r'(?<=[!?;])\s+|(?<=\.)\s+(?=[А-ЯЉЊЂЋЏЈA-Z“„(])',s)
    for ch in chunks:
        tokens=sp.encode(ch,out_type=str)
        if len(tokens)<=100:
            if ch.strip():yield (ch,tokens+['</s>'])
        else:
            words=ch.split(); part=[]
            for wd in words:
                if part and len(sp.encode(' '.join(part+[wd]),out_type=str))>100:
                    text=' '.join(part);yield (text,sp.encode(text,out_type=str)+['</s>']);part=[]
                part.append(wd)
            if part:
                text=' '.join(part);yield(text,sp.encode(text,out_type=str)+['</s>'])
def source(w):return root/(w.get('text') or w['id']+'.txt')
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
works=[w for w in json.loads((root/'catalog.json').read_text()) if not w.get('bibliography_only') and source(w).is_file()]
works.sort(key=lambda w:(w.get('words',0),w['id']))
# Greedy cost balance across runners; preserve shortest-first progress within each runner.
groups=[[] for _ in range(a.shards)];cost=[0]*a.shards
for w in reversed(works):
    n=min(range(a.shards),key=lambda i:cost[i]);groups[n].append(w);cost[n]+=w.get('words',0)
jobs=list(reversed(groups[a.shard])); jobs=jobs[:a.limit] if a.limit else jobs
for w in jobs:
    f=source(w); sha=digest(f); target=out/(w['id']+'.en.txt'); meta=out/(w['id']+'.json')
    if meta.is_file() and target.is_file() and json.loads(meta.read_text()).get('source_sha256')==sha: continue
    lines=f.read_text(encoding='utf-8-sig').split('\n'); todo=[]; results=[[] for _ in lines]; prefixes=['']*len(lines); started=time.time()
    for i,line in enumerate(lines):
        s=line.strip()
        if not s:continue
        if not re.search(r'\w',s) or re.fullmatch(r'[IVXLCDM\d .–—-]+',s): results[i]=[s];continue
        # Preserve explicit speaker labels, not arbitrary headings.
        m=re.match(r'^([А-ЯЉЊЂЋЏЈШЧЖ][А-Яа-яЉЊЂЋЏЈШЧЖљњђћџјшчж -]{0,29}):\s*(.*)$',s)
        if m and not m[2]:
            results[i]=[translit(m[1])+':'];continue
        if m and m[1]==m[1].upper() and m[2]:
            prefixes[i]=translit(m[1])+': ';s=m[2]
        for raw,tok in segment(s):
            j=len(results[i]);results[i].append(None);todo.append((i,j,raw,tok))
    failed=[]
    for k in range(0,len(todo),192):
        b=todo[k:k+192]
        rr=tr.translate_batch([v[3] for v in b],beam_size=3,no_repeat_ngram_size=3,max_batch_size=1024,batch_type='tokens',max_decoding_length=175)
        for (i,j,raw,tok),r in zip(b,rr):
            v=re.sub(r'^>>[^<>]+<<\s*','',tp.decode(r.hypotheses[0])).strip()
            if not v or (len(raw)>12 and len(v)<len(raw)*0.13):
                retry=tr.translate_batch([tok],beam_size=4,no_repeat_ngram_size=3,max_decoding_length=230)[0]
                v=re.sub(r'^>>[^<>]+<<\s*','',tp.decode(retry.hypotheses[0])).strip()
            if not v:failed.append((i,j))
            results[i][j]=v
    eng=[prefixes[i]+' '.join(v) for i,v in enumerate(results)]
    if failed or len(eng)!=len(lines) or any(bool(l.strip())!=bool(r.strip()) for l,r in zip(lines,eng)):
        print('FAILED',w['id'],failed[:10],flush=True);continue
    target.with_suffix('.tmp').write_text('\n'.join(eng),encoding='utf-8');target.with_suffix('.tmp').replace(target)
    rec={'path':'translations/'+target.name,'source_sha256':sha,'lines':len(lines),'words':len(' '.join(eng).split()),'source_words':w.get('words',0),'status':'complete','method':a.model_label,'review_status':'unreviewed','segments':len(todo),'translation_sha256':digest(target)}
    meta.with_suffix('.tmp').write_text(json.dumps(rec,ensure_ascii=False),encoding='utf-8');meta.with_suffix('.tmp').replace(meta)
    print('DONE',w['id'],w['title'],rec['source_words'],rec['words'],round(time.time()-started,1),flush=True)
