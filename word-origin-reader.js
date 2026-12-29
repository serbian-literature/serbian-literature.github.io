/* Shared opt-in reader annotation. Dictionary forms are the conservative,
   attributed Stilus extraction, not contextual etymological inference.
   CSS Custom Highlights keep original DOM/source offsets unchanged. */
(function(root){
'use strict';
if(root.SLWordOriginReader)return;
const section=root.SLWordOriginLoader?.section||location.pathname.split('/').filter(Boolean)[0],periodical=location.pathname.endsWith('/periodika.html');
const keys=['turkish','german','french','italian','hungarian','russian','greek','latin','english','arabic','persian','unknown'];
const labels=[
 ['Turcizmi','Turkish loans','Турцизми'],['Germanizmi','German loans','Германизми'],['Galicizmi','French loans','Галицизми'],['Italijanizmi','Italian loans','Италијанизми'],['Hungarizmi','Hungarian loans','Хунгаризми'],['Rusizmi','Russian loans','Русизми'],['Grecizmi','Greek loans','Грецизми'],['Latinizmi','Latin loans','Латинизми'],['Anglicizmi','English loans','Англицизми'],['Arabizmi','Arabic loans','Арабизми'],['Persizmi','Persian loans','Персизми'],['Neutvrđeno','Unclassified','Неутврђено']
];
const defaults=['#FFD39B','#B5D7FF','#D9C2FF','#A8E8DC','#D9E9A1','#FFB5B5','#FFE381','#B5E5F5','#FFC1DE','#D1B49C','#C3C9E8','#DDDDDD'];
const storage='sl.origin.palette.v1',safeColor=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
let cfg={colors:[...defaults],shown:keys.map((_,i)=>i!==11)};
try{const v=JSON.parse(localStorage.getItem(storage)||'null');if(v){cfg.colors=keys.map((_,i)=>safeColor(v.colors?.[i])?v.colors[i]:defaults[i]);cfg.shown=keys.map((_,i)=>typeof v.shown?.[i]==='boolean'?v.shown[i]:i!==11)}}catch{}
const save=()=>{try{localStorage.setItem(storage,JSON.stringify(cfg))}catch{}};
const $=s=>document.querySelector(s),all=(s,scope=document)=>Array.from(scope.querySelectorAll(s));
const lang=()=>document.documentElement.lang||'sr-Cyrl';
const T=(lat,en,cy)=>lang().startsWith('en')?en:lang().toLowerCase().includes('latn')?lat:cy;
const fmt=n=>Number(n).toLocaleString(lang().startsWith('en')?'en':'sr-RS',{maximumFractionDigits:0}),pct=(n,total)=>total?(n/total*100).toLocaleString(lang().startsWith('en')?'en':'sr-RS',{maximumFractionDigits:2})+'%':'—';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cy=Array.from('абвгдђежзијклљмнњопрстћуфхцчџш'),la='a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š'.split(' '),lat=new Map(cy.map((c,i)=>[c,la[i]]));
function normalize(w){return Array.from(String(w).toLowerCase().normalize('NFC')).map(c=>'čćšžđ'.includes(c)?c:c.normalize('NFD').replace(/\p{M}/gu,'')).map(c=>lat.get(c)||c).join('')}
const srCode=l=>/^(?:sr(?:[-_]|$)|sh$|srp$)/i.test(String(l||''));
const isOriginRole=x=>!x||!/(?:translation|translated|prevod|превод)/i.test(String(x));
const sourceKnown=(w,defaultSR=true)=>!!w&&isOriginRole(w.source_role||w.source_text_role||w.role)&&!w.source_translator&&!w.original_author&&(!w.original_language&&!w.language_code&&!w.language?defaultSR:srCode(w.original_language||w.language_code||w.language));
const requested=()=>{const [h,q='']=location.hash.slice(1).split('?');return {parts:h.split('/').map(s=>{try{return decodeURIComponent(s)}catch{return s}}),params:new URLSearchParams(q)}};
const visible=e=>!!e&&!e.closest('[hidden],[aria-hidden="true"]')&&(typeof e.getClientRects!=='function'||e.getClientRects().length>0);
const foreign=e=>{const l=e.closest('[lang]')?.getAttribute('lang');return !!l&&!srCode(l)};
const explicitForeign=e=>{let l=e.getAttribute('lang');return !!l&&!srCode(l)};
let catalogPromise=null;
async function catalog(){
 if(!catalogPromise)catalogPromise=fetch('/'+section+'/catalog.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Catalogue unavailable');return r.json()}).catch(e=>{catalogPromise=null;throw e});
 return catalogPromise
}
const paratextSelector=".reader-paratext,.paratext,.chapter-heading,[data-sl-paratext]";
function result(blocks,reason=''){return{blocks:blocks.filter(b=>visible(b)&&!b.closest(paratextSelector)),reason}}
const skipReason=()=>T('Ovaj prikaz nije potvrđen srpski izvorni tekst (prevod, drugi jezik ili samo bibliografski zapis).','This view is not a confirmed Serbian original (translation, another language, or bibliographic record only).','Овај приказ није потврђен српски изворни текст (превод, други језик или само библиографски запис).');
async function sourceBlocks(){
 const {parts,params}=requested(),id=parts[1];let blocks=[];
 try{
  if(periodical){
   const a=$('#reader article[data-sl-origin-source="sr"]');return result(a?all(':scope > p',a):[],skipReason())
  }
  if(section==='theoria'&&parts[0]==='delo'){
   const w=typeof works!=='undefined'?works.find(x=>x.id===id):null;
   if(!sourceKnown(w))return result([],skipReason());
   return result(all('.reading-text[data-pane="sr"]:not([aria-busy="true"]) .passage:not([hidden])'),skipReason())
  }
  if(section==='poesia'&&parts[0]==='pesma'){
   const p=typeof data!=='undefined'?data.poems?.find(x=>x.id===id):null;if(!p)return result([],skipReason());
   for(const c of all('.verse-column[data-col]')){const v=p.versions.find(x=>String(x.id)===c.dataset.col);if(v&&['source','original'].includes(v.kind)&&sourceKnown(v)&&sourceKnown(p)&&srCode(v.language||v.lang||'sr'))blocks.push(...all('.verse-text',c))}
   return result(blocks,skipReason())
  }
  if(section==='gens'&&['delo','pripovetka','kratka-forma'].includes(parts[0])){
   let p=null;
   if(parts[0]==='kratka-forma')p=typeof shortForms!=='undefined'?shortForms.find(x=>x.id===id):null;
   else if(typeof byId!=='undefined')p=byId.get(typeof duplicateById!=='undefined'?duplicateById.get(id)?.variant_id||id:id);
   if(!p||p.source_status==='linked_original'||!sourceKnown(p))return result([],skipReason());
   if(parts[0]==='delo'){for(const v of all('.reader .verse[lang]'))if(srCode(v.lang||v.getAttribute('lang')))blocks.push(...all('.vline',v))}
   else if(parts[0]==='kratka-forma'){for(const v of all('.tale-reader .tale-prose[lang]'))if(srCode(v.getAttribute('lang'))){const direct=v.querySelector(':scope > p:not(.small)');if(direct)blocks.push(direct);if(v.querySelector('.riddle-answer[open]'))blocks.push(...all('.riddle-answer[open] > p:not(.small)',v))}}
   else {for(const v of all('.tale-reader .tale-prose[lang]'))if(srCode(v.getAttribute('lang')))blocks.push(...all(':scope > p:not(.small)',v))}
   return result(blocks,skipReason())
  }
  if(section==='epistulae'&&parts[0]==='letter'){
   const l=typeof letters!=='undefined'?letters.find(x=>x.id===id):null;if(!l||['linked','lost'].includes(l.status)||!root.EpPhilology)return result([],skipReason());
   const mode=typeof letterMode!=='undefined'?letterMode:'sr',ui=document.documentElement.lang||'sr-Cyrl'; // actual app's global language
   const eligible=v=>!!v&&v.view==='original'&&srCode(v.record?.language||l.language)&&v.text;
   if(mode==='both'){
    const pair=EpPhilology.pair(l,ui,parts[3]==='pair'?parts[4]:null);if(pair)for(const [i,v] of [pair.left,pair.right].entries())if(eligible(v))blocks.push(...all('.letter-body .ep-parallel-p[id^="p-'+i+'-"]'));
   }else if(mode!=='en'&&mode!=='source'){
    const v=EpPhilology.selected(l,mode,parts[3]==='v'?parts[4]:null,ui);
    if(eligible(v)&&(!(parts[3]==='v')||parts[4]===v.versionId))blocks=all('.letter-body p.paragraph');
   }
   return result(blocks,skipReason())
  }
  if(section==='acta'&&parts[0]==='prilog'){
   const w=typeof db!=='undefined'?db.rows?.find(x=>x.id===id):null;
   if(!sourceKnown(w)||w.type==='translation')return result([],skipReason());
   return result(all('.reader-card .reading[lang^="sr"] .para-text'),skipReason())
  }
  if(['drama','fabula','vita'].includes(section)&&parts[0]==='delo'){
   const records=await catalog(),w=records.find(x=>x.id===id);if(!sourceKnown(w)||w.bibliography_only)return result([],skipReason());
   const blocks=all('#reader article p').filter(p=>!explicitForeign(p)&&!p.closest('[lang="en"],[lang^="en-"]'));const note=$('#reader article [data-sl-paratext]')?T('Prikazan je naslovni deo, bez teksta za analizu.','The displayed title matter has no text to analyse.','Приказан је насловни део, без текста за анализу.'):skipReason();return result(blocks,note)
  }
  if(section==='stilus'&&parts[0]==='tekst'){
   const p=root.StilusV2?.payload,w=p?.workMap?.get(id),d=p?.v2Dossiers?.get(id),host=$('#v2-text-body,#text-body');
   if(!host||!srCode(d?.language||w?.script||'')||!w||!isOriginRole(w.source_role))return result([],skipReason());
   if(!host.querySelector('[data-ph-paragraph],.passage,p,span[id]')&&!host.querySelector('span'))return result([],skipReason());
   return result([host],skipReason())
  }
 }catch(err){console.warn('Origin source eligibility:',err.message)}
 return result([],skipReason())
}
const excludes='[hidden],[aria-hidden="true"],button,.speaker-link,input,select,textarea,summary,nav,svg,math,.katex,.MathJax,.source-footnote-tip,.source-footnote-body,.footnote-popup,.source-note-popup,.source-note-wrap,.source-note-toggle,.source-note-link,.epistle-marker,.translation-margin,.passage-copy,.copy-para,.line-no,a.line,.tale-num,.paratext,.reader-paratext,.chapter-heading,[data-sl-paratext],.gloss-info,.wordpairs small,.sl-origin-panel,.sl-origin-toggle,sup,.source-apparatus-hidden';
function excluded(e){return e.matches(excludes)||explicitForeign(e)}
function collect(block){
 let text='',segments=[];
 const gap=()=>{if(text&&!/\s$/.test(text))text+=' '};
 const walk=n=>{if(n.nodeType===3){const v=n.nodeValue||'';if(v){segments.push({node:n,start:text.length,end:text.length+v.length});text+=v}return}if(n.nodeType!==1)return;if(n!==block&&excluded(n)){gap();return}if(n.tagName==='BR'){gap();return}for(const c of n.childNodes)walk(c)};
 walk(block);return{text,segments}
}
function spansFor(segments,start,end,from=0){
 let out=[];for(let i=from;i<segments.length;i++){const s=segments[i];if(s.end<=start)continue;if(s.start>=end)break;const a=Math.max(start,s.start)-s.start,b=Math.min(end,s.end)-s.start;if(b>a)out.push({node:s.node,start:a,end:b})}return out
}
const supportsHighlights=()=>typeof root.Highlight==='function'&&!!root.CSS?.highlights&&typeof document.createRange==='function';
let dictionary=null,dictPromise=null,enabled=false,activePanel=null,serial=0,refreshTimer=0,annotating=false,observer=null,lastFingerprint='',fallbackNodes=[],stats=null,rangeLists=null,cssLink=null;
function loadDict(){if(!dictPromise)dictPromise=fetch('/stilus/data/lexical-origin/dictionary.json?v=20261229morph2',{cache:'default'}).then(r=>{if(!r.ok)throw Error('Dictionary unavailable');return r.json()}).then(d=>{if(!d.forms||d.groups?.join('|')!==keys.slice(0,11).join('|'))throw Error('Dictionary schema mismatch');dictionary=d;return d}).catch(e=>{dictPromise=null;throw e});return dictPromise}
function css(){if(!cssLink){cssLink=document.createElement('link');cssLink.rel='stylesheet';cssLink.href='/word-origin-reader.css?v=20261228origin1';document.head.append(cssLink)}applyColors()}
function contrast(hex){let r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);return (.299*r+.587*g+.114*b)>=140?'#161616':'#FFFFFF'}
function applyColors(){keys.forEach((k,i)=>{document.documentElement.style.setProperty('--sl-origin-'+k,cfg.colors[i]);document.documentElement.style.setProperty('--sl-origin-fg-'+k,contrast(cfg.colors[i]))})}
function clearMarks(){
 if(root.CSS?.highlights)for(const k of keys)root.CSS.highlights.delete('sl-origin-'+k);
 // Only elements created by this module are removed; existing source elements
 // (including note and speaker controls) are never replaced.
 if(fallbackNodes.length){annotating=true;const parents=new Set();for(const n of fallbackNodes){if(n.isConnected){const p=n.parentNode;parents.add(p);p.replaceChild(document.createTextNode(n.textContent),n)}}parents.forEach(p=>p.normalize());fallbackNodes=[];observer?.takeRecords();annotating=false}
}
function applyRanges(){
 if(!rangeLists)return;
 if(supportsHighlights()){
  for(let i=0;i<keys.length;i++){root.CSS.highlights.delete('sl-origin-'+keys[i]);if(!cfg.shown[i])continue;let h=new root.Highlight();for(const r of rangeLists[i])h.add(r);if(h.size)root.CSS.highlights.set('sl-origin-'+keys[i],h)}
 }
}
function renderFallback(pieces){
 // For browsers without Custom Highlight support. Split only source text nodes
 // and keep all surrounding markup/listeners; disable restores the text.
 annotating=true;
 for(const [node,parts] of pieces.entries()){
  if(!node.isConnected||!node.parentNode)continue;
  const original=node.nodeValue,frag=document.createDocumentFragment();let cursor=0;
  for(const p of parts.sort((a,b)=>a.start-b.start)){if(p.start<cursor||!cfg.shown[p.group])continue;if(p.start>cursor)frag.append(document.createTextNode(original.slice(cursor,p.start)));const s=document.createElement('span');s.className='sl-origin-word';s.dataset.origin=keys[p.group];s.textContent=original.slice(p.start,p.end);frag.append(s);fallbackNodes.push(s);cursor=p.end}
  if(cursor<original.length)frag.append(document.createTextNode(original.slice(cursor)));node.parentNode.replaceChild(frag,node)
 }
 observer?.takeRecords();annotating=false
}
function fingerprint(blocks){return blocks.map(b=>b.tagName+':'+(b.id||b.dataset.line||'')+':'+b.textContent.length+':'+b.textContent.slice(0,30)+':'+b.textContent.slice(-20)).join('|')}
function panel(){
 const b=$('.sl-origin-toggle');if(!b)return null;
 if(activePanel?.isConnected&&activePanel.dataset.originLang===lang()&&activePanel.previousElementSibling===(b.closest('.sl-reader-tools')||b.closest('.drama-translation')||b.parentElement))return activePanel;
 activePanel?.remove();activePanel=null;
 const p=document.createElement('section');p.className='sl-origin-panel';p.dataset.originLang=lang();p.setAttribute('aria-label',T('Podešavanje porekla reči','Word-origin settings','Подешавање порекла речи'));
 p.innerHTML='<div class="sl-origin-heading"><strong>'+esc(T('Poreklo reči','Word origins','Порекло речи'))+'</strong><button type="button" class="sl-origin-close" aria-label="'+esc(T('Isključi poreklo reči','Disable word origins','Искључи порекло речи'))+'">×</button></div><p class="sl-origin-method">'+esc(T('Rečnički potvrđeni oblici neposrednog jezika davaoca, ne potpuno etimološko označavanje. Nepoznato ne znači domaće. Prevod i drugi izvorni jezici nisu obojeni.','Dictionary-attested forms of the immediate donor language, not exhaustive etymological tagging. Unclassified does not mean native. Translations and other original languages are not coloured.','Речнички потврђени облици непосредног језика даваоца, не потпуно етимолошко означавање. Непознато не значи домаће. Превод и други изворни језици нису обојени.'))+'</p><div class="sl-origin-status" role="status" aria-live="polite"></div><div class="sl-origin-legend"></div><div class="sl-origin-tools"><button type="button" class="sl-origin-reset">'+esc(T('Vrati boje','Reset colours','Врати боје'))+'</button><label>'+esc(T('Proveri reč u rečniku','Look up a word','Провери реч у речнику'))+' <input class="sl-origin-lookup" type="search" inputmode="text" autocomplete="off"></label></div><div class="sl-origin-lookup-result" aria-live="polite"></div><p class="sl-origin-source">'+esc(T('Izvor: Rečnički potvrđeni oblici: Wiktionary (Kaikki/Wiktextract), 1.10.2026; srLex 1.3, CC BY-SA 4.0; dodatno Hrvatski jezični portal i istorijski izvori.','Source: Attested forms: Wiktionary (Kaikki/Wiktextract), 1 Oct 2026; srLex 1.3, CC BY-SA 4.0; additional Hrvatski jezični portal and historical sources.','Извор: Речнички потврђени облици: Wiktionary (Kaikki/Wiktextract), 1.10.2026; srLex 1.3, CC BY-SA 4.0; додатно Hrvatski jezični portal и историјски извори.'))+' <a href="https://kaikki.org/dictionary/Serbo-Croatian/index.html" target="_blank" rel="noopener">Kaikki.org ↗</a> · <a href="/stilus/data/lexical-origin/dictionary.json" target="_blank" rel="noopener">'+esc(T('Spisak oblika','Form list','Списак облика'))+' ↗</a> · <a href="/stilus/poreklo.html" target="_blank" rel="noopener">'+esc(T('Metodologija Stilusa','Stilus methodology','Методологија Стилуса'))+' ↗</a></p>';
 const host=b.closest('.sl-reader-tools')||b.closest('.drama-translation')||b.parentElement;host.insertAdjacentElement('afterend',p);activePanel=p;
 p.querySelector('.sl-origin-close').onclick=()=>toggle(false);p.querySelector('.sl-origin-reset').onclick=()=>{cfg={colors:[...defaults],shown:keys.map((_,i)=>i!==11)};save();applyColors();legend();if(!supportsHighlights())refresh(true);else applyRanges()};
 p.querySelector('.sl-origin-lookup').oninput=ev=>lookup(ev.target.value,p.querySelector('.sl-origin-lookup-result'));
 legend();return p
}
function label(i){return T(...labels[i])}
function legend(){
 const p=activePanel;if(!p?.isConnected)return;const l=p.querySelector('.sl-origin-legend');
 l.innerHTML=keys.map((k,i)=>'<label class="sl-origin-item"><input type="checkbox" data-origin-show="'+i+'" '+(cfg.shown[i]?'checked':'')+' aria-label="'+esc(label(i))+'"><input type="color" value="'+cfg.colors[i]+'" data-origin-color="'+i+'" aria-label="'+esc(T('Boja: ','Colour: ','Боја: ')+label(i))+'"><span>'+esc(label(i))+'</span><small data-origin-count="'+i+'">—</small></label>').join('');
 all('[data-origin-show]',l).forEach(e=>e.onchange=()=>{const i=+e.dataset.originShow;cfg.shown[i]=e.checked;save();if(i===11||!supportsHighlights())refresh(true);else applyRanges()});
 all('[data-origin-color]',l).forEach(e=>e.oninput=()=>{const i=+e.dataset.originColor;if(safeColor(e.value)){cfg.colors[i]=e.value;save();applyColors()}});
 updateStats()
}
function updateStats(message){
 const p=activePanel;if(!p?.isConnected)return;const st=p.querySelector('.sl-origin-status');
 if(message){if(st.textContent!==message)st.textContent=message;return}
 if(!stats)return;
 st.textContent=T('Trenutno prikazani srpski izvorni odlomak: ','Currently displayed Serbian original passage: ','Тренутно приказани српски изворни одломак: ')+fmt(stats.total)+' '+T('reči; potvrđeno ','words; attested ','речи; потврђено ')+fmt(stats.total-stats.counts[11])+' ('+pct(stats.total-stats.counts[11],stats.total)+').';
 all('[data-origin-count]',p).forEach(el=>{const n=stats.counts[+el.dataset.originCount];el.textContent=fmt(n)+' · '+pct(n,stats.total)})
}
function lookup(q,el){const w=normalize(q.trim()),row=dictionary?.forms?.[w];if(!w){el.textContent='';return}if(!row){const u=dictionary?.unresolved?.[w];if(!u){el.textContent=T('Poreklo nije utvrđeno.','Origin unclassified.','Порекло није утврђено.');return}const scriptCY=x=>String(x).replace(/dž|lj|nj|[a-zčćšžđ]/gi,m=>{const k=m.toLowerCase(),i=la.indexOf(k);return i<0?m:(m[0]===m[0].toUpperCase()?cy[i].toUpperCase():cy[i])});el.innerHTML='<strong>'+esc(label(11))+'</strong> · '+esc(T(u.sr,u.en,scriptCY(u.sr)))+' · '+u.sources.map(z=>'<a href="'+esc(z.url)+'" target="_blank" rel="noopener">'+esc(z.title)+' ↗</a>').join(' · ');return}el.innerHTML='<strong>'+esc(label(row[0]))+'</strong> · '+row[1].map(h=>dictionary.supplemental_sources?.[normalize(h)]?dictionary.supplemental_sources[normalize(h)].sources.map(z=>'<a href="'+esc(z.url)+'" target="_blank" rel="noopener">'+esc(z.title)+' ↗</a>').join(' · '):'<a href="https://en.wiktionary.org/wiki/'+encodeURIComponent(h)+'#Serbo-Croatian" target="_blank" rel="noopener">'+esc(h)+' ↗</a>').join(' · ')}
const yieldFrame=()=>new Promise(r=>requestAnimationFrame(r));
async function analyse(force=false){
 const current=++serial;if(!enabled)return;
 const ui=panel();if(!ui)return;const b=$('.sl-origin-toggle');if(b)b.setAttribute('aria-pressed','true');
 if(!dictionary){updateStats(T('Učitavanje rečnika…','Loading dictionary…','Учитавање речника…'));await loadDict();if(current!==serial||!enabled)return}
 const r=await sourceBlocks();if(current!==serial||!enabled)return;
 const sig=fingerprint(r.blocks);
 if(!force&&sig===lastFingerprint&&stats&&r.blocks.length)return;
 clearMarks();rangeLists=null;stats=null;lastFingerprint=sig;
 if(!r.blocks.length){updateStats(r.reason||skipReason());all('[data-origin-count]',ui).forEach(e=>e.textContent='—');return}
 updateStats(T('Analiza prikazanog odlomka…','Analysing displayed passage…','Анализа приказаног одломка…'));
 const counts=Array(keys.length).fill(0),ranges=keys.map(()=>[]),pieces=new Map();let total=0,progress=0;
 const highlightAPI=supportsHighlights();
 for(const block of r.blocks){
  if(current!==serial||!enabled||!block.isConnected)return;
  const {text,segments}=collect(block);let j=0;
  for(const m of text.matchAll(/\p{L}[\p{L}\p{M}]*/gu)){
   const form=dictionary.forms[normalize(m[0])],group=form?form[0]:11;counts[group]++;total++;
   if(group!==11||cfg.shown[11]){
    const start=m.index,end=start+m[0].length;
    while(j<segments.length&&segments[j].end<=start)j++;
    const piecesFor=spansFor(segments,start,end,j);
    if(piecesFor.length){
      if(highlightAPI){const first=piecesFor[0],last=piecesFor.at(-1),range=document.createRange();range.setStart(first.node,first.start);range.setEnd(last.node,last.end);ranges[group].push(range)}
      else for(const p of piecesFor){let a=pieces.get(p.node)||[];a.push({...p,group});pieces.set(p.node,a)}
    }
   }
   if(++progress%3500===0){await yieldFrame();if(current!==serial||!enabled)return}
  }
 }
 if(current!==serial||!enabled)return;
 stats={total,counts};rangeLists=ranges;updateStats();if(highlightAPI)applyRanges();else renderFallback(pieces)
}
function refresh(force=false){
 if(!enabled)return;
 clearTimeout(refreshTimer);refreshTimer=setTimeout(()=>{analyse(force).catch(err=>{console.warn('Origin analysis',err);updateStats(T('Analiza nije dostupna. Pokušajte ponovo.','Analysis unavailable. Try again.','Анализа није доступна. Покушајте поново.'))})},90)
}
async function toggle(on=!enabled){
 enabled=!!on;const b=$('.sl-origin-toggle');if(b)b.setAttribute('aria-pressed',String(enabled));
 if(!enabled){++serial;clearTimeout(refreshTimer);clearMarks();rangeLists=null;stats=null;lastFingerprint='';activePanel?.remove();activePanel=null;observer?.disconnect();observer=null;return}
 css();lastFingerprint='';panel();if(!observer){const target=document.querySelector('main,#main,#page')||document.body;const watch=periodical?'#reader article':({theoria:'.reading-text',poesia:'.verse-column',gens:'.reader .verse,.tale-reader .tale-prose',epistulae:'.letter-body',drama:'#reader article',fabula:'#reader article',vita:'#reader article',acta:'.reader-card .reading',stilus:'#v2-text-body,#text-body'}[section]||'.reader');
 const within=n=>{const e=n.nodeType===1?n:n.parentElement;return !!e&&!e.closest('.sl-origin-panel,.sl-origin-toggle,.sl-reader-tools')&&(e.matches?.(watch)||e.closest?.(watch))};
 const contains=n=>n.nodeType===1&&(n.matches?.(watch)||!!n.querySelector?.(watch));
 observer=new MutationObserver(rs=>{if(!annotating&&rs.some(r=>within(r.target)||[...r.addedNodes,...r.removedNodes].some(contains)))refresh(true)});observer.observe(target,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-busy','hidden','lang','open','data-sl-paratext']})}
 await analyse(true).catch(err=>{console.warn('Origin analysis',err);updateStats(T('Rečnik ili izvor nisu dostupni.','Dictionary or source unavailable.','Речник или извор нису доступни.'))})
}
addEventListener('hashchange',()=>{if(enabled){++serial;clearMarks();stats=null;lastFingerprint='';refresh(true)}});
root.SLWordOriginReader={toggle,refresh,normalize,sourceBlocks,collect,keys,get enabled(){return enabled}};
})(window);
