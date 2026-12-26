'use strict';
(()=>{
 const section=location.pathname.split('/')[1]||'';
 // Semantic cards only. Epistulae's dedicated letter rows intentionally retain their layout.
 const selectors={
  theoria:'.grid > .card,.timeline-events > .card,.writer-card,.publication-card,.category-group,.concept-card,.debate-item,.external-work-card,.search-result,.passage-card[data-passage-card]',
  gens:'.work-card-shell > a.card,a.entity-card,.person-card:has(.person-card-main),.research-type:has(h3 a[href],h4 a[href]),a.prose-evidence',
  epistulae:'.author-card:has(.author-card-link),.mention-card-shell:has(.mention-card),.search-result:has(h3 a[href])',
  stilus:'.work-card,.measure-card:has(h3 a[href]),.v2-mode-card',
  poesia:'a.pcard.poem-card,a.pcard.collection-card,a.pcard.collection-poem,a.pcard.poet-card',
  acta:'a.card.link,.record:has(.record-title),.card.person-tile:has(.person-card-title)',
  metrum:'a.analysis-card,button.analysis-card',
  fabula:'a.edition-card,.row:has(h3 a[href]),.row:has(h3):has(a.button[href])',
  drama:'a.edition-card,button.edition-card,.row:has(h3 a[href]),.row:has(h3):has(a.button[href]),.speech-card:has(.speech-heading a[href])',
  vita:'.vcard:has(.vbody),button.vcard.spot,a.vita-letter-card',
  korpus:'a.catalog-card'
 };
 const records=selectors[section];if(!records)return;
 const decor='.about-card,.project-data,.project-design.design-card,.collection-sources.design-card,.about-panel,.corpus-stat-card,.stat';
 const worksRoute=/^#(?:delo|pesma|pesnik|pesme\/|pisac|pismo|letter|author|zbirka|prilog|broj|saradnik|mesto|lik|pevac|kazivac|sakupljac|kratka-forma|pripovetka|pripovetke\/|poem|line|pojam|polemika|kategorija|publikacija)(?:\/|$)/i;
 const primarySelectors=['.writer-card-link','.person-card-main','.author-card-link','.person-card-title','.record-title','.phil-external-link','.openwork','.reference-passage','.passage-click-target','.speech-heading a[href]','.mention-card','h2>a[href]','h3 a[href]','h4 a[href]','.v2-primary[href]',':scope > a[href]',':scope > button[data-action]'];
 const fallbackArt={
  theoria:['/theoria/art/design/resnik-pigment.jpg','/theoria/art/design/babakaj-detail.jpg'],
  gens:['/gens/art/fragment-epic-court.jpg','/gens/art/fragment-epic-supper.jpg'],
  epistulae:['/epistulae/assets/art/teodorovic-dositej-1818.jpg','/epistulae/assets/art/predic-angelina-1884.jpg'],
  stilus:['/theoria/art/design/gallery/petrovic-suncobran.jpg','/theoria/art/design/gallery/ivanovic-vinogradar.jpg'],
  poesia:['/theoria/art/design/gallery/petrovic-put.jpg','/theoria/art/design/gallery/murat-proljece.jpg'],
  acta:['/acta/art/masthead.jpg','/acta/art/skg-1.jpg'],
  metrum:['/theoria/art/design/gallery/petrovic-suncobran.jpg'],
  fabula:['/gens/art/devojka-plavo.jpg'],
  drama:['/gens/art/guslar.jpg'],
  vita:['/gens/art/zetva.jpg']
 };
 const tints={theoria:'#254d3430',gens:'#912d2f26',epistulae:'#73476f20',acta:'#29252219',stilus:'#d7ac3b28',fabula:'#5d47322a',drama:'#772a4230',vita:'#58377924',poesia:'#2f5c8e24',metrum:'#b9621726'};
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
 function chooseArt(card,target){
  let dest=section,key=target?.getAttribute('href')||target?.dataset.poem||target?.dataset.character||card.textContent.slice(0,60);
  if(section==='korpus'){try{dest=new URL(target.href,location.href).pathname.split('/').filter(Boolean)[0]||'theoria'}catch{dest='theoria'}}
  if(dest==='gens'&&document.body.classList.contains('lyric'))return {src:'/gens/art/fragment-lyric-orchard.jpg',pos:48,tint:tints.gens};
  const choices=fallbackArt[dest]||fallbackArt.theoria;let hash=0;for(const c of key)hash=(hash*31+c.charCodeAt(0))>>>0;
  return {src:choices[hash%choices.length],pos:25+hash%51,tint:tints[dest]||''}
 }
 // Preserve an existing, genuine crop whenever one is already at the top.
 // Portraits and substantive thumbnails are never selected as native strips.
 function decorate(card,target,navigable){
  const children=artChildren(card),native=children[0],pseudo=artPseudo(card);
  const body=card.querySelector(':scope > .vbody'),bodyPseudo=artPseudo(body);
  const bodyIsTop=body&&card.firstElementChild===body;
  if(!navigable&&!native&&!pseudo&&!bodyPseudo)return false;
  const pad=paddingTop(card);
  card.classList.add(navigable?'sl-card-frame':'sl-decorative-frame');
  if(pseudo){card.classList.add('sl-pseudo-strip');children.forEach(x=>x.remove());if(bodyPseudo)body.classList.add('sl-art-disabled');return true}
  if(native){native.classList.add('sl-native-strip');for(const extra of children.slice(1))extra.remove();if(native.parentElement!==card)card.prepend(native);if(bodyPseudo)body.classList.add('sl-art-disabled');return true}
  if(bodyPseudo&&bodyIsTop){body.classList.add('sl-pseudo-strip');return true}
  // Artwork formerly placed under a portrait is moved to a single top-edge strip.
  let existing=null;if(bodyPseudo){existing=getComputedStyle(body,'::before');body.classList.add('sl-art-disabled')}
  const art=chooseArt(card,target),strip=document.createElement('div');
  strip.className='sl-generated-strip';strip.setAttribute('aria-hidden','true');
  strip.style.backgroundImage=existing?.backgroundImage||'url("'+art.src+'")';
  strip.style.setProperty('--sl-art-position',art.pos+'%');strip.style.setProperty('--sl-art-tint',art.tint);
  card.style.setProperty('--sl-pad-top',(pad+14)+'px');card.classList.add('sl-added-strip');card.prepend(strip);return true
 }
 function refresh(){
  for(const card of document.querySelectorAll(records)){
   if(card.dataset.slRecord==='6')continue;
   const target=findPrimary(card);if(!target)continue;
   card.dataset.slRecord='6';destinations.set(card,target);
   decorate(card,target,true);target.classList.add('sl-primary');
   if(target!==card){const ps=getComputedStyle(target,'::after');if(ps.position==='absolute'&&ps.top==='0px'&&ps.left==='0px'&&ps.right==='0px'&&ps.bottom==='0px')target.classList.add('sl-overlay-disabled')}
   openInNewTab(target);for(const nested of card.querySelectorAll('a[href]'))openInNewTab(nested);
  }
  for(const card of document.querySelectorAll(decor)){
   if(card.dataset.slDecor==='6'||card.dataset.slRecord==='6')continue;card.dataset.slDecor='6';decorate(card,null,false);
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
 new MutationObserver(queue).observe(document.body,{subtree:true,childList:true});refresh()
})();
