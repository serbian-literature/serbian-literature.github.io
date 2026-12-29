/* One language and script across the library. Runs before section applications. */
(function(){
'use strict';
const valid=x=>['sr-Cyrl','sr-Latn','en'].includes(x),canonical=x=>({'cy':'sr-Cyrl','cyr':'sr-Cyrl','sr-cyr':'sr-Cyrl','sr-cyrl':'sr-Cyrl','la':'sr-Latn','lat':'sr-Latn','sr-lat':'sr-Latn','sr-latn':'sr-Latn','en':'en'})[String(x||'').toLowerCase()]||null;
const key='serbian-literature-lang',section=location.pathname.split('/').filter(Boolean)[0]||'main',localKeys={theoria:'theoria-language',gens:'gens-lang',epistulae:'epistulae-lang',poesia:'poesia-lang',acta:'acta.lang',stilus:'stilus-language',rhythmus:'metrum-lang',drama:'drama-lang',fabula:'fabula-lang',vita:'vita-lang',mediaevalia:'mediaevalia-lang'};
function get(k){try{return localStorage.getItem(k)}catch{return null}}
function save(k,v){try{localStorage.setItem(k,v)}catch{}}
function put(value,updateURL=true){if(!valid(value))return;current=value;save(key,value);for(const [s,k] of Object.entries(localKeys))save(k,s==='stilus'?(value==='sr-Cyrl'?'cy':value==='sr-Latn'?'la':'en'):s==='theoria'?JSON.stringify(value):value);if(updateURL){try{const u=new URL(location.href);if(u.searchParams.get('lang')!==value){u.searchParams.set('lang',value);history.replaceState(history.state,'',u.pathname+u.search+u.hash)}}catch{}}}
const requested=canonical(new URLSearchParams(location.search).get('lang'));let current=requested||canonical(get(key))||canonical(section==='theoria'?(()=>{try{return JSON.parse(get(localKeys[section]))}catch{return get(localKeys[section])}})():get(localKeys[section]))||'sr-Cyrl';
document.documentElement.lang=current;put(current);
const sections=new Set(['','theoria','gens','epistulae','poesia','acta','stilus','rhythmus','drama','fabula','vita','mediaevalia','autori','korpus','pretraga','ngram','tei']);
function destination(a){
 if(!a?.matches('a[href]')||a.hasAttribute('download')||a.matches('[data-lang],[data-language],[hreflang]'))return;
 const raw=a.getAttribute('href');if(!raw||raw[0]==='#'||raw.startsWith('javascript:')||raw.startsWith('mailto:'))return;
 let u;try{u=new URL(raw,location.href)}catch{return}
 if(u.origin!==location.origin||!sections.has(u.pathname.split('/').filter(Boolean)[0]||''))return;
 if(/\.(?:txt|xml|json|gz|pdf|csv|bib|ris|epub|jpg|png|webp|svg|mp3|zip|js|css)$/i.test(u.pathname))return;
 // Leave application's same-page hash/router contracts untouched.
 if(u.pathname===location.pathname&&u.search===location.search)return;
 if(u.searchParams.get('lang')===current)return;
 u.searchParams.set('lang',current);a.setAttribute('href',/^https?:\/\//i.test(raw)?u.href:u.pathname+u.search+u.hash);
}
let frame=0;function scan(){frame=0;for(const a of document.querySelectorAll('a[href]'))destination(a)}
function schedule(){if(!frame)frame=requestAnimationFrame(scan)}
function boot(){scan();new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});new MutationObserver(()=>{const v=canonical(document.documentElement.lang);if(valid(v)&&v!==current){put(v);schedule()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a)destination(a);const b=e.target.closest('[data-lang],[data-language]');if(!b||!b.closest('header,nav,.lang,.langs,.language,.language-switch,.sl-language'))return;const v=canonical(b.dataset.lang||b.dataset.language);if(valid(v)){put(v);schedule()}},{capture:true});
 document.addEventListener('pointerdown',e=>{const a=e.target.closest('a[href]');if(a)destination(a)},{capture:true,passive:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
window.SLSectionLanguage={get:()=>current,refresh:schedule};
})();