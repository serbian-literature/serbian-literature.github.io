'use strict';
/* Reused by reading sites. Exact archive IDs only, never guess identities from the rendered name. */
(()=>{const sections={theoria:'pisac',poesia:'pesnik',epistulae:'author',acta:'saradnik',drama:'pisac',vita:'pisac',fabula:'pisac'},sec=location.pathname.split('/')[1],route=sections[sec];const l=()=>document.documentElement.lang||'sr-Cyrl',label=()=>l().startsWith('en')?'Unified author biography ↗':l().includes('Lat')?'Objedinjena biografija autora ↗':'Обједињена биографија аутора ↗';
function portal(){document.querySelectorAll('[data-central-authors]').forEach(a=>{a.textContent=l().startsWith('en')?'Authors':l().includes('Lat')?'Autori':'Аутори';const u=new URL(a.href,location.origin);u.searchParams.set('lang',l());a.href=u.pathname+u.search})}
if(!route){portal();new MutationObserver(portal).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});return}
let aliases,loaded=false,pending=false,details;
async function refresh(){pending=false;let p=location.hash.slice(1).split('?')[0].split('/');let existing=document.querySelector('.sl-central-author-link');if(p[0]!==route||!p[1]){existing?.remove();document.querySelector('.sl-central-bio-summary')?.remove();return}let key;try{key=decodeURIComponent(p.slice(1).join('/'))}catch{return}
if(!loaded){loaded=true;try{const response=await fetch('/autori/aliases.json',{cache:'no-cache'});if(response.ok)aliases=(await response.json())[sec]}catch{}}
if(!aliases)return;const id=aliases[key]||(sec==='acta'?'acta-source/'+encodeURIComponent(key):null);if(!id){existing?.remove();return}
const main=document.querySelector('main,#main,#app');if(!main)return;
const heading=main.querySelector('h1,h2');if(!heading)return;
const href='/autori/?lang='+encodeURIComponent(l())+'#'+id;
if(existing&&existing.getAttribute('href')===href&&existing.textContent===label())return;
if(existing)existing.remove();let a=document.createElement('a');a.className='sl-central-author-link';a.href=href;a.target='_blank';a.rel='noopener';a.textContent=label();a.style.cssText='display:block;width:max-content;max-width:100%;font:600 .88rem/1.4 system-ui,sans-serif;color:inherit;text-decoration:underline;text-underline-offset:3px;margin:12px 0 18px';heading.insertAdjacentElement('afterend',a);
if(['fabula','vita'].includes(sec)){document.querySelector('.sl-central-bio-summary')?.remove();try{details=details||fetch('/autori/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]);let rows=await details;if(!a.isConnected||a.getAttribute('href')!==href)return;const p=rows.find(x=>x.id===id);if(!p)return;let box=document.createElement('div');box.className='sl-central-bio-summary';box.style.cssText='font:inherit;max-width:75ch;margin:0 0 18px';const years=[p.birth,p.death].filter(Boolean).join(' – ');if(years){const strong=document.createElement('strong');strong.textContent=years;box.append(strong)}
const summary=l().startsWith('en')?p.bio_en||'':p.bio||'';if(summary){const para=document.createElement('p');para.textContent=summary;box.append(para)}if(p.bio_source&&/^https?:\/\//i.test(p.bio_source)){const source=document.createElement('a');source.href=p.bio_source;source.rel='noopener';source.target='_blank';source.textContent=l().startsWith('en')?'Biographical source':l().includes('Lat')?'Biografski izvor':'Биографски извор';box.append(source)}if(box.childNodes.length)a.after(box)}catch{}}
}
function schedule(){if(pending)return;pending=true;requestAnimationFrame(refresh)}
addEventListener('hashchange',schedule);new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true});new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});schedule()})();
