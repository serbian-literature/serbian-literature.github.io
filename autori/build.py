#!/usr/bin/env python3
"""Build central author index from the archived source manifests. No generated biographies.
Run from central-bios: python staged/autori/build.py [source-directory] [output-directory]
Place Poesia and Epistulae complete shards in their respective section data folders.
"""
import json, sys, re, hashlib, unicodedata, gzip, pathlib, collections
from urllib.parse import quote
P=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else 'sections'); O=pathlib.Path(sys.argv[2] if len(sys.argv)>2 else 'staged/autori'); O.mkdir(exist_ok=True,parents=True)
def j(p):return json.load(gzip.open(p,'rt') if str(p).endswith('.gz') else open(p))
def src(s,p):return j(P/s/p)
def read(s,p):return src(s,p)
def save(name,d): (O/name).write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n')
latin=dict(zip('абвгдђежзијклљмнњопрстћуфхцчџш',['a','b','v','g','d','đ','e','ž','z','i','j','k','l','lj','m','n','nj','o','p','r','s','t','ć','u','f','h','c','č','dž','š']))
latin.update({k.upper():v.title() for k,v in latin.items()})
def lat(s):return ''.join(latin.get(c,c) for c in str(s or ''))
def norm(s):return re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFKD',lat(s).lower().replace('đ','dj')))
def yr(x): 
 v=re.search(r'\b\d{3,4}\b',str(x or ''));return int(v.group()) if v else None
def url(s,route,key):return '/'+s+'/#'+route+'/'+quote(str(key),safe='')
def image(s,p):
 if not p:return ''
 return p if p.startswith(('http://','https://','/')) else '/'+s+'/'+p
profiles={}; aliases={}; buckets=collections.defaultdict(list); attribution=collections.Counter(); unresolved=collections.Counter()
def person(s,key,name,route=None,b=None,d=None,bio=None,bioen=None,authority=None,pic=None,picsrc=None,credit=None):
 if not name or not norm(name) or re.match(r'^(?:непознат|аноним|unknown|anonymous|н\. н\.|нн\b|редакциј|editorial|уредништв)',name,re.I) or '(ур.)' in name or '(прир.)' in name:
  unresolved[s]+=1;return None
 key=str(key or name); keytuple=(s,key)
 if keytuple in aliases:
  ident=aliases[keytuple]
 else:
  n=norm(name); n='eustahijaarsic' if n in ('evstahijaarsic','jevstahijaarsic','eustahijaarsic') else n; candidates=buckets[n]; compatible=[i for i in candidates if (not b or not profiles[i]['birth'] or yr(b)==yr(profiles[i]['birth'])) and (not d or not profiles[i]['death'] or yr(d)==yr(profiles[i]['death']))]
  # Dositej's two dates are explicitly recorded as alternative birth years in Theoria.
  if n == 'dositejobradovic' and candidates and all(yr(profiles[i]['death']) in (None,1811) for i in candidates) and yr(d) in (None,1811):compatible=candidates[:1]
  # Exact normalized full spelling only, except single names/initials without authority stay section-local.
  full=len(re.findall(r'[A-Za-zА-Яа-яЉЊЂЋЏЖШЧљњђћџжшчŠČĆŽĐšćčžđ]+',name))>=2
  ident=compatible[0] if len(compatible)==1 and full and (not re.search(r'\b\w\.',name) or authority and authority in profiles[compatible[0]]['sources']) else 'a-'+hashlib.sha256((n if not candidates else n+'|'+s+'|'+key).encode()).hexdigest()[:16]
  if ident not in profiles:
   profiles[ident]={'id':ident,'name':name,'latin':lat(name),'birth':b or None,'death':d or None,'bio':'','bio_en':'','bio_source':'','image':'','image_source':'','image_credit':'','sources':[],'sections':{},'works':[]}
   buckets[n].append(ident)
  aliases[keytuple]=ident
 p=profiles[ident]; p['sections'].setdefault(s,{'link':url(s,route,key) if route else '/'+s+'/', 'count':0})
 if not re.search('[А-Яа-я]',p['name']) and re.search('[А-Яа-я]',name):p['name']=name;p['latin']=lat(name)
 for k,v in [('birth',b),('death',d)]:
  if v and not p[k]:p[k]=v
 if authority and authority not in p['sources']:p['sources'].append(authority)
 if bio and authority and not p['bio']:p.update(bio=bio,bio_en=bioen or '',bio_source=authority)
 if pic and picsrc and not p['image']:p.update(image=image(s,pic),image_source=picsrc,image_credit=credit or '')
 return ident
def record(i,s,r,title,route,status='unknown',source='',year=None,role=None):
 if i is None:return
 p=profiles[i]; key=(s,str(r))
 if any((x['section'],x['id'])==key for x in p['works']):return
 p['sections'].setdefault(s,{'link':'/'+s+'/','count':0})['count']+=1
 w={'section':s,'id':str(r),'title':title or str(r),'url':url(s,route,r),'status':status}
 if source:w['source']=source
 if year:w['year']=str(year)
 if role:w['role']=role
 p['works'].append(w);attribution[s]+=1
