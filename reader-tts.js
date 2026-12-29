/* Optional device-local reading aloud. No network or remote speech service.
 * Source DOM remains unchanged; a temporary CSS marker follows the spoken passage.
 * Playback never starts without explicit user activation.
 */
(()=>{
'use strict';
if(window.SLReaderTTS)return;window.SLReaderTTS=true;
const section=location.pathname.split('/')[1],periodical=/\/periodika\.html$/.test(location.pathname);
// Historical originals are not modern Serbian; this module deliberately does not run in Mediaevalia.
if(section==='mediaevalia')return;
const configs={
 theoria:['delo','.reading-text[data-pane]','.passage[data-passage-id]'],
 drama:['delo','#reader article',':scope > p[id^="p"],:scope > .drama-pair[id^="p"]'],
 vita:['delo','#reader article',':scope > p[id^="p"],:scope > .drama-pair[id^="p"]'],
 fabula:['delo','#reader article',':scope > p[id^="p"],:scope > .drama-pair[id^="p"]'],
 poesia:['pesma','.verse-column[data-col]','.verse[data-line]'],
 gens:['delo|pripovetka|kratka-forma','.reader .pane,.tale-reader .tale-prose','.vline[id],p[id],:scope > p:not(.small),:scope > details.riddle-answer > p:first-of-type'],
 epistulae:['letter','.letter-body','p[id^="p-"]'],
 acta:['prilog','.reading','[data-para]'],
 stilus:['tekst','#text-body,#v2-text-body','[data-ph-paragraph]']
};
const cfg=periodical?['periodical','#reader article','p[data-source-line],p[id],p[data-para]']:configs[section];if(!cfg)return;
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s)),$=(s,r=document)=>r.querySelector(s);
const ui=()=>document.documentElement.lang||'sr-Latn',t=(lat,cy,en)=>ui().startsWith('en')?en:/cyrl/i.test(ui())?cy:lat;
const route=()=>periodical?'periodical':location.hash.slice(1).split(/[/?]/)[0];
const speech=window.speechSynthesis;
const supported=!!speech&&typeof window.SpeechSynthesisUtterance==='function';
const exclude='.sl-reader-tools,.sl-study-root,.source-apparatus-hidden,[hidden],[aria-hidden="true"],button:not(.speaker-link):not(.word):not(.footnote):not(.lexeme):not(.inline-note),.line,.line-no,.tale-num,.cite,.copy-para,.source-note-link,.source-note-toggle,.sl-critical-marker,.critical-marker,.critical-note-popup,.critical-popup-note,.source-note-popup,.source-footnote-pop,.note-popover,.inline-note .note-tip,.note-tip,.gloss,.word-gloss,.word-gloss-popup,.gloss-tip,.gloss-term,.glossary-note,.wordpairs small,.source-footnote-tip,.word-origin-tooltip,.verse-mode-actions,.passage-actions,.source-note-tooltip,.source-note-pop,.df-source-note-pop,.theoria-math-visual,script,style';
const visible=n=>n?.isConnected&&n.getClientRects().length>0&&!n.closest('[hidden],.source-apparatus-hidden');
function passageText(n){
 const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let s='',x;
 while((x=w.nextNode())){if(x.parentElement?.closest(exclude)||window.TheoriaMath?.isVisualNode?.(x))continue;s+=x.nodeValue||''}
 return s.replace(/\s+/g,' ').trim();
}
function normalizeTag(raw){return String(raw||'').trim().replace(/_/g,'-').toLowerCase()}
const routeId=()=>{try{return decodeURIComponent(location.hash.slice(1).split(/[/?]/)[1]||'')}catch{return ''}};
let vitaCatalog=null,vitaPromise=null;
function nativeContext(){
 const id=routeId();
 if(!periodical&&['drama','fabula'].includes(section)){
  const source=window.SLReaderSearchWork;
  // The native reader emits the language and exact paragraph ID for every displayed witness.
  if(source?.key!==section+':delo/'+id||typeof source.records!=='function')return null;
  try{const byId=new Map();for(const r of source.records()){if(!byId.has(r.id))byId.set(r.id,new Set());byId.get(r.id).add(r.lang)}return {byId}}catch{return null}
 }
 if(!periodical&&section==='vita'){
  // Vita's original-language metadata is the same catalogue consulted by its reader.
  // Loading this small metadata-only file sends no selected passage or other text.
  if(!vitaCatalog&&!vitaPromise)vitaPromise=fetch('/vita/catalog.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(list=>{if(Array.isArray(list))vitaCatalog=new Map(list.map(w=>[w.id,w]));schedule()}).catch(()=>{});
  return {work:vitaCatalog?.get(id)};
 }
 if(section==='stilus')return {work:window.StilusV2?.payload?.descWorks?.find(w=>w.id===id)};
 return null;
}
function language(n,p,s,ctx){
 // Never inherit the interface language. The language must identify this witness.
 let raw='';
 if(section==='poesia'&&!periodical){try{const v=data.poems.find(x=>x.id===location.hash.slice(1).split(/[/?]/)[1])?.versions?.find(x=>String(x.id)===p.dataset.col);if(!v||!full(v))return '';raw=v.language||v.lang||''}catch{return ''}}
 else {
  for(let el=n;el&&el!==document.body&&el!==document.documentElement;el=el.parentElement){if(el.hasAttribute('lang')){raw=el.getAttribute('lang');break}if(el===p.parentElement)break}
  if(!raw&&section==='theoria')raw=p.dataset.pane||'';
  if(!periodical&&['drama','fabula'].includes(section)&&ctx?.byId){
   const rowId=n.closest('[id^="p"]')?.id,known=ctx.byId.get(rowId);
   if(!known)return '';
   // The first cell in a genuine parallel row is the native original; the second is explicitly tagged en.
   raw=raw||'sr';
   if(!known.has(normalizeTag(raw).startsWith('en')?'en':'sr'))return '';
  }
  if(!periodical&&section==='vita'){
   const w=ctx?.work;
   if(!w||w.bibliography_only||w.analysis_only)return '';
   if(!raw){
    // Native Vita semantics: the English originals carry original_language=en;
    // legacy Serbian records use missing original_language, and old witnesses are gated below.
    const date=Number(String(w.year||w.writing||'').match(/\b\d{4}\b/)?.[0]||0);
    if(date&&date<1800)return '';
    raw=w.original_language||'sr';
   }
  }
  if(!raw&&section==='stilus'){
   const w=ctx?.work;if(!w)return '';
   // The analytic register identifies each witness by its own BCP47 script and year,
   // with no fallback from the interface language or from visual character guessing.
   const date=Number(w.year||0);
   if(!date||date<1800||/srpskoslov|slav(en|o)srp|српскослов|славеносрп|црквенослов/i.test([w.variety,w.period,w.genre,w.quality].join(' ')))return '';
   raw=w.language||w.original_language||w.script||'';
  }
 }
 const l=normalizeTag(raw);
 if(/^en(?:-|$)/.test(l))return 'en';
 if(!/^sr(?:-|$)/.test(l))return '';
 // Explicit historical languages are not silently coerced; detect archaic Cyrillic
 // even if older reader markup identifies a source generically as Serbian.
 if(/[ѣѢѫѪѧѦѭѬѩѨѳѲѵѴѿѾꙗꙖ]/u.test(s))return '';
 return /[А-Яа-яЂђЈјЉљЊњЋћЏџ]/u.test(s)?'sr-Cyrl':'sr-Latn';
}
function rows(){
 if(!cfg[0].split('|').includes(route()))return [];
 const list=[],ctx=nativeContext();
 for(const p of $$(cfg[1]).filter(visible)){
  for(const e of $$(cfg[2],p).filter(visible)){
   if(section==='poesia'&&!e.querySelector('.verse-text'))continue;
   const nodes=e.matches('.drama-pair')?$$(':scope > div > p',e):[section==='poesia'?$('.verse-text',e):e];
   for(const n of nodes.filter(visible)){
    const s=passageText(n),l=language(n,p,s,ctx);if(!s||!l)continue;
    list.push({n,p,s,l});
   }
  }
 }
 return list;
}
function voices(){try{return supported?speech.getVoices().filter(v=>v.localService===true):[]}catch{return []}}
function accepts(v,l){
 const tag=normalizeTag(v?.lang);if(v?.localService!==true)return false;
 if(l==='en')return /^en(?:-|$)/.test(tag);
 if(!/^sr(?:-|$)/.test(tag))return false;
 return !(/-latn(?:-|$)/.test(tag)&&l==='sr-Cyrl')&&!(/-cyrl(?:-|$)/.test(tag)&&l==='sr-Latn');
}
let bar=null,controls={},options=[],active=null,frame=0,lastSignature='',serial=0;
function el(tag,cl,txt){const n=document.createElement(tag);if(cl)n.className=cl;if(txt!=null)n.textContent=txt;return n}
function button(txt,fn){const n=el('button','',txt);n.type='button';n.addEventListener('click',fn);return n}
function clearMark(){document.querySelectorAll('.sl-tts-current').forEach(x=>x.classList.remove('sl-tts-current'))}
function finish(message){
 const old=active;active=null;++serial;clearMark();
 if(old&&supported)try{speech.cancel()}catch{}
 if(controls.status)controls.status.textContent=message||'';
 sync();
}
function sync(){
 if(!bar)return;
 const ready=options.length>0;
 controls.play.disabled=!ready||!!active;controls.pause.disabled=!active;controls.stop.disabled=!active;controls.voice.disabled=!!active||!ready;controls.speed.disabled=!!active||!ready;
 controls.pause.textContent=active?.paused?t('Nastavi','Настави','Resume'):t('Pauza','Пауза','Pause');
}
function chunks(s){
 let result=[],at=0;
 while(at<s.length){let end=Math.min(s.length,at+220);if(end<s.length){const i=s.lastIndexOf(' ',end);if(i>at)end=i}result.push(s.slice(at,end).trim());at=end;while(s[at]===' ')at++}
 return result.filter(Boolean);
}
function step(token){
 const a=active;if(!a||token!==a.token)return;
 if(a.paused){a.pending=true;return}
 if(a.index>=a.rows.length){finish(t('Čitanje završeno.','Читање завршено.','Reading finished.'));return}
 const r=a.rows[a.index];
 if(!r.n.isConnected||!visible(r.n)||passageText(r.n)!==r.s||!voices().some(v=>v.voiceURI===a.voice.voiceURI&&accepts(v,r.l))){finish(t('Prikaz ili glas je promenjen.','Приказ или глас је промењен.','The view or voice changed.'));return}
 if(!a.parts.length){
  clearMark();r.n.classList.add('sl-tts-current');
  r.n.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  a.parts=chunks(r.s);controls.status.textContent=t('Odlomak','Одломак','Passage')+' '+(a.index+1)+' / '+a.rows.length;
 }
 const voice=voices().find(v=>v.voiceURI===a.voice.voiceURI&&accepts(v,r.l));
 if(!voice){finish(t('Glas više nije dostupan.','Глас више није доступан.','Voice no longer available.'));return}
 const u=new SpeechSynthesisUtterance(a.parts.shift());u.voice=voice;u.lang=voice.lang;u.rate=a.speed;
 // A single utterance at a time avoids platform queue limits.
 a.utterance=u;u.onend=()=>{if(active?.token!==token)return;if(!a.parts.length)a.index++;step(token)};
 u.onerror=()=>{if(active?.token===token)finish(t('Čitanje nije dostupno na ovom uređaju.','Читање није доступно на овом уређају.','Reading aloud is unavailable on this device.'))};
 try{speech.speak(u)}catch{finish(t('Čitanje nije dostupno na ovom uređaju.','Читање није доступно на овом уређају.','Reading aloud is unavailable on this device.'))}
}
function start(){
 if(active||!supported)return;
 const opt=options.find(o=>o.id===controls.voice.value);if(!opt)return;
 const current=rows().filter(r=>r.p===opt.p&&r.l===opt.l),voice=voices().find(v=>v.voiceURI===opt.voice.voiceURI&&accepts(v,opt.l));if(!current.length||!voice)return;
 // If another application already uses the browser synthesizer, do not interrupt it.
 if(speech.speaking||speech.pending){controls.status.textContent=t('Zaustavite drugo čitanje.','Зауставите друго читање.','Stop the other speech playback first.');return}
 let index=current.findIndex(r=>{const q=r.n.getBoundingClientRect();return q.bottom>Math.max(0,r.p.getBoundingClientRect().top)+2});if(index<0)index=0;
 active={token:++serial,rows:current,index,voice,speed:Number(controls.speed.value),parts:[],paused:false,pending:false,url:location.href};
 sync();step(serial);
}
function pause(){
 const a=active;if(!a)return;
 try{if(a.paused){a.paused=false;speech.resume();if(a.pending){a.pending=false;step(a.token)}}else{a.paused=true;speech.pause()}sync()}catch{finish()}
}
function mount(host){
 bar=el('section','sl-tts-controls');bar.setAttribute('aria-label',t('Čitanje naglas','Читање наглас','Read aloud'));
 const title=el('strong','',t('Čitanje naglas','Читање наглас','Read aloud')),line=el('div','sl-tts-line');
 controls.voice=el('select');controls.voice.setAttribute('aria-label',t('Jezik i glas','Језик и глас','Language and voice'));
 controls.speed=el('select');controls.speed.setAttribute('aria-label',t('Brzina čitanja','Брзина читања','Reading speed'));
 for(const rate of [.75,1,1.25,1.5]){const o=el('option','',rate+'×');o.value=rate;o.selected=rate===1;controls.speed.append(o)}
 controls.play=button(t('Čitaj','Читај','Read aloud'),start);controls.pause=button(t('Pauza','Пауза','Pause'),pause);controls.stop=button(t('Zaustavi','Заустави','Stop'),()=>finish());
 controls.status=el('output','sl-tts-status');controls.status.setAttribute('aria-live','polite');
 line.append(controls.voice,controls.speed,controls.play,controls.pause,controls.stop);bar.append(title,line,controls.status);host.append(bar);
}
function scan(){
 frame=0;const host=$('.sl-reader-tools'),data=host?rows():[];
 if(!host||!data.length){if(active)finish();bar?.remove();bar=null;lastSignature='';return}
 if(active){const rendered=new Map(data.map(r=>[r.n,r.l]));if(active.url!==location.href||active.rows.some(r=>!r.n.isConnected||rendered.get(r.n)!==r.l))finish()}
 if(!bar?.isConnected){if(active)finish();bar=null;lastSignature='';mount(host)}
 const vv=voices(),panes=[...new Set(data.map(r=>r.p))],available=[];
 for(const p of panes)for(const l of new Set(data.filter(r=>r.p===p).map(r=>r.l)))for(const v of vv.filter(v=>accepts(v,l)))available.push({id:available.length+'',p,l,voice:v,label:(l==='en'?'English':l==='sr-Cyrl'?'Српски':'Srpski')+' · '+v.name});
 const sig=ui()+'|'+available.map(x=>x.l+'|'+x.voice.voiceURI+'|'+panes.indexOf(x.p)).join(';')+'|'+panes.length+'|'+data.map(x=>x.l).filter((x,i,a)=>a.indexOf(x)===i).join(',');
 if(sig===lastSignature&&options.every((x,i)=>x.p===available[i]?.p))return;
 if(active)finish();lastSignature=sig;const prev=options.find(x=>x.id===controls.voice.value);options=available;controls.voice.replaceChildren();
 for(const o of options){const op=el('option','',o.label+(panes.length>1?' · '+(panes.indexOf(o.p)+1):''));op.value=o.id;if(prev?.p===o.p&&prev?.voice.voiceURI===o.voice.voiceURI)op.selected=true;controls.voice.append(op)}
 $('.sl-tts-line',bar).hidden=!options.length;
 const missing=[...new Set(data.map(r=>r.l))].filter(l=>!available.some(o=>o.l===l));controls.status.textContent=!supported?t('Uređaj ne podržava čitanje naglas.','Уређај не подржава читање наглас.','This device does not support reading aloud.'):!options.length?t('Na uređaju nema odgovarajućeg glasa.','На уређају нема одговарајућег гласа.','No matching voice is installed on this device.'):missing.some(l=>l.startsWith('sr'))?t('Srpski glas nije dostupan.','Српски глас није доступан.','No Serbian voice is available.'):t('Koristi glas sa uređaja.','Користи глас са уређаја.','Uses a voice on this device.');
 sync();
}
function schedule(){if(!frame)frame=requestAnimationFrame(scan)}
const style=el('style');style.textContent='.sl-tts-controls{width:100%;min-width:0;border-top:1px solid var(--line,#bdb5aa);padding:.55rem 0;line-height:1.4}.sl-tts-controls strong{font-size:.85rem}.sl-tts-line{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;margin:.35rem 0;min-width:0}.sl-tts-line[hidden]{display:none!important}.sl-tts-line select{max-width:100%;min-width:0}.sl-tts-controls select,.sl-tts-controls button{font:inherit;min-height:38px;font-size:.8rem;color:inherit}.sl-tts-status{display:block;font-size:.78rem}.sl-tts-current{outline:2px solid var(--tone,#7b6d42);outline-offset:2px;border-radius:3px;background:color-mix(in srgb,var(--tone,#c7a654) 14%,transparent)}.sl-reader-dark .sl-tts-current{outline-color:#e2c277}@media(max-width:600px){.sl-tts-controls select,.sl-tts-controls button{min-height:44px}}';document.head.append(style);
new MutationObserver(es=>{if(es.every(e=>e.target.closest?.('.sl-tts-controls')))return;schedule()}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['lang','hidden','aria-busy','aria-pressed','data-mode']});
if(supported)speech.addEventListener?.('voiceschanged',schedule);
addEventListener('hashchange',()=>{if(active)finish();schedule()});addEventListener('pagehide',()=>{if(active)finish()});schedule();
})();
