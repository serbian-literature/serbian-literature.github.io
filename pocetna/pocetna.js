'use strict';
/* Једанаест слика, један хоризонт. */
(()=>{
const IDS=['acta','drama','epistulae','fabula','gens','mediaevalia','poesia','rhythmus','stilus','theoria','vita'],N=IDS.length;
const M=window.PANO_META,C=window.PANO_CREDITS;
const GROUPS=[['gens','poesia','rhythmus'],['fabula','theoria','vita'],['acta','epistulae','mediaevalia','vita'],['rhythmus','stilus']];
const SHADE={acta:'53,52,50',drama:'119,37,59',epistulae:'101,63,88',fabula:'32,104,101',gens:'130,56,48',mediaevalia:'121,83,49',rhythmus:'135,63,22',poesia:'48,73,106',stilus:'116,82,26',theoria:'56,84,60',vita:'82,80,140'};
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const main=$('main'),pano=$('.pano'),stage=$('.stage'),cv=$('canvas',stage),cx=cv.getContext('2d'),cover=$('.cover'),story=$('.story'),corpus=$('#corpus-story'),chapter=$('.chapter'),projects=$('.projects'),cards=IDS.map(k=>$('.card[href^="/'+k+'/"]')),folio=$('.folio'),creditLink=$('.folio a'),after=$('#global-search-section');
const calm=matchMedia('(prefers-reduced-motion:reduce)'),small=matchMedia('(max-width:900px)'),hover=matchMedia('(hover:hover) and (pointer:fine)');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out=t=>1-Math.pow(1-t,4);
const tr=c=>{const l=document.documentElement.lang;return l==='en'?c[1]:l==='sr-Latn'&&typeof lat==='function'?lat(c[0]):c[0]};
let W=0,H=0,dpr=1,S=[],T=[],ic=104,phone=false,arts=[];
const imgs=IDS.map(k=>{const lo=new Image;lo.src='data:image/webp;base64,'+M[k].l;return{lo,hi:null,on:0,seen:0}});
const hov=new Float32Array(N),pan=new Float32Array(N);let ptr=null,hot=-1,focus=-1,idle=-1,px=0,lastMove=-1e9,start=0,g=0,dirty=true,running=false,last=0,shownCredit=-2,geo=[];

function loadAll(){const suf=innerWidth*Math.min(devicePixelRatio,2)<1100?'-s':'';let i=0;const order=[5,4,6,3,7,2,8,1,9,0,10];
 const next=()=>{if(i>=order.length)return;const n=order[i++],im=new Image;im.decoding='async';im.src='/pocetna/'+IDS[n]+suf+'.webp';im.decode().then(()=>{imgs[n].hi=im;imgs[n].on=performance.now();wake()}).catch(()=>{}).finally(next)};next();next();next()}

function fit(){const h=$('h1',cover),wide=el=>{const r=document.createRange();r.selectNodeContents(el);return r.getBoundingClientRect().width};h.style.fontSize='100px';
 const low=small.matches&&H<430&&innerWidth>innerHeight,w=small.matches&&!low?Math.max(...$$('span',h).map(wide)):wide(h),av=cover.clientWidth-2*parseFloat(getComputedStyle(cover).paddingLeft);h.style.fontSize=Math.min(av/w*99.5,H*(low?.2:small.matches?.135:.225))+'px'}
/* every state: where the horizon is, how wide and how tall each picture stands on it */
function measure(){
 if(pano.hidden)return;
 phone=small.matches;const r=stage.getBoundingClientRect();W=document.documentElement.clientWidth;H=stage.clientHeight;fit();
 dpr=Math.min(devicePixelRatio||1,phone?2:1.75);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
 const hs=IDS.map(k=>M[k].h),up=Math.max(...hs),dn=Math.max(...hs.map(h=>1-h));
 const low=phone&&H<430&&innerWidth>innerHeight;ic=low?clamp(H*.19,50,72):phone?clamp(Math.min(W*.2,H*.125),54,92):clamp(Math.min(W*.075,H*.14),78,124);stage.style.setProperty('--ic',ic+'px');
 const uneven=[1,.78,1.34,.92,1.3,1.06,1.16,.84,.96,1.22,1.02],gap=phone?3:Math.max(5,W*.0052);
 const base=(L,A,w,o={})=>Object.assign({L,gap,up:hs.map(h=>h*A),dn:hs.map(h=>(1-h)*A),w,shade:0,boost:0},o);
 S=[];
 {const ch=cover.offsetHeight,top=phone?26:30,pad=phone?22:clamp(H*.03,14,30),A=Math.max(low?60:120,(H-top-pad-ch-(phone?22:clamp(H*.035,16,34)))/(up+dn));const L=top+up*A;cover.style.top=L+dn*A+pad+'px';S.push(base(L,A,uneven,{boost:phone?2.6:1.9}))}
 {const th=story.offsetHeight,free=H-th,d=phone?clamp(free*.17,26,90):H*.155,u=phone?clamp(free*.24,46,130):H*.2,L=(phone?30:H*.085)+u;story.style.top=L+d+Math.max(24,(H-L-d-th)*.42)+'px';const s=base(L,1,uneven.map(()=>1),{boost:1.4});s.up=hs.map(()=>u);s.dn=hs.map(()=>d);S.push(s)}
 arts=$$('.corpus-group',corpus);
 GROUPS.forEach((G,n)=>{const cap=arts[n]&&arts[n].lastElementChild,th=cap?cap.offsetHeight:150,hd0=corpus.firstElementChild,top=low?50:phone?(H<580?66:78):Math.max(clamp(H*.115,64,100),hd0.offsetTop+hd0.offsetHeight+26),closed=phone?4:Math.max(7,W*.0062);
  const hu=Math.max(...G.map(k=>M[k].h)),hd=Math.max(...G.map(k=>1-M[k].h)),A=Math.max(low?80:phone?104:140,Math.min((H-top-th-ic*.62-(low?10:phone?16:clamp(H*.045,18,42)))/(hu+hd),phone?W*1.05:H*.62)),L=top+hu*A,maxd=hd*A;
  if(arts[n])arts[n].style.setProperty('--cap',L+maxd+ic*(phone?.62:.6)+'px');
  const openW=(W-(N-G.length)*closed)/G.length,s=base(L,A,IDS.map(k=>G.includes(k)?openW/W:closed/W),{boost:0,open:G});
  IDS.forEach((k,i)=>{if(!G.includes(k)){s.up[i]=Math.min(s.up[i]*.86,hu*A);s.dn[i]=Math.min(s.dn[i]*.86,hd*A)}});S.push(s)});
 if(!phone){const top=clamp(H*.15,84,128),L=top+(H-top)*.44,s=base(L,1,IDS.map(()=>1),{boost:2.1,shade:1});s.up=hs.map(()=>L-top);s.dn=hs.map(()=>H-L);S.push(s)}
 for(const s of S)s.C=s.L-Math.max(...(s.open?s.open.map(k=>s.up[IDS.indexOf(k)]):s.up));
 T=[0,1.1,2.2,3.15,4.1,5.05,6.25].slice(0,S.length);
 pano.style.setProperty('--track',Math.round((T[T.length-1]+(phone?.35:.75))*H+H)+'px');
 const y0=pano.offsetTop;$('#story').style.top=T[1]*H+'px';const mc=$('#collections');if(phone)main.insertBefore(mc,chapter);else pano.append(mc);mc.style.top=phone?'auto':T[T.length-1]*H+80+'px';mc.style.position=phone?'relative':'absolute';mc.style.display='block';
 const avg=W/N;stage.style.setProperty('--ow',avg*(1+2.1)*N/(N+2.1)+'px');
 dirty=true;wake();
}
function place(){
 const inStage=!small.matches;main.classList.toggle('bands',!inStage);
 if(inStage){if(chapter.parentNode!==stage)stage.append(chapter,projects)}
 else if(chapter.parentNode!==main){main.insertBefore(chapter,after);main.insertBefore(projects,after);for(const c of cards)c.removeAttribute('style')}
 if(!document.body.classList.contains('reading'))chapter.hidden=projects.hidden=false;
}
function at(u){ // scroll in screens → fractional state
 let i=0;while(i<T.length-1&&u>=T[i+1])i++;if(i>=T.length-1)return T.length-1;
 const f=(u-T[i])/(T[i+1]-T[i]);return i+ease(clamp((f-.24)/.56));
}
function compose(t,now){
 const i=Math.min(Math.floor(t),S.length-1),j=Math.min(i+1,S.length-1),f=t-i,a=S[i],b=S[j],tn=calm.matches?0:4*f*(1-f)*(i%2?-1:1),q={i,j,f,tn,L:mix(a.L,b.L,f),C:mix(a.C,b.C,f),shade:mix(a.shade,b.shade,f)};
 const gap=mix(a.gap,b.gap,f),cae=gap*2.4,sa=a.w.reduce((x,y)=>x+y),sb=b.w.reduce((x,y)=>x+y),avail=W-gap*(N-2)-cae,ws=[];let sum=0;
 for(let n=0;n<N;n++){const bo=mix(a.boost*(sa/N),b.boost*(sb/N),f)/mix(sa,sb,f),w=mix(a.w[n]/sa,b.w[n]/sb,f)+hov[n]*bo;ws.push(w);sum+=w}
 let x=0;q.s=ws.map((w,n)=>{const r={x,w:w/sum*avail,u:mix(a.up[n],b.up[n],f),d:mix(a.dn[n],b.dn[n],f)};x+=r.w+(n===3?cae:gap);return r});return q;
}
function wake(){dirty=true;if(!running){running=true;last=performance.now();requestAnimationFrame(frame)}}
function frame(now){
 if(pano.hidden){running=false;return}
 const dt=Math.min(50,Math.max(0,now-last));last=now;let busy=false;
 if(!start)start=now;
 const target=clamp((scrollY-pano.offsetTop+(phone?0:0))/H,0,99),k=calm.matches?1:1-Math.exp(-dt/95);
 if(Math.abs(target-g)>.0004){g=mix(g,target,k);busy=true}else g=target;
 const t=at(g),near=Math.round(t),st=S[near],visible=scrollY<pano.offsetTop+pano.offsetHeight;
 // who is being looked at
 if(ptr)hot=strip(ptr);let want=focus>=0?focus:hot;
 if(want<0&&!calm.matches&&visible&&now-lastMove>2600&&now-start>2600&&Math.abs(t-near)<.05){const set=st.open?st.open.map(x=>IDS.indexOf(x)):near<2?IDS.map((_,i)=>i):[];if(set.length){const n=set[Math.floor(now/3400)%set.length];want=n;idle=n;busy=true}else idle=-1}else if(want>=0)idle=-1;
 for(let n=0;n<N;n++){const w=n===want?1:0,d=w-hov[n];if(Math.abs(d)>.002){hov[n]+=d*(calm.matches?1:1-Math.exp(-dt/(idle>=0?420:170)));busy=true}else hov[n]=w}
 const q=compose(t,now);geo=q;
 if(visible&&!document.body.classList.contains('reading')){
  // paint
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);cx.imageSmoothingQuality='high';
  const lineP=calm.matches?1:out(clamp((now-start)/1300)),L=q.L;if(lineP<1)busy=true;
  q.s.forEach((s,n)=>{
   const im=imgs[n],m=M[IDS[n]],reach=(s.x+s.w*.5)/W;
   if(!im.seen&&lineP>=reach*.92){im.seen=now}
   const gr=calm.matches?1:im.seen?out(clamp((now-im.seen)/1150)):0;if(gr<1)busy=true;if(!gr)return;
   const u=s.u*gr,d=s.d*gr,sc=Math.max(s.u/(m.h),s.d/(1-m.h),s.w/m.a)*(1+hov[n]*.045); // painted height
   const pw=sc*m.a,tp=n===want&&hot===n?clamp((px-s.x)/s.w)-.5:0;pan[n]+=(tp-pan[n])*(1-Math.exp(-dt/260));if(Math.abs(tp-pan[n])>.003)busy=true;
   const cxp=clamp(m.f*pw+pan[n]*Math.min(s.w*.5,pw*.12),s.w/2,pw-s.w/2);
   const X=s.x-(cxp-s.w/2),Y=L-m.h*sc;
   const lean=q.tn*(phone?.1:.2)*(1-Math.abs(s.x+s.w/2-W/2)/W*.7),tx=lean*u,bx=-lean*d*.8,nar=Math.abs(q.tn)*Math.min(s.w*.1,16);
   cx.save();if(Math.abs(q.tn)<.004){cx.beginPath();cx.rect(s.x,L-u,s.w,u+d);cx.clip()}else{cx.beginPath();cx.moveTo(s.x+tx+nar,L-u);cx.lineTo(s.x+s.w+tx-nar*.2,L-u+Math.abs(tx)*.06);cx.lineTo(s.x+s.w+bx,L+d);cx.lineTo(s.x+bx+nar*.4,L+d-Math.abs(bx)*.06);cx.closePath();cx.strokeStyle=`rgba(35,29,23,${.75*Math.abs(q.tn)})`;cx.lineWidth=1.6;cx.stroke();cx.clip();cx.transform(1,0,-lean*.92,1,lean*.92*L,0)}
   const fade=im.hi?clamp((now-im.on)/500):0;if(im.hi&&fade<1)busy=true;
   if(fade<1&&im.lo.complete&&im.lo.naturalWidth)cx.drawImage(im.lo,X,Y,pw,sc);
   if(fade>0){cx.globalAlpha=fade;cx.drawImage(im.hi,X,Y,pw,sc);cx.globalAlpha=1}
   if(q.shade>0){const c=SHADE[IDS[n]],top=L+s.d*(.34-.3*hov[n]),gd=cx.createLinearGradient(0,top,0,L+s.d);gd.addColorStop(0,`rgba(${c},0)`);gd.addColorStop(.42+.1*(1-hov[n]),`rgba(${c},${.82*q.shade})`);gd.addColorStop(1,`rgba(${c},${.97*q.shade})`);cx.fillStyle=gd;cx.fillRect(s.x,top,s.w,L+s.d-top+1)}
   cx.restore();
  });
  cx.fillStyle='#c4401f';cx.fillRect(0,Math.round((L-.75)*dpr)/dpr,W*lineP,1.5);
  if(q.f>.01&&q.f<.99&&!calm.matches){const mid=n=>{const o=S[n].open;if(!o)return[W*.5,W*(n===1?.36:.5)];const xs=o.map(k=>q.s[IDS.indexOf(k)]);return[(xs[0].x+xs[xs.length-1].x+xs[xs.length-1].w)/2,(xs[xs.length-1].x+xs[xs.length-1].w-xs[0].x)/2]},A=mid(q.i),B=mid(q.j),e=ease(q.f),k=Math.sin(Math.PI*q.f),c=mix(A[0],B[0],e),w=mix(A[1],B[1],e)*(1-.72*k);cx.fillRect(c-w,L-.75-1.1*k,w*2,1.5+2.2*k)}
  if(want>=0&&hov[want]>.05&&near!==1){const s=q.s[want],top=L-s.u;if(top-q.C>3){cx.fillStyle='rgba(106,93,77,'+.7*hov[want]+')';cx.fillRect(Math.round(s.x+2),q.C-6,1,top-q.C+6)}}
  texts(t,q);credits(want,q,near);
 }
 document.documentElement.style.setProperty('--p',clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
 if(busy||dirty){dirty=false;requestAnimationFrame(frame)}else running=false;
}
function layer(el,v,y){el.classList.toggle('off',v<.02);el.style.opacity=v;el.style.transform=`translate3d(0,${y.toFixed(1)}px,0)`}
function texts(t,q){
 const v=k=>clamp(1.35-Math.abs(t-k)*2.9);
 layer(cover,v(0),-t*90);layer(story,v(1),(1-t)*50);
 const gv=clamp(1.35-(t<2?2-t:t>5?t-5:0)*2.9);corpus.classList.toggle('off',gv<.02);corpus.firstElementChild.style.opacity=gv;
 arts.forEach((a,n)=>{const o=v(n+2);a.classList.toggle('on',o>.02);if(o<=.02)return;a.style.opacity=o;a.lastElementChild.style.transform=`translate3d(0,${((n+2-t)*46).toFixed(1)}px,0)`;
  for(const l of $$('.purpose-letter',a)){const i=IDS.indexOf(l.dataset.purpose),s=q.s[i];l.style.translate=`${clamp(s.x+s.w/2-ic/2,phone?9:4,W-ic-(phone?9:4)).toFixed(1)}px ${(q.L+s.d-ic*.62).toFixed(1)}px`}});
 if(!phone){const o=v(6);layer(chapter,o,(6-t)*30);projects.classList.toggle('off',o<.02);projects.style.opacity=o;if(o>.02)q.s.forEach((s,n)=>{const c=cards[n],top=q.L-s.u;c.style.transform=`translate3d(${s.x.toFixed(2)}px,${top.toFixed(1)}px,0)`;c.style.width=s.w.toFixed(2)+'px';c.style.height=s.u+s.d+'px';c.style.setProperty('--ly',s.u+'px');c.classList.toggle('open',n===(focus>=0?focus:hot))})}
}
function credits(n,q,near){
 const ok=n>=0&&(near!==1)&&near<6&&(q.f<.12||q.f>.88)&&(!S[near].open||S[near].open.includes(IDS[n]));
 if(ok&&shownCredit!==n+document.documentElement.lang){shownCredit=n+document.documentElement.lang;creditLink.textContent=tr(C[IDS[n]]);creditLink.href=C[IDS[n]][2];folio.w=folio.offsetWidth}
 folio.style.opacity=ok?1:0;folio.style.pointerEvents=ok?'auto':'none';
 if(ok){const s=q.s[n];folio.style.transform=`translate3d(${clamp(s.x+2,phone?12:4,W-(folio.w||200)-12).toFixed(1)}px,${(q.C-23).toFixed(1)}px,0)`}
}
const strip=e=>{const r=stage.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;px=x;if(!geo.s)return -1;for(let n=0;n<N;n++){const s=geo.s[n];if(x>=s.x-3&&x<s.x+s.w+6&&y>geo.L-s.u-26&&y<geo.L+s.d+(geo.shade>.5?0:ic*.4))return n}return -1};
stage.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;lastMove=performance.now();ptr={clientX:e.clientX,clientY:e.clientY};hot=strip(e);const o=S[Math.round(at(g))];cv.style.cursor=o&&o.open&&hot>=0&&o.open.includes(IDS[hot])?'pointer':'';wake()});
stage.addEventListener('pointerleave',()=>{ptr=null;hot=-1;lastMove=performance.now();wake();setTimeout(wake,2700)});
stage.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;lastMove=performance.now();hot=strip(e);wake();setTimeout(()=>{hot=-1;wake()},2600)});
cv.addEventListener('click',e=>{const n=Math.round(at(g)),o=S[n];if(!o||!o.open)return;const i=strip(e);if(i>=0&&o.open.includes(IDS[i]))$$('.purpose-letter',arts[n-2]).find(l=>l.dataset.purpose===IDS[i])?.click()});
cards.forEach((c,n)=>{c.addEventListener('focus',()=>{if(c.matches(':focus-visible')){focus=n;if(!phone&&Math.round(at((scrollY-pano.offsetTop)/H))!==6)scrollTo({top:pano.offsetTop+T[6]*H+60});wake()}});c.addEventListener('blur',()=>{focus=-1;wake()})});
corpus.addEventListener('focusin',e=>{const a=e.target.closest('.corpus-group'),n=arts.indexOf(a);if(n>=0&&e.target.matches(':focus-visible')){focus=IDS.indexOf(e.target.dataset.purpose);if(Math.round(at((scrollY-pano.offsetTop)/H))!==n+2)scrollTo({top:pano.offsetTop+T[n+2]*H+20})}});corpus.addEventListener('focusout',()=>{focus=-1;wake()});
setInterval(()=>{if(!document.hidden&&!calm.matches&&scrollY<pano.offsetTop+pano.offsetHeight)wake()},1200);

