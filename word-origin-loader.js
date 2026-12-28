/* Lightweight, opt-in entry point for word-origin reading mode. No dictionary
   or analysis is loaded until the visitor opens the control. */
(function(){
'use strict';
if(window.SLWordOriginLoader)return;
const section=location.pathname.split('/').filter(Boolean)[0]||'';
const config={
 theoria:{route:['delo'],host:'.reading-text',toolbar:'.sl-reader-controls,.reader .spread'},
 poesia:{route:['pesma'],host:'.verse-column',toolbar:'.sl-reader-controls,.reader'},
 gens:{route:['delo','pripovetka','kratka-forma'],host:'.reader .verse,.tale-reader .tale-prose',toolbar:'.sl-reader-controls,.readtools,.tale-reader-controls'},
 epistulae:{route:['letter'],host:'.letter-body',toolbar:'.sl-reader-controls,.language-tabs'},
 drama:{route:['delo'],host:'#reader article',toolbar:'.sl-reader-controls,#reader .tools'},
 fabula:{route:['delo'],host:'#reader article',toolbar:'.sl-reader-controls,#reader .tools'},
 vita:{route:['delo'],host:'#reader article',toolbar:'.sl-reader-controls,#reader .tools'},
 acta:{route:['prilog'],host:'.reader-card .reading',toolbar:'.sl-reader-controls,.reader-toolbar'},
 stilus:{route:['tekst'],host:'#v2-text-body,#text-body',toolbar:'.page-head'}
}[section];
if(!config)return;
const periodical=location.pathname.endsWith('/periodika.html');
const route=()=>{let a=location.hash.slice(1).split('?')[0].split('/');return a[0]};
const text=()=>{const l=document.documentElement.lang||'sr-Cyrl';return l.startsWith('en')?'Word origins':l.toLowerCase().includes('latn')?'Poreklo reči':'Порекло речи'};
let modulePromise=null,frame=0,current=null;
function load(){
 if(window.SLWordOriginReader)return Promise.resolve(window.SLWordOriginReader);
 if(!modulePromise)modulePromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='/word-origin-reader.js?v=20261228origin1';script.onload=()=>window.SLWordOriginReader?resolve(window.SLWordOriginReader):reject(Error('Module failed'));script.onerror=()=>{script.remove();reject(Error('Module unavailable'))};document.head.append(script)}).catch(err=>{modulePromise=null;throw err});
 return modulePromise
}
function scan(){
 frame=0;
 const onRoute=periodical||config.route.includes(route()),host=onRoute&&document.querySelector(periodical?'#reader article':config.host);
 if(!host){if(current){current.remove();current=null;window.SLWordOriginReader?.refresh()}return}
 // Reader-tools may appear after the native toolbar. Prefer the shared controls,
 // but do not move other controls or duplicate our button on a redraw.
 const toolbar=periodical?document.querySelector('#tools'):document.querySelector('.sl-reader-controls')||document.querySelector(config.toolbar);
 if(!toolbar)return;
 let b=document.querySelector('.sl-origin-toggle'),changed=false;
 if(!b||!b.isConnected){changed=true;
  b=document.createElement('button');b.type='button';b.className=section==='stilus'?'sl-origin-toggle btn':'sl-origin-toggle button';b.textContent=text();b.setAttribute('aria-pressed','false');
  b.onclick=async()=>{b.disabled=true;try{const m=await load();await m.toggle()}catch(err){b.title=(document.documentElement.lang||'').startsWith('en')?'Origin analysis unavailable':'Analiza porekla nije dostupna';console.warn('Word-origin reader',err)}finally{b.disabled=false}};
  if(section==='stilus')toolbar.append(b);else if(toolbar.matches('.reader'))toolbar.before(b);else toolbar.append(b)
 }
 if(b.textContent!==text()){b.textContent=text();changed=true}
 if(current!==b)changed=true;current=b;if(changed)window.SLWordOriginReader?.refresh()
}
function schedule(){if(!frame)frame=requestAnimationFrame(scan)}
window.SLWordOriginLoader={refresh:schedule,section,periodical};
const root=document.querySelector('main,#main,#page')||document.body;
new MutationObserver(records=>{if(records.some(r=>!r.target.closest?.('.sl-origin-panel,.sl-origin-toggle')))schedule()}).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-busy','hidden','lang','open']});
addEventListener('hashchange',schedule);schedule()
})();
