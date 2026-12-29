'use strict';
(()=>{
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
const corpora={gens:['Генс','Gens','#964734'],poesia:['Поезија','Poesia','#275b98'],fabula:['Фабула','Fabula','#356e6e'],drama:['Драма','Drama','#7c344d'],theoria:['Теорија','Theoria','#3e7957'],vita:['Вита','Vita','#8a6839'],acta:['Акта','Acta','#494949'],epistulae:['Епистулае','Epistulae','#79578e']};
const ACY='абвгдђежзијклљмнњопрстћуфхцчџш',LAT='a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š'.split(' ');
const lat=s=>String(s??'').replace(/[а-яА-ЯђјљњћџЂЈЉЊЋЏ]/gu,c=>{const v=LAT[ACY.indexOf(c.toLowerCase())];return !v?c:c===c.toLowerCase()?v:v[0].toUpperCase()+v.slice(1)});
const lang=()=>document.documentElement.lang||'sr-Cyrl',t=(sr,en)=>lang()==='en'?en:lang()==='sr-Latn'?lat(sr):sr,script=s=>lang()==='sr-Latn'?lat(s):String(s??'');
const norm=s=>lat(s).toLowerCase().replace(/đ/g,'dj').normalize('NFD').replace(/\p{M}/gu,'').replace(/\s+/g,' ').trim();
let all=[],targets={},errors=[],loaded=false,limit=30,c=Object.hasOwn(corpora,params.get('corpus'))?params.get('corpus'):'all',q=params.get('q')||'',topic=params.get('topic')||'';
const by=new Map();
function clean(x){return String(x??'').trim();}
function href(x){if(!x)return '';try{let u=new URL(x,location.origin);if(u.protocol!=='https:'&&u.protocol!=='http:')return '';if(u.origin===location.origin){u.searchParams.set('lang',lang());return u.pathname+u.search+u.hash;}return u.href;}catch{return '';}}
function el(tag,txt,cls){let e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;}
function link(label,url,cls){let e=el('a',label,cls),h=href(url);if(!h){return el('span',label,cls)}e.href=h;e.target='_blank';e.rel='noopener';return e}
function add(key,record,section,target,refs=[]){let d=by.get(key);
 if(!d){d={key,title:'',title_en:'',author:'',year:'',source:'',license:'',topic:'',topic_en:'',repository:'',access:'',url:'',record:'',sections:new Set(),links:new Map()};by.set(key,d)}
 for(const [k,v] of Object.entries(record)){if(!v)continue;if(k==='title_en'||k==='alt'){if(!d.title_en)d.title_en=v;continue}if(Object.hasOwn(d,k)&&!d[k]&&typeof v==='string'||Object.hasOwn(d,k)&&!d[k]&&typeof v==='number')d[k]=v;}
 if(section)d.sections.add(section);
 if(section&&target){const k=section+':'+target;let row=d.links.get(k);if(!row){row={section,target,refs:new Map()};d.links.set(k,row)}
  for(const r of refs)if(r&&r.url){const u=clean(r.url);if(u&&!row.refs.has(u))row.refs.set(u,r)}
 }return d;
}
const gensKey=id=>'gens:'+String(id).replace(/^dais-/,'');
function sourceRecord(r){return {title:r.title,title_en:r.title_en,author:r.author,year:r.year,source:r.source&&!/^https?:/.test(r.source)?r.source:r.edition,license:r.license||r.rights,url:r.href?r.href.replace(/\/p-[^/]+.*$/,''):r.source_url||r.url||r.source,record:r.source_url,access:r.kind==='bibliographic'?'bibliographic':r.complete?'full_text':''};}
function addCross(section,target,r){if(!r.id||!r.title)return;const record=sourceRecord(r),key=(r.section||'theoria')+':'+r.id, refs=[]; if(r.href)refs.push({url:r.href,label_kind:r.paragraph?'paragraph':'work',label:r.kind==='bibliographic'?'bibliographic':''});if(r.source_url&&r.source_url!==r.href)refs.push({url:r.source_url,label_kind:'edition'});add(key,record,section,target,refs);}
function sourceTitle(d){return lang()==='en'&&d.title_en?d.title_en:script(d.title)}
function titleRow(s,id){const v=targets[s]?.[id];return v?(lang()==='en'&&v[1]?v[1]:script(v[0])):t('Дело','Work')}
function relatedUrl(s,id){const v=targets[s]?.[id],category=v?.[2]; const route=s==='gens'?(category==='tale'?'pripovetka':category==='riddle'||category==='proverb'?'kratka-forma':'delo'):s==='poesia'?'pesma':s==='acta'?'prilog':s==='epistulae'?'pismo':['theoria','drama','fabula','vita'].includes(s)?'delo':null;if(!route)return '';return '/'+s+'/#'+route+'/'+encodeURIComponent(id)+(s==='theoria'?'/sr':'')}
function refLabel(r){if(r.page!==undefined)return t('стр.','p.')+' '+r.page;if(r.label_kind==='paragraph')return t('Одломак','Passage');if(r.label_kind==='edition')return t('Издање','Edition');return r.label==='bibliographic'?t('Библиографски запис','Bibliographic record'):t('Рад','Study')}
function accessLabel(a){let v={openAccess:['Отворени приступ','Open access'],restrictedAccess:['Ограничен приступ','Restricted access'],partialAccess:['Делимичан приступ','Partial access'],bibliographic:['Библиографски запис','Bibliographic record'],'bibliographic-review-record':['Библиографски запис','Bibliographic record'],'metadata only access':['Библиографски запис','Metadata only'],full_text:['Целовит текст','Full text']};return v[a]?t(...v[a]):a}
function chip(s,count){const a=el('button',(s==='all'?t('Све збирке','All collections'):(corpora[s]?t(corpora[s][0],corpora[s][1]):s))+' '+count,'filter-chip');a.type='button';a.dataset.corpus=s;a.setAttribute('aria-pressed',String(c===s));if(s!=='all')a.style.setProperty('--collection',corpora[s][2]);a.onclick=()=>{c=s;topic='';limit=30;sync();render()};return a}
function card(d){const a=el('article',undefined,'study-card');const head=link(sourceTitle(d),d.url||d.record,'study-title');a.append(head);const meta=[script(d.author),d.year].filter(Boolean).join(' · ');if(meta)a.append(el('p',meta,'study-byline'));if(d.source)a.append(el('p',script(d.source),'study-source'));const badges=el('div',undefined,'study-tags');for(const s of d.sections){const b=el('span',(corpora[s]?t(corpora[s][0],corpora[s][1]):s),'study-badge');b.style.setProperty('--collection',corpora[s]?.[2]||'#666');badges.append(b)}a.append(badges);
 const extra=[d.topic?lang()==='en'?(d.topic_en||d.topic):script(d.topic):'',accessLabel(d.access),d.license,d.repository].filter(Boolean);if(extra.length)a.append(el('p',extra.join(' · '),'study-meta'));
 if(d.record&&d.record!==d.url)a.append(link(t('Библиографски запис','Bibliographic record'),d.record,'study-record'));
 if(d.links.size){const details=el('details',undefined,'linked-works'),sum=el('summary',t('Повезана дела','Related works')+' ('+d.links.size+')');details.append(sum);details.addEventListener('toggle',()=>{if(!details.open||details.dataset.ready)return;details.dataset.ready='1';const list=el('div',undefined,'linked-list');let rows=[...d.links.values()];rows.sort((a,b)=>titleRow(a.section,a.target).localeCompare(titleRow(b.section,b.target),'sr'));for(const r of rows){const row=el('div',undefined,'linked-entry');const targetUrl=relatedUrl(r.section,r.target);row.append(targetUrl?link(titleRow(r.section,r.target),targetUrl,'linked-name'):el('strong',titleRow(r.section,r.target),'linked-name'));row.append(el('small',(corpora[r.section]?t(corpora[r.section][0],corpora[r.section][1]):r.section)));const links=el('div',undefined,'reference-links');for(const ref of r.refs.values())links.append(link(refLabel(ref),ref.url,'reference-link'));row.append(links);list.append(row)}details.append(list)});a.append(details)}return a;
}
function sync(){const p=new URLSearchParams(location.search);p.set('lang',lang());for(const [k,v] of Object.entries({corpus:c==='all'?'':c,q,topic})){if(v)p.set(k,v);else p.delete(k)}history.replaceState(null,'',location.pathname+'?'+p.toString());}
function render(){if(!loaded)return;const counts={}, corpusSubset=all.filter(x=>c==='all'||x.sections.has(c));for(const s of Object.keys(corpora))counts[s]=all.filter(x=>x.sections.has(s)).length;$('filters').replaceChildren(chip('all',all.length),...Object.keys(corpora).map(s=>chip(s,counts[s])));
 const topics=new Map();corpusSubset.forEach(x=>{if(x.topic)topics.set(x.topic,x.topic_en||x.topic)});if(topic&&!topics.has(topic))topic=''; const select=$('topic');select.replaceChildren(new Option(t('Све теме','All topics'),''),...([...topics].sort((a,b)=>a[0].localeCompare(b[0],'sr')).map(([sr,en])=>new Option(t(sr,en),sr))));select.value=topic;
 $('query').placeholder=t('Наслов, аутор или извор','Title, author or source');if($('query').value!==q)$('query').value=q;
 const nq=norm(q);let list=corpusSubset.filter(x=>(!topic||x.topic===topic)&&(!nq||norm([x.title,x.title_en,x.author,x.source,x.topic,x.topic_en].join(' ')).includes(nq)));list.sort((a,b)=>sourceTitle(a).localeCompare(sourceTitle(b),lang()==='en'?'en':'sr'));
 $('status').textContent=t('Радови','Studies')+': '+list.length+' / '+corpusSubset.length;$('study-list').replaceChildren(...list.slice(0,limit).map(card));$('empty').hidden=!!list.length;$('more').hidden=list.length<=limit;
 $('warnings').replaceChildren(...errors.map(s=>el('p',t('Није учитан извор: ','Source could not load: ')+s)));
 $('gens-export').hidden=c!=='all'&&c!=='gens';
}
async function json(url){const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw Error(r.status);return r.json()}
async function start(){const result=await Promise.allSettled([json('/gens/corpus/critical-studies.json'),json('/gens/corpus/critical-work-links.json'),json('/editions/critical-links.json'),json('/drama/criticism-links.json'),json('/istrazivanja/kriticki-tekstovi/targets.json')]);const get=(i,label)=>{if(result[i].status==='fulfilled')return result[i].value;errors.push(label);return null};const gs=get(0,'GENS · bibliography')||[],gl=get(1,'GENS · references')||{},cross=get(2,'Cross-corpus references')||{},dr=get(3,'DRAMA · bibliography')||{};targets=get(4,'Titles')||{};
 for(const r of gs)add(gensKey(r.id),r,'gens');
 for(const [id,r] of Object.entries(gl.papers||{}))add(gensKey(id),r,'gens');
 for(const [target,rels] of Object.entries(gl.works||{}))for(const r of rels){const m=gl.papers?.[r.paper]||{};add(gensKey(r.paper),m,'gens',target,r.refs||[])}
 const duplicates=dr.actaDuplicates||{};for(const [s,works] of Object.entries(cross.sections||{}))for(const [target,rs] of Object.entries(works))for(const r of rs){if(r.section==='acta'&&duplicates[r.id])continue;addCross(s,target,r)}
 for(const r of dr.theoria||[])add((r.section||'theoria')+':'+r.id,sourceRecord(r),'drama');
 for(const [target,rs] of Object.entries(dr.links||{}))for(const r of rs){if(r.section==='acta'&&duplicates[r.id])continue;addCross('drama',target,r)}
 all=[...by.values()].filter(d=>d.title&&d.sections.size);loaded=true;$('loading').hidden=true;render();
}
$('query').addEventListener('input',e=>{q=e.target.value;limit=30;sync();render();$('query').focus()});$('topic').onchange=e=>{topic=e.target.value;limit=30;sync();render()};$('reset').onclick=()=>{q='';topic='';c='all';limit=30;sync();render()};$('more').onclick=()=>{limit+=30;render()};new MutationObserver(()=>render()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});start();
})();