window.vitaViews=({$,main,works,translations={},e,code,d,t,local,external,menus,genre,title,catalog,uniq,script,active,cy})=>{
const mentions={"bg-18": {"1860": 3, "1858": 5}, "bg-20": {"1809": 3, "1847": 19}, "bg-8": {"1853": 0, "1840": 3, "1842": 3, "1850": 8, "1861": 11}, "bg-9": {"1838": 2, "1844": 2, "1841": 3, "1847": 9, "1848": 10, "1849": 10, "1850": 11}, "bg-4": {"1865": 4, "1859": 5, "1857": 7, "1837": 11}, "bg-1": {"1834": 0, "1861": 4, "1842": 8, "1856": 9, "1860": 11, "1858": 15, "1859": 16, "1862": 18, "1851": 19, "1857": 20}, "bg-6": {"1886": 1, "1854": 26}, "bg-16": {"1901": 0, "1869": 3, "1870": 3}, "bg-7": {"1855": 0, "1854": 1, "1856": 6, "1858": 7, "1859": 7, "1862": 9}, "bg-21": {"1872": 3}, "bg-5": {"1806": 0, "1867": 0}, "bg-13": {"1862": 0}, "bg-19": {"1834": 1, "1838": 13, "1839": 14, "1840": 15, "1843": 16, "1844": 16}, "bg-2": {"1847": 12}, "bg-3": {}, "bg-15": {}, "bg-17": {"1848": 21}, "bg-14": {"1869": 2, "1874": 3, "1876": 4, "1880": 4}, "bg-12": {"1848": 28, "1811": 55, "1862": 75, "1828": 76, "1903": 79, "1904": 79, "1866": 86, "1876": 101, "1860": 108, "1857": 122, "1840": 122, "1858": 122, "1842": 158}, "bg-11": {"1851": 2, "1852": 3}, "bg-10": {"1856": 0, "1857": 13, "1858": 13, "1859": 13, "1860": 15, "1861": 17}};
const portraits={
 "Милан Јовановић Морски":["/autori/art/portraits/milan-jovanovic-morski.webp", "https://commons.wikimedia.org/wiki/File:%D0%9C.Jovanovi%C4%87_Morski_(2).jpg", "Историјски портрет Милана Јовановића Морског (1834–1896); Архив САНУ, сигн. F-223-2. Јавни домен.", "Historical portrait of Milan Jovanović Morski (1834–1896); Serbian Academy of Sciences and Arts Archive, F-223-2. Public domain.", 35],
 "Марко Миљанов":["/autori/art/portraits/marko-miljanov.webp", "https://commons.wikimedia.org/wiki/File:Marko_Miljanov.pdf", "Непознати аутор; Знаменити Срби XIX века II, 1903; Завичајно одељење Библиотеке града Београда. Јавни домен.", "Unknown artist; Prominent Serbs of the 19th Century II, 1903; Belgrade City Library, Local History Department. Public domain.", 35],
 "Јоаким Вујић":["/autori/art/portraits/joakim-vujic.webp", "https://commons.wikimedia.org/wiki/File:Joakim_Vuji%C4%87.pdf", "Непознати аутор; Знаменити Срби XIX века I, 1901; Завичајно одељење Библиотеке града Београда. Јавни домен.", "Unknown artist; Prominent Serbs of the 19th Century I, 1901; Belgrade City Library, Local History Department. Public domain.", 35],
 'Јелена Ј. Димитријевић':['/poesia/art/portraits/jelena-dimitrijevic.webp','https://www.digitalna.nb.rs/view/URN:NB:RS:ND_E4347708DEAA2A8DFA8B3720EDFF739D','Народна библиотека Србије · COBISS-SR 83710476 · PDM','National Library of Serbia · COBISS-SR 83710476 · PDM',28],
 'Станоје Станојевић':['/theoria/art/authors/stanoje-stanojevic.jpg','Станоје_Станојевић.jpg','Дезидер Вајда, 1902.','Dezider Vajda, 1902',26],
 'Вук Стефановић Караџић':['/theoria/art/authors/vuk-stefanovic-karadzic.jpg','Vuk_Karadžić,_Aksentije_Marodić_(1863).jpg','Аксентије Мародић, 1863.','Aksentije Marodić, 1863',26],
 'Милан Ђ. Милићевић':['/theoria/art/authors/milan-dj-milicevic.jpg','Stevan_Todorović_-_Portrait_of_Milan_Đ._Milićević,_1866.jpg','Стеван Тодоровић, 1866.','Stevan Todorović, 1866',26],
 'Бранислав Петронијевић':['/theoria/art/authors/branislav-petronijevic.jpg','Uroš_Predić_-_Portret_Brane_Petronijevića,_1911.jpg','Урош Предић, 1911.','Uroš Predić, 1911',26],
 'Драгољуб М. Павловић':['/theoria/art/authors/dragoljub-pavlovic.jpg','Dragoljub_Pavlović.jpg','Историјска фотографија','Historical photograph',20],
 'Љубомир Недић':['/theoria/art/authors/ljubomir-nedic.jpg','Ljubomir_Nedić.jpg','Историјска фотографија, око 1880.','Historical photograph, ca. 1880',25],
 'Доситеј Обрадовић':['/theoria/art/authors/dositej-obradovic.jpg','Dositej_Obradovic_(cropped).jpg','Анастас Јовановић · литографија, 1852.','Anastas Jovanović · lithograph, 1852',23],
 'Бранислав Нушић':['nusic.webp','Branislav_Nušić.jpg','Милан Јовановић · фотографија','Milan Jovanović · photograph',36],
 'Јован Дучић':['/theoria/art/authors/jovan-ducic.jpg','Bosanska_vila_-_Jovan_Ducic_(cropped).jpg','Босанска вила · бр. 20, 1900.','Bosanska vila · no. 20, 1900',26],
 'Матија Ненадовић':['nenadovic.webp','Portrait_of_Prota_Mateja_Nenadović_(Uroš_Knežević,_1852).jpg','Урош Кнежевић · портрет, 1852.','Uroš Knežević · portrait, 1852',19],
 "Радоје Домановић":["/acta/art/portraits/radoje-domanovic.jpg", "https://commons.wikimedia.org/wiki/File:Radoje_Domanovic.PNG", "Непознати фотограф; портретна разгледница, Београд, око 1910, издање Књижаре Светислава Б. Цвијановића, колекција Милоша Јуришића (МПУ, изложба Разгледнице у Србији 1895–1914). Јавни домен; идентичан снимак и штампани потпис.", "Unknown photographer; portrait postcard, Belgrade, c. 1910, published by Svetislav B. Cvijanović, Miloš Jurišić collection (Museum of Applied Art, postcards 1895–1914). Public domain.", 39]
};
const names=uniq(works.map(w=>w.author)),by=a=>works.filter(w=>w.author===a);
function pic(a,full=false){
 const p=portraits[a];
 return p?'<img loading="lazy" alt="'+(full?d(a):'')+'" src="'+p[0]+'" style="--focus:'+p[4]+'%">':''
}
const source=a=>external(/^https:\/\//.test(portraits[a][1])?portraits[a][1]:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(portraits[a][1]),t(...portraits[a].slice(2))+' ↗');
const labels={'Алпи':[22,66],'Крф':[132,153],'Делфи':[193,189],'Лајпциг':[127,25],'Беч':[80,52],'Пешта':[205,51],'Београд':[231,83],'Бранковина':[88,86],'Ниш':[250,109],'Призрен':[98,116],'Скопље':[205,150],'Рим':[37,145],'Каиро':[206,253],'Јерусалим':[288,193]};
const locations={'Алпи':[7.80,46.70],'Крф':[19.92,39.62],'Делфи':[22.50,38.48],
 'Лајпциг':[12.37,51.34],'Пешта':[19.06,47.5],'Беч':[16.37,48.21],'Бранковина':[19.89,44.35],'Београд':[20.46,44.81],'Ниш':[21.9,43.32],'Призрен':[20.74,42.21],'Скопље':[21.43,41.99],'Рим':[12.49,41.9],'Каиро':[31.24,30.04],'Јерусалим':[35.22,31.78]
};
const refs=[];
function add(id,place,kind,years,para){
 const w=works.find(w=>w.id===id);if(w)refs.push({w,place,kind,years,para})
}
add('zivot','Лајпциг','edition',[1783,1789]);
add('memoari','Бранковина','birth',[1777],5);
add('dnevnik','Пешта','entry',[1814],5);
add('dnevnik','Беч','entry',[1814,1815],8);
add('vita-acta-godisnjica-1893-13-309-stankovic','Призрен','mention',[1871],8);
for(const [p,i] of [['Ниш',80],['Призрен',1118],['Скопље',187],['Београд',95]])add('1915',p,'war',[1915],i);
for(const w of works){
 if(w.genre==='Путопис'&&locations[w.place])add(w.id,w.place,'travel-edition',[+w.year],w.id==='palestina'?1:w.id==='rim'?2:0);
 if(mentions[w.id])add(w.id,w.place,'mention',Object.keys(mentions[w.id]).map(Number))
}
const kind=k=>t(...({edition:['Издање','Publication'],'travel-edition':['Описано место · година издања','Place described · publication year'],birth:['Рођење','Birth'],entry:['Дневнички запис','Diary entry'],war:['Ратни догађаји','Wartime account'],mention:['Године у тексту','Years mentioned'],writing:['Писање','Writing'],unknown:['Без датума','Undated']})[k]);
const linked=w=>uniq(refs.filter(r=>r.w===w).map(r=>r.place));
const placeLink=p=>local('mesto/'+code(p),d(p));
function links(w){return linked(w).length?'<br>'+menus().mesta+' · '+linked(w).map(placeLink).join(' · '):''}
function cover(list,h){
 const a=names.find(n=>d(n)===h);if(h&&!a)return title(h);
 const people=a?[a]:['Матија Ненадовић','Бранислав Нушић','Јован Дучић'],ids=new Set(list.map(w=>w.id));
 const actualPlaces=new Set(placeData.records.filter(r=>ids.has(r.id)).map(r=>r.place)).size;
 const english=list.filter(w=>coverage[w.id]?.english_complete||(!coverage[w.id]&&translations[w.id]?.status==='complete'&&w.original_language!=='en')).length;
 const stat=(n,s,en,href)=>'<a class="corpus-stat-card" href="'+href+'"><strong>'+n+'</strong><span>'+t(s,en)+'</span></a>';
 return '<section class="vcover '+(a?'single':'')+'"><div><h1>'+(h||'Vita')+'</h1>'+(a?'<p>'+uniq(list.map(w=>w.genre)).map(genre).join(' · ')+'</p>':'')+'<div class="vita-stat-grid">'+stat(list.length,'Дела','Works','#dela')+stat(uniq(list.map(w=>w.author)).length,'Писци','Authors','#pisci')+stat(actualPlaces,'Места','Places','#mesta')+stat(english,'Енглески преводи','English translations','#dela')+'</div></div><div class="strip">'+people.map(n=>'<a href="#'+(a?'o':'pisac/'+code(n))+'" aria-label="'+d(n)+'">'+pic(n)+'</a>').join('')+'</div></section>'+(a?'<section data-vita-life-timeline="'+e(a)+'"></section>':'')
}
function card(w,note='',para){
 return '<div class="vcard" data-sl-availability="'+(w.bibliography_only?'bibliographic':(w.parts||w.text||w.local_tei||w.text_files?.length)?'local':w.source_url?'external':'bibliographic')+'"><div class="vbody"><small>'+genre(w.genre)+(w.year?' · '+d(w.year):'')+(w.original_language==='en'?' · '+t('Енглески изворник','English original'):translations[w.id]?.shared_section==='acta'?' · '+t('ЕН · у Acta','EN · in Acta'):translations[w.id]?' · '+t('ЕН · машински превод','EN · machine translation'):w.related_translation?' · '+t('ЕН · у Теорији','EN · in Theoria'):'')+(w.ocr_status?' · OCR':'')+'</small><h3>'+local('delo/'+code(w.id)+(para==null?'':'/p'+para),d(w.title),'openwork')+'</h3>'+local('pisac/'+code(w.author),d(w.author),'va')+(w.collection?'<small>'+d(w.collection)+'</small>':'')+(note?'<div class="context">'+note+'</div>':'')+'</div><div class="vbase">'+(linked(w).map(placeLink).join(' · ')||'')+'<small>'+w.words.toLocaleString('sr-Latn')+' '+t('речи','words')+'</small></div></div>'
}
function eventCard(w,note,para){
 const href='delo/'+code(w.id)+(para==null?'':'/p'+para);
 return '<div class="vcard event-card"><div class="vbody"><h3 class="event-title">'+note+'</h3></div><div class="vbase event-source"><small>'+local(href,d(w.title),'openwork')+'<span class="event-author"> · '+d(w.author)+'</span></small></div></div>'
}
function cards(ws){return '<div class="vcards">'+ws.map(w=>card(w)).join('')+'</div>'}
function authors(){
 main.innerHTML=title(menus().pisci)+'<div class="vcards">'+names.map(a=>local('pisac/'+code(a),pic(a)+'<div class="vbody"><small>'+menus().dela+' · '+by(a).length+'</small><h3>'+d(a)+'</h3>'+uniq(by(a).map(w=>w.genre)).map(genre).join(' · ')+'</div>','vcard author')).join('')+'</div>'
}
function art(){}
const contextUrl=(w,x)=>'/vita/?lang='+encodeURIComponent(document.documentElement.lang)+'&vita-place='+encodeURIComponent(x.match)+'#delo/'+code(w.id)+'/p'+x.para;
function contextCard(r){const w=works.find(w=>w.id===r.id);if(!w)return '';return r.examples.map(x=>{let body=d(x.excerpt.slice(0,x.start))+'<mark>'+d(x.excerpt.slice(x.start,x.start+x.length))+'</mark>'+d(x.excerpt.slice(x.start+x.length));return '<a class="vcard map-context-card" href="'+e(contextUrl(w,x))+'" target="_blank" rel="noopener"><div class="vbody"><blockquote>'+(x.trim_start?'…':'')+body+(x.trim_end?'…':'')+'</blockquote><small>'+d(w.title)+' · '+d(w.author)+' · '+t('Пасус','Paragraph')+' '+(x.para+1)+'</small><small>'+t('Помен у тексту','Textual mention')+(r.publication_years.length?' · '+t('Издање','Publication')+' '+r.publication_years.join(', '):'')+'</small></div></a>'}).join('')}
async function place(p,token){await ready();if(!active(token))return;const rows=placeData.records.filter(r=>r.place===p);main.innerHTML='<a href="#mesta">← '+menus().mesta+'</a>'+title(d(p))+'<div class="vcards">'+rows.map(contextCard).join('')+'</div>'}
const data=async path=>{const r=await fetch(path,{cache:'no-cache'});if(!r.ok)throw Error(path);return r.json()};
async function map(token){
 const [land]=await Promise.all([data('/epistulae/data/land.json'),ready()]);if(!active(token))return;
 const all=placeData.records.flatMap(r=>r.publication_years),min=Math.min(...all),max=Math.max(...all),places=placeData.places;
 if(!places.length){main.innerHTML=title(menus().mesta)+'<p role="alert">'+t('Регистар места није учитан.','Place index unavailable.')+'</p>';return}
 const bounds=(world)=>world?'0 0 1080 540':'465 70 255 160';let world=false,selected='';
 main.innerHTML=title(menus().mesta)+'<section class="ranges">'+[['start',t('Издања од','Publications from'),min],['end',t('до','to'),max]].map(([id,label,n])=>'<label>'+label+' <output for="'+id+'">'+n+'</output><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" value="'+n+'"></label>').join('')+'<button id="reset">'+t('Поништи','Reset')+'</button></section><div class="tools map-mode"><button data-view="region" aria-pressed="true">'+t('Европа и Средоземље','Europe and Mediterranean')+'</button><button data-view="world" aria-pressed="false">'+t('Свет','World')+'</button></div><div id="atlas"><div><div class="geo"><svg id="vita-map" viewBox="'+bounds(false)+'" role="img" aria-label="'+t('Мапа места поменутих у текстовима','Map of places mentioned in texts')+'"><path fill="#f8f3e5" stroke="#adab9f" stroke-width=".24" d="'+land.land.join(' ')+'"/><g id="map-pins"></g></svg></div><p class="subtle">'+t('Помен места не значи да га је аутор посетио. Распон се односи на године објављивања, не путовања.','A place mention does not establish that the author visited it. The range refers to publication, not travel dates.')+'</p><small>'+external(land.source_url,'Natural Earth · 1:110m')+'</small></div><aside id="panel" aria-live="polite"></aside></div><div class="map-place-list" id="places"></div>';
 const lo=$('#start'),hi=$('#end'),xy=p=>[3*(p.lon+180),3*(90-p.lat)],region=p=>{const [x,y]=xy(p);return x>=465&&x<=720&&y>=70&&y<=230};
 function draw(ev){if(+lo.value>+hi.value){if(ev?.target===lo)hi.value=lo.value;else lo.value=hi.value}for(const x of [lo,hi])x.previousElementSibling.value=x.value;
 const full=+lo.value===min&&+hi.value===max,rows=placeData.records.filter(r=>full||r.publication_years.some(y=>y>=+lo.value&&y<=+hi.value)),at=p=>rows.filter(r=>r.place===p),ps=places.filter(p=>at(p.sr).length);if(selected&&!ps.some(p=>p.sr===selected))selected='';
 $('#vita-map').setAttribute('viewBox',bounds(world));
 const gap=world?16:8.4,rad=world?5:1.8,points=ps.filter(p=>world||region(p)).map(p=>{const [ox,oy]=xy(p);return {p,ox,oy,x:ox,y:oy}}),limit=world?[8,1072,8,532]:[469,716,74,226];
 for(let step=0;step<120;step++){for(const a of points){a.x+=(a.ox-a.x)*.035;a.y+=(a.oy-a.y)*.035}for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){const a=points[i],b=points[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=gap)continue;if(d<.0001){dx=(j-i)%2?1:-1;dy=1;d=Math.hypot(dx,dy)}const push=(gap-d)*.55;a.x-=dx/d*push;a.y-=dy/d*push;b.x+=dx/d*push;b.y+=dy/d*push}for(const a of points){a.x=Math.max(limit[0],Math.min(limit[1],a.x));a.y=Math.max(limit[2],Math.min(limit[3],a.y))}}
 $('#map-pins').innerHTML=points.map(({p,x,y,ox,oy})=>{const a=p.sr===selected;return '<g class="vita-map-point" data-p="'+e(p.sr)+'" role="button" tabindex="0" aria-label="'+d(p.sr)+'" aria-pressed="'+a+'"><title>'+d(p.sr)+' · '+at(p.sr).length+'</title>'+(Math.hypot(x-ox,y-oy)>.6?'<line x1="'+ox+'" y1="'+oy+'" x2="'+x+'" y2="'+y+'" stroke="#75728d" stroke-width=".5" pointer-events="none"/><circle cx="'+ox+'" cy="'+oy+'" r=".45" fill="#52508c" pointer-events="none"/>':'')+'<circle cx="'+x+'" cy="'+y+'" r="'+(rad+1.5)+'" fill="transparent"/><circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="'+(a?'#a24c3b':'#52508c')+'" stroke="#fff" stroke-width=".6"/>'+(a?'<text x="'+(x+4)+'" y="'+(y-4)+'" font-size="'+(world?12:5)+'" fill="#292324" pointer-events="none">'+d(p.sr)+'</text>':'')+'</g>'}).join('');
 const buttons=ps.map(p=>'<button class="vplace" data-p="'+e(p.sr)+'" aria-pressed="'+(selected===p.sr)+'">'+d(p.sr)+' <small>'+at(p.sr).length+'</small></button>').join('');
 $('#places').innerHTML=buttons;const p=ps.find(x=>x.sr===selected);$('#panel').innerHTML=p?'<div class="map-context-head"><button id="back">← '+menus().mesta+'</button><h2>'+d(p.sr)+'</h2><small>'+at(p.sr).length+' '+t('дела','works')+' · '+external(p.coordinate_source,t('Извор координата','Coordinate source'))+'</small></div>'+at(p.sr).map(contextCard).join(''):'<div class="map-context-head"><h2>'+menus().mesta+'</h2><p>'+ps.length+' '+t('места','places')+'</p>'+buttons+'</div>';
 $('#panel').classList.toggle('vita-place-open',!!p);if($('#back'))$('#back').onclick=()=>{selected='';draw()};$('#panel').onkeydown=ev=>{if(ev.key==='Escape'&&selected){selected='';draw();$('#vita-map')?.focus({preventScroll:true})}};$('#panel').scrollTop=0;
 }
 function choose(ev){const b=ev.target.closest('[data-p]');if(!b)return;selected=b.dataset.p;const p=places.find(x=>x.sr===selected);if(p&&!region(p))world=true;main.querySelectorAll('[data-view]').forEach(x=>x.setAttribute('aria-pressed',String((x.dataset.view==='world')===world)));draw();$('#back')?.focus({preventScroll:true})}
 $('#atlas').onclick=$('#places').onclick=choose;$('#vita-map').onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();choose(ev)}};lo.oninput=hi.oninput=draw;$('#reset').onclick=()=>{lo.value=min;hi.value=max;selected='';world=false;main.querySelectorAll('[data-view]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.view==='region')));draw()};main.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{world=b.dataset.view==='world';main.querySelectorAll('[data-view]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw()});draw()
}
function historyLabel(ev){
 if(!cy())return d(t(ev.event_sr,ev.event_en));
 const latin='abcčćdđefghijklmnoprsštu v zž'.replaceAll(' ','');
 const chars=Object.fromEntries([...latin].map((x,i)=>[x,'абцчћдђефгхијклмнопрсштувзж'[i]]));
 return e(ev.event_sr.replace(/dž|lj|nj|[a-zšđčćž]/gi,x=>{
  const v=({dž:'џ',lj:'љ',nj:'њ',...chars})[x.toLowerCase()]||x;
  return x[0]===x[0].toUpperCase()?v.toUpperCase():v
 }))
}
let letters=[],documented=[],lifeEvents=[],placeData={places:[],records:[],scope:{}},coverage={},correspondence={authors:{},persons:{},relations:{}};
let fetching=null;
const ready=async()=>{if(fetching)return fetching;fetching=Promise.all([data('letters-index.json?v=1'),data('events.json?v=4acta'),data('correspondence-index.json?v=1').catch(()=>null),data('life-events.json?v=20261228-2').catch(()=>[]),data('place-contexts.json?v=20261228-1').catch(()=>({places:[],records:[],scope:{}})),data('coverage.json?v=20261228-1').catch(()=>({records:{}}))]).then(([l,r,c,lif,pl,cov])=>{letters=l;documented=r;lifeEvents=lif;placeData=pl;coverage=cov.records||{};if(c)correspondence=c;return letters}).catch(err=>{fetching=null;console.error('Vita indexes unavailable',err);return []});return fetching};
const letterFind=(author,y)=>letters.filter(r=>r[1]===author&&String(r[3]||'').startsWith(String(y)));
const letterButton=(w,y)=>letterFind(w.author,y).length?'<button class="epistle-marker" data-letter-author="'+e(w.author)+'" data-letter-year="'+y+'" title="'+t('Писма аутора из исте године','Letters sent by the author in the same year')+'" aria-label="'+t('Писма аутора из исте године','Letters sent by the author in the same year')+'">✎ <span>'+letterFind(w.author,y).length+'</span></button>':'';
function lettersPanel(author,y){let panel=document.querySelector('#vita-letter-panel');if(!panel){panel=document.createElement('aside');panel.id='vita-letter-panel';document.body.append(panel)}panel.hidden=false;document.body.classList.add('vita-letter-open');const list=letterFind(author,y);panel.innerHTML='<div class="side-head"><div><small>Epistulae</small><h2>'+d(author)+' · '+y+'</h2></div><button id="letter-close" aria-label="'+t('Затвори писма','Close letters')+'">×</button></div><p>'+t('Писма послата исте године. Ово је временска веза, не доказ да се писмо односи на описани догађај.','Letters sent in the same year. This is a temporal connection, not proof that the letter relates to the described event.')+'</p>'+list.map(r=>'<a class="vita-letter-card" href="/epistulae/?lang='+document.documentElement.lang+'#letter/'+code(r[0])+'" target="_blank" rel="noopener"><strong>'+d(t(r[2]||'Прималац неутврђен',r[6]||r[2]||'Recipient unknown'))+'</strong><small>'+d(r[3]||'')+(r[4]?' · '+d(t(r[4],r[7]||r[4])):'')+'</small><p>'+d(t(r[5]||'Почетак писма није доступан.',r[8]||r[5]||'Letter incipit not available.'))+'</p></a>').join('');$('#letter-close').onclick=()=>{panel.hidden=true;document.body.classList.remove('vita-letter-open')};panel.scrollTop=0;$('#letter-close').focus({preventScroll:true})}
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!$('#vita-letter-panel')?.hidden)$('#letter-close')?.click()});
main.addEventListener('click',ev=>{const b=ev.target.closest('[data-letter-author]');if(b){ev.preventDefault();lettersPanel(b.dataset.letterAuthor,+b.dataset.letterYear)}});
window.addEventListener('hashchange',()=>{const p=$('#vita-letter-panel');if(p)p.hidden=true;document.body.classList.remove('vita-letter-open')});
function correspondenceLink(params){return '/epistulae/?lang='+encodeURIComponent(document.documentElement.lang)+'#letters?'+new URLSearchParams(params)}
function purpleNote(label,body,params,renderText){
 return '<span class="cross-correspondence-note"><button type="button" class="cross-correspondence-trigger" aria-expanded="false">'+renderText(label)+'</button><span class="cross-correspondence-popup"><span>'+body+'</span> <a href="'+e(correspondenceLink(params))+'" target="_blank" rel="noopener">Epistulae ↗</a></span></span>'
}
function annotateCorrespondence(w,text,renderText){
 const a=correspondence.authors[w.author],rel=correspondence.relations[a];if(!rel)return renderText(text);
 const hits=[],add=(start,end,body,params)=>hits.push({start,end,body,params});
 const escapeRx=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 for(const [person,pair] of Object.entries(rel.partners||{})){
  if(!pair.sent)continue; const profile=correspondence.persons[person];if(!profile)continue;
  for(const alias of profile.aliases||[]){
   const rx=new RegExp('(?<![\\p{L}])'+escapeRx(alias)+'(?![\\p{L}])','giu');
   for(const m of text.matchAll(rx))add(m.index,m.index+m[0].length,t('Аутор дела је овој личности слао писма. У Epistulae су доступна писма тог смера.','The author sent letters to this person. Epistulae lists letters in that direction.'),{sender:a,recipient:person});
  }
 }
 const yr=/(?<![\p{L}\d])((?:1[5-9]|20)\d{2})(?:\s*\.?\s*(?:[-–—]|до|to)\s*((?:1[5-9]|20)\d{2}))?(?![\p{L}\d])/giu;
 for(const m of text.matchAll(yr)){
  const first=+m[1],last=m[2]?+m[2]:first;if(last<first)continue;
  if(!Object.entries(rel.years||{}).some(([y,n])=>+y>=first&&+y<=last&&n>0))continue;
  add(m.index,m.index+m[0].length,t('Аутор је у овом временском распону слао писма. Временска веза не доказује да писма описују исти догађај.','The author sent letters during this period. A temporal connection does not imply the letters describe the same event.'),{sender:a,from:first,to:last});
 }
 hits.sort((a,b)=>a.start-b.start||b.end-a.end);let out='',at=0;
 for(const h of hits){if(h.start<at)continue;out+=renderText(text.slice(at,h.start))+purpleNote(text.slice(h.start,h.end),h.body,h.params,renderText);at=h.end}return out+renderText(text.slice(at))
}
main.addEventListener('click',ev=>{const button=ev.target.closest('.cross-correspondence-trigger');if(!button)return;const isOpen=button.getAttribute('aria-expanded')==='true';main.querySelectorAll('.cross-correspondence-trigger[aria-expanded="true"]').forEach(x=>x.setAttribute('aria-expanded','false'));button.setAttribute('aria-expanded',String(!isOpen))});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')main.querySelectorAll('.cross-correspondence-trigger[aria-expanded="true"]').forEach(x=>x.setAttribute('aria-expanded','false'))});

