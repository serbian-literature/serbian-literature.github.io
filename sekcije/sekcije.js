'use strict';
/* Слика збирке стоји на црвеној линији; свака збирка је раставља и саставља на свој начин. */
(()=>{
const CW='https://commons.wikimedia.org/wiki/File:';
// t: колико се слика спушта кад је кадар широк; a: ширина/висина, h: где је хоризонт, f: средиште, d: исечци [x,y,ширина], c: слика и извор
const S={
acta:{a:2.6123,h:.4,f:.62,d:[[.80,.43,.2],[.30,.46,.2]],c:['Урош Предић · Изглед Београда, 1913.','Uroš Predić · View of Belgrade, 1913','Uro%C5%A1_Predi%C4%87_-_Izgled_Beograda_%28Panorama_Beograda%29%2C_Narodni_muzej_Srbije%2C_1913.jpg']},
drama:{a:1.595,h:.64,f:.5,d:[[.34,.52,.26],[.66,.24,.3]],c:['Ђорђе Крстић · Бабакај, 1892.','Đorđe Krstić · Babakaj, 1892','%C4%90.Krsti%C4%87_Babakaj_1892.jpg']},
epistulae:{a:1.5358,h:.44,f:.5,d:[[.24,.40,.26],[.76,.22,.3]],c:['Милан Миловановић · Цар Душанов мост на Вардару, 1907.','Milan Milovanović · Emperor Dušan’s Bridge on the Vardar, 1907','Milan_Milovanovi%C4%87_-_Du%C5%A1anov_most_%281907%29.jpg']},
fabula:{a:1.4045,h:.63,f:.6,d:[[.55,.5,.24],[.16,.42,.26]],c:['Надежда Петровић · Београдско предграђе, 1908.','Nadežda Petrović · Belgrade Suburb, 1908','Nade%C5%BEda_Petrovi%C4%87_-_Belgrade_Suburb_-_Google_Art_Project.jpg']},
gens:{a:1.4142,h:.415,t:.25,f:.55,d:[[.42,.33,.24],[.62,.42,.24]],c:['Урош Предић · Косовка девојка, 1919.','Uroš Predić · Kosovo Maiden, 1919','Kosovo_Maiden%2C_Uro%C5%A1_Predi%C4%87%2C_1919.jpg']},
mediaevalia:{a:1.3057,h:.446,f:.5,d:[[.24,.28,.24],[.78,.28,.24]],c:['Мирослављево јеванђеље, око 1180.','Miroslav Gospel, c. 1180','Miroslav%27s_Gospel_WDL2363.jpg']},
poesia:{a:1.8889,h:.37,b:.2,t:.01,f:.45,d:[[.34,.17,.2],[.78,.3,.26]],c:['Марко Мурат · Дах дубровачког прољећа, 1903.','Marko Murat · A Breath of Spring in Dubrovnik, 1903','Dah_dubrovackog_proleca.jpg']},
rhythmus:{a:1,h:.42,t:.5,f:.6,d:[[.42,.6,.3],[.3,.3,.4]],c:['Надежда Петровић · Жетва у Србији, 1904.','Nadežda Petrović · Harvest in Serbia, 1904','Nade%C5%BEda_Petrovi%C4%87_-_%C5%BDetva_u_Srbiji,_1904.jpg']},
stilus:{a:1.4481,h:.55,f:.5,d:[[.36,.28,.28],[.7,.7,.3]],c:['Надежда Петровић · Јесен у Лоншану, 1911.','Nadežda Petrović · Autumn in Longchamp, 1911','Nade%C5%BEda_Petrovi%C4%87_-_Jesen_u_Longchampu%2C_1911.jpg']},
theoria:{a:1.7102,h:.58,f:.5,d:[[.48,.3,.22],[.2,.6,.28]],c:['Ђорђе Крстић · Манастир Жича, 1881.','Đorđe Krstić · Žiča Monastery, 1881','%C4%90or%C4%91e_Krsti%C4%87_-_Manastir_%C5%BDi%C4%8Da,_1881.jpg']},
vita:{a:1.4358,h:.365,f:.58,d:[[.6,.42,.24],[.2,.25,.28]],c:['Милан Миловановић · На обали код Хиландара, 1907.','Milan Milovanović · On the Coast near Hilandar, 1907','Milan_Milovanovi%C4%87_-_On_the_Coast_of_Hilandar_%281907%29.jpg']},
sve:{a:2200/560,h:250/560,f:.5,d:[],c:null}
};
const GL={korpus:0,autori:3,istrazivanja:6,pretraga:9,tei:5,ngram:1,philology:7};
const seg=location.pathname.split('/').filter(Boolean)[0]||'',K=seg==='sve'?null:S[seg]?seg:seg in GL?'sve':null;if(!K)return;
const root=document.documentElement,A=S[K];root.classList.add('sk');root.dataset.sk=K;root.classList.add('sk-own');root.style.setProperty('--sk-art',`url(/sekcije/${K}.webp)`);
const calm=matchMedia('(prefers-reduced-motion:reduce)'),small=matchMedia('(max-width:760px)');
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out=t=>1-Math.pow(1-t,4);
const rnd=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)};

const stage=document.createElement('div');stage.className='sk-stage';stage.setAttribute('aria-hidden','true');
const cv=document.createElement('canvas'),cx=cv.getContext('2d');stage.append(cv);
const cr=document.createElement('p');cr.className='sk-credit';const ca=document.createElement('a');if(A.c)ca.href=CW+A.c[2];ca.target='_blank';ca.rel='noopener';ca.tabIndex=-1;cr.append(ca);if(A.c)stage.append(cr);
// латиница ради приказа ознаке слике
const CY='АБВГДЂЕЖЗИЈКЛЉМНЊОПРСТЋУФХЦЧЏШ',LA=['A','B','V','G','D','Đ','E','Ž','Z','I','J','K','L','Lj','M','N','Nj','O','P','R','S','T','Ć','U','F','H','C','Č','Dž','Š'];
const lat=s=>[...s].map(c=>{let i=CY.indexOf(c);if(i>=0)return LA[i];i=CY.toLowerCase().indexOf(c);return i>=0?LA[i].toLowerCase():c}).join('');
const label=()=>{if(!A.c)return;const l=root.lang||'';ca.textContent=l==='en'?A.c[1]:/lat/i.test(l)?lat(A.c[0]):A.c[0]};