def bio(x,k):
 v=x.get(k) or {}; return v.get('text','') if isinstance(v,dict) else v
# Theoria authoritative profiles; key exact catalogue author_latn
for x in src('theoria','corpus/authors.json'):
 a=x['author']; authority=(x.get('biography_sr') or {}).get('source_url') or x.get('lifespan_source_url')
 person('theoria',a,x.get('author_sr') or a,'pisac',x.get('birth'),x.get('death'),bio(x,'biography_sr'),bio(x,'biography_en'),authority,x.get('portrait_path') if not x.get('portrait_is_facsimile') and 'facsimile' not in str(x.get('portrait_kind','')) else None,x.get('portrait_source_url'),x.get('portrait_credit'))
for f,status in [('catalogue.json','hosted'),('external-works.json','external')]:
 for x in src('theoria','corpus/'+f):
  i=person('theoria',x.get('author_latn'),x.get('author_sr') or x.get('author_latn'),'pisac',x.get('birth'),x.get('death'))
  record(i,'theoria',x['id'],x['title_sr'],'delo',status,x.get('source_url'),x.get('year') or yr(x.get('date_or_collection')))
# Poesia
pa={x['id']:x for x in src('poesia','data/authors.json')}
for k,x in pa.items():person('poesia',k,x['name'],'pesnik',x.get('birth'),x.get('death'),x.get('bio_sr'),x.get('bio_en'),x.get('bio_source'),x.get('portrait') if not re.search('document|facsimile',str(x.get('portrait_kind','')),re.I) else None,x.get('portrait_source'),x.get('portrait_credit'))
for f in src('poesia','data/poems.json')['parts']:
 p=P/'poesia'/f
 if not p.exists():p=pathlib.Path('../poesia-recovery')/f
 for x in j(p):
  v=next((v for v in x.get('versions',[]) if v.get('kind')=='source'),{})
  record(aliases.get(('poesia',str(x.get('author_id')))),'poesia',x['id'],x['title'],'pesma','hosted' if v.get('text_path') or v.get('stanzas') else 'external' if v.get('source_url') else 'bibliographic',v.get('source_url'),v.get('year'))
# Drama
for x in src('serbian-literature.github.io','drama/authors.json'):
 n=x['name'];i=person('drama',n,n,'pisac',x.get('birth'),x.get('death'),x.get('bio_sr'),x.get('bio_en'),x.get('bio_source'),x.get('portrait'),x.get('portrait_source'),x.get('portrait_credit'))
 # Prefer the two newly collated institutional theatre biographies to the earlier general wiki narrative.
 if i and n in ('Лаза Костић','Петар Кочић') and x.get('bio_sr') and str(x.get('bio_source','')).startswith('https://snp.org.rs/enciklopedija/'):
  profiles[i].update(bio=x['bio_sr'],bio_en=x.get('bio_en') or '',bio_source=x['bio_source'])
for x in src('serbian-literature.github.io','drama/catalog.json'):
 a=x.get('author');i=person('drama',a,a,'pisac')
 record(i,'drama',x['id'],x['title'],'delo','hosted' if x.get('parts') or x.get('text') or x.get('text_files') or x.get('tei') else 'external' if x.get('source_url') or x.get('url') else 'bibliographic',x.get('source_url') or x.get('url'),x.get('year'))
# Vita and Fabula: source authors, no invented biography.
for s in ['vita','fabula']:
 for x in src('serbian-literature.github.io',s+'/catalog.json'):
  a=x.get('author');i=person(s,a,a,'pisac')
  record(i,s,x['id'],x['title'],'delo','bibliographic' if x.get('bibliography_only') else 'hosted' if not x.get('analysis_only') and (x.get('parts') or x.get('text') or x.get('text_files') or x.get('local_tei') or x.get('text_path')) else 'external' if x.get('source_url') or x.get('url') else 'bibliographic',x.get('source_url') or x.get('url'),x.get('year'))
# Acta editorial role remains separate if explicitly marked; printed attribution evidence and authority.
people={x['id']:x for x in src('acta','data/people.json')}
for k,x in people.items():person('acta',k,x['name'],'saradnik',x.get('birth'),x.get('death'),authority=x.get('authority_url'),pic=x.get('portrait_url'),picsrc=x.get('portrait_source'),credit=x.get('portrait_credit'))
for x in src('acta','data/contributions.json'):
 aid=x.get('author_id');i=aliases.get(('acta',str(aid))) or person('acta',aid,x.get('author'),'saradnik' if aid else None)
 if x.get('original_author'): 
  record(i,'acta',x['id'],x['title'],'prilog','hosted' if x.get('sr_path') else 'external' if x.get('source_url') else 'bibliographic',x.get('source_url'),role='translator')
  a=x['original_author'];a=a if isinstance(a,str) else str(a);i=person('acta',a,a)
 record(i,'acta',x['id'],x['title'],'prilog','hosted' if x.get('sr_path') else 'external' if x.get('source_url') else 'bibliographic',x.get('source_url'))
