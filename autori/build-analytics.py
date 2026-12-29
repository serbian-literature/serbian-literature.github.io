#!/usr/bin/env python3
"""Build reproducible author statistics from the section manifests and exact central archive IDs.
Run with source directories matching the current published archive snapshots.
Metrics are archive coverage, not estimates of an author's entire oeuvre.
"""
import pathlib as P,json,gzip,collections as C,hashlib,re,sys,math,datetime
from urllib.parse import quote,urlencode,unquote
I=P.Path(sys.argv[1] if len(sys.argv)>1 else 'analytics-input'); R=P.Path(sys.argv[2] if len(sys.argv)>2 else 'drama-refresh'); O=P.Path(sys.argv[3] if len(sys.argv)>3 else 'analytics-stage/autori');O.mkdir(parents=True,exist_ok=True)
def read(p):return json.load(gzip.open(p,'rt') if str(p).endswith('.gz') else open(p))
def data(sub):return read(I/sub)
def save(n,d):(O/n).write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n')
profiles={a['id']:a for a in read(R/'index.json')};aliases=read(R/'aliases.json')
works={i:w for f in R.glob('works-*.json') for i,w in read(f).items()}
workauthors=C.defaultdict(set)
for i,ws in works.items():
 for w in ws:workauthors[w['section'],w['id']].add(i)
out=C.defaultdict(dict)
def href(s,r,id=None,params=None):return '/'+s+'/#'+r+('/'+quote(str(id),safe='') if id is not None else '')+('?' +urlencode(params) if params else '')
def sec(i,s,title=None,link=None):
 p=profiles[i]; v=out[i].setdefault(s,{'url':link or p['sections'].get(s,{}).get('link','/'+s+'/'),'metrics':[],'groups':[],'notes':[]})
 return v
def metric(v,sr,en,value,url=None):
 if value is None:return
 r={'sr':sr,'en':en,'value':value}
 if url:r['url']=url
 v['metrics'].append(r)
def cy(s):
 m=dict(zip('abcdefghijklmnopqrstuvwxyzčćđšž',['а','б','ц','д','е','ф','г','х','и','ј','к','л','м','н','о','п','q','р','с','т','у','в','w','x','y','з','ч','ћ','ђ','ш','ж']))
 def f(a):
  z={'lj':'љ','nj':'њ','dž':'џ'}.get(a.group().lower(),m.get(a.group().lower(),a.group()))
  return z[0].upper()+z[1:] if a.group()[0].isupper() else z
 return re.sub(r'(?i)lj|nj|dž|[a-zčćđšž]',f,str(s))
def note(v,sr,en):v['notes'].append([sr,en])
def group(v,sr,en,rows,maxrows=6):
 rows=[r for r in rows if r.get('value') is not None]
 if rows:v['groups'].append({'sr':sr,'en':en,'items':rows[:maxrows],'total':len(rows)})
def row(sr,en,n,url=None):
 r={'sr':sr,'en':en or sr,'value':n}
 if url:r['url']=url
 return r
def top(c,labels=lambda x:(x,x),urls=lambda x:None):
 return [row(*labels(k),n,urls(k)) for k,n in sorted(c.items(),key=lambda z:(-z[1],str(z[0])))]
def summary(i,s,ws):
 v=sec(i,s);status=C.Counter(w['status'] for w in ws)
 metric(v,'Архивски записи','Archive records',len(ws),v['url'])
 for k,sr,en in [('hosted','Текст на сајту','Text on site'),('external','Спољни извор','External source'),('bibliographic','Само библиографија','Bibliographic only')]:
  if status.get(k):metric(v,sr,en,status[k])
 return v
# All archived sections: real record status; no guessed zeros for missing datasets.
for i,p in profiles.items():
 for s in p['sections']:
  ws=[w for w in works.get(i,[]) if w['section']==s]
  summary(i,s,ws)