let W=0,H=0,D=1,Z=0,img=null,gray=null,tiles=null,q=0,q0=0,p=0,L=0,sc=1,X=0,Y=0,on=false,run=false,last=0,t0=0;
const m={x:-1,y:-1,on:0,ax:0,ay:0,hot:false};
const im=new Image;im.decoding='async';im.src=`/sekcije/${K}${small.matches?'-s':''}.webp`;
im.decode().then(()=>{img=im;if(K==='acta'){gray=document.createElement('canvas');gray.width=im.width;gray.height=im.height;const g=gray.getContext('2d');g.filter='grayscale(1) contrast(1.12)';g.drawImage(im,0,0)}
 if(K==='stilus')sortTiles();t0=performance.now();wake()}).catch(()=>{});

const NX=34,NY=13,SC=25;let pal=null,TR=0;
function sortTiles(){const c=document.createElement('canvas');c.width=NX;c.height=NY;const g=c.getContext('2d',{willReadFrequently:true});const v=cover(1366,480);g.drawImage(img,-v.X/v.sc*img.width/A.a*0+0,0,img.width,img.height,0,0,NX,NY);let d;try{d=g.getImageData(0,0,NX,NY).data}catch{return}
 const l=[];for(let i=0;i<NX*NY;i++){const r=d[i*4],gg=d[i*4+1],b=d[i*4+2],mx=Math.max(r,gg,b),mn=Math.min(r,gg,b);let hu=0;if(mx!==mn){hu=mx===r?(gg-b)/(mx-mn):mx===gg?2+(b-r)/(mx-mn):4+(r-gg)/(mx-mn);hu=(hu*60+360)%360}l.push({i,k:Math.round(((hu+30)%360)/36)*1000+(r*.3+gg*.59+b*.11),v:[r,gg,b]})}
 const o=[...l].sort((a,b)=>a.k-b.k);tiles=[];o.forEach((e,n)=>{const cc=Math.floor(n/NY),rr=n%NY;tiles[e.i]={cx:cc,cy:rr,v:e.v}});pal=l.filter(e=>e.i%NX>=SC).sort((a,b)=>a.k-b.k).map(e=>e.v.map(x=>Math.round(clamp(x*1.12,0,255))))}
function cover(w,h){const hz=clamp(A.h,.38,.6),l=h*hz,z=K==='poesia'?1.11:K==='theoria'?1.09:1;let b=h<170&&A.b?A.b:A.h;const s0=w/A.a*z,wide=A.t!==undefined&&h/s0<.92;if(wide)b=(A.t*(s0-h)+l)/s0;const s=wide?s0:Math.max(l/b,(h-l)/(1-b),w/A.a)*z,pw=s*A.a,x=clamp(w/2-A.f*pw,w-pw,0);let y=l-b*s;if(K==='poesia')y=Math.min(0,Math.max(y,-.01*s));return{L:l,sc:s,X:x,Y:y}}
// исечак слике у координатама позорнице
function bit(x,y,w,h,dx=x,dy=y,dw=w,dh=h,src=img){if(w<=0||h<=0||dw<=0||dh<=0)return;const f=src.height/sc;let sx=(x-X)*f,sy=(y-Y)*f,sw=w*f,sh=h*f;if(sx<0){dx+=-sx/sw*dw;dw+=sx/sw*dw;sw+=sx;sx=0}if(sy<0){dy+=-sy/sh*dh;dh+=sy/sh*dh;sh+=sy;sy=0}if(sx+sw>src.width){const o=sx+sw-src.width;dw-=o/sw*dw;sw-=o}if(sy+sh>src.height){const o=sy+sh-src.height;dh-=o/sh*dh;sh-=o}if(sw>0&&sh>0)G.drawImage(src,sx,sy,sw,sh,dx,dy,dw,dh)}
const near=(x,r)=>m.on*Math.exp(-Math.pow((x-m.ax)/r,2));

