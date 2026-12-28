'use strict';
(()=>{
const $=s=>document.querySelector(s), main=$('main'),sec=document.documentElement.dataset.section, name=sec[0].toUpperCase()+sec.slice(1),fab=sec==='fabula',vita=sec==='vita',drama=sec==='drama';
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const code=encodeURIComponent;
const alphabet=Object.fromEntries(Array.from('абвгдђежзијклљмнњопрстћуфхцчџш').map((x,i)=>[x,'a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š'.split(' ')[i]]));
function lat(s){return String(s??'').replace(/[а-яА-ЯђјљњћџЂЈЉЊЋЏ]/gu,(c,i,a)=>{let v=alphabet[c.toLowerCase()];return !v?c:c===c.toLowerCase()?v:/[А-ЯЂЈЉЊЋЏ]/u.test(a[i+1]||'')?v.toUpperCase():v[0].toUpperCase()+v.slice(1)})}
function norm(s){return lat(s).toLowerCase().replaceAll('đ','dj').normalize('NFD').replace(/\p{M}/gu,'').replace(/\s+/g,' ').trim()}
const canonicalAuthor=a=>['jelena j. dimitrijevic','jelena j dimitrijevic','jelena dimitrijevic'].includes(norm(a))?'Јелена Ј. Димитријевић':a;
const authorMatch=(w,q)=>norm(w.title+' '+w.author+' '+(w.source_author||'')+(w.author==='Јелена Ј. Димитријевић'?' Јелена Димитријевић Јелена Ј Димитријевић':'')).includes(q);
const get=(k,d)=>{try{return localStorage.getItem(k)||d}catch{return d}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const key=sec+'.saved';
let lang=new URLSearchParams(location.search).get('lang')||get('serbian-literature-lang','sr-Cyrl');
if(!['sr-Cyrl','sr-Latn','en'].includes(lang))lang='sr-Cyrl';
const script=s=>lang==='sr-Cyrl'?String(s??''):lat(s),t=(s,en)=>lang==='en'?en:script(s),d=s=>e(script(s));
let view,works=[],press=[],translations={},saved=new Set(),rev=0,ready=false;
try{saved=new Set(JSON.parse(get(key,'[]')))}catch{}
const cache=new Map();
const sections={fabula:['Приповедна проза','Narrative prose','Романи, новеле и приповетке из Стилуса и прилози из књижевне периодике.','Novels, novellas and stories in Stilus and contributions to literary periodicals.'],vita:['Мемоарска и путописна проза','Life writing and travel','Аутобиографије, дневници, путописи и записи о градском животу.','Autobiographies, diaries, travel writing and urban chronicles.'],drama:['Драмска књижевност','Serbian drama','Драмски текстови, пописи лица, реплике и позоришна критика.','Plays, characters, dialogue and theatre criticism.']}[sec];
const genreEN={'Биографски портрет':'Biographical portrait','Биографија':'Biography','Биографски записи':'Biographical accounts','Успомене':'Reminiscences','Трагедија':'Tragedy','Драма':'Play','Роман':'Novel','Приповетка':'Short story','Новела':'Novella','Мемоари':'Memoirs','Аутобиографска проза':'Autobiographical prose','Дневник':'Diary','Ратна проза':'War prose','Аутобиографија':'Autobiography','Хумористичка аутобиографија':'Humorous autobiography','Градска хроника':'Urban chronicle','Путопис':'Travel writing','Комедија':'Comedy','Једночинка':'One-act play','Драмолет':'Dramatic sketch','Збирка приповедака':'Story collection','Роман за децу':'Children’s novel','Историјски роман':'Historical novel','Историјска приповетка':'Historical story','Криминална приповетка':'Crime story','Роман у облику дневника':'Diary novel','Роман (сатирични, недовршен)':'Unfinished satirical novel','Ратни роман (недовршен)':'Unfinished war novel'};
const genre=g=>t(g,genreEN[g]||lat(g));
const available=w=>!!(w.parts||w.text||w.tei||w.text_files?.length),uniq=a=>[...new Set(a.filter(Boolean))].sort((a,b)=>lat(a).localeCompare(lat(b),'sr-Latn'));
const external=(url,label,cls='')=>/^https?:\/\/|^\//.test(url)?'<a target="_blank" rel="noopener noreferrer" class="'+cls+'" href="'+e(url)+'">'+label+(vita?'':' ↗︎')+'</a>':'';
const local=(url,label,cls='')=>external('/'+sec+'/?lang='+lang+'#'+url,label,cls);
const wiki=rev=>'https://sr.wikisource.org/w/index.php?oldid='+rev;
function menus(){return {dela:t('Дела','Works'),pisci:t('Писци','Authors'),...(vita?{hronologija:t('Хронологија','Chronology'),mesta:t('Места','Places')}:{...(drama?{lica:t('Лица','Characters')}:{}),acta:drama?t('Критика','Reviews'):t('Периодика','Periodicals')}),...(vita?{}:{sacuvano:t('Сачувано','Saved')}),pretraga:t('Претрага','Search'),o:t('О пројекту','About')}}
function header(r){
 document.documentElement.lang=lang;document.title=name+' · '+(menus()[r]||t(...sections));
 $('#bar').innerHTML='<a class="back" href="/?lang='+lang+'">← '+t('Српска књижевност','Serbian Literature')+'</a><div class="bar"><a class="brand" href="#dela"><img src="/sl-'+sec+'.svg" alt="">'+name+'</a><nav>'+Object.entries(menus()).map(([k,v])=>'<a href="#'+k+'" '+(k===r?'aria-current="page"':'')+'>'+v+'</a>').join('')+'</nav><div class="lang">'+['sr-Cyrl','sr-Latn','en'].map((l,i)=>'<button data-lang="'+l+'" aria-pressed="'+(l===lang)+'">'+['Ћир','Lat','En'][i]+'</button>').join('')+'</div></div>';
 $('footer').innerHTML='<span>'+name+' · '+t('Развојна верзија','Development version')+'</span><a href="/?lang='+lang+'#o-prevodjenju">'+t('О превођењу','About translation')+' →</a>';
}
const title=s=>'<div class="tag">'+name+'</div><h1>'+s+'</h1>';
const status=w=>w.bibliography_only?t('Библиографски запис · без целог текста','Bibliographic record · no complete text'):w.genre==='Драмски фрагменат'?t('Фрагменат','Fragment'):w.tei?'ELTeC · XML':available(w)?t('Текст','Text'):t('Спољни извор','External source');
function row(w){return '<a class="edition-card" href="#delo/'+code(w.id)+'"><div class="edition-card-art" aria-hidden="true"></div><div class="edition-card-copy"><small>'+genre(w.genre)+(w.year?' · '+e(w.year):'')+'</small><h3>'+d(w.title)+'</h3><p>'+d(w.author)+'</p><small>'+status(w)+((drama||vita)&&translations[w.id]?' · '+t('Машински превод · EN','Machine translation · EN'):'')+'</small></div></a>'}

const options=(a,f=d)=>a.map(x=>'<option value="'+e(x)+'">'+f(x)+'</option>').join('');
const art={fabula:['devojka-plavo','Ђура Јакшић · Девојка у плавом, 1856.','Đura Jakšić · Girl in Blue, 1856','%C4%90ura_Jak%C5%A1i%C4%87_-_Devojka_u_plavom%2C_1856%2C_Narodni_muzej_u_Beogradu%2C_Zbirka_Joce_Vuji%C4%87a.jpg'],drama:['guslar','Урош Предић · Деца око гуслара, 1882.','Uroš Predić · Children around the Guslar, 1882','Uro%C5%A1_Predi%C4%87%2C_The_Children_around_the_Guslar%2C_1882%2C_National_Museum_of_Serbia.jpg'],vita:['zetva','Надежда Петровић · Жетва у Србији, 1904.','Nadežda Petrović · Harvest in Serbia, 1904','Nade%C5%BEda_Petrovi%C4%87_-_%C5%BDetva_u_Srbiji%2C_1904.jpg']}[sec];
const orderTitles=drama?['Госпођа министарка','Сумњиво лице','Покојник','Родољупци','Покондирена тиква','Тврдица (Кир Јања)','Лажа и Паралажа','Горски вијенац','Ташана','Јовча','Лажни цар Шћепан Мали','Хаџи-Лоја']:['Живот и прикљученија','Мемоари','Аутобиографија','Дневник Матије Ненадовића','Успомене из детињства','Писмо из Рима','Прво писмо из Швајцарске','Писмо с Јонског Мора','Прво писмо из Грчке'];const orderRank=w=>orderTitles.includes(w.title)?orderTitles.indexOf(w.title):orderTitles.length;
function catalog(list,heading=''){
 const stat=(n,a,b)=>'<span><strong>'+n+'</strong> '+t(a,b)+'</span>';
 main.innerHTML=(vita?view.cover(list,heading):(heading?title(heading):'<section class="intro"><div><div class="tag">'+t('Развојна верзија','Development version')+'</div><h1>'+t(...sections)+'</h1><p>'+t(...sections.slice(2))+'</p><div class="stats">'+stat(list.length,'записа','records')+stat(uniq(list.map(w=>w.author)).length,'аутора','authors')+stat(list.filter(w=>w.parts||w.text||w.text_files?.length).length,'локалних текстова','local texts')+(drama?stat(list.filter(w=>translations[w.id]).length,'енглеских превода','English translations')+stat(list.filter(w=>w.bibliography_only).length,'само библиографски','bibliography only'):'')+'</div></div><figure><img src="/gens/art/'+art[0]+'.jpg" alt=""><figcaption>'+external('https://commons.wikimedia.org/wiki/File%3A'+art[3],t(art[1],art[2]))+'</figcaption></figure></section>'))+
 '<form class="tools"><input type="search" id="q" aria-label="'+t('Претрага','Search')+'" placeholder="'+t('Наслов или писац','Title or author')+'"><select id="author" aria-label="'+t('Писац','Author')+'"><option value="">'+t('Сви писци','All authors')+'</option>'+options(uniq(list.map(x=>x.author)))+'</select><select id="genre" aria-label="'+t('Жанр','Genre')+'"><option value="">'+t('Сви жанрови','All genres')+'</option>'+options(uniq(list.map(x=>x.genre)),genre)+'</select><select id="order" aria-label="'+t('Редослед','Order')+'">'+(!fab?'<option>'+t('По важности','Editorial priority')+'</option>':'')+'<option>'+t('По наслову','Title')+'</option><option>'+t('По писцу','Author')+'</option><option>'+t('По дужини','Length')+'</option><option>'+t('По години','Year')+'</option></select>'+((fab||drama)?'<select id="scope" aria-label="'+t('Доступност','Availability')+'"><option>'+t('Сви извори','All sources')+'</option><option>'+t('На сајту','On site')+'</option><option>ELTeC · XML</option><option>'+t('Спољни извор','External source')+'</option></select>':'')+(drama?'<select id="trfilter" aria-label="'+t('Превод','Translation')+'"><option>'+t('Сви преводи','All translations')+'</option><option>'+t('Машински превод','Machine translation')+'</option><option>'+t('Без превода','Without translation')+'</option></select>':'')+'<button type="reset">'+t('Поништи','Reset')+'</button></form><div id="rows"></div>';
 let limit=25;
 function apply(){
 const q=norm($('#q').value),a=$('#author').value,g=$('#genre').value,o=$('#order').selectedIndex-(fab?0:1),s=$('#scope')?.selectedIndex||0;
 const tf=$('#trfilter')?.selectedIndex||0;
 const found=list.filter(w=>(!tf||(tf===1?!!translations[w.id]:!translations[w.id]))&&(!a||a===w.author)&&(!g||g===w.genre)&&authorMatch(w,q)&&(!s||[true,w.text||w.parts||w.text_files?.length,w.tei,!available(w)][s])).sort((a,b)=>o===-1?(orderRank(a)-orderRank(b)||a.title.localeCompare(b.title,'sr-Cyrl')):o===2?b.words-a.words:o===3?(parseInt(a.year)||9999)-(parseInt(b.year)||9999):lat(o?a.author:a.title).localeCompare(lat(o?b.author:b.title),'sr-Latn'));
 $('#rows').innerHTML='<small>'+t('Број записа','Records')+' · '+found.length+'</small>'+(vita?view.cards(found.slice(0,limit)):'<div class="edition-grid">'+found.slice(0,limit).map(row).join('')+'</div>')+(found.length>limit?'<div class="actions"><button id="more">'+t('Прикажи још','Show more')+'</button></div>':'');
 if($('#more'))$('#more').onclick=()=>{limit+=25;apply()}
 }
 $('form').oninput=()=>{limit=25;apply()};$('form').onreset=()=>setTimeout(apply);$('form').onsubmit=ev=>ev.preventDefault();apply()
}
async function read(url,options){const r=await fetch(url,options);if(!r.ok)throw Error(url);return r.text()}
async function sha256(text){return [...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text)))].map(n=>n.toString(16).padStart(2,"0")).join("")}
async function lines(w){
 if(cache.has(w.id))return cache.get(w.id);
 const raw=w.text_files?.length?(await Promise.all(w.text_files.map(url=>read(url)))).join(''):await read(w.tei?w.source_url:w.text||w.id+'.txt');
 let a;
 if(w.tei){
 const xml=new DOMParser().parseFromString(raw,'application/xml'),body=xml.getElementsByTagNameNS('*','body')[0];
 if(!body)throw Error('TEI');
 const units=Array.from(body.querySelectorAll('head,p,l,stage,speaker,ab')).filter(x=>!x.parentElement.closest('p,l,head,ab,stage,speaker')&&x.textContent.trim());
 a=units.map(x=>x.textContent.replace(/\s+/g,' ').trim());
 a.chapters=[];
 for(let i=0;i<units.length;i++){
  if(units[i].localName!=='head')continue;
  if(units[i-1]?.localName==='head')a.chapters.at(-1)[0]+=' · '+a[i];
  else a.chapters.push([a[i],'',i]);
 }
 }else a=raw.trimEnd().split(/\r?\n/);
 if(!a.length||/^<!doctype html/i.test(a[0]))throw Error('empty');if(vita&&translations[w.id])try{a.sourceSha256=await sha256(raw)}catch{};cache.set(w.id,a);return a
}
function pressRow(w){return '<div class="row"><div><h3>'+d(w.title)+'</h3>'+d(w.author||w.printed_attribution)+'<small>'+d('Српски књижевни гласник')+' · 1901 · '+e(w.volume)+' / '+e(w.fascicle)+' · '+e(w.printed_pages)+'</small></div>'+external(fab?'/fabula/periodika.html?lang='+lang+'&id='+code(w.id):'/acta/?lang='+lang+'#prilog/'+w.id,fab?t('Читај','Read'):'Acta','button')+'</div>'}
function speaker(p){const m=p.trim().match(/^([A-ZČĆŽŠĐА-ЯЉЊЂЋЏЈШЧЖ][A-ZČĆŽŠĐА-ЯЉЊЂЋЏЈШЧЖ .’'-]{0,34}?)\s*(?:\([^)]*\)\s*)?:/u);return m&&!/^(ЛИЦА|Л И Ц А|НАПОМЕНА|НАПОМЕНЕ|ЧИН|СЦЕНА|ПРИЗОР|ОСОБЕ|LICA|NAPOMENA)$/.test(m[1].trim())?m[1].trim().replace(/\.$/,''):''}

function people(a){const result=new Map();a.forEach((p,i)=>{let who=speaker(p);if(who){if(!result.has(who))result.set(who,[]);result.get(who).push(i)}});return result}
const buttons=(w)=>'<div class="actions"><button id="save">'+(saved.has(w.id)?t('Уклони из сачуваног','Remove from saved'):t('Сачувај','Save'))+'</button><button id="cite">'+t('Преузми навод','Download citation')+'</button></div>';
function dates(w){return [[t('Догађаји','Events'),w.events],[t('Писање','Writing'),w.writing],[t('Објављивање','Publication'),w.year]].map(([k,v])=>'<span>'+k+' · '+(v?d(v):t('неутврђено','unverified'))+'</span>').join('<br>')}
function source(w){
 const ref=w.parts?'<p>'+t('Препис сарадника Викизворника. Пренети су текстови и наслови целина. Уклоњена је мрежна навигација, а преломи и ознаке говора су прилагођени.','Transcribed by Wikisource contributors. Navigation removed, spacing and dialogue display adapted.')+' '+external('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')+'</p><ol>'+w.parts.map(p=>'<li>'+external(wiki(p[1]),d(p[0]))+'</li>').join('')+'</ol>':'<p>'+d(w.edition)+'</p><p>'+external(w.source_url,e(w.source))+' · '+e(w.license)+'</p>'+(w.text&&/CC BY-SA/i.test(w.license||'')?external('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0'):w.tei?external('https://creativecommons.org/licenses/by/4.0/','ELTeC · CC BY 4.0'):'');
 return '<details><summary>'+t('Издање и извори','Edition and sources')+'</summary><p>'+e(w.id)+' · '+d(w.author)+' · '+d(w.title)+'</p>'+ref+(w.source_urls?.length?'<ul>'+w.source_urls.map((url,i)=>'<li>'+external(url,t('Дигитални извор','Digital source')+' '+(i+1))+'</li>').join('')+'</ul>':'')+(w.ocr_status?'<p class="notice">'+t('OCR са скена; није независно сравњен са издањем.','OCR transcription of scanned edition; not independently collated.')+' '+e(w.pages||'')+(vita?' · '+d(w.ocr_status):'')+'</p>':'')+(w.unit_type?'<p>'+d(w.edition)+'</p><p class="notice">'+t('Препис на Викизворнику означен је као делимично проверен (50%); потребно је сравњење са штампом.','The Wikisource transcription is marked partly checked (50%); collation with print is needed.')+'</p>':'')+(w.canonical_acta_url?'<div class="notice">'+t(w.context_note_sr,w.context_note_en)+'<br>'+external(w.canonical_acta_url,t('Исто издање у Acta','Same witness in Acta'))+' · '+t('Истоветан текст и превод; не рачуна се као ново канонско дело.','Identical source text and translation; not counted as another canonical work.')+'<br>'+d(w.source_review)+'</div>':'')+(w.bibliography_only?'<p class="notice">'+t('Библиографски запис; целокупан текст није доступан на сајту.','Bibliographic record; complete text not available on this site.')+'</p>':'')+(w.missing_front_matter?.length?'<p class="notice">'+t('У дигиталном извору недостаје пратећа грађа:','Ancillary material absent from the digital source:')+' '+w.missing_front_matter.map(d).join(', ')+'</p>':'')+((drama||vita)&&w.source_review?'<p>'+d(w.source_review)+'</p>':'')+'<small>'+t('Приказ прати дигитални извор. Текст није у целини сравњен са штампаним издањем.','The digital source has not been fully collated with the printed edition.')+'</small></details>'
}
async function work(w,anchor,token){
 let a,failed=false,en=null;
 if(available(w))try{a=await lines(w)}catch{failed=true}
 if((drama||vita)&&a&&translations[w.id]&&w.original_language!=='en'){
   try{const tr=translations[w.id],raw=await read(tr.path);if(vita&&(tr.status!=='complete'||a.sourceSha256!==tr.source_sha256||await sha256(raw)!==tr.translation_sha256))throw Error('translation hash mismatch');const b=raw.trimEnd().split(/\r?\n/);if(b.length===a.length&&b.every((x,i)=>!!x.trim()===!!a[i].trim()))en=b;}catch{}
 }
 if(token!==rev)return;
 const series=press.filter(x=>fab&&norm(x.author)===norm(w.author)&&norm(x.title).split('.')[0]===norm(w.title));
 document.title=script(w.title)+' · '+name;
 main.innerHTML='<a class="back" href="#dela">← '+menus().dela+'</a><h1>'+d(w.title)+'</h1>'+local('pisac/'+code(w.author),d(w.author))+' · '+genre(w.genre)+(w.collection?' · '+d(w.collection):'')+(fab?' · '+e(w.year)+' · '+external('/stilus/#delo/'+code(w.id),'Stilus'):'')+
 (vita&&w.original_language==='en'?'<p class="notice">'+t('Изворник на енглеском: ','English original: ')+e(w.original_title||w.title)+'. '+(w.related_translation?t('Српски превод је доступан преко Теорије.','The Serbian translation is available through Theoria.'):t('Српски превод није објављен; права на постојећи превод нису утврђена.','No Serbian translation included; rights in existing translations are not established.'))+'</p>':'')+
 (vita&&w.ocr_status?'<p class="notice">'+t('Радни OCR препис; није сравњен са скеном.','Working OCR transcription; not collated with the scan.')+' '+d(w.ocr_status)+'</p>':'')+
 (vita?'<div class="notice">'+dates(w)+view.links(w)+(w.unit_type?'<br>'+t('Појединачни портрет из збирке; није засебна књига.','Individual portrait within a collection, not a separate book.'):'')+'</div>':'')+(w.related_translation?'<div class="actions">'+external(w.related_translation,w.original_language==='en'?t('Упоредно читање у Theoria','Compare in Theoria'):t('Упоредно читање превода у Theoria','Compare translation in Theoria'),'button')+'</div>':'')+
 (w.canonical_acta_url?'<div class="notice">'+t(w.context_note_sr,w.context_note_en)+'<br>'+external(w.canonical_acta_url,t('Исто издање у Acta','Same witness in Acta'))+' · '+t('Истоветан текст и превод; не рачуна се као ново канонско дело.','Identical source text and translation; not counted as another canonical work.')+'<br>'+d(w.source_review)+'</div>':'')+(w.bibliography_only?'<p class="notice">'+t('Није пронађен проверен целокупан текст; запис није урачунат у текстуални корпус.','No verified complete text located; excluded from the textual corpus.')+'</p>':'')+buttons(w)+source(w)+(series.length?'<details><summary>'+t('У периодици','In periodicals')+' · '+series.length+'</summary>'+series.map(pressRow).join('')+'</details>':'')+
 (a?'<div id="reader"></div>':'<div class="notice">'+(failed?t('Текст није учитан. Проверите извор или покушајте поново.','Text unavailable. Check the source or try again.'):w.analysis_only?t('Извор је у Стилусу означен само за анализу.','Stilus marks this source for analysis only.'):t('Ово је запис о издању. Текст је доступан преко извора када га установа нуди.','Edition record. Consult the source for text availability.'))+' '+external(w.parts?wiki(w.parts[0][1]):w.source_url,t('Извор','Source'))+(failed?' <button id="retry">'+t('Понови','Retry')+'</button>':'')+'</div>');
 if($('#retry'))$('#retry').onclick=render;
 $('#save').onclick=()=>{if(saved.has(w.id))saved.delete(w.id);else saved.add(w.id);put(key,JSON.stringify([...saved]));$('#save').textContent=saved.has(w.id)?t('Уклони из сачуваног','Remove from saved'):t('Сачувај','Save')};
 $('#cite').onclick=()=>{const text=[w.source_author||w.author,w.title,w.year,w.edition,w.source,w.license,name+' · Serbian Literature',location.href,...(w.parts?w.parts.map(p=>wiki(p[1])):[w.source_url])].filter(Boolean).join('\n');const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));link.download=w.id+'-citation.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)};
 if(!a)return;
 if(vita)await view.ready();if(token!==rev)return;
 let parts=w.parts||w.chapters||a.chapters||[];
 if(parts.length&&parts[0][2]>0)parts=[[t('Почетак','Opening'),'',0],...parts];
 if(!parts.length){
  parts=a.flatMap((s,i)=>/^(?:[IVXLCDM]{1,7}\.?|\d{1,3}\.?|(?:ГЛАВА|ДЕО|Глава|Део) .{1,55})$/.test(s.trim())?[[s,'',i]]:[]);
  if(!parts.length||parts[0][2]!==0)parts.unshift([t('Почетак','Opening'),'',0])
 }
 const groups=drama?people(a):new Map();
 const pos=/^p\d+$/.test(anchor||'')?Math.min(+anchor.slice(1),a.length-1):0;
 const sel=parts.reduce((v,p,i)=>p[2]<=pos?i:v,0);
 $('#reader').innerHTML='<div class="tools"><select id="part" aria-label="'+t('Целина','Section')+'">'+parts.map((p,i)=>'<option value="'+p[2]+'" '+(i===sel?'selected':'')+'>'+(i+1)+' · '+d(p[0].slice(0,76))+'</option>').join('')+'</select>'+(drama?'<select id="speaker" aria-label="'+menus().lica+'"><option value="">'+t('Сва лица','All characters')+'</option>'+options([...groups.keys()])+'</select>':'')+'<input type="search" id="inside" placeholder="'+t('У тексту','Within text')+'"><button id="find">'+t('Нађи','Find')+'</button></div><div id="hits"></div><div class="actions">'+(w.tei?external(w.source_url,'TEI XML'):w.text_files?.length?'<button id="full-txt" type="button">TXT ↓</button>':'<a download href="'+e(w.text||w.id+'.txt')+'">TXT ↓</a>')+'<button id="alphabet">'+(lang==='sr-Cyrl'?'Lat':'Ћир')+'</button></div>'+((drama||vita)&&en?'<div class="drama-translation"><div class="actions" role="group" aria-label="'+t('Начин читања','Reading mode')+'"><button type="button" data-mode="sr" aria-pressed="true">'+t('Изворник','Original')+'</button><button type="button" data-mode="en" aria-pressed="false">'+t('Енглески превод','English translation')+'</button><button type="button" data-mode="both" aria-pressed="false">'+t('Упоредно читање','Compare')+'</button><a download href="'+e(translations[w.id].path)+'">EN TXT ↓</a></div><p class="notice">'+t('Целовит машински превод; проверена покривеност изворника, без људске филолошке ревизије. Превод може садржати грешке.','Complete machine translation; source coverage checked, no human philological review. Translation may contain errors.')+' '+e(translations[w.id].method)+' · '+e(translations[w.id].review_status)+(vita?' · '+external('/vita/translations/index.json?v=20261227-vita-acta1',t('Картон превода','Translation provenance')):'')+' '+external('/?lang='+lang+'#o-prevodjenju',t('О превођењу','About translation'))+'</p></div>':(drama||vita)&&translations[w.id]?'<p class="notice">'+t('Превод није учитан или није усклађен са овом верзијом извора.','Translation is unavailable or not aligned to this source revision.')+'</p>':'')+'<article></article><div class="actions" id="paging"></div>';
 if(w.text_files?.length)$('#full-txt').onclick=()=>{const url=URL.createObjectURL(new Blob([a.join('\n')+'\n'],{type:'text/plain;charset=utf-8'}));const aLink=document.createElement('a');aLink.href=url;aLink.download=w.id+'.txt';aLink.click();setTimeout(()=>URL.revokeObjectURL(url),30000)};
 let alphabetMode=lang!=='sr-Cyrl',readingMode=(drama||vita)&&en&&lang==='en'?'en':'sr';
 const go=i=>{const hash='#delo/'+code(w.id)+'/p'+i;if(location.hash===hash)jump(i);else location.hash=hash};
 function jump(i){const x=document.getElementById('p'+i);if(x){x.classList.add('found');x.scrollIntoView({block:'center'})}}
 function draw(){
 const start=parts[sel][2],stop=parts[sel+1]?.[2]??a.length;
 const renderText=s=>e(alphabetMode?lat(s):s);
 let h=w.tei?'':'<h2>'+renderText(parts[sel][0])+'</h2>';
 for(let i=start;i<stop;i++){
  const p=a[i].trim();if(!p)continue;
  const who=drama?speaker(p):'';
  let text=(who?'<button class="speaker-link" data-speaker="'+e(who)+'">'+renderText(who)+'</button>':'')+renderText(p.slice(who.length));
  if(vita)text=view.annotateCorrespondence(w,p,renderText);if(vita&&w.related_translation&&i===start)text+=' <a class="epistle-marker translation-margin" href="'+e(w.related_translation)+'" target="_blank" rel="noopener" title="'+(w.original_language==='en'?t('Упоредно читање у Theoria','Compare in Theoria'):t('Превод у Theoria','Translation in Theoria'))+'">'+(w.original_language==='en'?'SR':'EN')+' ↗</a>';
  if(w.tei&&parts[sel][2]===i)text='<b>'+text+'</b>';if(drama)text=text.replace(/\([^()]{1,500}\)/g,z=>'<i>'+z+'</i>');
  if((drama||vita)&&en&&readingMode==='both')h+='<div id="p'+i+'" class="drama-pair"><div><p><a class="line" href="#delo/'+code(w.id)+'/p'+i+'">'+(i+1)+'</a>'+text+'</p></div><div lang="en"><p>'+e(en[i])+'</p></div></div>';
  else h+='<p id="p'+i+'"'+((drama||vita)&&en&&readingMode==='en'?' lang="en"':'')+'><a class="line" href="#delo/'+code(w.id)+'/p'+i+'">'+(i+1)+'</a>'+((drama||vita)&&en&&readingMode==='en'?e(en[i]):text)+'</p>';
 }
 $('article').innerHTML=((drama||vita)&&en&&readingMode==='both'?'<div class="drama-pair drama-pair-head"><div>'+t('Српски изворник','Serbian original')+'</div><div>'+t('Енглески · машински превод','English · machine translation')+'</div></div>':'')+h;
 $('article').classList.toggle('drama-parallel',!!((drama||vita)&&en&&readingMode==='both'));
 document.querySelectorAll('.drama-translation [data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===readingMode)));
 $('#paging').innerHTML=(sel?'<button id="before">← '+t('Претходно','Previous')+'</button>':'')+'<span>'+(sel+1)+' / '+parts.length+'</span>'+(sel+1<parts.length?'<button id="after">'+t('Следеће','Next')+' →</button>':'');
 if($('#before'))$('#before').onclick=()=>go(parts[sel-1][2]);if($('#after'))$('#after').onclick=()=>go(parts[sel+1][2]);
 }
 draw();if(drama){$('article').addEventListener('click',ev=>{const b=ev.target.closest('[data-speaker]');if(b)showSpeeches(w,a,b.dataset.speaker)});if($('#speaker'))$('#speaker').addEventListener('change',ev=>{if(ev.target.value)showSpeeches(w,a,ev.target.value)})}if(drama&&en){const margin=document.createElement('div');margin.className='reading-margin';margin.innerHTML='<button data-read="sr" title="'+t('Изворник','Original')+'">SR</button><button data-read="en" title="'+t('Енглески превод','English translation')+'">EN</button><button data-read="both" title="'+t('Упоредно читање','Parallel reading')+'">▥</button>';main.append(margin);margin.onclick=ev=>{const mode=ev.target.closest('[data-read]')?.dataset.read;if(mode){let p=[...$('article').querySelectorAll('[id^=p]')].find(el=>el.getBoundingClientRect().bottom>70)?.id;readingMode=mode;draw();if(p)document.getElementById(p)?.scrollIntoView({block:'center'})}}}if(anchor)requestAnimationFrame(()=>jump(pos));
 if((drama||vita)&&en)document.querySelectorAll('.drama-translation [data-mode]').forEach(b=>b.onclick=()=>{const p=[...$('article').querySelectorAll('[id^=p]')].find(el=>el.getBoundingClientRect().bottom>70)?.id;readingMode=b.dataset.mode;draw();if(p)document.getElementById(p)?.scrollIntoView({block:'nearest'})});
 $('#alphabet').onclick=()=>{alphabetMode=!alphabetMode;$('#alphabet').textContent=alphabetMode?'Ћир':'Lat';draw()};
 $('#part').onchange=ev=>go(+ev.target.value);
 function find(){
 const q=norm($('#inside').value),who=$('#speaker')?.value;
 if(!q&&!who){$('#hits').innerHTML='';return}
 const hits=(who?groups.get(who):a.map((_,i)=>i)).filter(i=>norm(a[i]).includes(q));
 $('#hits').innerHTML='<small>'+t('Погодака','Matches')+' · '+hits.length+'</small>'+hits.slice(0,100).map(i=>'<p>'+local('delo/'+code(w.id)+'/p'+i,(i+1)+' · '+d(a[i].slice(0,140)))+'</p>').join('')+(hits.length>100?'<small>'+t('Приказано првих 100','First 100 shown')+'</small>':'');
 }
 $('#find').onclick=find;$('#inside').onkeydown=ev=>{if(ev.key==='Enter')find()};if($('#speaker'))$('#speaker').onchange=find
}
function tiles(values,route,field){return '<div class="grid">'+values.map(a=>local(route+'/'+code(a),d(a)+'<small>'+t('Записи','Records')+' · '+works.filter(w=>w[field]===a).length+'</small>','tile')).join('')+'</div>'}
function closeSide(){document.body.classList.remove('edition-split-open');$('#edition-side')?.setAttribute('hidden','')}
function side(){let el=$('#edition-side');if(!el){el=document.createElement('aside');el.id='edition-side';document.body.append(el)}el.hidden=false;document.body.classList.add('edition-split-open');return el}
function downloadText(name,content){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function showSpeeches(w,a,who){const indices=a.flatMap((x,i)=>speaker(x)?[i]:[]),hits=indices.filter(i=>speaker(a[i])===who),el=side();let limit=40,context=false;
 const block=i=>{const n=indices.indexOf(i),end=indices[n+1]??a.length;return a.slice(i,end).filter(Boolean).join('\n')};
 const blocks=()=>hits.map(i=>{let n=indices.indexOf(i);return (context&&n>0?block(indices[n-1])+'\n\n':'')+block(i)});
 function draw(){const allBlocks=blocks();el.innerHTML='<div class="side-head"><div><small>'+d(w.title)+'</small><h2>'+d(who)+'</h2></div><button id="side-close" aria-label="'+t('Затвори','Close')+'">×</button></div><p>'+hits.length+' '+t('препознатих реплика','detected speeches')+'</p><p class="meta">'+t('Границе су аутоматски издвојене по ознакама говорника; могу обухватити дидаскалије.','Boundaries follow detected speaker labels; stage directions may be included.')+'</p><label><input type="checkbox" id="speech-context" '+(context?'checked':'')+'> '+t('Укључи претходну реплику','Include preceding speech')+'</label><div class="actions"><button id="speech-txt">TXT ↓</button><button id="speech-pdf">PDF / '+t('Штампа','Print')+'</button></div><div id="speech-list">'+hits.slice(0,limit).map((i,k)=>'<section class="speech-card"><a href="#delo/'+code(w.id)+'/p'+i+'">'+t('Место','Position')+' '+(i+1)+'</a><p>'+d(allBlocks[k])+'</p></section>').join('')+'</div>'+(hits.length>limit?'<button id="speech-more">'+t('Прикажи још','Show more')+'</button>':'');
 $('#side-close').onclick=closeSide;$('#speech-context').onchange=ev=>{context=ev.target.checked;draw()};$('#speech-txt').onclick=()=>downloadText(w.id+'-'+who+'.txt',[w.author,w.title,who,context?t('Са претходним репликама','With preceding speeches'):'',...blocks()].join('\n\n'));$('#speech-pdf').onclick=()=>{const win=window.open('','_blank');if(!win)return;win.document.write('<!doctype html><html><head><meta charset="utf-8"><title>'+e(w.title+' — '+who)+'</title><style>body{font:14pt/1.5 Georgia,serif;margin:30px}p{white-space:pre-wrap;break-inside:avoid}h1{font-size:22pt}</style></head><body><h1>'+e(w.title+' — '+who)+'</h1><p>'+e(w.author)+'</p>'+blocks().map(b=>'<p>'+e(b)+'</p>').join('')+'</body></html>');win.document.close();win.focus();setTimeout(()=>win.print(),250)};if($('#speech-more'))$('#speech-more').onclick=()=>{limit+=40;draw()};el.querySelectorAll('a[href^="#delo/"]').forEach(x=>x.onclick=closeSide)}
 draw();el.scrollTop=0
}
let charData=null;
async function characters(token){
 if(!charData)try{charData=JSON.parse(await read('/drama/characters.json'))}catch{charData={scanned:0,rows:[]}}
 if(rev!==token)return;const result=charData.rows,byId=new Map(works.map(w=>[w.id,w])),stats=gender=>result.filter(x=>x[5]===gender).length;
 const roles=new Map(),jobs=new Set();result.forEach(x=>{x[6].forEach(j=>jobs.add(j));x[7].forEach(j=>roles.set(j,(roles.get(j)||0)+1))});
 main.innerHTML=title(menus().lica)+'<p>'+t('Имена и реплике издвојени су из ознака говорника. Пол и занимање приказани су само када их опис лица изричито наводи; не нагађамо на основу имена.','Speaker labels identify candidate characters and speeches. Gender and occupations are shown only when explicitly supported by a cast description; names are not used to guess.')+'</p><div class="stats character-stats"><span><strong>'+result.length+'</strong> '+t('ознака лица','speaker labels')+'</span><span><strong>'+charData.scanned+'</strong> '+t('текстова','texts')+'</span><span><strong>'+stats('male')+'</strong> '+t('мушки','male')+'</span><span><strong>'+stats('female')+'</strong> '+t('женски','female')+'</span><span><strong>'+stats('unknown')+'</strong> '+t('неутврђено','unassigned')+'</span></div><details><summary>'+t('Најчешћи породични и друштвени описи','Most frequent family and social descriptions')+'</summary><p>'+[...roles].sort((a,b)=>b[1]-a[1]).map(([k,n])=>d(k)+' · '+n).join(' · ')+'</p></details><form class="tools"><input id="character-q" placeholder="'+t('Име, опис, дело или писац','Name, description, work or author')+'"><select id="character-play"><option value="">'+t('Све драме','All plays')+'</option>'+works.filter(w=>result.some(x=>x[0]===w.id)).map(w=>'<option value="'+e(w.id)+'">'+d(w.title)+'</option>').join('')+'</select><select id="character-gender"><option value="">'+t('Сви полови','All genders')+'</option><option value="male">'+t('Мушки','Male')+'</option><option value="female">'+t('Женски','Female')+'</option><option value="unknown">'+t('Неутврђено','Unknown')+'</option></select><select id="character-job"><option value="">'+t('Сва занимања','All occupations')+'</option>'+options([...jobs].sort())+'</select><select id="character-order"><option value="name">'+t('По имену','Name')+'</option><option value="count">'+t('По броју реплика','Speech count')+'</option></select></form><p id="character-count" role="status"></p><div id="character-grid" class="edition-grid"></div><button id="character-more">'+t('Прикажи још','Show more')+'</button>';
 let limit=54;function display(){let q=norm($('#character-q').value),play=$('#character-play').value,g=$('#character-gender').value,j=$('#character-job').value,o=$('#character-order').value;let hits=result.filter(x=>{let w=byId.get(x[0]);return w&&(!play||x[0]===play)&&(!g||x[5]===g)&&(!j||x[6].includes(j))&&norm(x[1]+' '+x[4]+' '+w.title+' '+w.author).includes(q)}).sort((a,b)=>o==='count'?b[2]-a[2]:lat(a[1]).localeCompare(lat(b[1]),'sr-Latn'));$('#character-count').textContent=hits.length+' '+t('резултата','results');$('#character-grid').innerHTML=hits.slice(0,limit).map((x,i)=>'<button class="edition-card character-card" data-character="'+i+'"><div class="edition-card-art"></div><div class="edition-card-copy"><small>'+d(byId.get(x[0]).title)+'</small><h3>'+d(x[1])+'</h3><p>'+d(x[4])+'</p><small>'+x[2]+' '+t('реплика','speeches')+'</small></div></button>').join('');$('#character-more').hidden=hits.length<=limit;$('#character-grid').onclick=async ev=>{let b=ev.target.closest('[data-character]');if(!b)return;let x=hits[+b.dataset.character],w=byId.get(x[0]);try{let a=await lines(w);if(rev===token)showSpeeches(w,a,x[1])}catch{console.error('Text unavailable')}}}
 $('form').oninput=()=>{limit=54;display()};$('form').onsubmit=ev=>ev.preventDefault();$('#character-more').onclick=()=>{limit+=54;display()};display()
}

function search(){
 main.innerHTML=title(menus().pretraga)+'<p>'+t('Претрага наслова, аутора и локалних текстова. Спољни извори се претражују само по метаподацима.','Search titles, authors and locally hosted texts. External sources are searched by metadata only.')+'</p><form class="tools"><input id="query" type="search" required minlength="2" aria-label="'+menus().pretraga+'"><button class="solid">'+t('Тражи','Search')+'</button></form><div id="matches" aria-live="polite"></div>';
 const node=$('#matches');let run=0;
 $('form').onsubmit=async ev=>{
  ev.preventDefault();const mine=++run,q=norm($('#query').value);if(q.length<2)return;
  let count=0,fail=0;
  node.innerHTML='';
  const progress=document.createElement('small');node.append(progress);
  for(let j=0;j<works.length;j+=5){
   if(!node.isConnected||mine!==run)return;
   progress.textContent=Math.min(j+5,works.length)+' / '+works.length;
   const rows=await Promise.all(works.slice(j,j+5).map(async w=>{
    let hits=[];
    if(w.parts||w.text||w.text_files?.length)try{const a=await lines(w);a.forEach((x,i)=>{if(norm(x).includes(q))hits.push(i)})}catch{fail++}
    if(!hits.length&&!authorMatch(w,q))return '';
    count++;return row(w)+(hits.length?'<div class="meta">'+t('Пасуси','Paragraphs')+' ('+hits.length+') · '+hits.slice(0,8).map(i=>local('delo/'+code(w.id)+'/p'+i,i+1)).join(' · ')+'</div>':'')
   }));
   if(!node.isConnected||mine!==run)return;node.insertAdjacentHTML('beforeend',rows.join(''))
  }
  progress.textContent=t('Број записа','Records')+' · '+count+(fail?' · '+t('Неучитано','Load failures')+' '+fail:'')
 }
}
function about(){
 const topic=fab?t('Фабула окупља прозна издања обрађена у Стилусу. Сваки запис води ка анализи и извору. Текстови са ознаком ELTeC учитавају се из означене верзије TEI издања. Читалачки приказ издваја пасусе и наслове из тела документа. Издања ограничена на анализу остају библиографски записи. Прилози из Акте воде се посебно, по наставцима.','Fabula indexes prose editions analysed by Stilus. Each record links to the analysis and its source. ELTeC texts are loaded from the cited TEI version, using body paragraphs and headings. Analysis-only sources are bibliographic records. Acta contributions are listed separately by instalment.'):vita?t('Вита обухвата аутобиографску прозу, путописе, градске хронике и биографске портрете. Појединачни насловљени портрети из збирке „Наши владари” (1927) рачунају се као текстови, не као засебне књиге. Девет биографских огледа повезано је са целим текстом и преводом у Теорији. Појединачни записи из Нушићеве збирке „Из полупрошлости” рачунају се као засебни текстови. Датум догађаја, писања и објављивања бележимо одвојено. Место означава тему записа или место писања, а не реконструисану путању.','Vita covers autobiography, travel, urban chronicles and biographical portraits. Individually titled portraits from Naši vladari (1927) are counted as texts, not separate books. Nine biographical essays link to their complete texts and translations in Theoria. Separate sketches from Nušić’s Iz poluprošlosti are counted as individual texts. Events, writing and publication are dated separately. Places indicate subject or composition, not a reconstructed itinerary.'):t('Драма обједињује драмске текстове и засебан преглед позоришне критике из Акте. Подела на целине прати извор. Регистар бележи аутоматски препознате ознаке говорника. Присуство у истом призору само по себи не доказује разговор. Библиографски записи без целог текста приказани су одвојено од броја локалних текстова.','Drama presents plays alongside a separate index of theatre criticism from Acta. Sections follow the source. Speaker labels are identified automatically. Sharing a scene does not prove direct dialogue. Bibliographic-only records are counted separately from local texts.');
 main.innerHTML=title(menus().o)+'<p>'+topic+'</p><p>'+t('Ово је развојна верзија. Изворници се читају на српском. Избор енглеског мења интерфејс. Преписи могу садржати грешке. Користите податке о издању и везе ка изворима за проверу.','This development version presents texts in Serbian. The English setting changes the interface. Transcriptions may contain errors. Check the edition and linked sources.')+'</p><p>'+external('https://sr.wikisource.org/',t('Викизворник','Wikisource'))+' · '+external('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')+'</p><a href="/?lang='+lang+'#o-prevodjenju">'+t('О превођењу','About translation')+' →</a>'
}
function busy(){main.innerHTML='<p role="status">'+t('Учитавање…','Loading…')+'</p>'}
function error(){main.innerHTML='<p role="alert">'+t('Учитавање није успело.','Unable to load this page.')+'</p><button id="reload">'+t('Покушај поново','Retry')+'</button>';$('#reload').onclick=()=>location.reload()}
async function render(){
 if(!ready)return;
 closeSide(); const token=++rev;
 try{
 const [r,id,anchor]=(location.hash.slice(1)||'dela').split('/').map(x=>{try{return decodeURIComponent(x)}catch{return x}});
 header(r);window.scrollTo(0,0);
 if(r==='delo'){
  const w=works.find(w=>w.id===id);if(!w)throw Error('id');busy();await work(w,anchor,token)
 }else if(vita&&r==='pisci')view.authors();
 else if(r==='pisci')main.innerHTML=title(menus().pisci)+tiles(uniq(works.map(w=>w.author)),'pisac','author');
 else if(r==='pisac'){const a=canonicalAuthor(id);if(a!==id)history.replaceState(null,'','#pisac/'+code(a));catalog(works.filter(w=>w.author===a),d(a));}
 else if(r==='sacuvano'){if(vita){location.replace('#dela');return;}catalog(works.filter(w=>saved.has(w.id)),menus().sacuvano);}
 else if(r==='mesta'&&vita){busy();await view.map(token)}
 else if(r==='mesto'&&vita)view.place(id);
 else if(r==='hronologija'&&vita){busy();await view.timeline(token)}
 else if(r==='lica'&&drama){busy();await characters(token)}
 else if(r==='acta'&&!vita)main.innerHTML=title(menus().acta)+'<p>'+t('Прилози и наставци у Српском књижевном гласнику. Сваки запис води у Акту.','Contributions and instalments in Srpski književni glasnik. Each record opens in Acta.')+'</p>'+(press.length?press.map(pressRow).join(''):external('/acta/','Acta'));
 else if(r==='pretraga')search();
 else if(r==='o'){about();if(vita)view.art()}
 else catalog(works)
 }catch(err){console.error(err);if(rev===token)error()}
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button[data-lang]');if(!b)return;
 lang=b.dataset.lang;put('serbian-literature-lang',lang);
 const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u);render()
});
window.addEventListener('hashchange',render);
header('dela');
const picture=new Image();
const artReady=new Promise(resolve=>{
 picture.onload=picture.onerror=resolve;
 if(vita){resolve();return}
 picture.src='/gens/art/'+art[0]+'.jpg';
});
Promise.all([read('catalog.json?v=20261228-vita-corpus',{cache:'no-cache'}).then(JSON.parse),vita?[]:read('/acta/data/contributions.json').then(JSON.parse).catch(()=>[]),(!location.hash||location.hash==='#dela')?artReady:null,(drama||vita)?read('translations/index.json?v=20261227-vita-acta1').then(JSON.parse).catch(()=>({})):{}]).then(async ([a,b,_art,tr])=>{
 translations=tr;
 works=a;
 if(vita&&!window.vitaViews){
  const style=document.createElement('link');
  style.rel='stylesheet';style.href='/vita/vita.css?v=26a';document.head.append(style);
  await import('/vita/vita.js?v=26dacta');
 }
 if(vita)view=window.vitaViews({$,main,works,translations,e,code,d,t,local,external,menus,genre,title,catalog,uniq,script,active:n=>rev===n,cy:()=>lang==='sr-Cyrl'});
 press=b.filter(w=>w.type===(drama?'theatre':'prose'));ready=true;render()
}).catch(error);
})();
