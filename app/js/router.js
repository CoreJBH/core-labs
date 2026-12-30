// On-device question router: a fine-tuned FunctionGemma 270M run with WebAssembly inside the app. No network, no native library.
const D=640,NMAX=224,LAYERS=18;
let state=null,loading=null,off=false;
export const disable=()=>{off=true}; // rules only, for tests
export const ready=()=>!!state;
async function bytes(u){const r=await fetch(u);if(!r.ok&&r.status!==0)throw Error('router file');return r.arrayBuffer()}
// a question never waits forever: the stop button or a time limit ends the wait, and the unfinished work gives up at its next pause
const LOAD_MS=30000,RUN_MS=20000,waits=new Set();
const halt=m=>Object.assign(Error(m),{halt:true});
export const cancel=()=>{for(const f of [...waits])f(halt('멈춤'))};
if(typeof window!=='undefined')window.cancelRouter=cancel;
const within=(p,ms,m,job={})=>new Promise((ok,no)=>{
 const end=(f,v)=>{clearTimeout(t);waits.delete(stop);f(v)},stop=e=>{job.off=true;end(no,e)},t=setTimeout(()=>stop(halt(m)),ms);
 waits.add(stop);p.then(v=>end(ok,v),e=>end(no,e));
});
export const wait=()=>state?Promise.resolve(true):within(load(),LOAD_MS,'폰 AI를 불러오는 데 너무 오래 걸려서 멈췄어요. 잠시 뒤에 다시 보내 주세요');
export function load(base=new URL('../data/',import.meta.url)){
 if(off)return Promise.resolve(false);
 return loading||=(async()=>{
  const [wasm,bin]=await Promise.all([bytes(new URL('router.wasm',base)),bytes(new URL('router.bin',base))]);
  const dv=new DataView(bin);if(dv.getUint32(0)!==0x434c5231)throw Error('router format');
  const n=dv.getUint32(4,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(bin,8,n))),at=8+n;
  const {instance}=await WebAssembly.instantiate(wasm,{}),W=instance.exports,T=new Map(H.t.map(x=>[x[0],x]));
  const view=(k)=>{const [,o,s,t]=T.get(k),len=s.reduce((a,b)=>a*b,1);return t==='int8'?new Int8Array(bin,at+o,len):new Float32Array(bin,at+o,len)};
  const put=k=>{const v=view(k),p=W.grab(v.byteLength);if(!p)throw Error('router memory');new Uint8Array(W.memory.buffer,p,v.byteLength).set(new Uint8Array(v.buffer,v.byteOffset,v.byteLength));return p};
  if(!W.init())throw Error('router memory');
  for(let l=0;l<LAYERS;l++){
   'qkvogud'.split('').forEach((c,i)=>{const [r,k]=T.get(c+l)[2];W.setm(i,l,put(c+l),put(c+l+'.s'),r,k)});
   for(let i=0;i<6;i++)W.setn(i,l,put('n'+i+'_'+l));
  }
  W.setn(6,0,put('on'));
  for(const g of [0,1])for(let s=0;s<2;s++){const a=new Float32Array(W.memory.buffer,W.rp(g,s),NMAX*128),b=g?1e6:1e4;for(let t=0;t<NMAX;t++)for(let j=0;j<128;j++)a[t*128+j]=(s?Math.sin:Math.cos)(t/Math.pow(b,2*j/256))}
  // the header, embeddings and head stay in script memory; the big matrices now live in the module
  const copy=k=>view(k).slice();
  state={W,labels:H.labels,ids:H.ids,byte0:H.byte0,score:H.score,vocab:new Map(H.vocab.map((x,i)=>[x,i])),emb:copy('emb'),es:copy('emb.s'),hw:copy('hw'),hb:copy('hb')};
  return true;
 })(); // a failed load is remembered: the app then keeps working with its rules alone
}
// SentencePiece merges, highest score first
export function tokenize(text,S=state){
 const p=[...text.replace(/ /g,'▁')];const id=s=>S.vocab.get(s);
 for(;;){
  let best=-Infinity,at=-1;
  for(let i=0;i+1<p.length;i++){const k=id(p[i]+p[i+1]);if(k!==undefined&&S.score[k]>best){best=S.score[k];at=i}}
  if(at<0)break;p.splice(at,2,p[at]+p[at+1]);
 }
 const o=[];for(const s of p){const k=id(s);if(k!==undefined)o.push(k);else for(const b of new TextEncoder().encode(s.replace(/▁/g,' ')))o.push(S.byte0+b)}
 return o;
}
let queue=Promise.resolve();
const pause=()=>new Promise(r=>setTimeout(r,0));
async function run(text,job={}){
 if(job.off)throw halt('멈춤');
 const S=state,W=S.W,t=text.replace(/\s+/g,' ').trim();
 const nl=S.vocab.get('\n'),head=[S.ids.bos,S.ids.sot,...tokenize('user\n')],body=tokenize(t).slice(0,NMAX-16),tail=[S.ids.eot,nl,S.ids.sot,...tokenize('model\n')];
 const ids=[...head,...body,...tail],n=ids.length,k=Math.sqrt(D);
 let x=new Float32Array(W.memory.buffer,W.buf(),n*D);
 ids.forEach((q,i)=>{const s=S.es[q]*k;for(let j=0;j<D;j++)x[i*D+j]=S.emb[q*D+j]*s});
 for(let l=0;l<LAYERS;l++){W.layer(l,n);if(l%3===2){await pause();if(job.off)throw halt('멈춤')}} // keep the screen alive
 W.final(n);x=new Float32Array(W.memory.buffer,W.buf(),n*D);
 const f=new Float32Array(2*D);
 f.set(x.subarray((n-1)*D,n*D),0);
 for(let i=head.length;i<n-tail.length-1;i++)for(let j=0;j<D;j++)f[D+j]+=x[i*D+j];
 for(const o of [0,D]){let s=0;for(let j=0;j<D;j++)s+=f[o+j]**2;s=8/Math.max(1e-12,Math.sqrt(s));for(let j=0;j<D;j++)f[o+j]*=s}
 const C=S.labels.length,o=new Array(C);let mx=-Infinity;
 for(let c=0;c<C;c++){let s=S.hb[c];for(let j=0;j<2*D;j++)s+=S.hw[c*2*D+j]*f[j];o[c]=s;if(s>mx)mx=s}
 let z=0;for(let c=0;c<C;c++)z+=o[c]=Math.exp(o[c]-mx);
 return {p:o.map(v=>v/z),n};
}
/* probabilities over the registered experiments, unknown and tool orders, best first */
export async function classify(text){
 if(!state)return null;
 const flag={},job=queue.then(()=>run(text,flag));queue=job.catch(()=>{});
 const {p}=await within(job,RUN_MS,'폰 AI가 너무 오래 걸려서 멈췄어요. 다시 보내 주세요',flag);return p.map((v,i)=>[state.labels[i],v]).sort((a,b)=>b[1]-a[1]);
}
