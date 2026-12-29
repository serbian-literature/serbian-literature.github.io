/* Reader-only links. Identity is the source witness's existing speaker key,
 * not a name guessed from English text. No source, translation or ledger changes. */
(function(g){'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const escapeRE=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const fold=s=>s.normalize('NFC').toLocaleLowerCase('sr').replace(/[\s.]+$/u,'').trim();
const titleCase=s=>s.toLocaleLowerCase('sr').replace(/(^|[\s-])\p{L}/gu,c=>c.toLocaleUpperCase('sr'));
const firstCase=s=>s.toLocaleLowerCase('sr').replace(/^\p{L}/u,c=>c.toLocaleUpperCase('sr'));
const stageHeading=/^(?:[IVXLCDM]+\.?|(?:ПРВ[АИ]|ДРУГ[АИ]|ТРЕЋ[АИ]|ЧЕТВРТ[АИ]|ПЕТ[АИ]|ШЕСТ[АИ]|СЕДМ[АИ]|ОСМ[АИ]|ДЕВЕТ[АИ]|ДЕСЕТ[АИ])\s+(?:ПОЈАВА|ПРИЗОР|ЧИН)|ЧИН\b|ПОЈАВА\b|ПРИЗОР\b|ПРОМЕНА|ЛИЦА|ОСОБЕ)$/iu;
// Generic roles still link in the speaker position, but an ordinary mention of
// a common noun is not automatically a mention of that character.
const common=new Set(('сви све хор народ глас гласови људи сељаци сељак војник војници слуге слуга служавка мама мајка отац тата сестра брат син кћи ћерка жена муж дечак девојка старац старица просјак краљ краљица цар царица кнез кнегиња свештеник поп суђа судија судац писар писарчић доктор капетан господин госпођа собарица домаћин домаћица први друга друго трећи четврти други изасланик стражар стража официр svi sve hor narod glas glasovi ljudi seljaci seljak vojnik vojnici sluge sluga služavka mama majka otac tata sestra brat sin kći ćerka žena muž dečak devojka starac starica prosjak kralj kraljica car carica knez kneginja sveštenik pop sudija sudac pisar pisarčić doktor kapetan gospodin gospođa sobarica domaćin domaćica prvi druga drugo treći četvrti drugi izaslanik stražar straža oficir scribe doge mask all everybody everyone chorus people voice voices man woman men women boy girl mother father sister brother son daughter king queen emperor empress judge clerk doctor captain servant maid officer soldier soldiers herald crowd messenger first second third fourth host guest guard old young i you he she it we they').split(/\s+/));
const isPersonal=s=>{
 const x=s.trim().toLocaleLowerCase('sr');
 if(!x||stageHeading.test(s)||x.length<3||x.length>65||common.has(x))return false;
 if(!/^[\p{L}][\p{L}\p{M}'’.-]*(?:[ \t-]+[\p{L}][\p{L}\p{M}'’.-]*){0,3}$/u.test(x))return false;
 const toks=x.split(/[\s-]+/u);return toks.every(k=>!common.has(k))&&!/\b(?:of|and)\b/i.test(x)&&!/(?:^|\s)(?:и|се|је|нас|нам|да|нека|од)(?:\s|$)/u.test(x);
};
function prefixCandidate(line){
 // Exact visible leading name, excluding separators and directions.
 const m=line.match(/^(\s*)([\p{L}\p{M}\d][\p{L}\p{M}\d .’'\-]{0,69}?)(?=\s*(?:[:(,!?]|[—–]|\s-\s|\.(?:\s|$)|$))/u);
 if(!m)return null;
 const label=m[2].trimEnd();if(!label||label.length>65||label.split(/\s+/).length>7)return null;
 return {start:m[1].length,end:m[1].length+label.length,label,delimiter:line.slice(m[1].length+label.length).trimStart()[0]||''};
}
function sourcePrefix(line,who,prefix){
 const s=line.slice(0,prefix);let label=s.trim();
 if(!label)return null;
 const i=s.indexOf(label);return {start:i,end:i+label.length,label};
}
function uniqueAliases(records){
 const by=new Map();
 function add(alias,who){
  if(!alias||!isPersonal(alias))return;
  for(const v of new Set([alias,titleCase(alias),firstCase(alias),alias.toLocaleUpperCase('sr')])){
   if(v.length<3||v===v.toLocaleLowerCase('sr'))continue;
   if(!by.has(v))by.set(v,new Set());by.get(v).add(who);
  }
 }
 for(const [alias,who] of records)add(alias,who);
 const entries=[...by].filter(([,v])=>v.size===1).map(([s,v])=>[s,[...v][0]]);
 return compiled(new Map(entries));
}
function compiled(map,conditional=new Set()){
 const names=[...map.keys()],pattern=names.length?new RegExp('(?<![\\p{L}\\p{M}\\p{N}])(?:'+names.sort((a,b)=>b.length-a.length).map(escapeRE).join('|')+')(?![\\p{L}\\p{M}\\p{N}])','gu'):null;
 return {map,pattern,conditional};
}
function possibleForms(name,latin){
 // These are only candidates. A candidate is linked only for a line whose
 // version-matched English body names that same character explicitly.
 if(!isPersonal(name)||!/^\p{Script=Cyrillic}{3,30}$/u.test(name))return [];
 const lower=name.toLocaleLowerCase('sr');let forms=[];
 if(lower.endsWith('а'))forms=['е','и','у','о','ом'].map(x=>lower.slice(0,-1)+x);
 else if(lower.endsWith('о'))forms=['а','у','ом'].map(x=>lower.slice(0,-1)+x);
 else if(/[бвгдђжзјклљмнњпрстћфхцчџш]$/u.test(lower))forms=['а','у','е','ом','ем'].map(x=>lower+x);
 return forms.flatMap(f=>[[titleCase(f),name],[latin(titleCase(f)),name]]);
}
function create({source,translation,groups,getSpeaker,latin,translate}){
 const sr=new Map(),en=new Map(),claims=new Map(),pending=new Map(),srcAliases=[],enAliases=[];
 for(const name of groups.keys())if(!stageHeading.test(name)){srcAliases.push([name,name],[latin(name),name]);enAliases.push([latin(name),name]);}
 for(let i=0;i<source.length;i++){
  const line=source[i].trim(),s=getSpeaker(i,line);if(!s?.name||stageHeading.test(s.name))continue;
  const p=sourcePrefix(line,s.name,s.prefix);if(!p)continue;
  sr.set(i,{...p,who:s.name});
  srcAliases.push([p.label,s.name],[latin(p.label),s.name]);
  if(!translation)continue;
  const candidate=prefixCandidate(translation[i]||'');if(!candidate)continue;
  const expected=new Set([s.name,p.label,latin(s.name),latin(p.label)].map(fold));
  const exact=expected.has(fold(candidate.label));
  const uppercase=candidate.label===candidate.label.toLocaleUpperCase('en')&&/\p{Lu}/u.test(candidate.label);
  // Mixed-case translated character labels may be legitimate (e.g. The Fairy
  // of Serbia), but a plausible colon/parenthesis/long dash is required unless
  // the translation is itself just the name.
  const clearDelimiter=':(—–-'.includes(candidate.delimiter)&&!!candidate.delimiter;
  const sourceOnly=/^[.:,!?…—–-]*$/u.test(line.slice(p.end).trim());
  const translationOnly=/^[.:,!?…—–-]*$/u.test(translation[i].slice(candidate.end).trim());
  const plausible=exact||uppercase||clearDelimiter||(sourceOnly&&translationOnly);
  const repeatable=candidate.delimiter==='.'&&/^\p{Lu}[\p{L}\p{M}’' -]{2,55}$/u.test(candidate.label)&&candidate.label.split(/\s+/).length<=4;
  if(!plausible&&!repeatable)continue;
  const k=fold(candidate.label);if(!claims.has(k))claims.set(k,new Map());
  const c=claims.get(k);c.set(s.name,(c.get(s.name)||0)+1);
  (plausible?en:pending).set(i,{...candidate,who:s.name});
 }
 // A nonliteral translated label ending in a full stop (e.g. First mask)
 // must recur at aligned speaker positions for the same source identity.
 for(const [i,p] of pending){const members=claims.get(fold(p.label));if(members?.size===1&&members.get(p.who)>=2)en.set(i,p)}
 // Use actual translated speaker names, not hypothetical English translations.
 // Same English spelling assigned to two source speakers remains unlinked as a
 // mention; the aligned speaker position still has its specific source identity.
 for(const [i,p] of en){
  const members=claims.get(fold(p.label));
  if(members?.size===1)enAliases.push([p.label,p.who]);
 }
 let srMentions=uniqueAliases(srcAliases);const enMentions=uniqueAliases(enAliases);
 if(translation){
  const variants=uniqueAliases([...groups.keys()].flatMap(n=>possibleForms(n,latin))),map=new Map(srMentions.map),conditional=new Set();
  for(const [form,who] of variants.map)if(!map.has(form)){map.set(form,who);conditional.add(form)}
  srMentions=compiled(map,conditional);
 }
 function confirmedTargets(i){
  if(!translation||!enMentions.pattern)return new Set();
  const line=translation[i]||'',p=en.get(i),body=p?line.slice(p.end):line,ids=new Set();enMentions.pattern.lastIndex=0;
  for(const m of body.matchAll(enMentions.pattern))ids.add(enMentions.map.get(m[0]));
  return ids;
 }
 function button(text,who,kind,lang){
  const heading=translate('Лице','Character');
  return '<button type="button" class="speaker-link '+(kind==='mention'?'character-mention':'character-speaker')+'" data-speaker="'+esc(who)+'" data-character-language="'+lang+'" aria-label="'+esc(heading+': '+text)+'">'+esc(text)+'</button>';
 }
 function marks(segment,aliases,lang,confirmed){
  if(!aliases.pattern)return esc(segment);
  aliases.pattern.lastIndex=0;let offset=0,out='';
  for(const m of segment.matchAll(aliases.pattern)){
   const who=aliases.map.get(m[0]);if(aliases.conditional.has(m[0])&&!confirmed?.has(who))continue;
   out+=esc(segment.slice(offset,m.index))+button(m[0],who,'mention',lang);offset=m.index+m[0].length;
  }return out+esc(segment.slice(offset));
 }
 function body(text,aliases,lang,stage,confirmed){
  if(!stage)return marks(text,aliases,lang,confirmed);
  // Work in plain text before adding HTML. Parentheses stay in the source;
  // speaker markup is never passed through a regular expression for HTML.
  let out='',offset=0;for(const m of text.matchAll(/\([^()]{1,500}\)/g)){
   out+=marks(text.slice(offset,m.index),aliases,lang,confirmed)+'<i>'+marks(m[0],aliases,lang,confirmed)+'</i>';offset=m.index+m[0].length;
  }return out+marks(text.slice(offset),aliases,lang,confirmed);
 }
 function render(i,{english=false,latinScript=false}={}){
  const raw=english?translation[i]:source[i].trim(),p=(english?en:sr).get(i),script=s=>!english&&latinScript?latin(s):s;
  const aliases=english?enMentions:srMentions,lang=english?'en':latinScript?'sr-Latn':'sr-Cyrl',confirmed=english?null:confirmedTargets(i);
  if(!p)return body(script(raw),aliases,lang,!english,confirmed);
  return body(script(raw.slice(0,p.start)),aliases,lang,!english,confirmed)+button(script(raw.slice(p.start,p.end)),p.who,'speaker',lang)+body(script(raw.slice(p.end)),aliases,lang,!english,confirmed);
 }
 return {render,sourceLinks:sr,translationLinks:en};
}
g.DramaReaderCharacters={create};if(typeof module!=='undefined')module.exports={create};
})(typeof window==='undefined'?globalThis:window);
