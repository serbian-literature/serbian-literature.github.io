(function(){'use strict';
if(!window.DramaSpeech)return;
const $=(s)=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lang=()=>document.documentElement.lang||'sr-Cyrl';
const alpha='абвгдђежзијклљмнњопрстћуфхцчџш', latin='a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š'.split(' ');
const lat=s=>String(s||'').replace(/[а-яА-ЯђјљњћџЂЈЉЊЋЏ]/gu,(c,i,a)=>{const x=latin[alpha.indexOf(c.toLowerCase())];return !x?c:c===c.toLowerCase()?x:/[А-ЯЂЈЉЊЋЏ]/u.test(a[i+1]||'')?x.toUpperCase():x[0].toUpperCase()+x.slice(1)});
const d=s=>esc(lang()==='sr-Cyrl'?s:lat(s)),t=(sr,en)=>lang()==='en'?en:d(sr),norm=s=>lat(s).toLocaleLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
const text=(sr,en)=>t(sr,en), method=()=>t('Једна размена је прелаз са реплике једног лица на реплику другог, у истом призору; не подразумева да су се лица обраћала једно другом.','One exchange is a change between different consecutive speakers in the same scene; it does not establish who was addressed.');
const link=(id,i)=>'/drama/?lang='+encodeURIComponent(lang())+'#delo/'+encodeURIComponent(id)+'/p'+i;
let dataPromise;
function data(){return dataPromise??=fetch('/drama/character-network-data.json.gz?v=1').then(async r=>{if(!r.ok)throw Error('network data');const b=new Uint8Array(await r.arrayBuffer());return JSON.parse(b[0]===31&&b[1]===139?await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text():new TextDecoder().decode(b));});}
const verified=new Map(),oldPrepare=DramaSpeech.prepare;
DramaSpeech.prepare=async function(w,raw,lines){await oldPrepare(w,raw,lines);verified.set(w.id,{w,lines});};
const pairLabel=(g,p)=>d(g.n[p[0]][0])+' <span aria-hidden="true">↔</span> '+d(g.n[p[1]][0]);
function evidence(host,g,p,id,lines){
 host.hidden=false;host.innerHTML='<h3>'+pairLabel(g,p)+'</h3><p><strong>'+p[2]+'</strong> '+t('размена','exchanges')+' · '+d(g.n[p[0]][0])+' → '+d(g.n[p[1]][0])+' '+p[3]+' · '+d(g.n[p[1]][0])+' → '+d(g.n[p[0]][0])+' '+(p[2]-p[3])+'</p><div class="dn-examples">'+p[4].map(([i,j])=>'<article><a href="'+link(id,i)+'">'+(lines?d(lines[i]?.slice(0,170)):t('Прва реплика','First speech')+' · '+(i+1))+' ↗</a><a href="'+link(id,j)+'">'+(lines?d(lines[j]?.slice(0,170)):t('Наредна реплика','Next speech')+' · '+(j+1))+' ↗</a></article>').join('')+'</div>';
 host.scrollIntoView({block:'nearest',behavior:'smooth'});
}
function mountNetwork(reader,id,g,lines){
 const box=document.createElement('section');box.id='drama-character-network';box.className='dn-box';
 box.innerHTML='<h2>'+t('Мрежа ликова','Character network')+'</h2><p class="dn-note">'+method()+'</p><div class="dn-summary"><span><strong>'+g.n.length+'</strong> '+t('лица','characters')+'</span><span><strong>'+g.e.length+'</strong> '+t('парова','pairs')+'</span><span><strong>'+g.e.reduce((s,p)=>s+p[2],0)+'</strong> '+t('размена','exchanges')+'</span></div><div class="dn-controls"><label>'+t('Лице','Character')+' <select class="dn-person"><option value="">'+t('Сва лица','All characters')+'</option>'+g.n.map((n,i)=>'<option value="'+i+'">'+d(n[0])+'</option>').join('')+'</select></label><button class="dn-reset">'+t('Поништи','Reset')+'</button></div><div class="dn-layout"><div class="dn-graph"></div><div class="dn-pairs"></div></div><div class="dn-evidence" hidden></div>';
 reader.before(box);
 const person=box.querySelector('.dn-person'),graph=box.querySelector('.dn-graph'),pairs=box.querySelector('.dn-pairs'),ev=box.querySelector('.dn-evidence');let limit=20;
 function draw(){
 const i=person.value===''?null:Number(person.value),es=g.e.filter(p=>i===null||p[0]===i||p[1]===i);
 const nodes=i===null?g.n.map((_,j)=>j):[i,...new Set(es.map(p=>p[0]===i?p[1]:p[0]))], N=nodes.length;
 const w=640,h=460,cx=w/2,cy=h/2,r=172, pos=new Map(nodes.map((n,j)=>[n,N===1?[cx,cy]:[cx+r*Math.cos(j*2*Math.PI/N-Math.PI/2),cy+r*Math.sin(j*2*Math.PI/N-Math.PI/2)]]));
 const max=Math.max(1,...es.map(p=>p[2]));
 graph.innerHTML='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+t('Мрежа ликова','Character network')+'">'+es.map(p=>{const [x,y]=pos.get(p[0]),[X,Y]=pos.get(p[1]);return '<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="var(--tone,#77253b)" stroke-opacity="'+(0.13+0.65*Math.sqrt(p[2]/max))+'" stroke-width="'+(0.7+4*Math.sqrt(p[2]/max))+'"><title>'+esc(g.n[p[0]][0]+' ↔ '+g.n[p[1]][0]+': '+p[2])+'</title></line>'}).join('')+nodes.map((n,j)=>{const [x,y]=pos.get(n), label=d(g.n[n][0]);return '<g><circle cx="'+x+'" cy="'+y+'" r="'+(N>30?4:7)+'" fill="var(--tone,#77253b)"><title>'+label+'</title></circle>'+ (N<=18?'<text x="'+(x+(x<cx?-11:11))+'" y="'+(y+4)+'" text-anchor="'+(x<cx?'end':'start')+'">'+label+'</text>':'')+'</g>'}).join('')+'</svg>'+(N>18?'<p class="dn-note">'+t('Изаберите лице за приказ његових веза и имена.','Select a character to view their connections and names.')+'</p>':'');
 pairs.innerHTML='<h3>'+t('Парови лица','Character pairs')+'</h3>'+ (es.length?es.slice(0,limit).map(p=>'<button class="dn-pair" data-pair="'+g.e.indexOf(p)+'"><span>'+pairLabel(g,p)+'</span><strong>'+p[2]+'</strong></button>').join(''):'<p>'+t('Нема утврђених размена.','No verified speaker exchanges.')+'</p>')+(es.length>limit?'<button class="dn-more">'+t('Прикажи још','Show more')+'</button>':'');
 pairs.querySelectorAll('[data-pair]').forEach(b=>b.onclick=()=>evidence(ev,g,g.e[Number(b.dataset.pair)],id,lines));pairs.querySelector('.dn-more')?.addEventListener('click',()=>{limit+=20;draw()});
 }
 person.onchange=()=>{limit=20;ev.hidden=true;draw()};box.querySelector('.dn-reset').onclick=()=>{person.value='';limit=20;ev.hidden=true;draw()};draw();
}
let pending=null;
async function check(){
 const reader=$('#reader'), id=decodeURIComponent((location.hash.match(/^#delo\/([^/]+)/)||[])[1]||'');if(!reader||!id||!verified.has(id)||$('#drama-character-network')||pending===reader)return;
 pending=reader;const {w,lines}=verified.get(id);try{const g=(await data())[id];if(!reader.isConnected||!location.hash.startsWith('#delo/'+encodeURIComponent(id)))return;
 if(g&&g.sha===lines.sourceSha256){mountNetwork(reader,id,g,lines);}
 else if(w.dramatic_work!==false){const box=document.createElement('section');box.id='drama-character-network';box.className='dn-box';box.innerHTML='<h2>'+t('Мрежа ликова','Character network')+'</h2><p>'+t('За ово издање нема потврђених размена реплика.','No verified speaker exchanges for this edition.')+'</p>';reader.before(box);}
 }catch(e){console.warn('Character network',e)}finally{if(pending===reader)pending=null}
}
new MutationObserver(check).observe(document.querySelector('main'),{childList:true,subtree:true});addEventListener('hashchange',check);
const oldCatalog=DramaSpeech.catalog;
DramaSpeech.catalog=async function(h){await oldCatalog(h);if(!h.valid())return;
 const title=h.main.querySelector('h1');if(!title)return;
 const box=document.createElement('section');box.className='dn-box dn-register';box.id='drama-pair-register';
 box.innerHTML='<h2>'+t('Парови лица','Character pairs')+'</h2><p class="dn-note">'+method()+'</p><form class="dn-controls"><label>'+t('Дело','Play')+' <select id="dn-work"><option value="">'+t('Сва дела','All plays')+'</option></select></label><label>'+t('Претрага','Search')+' <input id="dn-query" type="search" placeholder="'+t('Име лица','Character name')+'"></label><label>'+t('Редослед','Order')+' <select id="dn-sort"><option value="desc">'+t('Највише размена','Most exchanges')+'</option><option value="asc">'+t('Најмање размена','Fewest exchanges')+'</option></select></label><button type="reset">'+t('Поништи','Reset')+'</button></form><p class="dn-count" aria-live="polite">'+t('Учитавање…','Loading…')+'</p><div class="dn-ranking"></div><div class="dn-evidence" hidden></div><button class="dn-more" hidden>'+t('Прикажи још','Show more')+'</button>';
 h.main.append(box);title.insertAdjacentHTML('afterend','<div class="dn-switch"><button id="dn-to-pairs">'+t('Парови лица','Character pairs')+' ↓</button></div>');h.main.querySelector('#dn-to-pairs').onclick=()=>box.scrollIntoView({behavior:'smooth'});
 let catalog;try{catalog=await data()}catch{box.querySelector('.dn-count').textContent=t('Подаци нису учитани.','Could not load data.');return}if(!h.valid())return;
 const by=new Map(h.works.map(w=>[w.id,w])), rows=[];for(const [id,g] of Object.entries(catalog)){const w=by.get(id);if(!w||!g.e.length)continue;box.querySelector('#dn-work').add(new Option(lang()==='sr-Cyrl'?w.title:lat(w.title),id));for(const p of g.e)rows.push({w,g,p})}
 const q=box.querySelector('#dn-query'),work=box.querySelector('#dn-work'),sort=box.querySelector('#dn-sort'),ranking=box.querySelector('.dn-ranking'),more=box.querySelector('.dn-more'),ev=box.querySelector('.dn-evidence');let limit=30;
 function draw(){const r=rows.filter(({w,g,p})=>(!work.value||work.value===w.id)&&norm(g.n[p[0]][0]+' '+g.n[p[1]][0]+' '+w.title+' '+w.author).includes(norm(q.value))).sort((a,b)=>(sort.value==='desc'?-1:1)*(a.p[2]-b.p[2]));box.querySelector('.dn-count').textContent=r.length.toLocaleString(lang()==='en'?'en':'sr')+' '+t('парова','pairs');ranking.innerHTML=r.slice(0,limit).map(({w,g,p},i)=>'<button class="dn-pair dn-rank" data-row="'+i+'"><span>'+pairLabel(g,p)+'<small>'+d(w.author)+' · '+d(w.title)+'</small></span><strong>'+p[2]+'</strong></button>').join('');ranking.querySelectorAll('[data-row]').forEach(b=>b.onclick=async()=>{const {w,g,p}=r[Number(b.dataset.row)];let a;try{a=await h.lines(w)}catch{}if(!h.valid()||!box.isConnected)return;if(a?.sourceSha256!==g.sha){ev.hidden=false;ev.textContent=t('Издање се променило; примери захтевају поновну проверу.','The edition changed; examples require rechecking.');return}evidence(ev,g,p,w.id,a)});more.hidden=r.length<=limit}
 box.querySelector('form').onsubmit=e=>e.preventDefault();box.querySelector('form').oninput=()=>{limit=30;ev.hidden=true;draw()};box.querySelector('form').onreset=()=>setTimeout(()=>{limit=30;ev.hidden=true;draw()},0);more.onclick=()=>{limit+=30;draw()};draw();
};
})();
