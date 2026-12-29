/* Source-preserving display of bibliographical and cast paratext. Stable source positions remain addressable. */
(function(){'use strict';
if(!window.DramaSpeech)return;
const normalize=s=>String(s||'').normalize('NFC').toLocaleLowerCase('sr').replace(/[\p{P}\p{Z}\s]/gu,'');
const upper=s=>String(s||'').trim().toLocaleUpperCase('sr').replace(/[.:]+$/u,'').trim();
const ord='(?:ПРВ[АИО]|ДРУГ[АИО]|ТРЕЋ[АИЕ]|ЧЕТВРТ[АИО]|ПЕТ[АИО]|ШЕСТ[АИО]|СЕДМ[АИО]|ОСМ[АИО]|ДЕВЕТ[АИО]|ДЕСЕТ[АИО]|ЈЕДАНАЕСТ[АИО]|ДВАНАЕСТ[АИО]|ТРИНАЕСТ[АИО]|ЧЕТРНАЕСТ[АИО]|ПЕТНАЕСТ[АИО])';
const unit='(?:ЧИН|ПОЈАВА|ПРИЗОР|ПОЗОРЈЕ|ДЕЈСТВО|СЛИКА|СЦЕНА|ПРОМЕНА|РАДЊА)';
const heading=new RegExp('^(?:(?:'+ord+'|[IVXLCDM]+|\\d+)\\.?\\s+'+unit+'|'+unit+'\\s+(?:'+ord+'|[IVXLCDM]+|\\d+)\\.?|ПРОМЕНА)(?:[ .:—–-].{0,55})?$','u');
const cast=/^(?:ЛИЦА|ОСОБЕ?|ЛИЧНОСТИ|ДРАМСКА ЛИЦА|ПОПИС ЛИЦА|ЛИЦА У ДРАМИ|ЛИЦА КОЈА СУДЕЛУЈУ|ЛИЦА КОЈА ГОВОРЕ)$/u;
const genre=/^(?:КОМЕДИЈА|ТРАГЕДИЈА|ДРАМА|ДРАМОЛЕТ|ЈЕДНОЧИНКА|ПОЗОРИШНА ИГРА|ШАЉИВА ИГРА|ВЕСЕЛО ПОЗОРИШТЕ|ШАЛА|ИГРА|ПОЗОРИШНИ КОМАД|ДРАМСКА ИГРА|ДРАМСКА ПЕСМА|СЛИКА ИЗ ЖИВОТА|КОМАД ИЗ НАРОДНОГ ЖИВОТА)(?:$|\s+(?:У\s+|ИЗ\s+|СА\s+|С\s+|ОД\s+|НА\s+|ПО\s+|ПРЕМА\s).{1,85}$)/u;
const stopCast=/^(?:ПОСВЕТА|ПРЕДСЛОВИЈЕ|ПРЕДГОВОР|ДОДАТАК|НАПОМЕНА|УВОД|ПРОЛОГ|ЕПИЛОГ|САДРЖАЈ|ПОСВЕЋЕНО|ПРЕЧАСТЊЕЈШЕМ)(?:$|\s|:)/u;
const metadata=new Map();
function classify(w,lines){
 const out=new Map(),groups=DramaSpeech.groups(w),first=groups?Math.min(...[...groups.values()].flat()):Infinity;
 const aliases=new Set([w.title,w.author,w.source_author,w.genre].filter(Boolean).map(normalize));let inCast=false;
 const speakerNames=new Set(groups?[...groups.keys()].map(upper):[]);
 for(let i=0;i<lines.length;i++){
  const raw=lines[i].trim(),s=upper(raw);if(!s)continue;
  if(heading.test(s)){out.set(i,'heading');inCast=false;continue}
  if(cast.test(s)&&i<first){out.set(i,'cast-heading');inCast=true;continue}
  if(inCast){
   if(i>=first||stopCast.test(s)||raw.length>180){inCast=false}
   else {
    const exact=[...speakerNames].some(n=>s===n||s.startsWith(n+',')||s.startsWith(n+' —')||s.startsWith(n+' –')||s.startsWith(n+' (')||s.startsWith(n+' -'));
    const looksLikeCast=/^\p{Lu}[\p{Lu}\p{M}\s.’'\-]{1,55}(?:[,—–(]|$)/u.test(raw);
    if(exact||looksLikeCast){out.set(i,'cast');continue}
    else if(/^(?:ЗБИВА СЕ|РАДЊА СЕ|ДОГАЂА СЕ|МЕСТО РАДЊЕ|ВРЕМЕ РАДЊЕ)/u.test(s)){out.set(i,'cast');continue}
    else inCast=false;
   }
  }
  if(i<Math.min(first,25)&&raw.length<=120){
   const n=normalize(raw);if(aliases.has(n)){out.set(i,n===normalize(w.author)||n===normalize(w.source_author)?'author':n===normalize(w.title)?'title':'genre');continue}
   if(genre.test(s)){out.set(i,'genre');continue}
  }
 }
 return out
}
const previous=DramaSpeech.prepare;
DramaSpeech.prepare=async function(w,raw,lines){await previous(w,raw,lines);metadata.set(w.id,classify(w,lines));};
function divFromP(p){const v=document.createElement('div');for(const a of p.attributes)v.setAttribute(a.name,a.value);while(p.firstChild)v.append(p.firstChild);p.replaceWith(v);return v}
function cleanse(){
 const id=decodeURIComponent((location.hash.match(/^#delo\/([^/]+)/)||[])[1]||'');const rows=metadata.get(id),article=document.querySelector('#reader article');if(!rows||!article)return;
 for(const anchor of article.querySelectorAll('[id^="p"]')){
  const i=Number(anchor.id.slice(1)),kind=rows.get(i);if(!kind||anchor.dataset.dramaParatext)continue;
  let row=anchor.tagName==='P'?divFromP(anchor):anchor;
  row.dataset.dramaParatext=kind;row.dataset.slParatext=kind;row.classList.add('drama-paratext','drama-paratext-'+kind);
  for(const p of [...row.querySelectorAll('p')])divFromP(p);
  for(const el of row.querySelectorAll('.speaker-link,.character-mention,.character-speaker,.word-origin-token,[data-word-origin]'))el.replaceWith(document.createTextNode(el.textContent));
  for(const a of row.querySelectorAll('.line'))a.hidden=true;
 }
}
new MutationObserver(cleanse).observe(document.querySelector('main'),{subtree:true,childList:true});addEventListener('hashchange',cleanse);
})();