# Epistulae: authors actually writing letters (not recipients or collectors).
ea={x['id']:x for x in src('epistulae','data/authors.json')}
ea_data=src('epistulae','data/accessions.json')
names=ea_data['agents']
letters=[]
for x in src('epistulae','data/letter-batches.json')['batches']:
 p=P/'epistulae'/x['path']
 if not p.exists():p=pathlib.Path('../epi-translation-recovery')/x['path']
 letters+=j(p)
letters+=src('epistulae','data/supplement.json')
seen={r['id'] for r in letters}
for row in ea_data['records']:
 if row[0] not in seen:
  x=dict(zip(ea_data['fields'],row));x.update(id=row[0],sender_id=row[2],recipient_id=row[3],date=row[4],title=row[7],source_url=row[8]);letters.append(x)
for x in letters:
 k=x.get('sender_id'); a=x.get('sender_name_sr') or (names.get(k) or [''])[0] or x.get('sender_name_en')
 if not k or not a:unresolved['epistulae']+=1;continue
 auth=ea.get(k,{})
 if re.search(r'(министарство|редакција|одбор|друштво|комитет|управа|академија|посланство|конзулат|команда)\b',a,re.I):unresolved['epistulae']+=1;continue
 co_ids=x.get('co_sender_ids') or []; co_names=x.get('co_sender_names_sr') or []
 identities=list(zip(co_ids,co_names))
 # The source explicitly identifies individual joint senders; retain independent primary senders.
 if not (' и ' in a and identities):identities.insert(0,(k,a))
 recipient=x.get('recipient_name_sr') or (names.get(x.get('recipient_id')) or [''])[0]
 title='Писмо'+(' · '+recipient if recipient else '')+(' · '+str(x.get('date')) if x.get('date') else '')
 for sender_id,sender in identities:
  auth=ea.get(sender_id,{})
  i=person('epistulae',sender_id,sender,'author',auth.get('born'),auth.get('died'),auth.get('bio_sr'),auth.get('bio_en'),auth.get('source_url'),auth.get('image'),auth.get('image_source'),auth.get('image_credit'))
  record(i,'epistulae',x['id'],title,'letter','hosted' if x.get('text_sr') or x.get('text_original') or x.get('text_en') else 'external' if x.get('source_url') else 'bibliographic',x.get('source_url'),x.get('date'))
# Gens explicit attribution registry only (singers and collectors are not necessarily authors).
try: g=src('gens','corpus/authors-and-works.json')
except FileNotFoundError:g=[]
for x in g:
 ev=x.get('author_registry') or {};a=x.get('author_sr') or x.get('author') or ev.get('author')
 if not a:continue
 i=person('gens',a,a);record(i,'gens',x['id'],x.get('title_sr'),'pripovetka' if x.get('category')=='tale' else 'delo','hosted' if x.get('text') and x.get('source_status')!='linked_original' else 'external' if x.get('source_url') else 'bibliographic',ev.get('source_url') or x.get('source_url'),x.get('edition_year'))
# Only authors with actual authored or translation contributions. Keep author authority records without hosted works if archive profile exists.
for i,p in profiles.items():
 if i=='a-414b5e63758eb42f':
  p.update(name='Евстахија Арсић',latin='Evstahija Arsić',aliases=['Еустахија Арсић','Јевстахија Арсић'])
 p['works'].sort(key=lambda x:(x['section'],x.get('year',''),x['title']))
 p['count']=len(p['works'])
 # Show the archival evidence of attribution when an independent biography has not yet been catalogued.
 if not p['sources']:
  p['sources']=list(dict.fromkeys(w.get('source') for w in p['works'] if w.get('source')))[:2]
 index=[]
for i,p in profiles.items():
 w=p.pop('works');prefix=i[2:3];data=globals().setdefault('shards',collections.defaultdict(dict));data[prefix][i]=w
 index.append(p)
index.sort(key=lambda a:(norm(a['name'].split()[-1]),norm(a['name'])))
for prefix,data in shards.items():save('works-'+prefix+'.json',data)
save('index.json',index)
save('aliases.json',{s:{k:i for (ss,k),i in aliases.items() if s==ss} for s in sorted(set(s for s,k in aliases))})
save('audit.json',{'profiles':len(index),'profiles_with_sourced_bio':sum(bool(x['bio'] and x['bio_source']) for x in index),'profiles_with_lifespan':sum(bool(x['birth'] or x['death']) for x in index),'cross_section_profiles':sum(len(x['sections'])>1 for x in index),'archival_attributions':dict(attribution),'unresolved_labels':dict(unresolved),'identity_policy':'Exact normalized full name, excluding ambiguous initials and date collisions; no fuzzy merges.'})
print(j(O/'audit.json'))
