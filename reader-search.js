/* Search within the selected, currently hosted work and displayed witness(es).
 * Never indexes tooltips, glosses, or critical apparatus as original text.
 * Native chapter/paragraph identities are retained, and source data is loaded only on demand.
 */
(()=>{
'use strict';
if(window.SLReaderSearch)return;
const section=location.pathname.split('/')[1],periodical=/\/periodika\.html$/.test(location.pathname);
const configs={
 theoria:{routes:['delo'],panes:'.reading-text[data-pane]',rows:'.passage[data-passage-id]'},
 drama:{routes:['delo'],panes:'#reader article',rows:':scope > p[id^="p"],:scope > .drama-pair[id^="p"]',native:true},
 fabula:{routes:['delo'],panes:'#reader article',rows:':scope > p[id^="p"],:scope > .drama-pair[id^="p"]',native:true},
 vita:{routes:['delo'],panes:'#reader article',rows:':scope > p[id^="p"],:scope > .drama-pair[id^="p"]',native:true},
 mediaevalia:{routes:['delo'],panes:'#reader article.read-text[data-source-sha256]',rows:':scope > p.passage[id^="p"]'},
 poesia:{routes:['pesma'],panes:'.verse-column[data-col]',rows:'.verse[data-line]'},
 gens:{routes:['delo','pripovetka','kratka-forma'],panes:'.reader .pane,.tale-reader .tale-prose',rows:'.vline[id],p[id],:scope > p:not(.small),:scope > details.riddle-answer > p:first-of-type'},
 stilus:{routes:['tekst'],panes:'#text-body,#v2-text-body',rows:'[data-ph-paragraph]'},
 epistulae:{routes:['letter'],panes:'.letter-body',rows:'p[id^="p-"]'},
 acta:{routes:['prilog'],panes:'.reading',rows:'[data-para]'},
};
const config=periodical?{routes:['periodical'],panes:'#reader article',rows:'p[data-source-line],p[id],p[data-para]'}:configs[section];
if(!config)return;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const route=()=>{const p=location.hash.slice(1).split('?')[0].split('/');return periodical?['periodical',new URLSearchParams(location.search).get('id')]:p.map(x=>{try{return decodeURIComponent(x)}catch{return x}})};
const key=()=>{const r=route();return config.routes.includes(r[0])&&r[1]?section+':'+r[0]+'/'+r[1]:''};
const lang=()=>document.documentElement.lang||'sr-Latn';
const t=(c,l,e)=>lang().startsWith('en')?e:lang().toLowerCase().includes('cyrl')?c:l;
const labels=()=>({
 title:t('Претрага у делу','Pretraga u delu','Find in work'),hint:t('Унесите реч или израз','Unesite reč ili izraz','Enter a word or phrase'),
 prev:t('Претходни погодак','Prethodni pogodak','Previous match'),next:t('Следећи погодак','Sledeći pogodak','Next match'),
 back:t('Назад на место читања','Nazad na mesto čitanja','Back to reading position'),close:t('Затвори претрагу','Zatvori pretragu','Close search'),
 loading:t('Претражујем доступне текстове…','Pretražujem dostupne tekstove…','Searching available texts…'),
 none:t('Нема погодака.','Nema pogodaka.','No matches.'),shown:t('погодака','pogodaka','matches'),
 scope:t('Претрага приказаног издања и језика.','Pretraga prikazanog izdanja i jezika.','Searches the displayed edition and language.'),
 partial:t('Претрага је ограничена на тренутно приказани одељак.','Pretraga je ograničena na trenutno prikazani odeljak.','Search is limited to the currently displayed section.'),
 empty:t('Унесите бар два знака.','Unesite bar dva znaka.','Enter at least two characters.'),
 more:t('Прикажи још','Prikaži još','Show more'),progress:t('Положај погодака у тексту','Položaj pogodaka u tekstu','Match positions within the text'),
 src:t('Изворник','Izvornik','Original'),en:'English',scoped:t('Претрага читавог доступног дела (изабрани приказ).','Pretraga čitavog dostupnog dela (izabrani prikaz).','Searches the complete available work in the selected view.'),
});
const cy='абвгдђежзијклљмнњопрстћуфхцчџш',la=['a','b','v','g','d','đ','e','ž','z','i','j','k','l','lj','m','n','nj','o','p','r','s','t','ć','u','f','h','c','č','dž','š'];
const latMap=Object.fromEntries([...cy].map((x,i)=>[x,la[i]]));
function mapped(s){
 let value='',starts=[],ends=[],space=false;
 for(let i=0;i<s.length;){
  const ch=String.fromCodePoint(s.codePointAt(i)),start=i;i+=ch.length;
  let u=ch.toLowerCase().normalize('NFC');u=latMap[u]||u;
  if(/\s/u.test(u)){if(!value||space)continue;u=' ';space=true}else space=false;
  for(let j=0;j<u.length;j++){value+=u[j];starts.push(start);ends.push(i)}
 }
 return {value:value.trimEnd(),starts,ends};
}
const fold=s=>mapped(String(s??'')).value;
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const excluded='.sl-reader-tools,.sl-search-ui,.sl-reader-search-control,.source-apparatus-hidden,[hidden],[aria-hidden="true"],button:not(.speaker-link):not(.word):not(.footnote):not(.lexeme):not(.inline-note),.line,.line-no,.tale-num,.cite,.copy-para,.source-note-link,.source-note-toggle,.sl-critical-marker,.critical-marker,.critical-note-popup,.critical-popup-note,.source-note-popup,.source-footnote-pop,.note-popover,.inline-note .note-tip,.note-tip,.gloss,.word-gloss,.word-gloss-popup,.gloss-tip,.gloss-term,.glossary-note,.wordpairs small,.source-footnote-tip,.word-origin-tooltip,.verse-mode-actions,.passage-actions,.source-note-tooltip,.source-note-pop,.df-source-note-pop,.theoria-math-visual,script,style';
function validNode(el){return !!el?.isConnected&&!el.closest('[hidden],.source-apparatus-hidden')&&el.getClientRects().length>0}
function textSegments(el){
 let text='',nodes=[];
 const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
 let node;
 while((node=walker.nextNode())){
  const p=node.parentElement;if(!p||p.closest(excluded))continue;
  if(window.TheoriaMath?.isVisualNode?.(node))continue;
  let z=node.nodeValue;if(!z)continue;
  nodes.push({node,start:text.length,end:text.length+z.length});text+=z;
 }
 return {text,nodes};
}
const nativeData=()=>{const d=window.SLReaderSearchWork;return d?.key===key()&&typeof d.records==='function'?d:null};
function paneLanguage(p,el){
 if(section==='poesia'&&typeof data!=='undefined'){
  const v=data.poems?.find(x=>x.id===route()[1])?.versions?.find(x=>String(x.id)===String(p.dataset.col));
  if(v)return String(v.language||v.lang||'sr').startsWith('en')?'en':'sr';
 }
 const explicit=el.closest('[lang]')?.getAttribute('lang')||p.getAttribute('lang')||p.dataset.pane||'';
 return /^en/i.test(explicit)?'en':/^sr|^sh/i.test(explicit)?'sr':explicit||'sr';
}
const encoded=s=>encodeURIComponent(String(s));
function getURL(row){
 if(row.href)return row.href;
 let u=new URL(location.href),[r,id]=route(),base='#'+r+'/'+encoded(id);
 if(periodical){u.searchParams.set('line',row.id);u.searchParams.set('view',row.lang);u.hash='';return u.href}
 if(section==='theoria'){
  let p=new URLSearchParams(location.hash.split('?')[1]||'');p.delete('chapter');
  const mode=$('.reader [data-mode="split"].active,.reader [data-mode="split"][aria-pressed="true"]')?'split':row.lang;
  // Native canonical parser accepts only a language in the passage URL, not split.
  u.hash=base+'/'+row.lang+'/'+row.id+(p.size?'?'+p:'');
 }else if(section==='poesia'){
  const p=new URLSearchParams(location.hash.split('?')[1]||'');
  // A version-specific native route is required for reliable citation.
  p.set('version',row.version);p.set('line',row.id);
  // Native poem resolver identifies source/translations from this version; preserve current mode if supplied.
  if(!p.has('mode'))p.set('mode',row.lang==='en'?'translation':'source');
  u.hash=base+'?'+p;
 }else if(section==='gens'){
  if(route()[0]==='kratka-forma')return null;
  const mode=row.lang==='en'?'en':'sr',chosen=$('#translation-choice,#tale-translation-choice')?.value||route()[4];
  u.hash=base+'/'+row.id+(mode!=='sr'?'/'+mode+(chosen?'/'+encoded(chosen):''):'');
 }else if(section==='acta'&&!periodical){
  const mode=route()[2]||row.lang;u.hash=base+'/'+mode+'/p-'+row.id;
 }else if(section==='epistulae'){
  const v=route(),mode=v[2]||row.lang,tail=v.slice(3).filter((x,i)=>i<2&&['v','pair'].includes(v[3]));
  u.hash=base+'/'+mode+(tail.length?'/'+tail.map(encoded).join('/'):'')+'/'+row.id;
 }else if(section==='mediaevalia'){const n=row.id.match(/^p(\d+)$/)?.[1];if(!n)return null;const q=new URLSearchParams(location.hash.split('?')[1]||'');q.set('p',n);u.hash=base+'?'+q;}else if(section==='stilus'){u.hash=base+(route()[2]==='v2'?'/v2':'')+'/'+encoded(row.id)}else if(config.native){u.hash=base+'/'+row.id;if(section!=='vita')u.searchParams.set('view',row.lang)}
 else if(periodical)return null;
 return u.href;
}
function domRecords(){
 const out=[];
 for(const pane of $$(config.panes).filter(validNode)){
  for(const el of $$(config.rows,pane).filter(validNode)){
   if(section==='poesia'&&!el.querySelector('.verse-text'))continue;
   const nodes=el.matches('.drama-pair')?$$(':scope > div > p',el):[section==='poesia'?$('.verse-text',el):el];
   for(const node of nodes.filter(Boolean)){
    const language=paneLanguage(pane,node);
    let id=el.dataset.passageId||el.dataset.line||el.dataset.para||el.dataset.sourceLine||el.dataset.phParagraph||el.id||'',version=el.dataset.version||pane.dataset.col||pane.dataset.pane||language;
    if(section==='gens'){if(route()[0]==='kratka-forma'){id=node.closest('details')?'answer':'body';version=language}else{id=id.match(/(?:line-|p)(\d+)$/)?.[1];if(!id)continue;version=language}}
    const content=textSegments(node).text;
    if(!id||!content.trim())continue;
    out.push({id,version,lang:language,text:content,el:node,owner:el});
   }
  }
 }
 return out;
}
function recordKey(x){return [x.id,x.version||x.lang,x.lang].join('|')}
async function allRecords(){
 const dom=domRecords(),native=nativeData();
 if(native){
  try{const records=native.records();if(Array.isArray(records)&&records.length)return {records,full:true}}catch{}
 }
 if(!periodical&&section==='poesia'&&$('.wordpairs')&&typeof data!=='undefined'&&typeof versionStanzas==='function'){
  const poem=data.poems?.find(x=>x.id===route()[1]);
  if(poem)try{
   for(const id of new Set(dom.map(r=>r.version))){
    const v=poem.versions.find(x=>x.id===id);if(!v)continue;
    const lines=(await versionStanzas(v)).flatMap(st=>st.lines||[]);
    const byId=new Map(lines.map(line=>[line.id,line.text]));
    const requested=new URLSearchParams(location.hash.split('?')[1]||'').get('script')||(lang()==='sr-Latn'?'lat':lang()==='sr-Cyrl'?'cy':'original');
    const script=typeof sourceS==='function'?sourceS(v,requested):requested;
    for(const row of dom.filter(x=>x.version===id))if(byId.has(row.id)){const raw=String(byId.get(row.id));row.text=script==='lat'&&typeof toLatin==='function'?toLatin(raw):script==='cy'&&typeof toCyr==='function'?toCyr(raw):raw;}
   }
  }catch{}
 }
 if(!periodical&&section==='theoria'&&typeof readChapterManifest==='function'&&typeof readChapterFile==='function'&&typeof paragraphPassages==='function'&&typeof works!=='undefined'){
  let w=works.find(x=>x.id===route()[1]);const params=new URLSearchParams(location.hash.split('?')[1]||'');
  if(w&&params.get('edition')==='raw'&&typeof hasReadingEdition==='function'&&hasReadingEdition(w)&&typeof philRawWork==='function')w=philRawWork(w);
  if(w?.chapter_manifest){
   try{
    const m=await readChapterManifest(w),languages=[...new Set($$(config.panes).map(x=>x.dataset.pane))].filter(x=>x==='sr'||x==='en');
    const records=[];
    for(const chapter of m.chapters){
     for(const language of languages){
      if(!chapter[language])continue;
      const part=await readChapterFile(w,chapter,language),raw=paragraphPassages(part.text);
      const front=typeof technicalFrontmatterEnd==='function'?technicalFrontmatterEnd(w,language,part.text):0;
      for(let i=0;i<raw.length;i++){
       // Chapter data is SHA verified by the native reader; its ids are canonical.
       // Skip exact hidden source apparatus if native reader exposes its policy.
       const p={...raw[i],id:part.ids[i],archiveLines:part.lines[i]};
       if(typeof isSourceApparatus==='function'&&isSourceApparatus(w,language,p,front))continue;
       const text=language==='sr'&&typeof sourceDisplayText==='function'?sourceDisplayText(w,p.text):p.text;
       if(text.trim())records.push({id:p.id,version:language,lang:language,text,chapter:chapter.id});
      }
     }
    }
    if(records.length)return {records,full:true};
   }catch(e){console.warn('Reader search chapter index:',e);return {records:dom,full:false}}
  }
 }
 return {records:dom,full:!config.native&&!$('.direct-load-status')};
}
let currentKey='',ui=null,panel=null,query='',all=[],hits=[],cursor=-1,limit=30,request=0,back=null,pending=null,frame=0,booted=false,open=false,focusMethod=null,scopeFull=true,indexKey='',indexPromise=null,markTarget=null,progress=null,navigator=null;
function B(text,fn,cls){const b=document.createElement('button');b.type='button';b.textContent=text;b.className=cls||'';b.onclick=fn;return b}
function activeModeKey(){return key()+'|'+lang()+'|'+(section==='stilus'&&route()[2]==='v2'?'v2':'')+'|'+$$(config.panes).map(p=>p.dataset.col||p.dataset.pane||p.getAttribute('lang')||p.querySelector('[lang]')?.getAttribute('lang')||'').join(',')+'|'+($('.drama-translation [aria-pressed="true"]')?.dataset.mode||'')+'|'+(new URLSearchParams(location.hash.split('?')[1]||'').get('edition')||'')+'|'+($('#speaker')?.value||'')+'|'+($('#alphabet')?.textContent||'')+'|'+($('#reader-script')?.value||'')+'|'+($('#translation-choice,#tale-translation-choice')?.value||'')+'|'+(new URLSearchParams(location.hash.split('?')[1]||'').get('script')||'')+'|'+(new URLSearchParams(location.hash.split('?')[1]||'').get('gloss')||'')}
function capture(){
 let rows=domRecords();const row=rows.find(x=>{let r=x.el.getBoundingClientRect();return r.bottom>100&&r.top<innerHeight})||rows[0];
 return {url:location.href,y:scrollY,row:row?{id:row.id,version:row.version,lang:row.lang}:null,scrolls:$$(config.panes).map(p=>p.scrollTop)};
}
function resetMark(){
 document.querySelectorAll('.sl-search-current').forEach(e=>e.classList.remove('sl-search-current'));
 if(window.CSS?.highlights)CSS.highlights.delete('sl-reader-search');
 markTarget=null;
}
function jumpDOM(rec,occurrence){
 const matching=domRecords().filter(x=>recordKey(x)===recordKey(rec));
 const row=matching[0]||domRecords().find(x=>x.id===rec.id&&x.lang===rec.lang);
 if(!row)return false;
 resetMark();row.owner.classList.add('sl-search-current');markTarget=row.owner;
 const seg=textSegments(row.el),m=mapped(seg.text),q=fold(query);let match=-1,at=0;
 for(let i=0;i<=occurrence;i++){match=m.value.indexOf(q,at);if(match<0)break;at=match+q.length}
 let range=null;
 if(match>=0&&window.Highlight&&CSS?.highlights){
  const a=m.starts[match],b=m.ends[match+q.length-1],first=seg.nodes.find(n=>a>=n.start&&a<n.end),last=seg.nodes.find(n=>b>n.start&&b<=n.end);
  if(first&&last){try{range=document.createRange();range.setStart(first.node,a-first.start);range.setEnd(last.node,b-last.start);CSS.highlights.set('sl-reader-search',new Highlight(range))}catch{}}
 }
 const targetRect=range?.getBoundingClientRect()||row.el.getBoundingClientRect();
 row.owner.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
 return true;
}
function choose(i){
 if(!hits.length)return;
 cursor=(i+hits.length)%hits.length;limit=Math.max(limit,Math.ceil((cursor+1)/30)*30);
 const h=hits[cursor];if(!back)back=capture();
 if(jumpDOM(h.rec,h.occurrence)){
  // Same currently displayed witness: navigate in place, avoiding a mode/edition re-render.
  const url=getURL(h.rec);if(url&&!periodical&&section!=='gens'&&section!=='poesia'&&section!=='theoria'&&section!=='epistulae')history.replaceState(history.state,'',url);
 }else{
  // Native work route opens the correct chapter and preserves the native anchor convention.
  const url=getURL(h.rec);
  if(!url)return;
  pending={rec:h.rec,occurrence:h.occurrence,key:currentKey,mode:$('.drama-translation [aria-pressed="true"]')?.dataset.mode};
  // Prefer section-specific navigation, preserving active parallel mode where supported.
  if(h.rec.chapter&&section==='theoria'&&typeof goReaderChapter==='function'&&typeof works!=='undefined'){
   const w=works.find(x=>x.id===route()[1]);
   if(w){const p=new URLSearchParams(location.hash.split('?')[1]||'');p.set('chapter',h.rec.chapter);const mode=$('.reader [data-mode="split"].active,.reader [data-mode="split"][aria-pressed="true"]')?'split':h.rec.lang;location.hash='#delo/'+encoded(w.id)+'/'+mode+'?'+p;renderControls();return}
  }
  location.hash=new URL(url).hash;
 }
 renderControls();
}
function goBack(){
 if(!back)return;const state=back;back=null;resetMark();
 if(location.href!==state.url&&new URL(state.url).hash!==location.hash){
  pending={restore:state,key:currentKey};location.hash=new URL(state.url).hash;
 }else restore(state);
}
function restore(s){if(s.row){const r=domRecords().find(x=>recordKey(x)===recordKey(s.row));r?.owner.scrollIntoView({block:'center',inline:'nearest'})} window.scrollTo(0,s.y);$$(config.panes).forEach((p,i)=>{if(s.scrolls[i]!=null)p.scrollTop=s.scrolls[i]});}
function addSnippet(where,h){
 const text=h.rec.text,start=Math.max(0,h.start-65),end=Math.min(text.length,h.end+85);
 const a=document.createElement('span');a.textContent=(start?'…':'')+text.slice(start,h.start);
 const m=document.createElement('mark');m.textContent=text.slice(h.start,h.end);
 const b=document.createElement('span');b.textContent=text.slice(h.end,end)+(end<text.length?'…':'');
 where.append(a,m,b);
}
function renderControls(){
 if(!panel)return;
 const l=labels(),count=$('.sl-search-count',panel),p=$('.sl-search-prev',panel),n=$('.sl-search-next',panel),list=$('.sl-search-results',panel);
 count.textContent=hits.length?(cursor<0?'0':cursor+1)+' / '+hits.length+' '+l.shown:query?l.none:'';
 p.disabled=n.disabled=!hits.length;
 $('.sl-search-back',panel).disabled=!back;
 list.replaceChildren();
 for(let i=0;i<Math.min(hits.length,limit);i++){
  const h=hits[i],b=document.createElement('a'),url=getURL(h.rec);
  if(url)b.href=url;else{b.role='button';b.tabIndex=0}
  b.className='sl-search-result';b.setAttribute('aria-current',i===cursor?'true':'false');b.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();choose(i)};b.onkeydown=e=>{if(e.key===' '){e.preventDefault();choose(i)}};
  const name=document.createElement('small');name.textContent=(h.rec.lang==='en'?l.en:periodical&&h.rec.el?.closest('[data-sl-origin-source=translation]')?t('Српски превод','Srpski prevod','Serbian translation'):l.src)+' · '+(h.rec.chapter? h.rec.chapter+' · ':'')+(h.ordinal+1);
  b.append(name);addSnippet(b,h);list.append(b);
 }
 if(hits.length>limit)list.append(B(l.more,()=>{limit+=30;renderControls()}));
 const ruler=$('.sl-search-ruler',panel);ruler.replaceChildren();ruler.hidden=!hits.length;
 if(hits.length){const seen=new Set();for(const obj of hits.map((h,i)=>({h,i}))){
  const position=(obj.h.position||0)*100,k=Math.round(position*2);if(seen.has(k))continue;seen.add(k);
  const b=B('',()=>choose(obj.i));b.title=(obj.i+1)+' / '+hits.length;b.setAttribute('aria-label',l.progress+' '+(obj.i+1));b.tabIndex=-1;b.style.left=Math.min(99,Math.max(0,position))+'%';ruler.append(b)
 }}
 if(navigator){navigator.querySelector('output').textContent=hits.length?(cursor<0?'0':cursor+1)+' / '+hits.length:'';navigator.querySelector('.sl-search-prev').disabled=navigator.querySelector('.sl-search-next').disabled=!hits.length;}
 updateFloater();
}
function updateFloater(){if(!navigator||!panel)return;const rect=panel.getBoundingClientRect();navigator.hidden=!open||!hits.length||rect.bottom>70&&rect.top<innerHeight-75;}
async function run(q){
 if(!panel?.isConnected){mount();if(!panel?.isConnected)return}
 q=String(q||'').trim();query=q;open=true;panel.hidden=false;limit=30;cursor=-1;hits=[];resetMark();
 const call=++request,l=labels();if(fold(q).length<2){renderControls();$('.sl-search-count',panel).textContent=l.empty;return}
 $('.sl-search-count',panel).textContent=l.loading;$('.sl-search-results',panel).replaceChildren();$('.sl-search-ruler',panel).hidden=true;
 const k=activeModeKey();
 let result;
 try{if(k!==indexKey||!indexPromise){indexKey=k;indexPromise=allRecords()}result=await indexPromise}catch{result={records:domRecords(),full:false}}
 if(call!==request||!panel?.isConnected)return;
 all=result.records;scopeFull=result.full;$('.sl-search-scope',panel).textContent=result.full?l.scoped:l.partial;
 const needle=fold(q);
 all.forEach((rec,ordinal)=>{
  const map=mapped(rec.text);let at=0,occurrence=0,index;
  while((index=map.value.indexOf(needle,at))>=0){
   const start=map.starts[index],end=map.ends[index+needle.length-1];
   if(Number.isInteger(start)&&Number.isInteger(end))hits.push({rec,ordinal,start,end,occurrence,position:all.length>1?ordinal/(all.length-1):0});
   occurrence++;at=index+needle.length;
  }
 });
 renderControls();
}
function show(){if(!open&&!back)back=capture();open=true;panel.hidden=false;ui?.setAttribute('aria-expanded','true');const input=inputNode();input?.focus({preventScroll:true})}
function hide(){
 open=false;panel.hidden=true;ui?.setAttribute('aria-expanded','false');resetMark();navigator.hidden=true;focusMethod?.focus({preventScroll:true});
}
function inputNode(){return config.native?$('#inside'):$('.sl-search-input',panel)}
function createPanel(){
 const l=labels(),block=document.createElement('section');block.className='sl-search-ui';block.hidden=!open;block.setAttribute('aria-label',l.title);
 if(!config.native){const form=document.createElement('form');form.className='sl-search-form';const input=document.createElement('input');input.type='search';input.className='sl-search-input';input.placeholder=l.hint;input.setAttribute('aria-label',l.title);input.value=query;form.append(input,B(l.title,()=>run(input.value)));form.onsubmit=e=>{e.preventDefault();run(input.value)};form.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run(input.value)}});block.append(form)}
 const group=document.createElement('div');group.className='sl-search-controls';
 const count=document.createElement('output');count.className='sl-search-count';count.setAttribute('role','status');count.setAttribute('aria-live','polite');group.append(count,B('←',()=>choose(cursor<0?hits.length-1:cursor-1),'sl-search-prev'),B('→',()=>choose(cursor+1),'sl-search-next'),B('↶',goBack,'sl-search-back'),B('×',hide,'sl-search-close'));
 for(const [cls,label] of [['prev',l.prev],['next',l.next],['back',l.back],['close',l.close]]){const b=$('.sl-search-'+cls,group);b.title=label;b.setAttribute('aria-label',label)}
 const scope=document.createElement('small');scope.className='sl-search-scope';scope.textContent=l.scope;
 const ruler=document.createElement('div');ruler.className='sl-search-ruler';ruler.hidden=true;ruler.setAttribute('aria-label',l.progress);
 const results=document.createElement('div');results.className='sl-search-results';block.append(group,scope,ruler,results);return block;
}
function makeFloater(){
 const l=labels(),el=document.createElement('div');el.className='sl-search-float';el.hidden=true;el.setAttribute('role','group');el.setAttribute('aria-label',l.title);
 const count=document.createElement('output');
 const prev=B('←',()=>choose(cursor<0?hits.length-1:cursor-1),'sl-search-prev'),next=B('→',()=>choose(cursor+1),'sl-search-next'),go=B('⌕',()=>{panel.scrollIntoView({block:'start'});inputNode()?.focus({preventScroll:true})}),close=B('×',hide);
 for(const [b,label] of [[prev,l.prev],[next,l.next],[go,l.title],[close,l.close]]){b.setAttribute('aria-label',label);b.title=label}
 el.append(prev,count,next,go,close);document.body.append(el);return el;
}
function finishPending(k){
 if(!pending||pending.key!==k)return;
 if(pending.restore){const r=pending.restore;pending=null;restore(r);return}
 if(config.native&&pending.mode){const active=$('.drama-translation [aria-pressed="true"]');const desired=$('.drama-translation [data-mode="'+pending.mode+'"]');if(desired&&active!==desired){desired.click();return}}
 if(jumpDOM(pending.rec,pending.occurrence))pending=null;
}
function mount(){
 const k=key();if(k!==currentKey){
  currentKey=k;request++;query='';all=[];hits=[];cursor=-1;pending=null;back=null;open=false;indexKey='';indexPromise=null;resetMark();navigator?.remove();navigator=null;panel?.remove();panel=null;ui?.remove();ui=null;
 }
 if(!k)return;
 if(panel?.isConnected&&!pending){if(open&&query&&activeModeKey()!==indexKey)run(query);return}
 if(!domRecords().length)return;
 const nativeInput=config.native&&$('#inside'),tools=$('.sl-reader-controls,.tale-reader-controls,.sl-study-toolbar,.page-head');
 if(!nativeInput&&!tools)return;
 if(panel?.isConnected){
  finishPending(k)
  return;
 }
 panel=createPanel();if(!navigator?.isConnected)navigator=makeFloater();
 if(nativeInput){const host=$('#hits');if(!host)return;host.replaceChildren(panel);nativeInput.value=query;nativeInput.placeholder=labels().hint;nativeInput.setAttribute('aria-label',labels().title);$('#find').textContent=labels().title;focusMethod=nativeInput;
  nativeInput.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();ev.stopImmediatePropagation();run(nativeInput.value)}},true);
  $('#find').addEventListener('click',ev=>{ev.preventDefault();ev.stopImmediatePropagation();run(nativeInput.value)},true);
 }else{
  ui=B(labels().title,show,'sl-reader-search-control');ui.setAttribute('aria-expanded',String(open));tools.append(ui);focusMethod=ui;tools.after(panel)
 }
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();hide()}});
 if(open){panel.hidden=false;renderControls()}
 finishPending(k);
 if(open&&query&&!pending&&activeModeKey()!==indexKey&&fold(query).length>=2)run(query)
}
function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;mount()})}
window.SLReaderSearch={refresh:schedule,find:run,go:choose,passages:domRecords,passageURL:getURL};
const style=document.createElement('style');style.textContent=`
.sl-search-ui{position:relative;border:1px solid var(--line,#d9d1c7);border-inline-start:3px solid var(--tone,var(--accent,#795b54));border-radius:7px;padding:12px;min-width:0;margin:10px 0;color:inherit;background:var(--paper,#fffdf8);scroll-margin-top:90px}
.sl-search-ui[hidden],.sl-search-float[hidden],.sl-search-ruler[hidden]{display:none!important}
.sl-search-form,.sl-search-controls{display:flex;align-items:center;flex-wrap:wrap;gap:7px;margin:0 0 6px}
.sl-search-form input{min-width:0;flex:1;min-height:44px;font:inherit}.sl-search-ui button,.sl-search-float button,.sl-reader-search-control{min-height:40px;font:inherit;cursor:pointer}
.sl-search-ui button:focus-visible,.sl-search-ui a:focus-visible,.sl-search-float button:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.sl-search-count{font-size:.88rem;font-weight:600;margin-inline-end:auto}.sl-search-count:empty{display:none}
.sl-search-scope{display:block;font-size:.78rem;line-height:1.5;opacity:.78;margin:2px 0 8px}
.sl-search-results{display:grid;gap:6px;max-height:240px;overflow:auto;overscroll-behavior:contain;min-width:0}
.sl-search-result{display:block;line-height:1.45;overflow-wrap:anywhere;padding:8px 10px;text-align:start;text-decoration:none;border:1px solid var(--line,#d9d1c7);border-radius:4px;color:inherit!important}
.sl-search-result small{display:block;margin-bottom:4px;color:var(--tone,var(--accent,#795b54));font-size:.75rem}
.sl-search-result[aria-current=true]{outline:2px solid var(--tone,var(--accent,#795b54));outline-offset:-2px}
.sl-search-result mark{color:#231d18;background:#f9db91;padding:0 1px;border-radius:2px}
.sl-search-ruler{position:relative;height:14px;border-radius:5px;background:color-mix(in srgb,currentColor 10%,transparent);margin:8px 2px 10px}
.sl-search-ruler button{position:absolute;width:9px;height:12px;min-height:0!important;padding:0!important;top:1px;border:0;border-radius:2px;background:var(--tone,var(--accent,#795b54));transform:translateX(-50%)}
.sl-search-current{outline:2px solid var(--tone,var(--accent,#795b54));outline-offset:2px;border-radius:3px}
::highlight(sl-reader-search){background:#f9db91;color:#211b15}
.sl-search-float{position:fixed;bottom:12px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:6px;z-index:900;max-width:calc(100vw - 24px);padding:6px 8px;border:1px solid var(--line,#c9bda9);border-radius:9px;background:var(--paper,#fffdf8);color:inherit;box-shadow:0 4px 20px #0002;white-space:nowrap}
.sl-search-float output{font-size:.82rem;font-weight:600}
html.sl-reader-dark .sl-search-ui,html.sl-reader-dark .sl-search-float{background:#252729;color:#f1ede5;border-color:#5d5b55}
@media(max-width:480px){.sl-search-ui{padding:9px}.sl-search-results{max-height:200px}.sl-search-form{display:grid;grid-template-columns:minmax(0,1fr) auto}.sl-search-controls button,.sl-search-float button{min-height:44px;min-width:38px}.sl-search-float{bottom:8px}}
`;document.head.append(style);
new MutationObserver(entries=>{if(entries.every(x=>x.target.closest?.('.sl-search-ui,.sl-search-float')))return;schedule()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-busy','hidden','lang','data-mode','aria-pressed']});
addEventListener('hashchange',schedule);addEventListener('scroll',updateFloater,{capture:true,passive:true});addEventListener('resize',updateFloater,{passive:true});schedule();
})();
