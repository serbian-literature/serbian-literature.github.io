/* Shared parallel-reader controls. Position locking is not passage alignment. */
(function(){
'use strict';
const selector='.reader.split,.tale-reading.parallel,.ep-parallel,.split:has(> .reader-card > .reading),article.drama-parallel';
const active=new WeakMap();let scheduled=false;
const local=(k,f)=>{try{return localStorage.getItem(k)||f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const range=p=>Math.max(0,p.scrollHeight-p.clientHeight);
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
function language(){
 const h=document.documentElement.lang||'',q=new URLSearchParams(location.search).get('lang');
 const l=q||h;return /^(en|english)/i.test(l)?'en':/lat/i.test(l)?'lat':'cy';
}
const dict={
 scroll:['Скроловање','Skrolovanje','Scrolling'],
 proportional:['Закључано пропорционално','Zaključano proporcionalno','Locked proportionally'],
 independent:['Одвојено','Odvojeno','Independent'],
 exact:['Закључано по изворним редовима','Zaključano po izvornim redovima','Locked by source rows'],
 exactNote:['Редови су повезани према ознакама извора.','Redovi su povezani prema oznakama izvora.','Rows are linked by source identifiers.'],
 noExact:['Везе пасуса нису потврђене.','Veze pasusa nisu potvrđene.','Passage correspondence is not verified.'],
 positional:['Пропорционални режим прати само положај.','Proporcionalni režim prati samo položaj.','Proportional mode follows position only.'],
 width:['Ширина левог панела','Širina levog panela','Left pane width'],
 equal:['Једнака ширина панела','Jednaka širina panela','Equal pane widths'],
 settings:['Подешавања упоредног читања','Podešavanja uporednog čitanja','Parallel reading settings']
};
function t(k){return dict[k][{cy:0,lat:1,en:2}[language()]]}
function rowModel(grid){
 if(!grid.matches('article.drama-parallel'))return null;
 const rows=[...grid.children].filter(x=>x.classList.contains('drama-pair'));
 if(rows.length<2||rows.some(r=>r.children.length!==2))return null;
 return {rows,exact:true};
}
function getPanes(grid){
 if(grid.matches('.reader.split'))return [...grid.querySelectorAll(':scope > .pane')];
 if(grid.matches('.tale-reading.parallel'))return [...grid.querySelectorAll(':scope > .tale-prose')];
 if(grid.matches('.ep-parallel'))return [...grid.querySelectorAll(':scope > .ep-parallel-scroll')];
 return [...grid.querySelectorAll(':scope > .reader-card > .reading')];
}
function mount(grid,model){
 let panes=model?[]:getPanes(grid);if(!model&&panes.length!==2)return;
 const previous=active.get(grid);if(previous&&previous.valid())return;if(previous)previous.destroy();
 if(grid.matches('.ep-parallel')){grid.previousElementSibling?.previousElementSibling?.classList.toggle('sl-legacy-parallel-note',true)}
 const section=location.pathname.split('/').filter(Boolean)[0]||'main';
 const modeKey='sl-reader-scroll-'+section,widthKey='sl-reader-width-'+section;
 const options=document.createElement('div');options.className='sl-parallel-options';options.setAttribute('role','group');options.setAttribute('aria-label',t('settings'));
 const label=document.createElement('label');label.textContent=t('scroll');const select=document.createElement('select');select.className='sl-parallel-mode';select.setAttribute('aria-label',t('scroll'));
 for(const mode of ['proportional','independent','exact']){const o=document.createElement('option');o.value=mode;o.textContent=t(mode);if(mode==='exact'&&!model)o.disabled=true;select.append(o)}label.append(select);
 const widthLabel=document.createElement('label'),widthText=document.createElement('span'),width=document.createElement('input');width.type='range';width.step='5';width.className='sl-parallel-width';width.setAttribute('aria-label',t('width'));widthLabel.append(widthText,width);
 const reset=document.createElement('button');reset.className='sl-parallel-reset';reset.type='button';reset.textContent='50 : 50';reset.setAttribute('aria-label',t('equal'));
 const note=document.createElement('p');note.className='sl-parallel-status';note.setAttribute('aria-live','polite');options.append(label,widthLabel,reset,note);grid.before(options);
 let mode='proportional',activeSide=0,hold=false,dead=false,wrapper=null;const expected=new WeakMap(),media=matchMedia('(max-width:540px)');
 const left=()=>panes[0],right=()=>panes[1];
 function set(p,v){v=clamp(v,0,range(p));if(Math.abs(p.scrollTop-v)>1){p.scrollTop=v;expected.set(p,p.scrollTop)}}
 function sync(i){if(hold||dead||mode!=='proportional'||!panes[i]||!range(panes[i]))return;set(panes[1-i],panes[i].scrollTop/range(panes[i])*range(panes[1-i]))}
 const handlers=[];
 function unbind(){for(const [p,n,h] of handlers)p.removeEventListener(n,h,true);handlers.length=0}
 function bind(){unbind();panes.forEach((p,i)=>{
   function onScroll(event){const anticipated=expected.get(p);expected.delete(p);if(anticipated!==undefined&&Math.abs(p.scrollTop-anticipated)<2){event.stopImmediatePropagation();return}activeSide=i;event.stopImmediatePropagation();sync(i)}
   function onAction(){activeSide=i;expected.delete(p)}
   for(const [name,handler] of [['scroll',onScroll],['pointerdown',onAction],['wheel',onAction],['focusin',onAction],['touchstart',onAction]]){p.addEventListener(name,handler,{capture:true,passive:true});handlers.push([p,name,handler])}
   p.tabIndex=Math.max(0,p.tabIndex);p.classList.add('sl-parallel-pane');
 })}
 function capture(){return panes.map(p=>range(p)?p.scrollTop/range(p):0)}
 function updateWidth(value,persist=true){const fractions=capture();width.min=media.matches?'40':'30';width.max=media.matches?'60':'70';width.value=String(clamp(Number(value)||50,+width.min,+width.max));grid.style.setProperty('--sl-parallel-left',width.value+'fr');grid.style.setProperty('--sl-parallel-right',(100-Number(width.value))+'fr');widthText.textContent=t('width')+': '+width.value+'%';width.setAttribute('aria-valuetext',width.value+'%');if(persist)save(widthKey,width.value);hold=true;requestAnimationFrame(()=>{panes.forEach((p,i)=>set(p,(fractions[i]||0)*range(p)));hold=false;sync(activeSide)})}
 function tearRows(){if(!wrapper)return;unbind();for(const row of model.rows){const other=wrapper.querySelector('[data-sl-row="'+model.rows.indexOf(row)+'"]');if(other&&other.firstElementChild)row.append(other.firstElementChild);grid.append(row)}wrapper.remove();wrapper=null;panes=[]}
 function separateRows(){
  if(wrapper)return;wrapper=document.createElement('div');wrapper.className='sl-paired-columns';const a=document.createElement('div'),b=document.createElement('div');a.className=b.className='sl-row-pane';wrapper.append(a,b);grid.append(wrapper);
  model.rows.forEach((row,i)=>{const other=document.createElement('div');other.className='sl-paired-translation-row';if(row.classList.contains('drama-pair-head'))other.classList.add('drama-pair-head');other.dataset.slRow=String(i);other.append(row.children[1]);a.append(row);b.append(other)});panes=[a,b];bind()
 }
 function choose(next,initial=false){if(!['exact','independent','proportional'].includes(next)||next==='exact'&&!model)next='proportional';const old=mode,frac=capture(),anchor=model&&!initial?model.rows.find(r=>!r.classList.contains('drama-pair-head')&&r.getBoundingClientRect().bottom>(panes[0]?.getBoundingClientRect().top||Math.max(0,grid.getBoundingClientRect().top))+12):null;hold=true;mode=next;select.value=mode;grid.classList.add('sl-adjustable-parallel');grid.classList.toggle('sl-exact-parallel',mode==='exact');
  if(model){if(mode==='exact')tearRows();else separateRows()}else bind();
  note.textContent=(model?t('exactNote'):t('noExact'))+(mode==='proportional'?' '+t('positional'):'');
  if(!initial&&old!==mode){if(panes.length)panes.forEach((p,i)=>set(p,(frac[i]||0)*range(p)));if(anchor&&(old==='exact'||mode==='exact')){if(mode==='exact')anchor.scrollIntoView({block:'start'});else if(panes[0])set(panes[0],panes[0].scrollTop+anchor.getBoundingClientRect().top-panes[0].getBoundingClientRect().top-12)}}
  hold=false;sync(activeSide)
 }
 select.addEventListener('change',()=>{save(modeKey,select.value);choose(select.value)});
 width.addEventListener('input',()=>updateWidth(width.value));reset.addEventListener('click',()=>updateWidth(50));
 const onMedia=()=>updateWidth(local(widthKey,'50'),false);media.addEventListener?.('change',onMedia);
 choose(local(modeKey,'proportional'),true);updateWidth(local(widthKey,'50'),false);
 if(model&&mode!=='exact'){const target=grid.querySelector('.found')||grid.querySelector('[id='+JSON.stringify(location.hash.match(/\/p(\d+)(?:[?#]|$)/)?.[0]?.slice(1)||'__none')+']');if(target&&panes[0])requestAnimationFrame(()=>{const q=panes[0];set(q,q.scrollTop+target.getBoundingClientRect().top-q.getBoundingClientRect().top-20);sync(0)})}
 active.set(grid,{valid:()=>grid.isConnected&&options.isConnected&&(model?mode==='exact'?model.rows.every(r=>r.parentNode===grid):wrapper?.parentNode===grid:panes.every(p=>p.isConnected&&grid.contains(p))),destroy(){dead=true;unbind();media.removeEventListener?.('change',onMedia);options.remove();active.delete(grid)}});
}
function scan(){scheduled=false;document.querySelectorAll('.sl-parallel-options').forEach(o=>{const g=o.nextElementSibling;if(!g||!g.matches(selector)){if(g)active.get(g)?.destroy();o.remove()}});document.querySelectorAll(selector).forEach(g=>{if(g.matches('.ep-parallel-aligned')&&!g.querySelector(':scope > .ep-parallel-scroll')){const ps=[...g.querySelectorAll(':scope > .ep-parallel-p')];if(ps.length&&ps.every(x=>/^p-[01]-\d+$/.test(x.id))){const a=document.createElement('div'),b=document.createElement('div');a.className=b.className='ep-parallel-scroll';ps.forEach(p=>(p.id.startsWith('p-0-')?a:b).append(p));g.classList.remove('ep-parallel-aligned','ep-parallel-scroll');g.classList.add('ep-parallel-proportional');g.append(a,b)}}const old=active.get(g);if(old&&old.valid())return;if(old)old.destroy();const m=rowModel(g);if(m||getPanes(g).length===2)mount(g,m)})}
function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(scan)}
new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true});window.addEventListener('hashchange',schedule);schedule()
})();
