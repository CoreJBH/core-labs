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
let count=0;
for(const [q,w] of [['금 60% 은 60% 녹는점','합계'],['금 -5% 은 녹는점','합계'],['금 55 AT% 은 녹는점','원자'],['식초 산도 -5% pH','확인'],['식초 산도 0% pH','확인'],['식초 8 WT% pH','밀도'],['소금 -5% 어는점','확인'],['소금 -10g 몇 몰','질량'],['철','철로'],['구리','구리로'],['주석','주석으로'],['금','금으로'],['은','은으로'],['니켈','니켈로']]){
 const p=await route(q);assert.ok(p.ask?.q.includes(w),q+' '+p.ask?.q);assert.ok(p.ask.chips.every(x=>!/분자 계산|물에 녹/.test(x)));count++;
}
for(const [q,k,w] of [['금 30% 은 70% 녹는점','x',30],['은 70% 금 30% 녹는점','x',30],['식초 7 g/100 mL pH','ac',7],['물 500g에 소금 10g 몇 몰','g',10],['소금 1 KG 몇 몰','g',1000],['소금 2.5 MG 몇 몰','g',.0025],['소금 10g 물 0.5 l 어는점','w',500]]){
 const p=await route(q);assert.equal(p.steps[0]?.v[k],w,q);count++;
}
for(const [temp,w] of [[911,'BCC'],[912,'FCC'],[1394,'BCC'],[1538,'액상']]){
 await actual('순철 '+temp+'℃ 구조','ironphase',r=>assert.ok(r._phase.includes(w)));count++;
}
for(const x of [1,3,7,10]){
 await actual('식초 '+x+' g/100 mL pH','vinegarph',r=>{const h=10**(-r._ph);assert.ok(Math.abs(h*h/(x*10/60.052-h)-10**-4.756)<1e-12)});count++;
}
console.log('Extended routing, units, equilibrium, boundaries, wording:',count,'PASS');