async function timeline(token){
 const [base,newHistory]=await Promise.all([data('/theoria/corpus/historical-events.json').catch(()=>[]),data('history.json?v=3'),ready()]);if(!active(token))return;const events=[...base,...newHistory.filter(x=>!base.some(y=>x.year===y.year&&x.scope===y.scope))];
 main.innerHTML=title(menus().hronologija)+'<div class="tools"><button data-axis="publication" aria-pressed="true">'+t('Објављивање дела','Publication')+'</button><button data-axis="auto" aria-pressed="false">'+t('Догађаји у аутобиографијама','Events in autobiographies')+'</button><button data-axis="bio" aria-pressed="false">'+t('Догађаји у биографијама','Events in biographies')+'</button></div><div id="years"></div><p class="vita-dictated-description">'+t('Откријте хронологије објављивања дела, као и биографских и аутобиографских података наведених у њима.','Discover chronologies of the publication of works and the biographical and autobiographical information recorded in them.')+'</p>';
 const ranges=s=>[...new Set((String(s||'').match(/\b(?:1[0-9]{3}|20\d{2})\b/g)||[]).map(Number))];let mode='publication';const autobiog=g=>/Аутобиограф|аутобиограф|Мемоари|Дневник|Успомене/.test(g||'');const biog=g=>/Биограф|биограф/.test(g||'')&&!autobiog(g);
 function draw(){const groups=new Map(),push=(y,w,note,para,x)=>{if(!groups.has(y))groups.set(y,[]);if(!groups.get(y).some(r=>r.w.id===w.id&&r.para===para))groups.get(y).push({w,note,para,x})};
 for(const w of works){if(mode==='publication'){let ys=ranges(w.year);if(ys.length)ys.forEach(y=>push(y,w,kind('edition'),null,null));else push(0,w,t('Датум објављивања није утврђен','Publication date undetermined'),null,null);continue}
 const current=mode==='auto'?[...lifeEvents.filter(x=>x.id===w.id),...documented.filter(x=>x.id===w.id&&autobiog(w.genre))]:documented.filter(x=>x.id===w.id&&biog(w.genre));for(const x of current)push(x.year,w,d(t(x.label_sr,x.label_en))+(x.certainty==='approximate'?' · '+t('приближно','approximate'):''),x.para,x);}
 $('#years').innerHTML=[...groups].sort(([a],[b])=>(a||Infinity)-(b||Infinity)).map(([y,rs])=>{const known=events.filter(x=>x.year===y),context=['sr','world'].map(scope=>known.filter(x=>x.scope===scope).map(x=>'<p class="history">'+(scope==='sr'?'<img src="/theoria/art/icons/serbia.svg" alt="Serbia">':'🌍')+' '+external(x.source_url,historyLabel(x))+'</p>').join('')).join('');
 return '<section class="ty"><div><h3>'+(y?y+'.':t('Датум није утврђен','Date undetermined'))+'</h3>'+context+'</div><div class="vcards">'+rs.map(({w,note,para,x})=>'<div class="timeline-card">'+(mode==='publication'?card(w,note,para):eventCard(w,note,para))+(x?.evidence?'<small class="vita-event-evidence">'+e(x.evidence)+'</small>':'')+(y?letterButton(w,y):'')+'</div>').join('')+'</div></section>'}).join('')||'<p>'+t('Нема документованих догађаја.','No documented events.')+'</p>'}
 main.querySelectorAll('[data-axis]').forEach(b=>b.onclick=()=>{mode=b.dataset.axis;main.querySelectorAll('[data-axis]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw()});draw()
}
return {authors,cover,art,place,links,cards,map,timeline,ready,annotateCorrespondence}
};
