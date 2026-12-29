/* A passage's copy actions use the reader's native anchor and selected source witness.
 * No print page is inferred from a digital line number, and no text is rewritten.
 * Theoria already has an equivalent native menu and is intentionally excluded.
 */
(()=>{
'use strict';
if(window.SLPassageCitation)return;
const section=location.pathname.split('/')[1],periodical=/\/periodika\.html$/.test(location.pathname);
if(!periodical&&(section==='theoria'||!['poesia','gens','acta','epistulae','drama','fabula','vita','stilus','mediaevalia'].includes(section)))return;
const Q=(s,r=document)=>r.querySelector(s), QA=(s,r=document)=>Array.from(r.querySelectorAll(s));
const labels=()=>{const l=(document.documentElement.lang||'sr-Latn').toLowerCase(),en=l.startsWith('en'),cy=l.includes('cyrl');return (a,b,c)=>en?c:cy?a:b};
const route=()=>location.hash.slice(1).split('?')[0].split('/').map(x=>{try{return decodeURIComponent(x)}catch{return x}});
const langNow=()=>document.documentElement.lang||'sr-Latn';
const visible=n=>n?.isConnected&&n.getClientRects().length&&!n.closest('[hidden]');
const plain=x=>typeof x==='string'||typeof x==='number'?String(x).trim():'';
const goodURL=x=>{if(typeof x!=='string'||!x.trim())return '';try{const u=new URL(x,location.href);return /^(https?):$/.test(u.protocol)&&u.href}catch{return ''}};
const icon='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="8" y="8" width="12" height="12" rx="1"/><path d="M16 8V4H4v12h4"/></svg>';
const known=x=>{const s=plain(x);return s&&!/^(?:unknown|not established|непознато|неутврђено|nepoznato|neutvrđeno|n\/a|[-—])$/iu.test(s)?s:''};
const css=document.createElement('style');css.id='sl-passage-citation-css';css.textContent=`
.sl-passage-copy:not(.copy-para):not(.line-no){display:inline-flex;vertical-align:middle;align-items:center;justify-content:center;width:30px;height:28px;margin:0 0 0 .3em;padding:4px;border:1px solid transparent;border-radius:4px;color:inherit;background:transparent;cursor:pointer;opacity:.65;line-height:1;float:none;white-space:nowrap}
.sl-passage-copy:hover,.sl-passage-copy:focus-visible,.sl-passage-copy[aria-expanded=true]{opacity:1;border-color:currentColor;outline-offset:2px}
#sl-passage-menu{position:fixed;z-index:99999;display:grid;gap:2px;max-width:calc(100vw - 24px);width:max-content;min-width:180px;padding:6px;border:1px solid #777;border-radius:6px;background:var(--paper,#fffdf8);color:var(--ink,#2e2927);box-shadow:0 4px 22px #0003;font:normal 14px/1.35 system-ui,sans-serif}
#sl-passage-menu button{display:block;min-height:38px;text-align:start;border:none;border-radius:3px;background:transparent;padding:7px 9px;color:inherit;font:inherit;cursor:pointer}
#sl-passage-menu button:focus-visible,#sl-passage-menu button:hover{outline:2px solid currentColor;outline-offset:-2px}
#sl-passage-menu button:disabled{opacity:.55;cursor:default}
#sl-citation-status{position:fixed;z-index:99999;right:12px;bottom:12px;max-width:calc(100vw - 24px);padding:8px 12px;border-radius:5px;background:#272321;color:white;font:14px/1.4 system-ui,sans-serif}
@media(pointer:coarse){.sl-passage-copy:not(.copy-para):not(.line-no){width:36px;height:34px;opacity:.9}}
`;document.head.append(css);
let menu=null,trigger=null,toast=null,tm=0,timer=0,rows=new WeakMap(),lastRoute='',catalogue=null;
function close(restore=false){if(menu)menu.remove();menu=null;if(trigger){trigger.setAttribute('aria-expanded','false');if(restore&&trigger.isConnected)trigger.focus({preventScroll:true})}trigger=null}
function status(msg){if(!toast){toast=document.createElement('div');toast.id='sl-citation-status';toast.setAttribute('role','status');document.body.append(toast)}toast.textContent=msg;toast.hidden=false;clearTimeout(tm);tm=setTimeout(()=>{toast.hidden=true},2200)}
async function copy(value){const l=labels();try{await navigator.clipboard.writeText(value)}catch{const ta=document.createElement('textarea');ta.value=value;ta.style.cssText='position:fixed;opacity:0;inset:0';ta.setAttribute('readonly','');document.body.append(ta);ta.select();let copied=false;try{copied=document.execCommand('copy')}finally{ta.remove()}if(!copied){window.prompt(l('Копирајте текст','Kopirajte tekst','Copy this text'),value);return}}status(l('Копирано','Kopirano','Copied'))}
function workURL(row){const u=new URL(location.href),r=route();if(periodical)return u.href.split('#')[0];if(r.length>=2)u.hash='#'+r[0]+'/'+encodeURIComponent(r[1]);return u.href}
function nativeAnchor(row){const r=route(),base=window.SLReaderSearch?.passageURL(row);
 // Existing reader URLs are exact only if the selected language/witness can be reopened.
 if(!base)return '';
 if(periodical)return goodURL(base);
 if(section==='poesia'){
  const u=new URL(location.href),q=new URLSearchParams(location.hash.split('?')[1]||'');
  const script=q.get('script'),params=new URLSearchParams({version:row.version,line:row.id,mode:row.lang==='en'?'translation':'source'});
  if(script)params.set('script',script);
  u.hash='#pesma/'+encodeURIComponent(r[1])+'?'+params;
  return u.href;
 }
 if(section==='epistulae'){
  const ds=dossier(row);try{const url=ds?.opts?.permalink?.(row.el);if(url){const u=new URL(url,location.href);u.searchParams.set('lang',langNow());return goodURL(u.href)}}catch{}
  if(r[2]==='both')return ''; // no guessed paired version link without the native dossier
 }
 if(['drama','fabula'].includes(section)){const u=new URL(base);u.searchParams.set('view',row.lang==='en'?'en':'sr');return u.href}
 if(section==='stilus'&&!row.el.closest('[data-ph-paragraph]'))return '';
 return goodURL(base);
}
function dossier(row){
 const d=QA('.ph-summary').map(n=>window.Philology?.recordFor?.(n)).filter(Boolean);
 if(!d.length)return null;
 if(section==='stilus'&&d.length===1&&d[0].record.section==='stilus'&&d[0].record.recordId==='stilus:'+route()[1])return d[0];
 const same=d.filter(x=>plain(x.record.language).slice(0,2)===row.lang.slice(0,2));
 if(same.length===1)return same[0];
 const exact=same.filter(x=>x.record.versionId===row.version||x.record.recordId===row.version);
 return exact.length===1?exact[0]:null;
}
function objString(v){if(typeof v==='object'&&v){const l=langNow();return known(v[l])||known(v['sr-Latn'])||known(v['sr-Cyrl'])||known(v.en)||''}return known(v)}
function authority(rec){if(!rec)return null;return {title:objString(rec.title||rec.sourceTitle),author:objString(rec.author),edition:objString(rec.editionTitle||rec.sourceTitle||rec.edition),source:goodURL(rec.sourceURL||rec.source_revision_url),version:objString(rec.versionId),translation:objString(rec.translator||rec.translatorName),original:objString(rec.originalVersion),isTranslation:rec._translation===true}}
function cleanURL(s){return typeof s==='string'&&/^https?:\/\//i.test(s)?goodURL(s):''}
function fromPoesia(row,r){
 const p=data.poems.find(x=>x.id===r[1]),v=p?.versions?.find(x=>String(x.id)===String(row.version));if(!v)return null;
 const src=v.source_version_id?p.versions.find(x=>x.id===v.source_version_id):null;
 const c=v.card||{},sourceCard=src?.card||{},co=collection(v.edition_id||src?.edition_id),a=author(p.author_id);
 const isTranslation=!(String(v.language||v.lang||'sr').startsWith('sr')||v.kind==='source');
 return {title:known(p.title_sr||p.title),author:known(a?.name||a?.name_en),edition:objString(c.edition||co?.title||(isTranslation&&sourceCard.edition)),source:cleanURL(v.source_revision_url||v.source_url||src?.source_revision_url||src?.source_url||co?.source_url),version:v.id,translation:known(v.translator_name||v.translator),original:v.source_version_id,isTranslation};
}
function fromGens(row,r){
 const alias=duplicateById.get(r[1]),p=byId.get(alias?.variant_id||r[1]);if(!p)return null;
 const en=row.lang==='en',vs=p.category==='tale'?(taleAllTrById.get(p.id)||[]):(allTrById.get(p.id)||[]),tr=vs[Math.min(state.translationIndex,Math.max(0,vs.length-1))];if(en&&!tr)return null;
 return {title:known(p.title_sr||p.title||poemTitle(p)),author:'',performer:known(p.singer||p.performer_sr),edition:objString(p.edition||p.source_title||p.source_credit),source:cleanURL(en&&(tr.source_url||tr.url)||p.source_revision_url||p.source_url||p.url),version:en?known(tr.id):known(p.source_text_sha256||p.sha256||p.id),translation:en?known(tr.translator):'',isTranslation:en};
}
function fromActa(row,r){
 const w=periodical?window.SLPeriodical?.record:db?.rows?.find(x=>x.id===r[1]),i=periodical?window.SLPeriodical?.issue:(typeof issue==='function'?issue(w?.issue_id):db?.issues?.find(x=>x.id===w?.issue_id));if(!w)return null;
 return {title:known(w.title),author:known(w.original_author||w.author||w.printed_attribution),edition:[(i&&typeof journalCitation==='function'?journalCitation(i):({skg:'Српски књижевни гласник',delo:'Дело',godisnjica:'Годишњица Николе Чупића', 'bosanska-vila':'Босанска вила'}[i?.journal]||i?.journal)),i?.volume,i?.date||i?.year].map(objString).filter(Boolean).join(', '),source:cleanURL(w.source_url),version:known(row.lang==='en'?w.translation_sha256:w.sr_sha256),isTranslation:row.lang==='en',translation:known(row.lang==='en'?w.translator:'')};
}
async function fromProse(row,r){
 catalogue??=fetch('catalog.json',{cache:'no-cache'}).then(x=>x.ok?x.json():[]).catch(()=>[]);
 const w=(await catalogue).find(x=>x.id===r[1]);if(!w)return null;
 const index=Number(String(row.id).match(/^p(\d+)$/)?.[1]),pt=(w.parts||[]).filter(p=>Number.isInteger(p[2])&&p[2]<=index).sort((a,b)=>b[2]-a[2])[0],revision=pt&&/^\d+$/.test(String(pt[1]))?'https://sr.wikisource.org/w/index.php?oldid='+pt[1]:'';
 let tr=null;if(row.lang==='en'){try{const index=await fetch('translations/index.json').then(x=>x.ok?x.json():{});tr=index[w.id]}catch{}}
 return {title:known(w.title),author:known(w.source_author||w.author),edition:objString(w.edition),source:cleanURL(revision||w.source_url||w.source_revision_url),version:known(row.lang==='en'?(tr?.translation_sha256||tr?.sha256):(w.sha256||w.source_sha256||pt?.[1])),translation:known(tr?.translator||tr?.translation_attribution),isTranslation:row.lang==='en',machine:row.lang==='en'};
}
async function metadata(row){
 const r=route(),d=dossier(row);
 try{
  if(periodical)return fromActa(row,r)||authority(d?.record);
  if(section==='poesia')return fromPoesia(row,r);
  if(section==='gens')return fromGens(row,r);
  if(section==='acta')return fromActa(row,r)||authority(d?.record);
  if(section==='mediaevalia'){const w=typeof data!=='undefined'&&Array.isArray(data)?data.find(x=>x.id===r[1]):null,p=row.el.closest('article.read-text');if(!w||w.status!=='hosted'||!p||p.dataset.sourceSha256!==w.text_sha256||!/^[a-f0-9]{64}$/i.test(w.text_sha256||''))return null;return {title:known(w.title_sr),author:known(w.author_sr),edition:objString([w.source_edition,w.source_page].filter(Boolean).join(', ')),source:cleanURL(w.source_url),version:w.text_sha256,isTranslation:false};}
  if(['drama','fabula','vita'].includes(section))return await fromProse(row,r)||authority(d?.record);
  return authority(d?.record);
 }catch{return authority(d?.record)}
}
async function citation(row,url){
 const l=labels(),m=await metadata(row);if(!m?.title||(!m.edition&&!m.source&&!m.version))return '';
 const parts=[m.author,m.title];if(m.performer)parts.push(l('Казивач/певач','Kazivač/pevač','Performer')+': '+m.performer);
 if(m.isTranslation){parts.push((m.machine?l('Машински превод (без независне ревизије)','Mašinski prevod (bez nezavisne revizije)','Machine translation (not independently reviewed)'):l('Превод','Prevod','Translation'))+(m.translation?': '+m.translation:''));if(m.original)parts.push(l('Изворна верзија','Izvorna verzija','Source version')+': '+m.original)}
 if(m.edition)parts.push(l('Издање','Izdanje','Edition')+': '+m.edition);
 if(m.version)parts.push(l('Дигитална верзија','Digitalna verzija','Digital version')+': '+m.version);
 if(m.source)parts.push(l('Извор','Izvor','Source')+': '+m.source);
 if(url){parts.push(l('Дигитални одломак','Digitalni odlomak','Digital passage')+': '+url)}
 else parts.push(l('Страница дела','Stranica dela','Work page')+': '+workURL(row));
 parts.push(l('Приступљено','Pristupljeno','Accessed')+': '+new Date().toISOString().slice(0,10));
 return parts.filter(Boolean).join('. ');
}
function open(button,row){
 if(trigger===button){close(true);return}close();trigger=button;
 const l=labels(),href=nativeAnchor(row);
 menu=document.createElement('div');menu.id='sl-passage-menu';menu.setAttribute('role','menu');menu.setAttribute('aria-label',l('Копирање одломка','Kopiranje odlomka','Copy passage'));button.setAttribute('aria-expanded','true');
 const item=(label,fn)=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.textContent=label;b.onclick=()=>{fn();close(true)};menu.append(b);return b};
 item(l('Копирај текст','Kopiraj tekst','Copy text'),()=>copy(row.text));
 item(href?l('Копирај линк до одломка','Kopiraj link do odlomka','Copy passage link'):l('Копирај линк до дела','Kopiraj link do dela','Copy work link'),()=>copy(href||workURL(row)));
 const c=item(l('Копирај библиографски навод','Kopiraj bibliografski navod','Copy citation'),async()=>{const value=await citation(row,href);if(value)copy(value);else status(l('Издање или извор нису потврђени.','Izdanje ili izvor nisu potvrđeni.','The edition or source is not established.'))});
 c.disabled=true;
 citation(row,href).then(value=>{if(menu?.contains(c)){c.disabled=!value;c.title=value?'':l('Издање или извор нису потврђени.','Izdanje ili izvor nisu potvrđeni.','The edition or source is not established.');c.onclick=()=>{copy(value);close(true)}}});
 document.body.append(menu);const r=button.getBoundingClientRect(),b=menu.getBoundingClientRect();menu.style.left=Math.max(8,Math.min(innerWidth-b.width-8,r.right-b.width))+'px';menu.style.top=Math.max(8,Math.min(innerHeight-b.height-8,r.bottom+4+b.height<innerHeight?r.bottom+4:r.top-b.height-4))+'px';
 menu.addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.preventDefault();close(true)}else if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ev.preventDefault();const a=QA('button:not(:disabled)',menu),i=a.indexOf(document.activeElement);a[(i+(ev.key==='ArrowDown'?1:-1)+a.length)%a.length]?.focus()}});
 menu.querySelector('button').focus({preventScroll:true});
}
function attach(){
 const sr=window.SLReaderSearch;if(!sr?.passages)return;
 const sig=location.pathname+location.hash+'|'+langNow();if(sig!==lastRoute){close();lastRoute=sig}
 for(const row of sr.passages()){
  if(!visible(row.el))continue;
  let button=Q(':scope > .sl-passage-copy',row.el)||Q(':scope > .copy-para',row.el)||(section==='poesia'&&Q(':scope > .line-no:not([hidden])',row.owner));
  const l=labels();
  if(!button){button=document.createElement('button');button.type='button';button.innerHTML=icon;button.className='sl-passage-copy';row.el.append(button)}
  else button.classList.add('sl-passage-copy');
  button.setAttribute('aria-label',l('Копирај одломак','Kopiraj odlomak','Copy passage'));button.title=button.getAttribute('aria-label');button.setAttribute('aria-haspopup','menu');if(button!==trigger)button.setAttribute('aria-expanded','false');rows.set(button,row);
 }
}
function schedule(){clearTimeout(timer);timer=setTimeout(attach,180)}
document.addEventListener('click',ev=>{const b=ev.target.closest?.('.sl-passage-copy');if(b&&rows.has(b)){ev.preventDefault();ev.stopImmediatePropagation();open(b,rows.get(b))}else if(menu&&!menu.contains(ev.target)){close()}},true);
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&menu)close(true)},true);
window.addEventListener('resize',()=>close());window.addEventListener('hashchange',schedule);
new MutationObserver(entries=>{if(entries.some(x=>x.type==='attributes'||Array.from(x.addedNodes).some(n=>n.nodeType===1&&!n.matches?.('.sl-passage-copy,#sl-passage-menu,#sl-citation-status,.sl-search-mark')&&!n.closest?.('#sl-passage-menu,#sl-citation-status'))||Array.from(x.removedNodes).some(n=>n.nodeType===1&&!n.matches?.('.sl-passage-copy,#sl-passage-menu,#sl-citation-status,.sl-search-mark'))))schedule()}).observe(document.body,{childList:true,subtree:true});
window.SLPassageCitation={refresh:schedule,nativeAnchor,metadata,citation};
schedule();setTimeout(schedule,750);setTimeout(schedule,2000);
})();
