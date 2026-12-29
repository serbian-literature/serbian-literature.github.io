'use strict';
(()=>{
 const p=new URLSearchParams(location.search),h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const alph='абвгдђежзијклљмнњопрстћуфхцчџш',latn='a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š'.split(' ');
 const latin=s=>String(s??'').replace(/[А-Яа-яЂђЉљЊњЋћЏџЈј]/gu,c=>{let a=latn[alph.indexOf(c.toLowerCase())]||c;return c===c.toUpperCase()?a[0].toUpperCase()+a.slice(1):a});
 let lang=p.get('lang')||localStorage.getItem('serbian-literature-lang')||'sr-Cyrl',group;
 const t=(s,e)=>lang==='en'?e:lang==='sr-Latn'?latin(s):s, meta=s=>lang==='sr-Cyrl'?String(s??''):latin(s);
 const link=u=>{const x=new URL(u,location.origin);if(x.origin===location.origin)x.searchParams.set('lang',lang);return x.href};
 function draw(){
  document.documentElement.lang=lang;document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(lang===b.dataset.lang)));for(const id of ['back','footer-link']){const a=document.getElementById(id);a.textContent=t('Каталог','Catalogue');a.href=link('/korpus/')}document.getElementById('acta').href=link('/acta/');
  const out=document.getElementById('main');
  if(!group){out.innerHTML='<h1>'+t('Наставци нису пронађени','Installments not found')+'</h1>';return}
  const first=group.parts[0];
  const fmt=n=>n.toLocaleString(lang==='en'?'en':'sr');
  out.innerHTML='<a href="'+h(link('/korpus/'))+'">← '+t('Каталог','Catalogue')+'</a><p><strong>'+h(group.section==='acta'?'ACTA':group.section[0].toUpperCase()+group.section.slice(1)+' – ACTA')+'</strong></p><h1 class="serial-title">'+h(meta(first.title))+'</h1><p>'+h(meta(first.author||first.printed_attribution))+'</p><h2>'+t('Наставци','Installments')+' · '+fmt(group.parts.length)+'</h2><ol class="serial-parts">'+group.parts.map((r,i)=>{
   const source=SLSerials.metadata(r.id),reader='/acta/#prilog/'+encodeURIComponent(r.id),available=r.sr_path||['complete','partial'].includes(r.text_status);
   const loc=[r.issue_id,r.printed_pages?t('стр. ','pp. ')+meta(r.printed_pages):''].filter(Boolean).join(' · ');
   return '<li class="serial-part"><h2>'+h(t('Наставак','Part')+' '+meta(r.serial_part||i+1))+'</h2><p>'+h(meta(r.title))+'</p><p>'+h(loc)+'</p><p>'+h(available?t('Текст на сајту','Text on the site'):r.source_url?t('Спољни извор','External source'):t('Библиографски запис','Bibliographic record'))+'</p><div class="serial-actions"><a href="'+h(link(source))+'">'+t('Запис и извор','Record and source')+' ↗</a><a href="'+h(link(reader))+'">'+t('Отвори наставак','Open installment')+' ↗</a></div></li>'
  }).join('')+'</ol>';
 }
 document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;localStorage.setItem('serbian-literature-lang',lang);p.set('lang',lang);history.replaceState(null,'','?'+p);draw()});
 SLSerials.load().then(x=>{group=x.groups.get(p.get('key'));draw()}).catch(e=>{console.error(e);document.getElementById('main').innerHTML='<p role="alert">'+t('Неуспело учитавање записа.','Records could not be loaded.')+'</p>'});
})();
