'use strict';
(()=>{const $=s=>document.querySelector(s),L=()=>document.documentElement.lang||'sr-Cyrl',latin=s=>typeof lat==='function'?lat(s):s,t=(s,e)=>L()==='en'?e:L()==='sr-Latn'?latin(s):s;
const sections=[['opste','Опште','Overview'],['katalog','Каталог','Catalogue'],['o-prevodjenju','О превођењу','Translation'],['fusnote','О фуснотама','Notes'],['greske','Пријаве грешака','Corrections'],['licence','Лиценце','Licences'],['slikarstvo','Сликарство','Paintings'],['tipografija','Типографија','Typography']];
const groups=[
 [['rhythmus','poesia','gens'],'Поезија','Poetry','Poesia и Gens окупљају ауторске и народне песме, док Rhythmus врши анализу стихова.','Poesia and Gens bring together authored and folk poems, while Rhythmus analyses verse.'],
 [['fabula','vita','theoria'],'Проза','Prose','Приповедна, мемоарска, путописна, теоријска и критичка проза имају различите читалачке збирке.','Narrative, memoir, travel, theoretical and critical prose have distinct reading collections.'],
 [['mediaevalia','vita','epistulae','acta'],'Животи и књижевна историја','Lives and literary history','Биографска грађа, преписка и периодика повезују дела са писцима, местима и историјским контекстом.','Biography, correspondence and periodicals connect works with their authors, places and historical context.'],
 [['stilus','rhythmus'],'Анализа корпуса','Corpus analysis','Stilus пореди језичке и стилске особине текстова са познатим ауторима, а Rhythmus грађу по стиховима.','Stilus compares language and style in attributed texts; Rhythmus examines verse.']
];
const group=$('#corpus-story'),about=$('#project-page'),nav=$('#project-tabs');
// The illuminated initials remain real links; touch activation opens a short purpose card.
const purpose={
 acta:['Acta','#353432','Периодика: часописи, новине и друге серијске публикације као извори књижевне историје.','Periodicals: journals, newspapers and other serial publications as sources for literary history.'],
 drama:['Drama','#77253b','Драмски текстови, ликови, реплике и позоришна критика.','Plays, characters, dialogue and theatre criticism.'],
 epistulae:['Epistulae','#653f58','Преписка српских писаца и интелектуалаца, са везама међу личностима и местима.','Correspondence of Serbian writers and intellectuals, with connections between people and places.'],
 fabula:['Fabula','#206865','Романи, новеле и приповетке српских писаца.','Novels, novellas and short stories by Serbian writers.'],
 gens:['GENS','#823830','Народна књижевност: епске и лирске песме, приповетке и носиоци усменог предања.','Folk literature: epic and lyric verse, tales and bearers of oral tradition.'],
 mediaevalia:['Mediaevalia','#795331','Средњовековна српска књижевност, рукописи, повеље и старија писменост.','Medieval Serbian literature, manuscripts, charters and early written heritage.'],
 rhythmus:['Rhythmus','#873f16','Истраживање српског стиха и версификације на основу збирки Gens и Poesia.','A study of Serbian verse and versification using the Gens and Poesia collections.'],
 poesia:['Poesia','#30496a','Српска ауторска поезија од средњег века до данас.','Serbian authored poetry from the Middle Ages to the present.'],
 stilus:['Stilus','#74521a','Стилска и језичка анализа текстова познатих аутора и поређење писаца.','Stylistic and linguistic analysis of attributed texts and comparison of authors.'],
 theoria:['Theoria','#4f674d','Теоријска, критичка и научна проза, са појмовима и полемикама.','Theoretical, critical and scientific prose, with concepts and intellectual debates.'],
 vita:['Vita','#52508c','Мемоари, дневници, аутобиографска проза и путописи.','Memoirs, diaries, autobiographical prose and travel writing.']
};
const purposeMedia=matchMedia('(max-width:720px), (hover:none), (pointer:coarse)');
const purposeEsc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const purposeURL=id=>'/'+id+'/?lang='+encodeURIComponent(L());
function purposeLetter(id,groupIndex){
 const d=purpose[id],tip='purpose-tip-'+groupIndex+'-'+id;
 return '<a class="purpose-letter" data-purpose="'+id+'" href="'+purposeURL(id)+'" target="_blank" rel="noopener" aria-label="'+d[0]+'" aria-describedby="'+tip+'" style="--purpose-color:'+d[1]+'"><img alt="" src="/sl-'+id+'.svg"><span class="purpose-tip" role="tooltip" id="'+tip+'"><strong>'+d[0]+'</strong><span>'+purposeEsc(t(d[2],d[3]))+'</span></span></a>';
}
const purposeDialog=document.createElement('dialog');
purposeDialog.className='collection-purpose-dialog';purposeDialog.id='collection-purpose-dialog';
purposeDialog.setAttribute('aria-labelledby','purpose-dialog-title');
purposeDialog.setAttribute('aria-describedby','purpose-dialog-description');
purposeDialog.innerHTML='<div class="purpose-dialog-body"><button class="purpose-dialog-close" type="button"><span aria-hidden="true">×</span></button><div class="purpose-dialog-heading"><img alt="" class="purpose-dialog-icon"><h2 id="purpose-dialog-title"></h2></div><p id="purpose-dialog-description"></p><a class="purpose-dialog-open" target="_blank" rel="noopener"></a></div>';
document.body.append(purposeDialog);
let purposeOrigin=null;
const closePurpose=()=>{if(purposeDialog.open)purposeDialog.close()};
function openPurpose(id,origin){
 const d=purpose[id];if(!d)return;
 purposeOrigin=origin;
 purposeDialog.style.setProperty('--purpose-color',d[1]);
 purposeDialog.querySelector('.purpose-dialog-icon').src='/sl-'+id+'.svg';
 purposeDialog.querySelector('#purpose-dialog-title').textContent=d[0];
 purposeDialog.querySelector('#purpose-dialog-description').textContent=t(d[2],d[3]);
 const close=purposeDialog.querySelector('.purpose-dialog-close');
 close.setAttribute('aria-label',t('Затвори','Close'));
 const link=purposeDialog.querySelector('.purpose-dialog-open');
 link.href=purposeURL(id);link.textContent=t('Отвори збирку ↗','Open collection ↗');
 link.setAttribute('aria-label',t('Отвори збирку ','Open collection ')+d[0]);
 if(!purposeDialog.open)purposeDialog.showModal();
 close.focus({preventScroll:true});
}
purposeDialog.querySelector('.purpose-dialog-close').addEventListener('click',closePurpose);
purposeDialog.addEventListener('click',e=>{if(e.target===purposeDialog)closePurpose()});
purposeDialog.addEventListener('cancel',e=>{e.preventDefault();closePurpose()});
purposeDialog.addEventListener('close',()=>{const prev=purposeOrigin;purposeOrigin=null;if(prev?.isConnected)prev.focus({preventScroll:true})});
function purposeAnchor(e){
 const a=e.target.closest?.('.moving-letters a[data-purpose], .projects .card.live[href]');
 if(!a)return null;const id=a.dataset.purpose||new URL(a.href,location.href).pathname.split('/').filter(Boolean)[0];return purpose[id]?{a,id}:null;
}
document.addEventListener('click',e=>{
 const hit=purposeAnchor(e);
 if(!hit||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 if(!purposeMedia.matches&&e.pointerType!=='touch')return;
 e.preventDefault();openPurpose(hit.id,hit.a);
});
function refreshPurposeMode(){
 document.querySelectorAll('.moving-letters a[data-purpose], .projects .card.live[href]').forEach(a=>{
  if(purposeMedia.matches){a.setAttribute('aria-haspopup','dialog');a.setAttribute('aria-controls',purposeDialog.id)}
  else {a.removeAttribute('aria-haspopup');a.removeAttribute('aria-controls')}
 });
 const hint=$('.corpus-purpose-hint');
 if(hint)hint.textContent=purposeMedia.matches?t('Додирните иницијал за опис и везу до збирке.','Tap an initial for its description and collection link.'):t('Пређите мишем преко иницијала за опис; клик отвара збирку.','Hover over an initial for its description; click to open the collection.');
}
purposeMedia.addEventListener('change',refreshPurposeMode);
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||purposeDialog.open)return;document.querySelectorAll('.purpose-letter:hover, .purpose-letter:focus').forEach(a=>a.classList.add('purpose-dismissed'))});
document.addEventListener('pointerout',e=>{const a=e.target.closest?.('.purpose-letter');if(a&&!a.contains(e.relatedTarget))a.classList.remove('purpose-dismissed')});
document.addEventListener('focusout',e=>{const a=e.target.closest?.('.purpose-letter');if(a&&!a.contains(e.relatedTarget))a.classList.remove('purpose-dismissed')});

