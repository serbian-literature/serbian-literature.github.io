'use strict';
/* Почетна страница: слике, наслов од прозора, траке и списак збирки. Текст странице остаје у index.html. */
(()=>{
const base='art/home/',C='https://commons.wikimedia.org/wiki/File:';
// id: [сликар, наслов, година, artist, title, запис на Commons, положај исечка]
const art={
'miroslav':['САНУ','Мирослављево јеванђеље (снимак, CC BY-SA 4.0)','крај XII века','Serbian Academy of Sciences and Arts','Miroslav Gospel (photograph, CC BY-SA 4.0)','Page_of_Miroslav_Gospel_01.jpg','50% 48%'],
'anastas-guslar':['Анастас Јовановић','Срби око гуслара','1848','Anastas Jovanović','Serbs around the Guslar','Anastas_Jovanovi%C4%87_Srbi_oko_guslara.jpg','50% 66%'],
'zetva':['Надежда Петровић','Жетва у Србији','1904','Nadežda Petrović','Harvest in Serbia','Nade%C5%BEda_Petrovi%C4%87_-_%C5%BDetva_u_Srbiji%2C_1904.jpg','50% 58%'],
'hilandar':['Милан Миловановић','На обали код Хиландара','1907','Milan Milovanović','On the Coast near Hilandar','Milan_Milovanovi%C4%87_-_On_the_Coast_of_Hilandar_%281907%29.jpg','50% 45%'],
'car-dusan':['Марко Мурат','Долазак цара Душана у Дубровник','1900','Marko Murat','Arrival of Emperor Dušan in Dubrovnik','%D0%A6%D0%B0%D1%80_%D0%94%D1%83%D1%88%D0%B0%D0%BD_%D1%83_%D0%94%D1%83%D0%B1%D1%80%D0%BE%D0%B2%D0%BD%D0%B8%D0%BA%D1%83.jpg','50% 52%'],
'kosutnjak':['Надежда Петровић','Кошутњак','1904','Nadežda Petrović','Košutnjak','Nade%C5%BEda_Petrovi%C4%87_-_Ko%C5%A1utnjak,_1904.jpg','50% 62%'],
'kanarinac':['Новак Радонић','Девојка с канаринцем','1865','Novak Radonić','Girl with a Canary','Novak_Radoni%C4%87%2C_Devojka_s_kanarincem%2C_1865%2C_Galerija_Matice_srpske%2C_Novi_Sad.jpg','50% 21%'],
'vocnjak':['Сава Шумановић','Воћњак','1928','Sava Šumanović','Orchard','Sava_%C5%A0umanovi%C4%87_-_Vo%C4%87njak_%281928%29.jpg','50% 45%'],
'kosovka':['Урош Предић','Косовка девојка','1919','Uroš Predić','The Kosovo Maiden','Kosovo_Maiden%2C_Uro%C5%A1_Predi%C4%87%2C_1919.jpg','50% 38%'],
'osvajanje':['Катарина Ивановић','Освајање Београда 1806.','1865–1873','Katarina Ivanović','The Conquest of Belgrade in 1806','Liberation_of_Belgrade_by_Katarina_Ivanovi%C4%87.jpg','50% 45%'],
'resnik':['Надежда Петровић','Шљивик у Реснику','1905','Nadežda Petrović','Plum Orchard in Resnik','Nade%C5%BEda_Petrovi%C4%87_-_%C5%A0ljivik_u_Resniku,_1905.jpg','50% 45%'],
'deca-dud':['Урош Предић','Деца под дудом','1887','Uroš Predić','Children under the Mulberry Tree','Uro%C5%A1_Predi%C4%87_-_Deca_pod_dudom%2C_1887.jpg','50% 68%'],
'beograd':['Коста Миличевић','Поглед на Београд','1920','Kosta Miličević','View of Belgrade','Kosta_Mili%C4%8Devi%C4%87_-_View_of_Belgrade_-_Google_Art_Project.jpg','50% 60%'],
'mali-filozof':['Урош Предић','Мали филозоф','1888','Uroš Predić','The Little Philosopher',null,'50% 24%'],
'guslar':['Урош Предић','Деца око гуслара','1882','Uroš Predić','Children around the Guslar','Uro%C5%A1_Predi%C4%87%2C_The_Children_around_the_Guslar%2C_1882%2C_National_Museum_of_Serbia.jpg','60% 40%'],
'begunci':['Урош Предић','Херцеговачки бегунци','1889','Uroš Predić','Refugees from Herzegovina',null,'50% 60%'],
'vecera-grafika':['Адам Стефановић','Кнежева вечера','XIX век','Adam Stefanović','The Prince’s Supper','Adam_Stefanovi%C4%87_-_Kne%C5%BEeva_ve%C4%8Dera%2C_XIX_century.jpg'],
'vecera-boja':['Адам Стефановић','Кнежева вечера','1871','Adam Stefanović','The Prince’s Supper','Kne%C5%BEeva_ve%C4%8Dera%2C_Adam_Stefanovi%C4%87%2C_1871.jpg'],
'autoportret':['Катарина Ивановић','Аутопортрет','1836','Katarina Ivanović','Self-portrait','Katarina_Ivanovi%C4%87_-_Autoportret,_1836.jpg','50% 30%'],
'dositej':['Арсеније Теодоровић','Доситеј Обрадовић','1818','Arsenije Teodorović','Dositej Obradović',null,'50% 25%'],
'zica':['Ђорђе Крстић','Манастир Жича','1881','Đorđe Krstić','Žiča Monastery',null,'45% 50%'],
'put':['Надежда Петровић','Пут кроз јелову шуму','1901','Nadežda Petrović','Road through a Fir Forest','Nade%C5%BEda_Petrovi%C4%87_-_Put_kroz_jelovu_%C5%A1umu,_1901.jpg','50% 50%'],
'boj-kosovo':['Адам Стефановић','Бој на Косову','1875','Adam Stefanović','The Battle of Kosovo','Adam_Stefanovi%C4%87_-_Boj_na_Kosovu%2C_1875.jpg','50% 50%'],
'jug-bogdan':['Павле Чортановић','Југ Богдан и његови синови','1860','Pavle Čortanović','Jug Bogdan and His Sons','P._%C4%8Cortanovi%C4%87%2C_Jug_Bogdan_i_njegovi_sinovi_%281860%29.jpg','50% 50%']
};
Object.assign(art,window.SL_ART||{});
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const L=()=>document.documentElement.lang,cyr=s=>L()==='sr-Latn'?lat(s):s;
const still=matchMedia('(prefers-reduced-motion:reduce)'),mouse=matchMedia('(hover:hover) and (pointer:fine)');
const src=id=>id==='miroslav'?'/mediaevalia/assets/miroslav-page.webp':base+id+'.webp',en=()=>L()==='en';
const caption=id=>{const a=art[id];return en()?`${a[3]} · ${a[4]}, ${a[2].replace('XIX век','19th century')}`:cyr(`${a[0]} · ${a[1]}, ${a[2]}${/\d$/.test(a[2])?'.':''}`)};
function credit(el,id){if(!el)return;el.dataset.art=id;el.textContent=caption(id);const f=art[id][5];if(f)el.href=C+f;else el.href='#o-projektu/slikarstvo';if(f){el.target='_blank';el.rel='noopener'}else{el.removeAttribute('target');el.removeAttribute('rel')}}

// Нова слика се отвара преко старе, од места са ког је позвана.
function hang(box,id,from){
 if(box.dataset.art===id)return;box.dataset.art=id;
 const im=new Image();im.alt='';im.style.setProperty('--pos',art[id][6]||'50% 40%');im.src=src(id);
 const put=()=>{if(box.dataset.art!==id)return;const old=$$('img',box);box.append(im);
  const done=()=>old.forEach(o=>o.remove());
  if(still.matches||!im.animate)return done();
  im.animate([{clipPath:from},{clipPath:'inset(0 0 0 0)'}],{duration:760,easing:'cubic-bezier(.2,.75,.2,1)'}).finished.then(done,done)};
 im.decode().then(put,()=>{});
}

/* Наслов */
const order=['zetva','kanarinac','hilandar','osvajanje','vocnjak','kosutnjak','car-dusan','deca-dud','resnik','kosovka','begunci','anastas-guslar','mali-filozof','beograd','zetva','hilandar','kanarinac'];
const stage=$('.stage'),stageCredit=$('#credit'),words=$$('.word'),said=$$('.cover h1 .sr span');
let active='anastas-guslar';
function letters(){
 let n=0;
 words.forEach((w,i)=>{const text=said[i].textContent;w.replaceChildren(...[...text].map(ch=>{const s=document.createElement('span'),id=order[n++%order.length];s.className='ltr';s.dataset.art=id;s.textContent=ch;s.style.setProperty('--art',`url("${new URL(base+id+'-l.webp',document.baseURI)}")`);return s}))});
 fit();mark();
}
function mark(){$$('.ltr').forEach(s=>s.classList.toggle('on',s.dataset.art===active))}
function fit(){
 const cover=$('.cover'),room=cover.clientWidth-2*parseFloat(getComputedStyle(cover).paddingLeft);if(!room)return;
 cover.style.setProperty('--fit','100px');const w=Math.max(...words.map(x=>x.scrollWidth));
 const byWidth=100*room/w,narrow=innerWidth<=760;
 cover.style.setProperty('--fit',Math.min(byWidth,narrow?999:innerHeight*(cover.offsetWidth>1000?.285:.34))*.995+'px');
 const over=cover.offsetHeight-(innerHeight-64-62-250);
 if(over>0&&innerWidth>1000){const now=parseFloat(cover.style.getPropertyValue('--fit'));cover.style.setProperty('--fit',Math.max(now*.72,now-over/1.9)+'px')}
 $('.intro').style.setProperty('--titleh',cover.offsetHeight+'px');
}
function show(id,x){
 active=id;mark();credit(stageCredit,id);
 const r=stage.getBoundingClientRect(),p=x==null?50:Math.max(0,Math.min(100,(x-r.left)/r.width*100));
 hang(stage,id,`inset(0 ${100-p}% 0 ${p}%)`);
}
const next=x=>{const u=[...new Set(order)];show(u[(u.indexOf(active)+1)%u.length],x)};
let wait;
$('.cover').addEventListener('pointerover',e=>{const s=e.target.closest('.ltr');if(!s||e.pointerType!=='mouse')return;clearTimeout(wait);wait=setTimeout(()=>show(s.dataset.art,e.clientX),70)});
$('.cover').addEventListener('click',e=>{const s=e.target.closest('.ltr');if(s)show(s.dataset.art,e.clientX)});
stage.addEventListener('click',e=>next(e.clientX));$('.swap').addEventListener('click',()=>next());
// Исечци у словима померају се за показивачем, као поглед кроз прозор.
let tick=0;$('.intro').addEventListener('pointermove',e=>{if(tick||still.matches||e.pointerType!=='mouse')return;tick=requestAnimationFrame(()=>{tick=0;$$('.ltr').forEach(s=>{const r=s.getBoundingClientRect();s.style.setProperty('--x',50-(e.clientX-r.left-r.width/2)/innerWidth*70+'%');s.style.setProperty('--y',50-(e.clientY-r.top-r.height/2)/innerHeight*60+'%')})})});
said.forEach(s=>new MutationObserver(letters).observe(s,{childList:true,characterData:true,subtree:true}));
let lastW=0;addEventListener('resize',()=>{if(innerWidth!==lastW||innerWidth>760){lastW=innerWidth;fit()}});document.fonts?.ready.then(fit);

/* Гуслар: круг светла прати показивач */
const drawing=$('.drawing');
drawing.addEventListener('pointermove',e=>{const r=drawing.getBoundingClientRect();drawing.style.setProperty('--mx',e.clientX-r.left+'px');drawing.style.setProperty('--my',e.clientY-r.top+'px')});
drawing.addEventListener('pointerleave',()=>{drawing.style.removeProperty('--mx');drawing.style.removeProperty('--my')});

/* Траке: portal.js поново исцртава групе при промени језика */
const bands=['kosovka','begunci','car-dusan','beograd'],groupsBox=$('.corpus-groups');
const seen=!mouse.matches&&'IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(x=>x.target.classList.toggle('whole',x.isIntersecting)),{rootMargin:'-28% 0px -28% 0px'}):null;
function cutBands(){
 $$('.corpus-group',groupsBox).forEach((g,i)=>{const id=bands[i],box=$('.moving-letters',g);if(!box||g.dataset.cut)return;g.dataset.cut=1;
  box.style.setProperty('--art',`url("${new URL(src(id),document.baseURI)}")`);box.dataset.art=id;
  const a=document.createElement('a');a.className='credit';credit(a,id);box.nextElementSibling.append(a);seen?.observe(box)});
 sizeBands();
}
const ratio={kosovka:1365/951,beograd:1421/1007,begunci:1323/1056,'car-dusan':1700/1082};
function sizeBands(){$$('.moving-letters',groupsBox).forEach(b=>{const w=b.clientWidth,h=b.clientHeight,r=ratio[b.dataset.art];if(!w||!r)return;const W=Math.max(w,h*r);b.style.setProperty('--bs',W+'px auto')
 ;$$('.purpose-letter',b).forEach((a,i,all)=>{const s=w/all.length;a.style.setProperty('--px',-(i*s+(W-w)/2)+'px')});b.style.setProperty('--py',(h-W/r)*.45+'px')})}
addEventListener('resize',sizeBands);
new MutationObserver(cutBands).observe(groupsBox,{childList:true});

/* Збирке */
const rooms={acta:'boj-kosovo',drama:'jug-bogdan',letters:'dositej',fabula:'put',gens:'kosovka',mediaevalia:'miroslav',rhythmus:'anastas-guslar',poesia:'autoportret',stilus:'hilandar',theoria:'zica',vita:'zetva'};
const view=$('.gallery .view'),viewCredit=$('.gallery .credit');
const cards=$$('.projects .card');
function enter(card,i){const id=rooms[Object.keys(rooms).find(k=>card.classList.contains(k))];if(!id||view.dataset.art===id)return;
 const r=view.getBoundingClientRect(),c=card.getBoundingClientRect(),y=Math.max(0,Math.min(100,(c.top+c.height/2-r.top)/r.height*100));
 hang(view,id,`inset(${y}% 0 ${100-y}% 0)`);credit(viewCredit,id)}
let stay;cards.forEach(c=>{c.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(stay);stay=setTimeout(()=>enter(c),60)}});c.addEventListener('focus',()=>enter(c))});

/* Упоредно: графика и слика у боји */
const pair=$('.pair');
const cut=p=>pair.style.setProperty('--cut',Math.max(0,Math.min(100,p))+'%');
pair.addEventListener('pointermove',e=>{const r=pair.getBoundingClientRect();cut((e.clientX-r.left)/r.width*100)});
if(!mouse.matches&&!still.matches)addEventListener('scroll',()=>{const r=pair.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)cut(100-(innerHeight-r.top)/(innerHeight+r.height)*100)},{passive:true});

function relabel(){$('.swap').ariaLabel=en()?'Switch image':cyr('Промени слику');$$('.credit[data-art]').forEach(c=>credit(c,c.dataset.art))}
new MutationObserver(relabel).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
addEventListener('hashchange',()=>requestAnimationFrame(()=>{fit();sizeBands()}));
credit($('.drawing .credit'),'guslar');credit($('.pair-box .credit'),'vecera-grafika');credit($('.about figure .credit'),'mali-filozof');credit(viewCredit,'boj-kosovo');view.dataset.art='boj-kosovo';stage.dataset.art=active;credit(stageCredit,active);
letters();cutBands();relabel();
})();