const HIST=[.01,.04,.2,.95,1.65,5.14,3.96,23.21,2.19,43.81,6.46,8.39,1.21,.88,.5,1.16,.11,.04,.03,.02];
const act={
 // једанаест збирки на истој линији
 sve(k,t){const n=11,o=GL[seg],vis=small.matches?6:11,cw=W/vis;for(let i=0;i<vis;i++){const j=(i*4+o)%n,e=out(clamp((1-k)*2.1-i/vis*1.05)),nr=near((i+.5)*cw,cw*.8),st=(1-nr*.8)*(small.matches?.5:1),ru=st*.42*rnd(j*3.7+1),rd=st*.36*rnd(j*5.3+2),gp=small.matches?3:7,z=Math.max(cw/(img.width/n),H/img.height),sw=cw/z,sh=H/z,sx=j*img.width/n+(img.width/n-sw)/2,hy=img.height*A.h,sy=clamp(hy-L/z,0,img.height-sh)-nr*10/z,up=L*e*(1-ru),dn=(H-L)*e*(1-rd);
  cx.drawImage(img,sx,Math.max(0,sy+(L-up)/z),sw,(up+dn)/z,i*cw+gp/2,L-up,cw-gp,up+dn)}},
 // стуб новина: слика се прелама у ступце, а боја долази тамо где је поглед
 acta(k,t){const C=small.matches?3:6,B=small.matches?[.8,1,.9]:[.54,.54,.62,.78,1,.9],g=mix(0,9,k)+Z*(small.matches?6:11),cw=W/C,p2=new Path2D;for(let c=0;c<C;c++){let y=0,r=0;const HH=H*mix(1,B[c],Z)*(1+.05*near((c+.5)*cw,cw*.8)*Z*(B[c]<1?1:0));p2.rect(c*cw+g/2,0,cw-g,HH);while(y<HH){const h=H*(.2+.3*rnd(c*9+r)),e=k*(.5+rnd(c*5+r*3)),dy=(rnd(c*3+r*7)-.5)*H*.5*e,dx=(rnd(c+r*11)-.5)*W*.05*e;const hh=Math.min(h,HH-y);bit(c*cw+g/2,y,cw-g,hh,c*cw+g/2+dx,y+dy,cw-g,hh-mix(0,9,k),gray);y+=h;r++}}
  const a=m.on>.02?m.ax:W*(.6+.36*Math.sin(t/5200)),R=Math.min(W,H*1.5)*.36;if(k<.75){cx.save();cx.clip(p2);cx.globalAlpha=1-k/.75;mask(rad(a,m.on>.02?m.ay:H*.5,R*1.3),()=>bit(0,0,W,H));cx.restore()}},
 // завеса
 drama(k,t){cx.fillStyle='#0d0a0b';cx.fillRect(0,0,W,H);bit(0,0,W,H);cx.save();cx.globalCompositeOperation='screen';const x=m.on>.02?m.ax:W*(.42+.1*Math.sin(t/3100)),y=m.on>.02?m.ay:H*.42;mask(rad(x,y,H*.62,.95),()=>bit(0,0,W,H));cx.restore();if(Z>0){const g=cx.createLinearGradient(0,H*.4,0,H);g.addColorStop(0,'rgba(13,8,10,0)');g.addColorStop(1,`rgba(13,8,10,${.86*Z})`);cx.fillStyle=g;cx.fillRect(0,H*.4,W,H*.6)}
  const n=small.matches?9:16,half=W/2*Math.max(k*1.06,Z*(small.matches?.1:.13)*(1-.45*m.on));if(half>1)for(const s of [0,1])for(let i=0;i<n;i++){const w0=half/n,xx=s?W-half+i*w0:i*w0;const g=cx.createLinearGradient(xx,0,xx+w0,0);g.addColorStop(0,'#2b0912');g.addColorStop(.45+.1*Math.sin(t/900+i),'#8d2b44');g.addColorStop(1,'#2b0912');cx.globalAlpha=.86;cx.fillStyle=g;cx.fillRect(xx-.3,0,w0+.6,H);cx.globalAlpha=1}},
 // писмо се отвара
 epistulae(k,t){const sm=small.matches,draw=()=>{const a=k*1.28,y1=H*.31,y2=H*.68,c=Math.cos(a),s=Math.sin(a);bit(0,y1,W,y2-y1);fold(0,y1,y1,-1,c,s);fold(y2,H,y2,1,c,s);if(k<.96&&(k>.004||Z>0)){for(const y of [y1,y2]){const g=cx.createLinearGradient(0,y-26,0,y+26);g.addColorStop(0,'rgba(35,20,30,0)');g.addColorStop(.5,'rgba(35,20,30,.2)');g.addColorStop(.52,'rgba(255,250,240,.28)');g.addColorStop(1,'rgba(255,250,240,0)');cx.fillStyle=g;cx.fillRect(0,y-26,W,52);cx.fillStyle='rgba(35,29,23,.2)';cx.fillRect(0,y-.5,W,1)}}};
  if(Z<=0){draw();return}const tilt=m.on*(m.ax/W-.5)*.03,w=mix(W,sm?W*.86:Math.min(W*.5,H*1.12),Z),h=mix(H,H*.84,Z),mx=mix(W/2,sm?W*.5:Math.min(W*.96-w/2,Math.max(W*.71,TR-30+w/2)),Z),my=mix(L,H*(sm?.44:.43),Z),an=(-.045+tilt)*Z,pad=sm?7:12;
  local(w,h,mx+W*.012*Z,my+H*.02,.05*Z-tilt*.6,()=>{cx.globalAlpha=Z*(1-k);cx.fillStyle='#e6d6b6';cx.strokeStyle='rgba(35,29,23,.45)';cx.lineWidth=1;cx.fillRect(-pad,-pad,W+2*pad,H+2*pad);cx.strokeRect(-pad,-pad,W+2*pad,H+2*pad);cx.beginPath();cx.moveTo(-pad,-pad);cx.lineTo(W/2,H*.52);cx.lineTo(W+pad,-pad);cx.stroke();cx.globalAlpha=1});
  local(w,h,mx,my,an,()=>{if(k<.02){cx.shadowColor='rgba(50,30,20,.28)';cx.shadowBlur=26*D;cx.shadowOffsetY=10*D;cx.fillStyle='#fbf5e6';cx.fillRect(-pad*Z,-pad*Z,W+2*pad*Z,H+2*pad*Z);cx.shadowColor='transparent'}draw()})},
 // полица: листови постају књиге
 fabula(k,t){const n=small.matches?11:24;let sum=0;const w=[];for(let i=0;i<n;i++){const b=mix(mix(1,.5+1.25*rnd(i*3.3),Z),.45+1.5*rnd(i*3.3),k)*(1+(Z?1.1:2.2)*near((i+.5)/n*W,W*.055)*(1-k*.4));w.push(b);sum+=b}let x=0;for(let i=0;i<n;i++){const ww=w[i]/sum*W,nr=near(x+ww/2,W*.05),up=mix(L*mix(1,.5+.5*rnd(i*7.7+2),Z*(1-nr*.6)),L*(.42+.55*rnd(i*7.7)),k),dn=mix(H-L,(H-L)*(.16+.1*rnd(i)),k*(1-Z)),g=mix(Z*3,3,k)+nr*1.5,cs=mix((i+.5)/n*W,x+ww/2,Z);bit(cs-ww/2,L-up,ww,up+dn,x+g/2,L-up,ww-g,up+dn);if(k<.98){const gr=cx.createLinearGradient(x,0,x+ww,0);gr.addColorStop(0,`rgba(20,12,6,${.3*Math.max(k,Z)+.16*near(x+ww/2,W*.09)})`);gr.addColorStop(.22,`rgba(255,246,225,${.16*Z})`);gr.addColorStop(.45,'rgba(20,12,6,0)');gr.addColorStop(1,`rgba(20,12,6,${.22*Z})`);cx.fillStyle=gr;cx.fillRect(x+g/2,L-up,ww-g,up+dn);if(Z>0&&ww>26){cx.fillStyle=`rgba(244,236,218,${.5*Z*(1-k)})`;cx.fillRect(x+g/2,L-up+14,ww-g,1.5);cx.fillRect(x+g/2,L-up+20,ww-g,1.5);cx.fillRect(x+g/2,H-26,ww-g,1.5)}}x+=ww}},
 // глас путује кроз слику као кроз струну
 gens(k,t){const bw=mix(small.matches?5:7,small.matches?9:15,Z),n=Math.ceil(W/bw),w=W/n,A0=k*H*.34;for(let i=0;i<n;i++){const x=i*w,d=Math.abs(x-m.ax),pl=m.on*Math.exp(-d/(W*.16))*Math.sin(d/26-t/120)*13,dy=A0*Math.sin(x/W*9.4-t/700)*Math.sin(x/W*3.1+1)+pl*(1-Z)+2.2*(1-Z)*Math.sin(x/90-t/900);
  const u=x/W,env=.5+.5*Math.exp(-Math.pow((u-.52)/.3,2)),v=.74+.26*Math.abs(Math.sin(i*1.37+t/2600)*Math.sin(i*.41-t/3900)),am=clamp(mix(1,env*v+m.on*Math.exp(-d/(W*.07))*.5,Z),.12,1),h=H*(1-k*.42),g=k*2.2+Z*(small.matches?2:3.5),up=L*am*(h/H),dn=(H-L)*am*(h/H);bit(x+g/2,L-L*am,w-g+(g?0:.6),H*am,x+g/2,L-up+dy,w-g+(g?0:.6),up+dn)}},
 // свећа над рукописом
 mediaevalia(k,t){bit(0,0,W,H);cx.fillStyle=`rgba(24,13,5,${mix(.52,.86,k)})`;cx.fillRect(0,0,W,H);const x=m.on>.02?m.ax:W*(.5+.33*Math.sin(t/4300)),y=m.on>.02?m.ay:H*(.42+.1*Math.sin(t/2900)),R=H*mix(.95,.5,k)*(1+.02*Math.sin(t/90)+.015*Math.sin(t/37));mask(rad(x,y,R,1),()=>bit(0,0,W,H));cx.save();cx.globalCompositeOperation='soft-light';cx.fillStyle=rad(x,y,R*.8,1,'255,214,120');cx.fillRect(0,0,W,H);cx.restore();if(Z>0&&!small.matches&&W>899){const c=Math.max(12,parseFloat(getComputedStyle(stage).getPropertyValue('--sk-left'))-44||W*.06),y0=mix(H,H*.44,Z);cx.clearRect(c,y0,W-2*c,H-y0);cx.strokeStyle='#8a5a34';cx.lineWidth=1;cx.strokeRect(c-7,y0-7,W-2*c+14,H);cx.strokeStyle='#c4401f';cx.strokeRect(c+7,y0+7,W-2*c-14,H)}},
 // четрнаест стихова
 poesia(k){const n=14,sg0=Z*H*.024,h=(H-3*sg0)/n,R=[.92,.7,.86,.62,.98,.74,.8,.66,.9,.58,.78,.95,.7,.84],V=small.matches?[.97,.86,1,.82,.95,.88,1,.8,.93,.84,.98,.9,1,.86]:[.93,.82,.97,.78,1,.86,.94,.8,.9,.76,.88,.8,.92,.72];for(let i=0;i<n;i++){const o=sg0*((i>3)+(i>7)+(i>10)),y=i*h+o,nr=m.on*Math.exp(-Math.pow((y+h/2-m.ay)/(h*1.5),2)),sg=i%2?1:-1,e=io(clamp(k*1.5-(i/n)*.5)),rest=mix(1,V[i]+nr*.1*(1-V[i]),Z),ww=mix(W*rest,W*R[i]*.86,e),dx=mix(0,W*.05,e)+nr*sg*(m.ax/W-.5)*-70*(1-Z*.75),gp=Z*(small.matches?2:4);cx.save();cx.beginPath();cx.rect(0,0,Math.min(W,ww+dx+(Z<1&&e===0?70*(1-Z):0)),H);cx.clip();bit(-70,y,W+140,h-gp,dx-70,y+mix(0,h*.12,e),W+140,(h-gp)*mix(1,.76,e)+(gp?0:.6));cx.restore()}},
 // дужине стиха
 rhythmus(k){if(Z>0){// десетерац: дуг и кратак слог, 4 па 6
  const b=[],cz=W*.045*Z,g=(small.matches?4:9)*Z;let sum=0;for(let i=0;i<10;i++){const w=mix(1,i%2?.74:1.26,Z);b.push(w);sum+=w}let x=0;for(let i=0;i<10;i++){if(i===4)x+=cz;const w=b[i]/sum*(W-cz),nr=near(x+w/2,W*.05),e=io(clamp(k*1.4-i*.04)),t0=mix(0,i%2?.2:0,Z*(1-nr))*H,b0=mix(1,i%2?1:.86,Z*(1-nr))*H,sh=(i%2?1:-1)*e*H*.55;bit(x+g/2,t0,w-g+(g?0:.6),b0-t0,x+g/2,t0+sh,w-g+(g?0:.6),b0-t0);x+=w}return}
  const n=20,cw=W/n;for(let i=0;i<n;i++){const e=io(clamp(k*1.35-Math.abs(i-9.5)/20*.35)),b=HIST[i]/43.81,up=mix(L,Math.max(2,b*L*.92),e),dn=mix(H-L,0,e),g=mix(0,cw*.14,e)+near((i+.5)*cw,cw*1.3)*4,lift=near((i+.5)*cw,cw)*16*(1-e);bit(i*cw,L-up,cw,up+dn,i*cw+g/2,L-up-lift,cw-g+(g?0:.6),up+dn)}},
 // иста боја, исти рукопис
 stilus(k){if(!tiles){bit(0,0,W,H);return}const tw=W/NX,th=H/NY;let hv=null;if(m.on>.05&&k<.3){const c=clamp(Math.floor(m.ax/tw),0,NX-1),r=clamp(Math.floor(m.ay/th),0,NY-1);hv=tiles[r*NX+c].v}
  for(let i=0;i<NX*NY;i++){const c=i%NX,r=Math.floor(i/NX),T=tiles[i],e=io(clamp(k*1.7-rnd(i)*.7)),x=mix(c*tw,T.cx*tw,e),y=mix(r*th,T.cy*th,e),g=e>0&&e<1?1:0;let al=1;if(hv){const d=Math.abs(T.v[0]-hv[0])+Math.abs(T.v[1]-hv[1])+Math.abs(T.v[2]-hv[2]);al=mix(1,clamp(1.25-d/95,.13,1),m.on)}cx.globalAlpha=al;const z=c-NX*(small.matches?.62:.6)+3.4*(rnd(i*3.1)-.5);if(Z>.5&&z>0&&e<.02){const sorted=z>5&&pal,V=sorted?pal[(c-SC)*NY+r]||T.v:T.v;cx.fillStyle=`rgb(${V})`;const q=sorted?1.6:1;cx.fillRect(x+q,y+q,tw-2*q+.4,th-2*q+.4)}else bit(c*tw,r*th,tw+.5,th+.5,x+g,y+g,tw+.5-g,th+.5-g)}cx.globalAlpha=1},
 // теза и антитеза: две половине клизе по истој линији
 theoria(k,t){if(Z>0){const sm=small.matches,o=(sm?.1*W:Math.max(.44*W,Math.min(TR+26,W*.62)))*Z,j=(m.on*(m.ax/W-.5)*.05+(1-m.on)*.004*Math.sin(t/2600)+k*.6)*W;bit(-X>0?X:0,0,sc*A.a,L,(X<0?X:0)-j*.5,0,sc*A.a,L);cx.save();cx.beginPath();cx.rect(Math.max(0,o+j),L,W,H-L);cx.clip();bit(X,L,sc*A.a,H-L,X+(sm?o:W*.2*Z)+j,L,sc*A.a,H-L);cx.restore();return}
  const s=(m.on*(m.ax/W-.5)*.07+(1-m.on)*.006*Math.sin(t/2600)+k*.62)*W;bit(0,0,W,L,s,-k*H*.05,W,L);bit(0,L,W,H-L,-s,L+k*H*.05,W,H-L);if(s>0){bit(-Math.min(s,-X),0,Math.min(s,-X),L,s-Math.min(s,-X),-k*H*.05,Math.min(s,-X),L);const e=Math.min(s,X+sc*A.a-W);bit(W,L,e,H-L,W-s,L+k*H*.05,e,H-L)}else{const e=Math.min(-s,X+sc*A.a-W);bit(W,0,e,L,W+s,-k*H*.05,e,L);const f=Math.min(-s,-X);bit(-f,L,f,H-L,-s-f,L+k*H*.05,f,H-L)}},
 // живот као обала покрај које се плови
 vita(k,t){if(Z>0){const sm=small.matches,w=mix(W,W*(sm?.92:.6),Z),h=mix(H,H*.93,Z),mx=mix(W/2,W*(sm?.5:.715),Z),e1=out(clamp(1-k)),dr=(m.on*(m.ax/W-.5)*-.05+(1-m.on)*.02*Math.sin(t/5200))*w;cx.save();cx.beginPath();cx.ellipse(mx,H*.5,w/2*(.25+.75*e1),h/2*(.55+.45*e1),0,0,7);cx.save();cx.clip();local(w*1.12,h,mx+dr,H*.035+h*clamp(A.h,.38,.6),0,()=>bit(X,Y,sc*A.a,sc));cx.restore();cx.beginPath();cx.ellipse(mx,H*.5,w/2*(.25+.75*e1)+(sm?6:11),h/2*(.55+.45*e1)+(sm?5:9),0,0,7);cx.strokeStyle='#4f4a8c';cx.lineWidth=1.2;cx.stroke();cx.restore();return}const n=small.matches?4:9,z=W*.34,pan=z*(m.on*(m.ax/W)+(1-m.on)*(.5+.5*Math.sin(t/9000))),w=W/n,osc=sc,ox=X;sc=Math.max(sc,(W+z)/A.a);const oy=Y;Y=L-A.h*sc;X=-(sc*A.a-W-z)*A.f-pan;for(let i=0;i<n;i++){const e=clamp((1-k)*1.9-i/n*.9),u=out(e),g=mix(14,0,u);const hh=mix(.3,1,u),up=L*hh,dn=(H-L)*hh;bit(i*w,L-up,w+.6,up+dn,i*w+g/2,L-up,w+.6-g,up+dn)}sc=osc;X=ox;Y=oy}
};
// мирни облик: свака збирка држи слику у свом облику. Z је 1 на насловној, 0 на траци
function local(w,h,mx,my,an,fn){const o=[W,H,L,sc,X,Y];W=w;H=h;const v=cover(w,h);L=v.L;sc=v.sc;X=v.X;Y=v.Y;cx.save();cx.translate(mx,my);cx.rotate(an);cx.translate(-w/2,-L);fn();cx.restore();[W,H,L,sc,X,Y]=o}
function rad(x,y,r,a=1,c='255,255,255'){const g=cx.createRadialGradient(x,y,0,x,y,Math.max(1,r));g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(.45,`rgba(${c},${a*.55})`);g.addColorStop(1,`rgba(${c},0)`);return g}
let off=null,G=cx;function mask(g,draw){if(!off)off=document.createElement('canvas');if(off.width!==cv.width||off.height!==cv.height){off.width=cv.width;off.height=cv.height}const o=off.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,off.width,off.height);o.setTransform(D,0,0,D,0,0);G=o;draw();G=cx;o.globalCompositeOperation='destination-in';o.fillStyle=g;o.fillRect(0,0,W,H);o.globalCompositeOperation='source-over';cx.save();cx.setTransform(1,0,0,1,0,0);cx.drawImage(off,0,0);cx.restore()}
function fold(a,b,y,s,c,sn){const n=14,h=(b-a)/n;for(let i=0;i<n;i++){const u0=i/n,u1=(i+1)/n,f=u=>1-sn*.16*u,yy0=y+s*(b-a)*u0*c,yy1=y+s*(b-a)*u1*c,srcY=s<0?b-(i+1)*h:a+i*h,w=W*mix(1,f(u1),1);bit(0,srcY,W,h,(W-w)/2,Math.min(yy0,yy1),w,Math.abs(yy1-yy0)+.7)}if(sn>.01){cx.fillStyle=`rgba(35,20,10,${.2*sn})`;const e=y+s*(b-a)*c,w=W*(1-sn*.16);cx.beginPath();cx.moveTo(0,y);cx.lineTo(W,y);cx.lineTo((W+w)/2,e);cx.lineTo((W-w)/2,e);cx.fill()}}