const info={
 opste:['О пројекту','About the project','<p>Serbian Literature је дигитална библиотека српске књижевности коју су покренула три студента. Дела, писма и усмено предање могу се читати у изворнику и, где је доступан, у преводу. Уз текстове наводимо изворе и издања.</p><p>Збирке су повезане преко дела, аутора, појмова и места. Аналитички алати омогућавају испитивање језика, стила и стиха. Дела српских сликара на страницама збирки такође припадају историји коју проучавамо.</p>','<p>Serbian Literature is a digital library founded by three students. Its collections contain literary works, letters and oral traditions in Serbian and in translation where available, with the sources and editions identified.</p><p>Works, writers, ideas and places connect the collections. Analytical tools make it possible to study language, style and verse across the corpus. The Serbian paintings alongside the texts belong to the same cultural history.</p>'],
 katalog:['Каталог','Catalogue','<p>У каталогу разликујемо дела од њихових издања и варијанти. Пописујемо и дела чији текст није доступан. Метричке и стилске анализе не рачунамо као нова дела.</p><p>При избору дела водимо рачуна о његовом значају, проверљивости извора и могућности да га законито објавимо. Редослед потиче из појединачних каталога и не треба га схватити као научно рангирање књижевне вредности.</p><p><a href="/korpus/">Отвори обједињени каталог</a> · <a href="/theoria/#o/katalog">Избор и извори у Theoria</a></p>','<p>The catalogue distinguishes individual works from their editions and variants. It also lists works whose texts are unavailable. Metrical and stylistic analyses are not counted as new works.</p><p>Works are selected for their relevance, a verifiable source and the possibility of lawful publication. The order follows the individual catalogues; it is not a scholarly ranking of literary merit.</p><p><a href="/korpus/">Open the unified catalogue</a> · <a href="/theoria/#o/katalog">Theoria selection and sources</a></p>'],
 fusnote:['О фуснотама','About notes','<p>Фуснота објашњава оно што из текста није довољно јасно: значење старих речи и културних појмова, имена, цитате, игру речи или нејасноћу у препису.</p><p>Уз белешку наводимо да ли припада аутору, уреднику или преводиоцу. Преводиочева напомена односи се на одређено место у тексту, а за чињенице изван дела наводи извор. Ако је тумачење несигурно, то треба јасно рећи. Напомена ништа не мења у тексту и не додаје му смисао којег нема.</p><p><a href="/theoria/#delo/T001/split">Пример у Theoria: упоредно читање и фусноте</a></p>','<p>A note explains what the text alone may not make clear: older words, cultural references, names, quotations, wordplay or an uncertain transcription.</p><p>We identify notes by their origin: the author, the editor or the translator. A translator’s note explains a particular passage and cites sources for facts outside the work. Any uncertainty must be stated clearly. A note does not alter the text or ascribe to it a meaning that is absent.</p><p><a href="/theoria/#delo/T001/split">Example in Theoria: parallel reading and notes</a></p>'],
 greske:['Пријаве грешака','Report errors','<p>Ако уочите грешку, употребите „Пријави грешку” уз дело, где је та опција доступна. Наведите издање и тачан пасус, стих или реплику; приложите исправку, снимак стране или библиографски извор ако их имате. Ако образац није доступан, <a href="https://github.com/serbian-literature/serbian-literature.github.io/issues/new" target="_blank" rel="noopener">отворите јавну пријаву на GitHub-у</a> (без личних података).</p><p>Пријаву треба проверити према извору, а исправку забележити са датумом и врстом измене. Грешку у преводу разликујемо од грешке у препису изворника. Правопис старијег издања не мењамо само зато што се разликује од данашњег.</p>','<p>If you find an error, use “Report an error” beside the work where available. Give the edition and exact paragraph, line or speech, describe the error and include a correction, a scan or a bibliographic reference if you have one. If the form is unavailable, <a href="https://github.com/serbian-literature/serbian-literature.github.io/issues/new" target="_blank" rel="noopener">open a public GitHub issue</a> without personal data.</p><p>Check the report against the source and record the correction with its date and nature. A correction to a translation is distinct from one to the transcription of the original. Historical spelling is not silently modernised.</p>'],
 licence:['Лиценце','Licences','<p>Књига доступна на интернету није нужно и књига коју смемо поново да објавимо. За свако издање засебно проверавамо права на изворно дело, превод, критички апарат, дигитални препис и слику. Ако правни статус није утврђен, наводимо библиографски запис и везу до извора.</p><p>Извор и лиценцу наводимо уз дело, а за издања под отвореном лиценцом задржавамо податке о извору, ауторству и условима лиценце. Уз слику наводимо сликара, извор и познат правни статус.</p><p>Зато не постоји једна лиценца за сва дела на сајту.</p>','<p>A book available online may still be one we cannot republish. For each edition, we consider the rights to the original work, translation, scholarly apparatus, transcription and image separately. Where rights are unresolved, we provide a bibliographic record and a link to the source.</p><p>Each work has its own source and licence information. We retain the source, attribution and terms for openly licensed editions. Images name the artist and source and give the known rights status.</p><p>There is no single licence for every work on the site.</p>']
};
const artColors={main:'#934532',theoria:'#497451',gens:'#9b3635',epistulae:'#704d8d',poesia:'#376c9f',acta:'#333942',drama:'#743d50',vita:'#52508c',fabula:'#206865',mediaevalia:'#795331',rhythmus:'#b6621d',stilus:'#89691b'};
const artCy=s=>String(s||'').replace(/dž|lj|nj|[a-zšđčćž]/gi,c=>{const m={'dž':'џ','lj':'љ','nj':'њ',a:'а',b:'б',v:'в',g:'г',d:'д',đ:'ђ',e:'е',ž:'ж',z:'з',i:'и',j:'ј',k:'к',l:'л',m:'м',n:'н',o:'о',p:'п',r:'р',s:'с',t:'т',ć:'ћ',u:'у',f:'ф',h:'х',c:'ц',č:'ч',š:'ш'},v=m[c.toLowerCase()]||c;return c[0]===c[0].toUpperCase()?v.toUpperCase():v});
let artworkPromise;
function renderArt(){const panel=$('#project-copy'),langAt=L();panel.innerHTML='<h1>'+t('Сликарство','Paintings')+'</h1><p role="status">'+t('Учитавање…','Loading…')+'</p>';artworkPromise??=fetch('/korpus/art-usage.json?v=20261229-art-complete2',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(r.status);return r.json()});artworkPromise.then(rows=>{if(!location.hash.startsWith('#o-projektu/slikarstvo')||L()!==langAt)return;
 const sr=x=>L()==='sr-Cyrl'?artCy(x):L()==='sr-Latn'?latin(x):x;const groups=new Map();for(const a of rows){if(!groups.has(a.artist))groups.set(a.artist,[]);groups.get(a.artist).push(a)}
 panel.innerHTML='<h1>'+t('Сликарство','Paintings')+'</h1><div class="art-usage-list">'+[...groups].sort((a,b)=>a[0].localeCompare(b[0],'sr-Latn')).map(([artist,items])=>'<section><h2>'+purposeEsc(L()==='en'?artist:sr(artist))+'</h2><ul>'+items.map(a=>'<li class="art-usage-item"><div class="art-usage-line"><a class="art-name" href="'+purposeEsc(a.source_url)+'" target="_blank" rel="noopener">'+purposeEsc(L()==='en'?a.title_en:sr(a.title_sr))+' ('+purposeEsc(L()==='en'?a.year_en||a.year:sr(a.year_sr||a.year))+')</a><button class="art-usage-toggle" type="button" aria-expanded="false" aria-label="'+t('Збирке које користе слику','Collections using this artwork')+'">+</button><span class="art-badges">'+Object.keys(a.sections).map(s=>'<a href="/'+(s==='main'?'':s+'/')+'?lang='+encodeURIComponent(L())+'" target="_blank" rel="noopener" style="--badge:'+artColors[s]+'" title="'+purposeEsc(s==='main'?'Serbian Literature':s.toUpperCase())+'" aria-label="'+purposeEsc(s==='main'?'Serbian Literature':s.toUpperCase())+'">'+(s==='main'?'SL':s[0].toUpperCase())+'</a>').join('')+'</span></div><small>'+purposeEsc(L()==='en'?a.credit_en:sr(a.credit_sr||''))+(a.license&&a.license_url?' · <a href="'+purposeEsc(a.license_url)+'" target="_blank" rel="noopener">'+purposeEsc(a.license)+'</a>':'')+'</small>'+(a.reproductions||[]).map(r=>'<small><a href="'+purposeEsc(r.source_url)+'" target="_blank" rel="noopener">'+purposeEsc(L()==='en'?r.name_en:sr(r.name_sr))+'</a> · '+purposeEsc(L()==='en'?r.credit_en:sr(r.credit_sr))+' · <a href="'+purposeEsc(r.license_url)+'" target="_blank" rel="noopener">'+purposeEsc(r.license)+'</a></small>').join('')+'</li>').join('')+'</ul></section>').join('')+'</div>';
 panel.querySelectorAll('.art-usage-toggle').forEach(b=>b.onclick=()=>{const item=b.closest('.art-usage-item');const state=item.classList.toggle('open');b.setAttribute('aria-expanded',state);b.textContent=state?'−':'+'})
 }).catch(()=>{if(location.hash.startsWith('#o-projektu/slikarstvo'))panel.innerHTML='<h1>'+t('Сликарство','Paintings')+'</h1><p><a href="/theoria/?lang='+encodeURIComponent(L())+'#o/design">'+t('Списак слика и извора','Painting list and sources')+' ↗</a></p>'})}
