/* Serbian Literature: account-free reader preferences, local reading positions and EPUB.
 * No remote services, no UI text scraping for export. Source/witness identifiers are retained.
 */
(function () {
'use strict';
const enc=new TextEncoder(), bytes=s=>enc.encode(String(s));
const esc=s=>String(s??'').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const crcTable=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=(i>>>1)^((i&1)?0xEDB88320:0);return i>>>0});
const crc32=b=>{let n=0xFFFFFFFF;for(const c of b)n=(n>>>8)^crcTable[(n^c)&255];return (n^0xFFFFFFFF)>>>0};
function zip(files){
 let parts=[],central=[],offset=0,csize=0;
 function header(n){let b=new Uint8Array(n),v=new DataView(b.buffer);return {b,u16:(p,x)=>v.setUint16(p,x,true),u32:(p,x)=>v.setUint32(p,x,true)}}
 for(const [name,content] of files){
  const n=bytes(name),b=bytes(content),c=crc32(b),l=header(30),r=header(46);
  l.u32(0,0x04034b50);l.u16(4,20);l.u16(6,0x800);l.u16(10,0);l.u16(12,0x21);l.u32(14,c);l.u32(18,b.length);l.u32(22,b.length);l.u16(26,n.length);
  r.u32(0,0x02014b50);r.u16(4,20);r.u16(6,20);r.u16(8,0x800);r.u16(14,0x21);r.u32(16,c);r.u32(20,b.length);r.u32(24,b.length);r.u16(28,n.length);r.u32(42,offset);
  parts.push(l.b,n,b);central.push(r.b,n);offset+=30+n.length+b.length;csize+=46+n.length;
 }
 const end=header(22);end.u32(0,0x06054b50);end.u16(8,files.length);end.u16(10,files.length);end.u32(12,csize);end.u32(16,offset);
 return new Blob([...parts,...central,end.b],{type:'application/epub+zip'});
}
const xhtml=(title,language,body)=>'<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="'+esc(language)+'" lang="'+esc(language)+'"><head><title>'+esc(title)+'</title><link rel="stylesheet" type="text/css" href="book.css"/></head><body>'+body+'</body></html>';
function makeEpub(m){
 if(!m.id||!m.title||!m.language||!m.rights||!m.source||!Array.isArray(m.chapters)||!m.chapters.length||m.chapters.some(c=>typeof c.text!=='string'||!c.text.trim()))throw Error('Missing complete, licensed witness or provenance');
 const language=m.language.replace('_','-'),uid='urn:serbian-literature:'+m.id+':'+(m.version||language),
 chapters=m.chapters.map((ch,i)=>({id:'c'+i,path:'chapter-'+(i+1)+'.xhtml',label:ch.title||String(i+1),text:ch.text}));
 const toc=[...chapters,{id:'rights',path:'provenance.xhtml',label:language.startsWith('sr')?'Izvor i prava':'Source and rights'}];
 const items=toc.map(ch=>'<item id="'+ch.id+'" href="'+ch.path+'" media-type="application/xhtml+xml"/>').join('');
 const css='body{font-family:serif;line-height:1.6;margin:5%;} h1{font-size:1.4em;}p{margin:.55em 0;white-space:pre-wrap;overflow-wrap:break-word;}p.line{margin:0;white-space:pre-wrap;}p.space{min-height:1em;}a{color:inherit;}';
 const files=[['mimetype','application/epub+zip'],['META-INF/container.xml','<?xml version="1.0" encoding="UTF-8"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="EPUB/package.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'],['EPUB/package.opf','<?xml version="1.0" encoding="UTF-8"?><package version="3.0" xmlns="http://www.idpf.org/2007/opf" unique-identifier="book-id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="book-id">'+esc(uid)+'</dc:identifier><dc:title>'+esc(m.title)+'</dc:title><dc:language>'+esc(language)+'</dc:language><dc:creator>'+esc(m.author||'')+'</dc:creator><dc:publisher>Serbian Literature</dc:publisher><dc:source>'+esc(m.source)+'</dc:source><dc:rights>'+esc(m.rights)+'</dc:rights><meta property="dcterms:modified">'+new Date().toISOString().replace(/\.\d+Z$/,'Z')+'</meta></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="css" href="book.css" media-type="text/css"/>'+items+'</manifest><spine>'+toc.map(ch=>'<itemref idref="'+ch.id+'"/>').join('')+'</spine></package>'],['EPUB/book.css',css],['EPUB/nav.xhtml',xhtml(m.title,language,'<nav epub:type="toc" id="toc"><h1>'+esc(m.title)+'</h1><ol>'+toc.map(ch=>'<li><a href="'+ch.path+'">'+esc(ch.label)+'</a></li>').join('')+'</ol></nav>')]];
 for(const ch of chapters){
  // A blank source line is represented by a blank paragraph, never silently removed.
  const body=ch.text.replace(/\r\n?/g,'\n').split('\n').map(l=>'<p class="'+(l.trim()?(m.verse?'line':'paragraph'):'space')+'">'+(l?esc(l):'&#160;')+'</p>').join('');
  files.push(['EPUB/'+ch.path,xhtml(ch.label,language,'<section><h1>'+esc(ch.label)+'</h1>'+body+'</section>')]);
 }
 const records=[m.author,m.edition,m.source,m.revision,m.version,m.rights,m.note,m.url].filter(Boolean);
 files.push(['EPUB/provenance.xhtml',xhtml(toc.at(-1).label,language,'<h1>'+esc(toc.at(-1).label)+'</h1>'+records.map(x=>'<p>'+esc(x)+'</p>').join(''))]);
 return zip(files);
}
if(typeof module!=='undefined'&&module.exports)module.exports={makeEpub,crc32,zip};
if(typeof document==='undefined')return;
const section=location.pathname.split('/').filter(Boolean)[0], root=document.documentElement;
const settingsKey='sl.reader.v1.settings', placeKey='sl.reader.v1.positions', markKey='sl.reader.v1.bookmarks', lastKey='sl.reader.v1.last.'+section;
const readStore=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},
 putStore=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
