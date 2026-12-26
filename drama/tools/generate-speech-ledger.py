import json,re,collections,unicodedata,hashlib,pathlib
P=pathlib.Path
D=json.load(open('drama/catalog.json'))
old=json.load(open('drama/characters.json'))
oldrows=collections.defaultdict(dict)
for x in old['rows']:oldrows[x[0]][x[1].casefold()]=x
heading=re.compile(r'^\s*(?:[Дд]је?ј?ствујућа лица|[Лл]\s*[Ии]\s*[Цц]\s*[Аа]|[Оо]собе|[Пп]опис лица|[Лл]ица која|[Чч]ин(?:\s+[\w.]+){0,3}|[Пп]ризор(?:\s+[\w.]+){0,3}|[Сс]цен[аe](?:\s+[\w.]+){0,3}|[Сс]лика(?:\s+[\w.]+){0,3}|[Пп]ојав[аe](?:\s+[\w.]+){0,3}|[Пп]редговор|[Пп]освета|[Нн]апомен[ае]|[Кк]рај|[Зз]авеса|[Пп]ролoг|[Ее]пилог|[Сс]вршетак|[Пп]ауза|[Аа]кт(?:\s+[\w.]+){0,3}|[Сс]адржај|[Ии]здање|[Уу]вод|[Пп]оговор|[Кк]олофон|[Оо]дломак|[Пп]есм[ае]|[ivxlcdmIVXLCDM]+|\d+)[.:]?\s*$',re.I)
casthead=re.compile(r'^(?:[Дд]је?ј?ствујућа лица|[Лл]\s*[Ии]\s*[Цц]\s*[Аа]|[Оо]собе|[Пп]опис лица)\s*[:.]?\s*$',re.I)
namepat=r"[A-Za-zČĆŽŠĐčćžšđА-Яа-яЉЊЂЋЏЈљњђћџјЁёІіѢѣ0-9 .’'\-–]+"
colon=re.compile(r'^('+namepat+r'?)\s*(?:\([^)]{1,180}\)\s*)?:\s*(.*)$')
stand=re.compile(r'^('+namepat+r'?)\s*(?:\([^)]{1,180}\))?\s*$')
period=re.compile(r'^('+namepat+r'?)\s*\.\s+(\S.*)$')
def key(n):return ' '.join(n.casefold().strip(' .').split())
def valid(n):return bool(n and len(n)<=55 and len(n.split())<=8 and any(c.isalpha() for c in n) and not heading.fullmatch(n) and not re.search(r'\b(?:страна|стр|страница|викизворник|примедба|извор|фуснота)\b',n,re.I))
def upper(n): return any(c.isalpha() for c in n) and n==n.upper()
def cast_parse(lines,w):
 # Exact source cast lines only: dedicated part or explicit cast-heading; initial cast list
 # without heading only where multiple all-capitals names and descriptors occur before body.
 spans=[]
 for i,p in enumerate(w.get('parts',[])):
  if re.search(r'\b(?:лица|особе|дјејствујућа)\b',p[0],re.I):
   start=p[2];end=w['parts'][i+1][2] if i+1<len(w['parts']) else min(len(lines),start+160);spans.append((start,end))
 for i,x in enumerate(lines[:350]):
  if casthead.fullmatch(x.strip()):spans.append((i+1,min(len(lines),i+180)))
 if not spans:
  cand=[i for i,x in enumerate(lines[:60]) if (m:=re.match(r'^('+namepat+r'?),\s+(.+)$',x.strip())) and upper(m[1]) and valid(m[1])]
  if len(cand)>=3 and cand[0]<=12:spans.append((0,min(len(lines),cand[-1]+8)))
 result={};excluded=set()
 for start,end in spans:
  seen=0
  for i in range(start,min(end,len(lines))):
   x=lines[i].strip()
   if not x:continue
   if casthead.fullmatch(x):excluded.add(i);continue
   if seen and (len(x)>145 or x.startswith('(') or re.match(r'^(?:Дешава|Догађа|Радња|Место |Мјесто |Доба |Ова је |Скупштина |Соба |Велика |Позорница|Позориште|Глухо доба|ПРВИ ЧИН|ЧИН |I\b)',x,re.I) or heading.fullmatch(x)):break
   if ';' in x and ',' in x:
    left,desc=x.rsplit(',',1);ns=[n.strip() for n in left.split(';') if valid(n.strip()) and upper(n.strip())]
    if len(ns)>=2:
     for n in ns:result.setdefault(key(n),(n,desc.strip(),i))
     excluded.add(i);seen+=1;continue
   m=re.match(r'^('+namepat+r'?)\s*,\s*(.+)$',x)
   if not m:m=re.match(r'^('+namepat+r'?)\s+[-—–]\s+(.+)$',x)
   if not m:m=re.match(r'^('+namepat+r'?)\s{2,}(.+)$',x)
   if m and valid(m[1]) and (upper(m[1]) or spans):
    n,desc=m[1].strip(),m[2].strip()
    # Reject running prose masquerading as a cast line.
    if len(n.split())>6 or n.endswith(('.', '?','!')) or (not upper(n) and not n[0].isupper()): 
     if seen and not re.search(r'[;]',x):break
     continue
    result.setdefault(key(n),(n,desc,i));excluded.add(i);seen+=1;continue
   m=stand.fullmatch(x)
   if m and valid(m[1]) and (upper(m[1]) or m[1][0].isupper()) and len(m[1].split())<=5 and not re.search(r'[.!?]$',m[1]):
    n=m[1].strip();result.setdefault(key(n),(n,'',i));excluded.add(i);seen+=1;continue
   if seen:break
 return result,excluded
