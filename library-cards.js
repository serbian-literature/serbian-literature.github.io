'use strict';
(()=>{
 const section=location.pathname.split('/')[1];
 if(!section||section==='poesia')return;
 const assets=['petrovic-breza','petrovic-put','petrovic-kosutnjak','petrovic-suncobran','murat-proljece','ivanovic-vinogradar','sumanovic-pastirica','petrovic-ostrvo'];
 const titles=['Nadežda Petrović · Breza','Nadežda Petrović · Put','Nadežda Petrović · Košutnjak','Nadežda Petrović · Suncobran','Marko Murat · Proljeće','Katarina Ivanović · Vinogradar','Sava Šumanović · Pastirica','Nadežda Petrović · Ostrvo ljubavi'];
 const variants={
  theoria:'.grid > .card,.timeline-events > .card',
  gens:'.work-card-shell > a.card,a.entity-card',
  epistulae:'a.letter-card',
  acta:'a.card.link',
  stilus:'.work-card',
  fabula:'.row:has(h3)',
  drama:'.row:has(h3)',
  vita:'.vcard:has(.vbody),.spot'
 };
 const selector=variants[section];if(!selector)return;
 const root=document.querySelector('main');if(!root)return;
 function refresh(){
  for(const card of root.querySelectorAll(selector)){
   if(card.dataset.slArt)continue;card.dataset.slArt='1';
   if(card.querySelector('img,svg,.pic,.portrait,.person-card')||card.matches('.stat,.about-card'))continue;
   const target=card.matches('a[href]')?card:card.querySelector('h3 a[href],a[href]');
   if(!target||!card.querySelector('h3'))continue;
   const h=[...target.getAttribute('href')].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);
   const fig=document.createElement('div');fig.className='sl-card-art';fig.setAttribute('aria-hidden','true');
   const img=document.createElement('img');img.alt='';img.loading='lazy';img.decoding='async';img.src='/theoria/art/design/gallery/'+assets[h%assets.length]+'.jpg';img.title=titles[h%assets.length];img.style.objectPosition='50% '+(25+h%51)+'%';fig.append(img);
   if(section==='theoria'){target.prepend(fig)}else card.prepend(fig);
   card.classList.add('sl-illustrated');if(!card.matches('a')&&section!=='vita')target.classList.add('sl-card-click');
   if(section==='epistulae')card.querySelector('.open')?.remove();
  }
 }
 let frame=0;function queue(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;refresh()})}
 new MutationObserver(queue).observe(root,{subtree:true,childList:true});refresh()
})();
