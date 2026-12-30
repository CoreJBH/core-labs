import {signals,literalUnits,outside,physicalConflict} from './meaning.js';
import {META,IDS} from './shortlist-pin.js';
const allowedIds=new Set(IDS);
let once;
async function checked(file, pin) {
  const r=await fetch(new URL('../data/'+file,import.meta.url),{signal:AbortSignal.timeout(5000)});
  if(!r.ok)throw Error('shortlist unavailable');
  const bytes=await r.arrayBuffer();
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
  if(hash!==pin)throw Error('shortlist checksum');
  return bytes;
}
async function load(){
  const m=JSON.parse(new TextDecoder().decode(await checked('shortlist.json',META)));
  const w=new Int8Array(await checked('shortlist.i8',m.sha));
  const n=m.labels.length;
  if(n!==110||!m.labels.includes('unknown')||new Set(m.labels).size!==n||
     w.length!==n*m.features.length||!m.labels.every(x=>/^[a-z][a-z0-9_]*$/.test(x))) throw Error('catalog');
  const idx=new Map(m.features.map((x,i)=>[x,i]));
  return {m,w,idx,n};
}
export async function rank(t,X){
  const {m,w,idx,n}=await(once||=load().catch(e=>{once=null;throw e}));
  if(allowedIds.size!==109||m.labels.some(x=>x!=='unknown'&&(!X.has(x)||!allowedIds.has(x))))throw Error('catalog drift');
  const words=t.normalize('NFKC').toLowerCase().replace(/[0-9]+(?:[.][0-9]+)?/g,'#').match(/[a-z가-힣#]+/g)||[];
  const stems=words.map(w=>w.replace(/^(.{2,}?)(으로|에서|이랑|까지|보다|부터|하고|이나|은|는|이|가|을|를|에|로|도|랑|와|과|의|좀|만)$/u,'$1'));
  const text=stems.join('');
  const pairs=new Map();
  const add=s=>{const j=idx.get(s);if(j!==undefined)pairs.set(j,1+(pairs.get(j)||0))};
  for(const x of stems)if(x.length>1)add('@'+x);
  for(let i=0;i<text.length;i++)for(let k=2;k<=4&&i+k<=text.length;k++)add(text.slice(i,i+k));
  let sum=0;
  for(const [j,c] of pairs){const a=(1+Math.log(c))*m.idf[j];pairs.set(j,a);sum+=a*a}
  const linear=m.bias.slice(),lex=Array(n).fill(0);
  for(const [j,a] of pairs){
    const f=a*m.scale[j]/Math.sqrt(sum);
    for(let k=0;k<n;k++)linear[k]+=w[j*n+k]*f;
  }
  for(const [term,k] of m.aliases)if(text.includes(term)){
    const hit=Math.min(1,term.length/4)*(stems.includes(term)||term.length>=3?1:.65);
    lex[k]=Math.max(lex[k],hit);
  }
  const blocked=outside(t)||physicalConflict(t)||!sum||/말고|둘\s*다|두\s*개\s*다|버튼|고치|수리|아프|시켜|화면|도서|책\s*추천|저장해|어디\s*있어|지워|삭제|뜻이|뭐라고|노트북|하지\s*마|빼고|아니고|추천\s*책|번역|주가|주식|날씨|퀴즈|로그인|로그아웃|수리비|그림으로|맛집|학습법|실시간|노래|시세|공부법|병원|이모지|레시피|설명만|[<>]/u.test(t);
  const scores=linear.map((x,i)=>x+m.bonus*lex[i]);
  const order=m.labels.map((_,i)=>i).sort((a,b)=>scores[b]-scores[a]);
  const labels=order.map(j=>m.labels[j]),first=scores[order[0]],second=scores[order[1]];
  const three=labels.filter(x=>x!=='unknown').slice(0,3);
  return {facts:signals(t),all:scores,ids:m.labels,top:labels[0],scores:[first,second],candidates:three.slice(0,1),three,offer:[],blocked};
}
// Host-only development bridge. A missing native scorer keeps the app in the rule-only path.
let scorer=null;
export function setScorer(fn){scorer=fn}

export function decide(base,h,X){
 const empty={...base,offer:[]};
 if(!Array.isArray(h)||h.length!==110||!h.every(Number.isFinite))return empty;
 const v=h.map((s,i)=>s*.8+.2*base.all[i]);
 const [i,j]=v.map((_,k)=>k).sort((a,b)=>v[b]-v[a]);
 const id=base.ids[i], margin=v[i]-v[j], keyword=base.facts.single.includes(id);
 const corroborated=keyword||base.top===id;
 if(!allowedIds.has(id)||!X.has(id)||!corroborated||v[i]<0.12||margin<0.09)return empty;
 return {...base,offer:base.blocked?[]:[id],candidates:[id]};
}
export async function propose(t,X){
  const base=await rank(t,X);
  if(!scorer||base.blocked)return base;
  return decide(base,await scorer(t),X);
}
export const decline='<tool_call>{"id":"unknown"}';
export function reply(id){return '<tool_call>'+JSON.stringify({id,v:{}})}
export function grammar(offer,X){
  if(!offer.length||offer.length>3||new Set(offer).size!==offer.length||
    offer.some(id=>!allowedIds.has(id)||!X.has(id)||!/^[a-z][a-z0-9_]*$/.test(id)))throw Error('invalid candidate list');
  return 'root ::= '+[decline,...offer.map(reply)].map(x=>JSON.stringify(x)).join(' | ')+'\n';
}
// Preserve exact signs, labels, units and ranges. Ambiguity discards the proposal.
export function fields(text,e){
  const v={};
  const escape=s=>s.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&');
  const clean=text.replace(/−/g,'-');
  if(/(?:말고|아니고|대신|아닌|(?:이상|이하|미만|초과)|[~≈±])/.test(clean))return null;
  const parts=clean.split(/[,;\n]\s+/);
  for(const part of parts){
    const piece=part.trim();
    if(!piece)continue;
    const matches=[];
    for(const i of e.in){
      if(i.if||!i.n||!i.k)continue;
      const at=piece.match(new RegExp('(?:^|\\s)'+escape(i.n)+'\\s*[:=]\\s*(.+)$','u'));
      if(!at){
        if(i.one||i.txt||!i.u)continue;
        const unit=i.u==='°C'?'(?:°C|도)':escape(i.u);
        const literal=piece.match(new RegExp('(?:^|\\s)'+escape(i.n)+'(?:은|는|이|가)?\\s+([-+]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)(?:[eE][-+]?\\d+)?)\\s*'+unit+'[?.!]?$', 'u'));
        if(!literal||/[0-9:=<>]/.test(piece.slice(0,literal.index)))continue;
        const x=Number(literal[1]);
        if(Number.isFinite(x)&&x>=i.lo&&x<=i.hi)matches.push([i.k,x]);
        continue;
      }
      if(/[0-9:=<>]/.test(piece.slice(0,at.index)))return null;
      const raw=at[1].trim();
      if(i.one){
        const found=i.one.filter(o=>o.slice(0,2).some(x=>String(x)===raw));
        if(found.length===1)matches.push([i.k,found[0][0]]);
      }else if(i.txt){
        if(raw.length<=80&&!/[<>\x00-\x1f]/.test(raw))matches.push([i.k,raw]);
      }else{
        const units=i.u==='°C'?'(?:°C|도)':escape(i.u||'');
        const number=raw.match(new RegExp('^([-+]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)(?:[eE][-+]?\\d+)?)\\s*'+units+'$','u'));
        if(number&&Number.isFinite(+number[1])&&+number[1]>=i.lo&&+number[1]<=i.hi)matches.push([i.k,+number[1]]);
      }
    }
    if(matches.length===0&&!/[:=0-9]/.test(piece))continue;
    if(matches.length!==1)return null;
    const [k,x]=matches[0];
    if(Object.hasOwn(v,k)||['__proto__','constructor','prototype'].includes(k))return null;
    v[k]=x;
  }
  return v;
}
export function decode(raw,text,offer,X){
  // Exact canonical string excludes extra keys, fabricated values and duplicate JSON keys.
  if(!offer.length||!allowedIds.has(offer[0])||!X.has(offer[0])||raw!==reply(offer[0]))return null;
  const id=offer[0], e=X.get(id), v=fields(text,e)??literalUnits(text,e);
  return v===null?null:{id,e,v,guess:[]};
}