# THEORIA: concept and polemic evidence from exact work IDs; references count individual entries.
concepts=data('theoria/corpus/concepts.json');refs=data('theoria/corpus/references.json');polemics=data('theoria/corpus/polemics.json');stats={r['id']:r for r in data('theoria/corpus/statistics.json')};pubs=data('theoria/corpus/publications.json')
by_theo=C.defaultdict(list)
for k,i in aliases['theoria'].items():by_theo[i].append(k)
for i,keys in by_theo.items():
 v=sec(i,'theoria');ids={w['id'] for w in works[i] if w['section']=='theoria'}
 matched=[]
 for x in concepts:
  ev=[r for r in x.get('evidence',[]) if r.get('work_id') in ids]
  if ev:matched.append(row(cy(x['label_sr']),x.get('label_en'),len(ev),href('theoria','pojam',x['id'])))
 metric(v,'Документовани појмови','Documented concepts',len(matched))
 group(v,'Појмови · потврђени наводи','Concepts · documented passages',sorted(matched,key=lambda r:(-r['value'],r['sr'])),maxrows=24)
 pl=[]
 for x in polemics:
  ev=[r for side in x.get('sides',[]) for r in side.get('evidence',[]) if r.get('work_id') in ids]
  if ev:pl.append(row(cy(x['title_sr']),x.get('title_en'),len(ev),href('theoria','polemika',x['id'])))
 metric(v,'Документоване полемике','Documented controversies',len(pl))
 group(v,'Полемике · потврђени наводи','Controversies · documented passages',sorted(pl,key=lambda r:(-r['value'],r['sr'])))
 for direction,src,target,sr,en in [('in','target_author','source_author','Помињу овог аутора','Authors citing or mentioning this author'),('out','source_author','target_author','Овај аутор помиње','Authors cited or mentioned by this author')]:
  rr=[r for r in refs if r.get(src) in keys and r.get(target) not in keys]
  counts=C.Counter(r[target] for r in rr)
  metric(v,'Примљена помињања и цитати' if direction=='in' else 'Упућена помињања и цитати','Incoming mentions and citations' if direction=='in' else 'Outgoing mentions and citations',len(rr))
  dest=lambda k:href('theoria','pominjanja',keys[0])+'/'+quote(k,safe='') if direction=='in' else href('theoria','pominjanja',k)+'/'+quote(keys[0],safe='')
  group(v,sr,en,top(counts,lambda k:(profiles.get(aliases['theoria'].get(k),{}).get('name',k),k),dest))
  direct=sum(r.get('kind')=='citation' for r in rr)
  if direct:metric(v,'Изричити цитати' if direction=='out' else 'Изричити цитати код других','Explicit outgoing citations' if direction=='out' else 'Explicit incoming citations',direct)
 measured=[stats[x] for x in ids if x in stats]
 if measured:
  metric(v,'Речи у измереним текстовима','Words in measured texts',sum(x.get('words',0) for x in measured));metric(v,'Измерени текстови','Measured texts',len(measured))
 note(v,'Појмови, полемике и помињања су уреднички потврђени избор навода, а не исцрпан попис.','Concepts, controversies and references are an editorially documented selection, not exhaustive.')
 v['source']='/theoria/corpus/concepts.json';v['sources']=[['Помињања и цитати','Mentions and citations','/theoria/corpus/references.json'],['Полемике','Controversies','/theoria/corpus/polemics.json']]
# EPISTULAE: reproduce catalogue loading and explicit co-sender mapping; do not split uncertain surnames.
m=data('epistulae/data/letter-batches.json');eroot=P.Path('../epi-translation-recovery')
def epi_file(p):return read((I/'epistulae'/p) if (I/'epistulae'/p).exists() else eroot/p)
letters=[x for b in m['batches'] for x in epi_file(b['path'])];assert len(letters)==m['count'];by={r['id']:r for r in letters}
for b in m.get('translations',[]):
 for t in epi_file(b['path']):
  l=by.get(t['id'])
  if l and l.get('source_sha256')==t.get('source_sha256') and t.get('text_en'):l['text_en']=t['text_en'];l['translation_status']=t.get('translation_status','complete')
for b in m.get('source_patches',[]):
 for t in epi_file(b['path']):
  l=by.get(t['id'])
  if l and l.get('source_sha256')==t.get('old_source_sha256'):l.update(t['changes'])