/* bands for phones: the horizon of every picture sits at the same height */
function bands(){if(!small.matches)return;for(const b of $$('.band')){const r=b.getBoundingClientRect();if(r.bottom<-80||r.top>innerHeight+80)continue;const im=b.firstElementChild,m=M[im.dataset.k],w=r.width*1.18,h=w/m.a,p=calm.matches?.5:clamp(1-(r.top+r.height)/(innerHeight+r.height)),y=h>r.height?clamp(.6*r.height-m.h*h,r.height-h,0):0,z=h<r.height?r.height/h:1;im.style.transform=`translate3d(${(-(w*z-r.width)*mix(.12,.88,p)).toFixed(1)}px,${y.toFixed(1)}px,0) scale(${z})`;im.style.transformOrigin='0 0'}}

/* manuscripts: light finds the gold */
const lights=$$('.art[data-light]');
for(const a of lights){a.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=a.getBoundingClientRect();a.style.setProperty('--mx',(e.clientX-r.left)/r.width*100+'%');a.style.setProperty('--my',(e.clientY-r.top)/r.height*100+'%');a.classList.add('lit')});a.addEventListener('pointerleave',()=>a.classList.remove('lit'))}
$('.isa').addEventListener('pointerenter',()=>$('.isa').classList.add('lit'));
function leaves(){
 if(pano.hidden)return;
 const vh=innerHeight;
 for(const r of $$('.rule')){const y=r.getBoundingClientRect().top;if(y>-200&&y<vh+300)r.style.setProperty('--draw',calm.matches?1:Math.max(+r.style.getPropertyValue('--draw')||0,out(clamp((vh*.98-y)/(vh*.42)))))}
 const i=$('.isa').getBoundingClientRect();if(i.bottom>0&&i.top<vh)$('.isa').style.setProperty('--unroll',(calm.matches?1:clamp((vh*.72-i.top)/(vh*.62)))*100+'%');
 const b=$('.rad').getBoundingClientRect();if(b.bottom>0&&b.top<vh){const p=clamp((vh-b.top)/(vh+b.height)),ih=b.width/1126*632;$('.rad').style.setProperty('--slide',-(ih-b.height)*mix(.15,.85,p)+'px')}
 if(!hover.matches&&!calm.matches)for(const a of lights){const r=a.getBoundingClientRect(),p=(vh-r.top)/(vh+r.height);if(p>.12&&p<.95){a.classList.add('lit');a.style.setProperty('--mx',mix(-10,110,clamp((p-.2)/.6))+'%');a.style.setProperty('--my','45%')}else a.classList.remove('lit')}
}
if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const art=$('.art[data-light]',e.target)||e.target;e.target.classList.add('entered');art.classList.add('entered');
  if(art.dataset.light&&hover.matches&&!calm.matches){const a=art,t0=performance.now()+500;const run=n=>{const p=(n-t0)/2100;if(p>1){a.classList.remove('lit');return}if(p>0){a.classList.add('lit');a.style.setProperty('--mx',mix(0,100,p)+'%');a.style.setProperty('--my','55%')}requestAnimationFrame(run)};requestAnimationFrame(run)}}),{threshold:.12});for(const a of $$('.leaf .stand,.leaf .rise,#about .rad')){io.observe(a)}}