function renderType(){const panel=$('#project-copy');panel.innerHTML='<h1>'+t('Типографија','Typography')+'</h1><div class="type-samples"><section><h2>Cormorant Garamond</h2><p class="type-display">'+t('Српска књижевност','Serbian Literature')+'</p><a href="https://fonts.google.com/specimen/Cormorant+Garamond" target="_blank" rel="noopener">'+t('Извор фонта','Typeface source')+' ↗</a></section><section><h2>Lora</h2><p class="type-reading">'+t('Живот и прикљученија','Life and Adventures')+'</p><p>'+t('Српска књижевност','Serbian Literature')+'</p><a href="https://fonts.google.com/specimen/Lora" target="_blank" rel="noopener">'+t('Извор фонта','Typeface source')+' ↗</a></section></div>'}
function render(){closePurpose();let hash=location.hash,alias=hash.startsWith('#o-prevodjenju'),isAbout=alias||hash.startsWith('#o-projektu'),tab=alias?'o-prevodjenju':hash.split('/')[1]||'opste';if(!sections.some(x=>x[0]===tab))tab='opste';if(isAbout){document.querySelectorAll('main > :not(.translation-page)').forEach(x=>x.hidden=true);about.hidden=false;about.setAttribute('aria-label',t('О пројекту','About the project'));document.body.classList.add('reading');nav.innerHTML=sections.map(([k,s,e])=>'<a href="#o-projektu/'+k+'" '+(k===tab?'aria-current="page"':'')+'>'+t(s,e)+'</a>').join('');$('#translation-article').hidden=tab!=='o-prevodjenju';$('#project-copy').hidden=tab==='o-prevodjenju';if(tab!=='o-prevodjenju'){if(tab==='slikarstvo')renderArt();else if(tab==='tipografija')renderType();else{let d=info[tab];$('#project-copy').innerHTML='<h1>'+t(d[0],d[1])+'</h1>'+t(d[2],d[3]);}}document.title=t('О пројекту','About')+' | Serbian Literature';}else{about.hidden=true;group.hidden=false;$('#translation-article').hidden=false;$('#project-copy').hidden=true;}
group.querySelector('h2').textContent=t('Један каталог, више збирки','One catalogue, several collections');
group.querySelector('.corpus-groups').innerHTML=groups.map(([ids,s,e,a,b],i)=>'<article class="corpus-group"><div class="moving-letters">'+ids.map(id=>purposeLetter(id,i)).join('')+'</div><div><h3>'+t(s,e)+'</h3><p>'+t(a,b)+'</p></div></article>').join('');document.querySelectorAll('.catalog-nav').forEach(x=>x.textContent=t('Каталог','Catalogue'));document.querySelectorAll('.about-link').forEach(x=>x.textContent=t('О пројекту','About'));refreshPurposeMode();move();}
function move(){}
let pending=false;addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{move();pending=false})}},{passive:true});addEventListener('hashchange',()=>{render();if(location.hash.startsWith('#o-projektu'))scrollTo(0,0)});document.querySelectorAll('[data-lang]').forEach(x=>x.addEventListener('click',render));new MutationObserver(()=>{if(location.hash.startsWith('#o-projektu')||location.hash.startsWith('#o-prevodjenju')){if(about.hidden)render()}}).observe(about,{attributes:true,attributeFilter:['hidden']});render();
})();