// кадар: нагиње се док одлази, а исечци иду својом брзином
function draw(now){
 const home=root.classList.contains('sk-home'),r=stage.getBoundingClientRect();W=document.documentElement.clientWidth;H=r.height;if(H<1||!img)return;D=Math.min(devicePixelRatio||1,small.matches?2:1.6);
 const cw=Math.round(W*D),ch=Math.round(H*D);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
 const v=cover(W,H);L=v.L;sc=v.sc;X=v.X;Y=v.Y;cx.setTransform(D,0,0,D,0,0);cx.clearRect(0,0,W,H);Z=K==='sve'?0:clamp((H-225)/70);cx.imageSmoothingQuality='high';
 if(H<20){cx.fillStyle='#c4401f';cx.fillRect(0,H-1.5,W,1.5);bit(0,L-3,W,H-1.5,0,0,W,H-1.5);return}
 const k=calm.matches?0:Math.max(1-q,home?io(clamp(p*1.5-.12)):0),tl=calm.matches||!home?0:clamp(p*1.7),pad=small.matches?14:W*.05;
 const mx=m.on*(m.ax/W-.5),a=[[pad*tl*(1.15+mx*.6),H*.035*tl],[W-pad*tl*(1.15-mx*.6),H*.028*tl],[W-pad*tl*(.25+mx*.4),H],[pad*tl*(.25-mx*.4),H]];
 cx.save();if(tl>0){cx.beginPath();a.forEach((c,i)=>i?cx.lineTo(...c):cx.moveTo(...c));cx.closePath();cx.clip()}
 act[K](k,now);cx.restore();
 const fr=['acta','drama','mediaevalia','stilus'].includes(K)?tl:tl*Math.max(0,1-k*2.2);if(fr>.01){cx.strokeStyle=`rgba(35,29,23,${fr})`;cx.lineWidth=1.6;cx.beginPath();cx.moveTo(...a[3]);cx.lineTo(...a[0]);cx.lineTo(...a[1]);cx.lineTo(...a[2]);cx.stroke()}
 const lp=calm.matches?1:out(clamp((now-t0)/1300));cx.fillStyle='#c4401f';cx.fillRect(0,Math.round((L-.75)*D)/D,W*lp,1.5);
 if(home&&!calm.matches&&!small.matches&&tl>.02&&['poesia','fabula','gens','rhythmus','stilus'].includes(K))A.d.forEach((d,i)=>{const e=out(clamp(p*2.6-.18-i*.22)),w=W*.17,h=w*.62,x=i?W-w-W*.022:W*.018,y=mix(H*1.05,(i?H*.14:H*.3)-p*H*(i?.06:.12),e)+m.on*(m.ay/H-.5)*(i?-14:18),dx=m.on*(m.ax/W-.5)*(i?-26:22);if(e<=0)return;const sw=d[2]*img.width,sh=sw*.62,s=.022*(i?-1:1)*W*.17;cx.save();cx.beginPath();const q4=[[x+dx+s,y],[x+dx+w-s*.3,y+h*.02],[x+dx+w,y+h],[x+dx,y+h*.97]];q4.forEach((c,j)=>j?cx.lineTo(...c):cx.moveTo(...c));cx.closePath();cx.lineWidth=9;cx.strokeStyle='#f4ecda';cx.stroke();cx.save();cx.clip();cx.drawImage(img,clamp(d[0]*img.width-sw/2,0,img.width-sw),clamp(d[1]*img.height-sh/2,0,img.height-sh),sw,sh,x+dx-4,y-4,w+8,h+8);cx.restore();cx.lineWidth=1.6;cx.strokeStyle='#231d17';cx.stroke();cx.restore()});
}
const live=()=>['drama','acta','mediaevalia','gens','theoria','vita'].includes(K);
let idle=0,slow=false;
function frame(now){if(slow&&now-last<38){requestAnimationFrame(frame);return}const dt=Math.min(50,now-last);last=now;let busy=false;
 const vis=stage.getBoundingClientRect(),inview=vis.height>20?scrollY<vis.height*1.05:scrollY<vis.height+200;
 if(img){q0=clamp((now-t0-120)/1700);q=calm.matches?1:out(q0);if(q0<1)busy=true}
 const tp=vis.height>120?clamp(scrollY/vis.height):0,dp=tp-p;p=Math.abs(dp)<.0006?tp:p+dp*(1-Math.exp(-dt/90));if(p!==tp)busy=true;
 const f=1-Math.exp(-dt/140),w=m.hot?1:0;if(Math.abs(w-m.on)>.003){m.on+=(w-m.on)*f;busy=true}else m.on=w;if(m.on>.003&&(Math.abs(m.x-m.ax)+Math.abs(m.y-m.ay)>.3)){m.ax+=(m.x-m.ax)*f;m.ay+=(m.y-m.ay)*f;busy=true}
 if(Math.abs(vis.height-H)>.5){busy=true;low()}
 if(inview)draw(now);
 if(busy)idle=now;slow=!busy;
 if((busy||(live()&&now-idle<14000&&!calm.matches&&inview&&vis.height>120&&p<.7&&!document.hidden))&&inview||q0<1&&img)requestAnimationFrame(frame);else{run=false;slow=false}}