a=data('epistulae/data/accessions.json');letters+=data('epistulae/data/supplement.json')
names={k:tuple(v) for k,v in a['agents'].items()}
for r in a['records']:
 i,g,s,t,d,place,sc,title,url,res,lang,topic,pages,extra=r
 letters.append({'id':i,'sender_id':s,'recipient_id':t,'sender_name_sr':names[s][0],'sender_name_en':names[s][1],'recipient_name_sr':names[t][0],'recipient_name_en':names[t][1],'date':d,'place_id':place,'status':'extant' if extra.get('text_original') else 'linked',**extra})
assert len({l['id'] for l in letters})==len(letters)
letters=[l for l in letters if l.get('id') and l.get('sender_id') and l.get('recipient_id') and (l.get('text_sr') or l.get('text_original') or l.get('status') in ['linked','lost'])]
for l in letters:
 for side in ('sender','recipient'):
  name=l.get(side+'_name_sr');kid=l.get(side+'_id')
  if kid and name:names[kid]=(name,l.get(side+'_name_en') or name)
joint={'vuk-karadzic-dimitrije-davidovic':['vuk-stefanovic-karadzic','dimitrije-davidovic'],'dimitrije-davidovic-dimitrije-frusic':['dimitrije-davidovic','dimitrije-frusic'],'milovuk-dobrovojevic':['josif-milovuk',['dobrovojevic','Добровојевић']],'ludwig-therese-von-jakob':[['ludwig-von-jakob','Лудвиг Хајнрих фон Јакоб','Ludwig Heinrich von Jakob'],['therese-von-jakob','Тереза фон Јакоб (Талфј)','Therese von Jakob (Talvj)']],'petrovic-marjanovic':[['jovan-petrovic','Јован Петровић'],'lazar-marjanovic'],'jevta-petrovic-sava-nikolic':[['jevta-petrovic','Јевта Петровић'],['sava-nikolic','Сава Николић']],'joko-marko-celovic':[['joko-celovic','Јоко Ћеловић'],'marko-celovic'],'tadija-ilic-obrad-tomic':['tadija-ilic',['obrad-tomic','Обрад Томић']],'preradovic-isailovic':['stevan-preradovic',['dimitrije-isailovic','Димитрије Исаиловић']],'marinovic-cjelovic':[['marinovic','Мариновић'],['cjelovic','Цјеловић']],'moritz-pirchmayer-rajacic':[['moritz-pirchmayer','Мориц Пирхмајер','Moritz Pirchmayer'],['auditor-rajacic','Аудитор Рајачић']]}
for l in letters:
 j=['slobodan-jovanovic',['jno-members','Чланови Југословенског народног одбора','Members of the Yugoslav National Committee']] if l['id']=='jovanovic-un-1946' else joint.get(l['sender_id'],[l['sender_id']])
 ids=[]
 for k in j:
  if isinstance(k,list):names[k[0]]=(k[1],k[-1]);k=k[0]
  ids.append(k)
 l['_senders']=ids
epids=C.defaultdict(set)
for name,i in aliases['epistulae'].items():epids[i].add(name)
# Exact canonical IDs already established; recipient-only persons match only with exact name AND independent lifespan evidence.
known_ids=set(aliases['epistulae']);authority=read(P.Path('sections/epistulae/data/authors.json'))
def matchname(x):return re.sub(r'[\W_]','',cy(str(x)).lower())
nameid=C.defaultdict(list)
for i,p in profiles.items():nameid[matchname(p['name'])].append(i)
for a in authority:
 k=a['id'];n=names.get(k,('',''))[0]
 if k in known_ids or not n or len(nameid[matchname(n)])!=1:continue
 i=nameid[matchname(n)][0];p=profiles[i]
 y=lambda x:re.search(r'\b\d{4}\b',str(x or '')).group() if re.search(r'\b\d{4}\b',str(x or '')) else None
 if y(a.get('born')) and y(p['birth'])==y(a['born']) and y(a.get('died')) and y(p['death'])==y(a['died']):epids[i].add(k)