# Explicit descriptors only. These nouns identify a family role and/or occupation;
# names alone never assign sex. A masculine occupation is not proof of a male person.
male={'отац','син','брат','муж','стриц','ујак','деда','дјед','зет','удовац','краљ','цар','кнез','момак','дечак','дјечак'}
female={'мајка','мати','кћи','кћер','ћерка','сестра','жена','супруга','супружница','удовица','краљица','царица','кнегиња','девојка','дјевојка','снаха','снаја','тетка','унука','баба','девојчица','дјевојчица'}
job={'капетан','пандур','практикант','шпијун','сељак','сељанка','трговац','трговкиња','слуга','слушкиња','служавка','чиновник','писар','свештеник','учитељ','учитељица','официр','адвокат','лекар','љекар','лекарка','доктор','докторка','калуђер','калуђерица','намесник','баштован','пиљар','певач','певачица','кафеџија','просјак','просјачица','клисар','чивчија','председник','претседник','воденичар','свирач','играчица','врачара','коњушар','ковач','војник','војвода','војвоткиња','поручник','занатлија','шегрт','кувар','куварица','пекар','домаћица','полицајац','судија','министар','сеоски кнез','кмет','чобанин','пастир','пастирка','апотекар','стражар','крчмар','механџија','глумац','глумица','студент','ученик','новинар','радник','радница','трговац','војник','редов','војвода','војводкиња','коњушар','собар','собарица'}
def descriptors(desc):
 # exact inflected descriptor tokens retained; no statistical guess.
 tokens={x.casefold() for x in re.findall(r'[А-Яа-яЉЊЂЋЏЈљњђћџј]+',desc)};mm=male&tokens;ff=female&tokens;return ('male' if mm and not ff else 'female' if ff and not mm else 'unknown',sorted(job&tokens),sorted((male|female)&tokens))
def candidate(line,cast):
 x=line.strip()
 if not x or heading.fullmatch(x):return None
 m=colon.fullmatch(x)
 if m and valid(m[1]):return (m[1].strip(),'colon')
 m=stand.fullmatch(x)
 if m and valid(m[1]):return (m[1].strip(),'stand')
 m=period.fullmatch(x)
 if m and valid(m[1]):return (m[1].strip(),'period')
 return None