let cfg={size:100,dark:false,...readStore(settingsKey,{})},ctx=null, timer=0, observing=0, pendingRestore=null, scrollTimer=0,lastCaptured=null;
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const periodicalPage=/\/periodika\.html$/.test(location.pathname),config=periodicalPage?{routes:['periodical'],host:'#reader',panes:'#reader article',toolbar:'#reader'}:{
 theoria:{routes:['delo'],host:'.reader',panes:'.reading-text',toolbar:'.reader .spread'},
 gens:{routes:['delo','pripovetka','kratka-forma'],host:'.reader,.tale-reader',panes:'.reader .pane,.tale-reader .tale-prose',toolbar:'.reader,.tale-reader'},
 epistulae:{routes:['letter'],host:'.reader',panes:'.letter-body',toolbar:'.letter-body'},
 poesia:{routes:['pesma'],host:'.reader',panes:'.verse-column',toolbar:'.reader'},
 acta:{routes:['prilog'],host:'.reader-card',panes:'.reading',toolbar:'.single-reader,.split'},
 drama:{routes:['delo'],host:'#reader',panes:'#reader article',toolbar:'#reader'},
 vita:{routes:['delo'],host:'#reader',panes:'#reader article',toolbar:'#reader'},
 fabula:{routes:['delo'],host:'#reader',panes:'#reader article',toolbar:'#reader'},
 mediaevalia:{routes:['delo'],host:'#reader',panes:'#reader article.read-text[data-source-sha256]',toolbar:'#reader'},
 stilus:{routes:['tekst'],host:'#text-body,#v2-text-body',panes:'#text-body,#v2-text-body',toolbar:'#text-body,#v2-text-body'}
}[section];
if(!config)return;
const uiLang=()=>document.documentElement.lang||'sr-Latn';
const tx=(lat,en,cy)=>uiLang().startsWith('en')?en:uiLang().includes('Cyrl')||/[Ћћ]/.test(document.querySelector('h1')?.textContent||'')?(cy||lat):lat;
const route=()=>{if(periodicalPage){const p=new URLSearchParams(location.search);return {name:'periodical',id:p.get('id'),parts:['periodical',p.get('id')],params:p}}let [p,q='']=location.hash.slice(1).split('?');const a=p.split('/').map(x=>{try{return decodeURIComponent(x)}catch{return x}});return {name:a[0],id:a[1],parts:a,params:new URLSearchParams(q)}};
const sameOrigin=(p)=>{let u=new URL(p,location.href);if(u.origin!==location.origin||!/^https?:$/.test(u.protocol))throw Error('Not a hosted source');return u};
async function exactText(path,sha){const r=await fetch(sameOrigin(path),{cache:'no-cache'});if(!r.ok||/text\/html/i.test(r.headers.get('content-type')||''))throw Error('Text unavailable');let a=await r.arrayBuffer();if(sha&&/^[a-f0-9]{64}$/i.test(sha)){const got=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),x=>x.toString(16).padStart(2,'0')).join('');if(got.toLowerCase()!==sha.toLowerCase())throw Error('Source revision changed')}const out=new TextDecoder('utf-8',{fatal:true}).decode(a);if(!out.trim()||/^\s*<!doctype html/i.test(out))throw Error('Text unavailable');return out}
const rightsBlocked=w=>/republication.not.cleared|copyright(?:ed| protected)|all rights reserved|permission (?:required|not confirmed|pending)|not (?:licensed|cleared)|rights uncertain|analysis.only|bibliograph|excerpt|abridged|incomplete|partial|linked.only/i.test([w?.rights_status,w?.rights,w?.license,w?.availability,w?.status,w?.completeness,w?.editorial_status,w?.acquisition_status].filter(Boolean).join(' '))||w?.analysis_only||w?.bibliography_only;
const permitted=w=>String(w?.rights||w?.license||w?.rights_status||'').trim()&&!rightsBlocked(w)&&/public.domain|life\s*\+\s*70|cc\s*by|creativecommons\.org|pdm|open.license|јавн.*домен|јавн.*власништв|слободн.*лиценц|істориј.*јавн|public-domain/i.test([w?.rights,w?.license,w?.rights_status].join(' '));
const wikiRights='Wikisource transcription, CC BY-SA 4.0; attribution and source retained. https://creativecommons.org/licenses/by-sa/4.0/';
function descriptor(m,text){return {...m,chapters:Array.isArray(text)?text:[{title:m.title,text}]}}
function sourceMeta(w){return w.source_revision_url||w.source_url||w.url||''}
function splitParts(text,parts,title){const a=text.replace(/\r\n?/g,'\n').split('\n');let cuts=(parts||[]).filter(p=>Array.isArray(p)&&Number.isInteger(p[2])&&p[2]>=0&&p[2]<a.length&&p[0]).sort((x,y)=>x[2]-y[2]).filter((p,i,x)=>i===0||p[2]!==x[i-1][2]);if(!cuts.length||cuts[0][2]>0)cuts.unshift([title,'',0]);return cuts.map((p,i)=>({title:p[0],text:a.slice(p[2],cuts[i+1]?.[2]??a.length).join('\n')})).filter(c=>c.text.trim())}
async function theoriaText(w,l){if(w.chapter_manifest){const m=await readChapterManifest(w);if(!m)throw Error('Chapter index unavailable');return Promise.all(m.chapters.map(async(c)=>({title:(l==='en'?c.title_en:c.title_sr)||c.id,text:(await readChapterFile(w,c,l)).text})))}return exactText(workPath(w,l),l==='sr'?w.reading_sha256||w.sha256:w.translation_sha256||w.en_sha256)}
function option(label,load){return {label,load}}
async function exportsFor(r){
 const id=r.id, opts=[], page=location.href;
 if(section==='acta'||periodicalPage){
  const w=periodicalPage?window.SLPeriodical?.record:db?.rows?.find(x=>x.id===id),i=periodicalPage?window.SLPeriodical?.issue:issue(w?.issue_id);
  if(!w||w.id!==id||w.text_status!=='complete'||w.serial_part||w.group||!w.sr_path||rightsBlocked(w))return [];
  const checked=await fetch('/acta/data/epub-rights.json',{cache:'no-cache'}).then(x=>x.ok?x.json():null),record=checked?.schema==='acta-verified-epub-v1'?checked.records?.[id]:null;
  if(!record||!permitted({rights:record.rights})||record.source_url!==w.source_url)return [];
  const meta={id,title:w.title,author:w.original_author||w.author||w.printed_attribution||'',source:record.source_url,edition:[i?.journal,i?.volume,i?.date||i?.year,w.printed_pages].filter(Boolean).join(' · '),rights:record.rights,url:page,revision:record.versions.sr.sha256};
  for(const l of ['sr','en']){
   const v=record.versions?.[l],p=w[l+'_path'];if(!v||!p||v.path!==(p.startsWith('/')?p:'/acta/'+p)||!/^([a-f0-9]{64})$/.test(v.sha256)||l==='en'&&w.translation_status!=='complete')continue;
   if(!(periodicalPage?$('#reader article[lang^="'+l+'"]'):$('.reading[lang^="'+l+'"]')))continue;
   opts.push(option(l.toUpperCase(),async()=>descriptor({...meta,language:l,version:v.sha256,note:l==='en'?'ChatGPT translation; complete published version, not independently reviewed.':''},await exactText(v.path,v.sha256))));
  }
 }else if(section==='theoria'){
  let w=works.find(x=>x.id===id);if(w&&r.params.get('edition')==='raw'&&hasReadingEdition(w))w=philRawWork(w);if(!w||rightsBlocked(w)||!permitted(w)||isIncomplete(w))return [];
  const ver=w.sr_reading_path?'reading edition':'source transcription',right=w.rights||w.rights_sr,meta={id,title:w.title_sr||w.title_latn,author:w.author_sr||w.author_latn,source:sourceUrl(w),edition:w.edition_reference_sr||w.source_edition,rights:right,url:page};
  if($('.reading-text[data-pane="sr"]')&&w.sr_path){opts.push(option((['fr','de','en'].includes(w.original_language)?'SR translation':'SR')+' · '+ver,async()=>descriptor({...meta,language:'sr',version:'sr-'+(w.reading_sha256||w.sha256||ver)},await theoriaText(w,'sr'))))}
  if($('.reading-text[data-pane="en"]')&&w.en_path&&!hasAbridgedEdition(w)&&hasTranslation(w)){opts.push(option('EN',async()=>descriptor({...meta,language:'en',version:'en-'+(w.translation_sha256||w.en_sha256||''),note:w.translation_attribution||w.translation_status},await theoriaText(w,'en'))))}
  for(const l of ['de','fr'])if($('.reading-text[data-pane="'+l+'"]')&&w.original_path)opts.push(option(l.toUpperCase(),async()=>descriptor({...meta,language:l,version:'original'},await exactText(w.original_path,w.original_sha256))));
 }else if(section==='poesia'){
  const p=data.poems.find(x=>x.id===id);if(!p)return [];
  for(const col of $$('.verse-column[data-col]')){
   const v=p.versions.find(x=>String(x.id)===col.dataset.col);if(!v||!full(v)||!v.text_path||rightsBlocked(v))continue;
   const co=collection(v.edition_id), src=sourceVersions(p).find(x=>x.id===v.source_version_id)||v, right=(permitted(v)?v.rights:'')||src.rights||co?.rights;
   if(!permitted({rights:right})||rightsBlocked(src)||v.kind!=='source'&&!permitted(v)&&!(/chatgpt|machine/i.test([v.translator,v.translator_name,v.method,v.origin].join(' '))||['meaning','verse'].includes(v.kind)&&v.source_version_id&&/chatgpt|machine/i.test(JSON.stringify(v.card||{}))))continue;
   const language=String(v.language||v.lang||'sr'),label=col.querySelector('.verse-title strong')?.textContent||verName(v);opts.push(option(label,async()=>descriptor({id,title:p.title_sr||p.title||document.querySelector('h1').textContent,author:authorName(author(p.author_id)),language,version:v.id,source:sourceMeta(v)||sourceMeta(src)||co?.source_url,edition:co?.title,rights:right,url:page,revision:v.text_sha256,note:[v.translator_name||v.translator,v.kind,v.source_version_id].filter(Boolean).join(' · '),verse:!v.prose_poem},await exactText(v.text_path,v.text_sha256))));
  }
 }else if(section==='gens'){
  const alias=duplicateById.get(id),p=byId.get(alias?.variant_id||id);if(!p||!p.text||rightsBlocked(p)||p.source_status==='linked_original')return [];
  const source=sourceMeta(p), right=p.rights||p.license||(source.includes('wikisource.org')?wikiRights:(/rastko\.rs\/knjizevnost\/usmena\/vkaradzic-price/.test(source)&&p.category==='tale'?'Public domain historical Vuk Karadžić text (1853), Project Rastko transcription attribution retained.':''));if(!source||!permitted({rights:right}))return [];
  const meta={id:p.id,title:p.title||poemTitle(p),author:p.singer||'Serbian oral tradition',source,edition:p.edition,rights:right,url:page,verse:p.category!=='tale'};
  const v=p.category==='tale'?(taleAllTrById.get(p.id)||[]):(allTrById.get(p.id)||[]),tr=v[Math.min(state.translationIndex,Math.max(0,v.length-1))];
  if(state.readMode!=='en')opts.push(option('SR / original',async()=>descriptor({...meta,language:p.language_code==='SH'?'sr':String(p.language_code||'sr').toLowerCase(),version:p.id+'-source'},p.text)));
  if(tr?.text&&state.readMode!=='sr'&&!rightsBlocked(tr)&&(permitted(tr)||/machine|chatgpt/i.test([tr.translation_type,tr.type,tr.translator,tr.source].join(' '))||Number(tr.year)>0&&Number(tr.year)<=1930))opts.push(option('EN',async()=>descriptor({...meta,language:'en',version:tr.id||'en-'+state.translationIndex,note:[tr.translator,tr.translation_type,tr.year].filter(Boolean).join(' · ')},tr.text)));
 }else if(section==='epistulae'){
  const l=letters.find(x=>x.id===id);if(!l||rightsBlocked(l)||['linked','lost'].includes(l.status)||!window.EpPhilology)return [];
  const requested=r.parts[3]==='v'?r.parts[4]:null,pairID=r.parts[3]==='pair'?r.parts[4]:null;
  const pair=letterMode==='both'?EpPhilology.pair(l,lang,pairID):null, chosen=EpPhilology.selected(l,letterMode,requested,lang), versions=pair?[pair.left,pair.right]:[chosen];
  for(const v of versions){if(!v?.text||rightsBlocked(v)||(!pair&&requested&&requested!==v.versionId))continue;const source=v.source_url||sourceMeta(l),rights=v.rights||l.rights||l.license||l.rights_status||(/archive\.org/.test(source)&&/^vuk-prepiska-v[1-7]-/.test(l.id)?'Public domain historical edition (1907–1913), source attribution retained.':'');
   const tr=v.record?.translations?.find(t=>t.recordId===v.translationId);if(tr&&(tr.completeness!=='full'&&tr.completeness!=='complete'||tr.needsRecheck))continue;if(!source||!permitted({rights}))continue;opts.push(option(v.label||tr?.language||v.mode||'Original',async()=>descriptor({id,title:title(l),author:title(l),language:tr?.language||v.record?.language||v.language||(v.mode==='en'||v.mode==='sr'?v.mode:null)||(letterMode==='en'?'en':l.language||'sr'),version:v.versionId,source,edition:l.source_edition||l.date,rights,url:page,note:[tr?.translator,tr?.translationStatus,tr?.sourceVersionId].filter(Boolean).join(' · ')},v.text)))}
 }else if(section==='mediaevalia'){
  const data=JSON.parse(await exactText('catalog.json')), w=data.find(x=>x.id===id);
  if(w?.status!=='hosted'||!w.text_file||!/^[a-f0-9]{64}$/i.test(w.text_sha256||'')||!w.source_url||!(permitted({rights:w.rights})||(!rightsBlocked(w)&&/^јавно добро:/i.test(w.rights||'')))||$('#reader article.read-text')?.dataset.sourceSha256!==w.text_sha256)return [];
  opts.push(option(tx('Izvornik','Original','Изворник'),async()=>descriptor({id,title:w.title_sr,author:w.author_sr,source:w.source_url,edition:w.source_edition,rights:w.rights,url:page,language:w.bcp47||'cu',version:w.text_sha256,note:w.notes_sr},await exactText(w.text_file,w.text_sha256))));
  for(const v of (w.translations||[])){if(v.status!=='complete'||v.rights_confirmed!==true||v.source_sha256!==w.text_sha256||!v.text_file||!/^[a-f0-9]{64}$/i.test(v.text_sha256||'')||!v.translator||!v.edition||!v.rights||!['en','sr-Cyrl','sr-Latn'].includes(v.language))continue;const l=v.language==='en'?'English':'Српски превод';opts.push(option(l+' · '+v.translator,async()=>descriptor({id,title:w.title_sr,author:w.author_sr,source:v.source_url||w.source_url,edition:v.edition+' · '+w.source_edition,rights:v.rights+' · '+(w.rights||''),url:page,language:v.language,version:v.text_sha256,note:[v.translator,v.review_status,'Original SHA-256: '+w.text_sha256].filter(Boolean).join(' · ')},await exactText(v.text_file,v.text_sha256))));}
 }else{
  const all=JSON.parse(await exactText('catalog.json')),w=all.find(x=>x.id===id);if(!w||rightsBlocked(w))return [];
  const revisionURL=v=>/^\d+$/.test(String(v))?'https://sr.wikisource.org/w/index.php?oldid='+encodeURIComponent(v):/^https?:\/\//.test(String(v))?String(v):'';
  const revisions=(w.parts||[]).map(p=>revisionURL(p[1])).filter(Boolean),rights=w.license||w.rights||(revisions.length?wikiRights:''),source=w.source_url||revisions[0]||'';
  if(!permitted({rights})||!source)return [];
  const meta={id,title:w.title,author:w.author,source,edition:w.edition||w.year,rights,url:page,revision:w.sha256||w.source_sha256||'',note:revisions.join(' · ')};
  const mode=$('.drama-translation [data-mode][aria-pressed="true"]')?.dataset.mode||'sr';
  if(mode!=='en'&&(w.text||w.parts||w.text_files?.length||w.local_tei)){
   opts.push(option('SR / original',async()=>{let raw;
    if(w.tei&&w.local_tei){const res=await fetch(sameOrigin(w.local_tei));if(!res.ok)throw Error('TEI unavailable');let b=new Uint8Array(await res.arrayBuffer());raw=b[0]===31&&b[1]===139?await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text():new TextDecoder('utf-8',{fatal:true}).decode(b);const xml=new DOMParser().parseFromString(raw,'application/xml'),body=xml.getElementsByTagNameNS('*','body')[0];if(!body)throw Error('TEI unavailable');const units=Array.from(body.querySelectorAll('head,p,l,stage,speaker,ab')).filter(x=>!x.parentElement.closest('p,l,head,ab,stage,speaker')&&x.textContent.trim()),a=units.map(x=>x.textContent.replace(/\s+/g,' ').trim()),parts=units.flatMap((u,i)=>u.localName==='head'?[[a[i],'',i]]:[]);return descriptor({...meta,language:'sr',version:'tei'},splitParts(a.join('\n'),parts,w.title));}
    raw=w.text_files?.length?(await Promise.all(w.text_files.map(p=>exactText(p)))).join(''):await exactText(w.text||w.id+'.txt',w.sha256);
    return descriptor({...meta,language:'sr',version:'source'},splitParts(raw,w.parts||w.chapters,w.title));
   }))
  }
  const download=$('.drama-translation a[download]');
  if(mode!=='sr'&&download){const tr=(JSON.parse(await exactText('translations/index.json')))[id];if(tr?.path&&sameOrigin(tr.path).href===sameOrigin(download.href).href&&!rightsBlocked(tr))opts.push(option('EN',async()=>descriptor({...meta,language:'en',version:tr.translation_sha256||tr.sha256||'en',note:'Complete machine translation; not independently philologically reviewed.'},splitParts(await exactText(tr.path,tr.translation_sha256||tr.sha256),w.parts||w.chapters,w.title))))}
 }
 return opts;
}
const textSelectors='.passage, .vline, [data-line], .paragraph, .verse-line, p, [data-ph-paragraph]';
const visible=e=>!!e&&e.getClientRects().length&&!e.closest('[hidden]');
const rid=()=>{const r=route();return section+':'+r.name+'/'+r.id};
function routeURL(){return location.pathname+location.search+location.hash}
function safeRoute(u){try{const v=new URL(u,location.origin);return v.origin===location.origin&&v.pathname.split('/')[1]===section&&(periodicalPage?/\/periodika\.html$/.test(v.pathname)&&!!v.searchParams.get('id'):config.routes.includes(v.hash.slice(1).split(/[/?]/)[0]))?v:null}catch{return null}}
const cap=obj=>Object.fromEntries(Object.entries(obj).sort((a,b)=>(b[1].time||0)-(a[1].time||0)).slice(0,250));
function activePane(){return ctx?.panes.find(x=>x.contains(document.activeElement))||ctx?.panes[0]}
function scrollBox(p){for(let n=p;n&&n!==document.body;n=n.parentElement){const o=getComputedStyle(n).overflowY;if(/auto|scroll/.test(o)&&n.scrollHeight>n.clientHeight+15)return n}return window}
function anchorNodes(p){return Array.from(p.querySelectorAll(textSelectors)).filter(x=>visible(x)&&!x.closest('.sl-reader-tools')&&x.textContent.trim()&&!x.matches('button, a')&&!x.parentElement.closest(textSelectors))}
function capture(){
 if(!ctx||ctx.id!==rid()||!ctx.panes.some(visible))return null;
 const pane=activePane(),box=scrollBox(pane),r=pane.getBoundingClientRect(),top=box===window?Math.max(70,r.top):Math.max(70,box.getBoundingClientRect().top),nodes=anchorNodes(pane);
 const n=nodes.find(el=>el.getBoundingClientRect().bottom>top+3)||nodes.at(-1);
 if(!n)return null;
 const rect=n.getBoundingClientRect(),data=n.dataset;
 const owner=n.closest('.passage,.vline,[data-line],[id^=p-],[id^=p]')||n;const marker=owner.id?{id:owner.id}:owner.dataset.line?{line:owner.dataset.line}:data.line?{line:data.line}:data.order?{order:data.order}:{index:nodes.indexOf(n)};
 return {key:ctx.id,url:routeURL(),title:ctx.title,time:Date.now(),pane:ctx.panes.indexOf(pane),witness:pane.dataset.col||pane.dataset.pane||pane.getAttribute('lang')||'',chapter:$('#reader-chapter-select')?.value||$('#part')?.value||'',marker,offset:Math.max(0,top-rect.top),ratio:box===window?window.scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight):box.scrollTop/Math.max(1,box.scrollHeight-box.clientHeight)};
}
function save(p=capture()){if(!p||!safeRoute(p.url))return false;const all=readStore(placeKey,{});all[p.key]=p;lastCaptured=p;return putStore(placeKey,cap(all))&&putStore(lastKey,p)}
function restore(p){
 const u=safeRoute(p?.url);if(!p||!u)return false;
 if(!ctx||ctx.id!==p.key||routeURL()!==u.pathname+u.search+u.hash){pendingRestore=p;location.href=u.href;return true}
 const chapter=$('#reader-chapter-select')||$('#part');
 if(p.chapter&&chapter&&chapter.value!==p.chapter&&Array.from(chapter.options).some(o=>o.value===p.chapter)){pendingRestore=p;chapter.value=p.chapter;chapter.dispatchEvent(new Event('change',{bubbles:true}));return true}
 let pane=ctx.panes.find(x=>p.witness&&(x.dataset.col||x.dataset.pane||x.getAttribute('lang'))===p.witness)||ctx.panes[p.pane]||ctx.panes[0];
 if(!pane)return false;let n=p.marker?.id?document.getElementById(p.marker.id):p.marker?.line?Array.from(pane.querySelectorAll('[data-line]')).find(x=>x.dataset.line===p.marker.line):p.marker?.order?Array.from(pane.querySelectorAll('[data-order]')).find(x=>x.dataset.order===p.marker.order):anchorNodes(pane)[p.marker?.index];
 const box=scrollBox(pane);if(n&&pane.contains(n)){const top=box===window?70:Math.max(70,box.getBoundingClientRect().top),dist=n.getBoundingClientRect().top-top+Math.min(p.offset||0,Math.max(0,n.offsetHeight-10));if(box===window)window.scrollBy(0,dist);else box.scrollTop+=dist}
 else{const y=Math.max(0,Math.min(1,p.ratio||0));if(box===window)window.scrollTo(0,y*(document.documentElement.scrollHeight-innerHeight));else box.scrollTop=y*(box.scrollHeight-box.clientHeight)}
 return true;
}
function button(label,title,fn){let b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-label',title||label);b.title=title||label;b.addEventListener('click',fn);return b}
function showMessage(s){const el=$('.sl-reader-status');if(el)el.textContent=s}
function updateStyle(){root.style.setProperty('--sl-reader-scale',Math.max(85,Math.min(170,Number(cfg.size)||100))/100);root.classList.toggle('sl-reader-dark',!!cfg.dark&&!!ctx);for(const p of ctx?.panes||[]){if(!p.classList.contains('sl-reader-content')){p.style.setProperty('--sl-reader-base',getComputedStyle(p).fontSize);p.classList.add('sl-reader-content')}}const b=$('#sl-dark');if(b)b.setAttribute('aria-pressed',String(!!cfg.dark));const size=$('#sl-size');if(size){const value=Math.max(85,Math.min(170,Number(cfg.size)||100))+'%';if(size.textContent!==value)size.textContent=value}}
function setCfg(changes){cfg={...cfg,...changes};putStore(settingsKey,cfg);updateStyle()}
function setScript(which){
 if(section==='mediaevalia')return showMessage(tx('Ovo izdanje zadržava izvorno pismo.','This edition retains the original script.','Ово издање задржава изворно писмо.'));
 const isCy=which==='cy', sel=$('#reader-script');if(periodicalPage&&window.SLPeriodical?.setScript){window.SLPeriodical.setScript(which);return}
 if(section==='gens'&&route().name!=='kratka-forma'&&typeof state!=='undefined'){const r=route(),p=byId.get(duplicateById.get(r.id)?.variant_id||r.id);if(p&&sourceCollection(p)==='sanu'&&p.language_code!=='SH')return showMessage(tx('Ovo izdanje zadržava izvorno pismo.','This edition retains the original script.','Ово издање задржава изворно писмо.'));state.gpTranslit=!isCy;if(r.name==='delo')showReader(r.id,r.parts[2]);else showTale(r.id,r.parts[2]);return}
 if(sel){const val=isCy?'cy':'lat';if(Array.from(sel.options).some(o=>o.value===val)){sel.value=val;sel.dispatchEvent(new Event('change',{bubbles:true}));return}}
 // Existing specialized reader controls and the native site switch preserve source/translation policies.
 const alp=$('#alphabet');if(alp&&((isCy&&/Ћир|Cyr/i.test(alp.textContent))||(!isCy&&/Lat/i.test(alp.textContent)))){alp.click();return}
 const native=$$('[data-lang]').find(b=>{const l=(b.dataset.lang||'').toLowerCase();return isCy?/cyrl|^cy$|^sr-cyr$/.test(l):/latn|^lat$|^sr-lat$/.test(l)});
 if(native){if(native.getAttribute('aria-pressed')!=='true'&&!native.classList.contains('active')){native.click()}return}
 showMessage(tx('Ovo izdanje zadržava izvorno pismo.','This edition retains its original script.','Ово издање задржава изворно писмо.'));
}
function bookmarksUI(box){box.replaceChildren();const marks=readStore(markKey,[]).filter(x=>safeRoute(x.url)).sort((a,b)=>b.time-a.time);
 if(!marks.length){box.textContent=tx('Nema obeleživača.','No bookmarks yet.','Нема обележивача.');return}
 for(const mark of marks){const row=document.createElement('div'),a=document.createElement('a');a.href=safeRoute(mark.url).href;a.textContent=mark.title+' · '+new Date(mark.time).toLocaleDateString(uiLang());a.onclick=e=>{e.preventDefault();restore(mark)};row.append(a,button('×',tx('Ukloni obeleživač','Remove bookmark','Уклони обележивач'),()=>{putStore(markKey,readStore(markKey,[]).filter(x=>x.uid!==mark.uid));bookmarksUI(box)}));box.append(row)}
}
async function downloadChoice(opt,b){
 b.disabled=true;try{const m=await opt.load(),blob=makeEpub(m),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=(section+'-'+m.id+'-'+m.language+'-'+String(m.version||'').slice(0,20)).replace(/[^\w.-]/g,'_')+'.epub';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);showMessage(tx('EPUB je spreman za čitanje bez interneta.','EPUB is ready for offline reading.','EPUB је спреман за читање без интернета.'))}catch(e){showMessage(tx('EPUB nije napravljen: celovit tekst, tačna verzija ili prava nisu potvrđeni.','EPUB not created: complete text, exact version or rights could not be verified.','EPUB није направљен: целовит текст, тачна верзија или права нису потврђени.'));console.warn('Reader EPUB:',e.message)}finally{b.disabled=false}
}
function toolbar(){
 let bar=document.createElement('section');bar.className='sl-reader-tools';bar.setAttribute('aria-label',tx('Podešavanja čitanja','Reading preferences','Подешавања читања'));
 let controls=document.createElement('div');controls.className='sl-reader-controls';
 let size=document.createElement('output');size.id='sl-size';size.setAttribute('aria-live','polite');
 let dark=button(tx('Tamna tema','Dark theme','Тамна тема'),null,()=>setCfg({dark:!cfg.dark}));dark.id='sl-dark';
 let resume=button(tx('Nastavi čitanje','Resume reading','Настави читање'),null,()=>{let p=readStore(placeKey,{})[ctx.id];if(p)restore(p);else showMessage(tx('Još nema sačuvanog mesta.','No saved reading position yet.','Још нема сачуваног места.'))});
 let mark=button('★ '+tx('Obeleži mesto','Bookmark','Обележи место'),null,()=>{const p=capture();if(!p)return showMessage(tx('Otvorite tekst da biste obeležili mesto.','Open the text to bookmark a position.','Отворите текст да бисте обележили место.'));const arr=readStore(markKey,[]);if(putStore(markKey,[{...p,uid:Date.now().toString(36)+Math.random().toString(36).slice(2,7)},...arr].slice(0,250))){bookmarksUI(bookmarkList);showMessage(tx('Mesto je sačuvano na ovom uređaju.','Saved on this device.','Место је сачувано на овом уређају.'))}else showMessage(tx('Čuvanje nije dostupno u ovom pregledaču.','Storage is unavailable in this browser.','Чување није доступно у овом прегледачу.'))});
 let epub=button('↓ EPUB',tx('Preuzmi celovit tekst, bez interneta','Download complete text for offline reading','Преузми целовит текст, без интернета'),async()=>{if(epubPanel.hidden===false){epubPanel.hidden=true;return}epubPanel.replaceChildren();epubPanel.hidden=false;epubPanel.textContent=tx('Provera izdanja i prava…','Checking editions and rights…','Провера издања и права…');try{const list=await exportsFor(route());epubPanel.replaceChildren();if(!list.length){epubPanel.textContent=tx('EPUB je dostupan samo za celovite tekstove sa potvrđenim pravima.','EPUB is available only for complete texts with verified rights.','EPUB је доступан само за целовите текстове са потврђеним правима.');return}for(const o of list){const b=button(o.label,tx('Preuzmi ovu verziju','Download this version','Преузми ову верзију'),()=>downloadChoice(o,b));epubPanel.append(b)}}catch(e){console.warn('Reader EPUB adapter:',e.message);epubPanel.textContent=tx('Nije moguće potvrditi dostupnu verziju.','Unable to verify the available version.','Није могуће потврдити доступну верзију.')}});
 const smaller=button('A−',tx('Smanji slova','Decrease text size','Смањи слова'),()=>setCfg({size:Math.max(85,cfg.size-10)}));
 const larger=button('A+',tx('Povećaj slova','Increase text size','Повећај слова'),()=>setCfg({size:Math.min(170,cfg.size+10)}));
 controls.append(smaller,size,larger,dark,button('Ћир',tx('Ćirilica','Cyrillic','Ћирилица'),()=>setScript('cy')),button('Lat',tx('Latinica','Latin','Латиница'),()=>setScript('lat')),resume,mark);if(section!=='stilus')controls.append(epub);
 const details=document.createElement('details');details.className='sl-bookmarks';const summary=document.createElement('summary');summary.textContent=tx('Obeleživači (samo na ovom uređaju)','Bookmarks (this device only)','Обележивачи (само на овом уређају)');const bookmarkList=document.createElement('div');details.append(summary,bookmarkList);details.addEventListener('toggle',()=>{if(details.open)bookmarksUI(bookmarkList)});
 const epubPanel=document.createElement('div');epubPanel.className='sl-epub-choices';epubPanel.hidden=true;
 const status=document.createElement('div');status.className='sl-reader-status';status.setAttribute('role','status');
 bar.append(controls,epubPanel,details,status);return bar;
}
function scan(){
 observing=0;
 const r=route(),host=config.routes.includes(r.name)&&r.id?$(config.host):null,panes=host?$$(config.panes).filter(visible):[];
 // Shared, optional word-origin reading mode. Only fetch its lightweight
 // control on reader routes; the dictionary remains click-to-load.
 if(!['stilus','mediaevalia'].includes(section)&&r.id&&(config.routes.includes(r.name)||section==='gens'&&r.name==='kratka-forma')&&!window.SLWordOriginLoader&&!$('#sl-origin-loader')){
  const el=document.createElement('script');el.id='sl-origin-loader';el.src='/word-origin-loader.js?v=20261229morph2';el.onerror=()=>el.remove();document.head.append(el)
 }
 const valid=panes.length&&panes.some(p=>anchorNodes(p).length>0)&&!panes.some(x=>x.getAttribute('aria-busy')==='true');
 if(!valid){
  root.classList.remove('sl-reader-dark');ctx=null;const stale=$('.sl-reader-tools');if(stale)stale.remove();
  const main=$('main'),last=readStore(lastKey,null);if(main&&last&&safeRoute(last.url)&&!config.routes.includes(r.name)&&!$('.sl-reader-continue')){
   const row=document.createElement('div');row.className='sl-reader-continue';const a=document.createElement('a');a.href=safeRoute(last.url).href;a.textContent=tx('Nastavi čitanje: ','Resume reading: ','Настави читање: ')+last.title;a.onclick=e=>{e.preventDefault();restore(last)};row.append(a);main.prepend(row)
  }return
 }
 const old=ctx;ctx={id:rid(),host,panes,title:$('h1')?.textContent.trim()||r.id};
 let b=$('.sl-reader-tools');if(!b){b=toolbar();const before=$(config.toolbar)||host;before.parentNode.insertBefore(b,before)}
 if(old&&old.id!==ctx.id)lastCaptured=null;
 updateStyle();
 if(pendingRestore&&pendingRestore.key===ctx.id){const p=pendingRestore;pendingRestore=null;setTimeout(()=>restore(p),120)}
}
const schedule=()=>{if(!observing)observing=requestAnimationFrame(scan)};
new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-busy','hidden']});
addEventListener('hashchange',()=>{clearTimeout(scrollTimer);schedule()});
let interaction=0;for(const ev of ['wheel','touchmove','pointerdown','keydown'])addEventListener(ev,()=>{interaction=Date.now()},{passive:true});
function onScroll(e){if(Date.now()-interaction>5000||!ctx||e?.target?.closest?.('.sl-reader-tools'))return;clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>save(),350)}
addEventListener('scroll',onScroll,{capture:true,passive:true});addEventListener('pagehide',()=>{if(ctx&&lastCaptured?.key===ctx.id)save(capture()||lastCaptured)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ctx&&lastCaptured?.key===ctx.id)save(capture()||lastCaptured)});
schedule();
})();

