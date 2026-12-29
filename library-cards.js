'use strict';
(()=>{
 const section=location.pathname.split('/')[1]||'';
 // Semantic cards only; record availability comes from renderer metadata or existing status labels.
 const selectors={
  theoria:'.grid > .card,.timeline-events > .card,.writer-card,.publication-card,.category-group,.concept-card,.debate-item,.external-work-card,.search-result,.passage-card[data-passage-card]',
  gens:'.work-card-shell > a.card,a.entity-card,.person-card:has(.person-card-main),.research-type:has(h3 a[href],h4 a[href]),a.prose-evidence',
  epistulae:'.author-card:has(.author-card-link),.mention-card-shell:has(.mention-card),.search-result:has(h3 a[href]),a.letter-card',
  stilus:'.work-card,.measure-card:has(h3 a[href]),.v2-mode-card',
  poesia:'a.pcard.poem-card,a.pcard.collection-card,a.pcard.collection-poem,a.pcard.poet-card,.row-card[data-sl-availability]',
  acta:'a.card.link,.record:has(.record-title),.card.person-tile:has(.person-card-title)',
  rhythmus:'a.analysis-card,button.analysis-card',
  fabula:'a.edition-card,.row:has(h3 a[href]),.row:has(h3):has(a.button[href])',
  drama:'a.edition-card,button.edition-card,.row:has(h3 a[href]),.row:has(h3):has(a.button[href]),.speech-card:has(.speech-heading a[href])',
  vita:'.vcard:has(.vbody),button.vcard.spot,a.vita-letter-card',
  korpus:'a.catalog-card'
 };
 const records=selectors[section];if(!records)return;
 const decor='.about-card,.project-data,.project-design.design-card,.collection-sources.design-card,.about-panel,.corpus-stat-card,.stat';
 const worksRoute=/^#(?:delo|pesma|pesnik|pesme\/|pisac|pismo|letter|author|zbirka|prilog|broj|saradnik|mesto|lik|pevac|kazivac|sakupljac|kratka-forma|pripovetka|pripovetke\/|poem|line|pojam|polemika|kategorija|publikacija)(?:\/|$)/i;
 const primarySelectors=['.writer-card-link','.person-card-main','.author-card-link','.person-card-title','.record-title','.phil-external-link','.openwork','.reference-passage','.passage-click-target','.speech-heading a[href]','.mention-card','h2>a[href]','h3 a[href]','h4 a[href]','.v2-primary[href]',':scope > a[href]',':scope > button[data-action]'];
 // Each section uses exactly one established, genuine source crop.
 const art={
  theoria:['/theoria/art/design/resnik-pigment.jpg','#254d3466'],
  gens:['/gens/art/fragment-epic-court.jpg','#912d2f66'],
  epistulae:['/epistulae/assets/art/predic-angelina-1884.jpg','#73476f66'],
  stilus:['/theoria/art/design/gallery/milicevic-beograd.jpg','#c2972566'],
  poesia:['/gens/art/ostrvo-ljubavi.jpg','#2f5c8e66'],
  acta:['/acta/art/paintings/zmaj-caricature-p25.webp','#25232199'],
  rhythmus:['/rhythmus/art/rista-vukanovic-guslar-1899.jpg','#b9621766'],
  fabula:['/gens/art/devojka-plavo.jpg','#20686566'],
  drama:['/theoria/art/design/gallery/jaksic-knez.jpg','#772a4266'],
  vita:['/gens/art/zetva.jpg','#58377966']
 };
 const interactive='a[href],button,input,select,textarea,label,summary,[role="button"],[role="link"],[contenteditable]:not([contenteditable="false"]),[data-action],.bookmark,.bookmark-button,.card-bookmark';
 const destinations=new WeakMap();
 const findPrimary=card=>{
  if(card.matches('a[href],button:not([disabled])'))return card;
  for(const selector of primarySelectors){const found=card.querySelector(selector);if(found)return found;}
  return null
 };
 const openInNewTab=a=>{
  if(!a?.matches('a[href]')||a.hasAttribute('download'))return;
  const href=a.getAttribute('href');let u;
  try{u=new URL(href,location.href)}catch{return}
  if(!/^https?:$/.test(u.protocol))return;
  if((u.origin===location.origin&&(worksRoute.test(u.hash)||section==='korpus'))||a.target==='_blank'){
   a.target='_blank';const rel=new Set((a.rel||'').split(/\s+/).filter(Boolean));rel.add('noopener');a.rel=[...rel].join(' ');
  }
 };
 const artPseudo=(el)=>{if(!el)return false;const c=getComputedStyle(el,'::before');return c.content!=='none'&&c.display!=='none'&&/url\(/i.test(c.backgroundImage)};
 const artChildren=card=>[...card.querySelectorAll(':scope > .sl-card-art,:scope > .edition-card-art,:scope > .card-art,:scope > .pcrop:not(.portrait):not(.unavailable),:scope > a > .sl-card-art')];
 const paddingTop=card=>Math.max(0,parseFloat(getComputedStyle(card).paddingTop)||0);
 function chooseArt(target){
  let dest=section;
  if(section==='korpus'){try{dest=new URL(target.href,location.href).pathname.split('/').filter(Boolean)[0]||'theoria'}catch{dest='theoria'}}
  const [src,tint]=art[dest]||art.theoria;
  return 'linear-gradient('+tint+','+tint+'),url("'+src+'")'
 }
 // Replace only ornamental strips and leave portraits and substantive graphics intact.
 function decorate(card,target,navigable){
  const children=artChildren(card),native=children[0],pseudo=artPseudo(card);
  const body=card.querySelector(':scope > .vbody'),bodyPseudo=artPseudo(body);
  const bodyIsTop=body&&card.firstElementChild===body;
  if(!navigable&&!native&&!pseudo&&!bodyPseudo&&!card.dataset.slAvailability)return false;
  const pad=paddingTop(card);
  card.classList.add(navigable?'sl-card-frame':'sl-decorative-frame');
  card.style.setProperty('--sl-uniform-art',chooseArt(target));card.style.setProperty('--sl-art-position','50%');
  if(pseudo){card.classList.add('sl-pseudo-strip');children.forEach(x=>x.remove());if(bodyPseudo)body.classList.add('sl-art-disabled');return true}
  if(native){native.classList.add('sl-native-strip');native.setAttribute('aria-hidden','true');for(const extra of children.slice(1))extra.remove();if(native.parentElement!==card)card.prepend(native);if(bodyPseudo)body.classList.add('sl-art-disabled');return true}
  if(bodyPseudo&&bodyIsTop){body.classList.add('sl-pseudo-strip');return true}
  if(bodyPseudo)body.classList.add('sl-art-disabled');
  const strip=document.createElement('div');strip.className='sl-generated-strip';strip.setAttribute('aria-hidden','true');
  card.style.setProperty('--sl-pad-top',(pad+14)+'px');card.classList.add('sl-added-strip');card.prepend(strip);return true
 }
 const statusLabels={
  bibliographic:['Само библиографски запис · текст није доступан','Samo bibliografski zapis · tekst nije dostupan','Bibliographic record only · text unavailable'],
  external:['Текст није на сајту · спољни извор','Tekst nije na sajtu · spoljni izvor','Text not hosted here · external source'],
  partial:['На сајту је само део текста','Na sajtu je samo deo teksta','Only part of the text is hosted here'],
  lost:['Изгубљено дело · нема текста','Izgubljeno delo · nema teksta','Lost work · no text']
 };
 function availability(card){
  if(card.dataset.slAvailability)return card.dataset.slAvailability;
  // Use the existing dedicated status element, never matches in titles, author names or excerpts.
  const mark={theoria:'.phil-status-tag',gens:'.gens-philology-tags>span:first-child',stilus:'.stilus-text-status'}[section];
  if(!mark)return '';
  for(const node of card.querySelectorAll(mark)){
   const val=node.textContent.trim();
   if(/^(Само библиографски запис|Samo bibliografski zapis|Bibliographic record only)(?:$| ·)/i.test(val))return 'bibliographic';
   if(/^(Само спољни извор|Samo spoljni izvor|External source only)(?:$| ·)/i.test(val))return 'external';
  }
  return ''
 }
 function availabilityNote(card){
  const value=availability(card),labels=statusLabels[value];
  if(!labels)return;
  const lang=document.documentElement.lang.toLowerCase();
  const label=labels[lang==='en'?2:lang.includes('lat')||lang==='la'?1:0];
  card.classList.add('sl-'+value+'-record');
  const host=card.querySelector(':scope > .edition-card-copy,:scope > .pbody,:scope > .vbody,:scope > a > .inner,:scope > .record-footer')||card;
  let note=card.querySelector('.sl-availability-note');
  if(!note){note=document.createElement('span');note.className='sl-availability-note';host.append(note)}
  if(note.textContent!==label)note.textContent=label;
 }
 function refresh(){
  for(const card of document.querySelectorAll(records)){
   availabilityNote(card);if(card.dataset.slRecord==='7')continue;
   const target=findPrimary(card);if(!target){if(card.dataset.slAvailability){card.dataset.slRecord='7';decorate(card,null,false);}continue;}
   card.dataset.slRecord='7';destinations.set(card,target);
   decorate(card,target,true);target.classList.add('sl-primary');
   if(target!==card){const ps=getComputedStyle(target,'::after');if(ps.position==='absolute'&&ps.top==='0px'&&ps.left==='0px'&&ps.right==='0px'&&ps.bottom==='0px')target.classList.add('sl-overlay-disabled')}
   openInNewTab(target);for(const nested of card.querySelectorAll('a[href]'))openInNewTab(nested);
  }
  for(const card of document.querySelectorAll(decor)){
   if(card.dataset.slDecor==='7'||card.dataset.slRecord==='7')continue;card.dataset.slDecor='7';decorate(card,null,false);
  }
 }
 let frame=0;function queue(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;refresh()})}
 document.addEventListener('click',ev=>{
  const card=ev.target.closest('.sl-card-frame');if(!card||ev.defaultPrevented||card.hasAttribute('data-passage-card'))return;
  const target=destinations.get(card);if(!target||target===card||ev.target.closest(interactive))return;
  if(window.getSelection&&!window.getSelection().isCollapsed)return;
  if(ev.button!==0)return;
  target.click();
 });
 // Focus reaches the original semantic title or button; no duplicate fake tab stop.
 new MutationObserver(queue).observe(document.body,{subtree:true,childList:true});new MutationObserver(queue).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});refresh()
})();
