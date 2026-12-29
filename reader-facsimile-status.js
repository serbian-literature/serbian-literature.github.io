/* Cross-corpus facsimile entry point. Never infer edition or pagination from URLs. */
(()=>{
 'use strict';
 if(window.SLFacsimileStatus)return;
 window.SLFacsimileStatus=true;
 const section=location.pathname.split('/').filter(Boolean)[0], supported={
 theoria:['delo'],gens:['delo','pripovetka','kratka-forma'],epistulae:['letter'],poesia:['pesma','periodical'],acta:['prilog'],drama:['delo'],vita:['delo'],fabula:['delo'],mediaevalia:['delo']
 };
 if(!supported[section])return;
 const root=document.documentElement,lang=()=>root.lang||'sr-Latn';
 const L=(l,c,e)=>lang().startsWith('en')?e:lang().includes('Cyrl')?c:l;
 const el=(tag,txt)=>{const x=document.createElement(tag);if(txt)x.textContent=txt;return x};
 const key=()=>/\/periodika\.html$/.test(location.pathname)?['periodical',new URLSearchParams(location.search).get('id')]:location.hash.slice(1).split(/[/?]/).slice(0,2);
 const canon=/^(?:www\.)?(?:archive\.org|rastko\.rs|rastko\.net|digitalna\.nb\.rs|digital\.bms\.rs|pretraziva\.rs|dais\.sanu\.ac\.rs|sr\.wikisource\.org|en\.wikisource\.org|commons\.wikimedia\.org|books\.google\.[a-z.]+|gallica\.bnf\.fr|hathitrust\.org|www\.gutenberg\.org)$/i;
 const sourceLabel=/izvor|извор|source|facsimile|faksimil|факсимил|scan|sken|скен|digitalno izdanje|дигитално издање|digital edition/i;
 const scanLabel=/facsimile|faksimil|факсимил|scan|sken|скен/i;
 function candidates(main){
  const result=[],seen=new Set();
  for(const a of main.querySelectorAll('a[href]')){
   if(a.closest('.sl-facsimile-status,.sl-critical-notes,.sl-reader-search,.critical-notes'))continue;
   let u;try{u=new URL(a.href)}catch{continue}
   if(u.protocol!=='https:'||!canon.test(u.hostname)||seen.has(u.href))continue;
   const title=a.textContent.trim();
   if(!sourceLabel.test(title)&&!a.closest('.reader-facsimile,#df-dossier,.ph-dossier,.reader-sources'))continue;
   seen.add(u.href);result.push({url:u.href,label:title,scan:scanLabel.test(title),host:u.hostname});
   if(result.length>=8)break;
  }
  return result;
 }
 function build(main,part,id){
  const box=el('details');box.className='sl-facsimile-status';box.dataset.key=section+':'+part+'/'+id;box.style.cssText='margin:.45rem 0 0;border-top:1px solid var(--line,#aaa);padding:.35rem .1rem;text-align:left';
  const summary=el('summary',L('Faksimil i izvori','Факсимил и извори','Facsimile and sources'));summary.style.cssText='cursor:pointer;font-weight:600;font-size:.9em';box.append(summary);
  const content=el('div');content.style.cssText='font-size:.87em;padding:.35rem 0;line-height:1.5';box.append(content);
  const draw=()=>{
   const sources=candidates(main);content.replaceChildren();
   const p=el('p',sources.some(x=>x.scan)?L('Veza izvornog snimka i odlomaka nije potvrđena.','Веза изворног снимка и одломака није потврђена.','The scan has not been matched to text passages.'):L('Uporedni faksimil nije potvrđen.','Упоредни факсимил није потврђен.','A comparable facsimile has not been verified.'));
   p.style.margin='.2rem 0';content.append(p);
   for(const s of sources){const a=el('a',s.label||s.host);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';a.style.cssText='display:inline-block;margin:.25rem .8rem .15rem 0;overflow-wrap:anywhere';content.append(a)}
  };
  box.addEventListener('toggle',()=>{if(box.open)draw()});
  return box;
 }
 let frame=0;
 function refresh(){
  frame=0;const main=document.querySelector('main'),tools=main?.querySelector('.sl-reader-tools');const [part,id]=key();
  if(!main||!tools||!id||!supported[section].includes(part))return;
  // Do not duplicate any native, exact-witness viewer.
  const old=tools.querySelector('.sl-facsimile-status');
  if(main.querySelector('.facsimile-toggle')){old?.remove();return}
  const mark=section+':'+part+'/'+id;
  if(old?.dataset.key===mark)return;
  old?.remove();tools.append(build(main,part,id));
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(refresh)}
 function init(){new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});window.addEventListener('hashchange',schedule);schedule()}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