// Global search passage resolver is loaded only for an explicit verified-index link.
if(typeof document!=='undefined'&&new URLSearchParams(location.search).has('slpos')){const s=document.createElement('script');s.src='/search-passage.js?v=20261228-passage1';document.head.append(s)}
/* Cross-corpus, source-bound critical notes. An unanchored record is a work-level note. */
(()=>{
'use strict';
const sec=location.pathname.split('/')[1];
if(!['drama','fabula','vita','poesia','theoria','acta','epistulae'].includes(sec))return;
const key=()=>{const m=location.hash.match(/^#(?:delo|pesma|letter|zapis|prilog)\/([^/?#]+)/);try{return m?decodeURIComponent(m[1]):''}catch{return ''}};
let data,loading=false,raf=0;
const lang=()=>document.documentElement.lang||'sr-Latn';
const label=(lat,cy,en)=>lang().startsWith('en')?en:lang().includes('Cyrl')?cy:lat;
const kinds={quotation:['Citat u radu','Цитат у раду','Quotation in study'],criticism:['Kritika','Критика','Criticism'],mention:['Pomen dela','Помен дела','Mention'],performance:['Izvođenje','Извођење','Performance'],preface:['Predgovor','Предговор','Preface'],self:['Autor o svom delu','Аутор о свом делу','Author on their work']};
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
const href=x=>{const u=new URL(x.href,location.origin);if(u.origin!==location.origin||u.pathname!='/theoria/'||!/^#delo\/T\d+\/sr\/p-[a-f0-9]{16}-\d+$/.test(u.hash))return '';u.searchParams.set('lang',lang());return u.pathname+u.search+u.hash};
const link=(x,cls,txt)=>{const a=el('a',cls,txt);a.href=href(x);a.target='_blank';a.rel='noopener';return a};
const css=()=>{if(document.getElementById('sl-critical-style'))return;const s=el('style');s.id='sl-critical-style';s.textContent='.sl-critical-notes{margin:2rem 0;min-width:0}.sl-critical-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));gap:1rem}.sl-critical-card{display:block;min-width:0;overflow-wrap:anywhere;padding:1rem 1.2rem;border:1px solid #9a7aafa0;border-top:4px solid #79528d;border-radius:.45rem;text-decoration:none;color:inherit;background:var(--paper,transparent)}.sl-critical-card:hover,.sl-critical-card:focus-visible{border-color:#79528d;box-shadow:0 2px 10px #79528d30}.sl-critical-card h3{margin:.45rem 0;font-size:1.13rem;line-height:1.3}.sl-critical-card p,.sl-critical-card blockquote{margin:.5rem 0;line-height:1.5}.sl-critical-card blockquote{padding:.25rem .7rem;border-inline-start:2px solid #79528d}.sl-critical-card small{display:block;line-height:1.4}.sl-critical-group{border-inline-start:2px solid #79528d;padding-inline-start:.35rem}.sl-critical-marker{position:relative;display:inline-block;color:#79528d;border-bottom:1px dotted currentColor;font-size:.73em;margin-inline-start:.55em;padding:.15rem;vertical-align:middle}.sl-critical-tip{display:none;position:absolute;inset-inline-start:0;bottom:100%;z-index:20;width:min(22rem,72vw);max-width:75vw;padding:.8rem;color:#28202a;background:#fdf8ff;border:1px solid #79528d;box-shadow:0 4px 16px #0003;white-space:normal;overflow-wrap:anywhere;text-align:start;line-height:1.4;font-size:1rem}.sl-critical-marker:hover .sl-critical-tip,.sl-critical-marker:focus-visible .sl-critical-tip{display:block}@media(max-width:600px){.sl-critical-tip{position:fixed;left:4vw;right:4vw;bottom:1rem;width:auto;max-width:none}}';document.head.append(s)};
const kind=x=>label(...(kinds[x.kind]||kinds.criticism));
function buildCard(x){const a=link(x,'sl-critical-card edition-card');a.append(el('small','',kind(x)+' · Theoria'),el('h3','',x.title),el('p','',x.author),el('blockquote','',x.excerpt),el('small','',x.edition));return a}
const letterMap=Object.fromEntries([...('абвгдђежзијклљмнњопрстћуфхцчџш')].map((c,i)=>[c,'a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š'.split(' ')[i]]));
const normalizeLine=s=>String(s||'').normalize('NFC').toLowerCase().split('').map(c=>letterMap[c]||c).join('').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]/gu,'');
function annotate(rows,host){
 if(sec!=='poesia'||!host)return;
 const byGroup=new Map();
 for(const x of rows){for(const a of (x.anchors||[x.anchor])){if(!a||!a.lines?.length)continue;const k=a.version+'|'+a.lines.join('|');if(!byGroup.has(k))byGroup.set(k,[]);byGroup.get(k).push({...x,anchor:a})}}
 for(const group of byGroup.values()){
  const a=group[0].anchor, nodes=a.lines.map(id=>[...host.querySelectorAll('.verse')].find(n=>n.dataset.version===a.version&&n.dataset.line===id));
  if(nodes.some((n,i)=>!n||!normalizeLine(n.querySelector('.verse-text')?.textContent).startsWith(normalizeLine(a.texts[i]))))continue;
  nodes.forEach(n=>n.classList.add('sl-critical-group'));
  for(const x of group){const unique=x.id+'|'+a.lines.join('|');if([...nodes[0].querySelectorAll('.sl-critical-marker')].some(n=>n.dataset.criticalGroup===unique))continue;const aa=link(x,'sl-critical-marker',label('Krit.','Крит.','Crit.'));aa.dataset.criticalGroup=unique;if(x.anchor.citation_href){const u=href({...x,href:x.anchor.citation_href});if(u)aa.dataset.criticalCitation=u}const cited=x.anchor.citation_excerpt||x.excerpt;const discussion=x.anchor.critical_excerpt;const note=lang().startsWith('en')?x.anchor.note_en:x.anchor.note_sr;const context=x.author+' · '+x.title+' — '+(discussion?discussion+'\n'+label('Navedeni stihovi: ','Наведени стихови: ','Quoted verses: '):'')+cited+(note?'\n'+note:'');if(x.anchor.critical_discussion_href){const h=href({...x,href:x.anchor.critical_discussion_href});if(h)aa.dataset.criticalDiscussion=h}const tip=el('span','sl-critical-tip',context);aa.setAttribute('aria-label',context);aa.append(tip);nodes[0].append(aa)}
 }
}
function annotateProse(rows,host){
 if(!['drama','fabula','vita','theoria'].includes(sec)||!host)return;
 for(const x of rows)for(const a of (x.target_anchors||[])){
  if(!(sec==='theoria'?/^p-[a-f0-9]{16}-[0-9]+$/:/^p[0-9]+$/).test(a.target_paragraph||'')||!a.target_excerpt||!a.citation_href)continue;
  const target=host.querySelector('#'+CSS.escape((sec==='theoria'?'sr-':'')+a.target_paragraph));if(!target)continue;
  const n=sec==='theoria'||target.matches('p')?target:target.querySelector(':scope > div:first-child > p');
  if(!n||n.closest('[lang=en],[data-sl-paratext],.reader-paratext,[hidden],.source-apparatus-hidden,.chapter-heading')||!normalizeLine(n.textContent).includes(normalizeLine(a.target_excerpt)))continue;
  const unique=x.id+'|'+a.target_paragraph+'|'+a.citation_paragraph;
  if([...n.querySelectorAll('.sl-critical-marker')].some(z=>z.dataset.criticalGroup===unique))continue;
  const u=href({...x,href:a.citation_href});if(!u)continue;n.classList.add('sl-critical-group');
  const mark=link(x,'sl-critical-marker',label('Krit.','Крит.','Crit.'));mark.dataset.criticalGroup=unique;mark.dataset.criticalCitation=u;mark.dataset.criticalProse='1';
  const cited=a.citation_excerpt||x.excerpt,discussion=a.critical_excerpt;const description=x.author+' · '+x.title+' — '+(discussion?discussion+'\n'+label('Navedeni odlomak: ','Наведени одломак: ','Quoted passage: '):'')+cited;
  if(a.critical_discussion_href){const h=href({...x,href:a.critical_discussion_href});if(h)mark.dataset.criticalDiscussion=h}
  for(const z of a.related_target_paragraphs||[]){if(!/^p[0-9]+$/.test(z.paragraph||'')||!z.excerpt)continue;const node=host.querySelector('#'+CSS.escape(z.paragraph));const q=node?.matches('p')?node:node?.querySelector(':scope > div:first-child > p');if(q&&!q.closest('[lang=en],[data-sl-paratext],.reader-paratext,[hidden],.source-apparatus-hidden,.chapter-heading')&&normalizeLine(q.textContent).includes(normalizeLine(z.excerpt)))q.classList.add('sl-critical-group')}
  mark.append(el('span','sl-critical-tip',description));mark.setAttribute('aria-label',description);n.append(mark);
 }
}
function annotateLetter(rows,host){
 if(sec!=='epistulae'||!host)return;
 for(const x of rows)for(const e of (x.target_anchors||[x])){
  if(!e.target_excerpt)continue;const q=normalizeLine(e.target_excerpt);if(!q)continue;
  const paras=[...host.querySelectorAll('.letter-body .paragraph')].filter(n=>!n.closest('[lang=en]')&&!n.lang?.startsWith('en')&&normalizeLine(n.textContent).includes(q));
  if(paras.length!==1)continue;const n=paras[0],unique=x.id+'|'+(e.target_paragraph||'')+'|'+(e.citation_paragraph||x.paragraph);
  if([...n.querySelectorAll('.sl-critical-marker')].some(z=>z.dataset.criticalGroup===unique))continue;
  n.classList.add('sl-critical-group');const a=link(x,'sl-critical-marker',label('Krit.','Крит.','Crit.'));a.dataset.criticalGroup=unique;
  if(e.citation_href){const u=href({...x,href:e.citation_href});if(u){a.dataset.criticalCitation=u;a.dataset.criticalProse='1'}}
  const description=x.author+' · '+x.title+' — '+(e.citation_excerpt||x.excerpt);a.append(el('span','sl-critical-tip',description));a.setAttribute('aria-label',description);n.append(a)
 }
}
function scan(){raf=0;const id=key(),main=document.querySelector('main');if(!id||!main)return;if(!data){if(!loading){loading=true;fetch('/editions/critical-links.json?v=20261231-2').then(r=>{if(!r.ok)throw Error('critical links');return r.json()}).then(x=>{data=x.sections?.[sec]||{};schedule()}).catch(()=>{data={}})}return}
 const rows=(data[id]|| (sec==='acta'?Object.values(data).flat().filter(x=>x.target_parts?.includes(id)):[])).filter(x=>href(x));if(!rows.length)return;const host=main.querySelector(sec==='theoria'||sec==='poesia'||sec==='epistulae'?'.reader':sec==='acta'?'.reader-card':'#reader');if(!main.querySelector('h1'))return;css();annotate(rows,host);annotateLetter(rows,host);annotateProse(rows,host);
 if(main.querySelector('.sl-critical-notes[data-work="'+CSS.escape(id)+'"]'))return;
 const old=main.querySelector('.sl-critical-notes');if(old)old.remove();
 // Retain existing section-specific critical links: do not duplicate a source already shown as a linked card.
 const known=new Set([...main.querySelectorAll('.df-related a')].map(a=>a.hash.match(/^#delo\/(T\d+)/)?.[1]).filter(Boolean));
 const additional=rows.filter(x=>!known.has(x.id));if(!additional.length)return;
 const panel=el('section','sl-critical-notes');panel.dataset.work=id;panel.append(el('h2','',label('Kritičke napomene','Критичке напомене','Critical notes')));const grid=el('div','sl-critical-grid');additional.forEach(x=>grid.append(buildCard(x)));panel.append(grid);
 if(sec==='theoria'&&host)host.append(panel);else if(host)host.after(panel);else main.append(panel)
}
function schedule(){if(!raf)raf=requestAnimationFrame(scan)}
new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
addEventListener('hashchange',schedule);schedule();
})();

/* Open critical notes before offering navigation. Works with touch, mouse, keyboard. */
(function(){
'use strict';
if(window.slCriticalPopupReady)return;
window.slCriticalPopupReady=true;
const sel='.critical-verse-ref,.critical-note-toggle,.sl-critical-marker';
function label(lat,cy,en){const l=document.documentElement.lang||'sr-Latn';return l.startsWith('en')?en:l.includes('Cyrl')?cy:lat}
function make(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}
const style=make('style');style.textContent=
'.sl-critical-dialog{box-sizing:border-box;width:min(34rem,calc(100vw - 2rem));max-width:calc(100vw - 2rem);max-height:min(76vh,76dvh);padding:0;border:1px solid #6f526f;border-radius:12px;background:var(--paper,#fffdf8);color:var(--ink,#272329);box-shadow:0 14px 60px #0004;overflow:auto;overscroll-behavior:contain;font:inherit;line-height:1.5}.sl-critical-dialog::backdrop{background:#0006}.sl-critical-dialog-head{position:sticky;top:0;display:flex;align-items:center;justify-content:space-between;gap:.7rem;padding:.8rem 1rem;background:var(--paper,#fffdf8);border-bottom:1px solid #9a7aaf55;z-index:1}.sl-critical-dialog-head h2{font-size:1.1rem;line-height:1.3;margin:0}.sl-critical-dialog-close{flex:0 0 auto;min-width:44px;min-height:44px;border:1px solid currentColor;border-radius:50%;background:transparent;color:inherit;font:1.3rem/1 sans-serif;cursor:pointer}.sl-critical-dialog-body{padding:1rem;overflow-wrap:anywhere;min-width:0}.sl-critical-dialog-body .critical-popup-note{display:flex;flex-direction:column;gap:.55rem}.sl-critical-dialog-body .critical-popup-note+.critical-popup-note{border-top:1px solid #9a7aaf55;padding-top:1rem;margin-top:1rem}.sl-critical-dialog-body a{display:block;width:fit-content;max-width:100%;padding:.55rem .75rem;border:1px solid currentColor;border-radius:6px;text-decoration:none;color:inherit;font-weight:650;line-height:1.35;overflow-wrap:anywhere;min-height:44px;box-sizing:border-box}.sl-critical-dialog-body a:hover,.sl-critical-dialog-body a:focus-visible{background:#79528d15}.sl-critical-dialog-body q{display:block;margin:.25rem 0;font-size:1rem;line-height:1.55}.sl-critical-dialog-body p{margin:.5rem 0}.critical-verse-ref,.sl-critical-marker{cursor:pointer}.sl-critical-dialog-body .critical-popup-note small{font-size:.8rem}@media(hover:none),(pointer:coarse),(max-width:760px){.critical-note-wrap .critical-note-popup,.critical-note-wrap:hover .critical-note-popup,.critical-note-wrap:focus-within .critical-note-popup,.critical-note-wrap .critical-note-toggle[aria-expanded=true]+.critical-note-popup,.sl-critical-marker:hover .sl-critical-tip,.sl-critical-marker:focus-visible .sl-critical-tip{display:none!important}.sl-critical-dialog{margin:auto auto max(1rem,env(safe-area-inset-bottom));max-height:min(76vh,76dvh)}.critical-note-toggle{min-width:32px;min-height:32px}}';
document.head.append(style);
let dialog,body,returnFocus;
function ensure(){if(dialog)return;dialog=make('dialog','sl-critical-dialog');dialog.setAttribute('aria-labelledby','sl-critical-dialog-title');const head=make('div','sl-critical-dialog-head'),title=make('h2');title.id='sl-critical-dialog-title';const close=make('button','sl-critical-dialog-close','×');close.type='button';close.setAttribute('aria-label',label('Zatvori','Затвори','Close'));close.addEventListener('click',()=>dialog.close());head.append(title,close);body=make('div','sl-critical-dialog-body');dialog.append(head,body);document.body.append(dialog);dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()});dialog.addEventListener('close',()=>{returnFocus?.setAttribute('aria-expanded','false');if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});returnFocus=null});}
function open(trigger){window.slCriticalHoverClose?.();const wrap=trigger.closest('.critical-note-wrap'),existing=wrap?.querySelector('.critical-note-popup'),tip=trigger.querySelector('.sl-critical-tip');ensure();body.replaceChildren();dialog.querySelector('h2').textContent=label('Kritička napomena','Критичка напомена','Critical note');
 if(existing){for(const n of existing.childNodes)body.append(n.cloneNode(true))}
 else if(tip){body.append(make('p','',tip.textContent))}
 let link=trigger.closest('a')||wrap?.querySelector('a.critical-verse-ref');
 if(!body.querySelector('a[href]')&&link){const a=make('a','',label('Otvori izvorni rad ↗','Отвори изворни рад ↗','Open the source ↗'));a.href=link.href;a.target='_blank';a.rel='noopener noreferrer';body.append(a)}
 if(trigger.dataset.criticalCitation){const u=new URL(trigger.dataset.criticalCitation,location.href);if(u.origin===location.origin&&u.pathname==='/theoria/'&&/^#delo\/T\d+\/sr\/p-[a-f0-9]{16}-\d+$/.test(u.hash)){const a=make('a','',(trigger.dataset.criticalProse?label('Mesto citata ↗','Место цитата ↗','Cited passage ↗'):label('Mesto navedenih stihova ↗','Место наведених стихова ↗','Cited verse location ↗')));a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';body.append(a)}}
 if(trigger.dataset.criticalDiscussion&&trigger.dataset.criticalDiscussion!==trigger.dataset.criticalCitation){const u=new URL(trigger.dataset.criticalDiscussion,location.href);if(u.origin===location.origin&&u.pathname==='/theoria/'&&/^#delo\/T\d+\/sr\/p-[a-f0-9]{16}-\d+$/.test(u.hash)){const a=make('a','',label('Kritički odlomak ↗','Критички одломак ↗','Critical passage ↗'));a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';body.append(a)}}
 if(!body.textContent.trim())return;
 returnFocus=trigger;trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','true');if(!dialog.open)dialog.showModal();dialog.querySelector('.sl-critical-dialog-close').focus({preventScroll:true})
}
document.addEventListener('click',e=>{const trigger=e.target.closest?.(sel);if(!trigger||trigger.closest('.sl-critical-dialog'))return;if(!trigger.closest('.critical-note-wrap')&&!trigger.matches('.sl-critical-marker'))return;e.preventDefault();e.stopImmediatePropagation();open(trigger)},true);
addEventListener('hashchange',()=>{if(dialog?.open)dialog.close()});
})();

/* Critical-note hover preview is positioned outside the text flow; tap/click opens full dialog. */
(function(){
'use strict';
if(window.slCriticalHoverReady)return;window.slCriticalHoverReady=true;
const selector='.critical-verse-ref,.critical-note-toggle,.sl-critical-marker';
const fine=()=>matchMedia('(hover:hover) and (pointer:fine)').matches;
let active=null,panel=null;
const style=document.createElement('style');style.textContent=
'.critical-note-wrap .critical-note-popup,.sl-critical-marker .sl-critical-tip{display:none!important}.critical-note-wrap,.critical-notes-card{--critical-ink:#000!important}.critical-verse-ref{color:#000!important;text-decoration:underline dotted!important;text-decoration-thickness:1.5px!important;text-underline-offset:.18em!important;opacity:1!important;visibility:visible!important}.critical-note-toggle{color:#000!important;display:inline-block!important;vertical-align:super;opacity:1!important;min-width:1.25rem;min-height:1.25rem;font-size:.75rem;cursor:pointer}.sl-critical-marker{color:#000!important;border-color:#000!important;opacity:1!important;visibility:visible!important}.sl-critical-group{border-inline-start-color:#000!important}.sl-critical-dialog{border-color:#000!important}.sl-critical-dialog-body .critical-popup-note strong,.sl-critical-dialog-body .critical-popup-note a{color:#000!important}.sl-reader-dark .sl-critical-dialog-body .critical-popup-note strong,.sl-reader-dark .sl-critical-dialog-body .critical-popup-note a{color:#eeeeee!important}.sl-reader-dark .critical-note-wrap,.sl-reader-dark .critical-notes-card{--critical-ink:#eee!important}.sl-reader-dark .critical-verse-ref,.sl-reader-dark .sl-critical-marker,.sl-reader-dark .critical-note-toggle{color:#eeeeee!important}.sl-critical-hover{position:fixed;z-index:2147482000;box-sizing:border-box;max-width:min(23rem,calc(100vw - 2rem));width:max-content;max-height:min(46vh,360px);overflow:auto;padding:.8rem 1rem;background:#fffdf8;color:#262125;border:1px solid #000;border-radius:6px;box-shadow:0 5px 22px #0003;line-height:1.45;font-size:.86rem;text-align:start;white-space:normal;pointer-events:none;overflow-wrap:anywhere}.sl-critical-hover .critical-popup-note{display:flex;flex-direction:column;gap:.4rem}.sl-critical-hover .critical-popup-note+.critical-popup-note{border-top:1px solid #ccc;padding-top:.5rem;margin-top:.5rem}.sl-critical-hover q{display:block;font-size:.88rem}.sl-critical-hover a{font-weight:600;color:#000}.sl-critical-hover[hidden]{display:none!important}@media(hover:none),(pointer:coarse){.critical-note-toggle{min-width:32px;min-height:32px}.sl-critical-hover{display:none!important}}';
document.head.append(style);
function close(){if(panel)panel.hidden=true;active=null}
window.slCriticalHoverClose=close;
function reveal(n){if(!fine()||document.querySelector('dialog.sl-critical-dialog[open]')||active===n)return;const existing=n.closest('.critical-note-wrap')?.querySelector('.critical-note-popup'),tip=n.querySelector('.sl-critical-tip');if(!existing&&!tip)return;
 if(!panel){panel=document.createElement('aside');panel.className='sl-critical-hover';panel.setAttribute('role','tooltip');document.body.append(panel)}
 panel.replaceChildren();if(existing)for(const child of existing.childNodes)panel.append(child.cloneNode(true));else panel.textContent=tip.textContent;
 if(!panel.textContent.trim())return;active=n;panel.hidden=false;const r=n.getBoundingClientRect(),w=panel.offsetWidth,h=panel.offsetHeight;
 // Prefer the side of a verse (never displace its text); use an above/below position only on narrower screens.
 let left=r.right+16,top=r.top;if(left+w>innerWidth-12){left=r.left-w-16;if(left<12){left=Math.max(12,Math.min(r.left,innerWidth-w-12));top=r.bottom+12;if(top+h>innerHeight-12)top=r.top-h-12}}
 panel.style.left=Math.max(12,Math.min(left,innerWidth-w-12))+'px';panel.style.top=Math.max(12,Math.min(top,innerHeight-h-12))+'px';
}
const hoverEvent=e=>{const n=e.target.closest?.(selector);if(n)reveal(n)};document.addEventListener('pointerover',hoverEvent);document.addEventListener('pointermove',hoverEvent,{passive:true});
document.addEventListener('pointerout',e=>{if(active&&!active.contains(e.relatedTarget))close()});
document.addEventListener('focusin',e=>{const n=e.target.closest?.(selector);if(n)reveal(n)});
document.addEventListener('focusout',e=>{if(active&&!active.contains(e.relatedTarget))close()});
document.addEventListener('click',e=>{if(e.target.closest?.(selector))close()},true);
let hoverFrame=0;document.addEventListener('scroll',()=>{if(!active||hoverFrame)return;hoverFrame=requestAnimationFrame(()=>{hoverFrame=0;const n=active;if(!n)return;const r=n.getBoundingClientRect();if(!n.isConnected||r.bottom<0||r.top>innerHeight){close();return}active=null;reveal(n)})},true);addEventListener('resize',close);addEventListener('hashchange',close);
})();

/* Reader study tools are independent, loaded on demand on full-text routes. */
(()=>{
 if(typeof window==='undefined'||typeof document==='undefined'||window.SLReaderModuleLoader)return;window.SLReaderModuleLoader=true;
 let loaded=false,frame=0;
 function load(){
  if(loaded||!document.querySelector('.sl-reader-tools,.sl-reader-controls,#reader #inside,.letter-body,.verse-column[data-col],.reader .pane,.tale-reader .tale-prose,.reading-text[data-pane],.reading[data-para],#text-body [data-ph-paragraph],#v2-text-body [data-ph-paragraph]'))return;
  loaded=true;
  for(const name of ['reader-search','reader-study','reader-annotations','reader-citation','reader-facsimile-status','reader-dictionary','reader-tts']){const s=document.createElement('script');s.src='/'+name+'.js?v='+ (name==='reader-tts'?'20261229-tts2':location.pathname.split('/')[1]==='mediaevalia'?'20261229-mediaevalia2':'20261229-reader-final4');s.async=true;document.head.append(s)}
 }
 function schedule(){if(!loaded&&!frame)frame=requestAnimationFrame(()=>{frame=0;load()})}
 const observer=new MutationObserver(()=>{if(loaded){observer.disconnect();return}schedule()});
 observer.observe(document.body,{childList:true,subtree:true});addEventListener('hashchange',schedule);schedule();
})();
