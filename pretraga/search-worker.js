'use strict';
/* The N-gram positional index already contains exact positions in dated originals.
   This worker reports matching source documents rather than annual aggregates. */
importScripts('/ngram/worker.js?v=20261228-fast1');
function hitPositions(docs,positions,q){
 const a=q.map(t=>positions.get(t)||new Uint32Array(0)),rare=a.reduce((r,x,i)=>x.length<a[r].length?i:r,0),hits=new Map();
 for(const v of a[rare]){const p=v-rare;if(p<0)continue;const d=documentIndex(docs,p);if(d<0||p+q.length>docs[d].o+docs[d].n)continue;if(!a.every((x,i)=>i===rare||hasPosition(x,p+i)))continue;let row=hits.get(d);if(!row){row=[];hits.set(d,row)}if(row.length<100)row.push(p-docs[d].o)}
 return hits;
}
onmessage=async({data})=>{
 try{
  queries=[normal(data.query)];if(queries[0].length<1||queries[0].length>5)throw Error('query length');
  const sOrder=['theoria','epistulae','poesia','gens','drama','fabula','vita','acta'],selected=sOrder.filter(s=>data.sections.includes(s)),index=await indexJson('manifest.json'),preparing=new Map();
  for(const s of selected)if(index.sections?.[s])preparing.set(s,prepareIndexed(s,index.sections[s]).then(x=>({value:x}),e=>({error:String(e.message||e)})));
  let rows=[],seen=new Set(),seenPath=new Set(),failed=[],checked=0,dated=0,words=0;
  let delta=null;if(selected.includes('gens')){try{const r=await fetch("/pretraga/data/gens-overlay-20261229.json",{cache:"no-cache"});if(!r.ok)throw Error("Gens overlay "+r.status);delta=await r.json()}catch(e){failed.push('gens')}}
  const replacement=new Set(delta?.overrides||[]);
  for(const s of selected){let pending=preparing.get(s);if(!pending){failed.push(s);continue}let p=await pending;if(p.error){failed.push(s);continue}const {records,positions}=p.value;
   let docs=records.filter(d=>d.s==='dated').sort((a,b)=>a.o-b.o),counts=indexedMatches(docs,positions,queries[0]),hits=hitPositions(docs,positions,queries[0]);checked+=records.length;
   for(let i=0;i<docs.length;i++){let d=docs[i],k=String(d.y)+':'+d.k;if(s==='gens'&&replacement.has(d.k))continue;if((d.h&&seen.has(d.h))||(d.k&&seenPath.has(k)))continue;if(d.h)seen.add(d.h);if(d.k)seenPath.add(k);dated++;words+=d.n;if(counts[i])rows.push([0,d.t,'',String(d.y),[s],d.u,'local','','',String(counts[i]),[d.k,d.h,hits.get(i)||[]]])}
   if(s==='gens'&&delta){for(const d of delta.docs){if(!replacement.has(d.k))checked++;const key=String(d.y)+':'+d.k;if(seen.has(d.h)||seenPath.has(key))continue;seen.add(d.h);seenPath.add(key);dated++;words+=d.n;let n=0,pos=[],lines=[];const q=queries[0];for(let j=0;j+q.length<=d.w.length;j++)if(q.every((w,i)=>d.w[j+i]===w)){n++;if(pos.length<100){pos.push(j);let l=0;while(l+1<d.l.length&&d.l[l+1]<=j)l++;lines.push(l+1)}}if(n)rows.push([0,d.t,'',String(d.y),[s],d.u,'local','','',String(n),[d.k,d.h,pos,lines]])}}
   postMessage({kind:'progress',section:s,checked})
  }
  rows.sort((a,b)=>Number(b[9])-Number(a[9])||a[1].localeCompare(b[1],'sr'));
  postMessage({kind:'done',rows,checked,dated,words,failed,date:index.date})
 }catch(e){postMessage({kind:'error',message:String(e.message||e)})}
};