/* док збирка чека податке: заглавље и слика су већ ту, а тканица чека испод њих */
const low=()=>{if(!root.classList.contains('sl-wait'))return;const h=$('body>header'),b=Math.max(0,h?h.getBoundingClientRect().bottom:0,stage.getBoundingClientRect().bottom);root.style.setProperty('--sk-low',Math.round(Math.min(b,innerHeight-90))+'px')};
function wake(){low();idle=performance.now();slow=false;if(!run){run=true;last=performance.now();requestAnimationFrame(frame)}}
stage.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=stage.getBoundingClientRect();m.x=e.clientX-r.left;m.y=e.clientY-r.top;if(m.on<.02){m.ax=m.x;m.ay=m.y}m.hot=true;wake()});
stage.addEventListener('pointerleave',()=>{m.hot=false;wake()});
addEventListener('scroll',wake,{passive:true});addEventListener('resize',wake);document.addEventListener('visibilitychange',wake);stage.addEventListener('transitionend',wake);
if('ResizeObserver'in window)new ResizeObserver(wake).observe(stage);

/* где смо: насловна збирке, списак или текст */
const HERO='.hero,.df-hero,.section-hero,.vcover,.hero-row';let key='';
function where(){const main=$('main');if(!main)return;
 const h=$$(HERO,main).find(e=>{const t=$('h1',e);return t&&t.textContent.trim().toLowerCase()===K&&e.getClientRects().length});
 $$('.sk-hero',main).forEach(e=>e!==h&&e.classList.remove('sk-hero'));if(h)h.classList.add('sk-hero');
 const hash=decodeURIComponent(location.hash.slice(1)).split('?')[0],text=!h&&(hash.includes('/')&&!/^(o|about|o-projektu)\b/.test(hash)||!!$('.sl-reader-content,.reader,#reader',main));
 const home=!!h||(!hash&&K!=='sve'&&!$('h1',main));root.classList.toggle('sk-home',home);root.classList.toggle('sk-list',!home&&!text);root.classList.toggle('sk-text',!home&&text);
 const nk=hash.split('/').slice(0,2).join('/');if(key!==nk&&key!==''){main.classList.remove('sk-turn');void main.offsetWidth;main.classList.add('sk-turn')}key=nk||'.';
 const hd=$('h1',main);if(hd){const x=hd.getBoundingClientRect().left;if(x>0&&x<innerWidth/2)stage.style.setProperty('--sk-left',Math.round(x+(h?parseFloat(getComputedStyle(hd).fontSize)*.045:0))+'px')}
 TR=h&&hd&&!small.matches?hd.getBoundingClientRect().right:0;windows(main);main.classList.toggle('sk-many',$$(CARDS,main).length>150);wake()}
