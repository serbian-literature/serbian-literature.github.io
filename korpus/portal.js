'use strict';
(()=>{const $=s=>document.querySelector(s),L=()=>document.documentElement.lang||'sr-Cyrl',latin=s=>typeof lat==='function'?lat(s):s,t=(s,e)=>L()==='en'?e:L()==='sr-Latn'?latin(s):s;
const sections=[['opste','Опште','Overview'],['katalog','Каталог','Catalogue'],['o-prevodjenju','О превођењу','Translation'],['fusnote','О фуснотама','Notes'],['greske','Пријаве грешака','Corrections'],['licence','Лиценце','Licences']];
const groups=[
 [['metrum','poesia','gens'],'Поезија','Poetry','Ауторска и народна поезија у изворнику и преводима; Metrum истражује стих у обе збирке.','Authored and folk poetry in the original and in translation; Metrum studies verse in both collections.'],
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
 opste:['О пројекту','About the project','<p>Serbian Literature је дигитална библиотека српске књижевности, коју су покренула три студента. Њен циљ је да текстове, њихове изворе, преводе и контекст учини систематски доступним за читање и истраживање.</p><p>Збирке обухватају различите жанрове и сведочанства о писцима; аналитички алати омогућавају испитивање корпуса. Биографске странице упућују на дела, преписку, места и појмове у одговарајућим збиркама. Српско сликарство представљено је као комплементарна уметничка традиција.</p>','<p>Serbian Literature is a digital library of Serbian literature founded by three students. It makes texts, sources, translations and context available for reading and research.</p><p>Collections cover different genres and records of authors; analytical tools support corpus research. Biographical pages connect works, letters, places and concepts in their respective collections. Serbian painting is presented as a complementary artistic tradition.</p>'],
 katalog:['Каталог','Catalogue','<p>Обједињени каталог садржи метаподатке из читалачких збирки, укључујући записе без доступног текста. Када постоји више сведока или издања, они се не представљају као засебна ауторска дела. Метричке и стилске анализе нису додатни књижевни текстови.</p><p>Избор је заснован на значају дела, проверљивости извора и могућности законитог објављивања. Уреднички редослед унутар збирке пренет је из њеног каталога; не представља научно рангирање књижевне вредности.</p><p><a href="/korpus/">Отвори обједињени каталог</a> · <a href="/theoria/#o/katalog">Избор и извори у Theoria</a></p>','<p>The unified catalogue includes metadata from the reading collections, including records with no accessible text. Different witnesses and editions are not independent authored works. Metrical and stylistic analyses are not additional literary texts.</p><p>Selection depends on relevance, a verifiable source and lawful publication. Editorial order follows the source catalogue, not a scientific ranking of literary merit.</p><p><a href="/korpus/">Open the unified catalogue</a> · <a href="/theoria/#o/katalog">Theoria selection and sources</a></p>'],
 fusnote:['О фуснотама','About notes','<p>Фуснота се додаје кад је неопходна да читалац разуме изворник или превод: за културно специфичан појам, историјску личност, цитат, двосмисленост, непреводиву игру речи, спорну транскрипцију или уредничку одлуку. Не треба да препричава очигледно значење реченице.</p><p>Раздвајамо ауторове, уредничке и преводиочеве белешке. Преводиочева белешка објашњава конкретно место у тексту и наводи извор кад се позива на спољну чињеницу. Несигурно тумачење означава се као такво. Напомена не сме да замени текст нити да дода непостојећи смисао.</p><p><a href="/theoria/#delo/T001/split">Пример у Theoria: упоредно читање и фусноте</a></p>','<p>A note is used when the reader needs it to understand the original or translation: cultural terms, historical figures, quotations, ambiguity, wordplay, uncertain transcription or an editorial decision. A note should not restate an obvious sentence.</p><p>Authorial, editorial and translator notes are kept distinct. A translator note addresses a specific passage and cites sources for external claims. Uncertain interpretations are marked as such. Notes must not change the text or invent meaning.</p><p><a href="/theoria/#delo/T001/split">Example in Theoria: parallel reading and notes</a></p>'],
 greske:['Пријаве грешака','Report errors','<p>На страницама дела користите опцију „Пријави грешку“, тамо где је доступна. Наведите издање и тачно место (пасус, стих или реплику), опишите грешку и предложите исправку ако је позната. Упоредни снимак издања или библиографски извор помаже провери. Ако образац није доступан, <a href="https://github.com/serbian-literature/serbian-literature.github.io/issues/new" target="_blank" rel="noopener">отворите јавну пријаву на GitHub-у</a> (без личних података).</p><p>Пријава се проверава према извору. Исправке треба да буду евидентиране уз датум и врсту интервенције; значењске исправке превода треба разликовати од исправки извора. Не мењамо историјски правопис само зато што одступа од данашњег.</p>','<p>Use “Report an error” on work pages where available. Identify the edition and exact passage, describe the error and propose a correction if known. A scan or bibliographic reference helps verification. If the form is unavailable, <a href="https://github.com/serbian-literature/serbian-literature.github.io/issues/new" target="_blank" rel="noopener">open a public GitHub issue</a> without personal data.</p><p>Reports are checked against the source. Corrections should be recorded with a date and intervention type; translation corrections are distinguished from changes to the original. Historical spelling is not silently modernised.</p>'],
 licence:['Лиценце','Licences','<p>Јавна доступност текста не значи сама по себи дозволу за поновно објављивање. За свако издање раздвајају се права на изворно дело, превод, критички апарат, дигитални препис и слику. Тамо где је правни статус непотврђен, представљамо библиографски запис и везу ка извору.</p><p>Извори и лиценце приказују се уз појединачна дела. Издања под отвореном лиценцом морају задржати назив извора, ауторство и услове лиценце. Слике се користе уз наведен извор, сликара и познат статус права.</p><p>Провера је појединачна, не подразумева једну лиценцу за цео сајт.</p>','<p>Public accessibility is not itself permission to republish. Rights in the original work, translation, scholarly apparatus, transcription and image are treated separately. Records whose rights are not established contain a bibliographic record and a source link.</p><p>Sources and licences accompany individual works. Openly licensed editions retain attribution and licence conditions. Images include the source, artist and known rights status.</p><p>Rights are checked per item; there is no single licence covering every work on the site.</p>']
};
function render(){closePurpose();let hash=location.hash,alias=hash.startsWith('#o-prevodjenju'),isAbout=alias||hash.startsWith('#o-projektu'),tab=alias?'o-prevodjenju':hash.split('/')[1]||'opste';if(!sections.some(x=>x[0]===tab))tab='opste';if(isAbout){document.querySelectorAll('main > :not(.translation-page)').forEach(x=>x.hidden=true);about.hidden=false;about.setAttribute('aria-label',t('О пројекту','About the project'));document.body.classList.add('reading');nav.innerHTML=sections.map(([k,s,e])=>'<a href="#o-projektu/'+k+'" '+(k===tab?'aria-current="page"':'')+'>'+t(s,e)+'</a>').join('');$('#translation-article').hidden=tab!=='o-prevodjenju';$('#project-copy').hidden=tab==='o-prevodjenju';if(tab!=='o-prevodjenju'){let d=info[tab];$('#project-copy').innerHTML='<h1>'+t(d[0],d[1])+'</h1>'+t(d[2],d[3]);}document.title=t('О пројекту','About')+' | Serbian Literature';}else{about.hidden=true;group.hidden=false;$('#translation-article').hidden=false;$('#project-copy').hidden=true;}
group.querySelector('h2').textContent=t('Један каталог, више збирки','One catalogue, several collections');group.querySelector('.corpus-intro').textContent=t('Цео корпус обједињен је у каталогу. Збирке су читалачки простори према врсти грађе, док алати омогућавају анализу и повезано истраживање.','The entire corpus is indexed in the catalogue. Collections organise the material for reading; analytical tools support connected research.');$('#catalogue-cta').textContent=t('Претражи целокупни каталог','Search the unified catalogue');if(!$('.corpus-purpose-hint')){const hint=document.createElement('p');hint.className='corpus-purpose-hint';group.querySelector('.corpus-groups').before(hint)}
group.querySelector('.corpus-groups').innerHTML=groups.map(([ids,s,e,a,b],i)=>'<article class="corpus-group"><div class="moving-letters">'+ids.map(id=>purposeLetter(id,i)).join('')+'</div><div><h3>'+t(s,e)+'</h3><p>'+t(a,b)+'</p></div></article>').join('');document.querySelectorAll('.catalog-nav').forEach(x=>x.textContent=t('Каталог','Catalogue'));document.querySelectorAll('.about-link').forEach(x=>x.textContent=t('О пројекту','About'));refreshPurposeMode();move();}
function move(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;document.querySelectorAll('.corpus-group').forEach(el=>{let pos=el.getBoundingClientRect(),q=Math.max(-1,Math.min(1,(pos.top+pos.height/2-innerHeight/2)/innerHeight));el.style.setProperty('--drift',(q*72)+'px');el.style.setProperty('--tilt',(q*8)+'deg')})}
let pending=false;addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{move();pending=false})}},{passive:true});addEventListener('hashchange',()=>{render();if(location.hash.startsWith('#o-projektu'))scrollTo(0,0)});document.querySelectorAll('[data-lang]').forEach(x=>x.addEventListener('click',render));new MutationObserver(()=>{if(location.hash.startsWith('#o-projektu')||location.hash.startsWith('#o-prevodjenju')){if(about.hidden)render()}}).observe(about,{attributes:true,attributeFilter:['hidden']});render();
})();
