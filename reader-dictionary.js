/* One shared, source-linked lookup of the existing GENS glossary.
 * Exact headwords and explicitly attested forms only. No inferred senses or new lexicon data.
 */
(()=>{'use strict';
if(window.SLHistoricalDictionary)return;
const hosts=['theoria','drama','fabula','vita','poesia','gens','stilus','epistulae','acta','mediaevalia'];
const section=location.pathname.split('/')[1];
if(!hosts.includes(section))return;
const Q=(s,r=document)=>r.querySelector(s);
const tr=(c,l,e)=>{const k=(document.documentElement.lang||'sr-Latn').toLowerCase();return k.startsWith('en')?e:k.includes('cyrl')?c:l};
const cy='абвгдђежзијклљмнњопрстћуфхцчџш',la=['a','b','v','g','d','đ','e','ž','z','i','j','k','l','lj','m','n','nj','o','p','r','s','t','ć','u','f','h','c','č','dž','š'];
const map=Object.fromEntries([...cy].map((x,i)=>[x,la[i]]));
const fold=s=>[...String(s||'').trim().normalize('NFC').toLowerCase()].map(x=>map[x]||x).join('');
const latin=s=>[...s].map(x=>map[x]||map[x.toLowerCase()]?.replace(/^./,v=>v.toUpperCase())||x).join('');
const display=s=>tr(s,latin(s),latin(s));
const url=s=>{try{const u=new URL(s);return u.protocol==='https:'?u.href:''}catch{return ''}};
const el=(tag,txt,klass)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;if(klass)n.className=klass;return n};
const css=el('style');css.textContent=`
.sl-dictionary-panel{margin:.6rem 0;padding:.9rem;border:1px solid var(--line,#92877a);border-radius:.45rem;color:inherit;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere}
.sl-dictionary-panel[hidden]{display:none!important}
.sl-dictionary-panel form{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem;margin:.4rem 0}
.sl-dictionary-panel input{flex:1 1 14ch;min-width:0;font:inherit;padding:.45em .65em;background:transparent;color:inherit;border:1px solid currentColor;border-radius:.3rem}
.sl-dictionary-panel button,.sl-dictionary-control{font:inherit;cursor:pointer;color:inherit;min-height:34px}
.sl-dictionary-control{border:1px solid currentColor;border-radius:.3rem;background:transparent;padding:.3em .65em}
.sl-dictionary-panel p{margin:.4em 0}
.sl-dictionary-panel .sl-dictionary-scope{font-size:.86em;opacity:.83}
.sl-dictionary-panel article{border-top:1px solid currentColor;padding:.55em 0;margin:.35em 0}
.sl-dictionary-panel article h3{font-size:1.05em;margin:0}
.sl-dictionary-panel article a{display:block;text-decoration:underline;margin:.3em 0}
@media(max-width:580px){.sl-dictionary-panel form input{flex-basis:100%;min-height:44px}.sl-dictionary-panel form button,.sl-dictionary-control{min-height:44px}}
`;document.head.append(css);
let cache=null;async function entries(){if(!cache)cache=fetch('/gens/corpus/research-annotations.json',{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('glossary unavailable');return r.json()}).then(d=>(d.glossary||[]).filter(x=>x.sr&&x.lat&&x.def_sr&&url(x.source?.url)&&x.source?.sr&&x.example?.id&&Number.isInteger(x.example.line))).catch(e=>{cache=null;throw e});return cache}
const isWord=s=>/^[\p{L}\p{M}’'\-]+$/u.test(s)&&s.length<=80;
function match(q,x){const k=fold(q);return !!k&&[x.lat,x.sr,x.example?.attested_form].filter(Boolean).some(v=>fold(v)===k)}
function a(txt,href){const n=el('a',txt);n.href=href;n.target='_blank';n.rel='noopener noreferrer';return n}
function mount(controls){const parent=controls.closest('.sl-reader-tools')||controls.parentElement;if(!parent||Q('.sl-dictionary-control',controls))return;
 const button=el('button',tr('Речник','Rečnik','Glossary'),'sl-dictionary-control');button.type='button';button.setAttribute('aria-expanded','false');const panel=el('section','', 'sl-dictionary-panel');panel.hidden=true;panel.setAttribute('aria-label',button.textContent);
 const form=el('form'),input=el('input');input.type='search';input.placeholder=tr('Унесите реч','Unesite reč','Enter a word');input.setAttribute('aria-label',input.placeholder);input.maxLength=80;
 const go=el('button',tr('Пронађи','Pronađi','Look up'));go.type='submit';const close=el('button',tr('Затвори','Zatvori','Close'));close.type='button';form.append(input,go,close);
 const scope=el('p',section==='mediaevalia'?tr('Речник усмене српске књижевности; није речник црквенословенског језика. Исто написана реч у другом језику може имати друго значење.','Rečnik usmene srpske književnosti; nije rečnik crkvenoslovenskog jezika. Isto napisana reč u drugom jeziku može imati drugo značenje.','Glossary of Serbian oral literature, not a Church Slavonic dictionary. Identical spelling in another language may have a different meaning.'):tr('Речник усмене српске књижевности. Претрага одредница и забележених облика.','Rečnik usmene srpske književnosti. Pretraga odrednica i zabeleženih oblika.','Serbian oral-literature glossary. Looks up headwords and recorded forms.'),'sl-dictionary-scope');
 const results=el('div');results.setAttribute('aria-live','polite');panel.append(form,scope,results,a(tr('Цео речник на Gens-у','Ceo rečnik na Gens-u','Full Gens glossary'),'/gens/?lang='+encodeURIComponent(document.documentElement.lang||'sr-Latn')+'#recnik'));parent.append(panel);controls.append(button);
 let serial=0;
 async function run(){const token=++serial;results.replaceChildren();const q=input.value.trim();if(!isWord(q)){results.textContent=tr('Унесите једну реч.','Unesite jednu reč.','Enter one word.');return}results.textContent=tr('Учитавање…','Učitavanje…','Loading…');try{const matches=(await entries()).filter(x=>match(q,x));if(token!==serial||!panel.isConnected)return;results.replaceChildren();if(!matches.length){results.textContent=tr('Нема потврђене одреднице или облика у овом речнику.','Nema potvrđene odrednice ili oblika u ovom rečniku.','No confirmed headword or form in this glossary.');return}
 for(const x of matches){const article=el('article');article.append(el('h3',display(x.sr)),el('p',tr(x.def_sr,latin(x.def_sr),x.def_en||latin(x.def_sr))));if(x.context_only)article.append(el('p',tr('Значење у потврђеном контексту на Gens-у; без независне стручне редактуре.','Značenje u potvrđenom kontekstu na Gens-u; bez nezavisne stručne redakture.','Meaning in the attested Gens context; not independently reviewed.'),'sl-dictionary-scope'));else article.append(el('p',tr('Значење из речника; проверите контекст у делу.','Značenje iz rečnika; proverite kontekst u delu.','Dictionary meaning; check the passage context.'),'sl-dictionary-scope'));article.append(a(tr(x.source.sr,latin(x.source.sr),x.source.en||latin(x.source.sr))+' ↗',url(x.source.url)),a(tr('Одредница и пример из стиха','Odrednica i primer iz stiha','Entry and verse example')+' ↗','/gens/?lang='+encodeURIComponent(document.documentElement.lang||'sr-Latn')+'#recnik/'+encodeURIComponent(x.lat)));results.append(article)}
 }catch{if(token===serial&&panel.isConnected)results.textContent=tr('Речник тренутно није доступан. Покушајте поново.','Rečnik trenutno nije dostupan. Pokušajte ponovo.','Glossary unavailable. Please retry.')}}
 form.onsubmit=e=>{e.preventDefault();run()};const hide=()=>{panel.hidden=true;serial++;button.setAttribute('aria-expanded','false');button.focus()};close.onclick=hide;
 button.onclick=()=>{if(!panel.hidden){hide();return}panel.hidden=false;button.setAttribute('aria-expanded','true');input.focus()};
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();hide()}})
}
let timer=0;function scan(){timer=0;const controls=Q('.sl-reader-tools .sl-reader-controls')||Q('.sl-reader-controls');if(controls&&controls.getClientRects().length)mount(controls)}
function schedule(){if(!timer)timer=requestAnimationFrame(scan)}
new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
addEventListener('hashchange',schedule);window.SLHistoricalDictionary={match,entries};schedule();
})();