/* Serbian Literature · shared reader typography and study map.
 * Extends existing local preferences/bookmarks; no source text or identifiers are rewritten.
 */
(() => {
'use strict';
if(window.SLReaderStudy)return;
const sec=location.pathname.split('/').filter(Boolean)[0];
if(!['theoria','gens','epistulae','poesia','acta','drama','vita','fabula','stilus','mediaevalia'].includes(sec))return;
const root=document.documentElement, $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>Array.from(c.querySelectorAll(s));
const K='sl.reader.v1.study',MARKS='sl.reader.v1.bookmarks',LAST='sl.reader.v1.positions',ANNO='sl.reader.v1.annotations';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=()=>{try{localStorage.setItem(K,JSON.stringify({...cfg,reading:readingMode}));return true}catch{return false}};
const defaults={family:'original',spacing:'original',width:'original',margin:'original',align:'original'};
let cfg={...defaults,...read(K,{})},focus=false,study=false,settingsOpen=false,mapOpen=false,paneHint=null,bar=null,parts=null,raf=0,lastUpdate=0,mapKey='',scrollRAF=0,lastMapPane=null,activeRoute='',contextOpen=false,mapBeforeStudy=false,studyCentral=null,contextPane=null;
let readingMode=cfg.reading==='page'?'page':'scroll';delete cfg.reading;
const lang=()=>root.lang||'sr-Latn';
const t=(lat,cy,en)=>lang().startsWith('en')?en:lang().toLowerCase().includes('cyrl')?cy:lat;
const options={
family:[['original','Izvorni font','Изворни фонт','Original font'],['serif','Serif','Серифни','Serif'],['sans','Bez serifa','Без серифа','Sans serif'],['mono','Monospace','Моноспејс','Monospace']],
spacing:[['original','Izvorni prored','Изворни проред','Original spacing'],['1.35','Zbijen · 1,35','Збијен · 1,35','Compact · 1.35'],['1.65','Umeren · 1,65','Умерен · 1,65','Comfortable · 1.65'],['2','Širi · 2','Шири · 2','Wide · 2']],
width:[['original','Izvorna širina','Изворна ширина','Original width'],['48ch','Uža · 48 znakova','Ужа · 48 знакова','Narrow · 48 characters'],['65ch','Umerena · 65 znakova','Умерена · 65 знакова','Medium · 65 characters'],['84ch','Šira · 84 znaka','Шира · 84 знака','Wide · 84 characters']],
margin:[['original','Izvorne margine','Изворне маргине','Original margins'],['0px','Bez dodatka','Без додатка','No extra margin'],['12px','Male · 12 px','Мале · 12 px','Small · 12 px'],['28px','Šire · 28 px','Шире · 28 px','Wide · 28 px']],
align:[['original','Izvorno poravnanje','Изворно поравнање','Original alignment'],['start','Levo','Лево','Left'],['justify','Obostrano','Обострано','Justified']]
};
for(const [k,v] of Object.entries(options))if(!v.some(a=>a[0]===cfg[k]))cfg[k]='original';
const fonts={serif:'Georgia, "Times New Roman", serif',sans:'system-ui, Arial, sans-serif',mono:'ui-monospace, "Courier New", monospace'};
const make=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=String(txt);return n};
const btn=(txt,fn,cls='')=>{const b=make('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b};
const visible=n=>n&&n.isConnected&&n.getClientRects().length&&!n.closest('[hidden]');
function route(){
 if(/\/periodika\.html$/.test(location.pathname)){const id=new URLSearchParams(location.search).get('id');return id?{id,key:sec+':periodical/'+id}:null}
 const p=location.hash.slice(1).split('?')[0].split('/');if(!['delo','pesma','letter','prilog','pripovetka','kratka-forma','tekst'].includes(p[0])||!p[1])return null;
 let id;try{id=decodeURIComponent(p[1])}catch{id=p[1]}
 return {id,key:sec+':'+p[0]+'/'+id}
}
const panes=()=>$$('.sl-reader-content').filter(visible);
function currentPane(){const ps=panes();return ps.find(p=>p===paneHint||p.contains(document.activeElement))||ps[0]||null}
const witness=p=>p?.dataset.col||p?.dataset.pane||p?.getAttribute('lang')||'';
function scrollBox(p){for(let e=p;e&&e!==document.body;e=e.parentElement){const v=getComputedStyle(e).overflowY;if(/auto|scroll/.test(v)&&e.scrollHeight>e.clientHeight+8)return e}return window}
function units(p){
 if(!p)return [];
 const selector='.passage,.vline,.verse,.verse-line,[data-line],[data-ph-paragraph],.paragraph,p[id],p';
 return $$(selector,p).filter(n=>visible(n)&&n.textContent.trim()&&!n.closest('.sl-reader-tools,.sl-study-root,[role=tooltip],.sl-critical-tip,.note-popover,.footnote-popover,[data-sl-paratext],.reader-paratext,.chapter-heading')&&!n.parentElement?.closest(selector));
}
function locate(){
 const p=currentPane();if(!p)return null;
 const b=scrollBox(p),r=p.getBoundingClientRect(),top=b===window?Math.max(65,r.top):Math.max(10,b.getBoundingClientRect().top);
 const node=units(p).find(n=>n.getBoundingClientRect().bottom>top+3);
 return node?{p,b,node,offset:node.getBoundingClientRect().top-top}:null;
}
function preserve(mut){
 const a=locate();mut();
 if(!a)return;
 requestAnimationFrame(()=>{if(!a.node.isConnected||!a.p.isConnected||!visible(a.node))return;
 const b=scrollBox(a.p),top=b===window?Math.max(65,a.p.getBoundingClientRect().top):Math.max(10,b.getBoundingClientRect().top);
 const d=a.node.getBoundingClientRect().top-top-a.offset;if(Math.abs(d)>1){if(b===window)window.scrollBy(0,d);else b.scrollTop+=d}
 });
}
function css(){
 if($('#sl-study-style'))return;
 const s=make('style');s.id='sl-study-style';s.textContent=
 '.sl-study-root{border-top:1px solid color-mix(in srgb,currentColor 20%,transparent);padding-top:.55rem;margin-top:.65rem;min-width:0;font:normal .91rem/1.45 system-ui,sans-serif;color:inherit}.sl-study-actions{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center}.sl-study-root button:focus-visible,.sl-study-root select:focus-visible,.sl-study-root input:focus-visible,#sl-study-focus-exit:focus-visible{outline:2px solid currentColor;outline-offset:3px}.sl-study-root [hidden],.sl-study-duplicate{display:none!important}.sl-study-status{font-size:.8rem;opacity:.85;margin-top:.35rem}.sl-study-settings{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,10rem),1fr));gap:.6rem .9rem;margin-top:.65rem;padding:.6rem;border:1px solid color-mix(in srgb,currentColor 22%,transparent);border-radius:.35rem}.sl-study-settings label{min-width:0;display:flex;flex-direction:column;gap:.24rem;font-size:.83rem;font-weight:600}.sl-study-settings select{width:100%;font:inherit;font-weight:400;background:var(--paper,#fbf9f4);color:inherit;border:1px solid currentColor;border-radius:.28rem;padding:.35rem;min-height:2rem}.sl-study-map,.sl-study-context{min-width:0;border:1px solid color-mix(in srgb,currentColor 22%,transparent);padding:.65rem;border-radius:.35rem;margin-top:.65rem}.sl-study-map h3,.sl-study-context h3{font:600 .94rem/1.3 system-ui,sans-serif;margin:0 0 .5rem;color:inherit}.sl-study-track{position:relative;min-width:0;padding:.2rem 0 .5rem}.sl-study-track input{display:block;width:100%;min-height:28px;accent-color:currentColor;cursor:pointer;margin:0}.sl-study-ticks{position:relative;height:8px;margin:0 8px}.sl-study-ticks i{position:absolute;top:0;width:2px;height:7px;background:currentColor;transform:translateX(-50%)}.sl-study-ticks i.annotation{width:5px;border-radius:50%;background:#b16d29}.sl-study-map output{font-size:.83rem;display:block;margin-bottom:.3rem}.sl-study-links{display:flex;flex-wrap:wrap;gap:.35rem;max-height:10rem;overflow:auto;padding:3px}.sl-study-links button{font-size:.81rem;text-align:start;overflow-wrap:anywhere}.sl-study-links button[aria-current=true]{font-weight:700;border-width:2px}.sl-study-map small,.sl-study-context small{display:block;margin:.4rem 0;font-size:.8rem}.sl-study-dashboard{min-width:0}.sl-study-study .sl-study-dashboard{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.7rem}.sl-study-context ul{margin:.25rem 0 .2rem;padding-inline-start:1.25em;max-height:12rem;overflow:auto}.sl-study-context li{margin:.35rem 0}.sl-study-context a{color:inherit;text-decoration:underline;overflow-wrap:anywhere}.sl-study-context button{margin:.2rem .2rem .2rem 0}.sl-study-focus body>header,.sl-study-focus body>footer{display:none!important}.sl-study-focus [data-sl-study-action="focus"]{display:none!important}#sl-study-focus-exit{position:fixed;right:12px;top:12px;z-index:1000;max-width:calc(100vw - 24px);min-height:44px;background:var(--paper,#fbf9f4);color:var(--ink,#282421);border:1px solid currentColor;border-radius:.4rem;padding:.45rem .65rem;font:600 .86rem/1.4 system-ui,sans-serif;box-shadow:0 1px 5px #0003;cursor:pointer}#sl-study-focus-exit[hidden]{display:none!important}.sl-reader-dark .sl-study-settings select,.sl-reader-dark #sl-study-focus-exit{background:#171b20!important;color:#e8e3d9!important}.sl-study-family .sl-reader-content,.sl-study-family .sl-reader-content :is(p,.passage,.vline,.paragraph,.verse-text,.verse-line,.speech-text){font-family:var(--sl-study-family)!important}.sl-study-spacing .sl-reader-content,.sl-study-spacing .sl-reader-content :is(p,.passage,.vline,.paragraph,.verse-text,.verse-line,.speech-text){line-height:var(--sl-study-spacing)!important}.sl-study-width .sl-reader-content :is(p,.passage,.paragraph,.speech-text){max-inline-size:min(100%,var(--sl-study-width))!important;margin-inline:auto!important}.sl-study-margin .sl-reader-content{box-sizing:border-box;padding-inline:min(var(--sl-study-margin),5vw)!important}.sl-study-align .sl-reader-content :is(p,.passage,.paragraph,.speech-text):not(.verse-text):not(.verse-line):not(.vline){text-align:var(--sl-study-align)!important}.sl-study-align .sl-reader-content :is(.verse,.vline,.verse-line,.verse-text) p{text-align:inherit!important}.sl-study-width :is(#text-body,#v2-text-body).sl-reader-content{max-inline-size:min(100%,var(--sl-study-width))!important;margin-inline:auto!important}.sl-study-align :is(#text-body,#v2-text-body).sl-reader-content{text-align:var(--sl-study-align)!important}@media(max-width:650px){.sl-study-study .sl-study-dashboard{grid-template-columns:minmax(0,1fr)}.sl-study-root button,.sl-study-settings select{min-height:44px}.sl-study-links{max-height:8rem}.sl-study-settings{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.sl-study-root .sl-study-actions>*{flex:0 1 auto}}@media(max-width:350px){.sl-study-settings{grid-template-columns:minmax(0,1fr)}}';
 s.textContent+=`\n.sl-page-nav{display:flex;align-items:center;justify-content:center;gap:.4rem;flex-wrap:wrap;min-width:0;padding:.5rem;border:1px solid color-mix(in srgb,currentColor 28%,transparent);border-radius:.5rem;margin:.6rem 0;background:var(--paper,#fbf9f4);color:inherit;font:normal .86rem/1.35 system-ui,sans-serif}.sl-page-nav button{min-height:40px;white-space:nowrap;padding:.35rem .6rem}.sl-page-nav output{min-width:5.8rem;text-align:center;font-weight:600;white-space:normal;overflow-wrap:anywhere}.sl-page-nav.sl-page-floating{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:34;margin:0;width:max-content;max-width:calc(100vw - 20px);box-sizing:border-box;box-shadow:0 3px 16px #0003}.sl-page-nav small{flex-basis:100%;text-align:center;font-size:.72rem;line-height:1.25}.sl-page-reason{font-size:.83rem;margin:.35rem 0}.sl-reader-dark .sl-page-nav{background:#171b20!important;color:#e8e3d9!important}#sl-study-page-spacer{height:104px;min-height:104px;flex:none;pointer-events:none}@media(max-width:420px){.sl-page-nav{gap:.25rem;padding:.35rem}.sl-page-nav button{min-height:44px;padding:.28rem .4rem;font-size:.8rem}.sl-page-nav output{min-width:3.5rem;font-size:.82rem}}.sl-study-note-item{margin:.6rem 0;overflow-wrap:anywhere}.sl-study-note-item button{width:100%;text-align:start;white-space:normal;overflow-wrap:anywhere;font-size:.84rem}.sl-study-note-item p{margin:.26rem 0;font-size:.82rem;line-height:1.4;white-space:pre-wrap}.sl-study-context h4{font:600 .86rem/1.3 system-ui,sans-serif;margin:.8rem 0 .3rem}.sl-study-rail-head{display:flex;gap:.4rem;align-items:center;justify-content:space-between;margin-bottom:.5rem}.sl-study-rail-head h3{margin:0;min-width:0;overflow-wrap:anywhere}.sl-study-rail-close{display:none}.sl-study-rails{--sl-study-rail-width:clamp(180px,16vw,256px);--sl-study-gutter:calc(var(--sl-study-rail-width) + 20px)}.sl-study-rails.sl-study-reserve .sl-study-central{max-width:min(var(--sl-study-native-max,9999px),calc(100vw - 2 * var(--sl-study-gutter)))!important;margin-inline:auto!important;box-sizing:border-box!important}.sl-study-rails .sl-study-dashboard{display:block!important;height:0;margin:0;padding:0}.sl-study-rails .sl-study-dashboard>.sl-study-map,.sl-study-rails .sl-study-dashboard>.sl-study-context{position:fixed;top:var(--sl-study-rail-top,88px);bottom:12px;width:var(--sl-study-rail-width);box-sizing:border-box;max-height:none;overflow:auto;overscroll-behavior:contain;z-index:30;margin:0;padding:.85rem;background:var(--paper,#fbf9f4);box-shadow:0 4px 18px #0002}.sl-study-rails .sl-study-dashboard>.sl-study-map{left:10px}.sl-study-rails .sl-study-dashboard>.sl-study-context{right:10px}.sl-study-rails .sl-study-links,.sl-study-rails .sl-study-context ul{max-height:none;overflow:visible;flex-direction:column;align-items:stretch}.sl-study-rails .sl-study-links button{width:100%}.sl-study-rails .sl-study-rail-close{display:inline-block;min-width:32px;min-height:32px;padding:.22rem .35rem}.sl-reader-dark.sl-study-rails .sl-study-dashboard>.sl-study-map,.sl-reader-dark.sl-study-rails .sl-study-dashboard>.sl-study-context{background:#171b20!important;color:#e8e3d9!important}.sl-study-drawer{box-sizing:border-box;border:1px solid color-mix(in srgb,currentColor 35%,transparent);border-radius:1rem 1rem 0 0;margin:auto auto 0;width:min(100%,36rem);max-width:100vw;max-height:min(85vh,85dvh);padding:0 1rem 1rem;color:var(--ink,#282421);background:var(--paper,#fbf9f4);overflow:auto;overscroll-behavior:contain;font:normal .94rem/1.45 system-ui,sans-serif}.sl-study-drawer::backdrop{background:#16120e77}.sl-study-drawer .sl-study-drawer-head{position:sticky;top:0;z-index:3;background:var(--paper,#fbf9f4);padding:.65rem 0;border-bottom:1px solid color-mix(in srgb,currentColor 22%,transparent)}.sl-study-drawer .sl-study-drawer-head>div:first-child{display:flex;align-items:center;justify-content:space-between;gap:.6rem;margin-bottom:.5rem}.sl-study-drawer h2{margin:0;font:700 1.08rem/1.35 system-ui,sans-serif}.sl-study-drawer button{min-height:42px}.sl-study-drawer .sl-study-links,.sl-study-drawer .sl-study-context ul{max-height:13rem}.sl-reader-dark .sl-study-drawer,.sl-reader-dark .sl-study-drawer .sl-study-drawer-head{background:#171b20!important;color:#e8e3d9!important}`;
 document.head.append(s);
}
function desktopRailHost(){return innerWidth>=1180?currentPane()?.closest('main')||null:null}
function resetCentral(){if(studyCentral){studyCentral.classList.remove('sl-study-central');studyCentral.style.removeProperty('--sl-study-native-max');studyCentral=null}}
function updateStudyLayout(active){
 const railHost=active&&study?desktopRailHost():null,rails=!!railHost;
 if(studyCentral!==railHost){resetCentral();if(railHost){const max=getComputedStyle(railHost).maxWidth;studyCentral=railHost;railHost.style.setProperty('--sl-study-native-max',max==='none'?'9999px':max);railHost.classList.add('sl-study-central')}}
 root.classList.toggle('sl-study-rails',rails);root.classList.toggle('sl-study-reserve',rails&&(mapOpen||contextOpen));
 if(rails){const fixed=$$('body>header,body>nav').filter(n=>['fixed','sticky'].includes(getComputedStyle(n).position)&&visible(n));const top=Math.min(150,Math.max(12,...fixed.map(n=>n.getBoundingClientRect().bottom+12)));root.style.setProperty('--sl-study-rail-top',top+'px')}else root.style.removeProperty('--sl-study-rail-top');
 if(!parts)return;
 const drawer=parts.drawer,modal=!!(active&&study&&!rails&&drawer&&typeof drawer.showModal==='function');
 if(modal){if(parts.map.parentElement!==drawer){drawer.append(parts.map,parts.context)}if(!drawer.open){try{drawer.showModal();parts.drawerClose.focus({preventScroll:true})}catch{parts.dashboard.append(parts.map,parts.context)}}}
 else {if(drawer?.open)drawer.close();if(parts.map.parentElement!==parts.dashboard)parts.dashboard.append(parts.map,parts.context)}
 parts.contextButton.hidden=!study;stateButton(parts.study,study);
 setExpanded(parts.mapButton,parts.map,mapOpen);setExpanded(parts.contextButton,parts.context,study&&contextOpen);
 parts.drawerMap.setAttribute('aria-expanded',String(mapOpen));parts.drawerContext.setAttribute('aria-expanded',String(study&&contextOpen));
}
function apply(){
 const active=!!route()&&panes().length>0;
 for(const k of Object.keys(defaults)){
  const on=active&&cfg[k]!=='original';
  root.classList.toggle('sl-study-'+k,on);
  if(on)root.style.setProperty('--sl-study-'+k,k==='family'?fonts[cfg[k]]:cfg[k]);
  else root.style.removeProperty('--sl-study-'+k)
 }
 root.classList.toggle('sl-study-focus',active&&focus);
 root.classList.toggle('sl-study-study',active&&study);updateStudyLayout(active);refreshPageUI(active);
 const exit=$('#sl-study-focus-exit');if(exit){exit.hidden=!active||!focus;exit.textContent=t('Izađi iz fokusa','Изађи из фокуса','Exit focus')}
}
function setFocus(v){preserve(()=>{focus=!!v;if(focus&&study){study=false;mapOpen=mapBeforeStudy;contextOpen=false}apply()});const back=bar&&$('[data-sl-study-action=focus]',bar),exit=$('#sl-study-focus-exit');requestAnimationFrame(()=>{const target=focus?exit:back;if(target&&!target.hidden)target.focus({preventScroll:true})})}
function stateButton(b,on){b.setAttribute('aria-pressed',String(!!on))}
function setExpanded(b,p,on){p.hidden=!on;b.setAttribute('aria-expanded',String(!!on))}
function setStatus(txt){const n=parts?.status;if(n)n.textContent=txt}
const chapterSelect=()=>$('#reader-chapter-select')||$('#part');
function workBookmarks(r){const a=read(MARKS,[]);return Array.isArray(a)?a.filter(x=>x&&x.key===r.key):[]}
function workNotes(r){
 const a=read(ANNO,[]);
 return Array.isArray(a)?a.filter(x=>x&&x.section===sec&&x.workId===r.id):[];
}
function descriptor(p){
 const b=scrollBox(p);const local=b!==window;
 const height=local?b.clientHeight:innerHeight, rect=p.getBoundingClientRect();
 const total=local?Math.max(0,b.scrollHeight-height):Math.max(0,p.scrollHeight-Math.max(1,height-65));
 const pos=local?b.scrollTop:Math.max(0,65-rect.top);
 return {b,total,pos:Math.max(0,Math.min(total,pos)),height}
}
function seek(p,ratio){
 const a=descriptor(p),target=Math.max(0,Math.min(1,ratio))*a.total;
 if(a.b===window)window.scrollTo(0,Math.max(0,window.scrollY+p.getBoundingClientRect().top-65+target));else a.b.scrollTop=target;
}
function nodeRatio(p,n){const a=descriptor(p);if(!a.total)return 0;let top=a.b===window?p.getBoundingClientRect().top:a.b.getBoundingClientRect().top-a.b.scrollTop;return Math.min(1,Math.max(0,(n.getBoundingClientRect().top-top)/a.total))}
function jumpNode(p,n){if(!n||!visible(n))return;leaveDrawer();const b=scrollBox(p);if(b===window)window.scrollBy(0,n.getBoundingClientRect().top-86);else b.scrollTop+=n.getBoundingClientRect().top-b.getBoundingClientRect().top-12}
function exactBookmark(p,m){
 const a=m.marker||{};
 if(sec==='stilus'){try{const x=new URL(m.url,location.origin).hash.split('/')[2];const y=location.hash.split('/')[2];if((x==='v2')!==(y==='v2'))return null}catch{return null}}
 if(m.witness&&m.witness!==witness(p))return null;
 const c=chapterSelect();if(m.chapter&&c&&m.chapter!==c.value)return null;
 let n=null;
 if(a.id){n=document.getElementById(a.id);if(!n&&p)n=$('#'+CSS.escape(a.id),p)}
 else if(a.line)n=$$('[data-line]',p).find(n=>n.dataset.line===a.line);
 else if(a.order)n=$$('[data-order]',p).find(n=>n.dataset.order===a.order);
 return n&&p.contains(n)&&visible(n)?n:null;
}
function exactAnnotation(p,m){
 if(!window.SLReaderAnnotations?.matchesCurrent?.(m.id,p))return null;
 const ids=(m.passages||[]).map(a=>typeof a==='string'?a:a.id||a.passageId).filter(Boolean);
 for(const id of ids){
  let n=document.getElementById(id);
  if(!n||!p.contains(n))n=$$('[data-passage-id],[data-line],[data-ph-paragraph]',p).find(x=>x.dataset.passageId===id||x.dataset.line===id||x.dataset.phParagraph===id);
  if(n&&p.contains(n)&&visible(n))return n;
 }
 return null;
}
function paneCaption(p){const ps=panes(),pi=ps.indexOf(p),paneCode=p.dataset.pane||'',stacked=innerWidth<=650;return paneCode==='en'?t('Prevod','Превод','Translation'):paneCode==='sr'?t('Izvornik','Изворник','Original'):pi===0?(stacked?t('Prvi tekst','Први текст','First text'):t('Levi tekst','Леви текст','Left text')):pi===1?(stacked?t('Drugi tekst','Други текст','Second text'):t('Desni tekst','Десни текст','Right text')):t('Tekst ','Текст ','Text ')+(pi+1)}
function pagePolicy(p){
 if(!p)return {ok:false};const fac=$('#facsimile-panel')||$('.facsimile-open .facsimile-panel');if(fac&&visible(fac))return {ok:false,why:t('Stranično čitanje nije dostupno dok je otvoren faksimil.','Странично читање није доступно док је отворен факсимил.','Screen-by-screen reading is unavailable while the facsimile is open.')};
 const ps=panes(),boxes=ps.map(scrollBox),b=scrollBox(p);
 if(ps.length>1){const share=boxes.every(x=>x===boxes[0]),mixed=boxes.includes(window)&&!share;
  if(share){const rs=ps.map(x=>x.getBoundingClientRect());const side=rs.some((a,i)=>rs.some((q,k)=>i!==k&&(a.right<=q.left+2||q.right<=a.left+2)&&Math.min(a.bottom,q.bottom)-Math.max(a.top,q.top)>24));if(!side)return {ok:false,why:t('U ovom rasporedu uporednog čitanja koristite skrolovanje.','У овом распореду упоредног читања користите скроловање.','This parallel layout uses a shared stacked scroll. Use scrolling in this view.')};}
  if(mixed)return {ok:false,why:t('U ovom uporednom prikazu koristite skrolovanje.','У овом упоредном приказу користите скроловање.','Use scrolling in this parallel layout.')};
 }
 return {ok:true,b,local:b!==window};
}
function pageTop(){const fixed=$$('body>header,body>nav').filter(n=>['fixed','sticky'].includes(getComputedStyle(n).position)&&visible(n));return Math.min(160,Math.max(12,...fixed.map(n=>n.getBoundingClientRect().bottom+8)))}
function pageMetrics(p,policy=pagePolicy(p)){
 if(!policy.ok)return null;const b=policy.b,local=policy.local,rect=p.getBoundingClientRect(),header=pageTop();
 let top=header,bottom=innerHeight;
 if(local){const br=b.getBoundingClientRect();top=Math.max(header,br.top);bottom=Math.min(innerHeight,br.bottom)}
 else if(parts?.pageNav&&!parts.pageNav.hidden){const nav=parts.pageNav.getBoundingClientRect();bottom=Math.min(bottom,nav.top-12)}
 let view=Math.max(96,bottom-top),step=Math.max(80,Math.floor(view-16));
 const max=local?Math.max(0,b.scrollHeight-b.clientHeight):Math.max(0,p.scrollHeight-view),pos=Math.max(0,Math.min(max,local?b.scrollTop:top-rect.top)),tol=Math.min(20,step*.12);
 const count=max<=tol?1:Math.max(1,Math.ceil(max/step)+1),index=pos>=max-tol?count:Math.min(count,Math.floor((pos+tol)/step)+1),needsStart=!local&&rect.top>top+Math.min(48,view*.18);
 return {p,b,local,top,view,step,max,pos,tol,count,index,needsStart};
}
function pageSpacer(on){let n=$('#sl-study-page-spacer');if(on&&!n){n=make('div');n.id='sl-study-page-spacer';n.setAttribute('aria-hidden','true');document.body.append(n)}else if(!on&&n)n.remove()}
function pageNavState(s){if(!s||!parts)return;const title=t('Ekran','Екран','Screen')+' '+s.index+' / '+s.count+(panes().length>1?' · '+paneCaption(s.p):'');if(parts.pageCount.textContent!==title)parts.pageCount.textContent=title;parts.pagePrev.disabled=s.pos<=s.tol;parts.pageNext.disabled=s.pos>=s.max-s.tol&&!s.needsStart}
function refreshPageUI(active=!!route()&&panes().length>0){
 if(!parts){pageSpacer(false);return}const p=currentPane(),pref=readingMode==='page',policy=active&&pref?pagePolicy(p):{ok:false},shown=!!(active&&pref&&policy.ok&&!parts.drawer?.open);
 stateButton(parts.pageButton,pref);parts.pageWhy.hidden=!(pref&&policy.why);if(policy.why&&parts.pageWhy.textContent!==policy.why)parts.pageWhy.textContent=policy.why;
 parts.pageNav.hidden=!shown;parts.pageExit.hidden=!(shown&&!policy.local);parts.pageNav.classList.toggle('sl-page-floating',shown&&!policy.local);pageSpacer(shown&&!policy.local);if(shown)pageNavState(pageMetrics(p,policy));
}
function pageMove(direction){const p=currentPane(),policy=pagePolicy(p);if(readingMode!=='page'||!policy.ok||parts?.drawer?.open)return false;const s=pageMetrics(p,policy);if(!s)return false;let target;
 if(s.needsStart)target=0;else if(direction>0){if(s.pos>=s.max-s.tol)return false;target=Math.min(s.max,(Math.floor((s.pos+s.tol)/s.step)+1)*s.step)}else {if(s.pos<=s.tol)return false;target=Math.max(0,(Math.ceil((s.pos-s.tol)/s.step)-1)*s.step)}
 if(s.local)s.b.scrollTop=target;else window.scrollTo({left:window.scrollX,top:Math.max(0,window.scrollY+p.getBoundingClientRect().top-s.top+target),behavior:'instant'});
 queueScroll();return true;
}
function togglePage(){readingMode=readingMode==='page'?'scroll':'page';if(!save())setStatus(t('Podešavanje nije sačuvano na uređaju.','Подешавање није сачувано на уређају.','Settings could not be saved on this device.'));preserve(()=>refreshPageUI())}
function exitFloatingPage(){const a=locate(),target=a?.node||currentPane();togglePage();if(target?.isConnected)requestAnimationFrame(()=>{const had=target.hasAttribute('tabindex');if(!had){target.setAttribute('tabindex','-1');target.addEventListener('blur',()=>target.removeAttribute('tabindex'),{once:true})}target.focus({preventScroll:true})})}
function currentMap(p){
 if(!parts||!p||parts.map.hidden)return;
 const a=descriptor(p),ratio=a.total?100*a.pos/a.total:100;
 if(document.activeElement!==parts.range)parts.range.value=String(Math.round(ratio));
 parts.progress.value=Math.round(ratio)+'%';
 parts.progressLabel.textContent=t('Položaj u prikazanom tekstu','Положај у приказаном тексту','Position in the displayed text')+(panes().length>1?' · '+paneCaption(p):'');
 parts.range.setAttribute('aria-label',parts.progressLabel.textContent);
 parts.range.setAttribute('aria-valuetext',Math.round(ratio)+'%');
}
function updateMap(){
 if(!parts||parts.map.hidden)return;
 const p=currentPane(),r=route();if(!p||!r)return;currentMap(p);
 const c=chapterSelect(), marks=workBookmarks(r),notes=workNotes(r),last=read(LAST,{})[r.key];
 if(lastMapPane!==p){mapKey='';lastMapPane=p}const key=[r.key,witness(p),c?.value,c?.options?.length,marks.map(m=>m.uid||m.time).join('/'),notes.map(m=>m.id+':'+m.updated).join('/'),last?.marker?.id||'',p.childElementCount].join('|');
 if(mapKey===key)return;mapKey=key;
 parts.chapters.replaceChildren();parts.bookmarks.replaceChildren();parts.ticks.replaceChildren();
 const tick=(p,n,type)=>{const el=make('i',type||'bookmark');el.style.left=(100*nodeRatio(p,n))+'%';el.setAttribute('aria-hidden','true');parts.ticks.append(el)};
 parts.chapterLabel.hidden=!c||c.options.length<2;
 if(c&&c.options.length>=2){
  for(const o of Array.from(c.options).slice(0,300)){
   const b=btn(o.textContent,()=>{const target=chapterSelect();if(!target||!Array.from(target.options).some(x=>x.value===o.value))return;leaveDrawer();target.value=o.value;target.dispatchEvent(new Event('change',{bubbles:true}));mapKey='';schedule()});
   b.setAttribute('aria-current',String(o.selected));parts.chapters.append(b)
  }
 }
 if(last){const node=exactBookmark(p,last);if(node){tick(p,node,'last');parts.bookmarks.append(btn(t('Poslednje sačuvano mesto','Последње сачувано место','Last saved position'),()=>jumpNode(p,node)))}}
 let nmarks=0;for(const m of marks){const n=exactBookmark(p,m);if(!n)continue;tick(p,n,'bookmark');nmarks++;parts.bookmarks.append(btn('★ '+(m.title||t('Obeleživač','Обележивач','Bookmark')),()=>jumpNode(p,n)))}
 let nnotes=0;for(const m of notes){const n=exactAnnotation(p,m);if(!n)continue;tick(p,n,'annotation');nnotes++;parts.bookmarks.append(btn('✎ '+String(m.note||m.quote||t('Beleška','Белешка','Note')).slice(0,76),()=>jumpNode(p,n)))}
 const missing=marks.length-nmarks+notes.length-nnotes;
 parts.markSummary.textContent=nmarks+' '+t('obeleživača','обележивача','bookmarks')+' · '+nnotes+' '+t('beležaka/oznaka','бележака/ознака','notes/marks')+(missing?' · '+t('ostale oznake nisu precizno vezane za ovaj prikaz','остале ознаке нису прецизно везане за овај приказ','other marks are not precisely located in this view'):'');
 if(marks.length>nmarks){const old=$('.sl-bookmarks',bar);if(old)parts.bookmarks.append(btn(t('Svi obeleživači','Сви обележивачи','All bookmarks'),()=>{old.open=true;old.querySelector('summary')?.focus()}))}
}
function context(){
 if(!parts||parts.context.hidden)return;parts.links.replaceChildren();parts.commands.replaceChildren();parts.noteList.replaceChildren();
 const p=currentPane(),r=route(),saved=r?workNotes(r):[],limitText=(v,n)=>{const a=String(v||'').trim();return a.length>n?a.slice(0,n).trimEnd()+'…':a};
 let located=0;
 if(p)for(const m of saved){const n=exactAnnotation(p,m);if(!n)continue;located++;const li=make('li','sl-study-note-item'),quote=limitText(m.quote,130),note=limitText(m.note,230),fallback=t('Oznaka u tekstu','Ознака у тексту','Text mark');li.append(btn(quote?'„'+quote+'”':fallback,()=>jumpNode(p,n)));if(note)li.append(make('p','',note));parts.noteList.append(li)}
 parts.noteHeading.hidden=!located;parts.noteList.hidden=!located;
 const host=$('main')||currentPane()?.closest('.reader, #reader,.reader-card,.tale-reader');
 const notes=host?$$('.sl-critical-card,.critical-card,.critical-note a[href]',host).filter(a=>a.matches('a[href]')).slice(0,24):[];
 for(const a of notes){const u=new URL(a.href,location.href);if(u.origin!==location.origin)continue;const li=make('li'),link=make('a','',a.querySelector('h3')?.textContent.trim()||a.textContent.trim().slice(0,110));link.href=u.pathname+u.search+u.hash;link.target='_blank';link.rel='noopener';li.append(link);parts.links.append(li)}
 const labels=[
 ['.sl-bookmarks summary',t('Obeleživači','Обележивачи','Bookmarks')],
 ['[data-sl-reader-search],#sl-reader-search-toggle,.sl-reader-search-toggle,button.sl-reader-search-control,.sl-reader-search-control summary,.sl-reader-search-control button',t('Pretraga dela','Претрага дела','Search within work')],
 ['[data-sl-annotation-action],#sl-annotation-toggle,.sl-annotation-toggle,.sl-annotations-trigger',t('Lične beleške','Личне белешке','Personal notes')]
 ];
 for(const [sel,name] of labels){const control=$(sel);if(control&&control!==parts.commands&&!parts.commands.contains(control))parts.commands.append(btn(name,()=>{if(control.isConnected){const modal=!!parts?.drawer?.open;if(modal)leaveDrawer();requestAnimationFrame(()=>{if(control.isConnected){control.scrollIntoView({block:'nearest'});control.focus({preventScroll:true});control.click()}})}}))}
 parts.contextEmpty.hidden=!!parts.links.children.length;
}
function togglePanels(which){preserve(()=>{if(which==='map')mapOpen=!mapOpen;else contextOpen=!contextOpen;apply()});mapKey='';if(mapOpen)updateMap();if(study&&contextOpen)context()}
function toggleStudy(v){const was=study;preserve(()=>{study=!!v;if(study&&!was){focus=false;mapBeforeStudy=mapOpen;mapOpen=true;contextOpen=true}else if(!study&&was){mapOpen=mapBeforeStudy;contextOpen=false}apply()});if(parts){mapKey='';updateMap();context();if(!study&&was)requestAnimationFrame(()=>parts?.study?.focus({preventScroll:true}))}}
function leaveDrawer(){if(study&&!desktopRailHost())toggleStudy(false)}
function build(b){
 const block=make('section','sl-study-root'),actions=make('div','sl-study-actions');
 block.setAttribute('aria-label',t('Tipografija i studijski prikaz','Типографија и студијски приказ','Typography and study view'));
 const settings=make('div','sl-study-settings');settings.id='sl-study-settings';settings.hidden=!settingsOpen;
 const map=make('div','sl-study-map');map.id='sl-study-map';map.hidden=!mapOpen;map.setAttribute('role','navigation');map.setAttribute('aria-label',t('Mapa čitanja','Мапа читања','Reading map'));
 const contextBox=make('div','sl-study-context');contextBox.id='sl-study-context';contextBox.hidden=!study||!contextOpen;contextBox.setAttribute('role','complementary');contextBox.setAttribute('aria-label',t('Kontekst i beleške','Контекст и белешке','Context and notes'));
 const status=make('div','sl-study-status');status.setAttribute('role','status');
 const settingsButton=btn(t('Tipografija','Типографија','Typography'),()=>{settingsOpen=!settingsOpen;setExpanded(settingsButton,settings,settingsOpen)});
 settingsButton.setAttribute('aria-controls',settings.id);setExpanded(settingsButton,settings,settingsOpen);
 const mapButton=btn(t('Mapa čitanja','Мапа читања','Reading map'),()=>togglePanels('map'));
 mapButton.setAttribute('aria-controls',map.id);setExpanded(mapButton,map,mapOpen);
 const focusButton=btn(t('Fokus','Фокус','Focus'),()=>setFocus(true));focusButton.dataset.slStudyAction='focus';
 const studyButton=btn(t('Studijski prikaz','Студијски приказ','Study view'),()=>toggleStudy(!study));stateButton(studyButton,study);
 const contextButton=btn(t('Kontekst','Контекст','Context'),()=>togglePanels('context'));contextButton.setAttribute('aria-controls',contextBox.id);setExpanded(contextButton,contextBox,study&&contextOpen);contextButton.hidden=!study;
 const pageButton=btn(t('Stranično čitanje','Странично читање','Screen-by-screen reading'),togglePage);pageButton.title=t('Čitanje po ekranima, bez izvorne paginacije.','Читање по екранима, без изворне пагинације.','Screen-sized steps, not printed pagination.');pageButton.setAttribute('aria-controls','sl-study-page-nav');stateButton(pageButton,readingMode==='page');
 actions.append(settingsButton,mapButton,studyButton,focusButton,contextButton,pageButton);
 const pageNav=make('div','sl-page-nav');pageNav.id='sl-study-page-nav';pageNav.setAttribute('role','navigation');pageNav.setAttribute('aria-label',t('Stranično čitanje','Странично читање','Screen-by-screen reading'));pageNav.hidden=true;
 const pagePrev=btn(t('← Prethodni ekran','← Претходни екран','← Previous screen'),()=>pageMove(-1)),pageNext=btn(t('Sledeći ekran →','Следећи екран →','Next screen →'),()=>pageMove(1)),pageExit=btn('×',exitFloatingPage),pageCount=make('output'),pageWhy=make('div','sl-page-reason');pageExit.hidden=true;pageExit.setAttribute('aria-label',t('Vrati skrolovanje','Врати скроловање','Return to scrolling'));pageExit.title=pageExit.getAttribute('aria-label');pagePrev.setAttribute('aria-keyshortcuts','PageUp');pageNext.setAttribute('aria-keyshortcuts','PageDown');pageCount.setAttribute('aria-live','polite');pageWhy.setAttribute('role','status');pageWhy.hidden=true;pageNav.append(pagePrev,pageCount,pageNext,pageExit,make('small','',t('Ekrani, ne stranice izdanja.','Екрани, не странице издања.','Screens, not printed pages.')));
 const captions={family:t('Font','Фонт','Font family'),spacing:t('Prored','Проред','Line spacing'),width:t('Širina reda','Ширина реда','Line width'),margin:t('Margine','Маргине','Margins'),align:t('Poravnanje','Поравнање','Alignment')},selects={};
 for(const [k,list] of Object.entries(options)){const lab=make('label','',captions[k]),s=make('select');s.setAttribute('aria-label',captions[k]);for(const row of list){const o=make('option','',t(row[1],row[2],row[3]));o.value=row[0];s.append(o)}s.value=cfg[k];s.addEventListener('change',()=>{preserve(()=>{cfg[k]=s.value;apply()});if(!save())setStatus(t('Podešavanje nije sačuvano na uređaju.','Подешавање није сачувано на уређају.','Settings could not be saved on this device.'));mapKey=''});lab.append(s);settings.append(lab);selects[k]=s}
 settings.append(btn(t('Vrati izvorna podešavanja','Врати изворна подешавања','Restore original typography'),()=>{preserve(()=>{cfg={...defaults};for(const k of Object.keys(selects))selects[k].value=cfg[k];apply();save()});mapKey=''}));
 const track=make('div','sl-study-track'),range=make('input');range.type='range';range.min='0';range.max='100';range.step='1';range.value='0';const ticks=make('div','sl-study-ticks');ticks.setAttribute('aria-hidden','true');track.append(range,ticks);
 const progressLabel=make('small','',t('Položaj u prikazanom tekstu','Положај у приказаном тексту','Position in the displayed text')),progress=make('output','');
 progressLabel.id='sl-study-progress-label';range.setAttribute('aria-labelledby',progressLabel.id);range.addEventListener('input',()=>{progress.value=range.value+'%';range.setAttribute('aria-valuetext',range.value+'%')});range.addEventListener('change',()=>{const p=currentPane();if(p)seek(p,Number(range.value)/100)});
 const chapterLabel=make('small','',t('Odeljci dela','Одељци дела','Work sections')),chapters=make('div','sl-study-links'),markSummary=make('small'),bookmarks=make('div','sl-study-links');
 const mapHead=make('div','sl-study-rail-head'),mapClose=btn('×',()=>{togglePanels('map');mapButton.focus({preventScroll:true})},'sl-study-rail-close');mapClose.setAttribute('aria-label',t('Skupi mapu čitanja','Скупи мапу читања','Collapse reading map'));mapHead.append(make('h3','',t('Mapa čitanja','Мапа читања','Reading map')),mapClose);
 map.append(mapHead,progressLabel,progress,track,chapterLabel,chapters,markSummary,bookmarks);
 const noteHeading=make('h4','',t('Lične beleške i oznake','Личне белешке и ознаке','Personal notes and marks')),noteList=make('ul','sl-study-notes');noteHeading.hidden=true;noteList.hidden=true;
 const links=make('ul'),commands=make('div'),empty=make('small','',t('U ovom prikazu nema povezanih kritičkih tekstova.','У овом приказу нема повезаних критичких текстова.','No linked critical studies are shown in this view.'));
 const contextHead=make('div','sl-study-rail-head'),contextClose=btn('×',()=>{togglePanels('context');contextButton.focus({preventScroll:true})},'sl-study-rail-close');contextClose.setAttribute('aria-label',t('Skupi kontekst','Скупи контекст','Collapse context'));contextHead.append(make('h3','',t('Kontekst i beleške','Контекст и белешке','Context and notes')),contextClose);
 contextBox.append(contextHead,noteHeading,noteList,commands,links,empty);
 const drawer=make('dialog','sl-study-drawer'),drawerHead=make('div','sl-study-drawer-head'),drawerTop=make('div'),drawerTitle=make('h2','',t('Studijski prikaz','Студијски приказ','Study view')),drawerClose=btn(t('Zatvori','Затвори','Close'),()=>toggleStudy(false));drawerTitle.id='sl-study-drawer-title';drawer.setAttribute('aria-labelledby',drawerTitle.id);drawerTop.append(drawerTitle,drawerClose);
 const drawerBtns=make('div','sl-study-actions'),drawerMap=btn(t('Mapa čitanja','Мапа читања','Reading map'),()=>togglePanels('map')),drawerContext=btn(t('Kontekst','Контекст','Context'),()=>togglePanels('context'));drawerMap.setAttribute('aria-controls',map.id);drawerContext.setAttribute('aria-controls',contextBox.id);drawerBtns.append(drawerMap,drawerContext);drawerHead.append(drawerTop,drawerBtns);drawer.append(drawerHead);drawer.addEventListener('cancel',e=>{e.preventDefault();toggleStudy(false)});
 const dash=make('div','sl-study-dashboard');dash.append(map,contextBox);block.append(actions,pageWhy,pageNav,settings,dash,drawer,status);b.append(block);
 parts={block,settings,map,context:contextBox,status,range,ticks,progress,progressLabel,chapters,chapterLabel,bookmarks,markSummary,study:studyButton,mapButton,contextButton,links,commands,contextEmpty:empty,noteHeading,noteList,dashboard:dash,drawer,drawerClose,drawerMap,drawerContext,pageButton,pageNav,pageWhy,pagePrev,pageNext,pageExit,pageCount};mapKey='';
}
function consolidate(){
 if(sec!=='theoria')return;
 const host=$('.reader'), primary=host&&$('.tabs [data-mode]',host);if(!host||!primary)return;
 const p=$$('.tabs [data-mode]',host);
 for(const box of $$('.reader-margin-controls,.normal-reader-view',host)){
  const d=$$('button[data-mode]',box);
  const duplicate=d.length>0&&d.every(control=>p.some(x=>x.dataset.mode===control.dataset.mode&&x.disabled===control.disabled&&x.getAttribute('aria-pressed')===control.getAttribute('aria-pressed')));
  box.classList.toggle('sl-study-duplicate',duplicate)
 }
}
function scan(){
 raf=0;const b=$('.sl-reader-tools'),r=route(),ps=panes();
 if(activeRoute!==(r?.key||'')){activeRoute=r?.key||'';focus=false;if(study)mapOpen=mapBeforeStudy;study=false;contextOpen=false;mapKey='';lastMapPane=null}if(!r||!b||!ps.length){if(parts?.drawer?.open)parts.drawer.close();if(bar&&parts?.block?.isConnected)parts.block.remove();bar=null;parts=null;paneHint=null;mapKey='';apply();return}
 if(b!==bar||!parts?.block?.isConnected||parts.block.dataset.slLang!==lang()){
  if(parts?.drawer?.open)parts.drawer.close();if(parts?.block?.isConnected)parts.block.remove();bar=b;build(b);parts.block.dataset.slLang=lang()
 }
 if(!$('#sl-study-focus-exit')){const exit=btn(t('Izađi iz fokusa','Изађи из фокуса','Exit focus'),()=>setFocus(false));exit.id='sl-study-focus-exit';exit.hidden=true;document.body.append(exit)}
 consolidate();apply();if(mapOpen)updateMap();if(study&&contextOpen){const p=currentPane(),key=r.key+'|'+witness(p)+'|'+$$('.sl-critical-card').length+'|'+$$('.sl-reader-tools button,.sl-reader-tools summary,.sl-annotations-trigger,.sl-reader-search-control').filter(n=>!n.closest('.sl-study-root')).length+'|'+workNotes(r).map(m=>m.id+':'+m.updated).join('/')+'|'+lang();if(contextPane!==p||parts.context.dataset.key!==key){contextPane=p;parts.context.dataset.key=key;context()}}
}
function schedule(){if(!raf)raf=requestAnimationFrame(scan)}
function queueScroll(){if(scrollRAF)return;scrollRAF=requestAnimationFrame(()=>{scrollRAF=0;if(parts&&!parts.map.hidden){const p=currentPane();if(p)currentMap(p)}if(readingMode==='page')refreshPageUI()})}
document.addEventListener('pointerdown',e=>{const p=e.target.closest?.('.sl-reader-content');if(p&&paneHint!==p){paneHint=p;mapKey='';schedule()}},{passive:true});
document.addEventListener('wheel',e=>{const p=e.target.closest?.('.sl-reader-content');if(p&&paneHint!==p){paneHint=p;mapKey='';schedule()}},{passive:true});
document.addEventListener('focusin',e=>{const p=e.target.closest?.('.sl-reader-content');if(p){paneHint=p;mapKey='';schedule()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&focus&&!e.defaultPrevented&&!e.target.closest?.('[role=dialog],.sl-critical-tip,.note-popover,.footnote-popover')&&!document.querySelector('[role=dialog][aria-modal=true]:not([hidden])')){e.preventDefault();setFocus(false)}});
document.addEventListener('keydown',e=>{if(readingMode!=='page'||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!['PageDown','PageUp'].includes(e.key)||document.querySelector('dialog[open]'))return;const el=e.target;if(el.closest?.('input,textarea,select,[contenteditable=true],a[href],button')&&!el.closest?.('.sl-page-nav'))return;const p=currentPane();if(!p||!pagePolicy(p).ok)return;e.preventDefault();pageMove(e.key==='PageDown'?1:-1)});
addEventListener('hashchange',()=>{paneHint=null;mapKey='';schedule()});
addEventListener('resize',()=>{mapKey='';preserve(()=>apply());schedule()},{passive:true});
addEventListener('scroll',queueScroll,{capture:true,passive:true});
addEventListener('sl-reader-annotations-change',()=>{mapKey='';if(parts)delete parts.context.dataset.key;schedule()});
addEventListener('sl-reader-annotations-verified',()=>{mapKey='';if(parts)delete parts.context.dataset.key;schedule()});
document.addEventListener('click',e=>{if(e.target.closest?.('.sl-reader-tools button')&&!e.target.closest('.sl-study-root'))setTimeout(()=>{mapKey='';schedule()},300)});
new MutationObserver(records=>{if(records.some(r=>!(r.target.closest?.('.sl-study-root')||r.target.id==='sl-study-focus-exit')))schedule()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['lang','aria-busy','hidden']});
new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['lang']});
window.SLReaderStudy={refresh:()=>{mapKey='';schedule()}};
css();schedule();
})();