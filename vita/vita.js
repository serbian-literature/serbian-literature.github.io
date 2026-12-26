window.vitaViews=({$,main,works,e,code,d,t,local,external,menus,genre,title,catalog,uniq,script,active,cy})=>{
const mentions={"bg-18": {"1860": 3, "1858": 5}, "bg-20": {"1809": 3, "1847": 19}, "bg-8": {"1853": 0, "1840": 3, "1842": 3, "1850": 8, "1861": 11}, "bg-9": {"1838": 2, "1844": 2, "1841": 3, "1847": 9, "1848": 10, "1849": 10, "1850": 11}, "bg-4": {"1865": 4, "1859": 5, "1857": 7, "1837": 11}, "bg-1": {"1834": 0, "1861": 4, "1842": 8, "1856": 9, "1860": 11, "1858": 15, "1859": 16, "1862": 18, "1851": 19, "1857": 20}, "bg-6": {"1886": 1, "1854": 26}, "bg-16": {"1901": 0, "1869": 3, "1870": 3}, "bg-7": {"1855": 0, "1854": 1, "1856": 6, "1858": 7, "1859": 7, "1862": 9}, "bg-21": {"1872": 3}, "bg-5": {"1806": 0, "1867": 0}, "bg-13": {"1862": 0}, "bg-19": {"1834": 1, "1838": 13, "1839": 14, "1840": 15, "1843": 16, "1844": 16}, "bg-2": {"1847": 12}, "bg-3": {}, "bg-15": {}, "bg-17": {"1848": 21}, "bg-14": {"1869": 2, "1874": 3, "1876": 4, "1880": 4}, "bg-12": {"1848": 28, "1811": 55, "1862": 75, "1828": 76, "1903": 79, "1904": 79, "1866": 86, "1876": 101, "1860": 108, "1857": 122, "1840": 122, "1858": 122, "1842": 158}, "bg-11": {"1851": 2, "1852": 3}, "bg-10": {"1856": 0, "1857": 13, "1858": 13, "1859": 13, "1860": 15, "1861": 17}};
const portraits={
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
 'Радоје Домановић':['domanovic.webp','Radoje_Domanovic.PNG','Непознати аутор · фотографија','Unknown photographer · photograph',39]
};
const names=uniq(works.map(w=>w.author)),by=a=>works.filter(w=>w.author===a);
function pic(a,full=false){
 const p=portraits[a];
 return p?'<img loading="lazy" alt="'+(full?d(a):'')+'" src="'+p[0]+'" style="--focus:'+p[4]+'%">':''
}
const source=a=>external('https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(portraits[a][1]),t(...portraits[a].slice(2))+' ↗');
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
 const a=names.find(n=>d(n)===h);
 if(h&&!a)return title(h);
 const people=a?[a]:['Матија Ненадовић','Бранислав Нушић','Јован Дучић'];
 return '<section class="vcover '+(a?'single':'')+'"><div><div class="tag">'+(a?menus().pisci:t('Дигитална читаоница','Digital reading room'))+'</div><h1>'+(h||t('Мемоарска, биографска и путописна проза','Life writing, biography and travel'))+'</h1><p>'+(a?uniq(list.map(w=>w.genre)).map(genre).join(' · '):t('Аутобиографије, мемоари, дневници, путописи, градске хронике и биографски портрети.','Autobiographies, memoirs, diaries, travel writing, urban chronicles and biographical portraits.'))+'</p>'+(!a?'<p class="context">'+t('Појединачни насловљени биографски портрети из збирки рачунају се као текстови, не као засебне књиге.','Individually titled biographical portraits from collections count as texts, not separate books.')+'</p>':'')+'<div class="stats">'+[['dela',list.length],...a?[]:[['pisci',names.length]],['mesta',uniq(list.flatMap(linked)).length]].map(([r,n])=>'<a href="#'+r+'">'+menus()[r]+' <strong>'+n+'</strong></a>').join('')+'</div></div><div class="strip">'+people.map(n=>'<a href="#'+(a?'o':'pisac/'+code(n))+'" aria-label="'+d(n)+'">'+pic(n)+'</a>').join('')+'</div></section>'
}
function card(w,note='',para){
 return '<div class="vcard"><div class="vbody"><small>'+genre(w.genre)+(w.year?' · '+d(w.year):'')+'</small><h3>'+local('delo/'+code(w.id)+(para==null?'':'/p'+para),d(w.title),'openwork')+'</h3>'+local('pisac/'+code(w.author),d(w.author),'va')+(w.collection?'<small>'+d(w.collection)+'</small>':'')+(note?'<div class="context">'+note+'</div>':'')+'</div><div class="vbase">'+(linked(w).map(placeLink).join(' · ')||'')+'<small>'+w.words.toLocaleString('sr-Latn')+' '+t('речи','words')+'</small></div></div>'
}
function cards(ws){return '<div class="vcards">'+ws.map(w=>card(w)).join('')+'</div>'}
function authors(){
 main.innerHTML=title(menus().pisci)+'<div class="vcards">'+names.map(a=>local('pisac/'+code(a),pic(a)+'<div class="vbody"><small>'+menus().dela+' · '+by(a).length+'</small><h3>'+d(a)+'</h3>'+uniq(by(a).map(w=>w.genre)).map(genre).join(' · ')+'</div>','vcard author')).join('')+'</div>'
}
function art(){
 main.insertAdjacentHTML('beforeend','<section id="art"><h2>'+t('Сликарство и фотографија','Painting and photography')+'</h2><p>'+t('На насловној страници и картицама приказани су детаљи портрета писаца. Изворне слике и подаци о ауторству доступни су преко потписа испод сваког портрета.','The cover and cards use details from portraits of the authors. Follow each credit to see the original and its attribution.')+'</p><div class="gallery">'+names.filter(a=>portraits[a]).map(a=>'<figure>'+pic(a,true)+'<figcaption>'+d(a)+'<br>'+source(a)+'</figcaption></figure>').join('')+'</div></section>')
}
function record(r){
 const y=r.years,txt=y.length?kind(r.kind)+' · '+y.join(', '):kind('unknown');
 return card(r.w,txt,r.para??mentions[r.w.id]?.[y[0]])
}
function place(p){
 const rows=refs.filter(r=>r.place===p);
 main.innerHTML='<a href="#mesta">← '+menus().mesta+'</a>'+title(d(p))+'<div class="vcards">'+rows.map(record).join('')+'</div>'
}
const data=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path);return r.json()};
async function map(token){
 const land=await data('/epistulae/data/land.json');if(!active(token))return;
 const all=refs.flatMap(r=>r.years),min=Math.min(...all),max=Math.max(...all);
 main.innerHTML=title(menus().mesta)+'<p>'+t('Места из записа и издања. Распон година обухвата и помене у београдским хроникама. Изаберите тачку за повезане одломке.','Places in the texts and editions. Dates include years mentioned in the Belgrade chronicles. Select a point for related passages.')+'</p><section class="ranges">'+[['start',t('Од','From'),min],['end',t('До','To'),max]].map(([id,label,n])=>'<label>'+label+' <output for="'+id+'">'+n+'</output><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" value="'+n+'"></label>').join('')+'<button id="reset">'+t('Све године','All years')+'</button></section><div id="atlas"><div class="geo"><svg viewBox="0 0 360 370" aria-hidden="true"><g transform="translate(-1845 -360) scale(3.33333333)"><path fill="#f8f3e5" stroke="#adab9f" stroke-width=".24" d="'+land.land.join(' ')+'"/></g></svg><svg id="leaders" viewBox="0 0 360 370" aria-hidden="true"></svg><div id="pins"></div></div><aside id="panel" aria-live="polite"></aside></div><small>'+external(land.source_url,'Natural Earth · 1:110m')+' · '+t('Година издања не означава нужно годину путовања.','Publication dates may differ from travel dates.')+'</small><div class="vcards" id="places"></div>';
 const lo=$('#start'),hi=$('#end');let selected='';
 function draw(ev){
  if(+lo.value>+hi.value){if(ev?.target===lo)hi.value=lo.value;else lo.value=hi.value}
  for(const x of [lo,hi])x.previousElementSibling.value=x.value;
  const full=+lo.value===min&&+hi.value===max;
  const rows=refs.map(r=>({...r,years:r.years.filter(y=>y>=+lo.value&&y<=+hi.value)})).filter(r=>r.years.length||full);
  const ps=uniq(rows.map(r=>r.place)),at=p=>rows.filter(r=>r.place===p);
  if(!ps.includes(selected))selected='';
  const coords=p=>[(locations[p][0]-4.5)*10,(54-locations[p][1])*10];
  $('#leaders').innerHTML=ps.map(p=>{
   const [x,y]=coords(p);
   return '<path d="M'+x+' '+y+' L'+labels[p].join(' ')+'" stroke="#52508c" stroke-width=".7"/><circle cx="'+x+'" cy="'+y+'" r="3" stroke="white" fill="'+(p===selected?'#aa4413':'#52508c')+'"/>'
  }).join('');
  $('#pins').innerHTML=ps.map(p=>{
   const [x,y]=labels[p];
   return '<button data-p="'+p+'" class="pin" style="left:'+x/3.6+'%;top:'+y/3.7+'%" aria-pressed="'+(p===selected)+'">'+d(p)+'</button>'
  }).join('');
  const places=ps.map(p=>{
   const rr=at(p),ys=rr.flatMap(r=>r.years),a=uniq(rr.map(r=>r.w.author));
   return '<button class="vcard spot" data-p="'+p+'" aria-pressed="'+(p===selected)+'">'+pic(a[0])+'<span><small>'+menus().dela+' · '+rr.length+'</small><b>'+d(p)+'</b>'+a.map(d).join(' · ')+'<small>'+[...new Set([Math.min(...ys),Math.max(...ys)])].join('–')+'</small></span></button>'
  }).join('');
  $('#places').innerHTML=selected?places:'';
  $('#panel').innerHTML=selected?'<button id="back">← '+menus().mesta+'</button><h2>'+placeLink(selected)+'</h2>'+at(selected).map(record).join(''):places||t('Нема записа за овај период.','No records for this period.');
  if($('#back'))$('#back').onclick=()=>{selected='';draw()};
  $('#panel').scrollTop=0
 }
 $('#atlas').onclick=$('#places').onclick=ev=>{const b=ev.target.closest('[data-p]');if(!b)return;selected=b.dataset.p;draw();$('#panel').scrollIntoView({block:'nearest'});$('#back')?.focus({preventScroll:true})};
 lo.oninput=hi.oninput=draw;$('#reset').onclick=()=>{lo.value=min;hi.value=max;selected='';draw()};draw()
}
function historyLabel(ev){
 if(!cy())return e(t(ev.event_sr,ev.event_en));
 const latin='abcčćdđefghijklmnoprsštu v zž'.replaceAll(' ','');
 const chars=Object.fromEntries([...latin].map((x,i)=>[x,'абцчћдђефгхијклмнопрсштувзж'[i]]));
 return e(ev.event_sr.replace(/dž|lj|nj|[a-zšđčćž]/gi,x=>{
  const v=({dž:'џ',lj:'љ',nj:'њ',...chars})[x.toLowerCase()]||x;
  return x[0]===x[0].toUpperCase()?v.toUpperCase():v
 }))
}
async function timeline(token){
 const events=await data('/theoria/corpus/historical-events.json').catch(()=>null);if(!active(token))return;
 main.innerHTML=title(menus().hronologija)+'<p>'+t('Дела су поређана по најранијој забележеној години. У градским хроникама то је најранија поменута година, а не датум објављивања.','Works use the earliest recorded year. For urban chronicles this is the earliest year mentioned, not a publication date.')+'</p><div class="tools"><select id="axis" aria-label="'+menus().hronologija+'">'+[t('Сви подаци','All dates'),t('Догађаји и помени','Events and mentions'),kind('writing'),kind('edition')].map(x=>'<option>'+x+'</option>').join('')+'</select><label><input type="checkbox" id="history"> '+t('И године без дела','Include years without works')+'</label>'+external('/theoria/','Theoria ↗')+'</div><div id="years"></div>';
 if(!events)$('#years').before(t('Историјски подаци нису доступни.','Historical events unavailable.'));
 const axis=$('#axis'),extra=$('#history');
 function draw(){
  const groups=new Map(),mode=axis.selectedIndex;
  for(const w of works){
   const rows=refs.filter(r=>r.w===w&&!['edition','travel-edition'].includes(r.kind)&&r.years.length);
   const opts=rows.map(r=>[Math.min(...r.years),r.kind,r.para??mentions[w.id]?.[Math.min(...r.years)],1]);
   if(w.id==='autobiografija')opts.push([1864,'birth',54,1]);
   if(w.writing)opts.push([parseInt(w.writing),'writing',null,2]);
   if(w.year)opts.push([parseInt(w.year),'edition',null,3]);
   const [y,k,p]=opts.filter(o=>!mode||mode===o[3]).sort((a,b)=>a[0]-b[0])[0]||[0,'unknown'];
   if(!groups.has(y))groups.set(y,[]);
   groups.get(y).push(card(w,kind(k)+(k==='writing'?' · '+d(w.writing):''),p))
  }
  if(extra.checked)for(const ev of events||[])if(!groups.has(ev.year))groups.set(ev.year,[]);
  $('#years').innerHTML=[...groups].sort(([a],[b])=>(a||9999)-(b||9999)).map(([y,cs])=>{
   const context=(events||[]).filter(x=>x.year===y).map(x=>'<p class="history">'+(x.scope==='sr'?'<img src="/theoria/art/icons/serbia.svg" alt="'+t('Србија','Serbia')+'">':'🌍')+' '+external(x.source_url,historyLabel(x))+'</p>').join('');
   return '<section class="ty"><div><h3>'+(y?y+'.':kind('unknown'))+'</h3>'+context+'</div><div class="vcards">'+cs.join('')+'</div></section>'
  }).join('')
 }
 axis.onchange=extra.onchange=draw;draw()
}
return {authors,cover,art,place,links,cards,map,timeline}
};