rows=[];ledgers={};report=[]
for w in D:
 if not(w.get('parts') or w.get('text')):continue
 file=P('drama')/(w.get('text') or w['id']+'.txt');raw=file.read_bytes();ln=raw.decode('utf8').rstrip().splitlines()
 cast,exclude=cast_parse(ln,w);cand={}
 for i,x in enumerate(ln):
  if i in exclude:continue
  p=candidate(x,cast)
  if p:cand[i]=p
 # Count exact candidate labels, exclude title case prose and uppercase one-off headings
 count=collections.Counter(key(n) for n,k in cand.values() if k=='colon' or upper(n) or key(n) in cast)
 existing=oldrows[w['id']]
 # Cast lines of a genuine cast block can provide descriptors, but do not become speech.
 first_body=max(exclude,default=-1)
 selected=[]
 for i,(n,kind) in cand.items():
  k=key(n)
  if i<=first_body and i in exclude:continue
  if k in cast and i>cast[k][2]:allow=True
  elif k in existing and kind=='colon' and upper(n):allow=True
  elif kind=='colon' and upper(n) and not heading.fullmatch(n):allow=True
  elif kind=='colon' and count[k]>=2 and len(n.split())<=4 and n[0].isupper() and k not in {'како','зашто','шта','да','не','па','је','и','а','онда','тако','овде','тамо','затим','наиме','дакле','види','чекај','онда је','пише','рече','рекох'}:allow=True
  elif w['id']=='exp-548526e58939' and kind=='stand' and k in {'коло','коло поје'}:allow=True
  elif kind=='stand' and upper(n) and count[k]>=2 and len(n.split())<=5:allow=True
  elif kind=='period' and upper(n) and count[k]>=2:allow=True
  else:allow=False
  if not allow:continue
  if i<=first_body and kind!='colon' and k in cast:continue
  if kind=='stand' and i<first_body+1:continue
  selected.append((i,n))
 # Remove standalone cast labels prior to first dialogue (including title page).
 boundaries=set(p[2] for p in w.get('parts',[]) if p[2]>0)|{i for i,x in enumerate(ln) if heading.fullmatch(x.strip())}
 # Merge only exact whitespace variants when an unspaced witnessed spelling exists.
 clean={key(n).replace(' ',''):key(n) for _,n in selected if ' ' not in key(n)}
 nameidx={};names=[];speech=[];counts=collections.defaultdict(list)
 for z,(i,n) in enumerate(selected):
  k=key(n);k=clean.get(k.replace(' ',''),k);k='коло' if w['id']=='exp-548526e58939' and k=='коло поје' else k;idx=nameidx.get(k)
  if idx is None:idx=len(names);nameidx[k]=idx;names.append(next((v for _,v in selected if key(v)==k),n))
  end=selected[z+1][0] if z+1<len(selected) else len(ln)
  for j in range(i+1,end):
   if j in boundaries:end=j;break
  if end<=i:continue
  body=ln[i].strip()[len(n):]+'\n'+'\n'.join(ln[i+1:end])
  speechbody=re.sub(r'\([^()]*\)','',body).strip(' :.—–-\n\t')
  if not re.search(r'[A-Za-zА-Яа-яЉЊЂЋЏЈљњђћџј]',speechbody):continue
  speech.append([i,idx,len(n),end]);counts[k].append(i)
 if not speech:continue
 for k,indices in counts.items():
  name=names[nameidx[k]];desc='';at=None
  if k in cast:desc=cast[k][1];at=cast[k][2]
  else:
   aliases=[(n,d,i) for kk,(n,d,i) in cast.items() if (kk.startswith(k+' ') or kk.endswith(' '+k)) and d]
   if len(aliases)==1:_,desc,at=aliases[0]
   elif k in existing and existing[k][4]:
    evidence=existing[k][4]
    verified=[i for i in exclude if evidence in ln[i] and k.split()[0] in key(ln[i])]
    if len(verified)==1:desc=evidence;at=verified[0]
  g,j,r=descriptors(desc)
  rows.append([w['id'],name,len(indices),indices[0],desc,g,j,r,at])
 ledgers[w['id']]={'file_sha256':hashlib.sha256(raw).hexdigest(),'lines':len(ln),'names':names,'speeches':speech}
 report.append((w['id'],w['title'],len(counts),len(speech),len(cast)))
P('generated').mkdir(exist_ok=True);P('generated/ledger').mkdir(exist_ok=True)
shards={};ledger_files={}
for i,(id,x) in enumerate(ledgers.items()):
 f=f'speech-ledger-{i//8:02}.json';shards.setdefault(f,{})[id]=x;ledger_files[id]=f
for f,x in shards.items():P('generated/'+f).write_text(json.dumps(x,ensure_ascii=False,separators=(',',':')))

P('generated/characters.json').write_text(json.dumps({'scanned':sum(bool(w.get('parts') or w.get('text')) for w in D),'indexed_plays':len(ledgers),'method':'Exact speaker labels; cast descriptions linked to source line where recognized; uncertain roles unassigned.','ledger_files':ledger_files,'rows':rows},ensure_ascii=False,separators=(',',':')))
P('generated/report.json').write_text(json.dumps(report,ensure_ascii=False))
print('plays',len(ledgers),'labels',len(rows),'speeches',sum(len(x['speeches']) for x in ledgers.values()),'gender',collections.Counter(x[5] for x in rows),'cast desc',sum(bool(x[4]) for x in rows))
print('Recovered main:',[x for x in report if x[0] not in {r[0] for r in old['rows']}])