for i,keys in epids.items():
 own=set(keys);rows=[l for l in letters if own.intersection(l['_senders']) or l['recipient_id'] in own]
 if not rows:continue
 # Single source ID link for the archive route, no synthetic aggregate path.
 eid=max(keys,key=lambda x:sum(x in l['_senders'] or x==l['recipient_id'] for l in rows))
 v=sec(i,'epistulae',link=href('epistulae','author',eid));v['url']=href('epistulae','author',eid);v['metrics']=[]
 v['source']='/epistulae/data/letter-batches.json'
 sent=[l for l in rows if own.intersection(l['_senders'])];recv=[l for l in rows if l['recipient_id'] in own];contact=C.Counter();years=C.Counter();places=C.Counter();
 for l in rows:
  other={l['recipient_id']} if own.intersection(l['_senders']) else set(l['_senders'])
  for k in other-own:contact[k]+=1
  y=re.match(r'^\d{4}',str(l.get('date') or ''))
  if y:years[int(y.group())]+=1
  if own.intersection(l['_senders']) and l.get('place_id') and l.get('place_sr'):places[l['place_sr']]+=1
 metric(v,'Послата писма','Sent letters',len(sent),href('epistulae','letters',params={'sender':eid}) if len(keys)==1 else v['url'])
 metric(v,'Примљена писма','Received letters',len(recv),href('epistulae','letters',params={'recipient':eid}) if len(keys)==1 else v['url'])
 metric(v,'Дописници','Correspondents',len(contact),v['url'])
 metric(v,'Документи у преписци','Correspondence documents',len(rows),v['url'])
 metric(v,'Са текстом на сајту','With text on site',sum(bool(l.get('text_sr') or l.get('text_original') or l.get('text_en')) for l in rows))
 if years:metric(v,'Документовани распон година','Documented year range',str(min(years))+'–'+str(max(years)))
 group(v,'Најчешћи дописници','Top correspondents',top(contact,lambda k:names.get(k,(k,k)),lambda k:href('epistulae','letters',params={'pairA':eid,'pairB':k})),maxrows=8)
 # Chart over genuine dated documents, with exact counts; click opens sent/received list via author plus year range.
 yrrows=top(years,lambda y:(str(y),str(y)),lambda y:None)
 if len(keys)==1:
  for q in yrrows:
   y=q['sr'];q['links']=[{'sr':'Послата','en':'Sent','url':href('epistulae','letters',params={'sender':eid,'from':y,'to':y})},{'sr':'Примљена','en':'Received','url':href('epistulae','letters',params={'recipient':eid,'from':y,'to':y})}]
 group(v,'Године са највише писама','Most active correspondence years',yrrows,maxrows=6)
 if places:group(v,'Најчешћа места писања','Most frequent writing locations',top(places),maxrows=4)
 note(v,'Броји јединствене записе из каталога, укључујући заједничке пошиљаоце према експлицитним ознакама. Непознати датуми нису у распону.','Counts unique catalogue documents, including explicitly identified co-senders. Undated documents are excluded from the year range.')
# POESIA: exact witness completion and distinct translations; no heuristic meaning==poetic.
pr=P.Path('../poesia-recovery');pm=data('poesia/data/poems.json');hashes=data('poesia/data/release-hashes.json');fr=data('poesia/data/form-review.json').get('versions',{});reg=data('poesia/data/registries.json')
def lines(v):return [l for s in v.get('stanzas',[]) for l in s.get('lines',[])]
def full(v):return (v.get('status') or v.get('completeness')) in ['complete','full','full-text'] and bool(v.get('stanzas') or v.get('text_path') or v.get('text') or v.get('lines')) and v.get('availability') not in ['external','linked','external-only','link']
def gloss(v):return bool(lines(v)) and all(isinstance(g:=l.get('gloss') or l.get('word_gloss'),list) and g and ' '.join(q.get('sr') or q.get('source') or q.get('word') or '' for q in g)==' '.join(str(l.get('text','')).split()) and all(str(q.get('en') or q.get('gloss') or q.get('translation') or '').strip() for q in g) for l in lines(v))
def exact(p,v):
 ids={l['id'] for l in lines(v) if l.get('id')};return [en for en in p if en.get('source_version_id')==v.get('id') and ids and ids<=set(k for l in lines(en) for k in l.get('source_line_ids',[]))]
def screener(v,src):
 q=fr.get(v['id'],{});return v.get('kind')=='verse' and q.get('status')=='screened' and q.get('source')==v.get('source_version_id') and q.get('translation_sha256')==v.get('text_sha256') and q.get('source_sha256')==src.get('text_sha256')
