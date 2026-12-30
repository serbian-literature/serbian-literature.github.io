'use strict';
/* Append-only source-attribution overlay. Never create a biographical identity from an OCR name. */
window.SLActaLive=(()=>{
 const read=async p=>{const r=await fetch(p,{cache:'no-cache'});if(!r.ok)throw Error(p);return r.json()};
 const cyr='абвгдђежзијклљмнњопрстћуфхцчџш',latn='a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š'.split(' ');
 const lat=v=>String(v??'').replace(/[А-Яа-яЂђЉљЊњЋћЏџЈј]/gu,c=>{const x=latn[cyr.indexOf(c.toLowerCase())]||c;return c===c.toUpperCase()?x[0].toUpperCase()+x.slice(1):x});
 const norm=v=>lat(v).toLowerCase().replaceAll('đ','dj').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,'');
 const nameKey=v=>{const n=norm(v);return ['evstahijaarsic','eustahijaarsic','jevstahijaarsic'].includes(n)?'evstahijaarsic':['jelenajdimitrijevic','jelenadimitrijevic'].includes(n)?'jelenajdimitrijevic':n};
 const validName=v=>typeof v==='string'&&v.trim().split(/\s+/u).length>=2&&/\p{L}{2,}.+\p{L}{2,}/u.test(v.trim())&&!/^(непознат|аноним|редакциј|уредништв|unknown|anonymous|editorial|н\.?\s*н\.?)(?:\s|$|[.:])/iu.test(v.trim());
 const idFor=async key=>'a-'+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('acta-printed-attribution:'+key))),x=>x.toString(16).padStart(2,'0')).join('').slice(0,16);
 const sameYear=(a,b)=>!a||!b||String(a).match(/\d{4}/)?.[0]===String(b).match(/\d{4}/)?.[0];
 let state=null,rowsPromise=null;
 async function load(profiles){
  const [people,summary,basis,allAliases,routeData,verifiedBios]=await Promise.all([read('/acta/data/people.json'),read('/acta/data/summary.json'),read('/autori/acta-baseline.json'),read('/autori/aliases.json'),read('/acta/data/reading-routes.json').catch(()=>({})),read('/autori/acta-verified-bios.json').catch(()=>[])]);
  if(!Array.isArray(people)||!Number.isInteger(summary.identified_author_contributions)||!Array.isArray(basis.records))throw Error('Invalid ACTA index');
  const assignments=new Map();for(const p of people){if(!p.id||!Array.isArray(p.contributions))throw Error('Invalid person metadata');for(const id of p.contributions){if(assignments.has(id))throw Error('Duplicate ACTA attribution');assignments.set(id,p.id);}}
  if(assignments.size!==summary.identified_author_contributions||people.length!==summary.identified_people)throw Error('ACTA index updating');
  // Verify append-only baseline. If contributor identity changes, do not guess how to subtract or reassign old data.
  if(Object.entries(basis.attributions||{}).some(([id,a])=>assignments.get(id)!==a))throw Error('Baseline ACTA source identity changed');
  const baseIds=new Set(basis.records),aliases=allAliases.acta||{},byId=new Map(profiles.map(p=>[p.id,p])),byName=new Map(),maps=new Map(Object.entries(aliases)),add=new Map(),newIds=new Set(),held=[];
  for(const p of profiles)for(const nm of [p.name,p.latin,...(p.aliases||[])]){const k=nameKey(nm);if(!byName.has(k))byName.set(k,new Set());byName.get(k).add(p.id)}
  const peopleById=new Map(people.map(p=>[p.id,p]));const verifiedById=new Map();for(const v of (Array.isArray(verifiedBios)?verifiedBios:[])){if(!v.id||!validName(v.name)||!v.bio||!v.bio_en||!/^https:\/\//.test(v.bio_source||'')||!Array.isArray(v.acta_source_ids)||!v.acta_source_ids.length||v.acta_source_ids.some(id=>!peopleById.has(id)||peopleById.get(id).name!==v.name))continue;if(verifiedById.has(v.id))throw Error('Duplicate verified ACTA biography');verifiedById.set(v.id,v)}
  const verifiedIdentityIds=new Set();let newAttributions=0,resolvedAttributions=0,printedAttributions=0;
  for(const person of people){
   const ids=person.contributions.filter(x=>!baseIds.has(x));if(!ids.length)continue;
   let pid=aliases[person.id],p=byId.get(pid),matchQuality='archive-id';
   if(!p){
    const k=nameKey(person.name),candidate=[...(byName.get(k)||[])].map(id=>byId.get(id)).filter(x=>sameYear(person.birth,x.birth)&&sameYear(person.death,x.death));const full=validName(person.name);
    if(candidate.length===1&&full){p=candidate[0];pid=p.id;matchQuality='printed-name';}
    else if(candidate.length>1||!full||(byName.get(k)?.size||0)>0){held.push({name:person.name,count:ids.length,sourceId:person.id});continue}
    else{
     // Separate a printed-name authority record from a resolved real-person biography.
     // It is identified only as the source's attribution, with the source link and no invented dates.
     pid=await idFor(k);if(byId.has(pid))throw Error('Dynamic author identifier collision');
     p={id:pid,name:person.name,latin:lat(person.name),birth:null,death:null,bio:'',bio_en:'',bio_source:'',image:'',image_source:'',image_credit:'',sources:[person.source_url||person.authority_url].filter(Boolean),sections:{},count:0,printed_identity_only:true,aliases:[]};
     profiles.push(p);byId.set(pid,p);byName.set(k,new Set([pid]));newIds.add(pid);matchQuality='printed-attribution';
    }
   }
   const verified=verifiedById.get(pid)||(['skg-index-дгросети','skg-index-ернестренан','skg-index-лоренсстерн','skg-index-проспермериме','skg-index-бенжаменконстан','bv-index-алфонздоде','skg-index-гидемопасан','skg-index-георгбрандес','skg-index-елизаожешкова','skg-index-сигурдибзен','skg-index-леонидандрејев','skg-index-болеславпрус','skg-index-георгхервег','c056c5146c69','skg-index-родолфтепфер','skg-index-томасмаколеј','skg-index-анримирже','skg-index-фрањалевстик','skg-index-отонжупанчић'].includes(person.id)&&person.bio_identity_verified===true&&person.bio_sr&&person.bio_en&&/^https:\/\//.test(person.bio_source||'')?{id:pid,name:person.name,acta_source_ids:[person.id],bio:person.bio_sr,bio_en:person.bio_en,bio_source:person.bio_source,bio_source_label:'Музејски / биографски извор',bio_additional_sources:[{url:'/acta/#saradnik/'+encodeURIComponent(person.id),label:'ACTA — попис прилога'}]}:null);if(verified&&p.name===verified.name&&verified.acta_source_ids.includes(person.id)){if(!p.bio||!p.bio_source){for(const f of ['bio','bio_en','bio_source','bio_source_label','bio_additional_sources'])if(verified[f]!==undefined)p[f]=verified[f]}p.printed_identity_only=false;p.identity_confirmed=true;p.identity_source_ids=verified.acta_source_ids.slice();p.identity_source=verified.bio_source;verifiedIdentityIds.add(pid)}
   if(!p.image&&person.portrait_url&&person.portrait_source&&(matchQuality==='archive-id'||["skg-index-силипридом", "skg-index-хајнриххајне", "skg-index-анатолфранс","skg-index-милутинјовановић","skg-index-вељкопетровић","skg-index-симапандуровић","skg-index-рикардниколић","skg-index-фрањапрешерн","skg-index-дгросети","skg-index-ернестренан","skg-index-лоренсстерн","skg-index-проспермериме","skg-index-бенжаменконстан","bv-index-алфонздоде","skg-index-гидемопасан","skg-index-жиллеметр","skg-index-андретерје","skg-index-леонбуржоа","skg-index-георгбрандес","skg-index-елизаожешкова","skg-index-сигурдибзен","skg-index-леонидандрејев","skg-index-болеславпрус","skg-index-георгхервег","c056c5146c69","skg-index-родолфтепфер","skg-index-томасмаколеј","skg-index-анримирже","skg-index-фрањалевстик","skg-index-отонжупанчић","skg-index-станиславбинички","skg-index-лудвигаугустфранкл","skg-index-вилхелмоствалд","skg-index-хенрилејад","skg-index-фридрихделамотфуке"].includes(person.id))){p.image=person.portrait_url;p.image_source=person.portrait_source;p.image_credit=person.portrait_credit_sr||'';p.image_credit_en=person.portrait_credit_en||'';p.image_license=person.portrait_license||'';p.image_license_url=person.portrait_license_url||'';}
   maps.set(person.id,pid);let m=add.get(pid);if(!m){m={ids:[],links:[]};add.set(pid,m)}m.ids.push(...ids);m.links.push({name:person.name,id:person.id,count:ids.length,quality:matchQuality});
   const section=p.sections.acta??={link:'/acta/#saradnik/'+encodeURIComponent(person.id),count:0};section.count+=ids.length;p.count+=ids.length;p.live_acta_count=(p.live_acta_count||0)+ids.length;
   if(matchQuality!=='archive-id')p.live_acta_printed_count=(p.live_acta_printed_count||0)+ids.length;
   p.live_acta_links=m.links;newAttributions+=ids.length;if(p.printed_identity_only)printedAttributions+=ids.length;else resolvedAttributions+=ids.length;
  }
  const heldAttributions=held.reduce((n,x)=>n+x.count,0),expected=[...assignments].filter(([id])=>!baseIds.has(id)).length;
  if(newAttributions+heldAttributions!==expected)throw Error('ACTA overlay count mismatch');
  return state={maps,add,newIds,held,heldAttributions,routes:routeData.acta||{},newAttributions,resolvedAttributions,printedAttributions,sourceCount:summary.toc_records,sourcePeople:people.length,sourceAttributions:assignments.size,verifiedIdentityCount:verifiedIdentityIds.size};
 }
 async function recordsFor(pid){
  const entry=state?.add.get(pid);if(!entry?.ids.length)return [];
  if(!rowsPromise)rowsPromise=read('/acta/data/contributions.json').then(rows=>new Map(rows.map(r=>[r.id,r]))).catch(e=>{rowsPromise=null;throw e});
  const rows=await rowsPromise;if(entry.ids.some(id=>!rows.has(id)))throw Error('ACTA contribution index updating');
  return entry.ids.map(id=>{const r=rows.get(id);return {section:'acta',id,title:r.title,url:'/acta/#zapis/'+encodeURIComponent(id),status:r.sr_path?'hosted':'bibliographic',source:r.source_url,year:r.year||String(r.issue_id||'').match(/\b\d{4}\b/)?.[0]||'',attribution:'printed-index'}});
 }
 return {load,recordsFor};
})();
