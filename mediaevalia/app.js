'use strict';
const root=document.querySelector('main'),head=document.querySelector('header'),foot=document.querySelector('footer');
const aMap={А:'A',Б:'B',В:'V',Г:'G',Д:'D',Ђ:'Đ',Е:'E',Ж:'Ž',З:'Z',И:'I',Ј:'J',К:'K',Л:'L',Љ:'Lj',М:'M',Н:'N',Њ:'Nj',О:'O',П:'P',Р:'R',С:'S',Т:'T',Ћ:'Ć',У:'U',Ф:'F',Х:'H',Ц:'C',Ч:'Č',Џ:'Dž',Ш:'Š'};
const latin=x=>String(x??'').replace(/[А-Яа-яЂђЈјЉљЊњЋћЏџ]/g,ch=>{const c=aMap[ch.toUpperCase()];return c?(ch===ch.toUpperCase()?c:c.toLowerCase()):ch});
let lang=window.SLSectionLanguage?.get()||document.documentElement.lang||'sr-Cyrl',data=[],sourceTexts=new Map(),serial=0;
const tr=(sr,en)=>lang==='en'?en:lang==='sr-Latn'?latin(sr):sr;
const meta=x=>lang==='sr-Cyrl'?String(x??''):latin(x);
const h=(tag,cls='',txt=null)=>{let el=document.createElement(tag);if(cls)el.className=cls;if(txt!==null)el.textContent=txt;return el};
const link=(href,txt,cls='',external=false)=>{let el=h('a',cls,txt);el.href=href;if(external){el.target='_blank';el.rel='noopener noreferrer'}return el};
const button=(txt,fn)=>{let b=h('button','',txt);b.type='button';b.onclick=fn;return b};
const url=x=>/^(https?:\/\/|\/)[^\s]+$/.test(String(x||''))?String(x):null;
let centralPromise;const centralProfiles=()=>centralPromise??=fetch('/autori/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).catch(()=>[]);
const current=()=>{let [p,q='']=location.hash.slice(1).split('?');let [view='pocetna',id]=p.split('/');return {view:view||'pocetna',id,params:new URLSearchParams(q)}};
const route=(view,id)=>'#'+view+(id?'/'+encodeURIComponent(id):'');
const artURL='https://commons.wikimedia.org/wiki/File:Page_of_Miroslav_Gospel_01.jpg',detailURL='https://commons.wikimedia.org/wiki/File:Detail_on_the_page_of_Miroslav_Gospel.jpg';
const licence='https://creativecommons.org/licenses/by-sa/4.0/';
const statuses={
 hosted:['Целовит текст на сајту','Complete text on site'],
 external:['Текст или факсимил у извору','Text or facsimile at source'],
 catalogue:['Библиографски запис','Bibliographic record'],
 'cross-reference':['Повезана збирка','Related collection'],
 unverified:['Извор још није потврђен','Source not yet confirmed']
};
function status(w){return tr(...(statuses[w.status]||statuses.unverified))}
function header(){
 const wrap=h('div','navwrap'),brand=link('#pocetna','', 'brand');let img=h('img');img.src='initial.svg';img.alt='';brand.append(img,'Mediaevalia');wrap.append(brand);
 const nav=h('nav');nav.setAttribute('aria-label',tr('Главни мени','Main menu'));
 const items=[['pocetna','Почетна','Home'],['dela','Дела','Works'],['pisci','Писци','Authors'],['izvori','Извори','Sources'],['pretraga','Претрага','Search'],['o-projektu','О пројекту','About']];
 for(const [k,s,e] of items){let a=link('#'+k,tr(s,e));if(current().view===k){a.className='active';a.setAttribute('aria-current','page')}nav.append(a)}
 const l=h('div','languages');for(const [k,txt,title] of [['sr-Cyrl','Ћир','Ћирилица'],['sr-Latn','Lat','Latinica'],['en','EN','English']]){
 const b=button(txt,()=>{lang=k;document.documentElement.lang=k;try{localStorage.setItem('serbian-literature-lang',k)}catch{}let u=new URL(location.href);u.searchParams.set('lang',k);history.replaceState(null,'',u);render()});b.dataset.lang=k;b.setAttribute('aria-pressed',String(k===lang));b.title=title;l.append(b)}
 wrap.append(nav,l);head.replaceChildren(wrap);
 const f=h('div','footer-inner'),b=link('#pocetna','Mediaevalia','brand'),returnLink=link('/?lang='+encodeURIComponent(lang),tr('Српска књижевност ↗','Serbian Literature ↗'));
 f.append(b,h('span','small',tr('Средњовековна књижевност','Medieval literature')),returnLink);foot.replaceChildren(f);document.querySelector('.skip').textContent=tr('Пређи на садржај','Skip to content');
}
function artCredit(detail=false){
 const fig=h('figure'),img=h('img');img.src=detail?'assets/miroslav-detail.webp':'assets/miroslav-page.webp';img.alt=tr('Илуминирана страна Мирослављевог јеванђеља','Illuminated page of the Miroslav Gospel');img.width=detail?640:900;img.height=detail?860:1200;
 const cap=h('figcaption');cap.append(link(detail?detailURL:artURL,tr('Мирослављево јеванђеље, САНУ','Miroslav Gospel, SASA'),'',true),' · ',link(licence,'CC BY-SA 4.0','',true));fig.append(img,cap);return fig;
}
function pageTitle(sr,en){let hero=h('section','page-hero');hero.append(h('h1','',tr(sr,en)));root.append(hero)}
function hero(){
 const box=h('section','hero'),copy=h('div');copy.append(h('h1','','Mediaevalia'),h('p','description',tr('Средњовековна српска књижевност, рукописи, повеље и старија писменост.','Medieval Serbian literature, manuscripts, charters and early written heritage.')));box.append(copy,artCredit());root.append(box);
 const stats=h('section','stats');const verified=data.filter(w=>w.status!=='unverified'),authors=new Set(verified.flatMap(w=>w.author_sr&&!/^Непознат|^Више аутора|^Разни аутори/.test(w.author_sr)?[w.author_sr]:[]));
 for(const [n,s,e] of [[data.length,'записа','records'],[authors.size,'писци','authors'],[data.filter(w=>w.status==='hosted').length,'текстови на сајту','hosted texts'],[data.filter(w=>w.status==='external').length,'спољни извори','external sources']]){
 let x=h('div','stat');x.append(h('strong','',n),h('span','',tr(s,e)));stats.append(x)}root.append(stats);
}
function card(w){
 let a=link(route('delo',w.id),'','card '+(w.status==='hosted'?'available':'unavailable'));a.append(h('div','meta',meta(w.category||'')),h('h3','',meta(w.title_sr)),h('div','date',meta([w.author_sr,w.date].filter(Boolean).join(' · '))),h('div','status',status(w)));return a;
}
function normal(x){return latin(String(x||'').toLowerCase()).normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'dj')}
function select(label,opts,value=''){
 const row=h('label','control',tr(...label)),el=h('select');for(const [k,v] of opts){let op=h('option','',v);op.value=k;el.append(op)}el.value=value;row.append(el);return [row,el];
}
function categories(){return [...new Set(data.map(w=>w.category).filter(Boolean))].sort((a,b)=>latin(a).localeCompare(latin(b),'sr'))}
function authors(){return [...new Set(data.map(w=>w.author_sr).filter(v=>v&&!/^Непознат|^Више аутора|^Разни аутора/.test(v)))].sort((a,b)=>latin(a).localeCompare(latin(b),'sr'))}
function sources(){return [...new Set(data.map(w=>w.source_url).filter(Boolean).map(x=>{try{return new URL(x).hostname.replace(/^www\./,'')}catch{return ''}}).filter(Boolean))].sort()}
const host=w=>{try{return new URL(w.source_url).hostname.replace(/^www\./,'')}catch{return ''}};
function csv(rows){
 const fields=['id','title_sr','author_sr','date','original_language','category','source_edition','source_page','source_url','rights','status','text_sha256','related_url','notes_sr'];
 const out=[fields.join(','),...rows.map(w=>fields.map(k=>'"'+String(w[k]??'').replace(/"/g,'""')+'"').join(','))].join('\r\n');let a=h('a');a.href=URL.createObjectURL(new Blob(['\ufeff',out],{type:'text/csv;charset=utf-8'}));a.download='mediaevalia-bibliography.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
async function passages(term,box,token){
 if(!term||token!==serial)return;const words=normal(term),items=data.filter(w=>w.status==='hosted');
 const all=await Promise.all(items.map(async w=>{try{let r=await fetch(w.text_file);if(!r.ok)return [];let b=await r.arrayBuffer();const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');if(digest!==w.text_sha256)return [];return new TextDecoder().decode(b).split('\n').flatMap((line,i)=>{let n=normal(line);if(!n.includes(words))return [];const pos=n.indexOf(words),cut=Math.max(0,pos-64);let snippet=line.slice(cut,cut+180);return [{w,line:i+1,snippet:(cut?'…':'')+snippet+(cut+180<line.length?'…':'')} ]})}catch{return []}}));
 if(token!==serial||box.dataset.q!==term)return;let rows=all.flat();box.replaceChildren(h('h2','',tr('Резултати у текстовима','Text matches')));if(!rows.length)box.append(h('p','small',tr('Нема резултата у доступним текстовима.','No matches in hosted texts.')));for(const row of rows.slice(0,40)){let a=link(route('delo',row.w.id)+'?p='+row.line,'','card');a.append(h('h3','',meta(row.w.title_sr)),h('p','passage-preview',row.snippet));box.append(a)}
}
function list({home=false,search=false,filterAuthor='',filterSource=''}={}){
 const section=h('section');if(!home&&!search&&!filterAuthor&&!filterSource)pageTitle('Дела','Works');else if(search)pageTitle('Претрага','Search');else if(filterAuthor){pageTitle('Дела писца','Works by author');root.append(h('h2','',meta(filterAuthor)));const id=data.find(w=>w.author_sr===filterAuthor&&w.central_author_id)?.central_author_id;if(id){const box=h('section','about-card');box.append(link('/autori/?lang='+encodeURIComponent(lang)+'#'+id,tr('Обједињена биографија ↗','Unified biography ↗')));root.append(box);centralProfiles().then(rows=>{const p=rows.find(x=>x.id===id);if(!box.isConnected||!p)return;if(p.bio&&p.bio_source){box.prepend(h('p','',lang==='en'&&p.bio_en?p.bio_en:meta(p.bio)));box.append(h('p','small',tr('Биографски извор: ','Biographical source: ')),link(p.bio_source,tr('Извор ↗','Source ↗'),'',true))}if(p.image&&p.image_source&&url(p.image)){const img=h('img','art-preview');img.src=p.image;img.alt=meta(p.name);box.prepend(img);box.append(h('p','small',meta(p.image_credit||'')),link(p.image_source,tr('Извор портрета ↗','Portrait source ↗'),'',true))}})}}else if(filterSource){pageTitle('Извори','Sources');root.append(h('h2','',filterSource))}
 const heading=h('div','section-head');heading.append(h('h2','',tr(home?'Каталог':'Резултати',home?'Catalogue':'Results')));let count=h('span','small'), exp=button(tr('Библиографски извоз · CSV','Bibliographic export · CSV'),()=>csv(filtered));heading.append(count,exp);section.append(heading);
 const c=h('div','controls'),qwrap=h('label','control',tr('Наслов, писац, извор','Title, author, source')),q=h('input');q.type='search';q.placeholder=tr('Претражите каталог','Search the catalogue');q.value=current().params.get('q')||'';qwrap.append(q);
 const [catrow,cat]=select(['Врста','Genre'],[['',tr('Све врсте','All genres')],...categories().map(v=>[v,meta(v)])]);
 const [strow,st]=select(['Доступност','Availability'],[['',tr('Сви записи','All records')],...Object.entries(statuses).map(([k,v])=>[k,tr(...v)])]);
 const [srcrow,src]=select(['Извор','Source'],[['',tr('Сви извори','All sources')],...sources().map(v=>[v,v])],filterSource);
 const reset=button(tr('Поништи','Reset'),()=>{q.value='';cat.value='';st.value='';src.value=filterSource;renderList()});c.append(qwrap,catrow,strow,srcrow,reset);section.append(c);const grid=h('div','works');section.append(grid);const pass=h('section','passage-results');if(search)section.append(pass);root.append(section);
 let filtered=[];function renderList(){let term=normal(q.value);filtered=data.filter(w=>(!term||normal([w.title_sr,w.author_sr,w.category,w.date,w.original_language,w.source_edition].join(' ')).includes(term))&&(!cat.value||cat.value===w.category)&&(!st.value||st.value===w.status)&&(!src.value||src.value===host(w))&&(!filterAuthor||w.author_sr===filterAuthor));count.textContent=filtered.length+' '+tr('записа','records');grid.replaceChildren(...filtered.map(card));if(!filtered.length)grid.append(h('div','empty',tr('Нема резултата.','No results.')));if(search){pass.dataset.q=q.value.trim();pass.replaceChildren();if(pass.dataset.q)passages(pass.dataset.q,pass,serial)}}
 q.oninput=renderList;for(const s of [cat,st,src])s.onchange=renderList;renderList();
}
function directory(kind){
 const isAuthor=kind==='pisci';pageTitle(isAuthor?'Писци':'Извори',isAuthor?'Authors':'Sources');const keys=isAuthor?authors():sources(),grid=h('div','works');for(const k of keys){let a=link(route(isAuthor?'pisac':'izvor',k),'','card');a.append(h('h3','',isAuthor?meta(k):k),h('div','status',data.filter(w=>(isAuthor?w.author_sr:host(w))===k).length+' '+tr('записа','records')));grid.append(a)}root.append(grid);
}
function textology(w){
 let d=h('details','textology');d.open=w.status!=='hosted';d.append(h('summary','',tr('Текстолошки картон','Textual record')));let dl=h('dl');
 const fields=[[['Наслов','Title'],w.title_sr],[['Аутор','Author'],w.author_sr],[['Облик имена у сведочанству','Name in witness'],w.author_witness_label],[['Датум','Date'],w.date],[['Изворни језик','Original language'],w.original_language],[['Издање / сведочанство','Edition / witness'],w.source_edition],[['Страница','Page'],w.source_page],[['Извор','Source'],w.source_url,'url'],[['Права','Rights'],w.rights],[['Доступност','Availability'],status(w),'raw'],[['Напомена','Note'],w.notes_sr],[['Додатна веза','Related source'],w.related_url,'url'],[['Контролни збир текста','Text SHA-256'],w.text_sha256,'raw']];
 for(const [n,v,t] of fields){if(!v&&!['Датум','Аутор','Издање / сведочанство','Права','Изворни језик'].includes(n[0]))continue;let dt=h('dt','',tr(...n)),dd=h('dd');if(t==='url'&&url(v))dd.append(link(v,v,'',true));else dd.textContent=v?(t==='raw'?v:meta(v)):tr('Није утврђено','Not established');dl.append(dt,dd)}d.append(dl);return d;
}
async function detail(id,token){
 const w=data.find(w=>w.id===id);if(!w){root.append(h('p','notice',tr('Запис није пронађен.','Record not found.')));return}
 const box=h('section','reader-header');box.append(link('#dela',tr('← Сва дела','← All works'),'back'),h('h1','',meta(w.title_sr)),h('h2','',meta(w.date||'')));if(w.author_sr)box.append(link(route('pisac',w.author_sr),meta(w.author_sr),'back'));let controls=h('div','source-list');
 if(url(w.source_url))controls.append(link(w.source_url,tr('Дигитални извор ↗','Digital source ↗'),'',true));
 if(w.status==='cross-reference'&&url(w.related_url))controls.append(link(w.related_url,tr('Отвори повезану збирку ↗','Open related collection ↗'),'',true));
 if(w.status==='hosted'&&/^texts\/[a-z0-9_-]+\.txt$/.test(w.text_file||'')){let a=link(w.text_file,tr('Преузми изворник · TXT','Download original · TXT'));a.download='';controls.append(a)}
 box.append(controls);if(w.status==='hosted')box.append(h('p','small',tr('Целовит радни препис; појединачне историјске графеме захтевају филолошку проверу.','Complete working transcription; individual historical graphemes await philological review.')));root.append(box);const record=textology(w);if(w.status!=='hosted')root.append(record);
 if(w.status!=='hosted'){const n=h('p','notice');n.append(h('strong','',status(w)));if(w.status==='external')n.append(' · '+tr('Читање у наведеном извору.','Read at the linked source.'));root.append(n);return}
 const reader=h('section','reader');reader.id='reader';reader.setAttribute('aria-busy','true');reader.append(h('p','loading',tr('Учитавање…','Loading…')));root.append(reader,record);
 try{let s=sourceTexts.get(w.id);if(!s){if(!/^texts\/[a-z0-9_-]+\.txt$/.test(w.text_file||'')||!/^[a-f0-9]{64}$/i.test(w.text_sha256||''))throw Error('Missing exact witness');let r=await fetch(w.text_file),b=await r.arrayBuffer();if(!r.ok)throw Error('Unavailable');const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');if(digest!==w.text_sha256)throw Error('Witness mismatch');s=new TextDecoder('utf-8',{fatal:true}).decode(b);sourceTexts.set(w.id,s)}if(token!==serial)return;
 const article=h('article','read-text');article.lang=w.bcp47||'cu';article.dataset.col=w.text_sha256;article.dataset.sourceSha256=w.text_sha256;article.dataset.sourceEdition=w.source_edition||'';for(const [i,p] of s.split('\n').entries()){let el=h('p','passage',p||'\u00a0');el.id='p'+(i+1);article.append(el)}reader.replaceChildren(article);reader.setAttribute('aria-busy','false');const focus=current().params.get('p');if(focus&&/^\d+$/.test(focus)){let el=document.getElementById('p'+focus);if(el){el.classList.add('highlight');el.scrollIntoView({block:'center'})}}
 }catch(e){if(token!==serial)return;reader.replaceChildren(h('p','notice',tr('Изворни текст није учитан. Проверите дигитални извор.','Original text could not be loaded. Check the digital source.')));reader.setAttribute('aria-busy','false')}
}
function about(){
 pageTitle('О пројекту','About');const art=h('section','about-card');art.append(h('h2','',tr('Сликарство','Artwork')),h('p','',tr('Мирослављево јеванђеље, крај XII века. Фотографије: Српска академија наука и уметности (2022).','Miroslav Gospel, late 12th century. Photographs: Serbian Academy of Sciences and Arts (2022).')));const links=h('p');links.append(link(artURL,tr('Снимак стране','Manuscript page'),'',true),' · ',link(detailURL,tr('Детаљ','Detail'),'',true),' · ',link(licence,'CC BY-SA 4.0','',true));art.append(links,h('p','small',tr('Снимци су умањени и исечени за приказ. Измењени снимци: CC BY-SA 4.0.','Images resized and cropped for display. Modified images: CC BY-SA 4.0.')),artCredit(true));root.append(art);
 const t=h('section','about-card');t.append(h('h2','',tr('Типографија','Typography')),h('p','',tr('Lora за наслове и Old Standard TT за читање.','Lora for headings and Old Standard TT for reading.')),h('p','description','Слово љубве · ѣ · ѫ · ѧ · ѯ'));root.append(t);
}
async function render(){const token=++serial;header();root.replaceChildren();root.setAttribute('aria-busy','false');let {view,id}=current();if(view==='pocetna'){hero();list({home:true})}else if(view==='dela'){list()}else if(view==='pretraga'){list({search:true})}else if(view==='pisci'||view==='izvori'){directory(view)}else if(view==='pisac'||view==='izvor'){let v;try{v=decodeURIComponent(id)}catch{v=id};list(view==='pisac'?{filterAuthor:v}:{filterSource:v})}else if(view==='delo'){await detail(id,token)}else if(view==='o-projektu'){about()}else{hero();list({home:true})}}
fetch('catalog.json?v=20261229-mediaevalia-final',{cache:'no-cache'}).then(x=>{if(!x.ok)throw Error('Catalogue');return x.json()}).then(x=>{data=x.sort((a,b)=>a.number-b.number);render();addEventListener('hashchange',()=>{render();if(!current().params.get('p'))window.scrollTo(0,0)})}).catch(()=>{header();root.setAttribute('aria-busy','false');root.replaceChildren(h('p','notice',tr('Каталог није учитан.','Catalogue could not be loaded.')),button(tr('Понови учитавање','Retry'),()=>location.reload()))});