poems=[]
for p in pm['parts']:
 f=pr/p;assert hashlib.sha256(f.read_bytes()).hexdigest()==hashes[p],p
 poems+=read(f)
assert len(poems)==pm['count']
pa=C.defaultdict(list)
for p in poems:pa[p['author_id']].append(p)
totalstrict=totalsuper=0
for aid,ps in pa.items():
 i=aliases['poesia'].get(aid)
 if not i:continue
 v=sec(i,'poesia');count=C.Counter();trans=C.defaultdict(set);forms=C.Counter();metres=C.Counter()
 for p in ps:
  source=[x for x in p['versions'] if (str(x.get('language') or x.get('lang') or 'sr').startswith('sr') or x.get('kind')=='source') and full(x)]
  ens=[x for x in p['versions'] if str(x.get('language') or x.get('lang') or '').startswith('en') and full(x) and x.get('kind')!='literal']
  if not source:continue
  count['poems']+=1;count['witnesses']+=len(source);count['text']+=bool(ens)
  for x in (p.get('form_ids') or []):forms[x]+=1
  for x in (p.get('metre_ids') or []):metres[x]+=1
  for en in ens:
   if en.get('translator_name'):trans[(en.get('translator_id') or '',en['translator_name'])].add(p['id'])
  strict=all(gloss(s) and exact(ens,s) for s in source);count['strict']+=strict
  superc=strict and all(any('\n'.join(l['text'] for l in lines(a))!='\n'.join(l['text'] for l in lines(b)) for a in exact(ens,s) if a.get('translator_name')=='ChatGPT' and a.get('kind')=='meaning' for b in exact(ens,s) if b.get('translator_name')=='ChatGPT' and screener(b,s)) for s in source)
  count['super']+=superc
 totalstrict+=count['strict'];totalsuper+=count['super']
 metric(v,'Целовите песме','Complete poems',count['poems'],href('poesia','pesme',params={'author':aid}))
 metric(v,'Изворне верзије','Source witnesses',count['witnesses'])
 metric(v,'Целовит енглески текст','Complete English text',count['text'],href('poesia','pesme',params={'author':aid,'translation':'text'}))
 metric(v,'Превод и реч по реч','Translation and word-by-word gloss',count['strict'],href('poesia','pesme',params={'author':aid,'translation':'yes'}))
 metric(v,'Значењски превод + потврђени препев','Meaning translation + screened poetic rendition',count['super'],href('poesia','pesme',params={'author':aid,'translation':'super'}))
 tr=sorted([(k,len(a)) for k,a in trans.items()],key=lambda z:(-z[1],z[0][1]))
 group(v,'Преводиоци · песме','Translators · poems',[row(name,name,n,href('poesia','registar','translators')+'/'+quote(tid,safe='') if tid and any(x['id']==tid for x in reg.get('translators',[])) else None) for (tid,name),n in tr])
 for k,counts,sr,en in [('forms',forms,'Означени облици','Documented forms'),('metres',metres,'Означени метри','Documented metres')]:
  lookup={x['id']:x for x in reg.get(k,[])}
  group(v,sr,en,top(counts,lambda x:(lookup.get(x,{}).get('label_sr',x),lookup.get(x,{}).get('label_en',x)),lambda x:href('poesia','pesme',params={'author':aid,('form' if k=='forms' else 'metre'):x})))
 note(v,'Препев се броји само уз засебан значењски превод, успешно конзервативно испитивање форме и реч по реч за сваку целовиту изворну верзију.','A poetic rendition counts only alongside a distinct meaning translation, a screened form-oriented rendition and aligned gloss for each complete source witness.')
 v['source']='/poesia/data/poems.json'
print('Poesia coverage',totalstrict,totalsuper)
# METRUM: exact corrected live index reproduced with published layout transformations (not raw physical wraps).
mt=data('metrum/author-aggregates.json')
for aid,a in mt.items():
 i=aliases['poesia'].get(aid)
 if not i:continue
 v=sec(i,'metrum',link=href('rhythmus','statistics',params={'author':aid}));v['source']='/rhythmus/data/manifest.json'
 metric(v,'Анализиране песме','Analysed poems',a['poems'],v['url']);metric(v,'Стихови','Verse lines',a['lines'],v['url']);metric(v,'Стихови са измереним слоговима','Lines with measured syllable count',a['measured'],v['url'])
 group(v,'Најчешће дужине стихова','Most frequent verse lengths',top(a['hist'],lambda n:(str(n)+' слогова',str(n)+' syllables'),lambda n:href('rhythmus','examples',params={'author':aid,'n':n})),maxrows=8)
 note(v,'Аутоматска мерења; примењене исправке преломљених стихова и искључивања паратекста. Нису независно стручно оцењена.','Automatic measurements include the published line-joining and paratext exclusions; they have not been independently expert-reviewed.')