const CARDS='.sl-card-frame,.card.available,.card.unavailable,.home-genre,a.card,a.author,a.research-card,.study-card,a.pcard';
let cutN=0;const idleRun=window.requestIdleCallback||(f=>setTimeout(f,60));function windows(main){let did=0;for(const c of $$(CARDS,main))if(!c.classList.contains('sk-card')||!c.querySelector(':scope>.sk-win')){if(++did>90){idleRun(()=>windows(main));break}const w=document.createElement('i');w.className='sk-win';w.setAttribute('aria-hidden','true');
 if(K==='sve'){const n=c.dataset.section||(c.getAttribute('href')||'').split('/')[1];if(S[n]&&n!=='sve'){c.style.setProperty('--sk-art',`url(/sekcije/${n}${small.matches?'-s':''}.webp)`);c.dataset.skc=n}}
 const n=cutN++;w.style.setProperty('--sk-x',Math.round(8+84*rnd(n*1.7+3))+'%');w.style.setProperty('--sk-y',Math.round(14+62*rnd(n*2.9+8))+'%');c.classList.add('sk-card');c.prepend(w)}}
let pend=false;const later=()=>{if(!pend){pend=true;requestAnimationFrame(()=>{pend=false;where()})}};
function start(){const main=$('main');if(!main)return;stage.style.transition='none';setTimeout(()=>stage.style.transition='',900);main.parentNode.insertBefore(stage,main);const end=document.createElement('div');end.className='sk-end';end.setAttribute('aria-hidden','true');end.append(document.createElement('i'));end.style.setProperty('--sk-pos',A.f*100+'% '+A.h*100+'%');main.after(end);label();where();
 main.addEventListener('animationend',e=>{if(e.target===main)main.classList.remove('sk-turn')});
 new MutationObserver(ms=>{if(ms.some(x=>[...x.addedNodes].some(n=>n.nodeType===1&&!n.classList.contains('sk-win'))))later()}).observe(main,{childList:true,subtree:true});
 new MutationObserver(()=>{label();later()}).observe(root,{attributes:true,attributeFilter:['lang']});
 addEventListener('hashchange',later);wake()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
/* алати читача и филтери стоје иза по једног дугмета; ништа се не уклања, само премешта у плочу */
(()=>{const root=document.documentElement;if(!root.classList.contains('sk'))return;const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const el=(t,c)=>{const e=document.createElement(t);e.className=c;return e};
const T={f:{cyr:'Филтери',lat:'Filteri',en:'Filters'},r:{cyr:'Подешавања читања',lat:'Podešavanja čitanja',en:'Reading preferences'},x:{cyr:'Затвори',lat:'Zatvori',en:'Close'}},say=k=>T[k][root.lang==='en'?'en':/lat/i.test(root.lang)?'lat':'cyr'];
const small=matchMedia('(max-width:899px)');
let btn=null,box=null,fopen=false;
const button=(label,cls)=>{const b=el('button','sk-al-btn '+cls),a=el('i','sk-al-art'),s=el('span','');b.type='button';b.setAttribute('aria-expanded','false');a.setAttribute('aria-hidden','true');s.textContent=label;b.append(a,s);return b};
function shut(back){if(!btn)return;btn.setAttribute('aria-expanded','false');root.classList.remove('sk-open');if(back)btn.focus()}
/* читач: редослед у плочи */
const PARTS=['.reader-settings,.readtools,.drama-translation,.tabs,.med-version-controls','#reader>.tools>:not(#part,.sl-origin-toggle)','.sl-reader-tools','.reader-actions,.actions','.verse-title,.reader-head .card-summary>button,.reader-facsimile,.source-list'];
function reader(main){const t=$('.sl-reader-tools',main)||($('#reader>.tools',main)&&$('#reader',main));if(!t&&!btn)return;
 const body=$$('.sl-reader-content,.spread,#reader>article,#reader',main).find(e=>!e.closest('.sk-al-box'));
 if(!body||!root.classList.contains('sk-text')){if(btn&&!btn.isConnected){btn=box=null;root.classList.remove('sk-al','sk-open')}return}
 if(!btn||!btn.isConnected){if(!t)return;const old=$$('.sk-al-box.cita',main),ob=$$('.sk-al-btn.cita',main);root.classList.remove('sk-open');
  btn=button($('.sl-reader-tools',main)?.getAttribute('aria-label')||say('r'),'cita');box=el('div','sk-al-box cita');box.id='sk-al-cita';box.setAttribute('role','group');box.setAttribute('aria-label',btn.textContent);btn.setAttribute('aria-controls',box.id);
  const x=el('button','sk-al-x'),art=el('i','sk-al-top');x.type='button';x.textContent='×';x.setAttribute('aria-label',say('x'));x.onclick=()=>shut(1);art.setAttribute('aria-hidden','true');box.append(x,art);PARTS.forEach(()=>box.append(el('div','sk-al-slot')));old.forEach(o=>{$$('.sk-al-slot',o).forEach((q,i)=>$$('.sk-al-slot',box)[i].append(...q.children));o.remove()});ob.forEach(o=>o.remove());
  btn.onclick=()=>{const o=btn.getAttribute('aria-expanded')!=='true';btn.setAttribute('aria-expanded',o);root.classList.toggle('sk-open',o)};
  const wide=(t.isConnected&&t.closest('.wrap'))||$('.wrap.reader',main)||main;$$('.sk-page').forEach(e=>e.classList.remove('sk-page'));if(!$('.reader>aside+article',main))wide.classList.add('sk-page');wide.prepend(btn,box);root.classList.add('sk-al')}
 const slots=$$('.sk-al-slot',box),first=$('.verse,.pane,article',body)||body;
 PARTS.forEach((q,i)=>{let n=$$(q,main).filter(e=>!e.closest('.sk-al-box')&&!e.parentElement.closest('.sl-reader-tools,dialog,.critical-notes-card')&&(e.matches('.verse-title')||first.compareDocumentPosition(e)&2));n=n.filter(e=>!n.some(o=>o!==e&&o.contains(e)));if(!n.length)return;
  /* читач је сам обновио своје контроле: старе одлазе, нове долазе */
  const key=e=>e.id||String(e.className).split(' ')[0];const ks=n.map(key);[...slots[i].children].forEach(o=>{if(ks.includes(key(o)))o.remove()});slots[i].append(...n)});
 slots.forEach(s=>{const h=!s.childElementCount;if(s.hidden!==h)s.hidden=h});
 /* што није текст, а стоји испред њега, иде испод текста */
 const top=btn.parentElement,kids=[...top.children],bi=kids.findIndex(e=>e===body||e.contains(body)&&!e.contains(btn));let any=0;
 kids.forEach((e,i)=>{if(i<bi&&e.matches('details,.df-related,#drama-character-network')){e.classList.add('sk-after');any=1}});
 top.classList.toggle('sk-flow',!!any);if(any)kids.forEach((e,i)=>{e.style.order=e.classList.contains('sk-after')?1:i>bi?2:0})}
/* филтери */
const FR='.filterbox,.df-controls,main .controls,main>form.tools,.home-catalogue-form,main>.filters,#filters';
function filters(main){if(root.classList.contains('sk-text'))return;for(const r of $$(FR,main)){if(r.closest('.sl-reader-tools,.sk-al-box')||r.parentElement.closest('.sk-froot')||$(':scope>.sk-al-btn',r))continue;const all=r.matches('.filters');if($$('select',r).length<2||(!all&&!$('input:not([type=checkbox])',r)))continue;
  let keep=null;for(const c of [...r.children]){const has=c.matches('input:not([type=checkbox])')||$('input:not([type=checkbox])',c),sel=c.matches('select')||$('select',c);if(!all&&!keep&&has&&(!sel||c.matches('.home-query'))){keep=c;c.classList.add('sk-keep')}else c.classList.add('sk-f')}
  const more=r.closest('.collection-line')?$$('.theoria-phil-filters',main):r.id==='filters'?$$('#section-filters',main):[];
  r.classList.add('sk-froot');more.forEach(e=>e.classList.add('sk-fx'));
  if(r.id==='filters')more.forEach(e=>{if(r.nextElementSibling!==e)r.after(e)});
  const b=button(say('f'),'fil'),set=()=>{b.setAttribute('aria-expanded',fopen);r.classList.toggle('sk-fo',fopen);more.forEach(e=>e.classList.toggle('sk-fo',fopen))};b.onclick=()=>{fopen=!fopen;set()};keep?keep.after(b):r.prepend(b);set()}
 const d=$('main details:has(>.filters)');if(d&&!d.dataset.sk){d.dataset.sk=1;d.open=false}}
function late(main){for(const c of $$('.sk-froot>:not(.sk-f,.sk-keep,.sk-al-btn)',main))c.classList.add('sk-f');
 for(const q of $$('#section-filters button',main)){if(q.style.getPropertyValue('--al'))continue;const n=q.textContent.trim().split(' ')[0].toLowerCase();if(/^(acta|drama|epistulae|fabula|gens|mediaevalia|poesia|rhythmus|stilus|theoria|vita)$/.test(n))q.style.setProperty('--al',`url(/sekcije/${n}-s.webp)`)}}
function go(){const main=$('main');if(!main)return;reader(main);filters(main);late(main)}
let ly=scrollY;addEventListener('scroll',()=>{if(!btn)return;const y=scrollY,d=y-ly;if(Math.abs(d)<6)return;ly=y;btn.classList.toggle('sk-far',small.matches&&y>420&&d<0)},{passive:true});
addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('sk-open'))shut(1)});
addEventListener('pointerdown',e=>{if(root.classList.contains('sk-open')&&!e.target.closest('.sk-al-btn,.sk-al-box,dialog,[role=dialog]'))shut()});
let p=0;const later=()=>{if(!p){p=1;requestAnimationFrame(()=>{p=0;go()})}};
new MutationObserver(ms=>{if(ms.some(m=>m.attributeName==='lang'))$$('.sk-al-btn.fil>span').forEach(s=>{if(s.textContent!==say('f'))s.textContent=say('f')});later()}).observe(root,{attributes:true,attributeFilter:['lang','class']});
const start=()=>{const m=$('main');if(!m)return;go();new MutationObserver(later).observe(m,{childList:true,subtree:true})};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start()})();
/* један мени на телефону за све збирке; графикон као једна слика */
(()=>{const root=document.documentElement;if(!root.classList.contains('sk'))return;const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const own=root.dataset.sk!=='sve',M=()=>root.lang==='en'?'Menu':/lat/i.test(root.lang)?'Meni':'Мени';
let mb=null;const shut=f=>{if(!root.classList.contains('sk-mo'))return;root.classList.remove('sk-mo');mb&&mb.setAttribute('aria-expanded','false');if(f&&mb)mb.focus()};
function menu(){const h=$('body>header'),nav=h&&$('nav',h),row=nav&&nav.parentElement;if(!row||!$('.brand',row))return;if(!nav.id)nav.id='sk-nav';
 if(!mb){mb=document.createElement('button');mb.type='button';mb.className='sk-mb';mb.setAttribute('aria-expanded','false');mb.append(...[0,1,2].map(()=>document.createElement('i')));mb.onclick=()=>{const o=!root.classList.contains('sk-mo');root.classList.toggle('sk-mo',o);mb.setAttribute('aria-expanded',o)}}
 if(mb.parentElement!==row)row.append(mb);mb.setAttribute('aria-controls',nav.id);const l=M();if(mb.getAttribute('aria-label')!==l)mb.setAttribute('aria-label',l)}
if(own){addEventListener('click',e=>{if(e.target.closest('body>header nav a')||!e.target.closest('body>header'))shut()});addEventListener('keydown',e=>{if(e.key==='Escape')shut(1)})}
/* графикон */
let art=0;const u=getComputedStyle(root).getPropertyValue('--sk-art').match(/url\(["']?([^"')]+)/);
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('sk-in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -12% 0px'});
function chart(){const main=$('main');if(!main)return;for(const r of $$('.sk-froot~.sl-reset-filters',main)){const f=$$('.sk-froot',main).find(e=>e.parentElement===r.parentElement),two=!!f&&$$('button',f).some(b=>b.textContent.trim()===r.textContent.trim());if(r.classList.contains('sk-two')!==two)r.classList.toggle('sk-two',two)}const ps=new Set($$('.barrow',main).map(e=>e.parentElement));if(!ps.size)return;
 if(!art){if(u&&art===0){art=null;const i=new Image;i.onload=()=>{art=i.naturalWidth/i.naturalHeight;chart()};i.src=u[1]}return}
 for(const c of ps){const rows=$$(':scope>.barrow',c).filter(r=>$('.bar-track>.bar',r)&&$$('.bar',r).length===1);if(rows.length<5||rows.length>60)continue;
  if(!c.classList.contains('sk-chart')){c.classList.add('sk-chart');io.observe(c)}
  const t0=$('.bar-track',rows[0]).getBoundingClientRect(),W=t0.width,tn=$('.bar-track',rows.at(-1)).getBoundingClientRect(),H=tn.bottom-t0.top;if(!W)continue;const h=Math.max(W/art,H),w=h*art,bx=(W-w)/2,oy=(H-h)*.62;
  rows.forEach((r,i)=>{const t=$('.bar-track',r),b=$('.bar',t),s=t.style,y=t.getBoundingClientRect().top-t0.top;s.setProperty('--w',b.style.width||'0%');s.setProperty('--i',Math.min(i,24));s.setProperty('--bs',w.toFixed(1)+'px');s.setProperty('--bx',bx.toFixed(1)+'px');s.setProperty('--by',(oy-y).toFixed(1)+'px')})}}
let p=0;const later=()=>{if(!p){p=1;requestAnimationFrame(()=>{p=0;if(own)menu();chart()})}};
const start=()=>{later();const h=$('body>header'),m=$('main');const o=new MutationObserver(later);if(h&&own)o.observe(h,{childList:true,subtree:true});if(m)o.observe(m,{childList:true,subtree:true});new MutationObserver(later).observe(root,{attributes:true,attributeFilter:['lang']});addEventListener('resize',later)};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start()})();
