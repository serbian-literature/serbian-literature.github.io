/* Resolve exact global-search token positions in the original witness.
   Lazy: no source requests are made on ordinary reader visits. */
(function(){
'use strict';
const p=new URLSearchParams(location.search),section=location.pathname.split('/')[1],position=Number(p.get('slpos')),year=p.get('sly'),key=p.get('slkey')||'',expected=p.get('slhash')||'';
if(!p.has('slpos')||!Number.isSafeInteger(position)||position<0||!/^[0-9a-f]{64}$/.test(expected)||!/^\d{4}$/.test(year||''))return;
const cy='абвгдђежзијклљмнњопрстћуфхцчџш',la=['a','b','v','g','d','đ','e','ž','z','i','j','k','l','lj','m','n','nj','o','p','r','s','t','ć','u','f','h','c','č','dž'];
la.push('š');
const normal=s=>String(s||'').normalize('NFC').toLowerCase().replace(/[абвгдђежзијклљмнњопрстћуфхцчџш]/g,x=>la[cy.indexOf(x)]).match(/\p{L}+/gu)||[];
const q=normal(p.get('slq')),sr=document.documentElement.lang||'sr-Cyrl';
if(!q.length||q.length>5)return;
const msg=(cy,lat,en)=>sr==='en'?en:sr==='sr-Latn'?lat:cy;
const $=s=>document.querySelector(s),hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
const parts=()=>{let [r,s='']=location.hash.slice(1).split('?');return {a:r.split('/').map(x=>decodeURIComponent(x)),params:new URLSearchParams(s)}};
const read=async path=>{const u=new URL(path,location.origin);if(u.origin!==location.origin||!(u.pathname.startsWith('/'+section+'/')||section==='fabula'&&u.pathname.startsWith('/stilus/texts/v2/'))||u.pathname.includes('..'))throw Error('source');const res=await fetch(u);if(!res.ok)throw Error('source');return res.text()};
function banner(text,target){let box=$('#sl-search-passage-note');if(!box){box=document.createElement('div');box.id='sl-search-passage-note';box.setAttribute('role','status');box.style.cssText='padding:.65em .85em;border-left:3px solid #a47336;background:rgba(183,142,82,.12);font-size:.9em;margin:.5em 0';($('main')||document.body).prepend(box)}box.textContent=text;if(target){target.style.outline='2px solid #ac7d31';target.style.outlineOffset='3px';target.scrollIntoView({block:'center',behavior:'auto'})}}
function exactRange(raw){let w=normal(raw);if(!q.every((t,i)=>w[position+i]===t))throw Error('position');return {words:w,quote:q}}
function matchingUnit(units,idx){let start=0;for(let i=0;i<units.length;i++){let n=normal(units[i].text).length;if(idx>=start&&idx<start+n)return {unit:units[i],index:i,start};start+=n}return null}
function blockUnits(raw,split){return raw.split(split).map((text,i)=>({text,id:i}));}
function xmlBody(s){let m=String(s).match(/<(?:(?:\w+):)?text\b[^>]*>([\s\S]*?)<\/(?:(?:\w+):)?text>/i);if(!m)return '';return m[1].replace(/<(?:(?:\w+):)?(?:note|fw)\b[^>]*>[\s\S]*?<\/(?:(?:\w+):)?(?:note|fw)>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);/gi,k=>k.startsWith('&#x')?String.fromCodePoint(parseInt(k.slice(3,-1),16)):k.startsWith('&#')?String.fromCodePoint(+k.slice(2,-1)):({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'"})[k]||' ')}
function uniqueContext(words,at,units){const stream=units.flatMap(u=>normal(u.text)),from=Math.max(0,at-8),to=Math.min(words.length,at+q.length+8),context=words.slice(from,to);let found=-1;
 for(let i=0;i+context.length<=stream.length;i++){if(!context.every((w,j)=>stream[i+j]===w))continue;if(found!==-1)return null;found=i}
 return found<0?null:matchingUnit(units,found+at-from)}
let started=false;
async function resolve(){
 if(started)return;const r=parts(),id=r.a[1];if(!id)return;
 let raw='',units=[],native='',locator='',selector='',setOriginal=false,fallback=false;
 // Wait for each reader's own source objects, not unrelated collections.
 if(section==='theoria'){
  if(typeof works==='undefined'||!works.some(w=>w.id===id)||!$('.reading-text'))return;
  started=true;const w=works.find(w=>w.id===id);raw=await read(key);
  units=window.TheoriaPassages.paragraphPassages(raw);
  const hit=matchingUnit(units,position);if(!hit)throw Error('paragraph');
  native=window.TheoriaPassages.passageHref(id,'sr',hit.unit.id);if(w.sr_reading_path&&key.includes('/sr/'))native+='?edition=raw';
  locator='sr-'+hit.unit.id;
 }else if(section==='poesia'){
  if(typeof data==='undefined'||!data.poems?.length||!$('.verse-column'))return;
  const poem=data.poems.find(x=>x.id===id);if(!poem)return;started=true;
  const version=poem.versions.find(v=>v.id===r.params.get('version'));if(!version)throw Error('version');
  units=(version.stanzas||[]).flatMap(st=>st.lines||[]);raw=units.map(l=>l.text).join('\n');
  if(!raw.trim()){raw=await read(key);fallback=true}else{
   const hit=matchingUnit(units,position);if(!hit)throw Error('verse');const lid=hit.unit.id;
   const params=new URLSearchParams(r.params);params.set('mode','source');params.set('line',lid);native='#pesma/'+encodeURIComponent(id)+'?'+params;
   selector='[data-version="'+CSS.escape(version.id)+'"][data-line="'+CSS.escape(lid)+'"], [data-version="'+CSS.escape(version.id)+'"][data-source-lines~="'+CSS.escape(lid)+'"], [data-source-id="'+CSS.escape(lid)+'"]';
  }
 }else if(section==='gens'){
  if(typeof byId==='undefined'||!byId.size||!byId.get(id)||!$('main h1'))return;
  started=true;const record=byId.get(id);raw=record.text;
  let kind=r.a[0];if(kind==='kratka-forma'){fallback=true}
  else if(kind==='pripovetka'){units=taleParagraphs(raw).map((text,i)=>({text,id:i+1}));const hit=matchingUnit(units,position);if(!hit)throw Error('paragraph');native='#pripovetka/'+encodeURIComponent(id)+'/'+hit.unit.id;locator='sr-p'+hit.unit.id}
  else{units=verseLines(record).map((text,i)=>({text,id:i+1}));const hit=matchingUnit(units,position);if(!hit)throw Error('verse');native='#delo/'+encodeURIComponent(id)+'/'+hit.unit.id;selector='.vline.highlight, [id="sr-line-'+hit.unit.id+'"], [id="sr-l'+hit.unit.id+'"], [data-line="'+hit.unit.id+'"]'}
 }else if(section==='epistulae'){
  if(typeof letters==='undefined'||!letters.length||!$('.letter-body'))return;
  const l=letters.find(x=>x.id===id);if(!l)return;started=true;raw=l.text_original||l.text_sr||'';
  units=String(raw).split(/\n\s*\n/).filter(Boolean).map((text,i)=>({text,id:i+1}));
  const hit=matchingUnit(units,position);if(!hit)throw Error('paragraph');
  const v=window.EpPhilology?.selected(l,'original',null,typeof lang==='undefined'?'sr':lang);
  if(v?.text&&normal(v.text).join(' ')!==normal(raw).join(' '))throw Error('version');
  native='#letter/'+encodeURIComponent(id)+'/original'+(v?.versionId?'/v/'+encodeURIComponent(v.versionId):'')+'/p-'+hit.unit.id;locator='p-'+hit.unit.id;
 }else if(section==='acta'){
  if(!$('.reader-card')&&!$('.reading'))return;started=true;raw=await read(key);
  units=raw.trim().split(/\n\s*\n/).filter(x=>x.trim()).map((text,i)=>({text,id:i+1}));
  const hit=matchingUnit(units,position);if(!hit)throw Error('paragraph');native='#prilog/'+encodeURIComponent(id)+'/sr/p-'+hit.unit.id;locator='sr-p-'+hit.unit.id;
 }else if(['drama','fabula','vita'].includes(section)){
  if(!$('#reader article'))return;started=true;
  const catalog=JSON.parse(await read('/'+section+'/catalog.json')),w=catalog.find(x=>x.id===id);if(!w)throw Error('edition');
  const paths=w.text_files?.length?w.text_files.map(x=>x.startsWith('/')?x:'/'+section+'/'+x):[key];if(paths.length===1&&paths[0].includes('|'))throw Error('source');
  const texts=await Promise.all(paths.map(read));raw=texts.join('\n');
  if(w.tei&&w.local_tei){const xml=new DOMParser().parseFromString(raw,'application/xml'),body=xml.getElementsByTagNameNS('*','body')[0];if(!body)throw Error('tei');units=Array.from(body.querySelectorAll('head,p,l,stage,speaker,ab')).filter(x=>!x.parentElement.closest('p,l,head,ab,stage,speaker')&&x.textContent.trim()).map((x,i)=>({text:x.textContent.replace(/\s+/g,' ').trim(),id:i}));raw=xmlBody(raw);const hit=uniqueContext(normal(raw),position,units);if(!hit){fallback=true}else{native='#delo/'+encodeURIComponent(id)+'/p'+hit.unit.id;locator='p'+hit.unit.id}}
  else {
   // Vita's multipart reader concatenates without adding separators; compare exact token stream.
   const rendered=texts.join('').trimEnd().split(/\r?\n/);units=rendered.map((text,i)=>({text,id:i}));
   let a=normal(raw),b=normal(rendered.join('\n'));const hit=a.length===b.length&&a.every((x,i)=>x===b[i])?matchingUnit(units,position):uniqueContext(a,position,units);
   if(!hit)fallback=true;else{native='#delo/'+encodeURIComponent(id)+'/p'+hit.unit.id;locator='p'+hit.unit.id}
  }
  setOriginal=true;
 }else return;
 const {words}=exactRange(raw);if(await hash(year+'\0'+words.join(' '))!==expected)throw Error('revision');
 // Preserve the exact native witness URL and only then let the existing reader navigate.
 const rawN=String(raw).normalize('NFC'),tokens=Array.from(rawN.matchAll(/\p{L}+/gu)),start=tokens[Math.max(0,position-7)]?.index,end=tokens[Math.min(tokens.length-1,position+q.length+6)];const snippet=start!=null&&end?rawN.slice(start,end.index+end[0].length):'';
 if(native&&native!==location.hash)location.hash=native;
 let attempts=0;
 function reveal(){
  const target=locator?document.getElementById(locator):selector?$(selector):null;
  if(setOriginal){const b=$('.drama-translation [data-mode="sr"]');if(b&&b.getAttribute('aria-pressed')!=='true'){b.click();setTimeout(reveal,150);return}}
  if(target&&target.getClientRects().length&&!target.closest('[hidden]')){
   banner(msg('Пронађено место у изворнику: ','Pronađeno mesto u izvorniku: ','Matching passage in the original: ')+snippet,target);return;
  }
  if(++attempts<30&&!fallback){setTimeout(reveal,150);return}
  // Never assign a fabricated paragraph ID. Match a unique rendered context only.
  const containers={gens:['main .reader','main article','main .short-form-reader'],poesia:['.verse-column'],theoria:['.reading-text'],acta:['.reading'],epistulae:['.letter-body'],drama:['#reader article'],fabula:['#reader article'],vita:['#reader article']}[section]||[];
  for(const sel of containers){const pane=$(sel);if(!pane)continue;const candidates=Array.from(pane.querySelectorAll('[data-line],.passage,.paragraph,p')).filter(x=>x.getClientRects().length&&!x.closest('[hidden]')&&!x.parentElement.closest('[data-line],.passage,.paragraph,p'));const rows=candidates.map((x,i)=>({text:x.textContent,id:i})),hit=uniqueContext(words,position,rows);if(hit){banner(msg('Пронађено место у изворнику.','Pronađeno mesto u izvorniku.','Matching passage in the original.'),candidates[hit.unit.id]);return}}
  banner(msg('Тачно место није доступно у приказу овог издања. Индекс чува појављивање: ','Tačno mesto nije dostupno u prikazu ovog izdanja. Indeks čuva pojavljivanje: ','This edition cannot display the indexed location. Indexed occurrence: ')+snippet);
 }
 setTimeout(reveal,250);
}
let tries=0;function poll(){resolve().catch(()=>{started=true;banner(msg('Изворна верзија је промењена или место више није доступно. Није отворен непроверен одломак.','Izvorna verzija je promenjena ili mesto više nije dostupno. Nije otvoren neproveren odlomak.','The indexed version changed or its location is unavailable. No unverified passage was opened.'))});if(!started&&++tries<150)setTimeout(poll,200);else if(!started)banner(msg('Место није доступно у овом приказу.','Mesto nije dostupno u ovom prikazu.','The location is unavailable in this reader.'))}
poll();
})();