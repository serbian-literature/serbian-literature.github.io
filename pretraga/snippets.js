/* Context in search results, read on demand from the same hosted witness indexed by N-gram.
   No full corpus download: only visible cards and explicitly opened additional passages. */
(function(root){
'use strict';
const cy='абвгдђежзијклљмнњопрстћуфхцчџш',la=['a','b','v','g','d','đ','e','ž','z','i','j','k','l','lj','m','n','nj','o','p','r','s','t','ć','u','f','h','c','č','dž','š'];
const normal=s=>String(s||'').normalize('NFC').toLowerCase().replace(/[абвгдђежзијклљмнњопрстћуфхцчџш]/g,x=>la[cy.indexOf(x)]).match(/\p{L}+/gu)||[];
const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
const cache=new Map(),sources=new Map();let mapPromise,observer,queue=[],running=0;
const remember=(m,k,fn,max)=>{if(m.has(k))return m.get(k);const v=Promise.resolve().then(fn);m.set(k,v);if(m.size>max)m.delete(m.keys().next().value);return v};
const safe=p=>{const u=new URL(p,location.origin);if(u.origin!==location.origin||!/^\/(?:theoria|poesia|gens|epistulae|acta|drama|fabula|vita|mediaevalia|stilus|pretraga)\//.test(u.pathname))throw Error('source path');return u};
async function inflate(b){
 if(b[0]!==31||b[1]!==139)return b;
 if(typeof DecompressionStream==='function')return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 if(!root.NGramInflate)await new Promise((res,rej)=>{const s=document.createElement('script');s.src='/ngram/vendor/pako-inflate.js';s.onload=res;s.onerror=rej;document.head.append(s)});
 return root.NGramInflate(b);
}
async function hosted(p,json){return remember(sources,p+':'+json,async()=>{const r=await fetch(safe(p),{cache:'force-cache'});if(!r.ok)throw Error('source unavailable');const b=await inflate(new Uint8Array(await r.arrayBuffer())),t=new TextDecoder('utf-8',{fatal:true}).decode(b);if(/^\s*<!doctype html/i.test(t))throw Error('source');return json?JSON.parse(t):t},14)}
const locator=()=>mapPromise??=(async()=>{const base=await hosted('/pretraga/data/passage-locators-20261228.json.gz',true);try{const r=await fetch('/pretraga/data/gens-overlay-20261229.json',{cache:'no-cache'});if(!r.ok)throw Error('Gens overlay');const d=await r.json();let hashes=new Map(d.docs.map(x=>[x.k,x.h]));base.gens={...base.gens,...Object.fromEntries(Object.entries(d.locators).map(([id,p])=>[id,p+'?rev='+hashes.get('gens:'+id).slice(0,16)]))}}catch(e){}return base})();
function xmlBody(s){let m=String(s).match(/<(?:(?:\w+):)?text\b[^>]*>([\s\S]*?)<\/(?:(?:\w+):)?text>/i);if(!m)return '';return m[1].replace(/<(?:(?:\w+):)?(?:note|fw)\b[^>]*>[\s\S]*?<\/(?:(?:\w+):)?(?:note|fw)>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);/gi,k=>k.startsWith('&#x')?String.fromCodePoint(parseInt(k.slice(3,-1),16)):k.startsWith('&#')?String.fromCodePoint(+k.slice(2,-1)):({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'"})[k]||' ')}
async function witness(row){
 const s=row[4][0],key=row[10][0],expected=row[10][1],year=row[3],u=new URL(row[5],location.origin),[path,qs='']=u.hash.slice(1).split('?'),id=decodeURIComponent(path.split('/')[1]);
 return remember(cache,s+':'+key+':'+expected,async()=>{
  let raw='';
  if(['poesia','gens','epistulae'].includes(s)){
   const m=await locator(),path=m[s]?.[id];if(!path)throw Error('source shard unavailable');const d=await hosted(path,true);
   if(s==='poesia'){const v=d.find(x=>x.id===id)?.versions?.find(x=>x.id===new URLSearchParams(qs).get('version'));if(!v)throw Error('version');raw=(v.stanzas||[]).flatMap(st=>st.lines||[]).map(l=>l.text).join('\n');if(!raw.trim()&&v.text_path)raw=await hosted(v.text_path.startsWith('/')?v.text_path:'/poesia/'+v.text_path,false)}
   else if(s==='gens'){raw=d.find(x=>x.id===id)?.text||''}
   else{const r=Array.isArray(d)?d.find(x=>x.id===id):d.records?.find(x=>x[0]===id)?.[13];raw=r?.text_original||r?.text_sr||''}
  }else if(['drama','fabula','vita'].includes(s)){
   const m=await locator(),paths=m[s]?.[id];
   raw=paths?.length?(await Promise.all(paths.map(x=>hosted(x.startsWith('/')?x:'/'+s+'/'+x,false)))).join('\n'):await hosted(key,false);
   if(/\.xml(?:\.gz)?$/i.test(key)||/^\s*<\?xml/i.test(raw))raw=xmlBody(raw);
  }else raw=await hosted(key,false);
  if(!raw.trim())throw Error('empty original');
  const words=normal(raw),h=await digest(year+'\0'+words.join(' '));if(h!==expected)throw Error('indexed witness changed');raw=raw.normalize('NFC');
  const tokens=Array.from(raw.matchAll(/\p{L}+/gu));if(tokens.length!==words.length)throw Error('token alignment');return {raw,words,tokens}
 },24);
}
const i18n=(lang,key)=>({srCy:{loading:'Учитавање одломка…',missing:'Одломак није потврђен у садашњем издању.',more:'Још одломака',additional:'Додатна места',first:'Прво пронађено место',count:'Прикажи још'},srLat:{loading:'Učitavanje odlomka…',missing:'Odlomak nije potvrđen u sadašnjem izdanju.',more:'Još odlomaka',additional:'Dodatna mesta',first:'Prvo pronađeno mesto',count:'Prikaži još'},en:{loading:'Loading passage…',missing:'Passage not verified in the current edition.',more:'More passages',additional:'Additional matches',first:'First matching passage',count:'Show more'}}[lang==='en'?'en':lang==='sr-Latn'?'srLat':'srCy'][key]);
function addText(el,text){el.append(document.createTextNode(text))}
function excerpt(raw,tokens,words,pos,q){
 if(!q.every((w,i)=>words[pos+i]===w))throw Error('position');
 const start=tokens[Math.max(0,pos-17)].index,matchStart=tokens[pos].index,matchLast=tokens[pos+q.length-1],matchEnd=matchLast.index+matchLast[0].length,last=tokens[Math.min(tokens.length-1,pos+q.length+16)],end=last.index+last[0].length;
 return [start>0?'… ':'',raw.slice(start,matchStart),raw.slice(matchStart,matchEnd),raw.slice(matchEnd,end),end<raw.length?' …':''];
}
function theoriaHref(row,w,pos,q,base){
 // Use Theoria's native content-addressed paragraph and quotation identifiers.
 const digest=s=>{s=String(s??'').normalize('NFC').replace(/\s+/gu,' ').trim();let a=2166136261,b=0x9e3779b9;for(let i=0;i<s.length;i++){let c=s.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b^c,2246822519);b^=b>>>13}return(a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0')};
 const raw=w.raw,at=w.tokens[pos].index,breaks=/(?:\r\n|\r(?!\n)|(?<!\r)\n)(?:[ \t]*(?:\r\n|\r(?!\n)|(?<!\r)\n))+/g,seen=new Map();let start=0,id='';
 function add(end){const p=raw.slice(start,end);if(!p.trim())return;const h=digest(p),n=(seen.get(h)||0)+1;seen.set(h,n);if(start<=at&&at<end)id='p-'+h+'-'+n}
 for(const m of raw.matchAll(breaks)){add(m.index);if(id)break;start=m.index+m[0].length}if(!id)add(raw.length);if(!id)return base;
 const from=w.tokens[Math.max(0,pos-10)].index,last=w.tokens[Math.min(w.tokens.length-1,pos+q.length+9)],quote=raw.slice(from,last.index+last[0].length).trim(),u=new URL(base,location.origin);for(const k of ['slq','slpos','slkey','slhash','sly'])u.searchParams.delete(k);
 const work=u.hash.slice(1).split('/')[1],path='#delo/'+work+'/sr/'+id+'/q-'+digest(quote)+'/'+encodeURIComponent(quote);
 u.hash=path+(row[10][0].includes('/corpus/sr/')?'?edition=raw':'');return u.pathname+u.search+u.hash;
}
async function snippet(slot,row,pos,query,link,label){
 if(!slot.isConnected)return;
 try{
  const w=await witness(row),q=normal(query),pieces=excerpt(w.raw,w.tokens,w.words,pos,q),a=document.createElement('a');a.className='passage-preview';a.target='_blank';a.rel='noopener';let href=link(row,pos);if(row[4][0]==='theoria')href=theoriaHref(row,w,pos,q,href);else if(row[4][0]==='gens'){const u=new URL(href,location.origin);if(u.hash.startsWith('#delo/')){const lead=w.raw.length-w.raw.trimStart().length;const line=w.raw.slice(lead,w.tokens[pos].index).split('\n').length;u.hash=u.hash.split('/').slice(0,2).join('/')+'/'+line;href=u.pathname+u.search+u.hash}}a.href=href;a.setAttribute('aria-label',label+': '+pieces[2]);addText(a,pieces[0]+pieces[1]);const mark=document.createElement('mark');mark.textContent=pieces[2];a.append(mark);addText(a,pieces[3]+pieces[4]);if(slot.isConnected){slot.replaceChildren(a);if(slot.dataset.row!=null){const title=slot.closest('.card')?.querySelector('.record-link');if(title)title.href=href}}
 }catch(e){if(slot.isConnected){slot.textContent=i18n(slot.dataset.lang,'missing');slot.classList.add('snippet-unavailable')}}
}
function pump(){while(running<3&&queue.length){const job=queue.shift();if(!job.slot.isConnected)continue;running++;snippet(...job.args).finally(()=>{running--;pump()})}}
function enqueue(slot,args){queue.push({slot,args});pump()}
function mount(container,rows,query,lang,link){
 if(observer)observer.disconnect();queue=queue.filter(x=>x.slot.isConnected);
 if('IntersectionObserver'in root)observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);const r=rows[Number(entry.target.dataset.row)];if(r)enqueue(entry.target,[entry.target,r,r[10][2][0],query,link,i18n(lang,'first')])}},{rootMargin:'120px 0px'});
 const cards=Array.from(container.querySelectorAll('.card[data-row]'));
 cards.forEach(card=>{
  const idx=Number(card.dataset.row),r=rows[idx],p=r?.[10]?.[2];if(!p?.length)return;
  const first=card.querySelector('.snippet-slot');if(first){first.dataset.row=String(idx);first.dataset.lang=lang;first.textContent=i18n(lang,'loading');if(observer)observer.observe(first);else enqueue(first,[first,r,p[0],query,link,i18n(lang,'first')])}
  const details=card.querySelector('.match-links'),list=details?.querySelector('.match-items');if(!details||!list||p.length<2)return;
  let shown=1;
  function show(){const stop=Math.min(p.length,shown+8);list.querySelector('.passage-more')?.remove();for(let i=shown;i<stop;i++){const slot=document.createElement('div');slot.className='snippet-slot';slot.dataset.lang=lang;slot.textContent=i18n(lang,'loading');list.append(slot);enqueue(slot,[slot,r,p[i],query,link,i18n(lang,'additional')+' '+(i+1)])}shown=stop;if(shown<p.length){const b=document.createElement('button');b.type='button';b.className='passage-more';b.textContent=i18n(lang,'count');b.onclick=show;list.append(b)}}
  details.addEventListener('toggle',()=>{if(details.open&&shown===1)show()});
 });
}
root.SLSearchSnippets={mount};
})(window);