'use strict';
/* Explicit, source-indexed Acta serials, never title-similarity guesses.
   A group used by different contributors remains distinct. */
window.SLSerials=(()=>{
 const key=r=>r?.group&&r.serial_part&&r.author_id&&r.journal?[r.journal,r.author_id,r.group].join(':'):'';
 const metadata=id=>'/acta/#zapis/'+encodeURIComponent(id);
 const url=k=>'/korpus/serijal.html?key='+encodeURIComponent(k);
 function build(rows,routes={}){
  const groups=new Map(),byId=new Map();
  for(const r of rows){const k=key(r);if(k){if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}}
  for(const [k,parts] of groups){
   // All parts having the same verified native work are already represented by that work.
   const matched=parts.map(r=>routes[r.id]).filter(x=>x&&x.match!=='genre-bridge');
   if(parts.length<2||matched.length){groups.delete(k);continue}
   const sections=new Set(parts.map(r=>routes[r.id]?.section||'acta'));
   if(sections.size!==1){groups.delete(k);continue}
   parts.sort((a,b)=>String(a.issue_id).localeCompare(String(b.issue_id))||(+a.start_page||0)-(+b.start_page||0));
   const info={key:k,parts,section:[...sections][0],count:parts.length,url:url(k)};
   for(const r of parts)byId.set(r.id,info);
   groups.set(k,info);
  }
  return {groups,byId};
 }
 const load=()=>Promise.all(['/acta/data/contributions.json','/autori/work-links.json'].map(p=>fetch(p,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(p);return r.json()}))).then(([rows,links])=>build(rows,links.acta||{}));
 return {key,metadata,url,build,load};
})();