# DRAMA: checked speaker labels, speech counts, source-described professions and roles.
chars=data('root/drama/characters.json')
for i,p in profiles.items():
 if 'drama' not in p['sections']:continue
 v=sec(i,'drama');ids={w['id'] for w in works[i] if w['section']=='drama'};rr=[r for r in chars['rows'] if r[0] in ids]
 if rr:
  metric(v,'Драме са анализом лица','Plays with indexed cast',len({r[0] for r in rr}),v['url']);metric(v,'Ознаке лица','Speaker labels',len(rr));metric(v,'Реплике','Speech blocks',sum(r[2] for r in rr));jobs=C.Counter(j for r in rr for j in r[6]);roles=C.Counter(j for r in rr for j in r[7])
  group(v,'Занимања из извора','Source-described occupations',top(jobs));group(v,'Улоге из извора','Source-described roles',top(roles));note(v,'Ознаке говорника и реплике су издвојене из текстова; занимања и улоге само где су забележени.','Speaker labels and blocks are extracted from source texts; occupations and roles only where documented.')
 v['source']='/drama/characters.json'
# VITA: dated events as described within works, not asserted to be events in the author's life.
events=data('root/vita/events.json')
for i,p in profiles.items():
 if 'vita' not in p['sections']:continue
 v=sec(i,'vita');ids={w['id'] for w in works[i] if w['section']=='vita'};rr=[r for r in events if r['id'] in ids]
 if rr:
  metric(v,'Документовани догађаји у делима','Documented events in works',len(rr),'/vita/#hronologija');metric(v,'Дела са издвојеним догађајима','Works with indexed events',len({r['id'] for r in rr}))
  group(v,'Издвојени догађаји · година','Documented events · year',[row(x['label_sr'],x.get('label_en'),str(x['year']),href('vita','delo',x['id'])+('/p'+str(x['para']) if x.get('para') is not None else '')) for x in sorted(rr,key=lambda x:x['year'])],maxrows=6)
  note(v,'Догађаји су описани у делима; не морају се односити на живот аутора.','Events are described in the works, not necessarily in the author’s own life.')
  v['source']='/vita/events.json'
# ACTA and FABULA: archive-specific genres and periodicals, not unverified author-lifetime statistics.
ac=read(P.Path('sections/acta/data/contributions.json'));acts={r['id']:r for r in ac}
fc=read(P.Path('sections/serbian-literature.github.io/fabula/catalog.json'));fab={r['id']:r for r in fc}
for i,p in profiles.items():
 for s,lookup,key in [('acta',acts,'type'),('fabula',fab,'genre')]:
  if s not in p['sections']:continue
  v=sec(i,s);rr=[lookup[w['id']] for w in works[i] if w['section']==s and w['id'] in lookup]
  vals=C.Counter(r.get(key) for r in rr if r.get(key))
  labels={'prose':('Проза','Prose'),'poetry':('Поезија','Poetry'),'review':('Критика','Review'),'essay':('Есеј','Essay'),'other':('Остало','Other')}
  group(v,'Врсте прилога' if s=='acta' else 'Жанрови','Contribution types' if s=='acta' else 'Genres',top(vals,lambda x:labels.get(x,(x,x))))
  if s=='acta':
   editions={r.get('issue_id') for r in rr if r.get('issue_id')};metric(v,'Бројеви часописа','Periodical issues',len(editions))
  v['source']='/acta/data/contributions.json' if s=='acta' else '/fabula/catalog.json'
