/* Section standard adapters: semantic, scoped, and content preserving. */
(function(){
'use strict';
const section=location.pathname.split('/').filter(Boolean)[0]||'',sections=new Set(['theoria','gens','epistulae','poesia','acta','stilus','rhythmus','drama','fabula','vita']);
if(!sections.has(section))return;
const root=document.documentElement;root.classList.add('sl-section-standard');root.dataset.slSection=section;
const art={
 theoria:['/theoria/art/design/resnik-pigment.jpg','#254d3466'],gens:['/gens/art/fragment-epic-court.jpg','#912d2f66'],
 epistulae:['/epistulae/assets/art/predic-angelina-1884.jpg','#73476f66'],stilus:['/theoria/art/design/gallery/milicevic-beograd.jpg','#c2972566'],
 poesia:['/gens/art/ostrvo-ljubavi.jpg','#2f5c8e66'],acta:['/acta/art/paintings/zmaj-caricature-p25.webp','#25232199'],rhythmus:['/rhythmus/art/rista-vukanovic-guslar-1899.jpg','#b9621766'],
 fabula:['/gens/art/devojka-plavo.jpg','#20686566'],drama:['/theoria/art/design/gallery/jaksic-knez.jpg','#772a4266'],vita:['/gens/art/zetva.jpg','#58377966']
};
const [src,tint]=art[section];const templateArt='linear-gradient('+tint+','+tint+'),url("'+src+'")';root.style.setProperty('--sl-template-art',templateArt);if(['acta','rhythmus','stilus','drama','epistulae','poesia'].includes(section))root.style.setProperty('--sl-section-art',templateArt);
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>Array.from(e.querySelectorAll(s));
const text=e=>String(e?.textContent||'').trim().replace(/\s+/g,' '),lang=()=>root.lang==='en'?'en':/lat/i.test(root.lang)?'lat':'cy';
const tr=(cy,lat,en)=>lang()==='en'?en:lang()==='lat'?lat:cy;
const route=()=>location.hash.slice(1).split('?')[0].split('/')[0]||({theoria:'dela',gens:'home',epistulae:'home',poesia:'pocetna',acta:'pocetna',stilus:'home',rhythmus:'statistics',drama:'dela',fabula:'dela',vita:'dela'}[section]);
const about=()=>['o','about','o-projektu','project'].includes(route()),search=()=>['pretraga','search','trazi'].includes(route()),home=()=>['home','pocetna','dela','statistics'].includes(route())&&!location.hash.slice(1).includes('/');
const isVisible=e=>!!e&&e.getClientRects().length&&!e.closest('[hidden]');
const artLink=()=>'/theoria/?lang='+(window.SLSectionLanguage?.get()||root.lang||'sr-Cyrl')+'#o/design';
const dev=/^(?:развојна верзија|razvojna verzija|development(?:al)? version|version in development|development edition)$/i;
const readName=/^(?:прочитај(?:те)?|procitaj(?:te)?|pročitaj(?:te)?|читај(?:те)?|čitaj(?:te)?|read)(?:\s*[↗→›])?$/i;
const saveName=/^(?:сачувано|sačuvano|sacuvano|saved)(?:\s*\(\d+\))?$/i;
const resetName=/^(?:поништи|poništi|ponisti|reset|reset filters|clear filters|clear all|очисти филтере|očisti filtere)$/i;
const listRoutes=new Set(['dela','pisci','pesme','pesnici','zbirke','letters','authors','mentions','people','pretraga','search','prilozi','periodika','brojevi','saradnici','izdavaci','kratke-forme','pripovetke','pojmovnik','pojmovi','kategorije','corpus','home','pocetna','polemike','registri','stihovi','ranking','rankings','works','statistics','dela-v2']);
function standardStats(main){
 for(const g of $$('.stats,.corpus-stat-grid,.stats-grid,.statistics-grid,.vita-stat-grid',main)){
  const cards=[...g.children].filter(e=>e.matches('.stat,.corpus-stat-card,.stat-card,.statistics-card,.poesia-stat-card')||e.querySelector(':scope > strong,:scope > .stat-content > strong'));
  if(!cards.length||cards.length<2||cards.length!==g.children.length)continue;
  g.classList.add('sl-standard-stats');g.style.setProperty('--sl-stat-count',String(cards.length));for(const c of cards){c.classList.add('sl-standard-stat');for(const n of $$('span,small',c)){const v=text(n),next=v.replace(/^(?:Локални|локални) текстови$/,'Текстови на сајту').replace(/^Lokalni tekstovi$/i,'Tekstovi na sajtu').replace(/^Local texts$/i,'Texts on the site').replace(/^Локални енглески преводи$/i,'Енглески преводи на сајту').replace(/^Lokalni engleski prevodi$/i,'Engleski prevodi na sajtu').replace(/^Local English translations$/i,'English translations on the site');if(next!==v&&n.childElementCount===0)n.textContent=next}}
  if(about()){g.classList.add('sl-about-stats-hidden');g.hidden=true}else if(g.classList.contains('sl-about-stats-hidden')){g.classList.remove('sl-about-stats-hidden');g.hidden=false}
 }
}
// Keep the original grid/card markup and event handlers: just toggle visibility.
const collapsibleState=new WeakMap();let collapsibleId=0;
function setCollapsible(target,kind){
 if(target.closest('details')||target.closest('.sl-about-stats-hidden')||collapsibleState.has(target))return;
 if(kind==='critical'&&target.querySelector(':scope > summary,:scope > .sl-collapse-control'))return;
 const h=kind==='critical'?target.querySelector(':scope > h2,:scope > h3,:scope > h4'):null;
 // For critical sections, require a real heading and content, not an inline note or a nested citation.
 if(kind==='critical'&&(!h||target.children.length<2||target.parentElement.closest('.sl-critical-notes,.critical-notes-card')))return;
 const b=document.createElement('button');b.type='button';b.className='sl-collapse-control';
 if(!target.id)target.id='sl-collapse-'+(++collapsibleId);
 b.setAttribute('aria-controls',target.id);b.setAttribute('aria-expanded','true');
 const label=()=>kind==='stats'?tr('статистику','statistiku','statistics'):tr('критичке напомене','kritičke napomene','critical notes');
 const update=()=>{const open=target.dataset.slCollapsed!=='true';b.setAttribute('aria-expanded',String(open));b.textContent=(open?tr('Сакриј','Sakrij','Hide'):tr('Прикажи','Prikaži','Show'))+' '+label()+' '+(open?'−':'+')};
 b.onclick=()=>{target.dataset.slCollapsed=String(target.dataset.slCollapsed!=='true');update()};
 target.classList.add(kind==='stats'?'sl-collapsible-stats':'sl-collapsible-critical');
 if(kind==='stats'){target.insertAdjacentElement('beforebegin',b)}else{h.insertAdjacentElement('afterend',b)}
 collapsibleState.set(target,b);update()
}
function collapsibles(main){
 if(!about())for(const g of $$('.sl-standard-stats',main))setCollapsible(g,'stats');
 for(const g of $$('.sl-critical-notes,.critical-notes-card:not(.recording-reader-card)',main))setCollapsible(g,'critical');
}
// Keep the concise section description directly under its title, preserving native/user copy.
const openingCopy={
 theoria:['Теоријска, критичка и научна проза српских писаца, са појмовима и полемикама.','Teorijska, kritička i naučna proza srpskih pisaca, sa pojmovima i polemikama.','Serbian theoretical, critical and scholarly prose, with concepts and debates.'],
 drama:['Драмска дела српских писаца, са лицима, репликама и позоришном критиком.','Dramska dela srpskih pisaca, sa licima, replikama i pozorišnom kritikom.','Serbian plays, with characters, dialogue and theatre criticism.'],
 fabula:['Романи, новеле и приповетке српских писаца.','Romani, novele i pripovetke srpskih pisaca.','Novels, novellas and short stories by Serbian writers.'],
 vita:['Мемоари, аутобиографије, биографије и путописи српских писаца.','Memoari, autobiografije, biografije i putopisi srpskih pisaca.','Memoirs, autobiographies, biographies and travel writing by Serbian authors.'],
 acta:['Окупља периодику и чува њену грађу.','Okuplja periodiku i čuva njenu građu.','Collects periodicals and preserves their material.'],
 epistulae:['Преписка српских писаца, њихове везе и места из којих су писали.','Prepiska srpskih pisaca, njihove veze i mesta iz kojih su pisali.','Correspondence of Serbian writers, their connections and the places from which they wrote.'],
 rhythmus:['Метричка анализа ауторских и народних песама.','Metrička analiza autorskih i narodnih pesama.','Metrical analysis of authored and oral poetry.']
};
function openingDescription(main){
 if(!home()&&!(section==='rhythmus'&&route()==='statistics')&&!(section==='stilus'&&route()==='mreza'))return;
 const hero=$('.hero-row,.hero,.df-hero,.section-hero,.poetry-hero,.vcover',main);if(!hero)return;
 const h=hero.querySelector('h1');
 if(text(h).toLowerCase()!==section||h.nextElementSibling?.classList.contains('sl-opening-description'))return;
 const prior=hero.nextElementSibling?.classList.contains('sl-opening-description')?hero.nextElementSibling:null;
 const native=$('p.project-intro,p.hero-description,p.intro,p.lede',hero);
 if(section==='poesia'){$('.hero-kicker',hero)?.setAttribute('hidden','')}
 if(section==='epistulae'){for(const top of $$('.hero > h2,.hero > p:not(.sl-opening-description)',hero))top.hidden=true}
 if(prior){h.insertAdjacentElement('afterend',prior);return}
 if(['stilus','poesia'].includes(section)&&native&&text(native)){
   native.classList.add('sl-opening-description');h.insertAdjacentElement('afterend',native);return
 }
 if(!openingCopy[section]||native&&text(native)||main.querySelector('.vita-dictated-description,.sl-opening-description,.section-description,.collection-description,.home-description'))return;
 const p=document.createElement('p');p.className='sl-opening-description';p.textContent=tr(...openingCopy[section]);h.insertAdjacentElement('afterend',p)
}
function standardCards(main){
 const groups=$$('.grid,.cards,.vcards,.edition-grid,.writer-grid,.people-grid,.person-grid,.author-grid,.poem-grid,.work-grid,.catalog-grid,.record-grid,#work-list',main);
 for(const g of groups){
  if(g.matches('.sl-standard-stats,.stats,.corpus-stat-grid,.map-grid,.graph-grid')||g.closest('.reader,.reader-card,#reader,.philology-card'))continue;
  const children=[...g.children].filter(e=>e.matches('.sl-card-frame,.edition-card,.pcard,.vcard,.writer-card,.author-card,.person-card,.work-card-shell,.card.link,.category-group,.concept-card'));
  if(children.length<2||children.length!==g.children.length||children.every(e=>e.classList.contains('analysis-card')))continue;
  const allPeople=children.every(e=>e.matches('.writer-card,.author-card,.person-card,.poet-card,.person-tile,.pcard.poet-card')||e.querySelector('.writer-card-link,.author-card-link,.person-card-main,.portrait-card,.poet-card'));
  const layout=getComputedStyle(g).display;if(!['grid','flex'].includes(layout)&&!g.classList.contains('sl-standard-grid'))continue;
  // Epistulae's user-approved search and About retain their own layout.
  if(section==='epistulae'&&(search()||about()))continue;
  g.classList.add('sl-standard-grid');g.classList.toggle('sl-standard-people',allPeople);
 }
 for(const card of $$('.sl-card-frame',main)){
  if(card.hasAttribute('data-sl-standard-card'))continue;card.dataset.slStandardCard='1';
  for(const el of $$('a,button,.read,.read-more,.card-action',card)){
   if(!readName.test(text(el))||el.closest('.sl-availability-note')||el.hasAttribute('download'))continue;
   if(el===card)continue;
   if(el.classList.contains('sl-primary')&&!card.matches('a[href]')){
    const title=text(card.querySelector('h2,h3,h4,.title,.record-title'))||tr('Отвори запис','Otvori zapis','Open record');
    el.setAttribute('aria-label',title);el.classList.add('sl-read-primary')
   }else if(card.matches('a[href]')||card.querySelector('.sl-primary[href]'))el.classList.add('sl-read-redundant');
  }
 }
}
function languageHeader(){
 const header=$('header');if(!header)return;
 for(const b of $$('button,a',header)){
  if(/bookmark/i.test((b.className||'')+' '+b.id+' '+(b.getAttribute('aria-label')||''))||/^(?:Сачувај|Sačuvaj|Save)$/i.test(b.getAttribute('aria-label')||''))b.classList.add('sl-save-control');
 }
 for(const a of $$('nav a[href]',header)){
  if(!saveName.test(text(a)))continue;
  const h=a.closest('nav'),tools=$('.tools,.header-tools,.header-actions,.language-switch,.langs,.lang',header);
  const existing=$('a.sl-saved-shortcut,button[aria-label="Sačuvano"],button[aria-label="Saved"],button[aria-label="Сачувано"]',header);
  if(existing&&existing!==a){a.hidden=true;continue}
  const wrap=document.createElement('span');wrap.className='sl-saved-holder';
  if(tools&&tools!==h&&!h.contains(tools))tools.parentNode.insertBefore(wrap,tools);else h.parentNode.insertBefore(wrap,h.nextSibling);
  const label=tr('Сачувано','Sačuvano','Saved');a.setAttribute('aria-label',label);a.title=label;a.classList.add('sl-saved-shortcut');a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>';wrap.append(a)
 }
}
function saveControls(main){
 for(const b of $$('button.bookmark,button.bookmark-button,button.card-bookmark,button.reader-bookmark,button[data-bookmark],button[data-save],button[id*="bookmark"]',main)){b.classList.add('sl-save-control');if(!b.getAttribute('aria-label')&&b.title)b.setAttribute('aria-label',b.title)}
}
function removeDev(main){
 for(const e of $$('footer span,footer .version,footer .development-label')){
  const v=text(e);if(dev.test(v))e.classList.add('sl-hide-dev');else if(/\s*[·—–]\s*(?:Развојна верзија|Razvojna verzija|Development version)$/i.test(v))e.textContent=v.replace(/\s*[·—–]\s*(?:Развојна верзија|Razvojna verzija|Development version)$/i,'')
 }
 if(!home())return;
 for(const e of $$('.notify,.notice,.badge,.development-label,.version-label,.status,.eyebrow,.overline',main))if(dev.test(text(e)))e.classList.add('sl-hide-dev');
}
function resetSearch(main){
 if(!listRoutes.has(route())||section==='stilus'&&route()==='statistics')return;
 const forms=$$('form,.filters,.filterbar,.filter-bar,.catalog-controls,.catalog-tools,.search-controls,.search-bar,.searchbox,.sort-tools,.controls',main).filter(e=>isVisible(e)&&!e.closest('.reader,#reader,.about-panel,.philology-card')&&e.querySelector('input[type="search"],input[type="text"],select,input[type="checkbox"]'));
 if(!forms.length)return;
 const existing=$$('button,a,input[type=reset]',main).find(e=>isVisible(e)&&(resetName.test(text(e))||resetName.test(e.value||'')||e.type==='reset'));
 if(existing){existing.classList.add('sl-reset-filters');return}
 if($('.sl-reset-filters[data-sl-reset]',main))return;
 const target=forms.find(e=>e.querySelector('input[type=search],input[name=q],input[type=text]'))||forms[0],b=document.createElement('button');
 b.type='button';b.className='sl-reset-filters';b.dataset.slReset='1';b.textContent=tr('Поништи','Poništi','Reset');
 b.addEventListener('click',()=>{const u=new URL(location.href);const current=window.SLSectionLanguage?.get()||root.lang||'sr-Cyrl';u.search='';u.searchParams.set('lang',current);const r=route();u.hash='#'+r;
  // A reload intentionally clears app-local filter/query/sort defaults, not bookmarks or reader preferences.
  history.replaceState(history.state,'',u.pathname+u.search+u.hash);location.reload()
 });
 target.insertAdjacentElement('afterend',b)
}
function sortRight(main){for(const x of $$('select[id*="sort"],select[name*="sort"],select[id*="order"],button[id*="sort"],.sort-control,.sort-tools,.sort-button,.sort-chooser,.sort-controls',main)){
  if(!isVisible(x)||x.closest('.reader,#reader,.philology-card'))continue;
  let w=x.closest('.sort-control,.sort-tools,.sort-controls,.sort-chooser,.sort-wrap')||x.parentElement;if(!w||w===main)continue;
  const p=w.parentElement;if(p&&getComputedStyle(p).display==='flex')w.classList.add('sl-sort-right')
 }}
function searchLayout(main){
 if(!search()||section==='theoria'||section==='epistulae')return;
 if($('.sl-search-layout',main))return;
 const query=$$('input[type=search],input[name=q],input[id*="search"],input[type=text]',main).find(e=>isVisible(e)&&!e.closest('.reader,#reader'));
 if(!query)return;
 let form=query.closest('form')||query.closest('.search-controls,.search-bar,.searchbox,.searchform,.tools,.filters');if(!form)return;
 // Preserve native search controls, listeners and all result containers.
 const outer=form.parentElement;if(!outer||outer===document.body)return;
 if(outer.querySelector(':scope > figure img,:scope > .picture img,:scope > .search-art img')||form.closest('.search-layout,.search-hero,.search-intro'))return;
 const figure=document.createElement('figure');figure.className='sl-search-art';
 const source=main.querySelector('[data-sl-search-art]')||document.querySelector('html[data-sl-search-art]');
 if(source?.dataset.slSearchArt){
  const img=document.createElement('img');img.src=source.dataset.slSearchArt;img.alt=source.dataset.slSearchArtAlt||'';img.loading='lazy';figure.append(img)
 }else{const crop=document.createElement('div');crop.className='sl-search-crop';crop.setAttribute('aria-hidden','true');figure.append(crop)}
 const caption=document.createElement('figcaption'),a=document.createElement('a');a.href=source?.dataset.slSearchArtCredit||artLink();a.textContent=source?.dataset.slSearchArtTitle||tr('Сликарство','Slikarstvo','Artwork');caption.append(a);figure.append(caption);
 const layout=document.createElement('div');layout.className='sl-search-layout';const content=document.createElement('div');content.className='sl-search-content';
 form.parentNode.insertBefore(layout,form);layout.append(content,figure);content.append(form);
 // A native filter fieldset immediately following the form remains in its existing sequence.
 let next=layout.nextElementSibling;if(next?.matches('.filters,.filter-bar,fieldset,.filter-grid,.search-filters,.sl-reset-filters[data-sl-reset]')){content.append(next);next=layout.nextElementSibling;if(next?.matches('.sl-reset-filters[data-sl-reset]'))content.append(next)}
}
function typography(main){
 if(!about()||section==='theoria')return;
 const headings=$$('h2,h3,h4',main),artHeading=headings.find(x=>/^(?:сликарство|slikarstvo|artwork|paintings|art)$/i.test(text(x))),typeHeading=headings.find(x=>/^(?:типографија|tipografija|typography)$/i.test(text(x)));
 let panel=$('.sl-about-design',main);
 if(!artHeading||!typeHeading){if(!panel){panel=document.createElement('section');panel.className='sl-about-design';main.append(panel)}
  if(!artHeading&&!$('.sl-about-art',panel)){const h=document.createElement('h3');h.className='sl-about-art';h.textContent=tr('Сликарство','Slikarstvo','Artwork');const a=document.createElement('a');a.href=artLink();a.textContent=tr('Списак уметничких дела','Spisak umetničkih dela','List of artworks');panel.append(h,a)}
  if(!typeHeading&&!$('.sl-about-type',panel)){const h=document.createElement('h3');h.className='sl-about-type';h.textContent=tr('Типографија','Tipografija','Typography');panel.append(h)}
 }
 const h=typeHeading||$('.sl-about-type',panel||main);if(h&&!h.parentElement.querySelector('.sl-type-sample,.typography-sample,.type-sample,.font-sample,.design-font-sample')){
  const v=document.createElement('span');v.className='sl-type-sample';v.textContent='Аа Бб Вв Љљ Њњ · Aa Bb Vv Ljlj Njnj';const native=$('main h1')||$('header .brand');if(native)v.style.fontFamily=getComputedStyle(native).fontFamily;h.insertAdjacentElement('afterend',v)
 }
}
let marginNodes=[];
function margins(main){
 const skip=section==='theoria'||section==='gens'&&home()||section==='epistulae'&&(search()||about());
 const pseudo=getComputedStyle(main,'::before'),existing=pseudo.content!=='none'&&pseudo.display!=='none'&&/url\(/i.test(pseudo.backgroundImage);
 if(skip||existing){for(const n of marginNodes)n.remove();marginNodes=[];return}
 if(!marginNodes.length){for(const side of ['left','right']){const n=document.createElement('div');n.className='sl-painterly-margin '+side;n.setAttribute('aria-hidden','true');document.body.append(n);marginNodes.push(n)}}
 const header=$('header')?.getBoundingClientRect(),hero=home()?$('.hero,.hero-row,.intro,.vcover,.poetry-hero',main):null;const top=hero?hero.getBoundingClientRect().bottom+scrollY:Math.max(0,(header?.bottom||0)+scrollY+36);
 root.style.setProperty('--sl-margin-top',Math.max(0,Math.round(top))+'px')
}
let topButton=null;
function backTop(){if(!topButton){topButton=document.createElement('button');topButton.type='button';topButton.className='sl-back-top';topButton.hidden=true;topButton.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}));document.body.append(topButton)}
 const label=tr('↑ На врх','↑ Na vrh','↑ Back to top');if(topButton.textContent!==label)topButton.textContent=label;
 topButton.hidden=window.scrollY<600||document.documentElement.scrollHeight<1800||!!$('.split-panel:focus-within,.side-panel:focus-within');
}
function refresh(){
 const main=$('main');if(!main)return;root.dataset.slRoute=route();removeDev(main);standardStats(main);collapsibles(main);openingDescription(main);standardCards(main);languageHeader();saveControls(main);resetSearch(main);sortRight(main);searchLayout(main);typography(main);margins(main);backTop();
}
let frame=0;function queue(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;refresh()})}
new MutationObserver(queue).observe(document.body,{childList:true,subtree:true});
new MutationObserver(queue).observe(root,{attributes:true,attributeFilter:['lang']});
addEventListener('hashchange',queue);addEventListener('resize',queue,{passive:true});addEventListener('scroll',backTop,{passive:true});refresh();
})();