let q=false;const onScroll=()=>{wake();if(!q){q=true;requestAnimationFrame(()=>{q=false;leaves();bands()})}};
addEventListener('scroll',onScroll,{passive:true});
let lastW=0,lastH=0;const resize=()=>{if(phone&&innerWidth===lastW&&Math.abs(innerHeight-lastH)<140)return;lastW=innerWidth;lastH=innerHeight;place();measure();leaves();bands()};
addEventListener('resize',resize);small.addEventListener('change',resize);
new MutationObserver(()=>{const y=g;requestAnimationFrame(()=>{shownCredit=-2;measure();if(y>0&&y<T[T.length-1]+2){scrollTo({top:pano.offsetTop+y*H,behavior:'instant'});g=y}})}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
new MutationObserver(()=>{arts=$$('.corpus-group',corpus);measure()}).observe($('.corpus-groups'),{childList:true});
new MutationObserver(()=>{if(!pano.hidden){place();measure()}}).observe(pano,{attributes:true,attributeFilter:['hidden']});
pano.classList.add('pano-js');place();measure();loadAll();leaves();bands();
document.fonts?.ready.then(()=>{measure()});document.fonts?.load("700 100px Cormorant",'Српска књижевност').then(()=>{measure()}).catch(()=>{});document.fonts?.addEventListener?.('loadingdone',()=>measure());
if(['#story','#slike'].includes(location.hash))$('#story').scrollIntoView();else if(location.hash==='#collections')$('#collections').scrollIntoView();
if('ResizeObserver'in window){const mhObs=new ResizeObserver(es=>es.forEach(e=>{const h=e.target.offsetHeight;if(h)e.target.closest('.card').style.setProperty('--mh',h+6+'px')}));for(const k of cards)mhObs.observe($('.in',k))}
window.PANO={state:()=>({t:at(g),g,T,S,geo,H,W}),go:n=>scrollTo(0,pano.offsetTop+T[n]*H+(n?20:0)),busy:()=>running};
})();
