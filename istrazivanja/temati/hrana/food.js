'use strict';
(()=>{const input=document.getElementById('food-find'),group=document.getElementById('food-group'),order=document.getElementById('food-order'),rows=document.getElementById('food-rows'),items=Array.from(rows.children);
const normalize=s=>String(s).toLocaleLowerCase('sr').normalize('NFC').trim();
function filter(){let q=normalize(input.value),g=group.value,l=document.documentElement.lang;items.sort((a,b)=>order.value==='alpha'?a.firstElementChild.textContent.localeCompare(b.firstElementChild.textContent,l==='en'?'en':'sr'):Number(b.dataset.count)-Number(a.dataset.count)||a.firstElementChild.textContent.localeCompare(b.firstElementChild.textContent,'sr'));for(const r of items){r.hidden=(!normalize(r.dataset.term).includes(q)||(g&&r.dataset.group!==g));rows.append(r)}}
[input,group,order].forEach(el=>el.addEventListener('input',filter));
document.getElementById('food-reset').onclick=()=>{input.value=group.value='';order.value='count';filter()};
function language(){input.placeholder=document.documentElement.lang==='en'?'e.g. stuffed cabbage':document.documentElement.lang==='sr-Latn'?'npr. sarma':'нпр. сарма';filter()}
new MutationObserver(language).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});language();
})();