# STILUS: exact archive ID matching (not author name). Count measured witnesses only; no incomparable mean scores.
sm=data('stilus/data/cross-corpus/manifest.json');ov=data('stilus/data/cross-corpus/'+sm['overrides']);seen=C.defaultdict(dict)
for s,files in sm['parts'].items():
 for f in files:
  for r in data('stilus/data/cross-corpus/'+f):
   key=s+':'+r[0];r=ov.get(key,r)
   if not r:continue
   for i in workauthors.get((s,r[0]),set()):
    seen[i][(s,r[0],r[6])]=r
for i,rr in seen.items():
 v=sec(i,'stilus',link='/stilus/korpus.html');v['source']='/stilus/data/cross-corpus/manifest.json'
 metric(v,'Измерена текстуална сведочанства','Measured textual witnesses',len(rr),v['url']);metric(v,'Различити архивски записи','Distinct archive records',len({(s,k) for s,k,h in rr}));group(v,'Анализиране збирке','Analysed archives',top(C.Counter(s.upper() for s,k,h in rr)))
 note(v,'Тачно повезани архивски записи из објављеног аналитичког корпуса; сведочанства могу бити различите верзије истог дела.','Exactly linked archive records from the published analytic corpus; witnesses may include different editions of the same work.')
# GENS: collector role kept separate from authorship. Only exact historically identified collectors, no fuzzy namesake joins.
gc=data('gens/collector-aggregates.json')['counts'];gm=data('gens/manifest.json');gc['Вук Стефановић Караџић']['song_witnesses']=gm['by_collection']['vuk']
allowed={'Вук Стефановић Караџић','Сима Милутиновић Сарајлија','Вук Врчевић','Богољуб Петрановић','Валтазар Богишић'}
for name,counts in gc.items():
 if name not in allowed or len(nameid[matchname(name)])!=1:continue
 i=nameid[matchname(name)][0];v=sec(i,'gens',link=href('gens','sakupljac',name.lower()));v['url']=href('gens','sakupljac',name.lower())
 metric(v,'Записи народних песама као сакупљач','Song witnesses as collector',counts.get('song_witnesses',counts.get('epic',0)+counts.get('lyric',0)),v['url'])
 if counts.get('tale'):metric(v,'Записи народних приповедака као сакупљач','Tale witnesses as collector',counts['tale'],v['url'])
 if counts.get('epic'):metric(v,'Епске песме · записи','Epic song witnesses',counts['epic'])
 if counts.get('lyric'):metric(v,'Лирске песме · записи','Lyric song witnesses',counts['lyric'])
 note(v,'Сакупљач је засебна архивска улога; записи народних песама и приповедака нису приписани њему као аутору.','Collector is a separate archival role; oral texts are not attributed to the collector as author.')
 v['source']='/gens/corpus/manifest.json'
# Explicit source snapshot for reproducible provenance. Exclude no-data sections rather than fabricating to fill display.
result={'schema':1,'date':'2026-12-27','counts':{'profiles':len(out),'theoria':len(by_theo),'epistulae_documents':len(letters),'poesia_works':len(poems),'meter_corrected_lines':sum(a['lines'] for a in mt.values()),'drama_speaker_rows':len(chars['rows']),'vita_events':len(events)},'source_hashes':{str(f.relative_to(I)):hashlib.sha256(f.read_bytes()).hexdigest() for f in [I/'theoria/corpus/concepts.json',I/'theoria/corpus/references.json',I/'theoria/corpus/polemics.json',I/'epistulae/data/letter-batches.json',I/'epistulae/data/accessions.json',I/'epistulae/data/supplement.json',I/'poesia/data/poems.json',I/'poesia/data/release-hashes.json',I/'poesia/data/form-review.json',I/'metrum/data/manifest.json',I/'metrum/data/verse-layout.json',I/'root/drama/characters.json',I/'root/vita/events.json',I/'stilus/data/cross-corpus/manifest.json',I/'gens/manifest.json',I/'theoria/corpus/statistics.json']},'profiles':out}
# Segment by id prefix to keep initial profile payload compact; one file per prefix.
meta={k:v for k,v in result.items() if k!='profiles'};meta['sections']=dict(C.Counter(s for p in out.values() for s in p));save('analytics-manifest.json',meta)
for n in '0123456789abcdef':save('analytics-'+n+'.json',{k:v for k,v in out.items() if k[2]==n})
print(meta['counts'],meta['sections'])
