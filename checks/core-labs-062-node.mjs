import fs from 'node:fs/promises';import {registerHooks} from 'node:module';import {pathToFileURL} from 'node:url';
const base=process.cwd();
class CanvasRenderingContext2D {get font(){return this._font||'10px sans-serif'}set font(v){this._font=v}}
const noop=()=>{};globalThis.CanvasRenderingContext2D=CanvasRenderingContext2D;globalThis.ResizeObserver=class{observe(){}};
const ctx=()=>new Proxy(new CanvasRenderingContext2D(),{get(t,k){if(k==='measureText')return s=>({width:String(s).length*6});if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>({addColorStop:noop});return k in t?t[k]:noop}});
const elem=()=>({getContext:()=>ctx(),clientWidth:360,style:{},append:noop,appendChild:noop,setAttribute:noop,addEventListener:noop});
globalThis.document={createElement:elem,documentElement:{dataset:{}},querySelector:()=>null};
const fetch0=globalThis.fetch;globalThis.fetch=async(u,...a)=> /^(?:data|vendor)\//.test(String(u))?new Response(await fs.readFile(base+'/app/'+u)):fetch0(u,...a);
registerHooks({resolve(spec,ctx,next){if(spec==='./main.js')return {url:'data:text/javascript,export const act=()=>%7B%7D,title=()=>%7B%7D',shortCircuit:true};return next(spec,ctx)}});
const imp=async p=>import(pathToFileURL(base+'/app/js/'+p+'.js').href)
const DB=await imp('chemdb');await DB.elements();await DB.load();const LB=await imp('lab');await LB.ready();const GD=await imp('guide');
import assert from 'node:assert/strict';
const route=q=>GD.interpret(q,null,()=>({steps:[],notes:[]}));
const actual=async(q,id,check)=>{const p=await route(q);assert.equal(p.steps[0]?.id,id,q);const x=await LB.run(id,p.steps[0].v);check(x);return x;};
assert.match((await route('금이랑 은 섞으면 녹는점')).ask.q,/질량비/);
await actual('금 50 wt% + 은 50 wt% 녹는 범위','pdmelt',r=>{assert.ok(r._m.sol>=961&&r._m.liq<=1065);assert.ok(r._m.sol<r._m.liq);assert.equal(r._m.liq.toFixed(1),'1016.0')});
await actual('식초 pH 얼마야','vinegarph',r=>assert.ok(Math.abs(r._ph-2.42)<.02));
await actual('산도 7% 식초 pH','vinegarph',r=>assert.ok(r._ph<2.42));
await actual('소금 10g을 물 200ml에 녹이면 몇 몰이야','amount',r=>assert.ok(Math.abs(r._n-10/58.44)<1e-4));
await actual('염화나트륨 5g은 몇 몰이야?','amount',r=>assert.ok(Math.abs(r._n-5/58.44)<1e-4));
assert.match((await route('물 어는점에 소금 넣으면')).ask.q,/어는점이 내려가요/);
await actual('소금 10 g을 물 500 g에 넣으면 어는점','collig',r=>assert.ok(Math.abs(r._d-1.19)<.02));
await actual('철 600도에서 무슨 구조야','ironphase',r=>assert.match(r._phase,/BCC/));
await actual('순철 1000 °C 결정 구조','ironphase',r=>assert.match(r._phase,/FCC/));
for (const q of ['알루미늄','구리 분자 계산','금 물에 녹여줘']) {const p=await route(q);assert.equal(p.steps.length,0);assert.match(p.ask.q,/금속 고체/);assert.ok(p.ask.chips.every(x=>!/분자|물에 녹/.test(x))); }
assert.match((await route('알루미늄')).ask.q,/알루미늄으로/);
console.log('Targeted routing/values: 13 scenarios + particle check PASS');
const c=await LB.check();const failed=c.filter(x=>!x.ok);console.log(JSON.stringify({count:c.length,passed:c.length-failed.length,failed},null,2)); assert.equal(failed.length,0);
const qset=JSON.parse(await fs.readFile(base+'/checks/ask.json','utf8'));const {direct}=await imp('intent');const overrides=[];for(const [q,want] of qset){const d=direct(q);if(d)overrides.push({q,want,got:d.steps[0]?.id??'ask'})}console.log('Existing-question direct overrides',JSON.stringify(overrides));
