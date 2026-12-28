'use strict';
(()=>{const $=s=>document.querySelector(s),L=()=>document.documentElement.lang||'sr-Cyrl',latin=s=>typeof lat==='function'?lat(s):s,t=(s,e)=>L()==='en'?e:L()==='sr-Latn'?latin(s):s;
const sections=[['opste','Опште','Overview'],['katalog','Каталог','Catalogue'],['o-prevodjenju','О превођењу','Translation'],['fusnote','О фуснотама','Notes'],['greske','Пријаве грешака','Corrections'],['licence','Лиценце','Licences']];
const groups=[
 [['metrum','poesia','gens'],'Поезија','Poetry','Poesia и Gens окупљају ауторске и народне песме, у изворнику и преводу где је доступан. Metrum испитује њихове стихове.','Poesia and Gens bring together authored and folk poems, in the original and in translation where available. Metrum studies their verse.'],
 [['stilus','metrum'],'Анализа корпуса','Corpus analysis','Stilus пореди језичке и стилске особине текстова са познатим ауторима, а Metrum грађу по стиховима.','Stilus compares language and style in attributed texts; Metrum examines verse.'],
 [['fabula','vita','theoria'],'Проза','Prose','Приповедна, мемоарска, путописна, теоријска и критичка проза имају различите читалачке збирке.','Narrative, memoir, travel, theoretical and critical prose have distinct reading collections.'],
 [['vita','epistulae','acta'],'Животи и књижевна историја','Lives and literary history','Биографска грађа, преписка и периодика повезују дела са писцима, местима и историјским контекстом.','Biography, correspondence and periodicals connect works with their authors, places and historical context.']
];
const group=$('#corpus-story'),about=$('#project-page'),nav=$('#project-tabs');
// The illuminated initials remain real links; touch activation opens a short purpose card.
const purpose={
 acta:['Acta','#353432','Периодика: часописи, новине и друге серијске публикације као извори књижевне историје.','Periodicals: journals, newspapers and other serial publications as sources for literary history.'],
 drama:['Drama','#77253b','Драмски текстови, ликови, реплике и позоришна критика.','Plays, characters, dialogue and theatre criticism.'],
 epistulae:['Epistulae','#653f58','Преписка српских писаца и интелектуалаца, са везама међу личностима и местима.','Correspondence of Serbian writers and intellectuals, with connections between people and places.'],
 fabula:['Fabula','#206865','Романи, новеле и приповетке српских писаца.','Novels, novellas and short stories by Serbian writers.'],
 gens:['GENS','#823830','Народна књижевност: епске и лирске песме, приповетке и носиоци усменог предања.','Folk literature: epic and lyric verse, tales and bearers of oral tradition.'],
 metrum:['Metrum','#873f16','Истраживање српског стиха и версификације на основу збирки Gens и Poesia.','A study of Serbian verse and versification using the Gens and Poesia collections.'],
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
 opste:['О пројекту','About the project','<p>Када данас читамо Доситејево писмо Харалампију, обраћање једном пријатељу чита се и као сведочанство о томе какву је књигу Доситеј намеравао да објави. Писмо, књига и расправа о језику припадају истој историји. До нас су, међутим, стигли у различитим облицима, у различитим издањима, често и на различитим местима.</p><p>Serbian Literature је дигитална библиотека коју су покренула три студента, са намером да се дела српске књижевности могу читати у вези једно са другим. Од дела једног писца можемо доћи до његових писама и појмова о којима је писао; из једног часописа можемо пратити расправу која се наставила на страницама другог. Језик и стил тих дела могу се упоређивати и на нивоу целог корпуса. Уз књижевност су на страницама збирки и дела српских сликара, још једно сведочанство о свету у којем су књиге настајале.</p><p>Везе које се између ових дела могу успоставити нису настале дигитализацијом. Оне су постојале и пре ње.</p>','<p>Dositej’s letter to Haralampije was written to a friend. Reading it today, we also learn something about the book he intended to publish. The letter, the book and a discussion about language belong to the same history, though they often reach us in different forms, editions and places.</p><p>Serbian Literature is a digital library founded by three students with the idea that works of Serbian literature could be read in relation to one another. From a writer’s work we can turn to his correspondence and the ideas he examined; from one journal we can follow a debate into the pages of another. The analytical tools allow us to study language and style across the corpus. Alongside the texts, Serbian painting offers another record of the world in which those books were written.</p><p>Digitisation did not create these connections. It gives us another way of finding them.</p>'],
 katalog:['Каталог','Catalogue','<p>На полицама библиотеке једно дело може заузимати место у више издања. Песма забележена у другом зборнику може сачувати њену другу варијанту. У каталогу разликујемо дело од издања и записа у којима је до нас дошло. Пописујемо и дела чији текст није доступан; метричке и стилске анализе не рачунамо као нове књижевне текстове.</p><p>При избору дела водимо рачуна о његовом значају, проверљивости извора и могућности да га законито објавимо. Редослед потиче из појединачних каталога и не треба га схватити као научно рангирање књижевне вредности.</p><p><a href="/korpus/">Отвори обједињени каталог</a> · <a href="/theoria/#o/katalog">Избор и извори у Theoria</a></p>','<p>On a library shelf, several books may contain different editions of one work. A folk-song collection may preserve another version of a song we already know. The catalogue distinguishes the work from the records and editions through which it has reached us. It also records works whose texts are unavailable; metrical and stylistic analyses are not counted as new works of literature.</p><p>Works are selected for their relevance, a verifiable source and the possibility of lawful publication. The order follows the individual catalogues; it is not a scholarly ranking of literary merit.</p><p><a href="/korpus/">Open the unified catalogue</a> · <a href="/theoria/#o/katalog">Theoria selection and sources</a></p>'],
 fusnote:['О фуснотама','About notes','<p>Харалампију није требало објашњавати ко му пише Доситејево писмо, нити много тога о чему су њих двојица говорила. Читаоцу два века касније понешто из њиховог света треба приближити. На том месту фуснота има сврху: да објасни појам, личност, цитат, игру речи или нејасноћу која би иначе остала изван читаочевог видокруга.</p><p>Уз белешку наводимо да ли припада аутору, уреднику или преводиоцу. Преводиочева напомена односи се на одређено место у тексту, а за чињенице изван дела наводи извор. Ако је тумачење несигурно, то треба јасно рећи. Напомена ништа не мења у тексту и не додаје му смисао којег нема.</p><p><a href="/theoria/#delo/T001/split">Пример у Theoria: упоредно читање и фусноте</a></p>','<p>Haralampije needed no introduction to the man who was writing to him, or to much of the world the two men shared. Two centuries later, a reader may need some of that world explained. A note has its place here: a name, a quotation, a play on words or an uncertain reading may need a little context before we can grasp what the writer meant.</p><p>We identify notes by their origin: the author, the editor or the translator. A translator’s note explains a particular passage and cites sources for facts outside the work. Any uncertainty must be stated clearly. A note does not alter the text or ascribe to it a meaning that is absent.</p><p><a href="/theoria/#delo/T001/split">Example in Theoria: parallel reading and notes</a></p>'],
 greske:['Пријаве грешака','Report errors','<p>Ако уочите грешку, употребите „Пријави грешку” уз дело, где је та опција доступна. Наведите издање и тачан пасус, стих или реплику; приложите исправку, снимак стране или библиографски извор ако их имате. Ако образац није доступан, <a href="https://github.com/serbian-literature/serbian-literature.github.io/issues/new" target="_blank" rel="noopener">отворите јавну пријаву на GitHub-у</a> (без личних података).</p><p>Пријаву треба проверити према извору, а исправку забележити са датумом и врстом измене. Грешку у преводу разликујемо од грешке у препису изворника. Правопис старијег издања не мењамо само зато што се разликује од данашњег.</p>','<p>If you find an error, use “Report an error” beside the work where available. Give the edition and exact paragraph, line or speech, describe the error and include a correction, a scan or a bibliographic reference if you have one. If the form is unavailable, <a href="https://github.com/serbian-literature/serbian-literature.github.io/issues/new" target="_blank" rel="noopener">open a public GitHub issue</a> without personal data.</p><p>Check the report against the source and record the correction with its date and nature. A correction to a translation is distinct from one to the transcription of the original. Historical spelling is not silently modernised.</p>'],
 licence:['Лиценце','Licences','<p>Књига доступна на интернету није нужно и књига коју смемо поново да објавимо. За свако издање засебно проверавамо права на изворно дело, превод, критички апарат, дигитални препис и слику. Ако правни статус није утврђен, наводимо библиографски запис и везу до извора.</p><p>Извор и лиценцу наводимо уз дело, а за издања под отвореном лиценцом задржавамо податке о извору, ауторству и условима лиценце. Уз слику наводимо сликара, извор и познат правни статус.</p><p>Зато не постоји једна лиценца за сва дела на сајту.</p>','<p>A book available online may still be one we cannot republish. For each edition, we consider the rights to the original work, translation, scholarly apparatus, transcription and image separately. Where rights are unresolved, we provide a bibliographic record and a link to the source.</p><p>Each work has its own source and licence information. We retain the source, attribution and terms for openly licensed editions. Images name the artist and source and give the known rights status.</p><p>There is no single licence for every work on the site.</p>']
};
function render(){closePurpose();let hash=location.hash,alias=hash.startsWith('#o-prevodjenju'),isAbout=alias||hash.startsWith('#o-projektu'),tab=alias?'o-prevodjenju':hash.split('/')[1]||'opste';if(!sections.some(x=>x[0]===tab))tab='opste';if(isAbout){document.querySelectorAll('main > :not(.translation-page)').forEach(x=>x.hidden=true);about.hidden=false;about.setAttribute('aria-label',t('О пројекту','About the project'));document.body.classList.add('reading');nav.innerHTML=sections.map(([k,s,e])=>'<a href="#o-projektu/'+k+'" '+(k===tab?'aria-current="page"':'')+'>'+t(s,e)+'</a>').join('');$('#translation-article').hidden=tab!=='o-prevodjenju';$('#project-copy').hidden=tab==='o-prevodjenju';if(tab!=='o-prevodjenju'){let d=info[tab];$('#project-copy').innerHTML='<h1>'+t(d[0],d[1])+'</h1>'+t(d[2],d[3]);}document.title=t('О пројекту','About')+' | Serbian Literature';}else{about.hidden=true;group.hidden=false;$('#translation-article').hidden=false;$('#project-copy').hidden=true;}
group.querySelector('h2').textContent=t('Један каталог, више збирки','One catalogue, several collections');group.querySelector('.corpus-intro').textContent=t('У каталогу су на једном месту дела из свих збирки. Свака збирка намењена је читању одређене врсте грађе; алати омогућавају да се та грађа и пореди.','The catalogue brings the works from every collection together. Each collection is arranged for reading a particular kind of material; the tools allow readers to compare it.');$('#catalogue-cta').textContent=t('Претражи целокупни каталог','Search the unified catalogue');if(!$('.corpus-purpose-hint')){const hint=document.createElement('p');hint.className='corpus-purpose-hint';group.querySelector('.corpus-groups').before(hint)}
group.querySelector('.corpus-groups').innerHTML=groups.map(([ids,s,e,a,b],i)=>'<article class="corpus-group"><div class="moving-letters">'+ids.map(id=>purposeLetter(id,i)).join('')+'</div><div><h3>'+t(s,e)+'</h3><p>'+t(a,b)+'</p></div></article>').join('');document.querySelectorAll('.catalog-nav').forEach(x=>x.textContent=t('Каталог','Catalogue'));document.querySelectorAll('.about-link').forEach(x=>x.textContent=t('О пројекту','About'));refreshPurposeMode();move();}
function move(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;document.querySelectorAll('.corpus-group').forEach(el=>{let pos=el.getBoundingClientRect(),q=Math.max(-1,Math.min(1,(pos.top+pos.height/2-innerHeight/2)/innerHeight));el.style.setProperty('--drift',(q*72)+'px');el.style.setProperty('--tilt',(q*8)+'deg')})}
let pending=false;addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{move();pending=false})}},{passive:true});addEventListener('hashchange',()=>{render();if(location.hash.startsWith('#o-projektu'))scrollTo(0,0)});document.querySelectorAll('[data-lang]').forEach(x=>x.addEventListener('click',render));new MutationObserver(()=>{if(location.hash.startsWith('#o-projektu')||location.hash.startsWith('#o-prevodjenju')){if(about.hidden)render()}}).observe(about,{attributes:true,attributeFilter:['hidden']});render();
})();
