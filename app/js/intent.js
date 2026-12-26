import * as DB from './chemdb.js';
import { J } from './ui.js';
const salt=/(?:소금|염화나트륨|\bNaCl\b)/i, gold=/(?<![가-힣백])금(?=$|[^가-힣]|이랑|과|을|의|은|도)|\bAu\b/i, silver=/(?<![가-힣])은(?=$|[^가-힣]|이랑|과|을|의|는|도)|\bAg\b/i;
const mass='([+-]?\\d+(?:\\.\\d+)?)\\s*(kg|mg|g|그램|킬로그램|밀리그램)(?![a-z])';
const grams=m=>+m[1]*({kg:1000,킬로그램:1000,mg:.001,밀리그램:.001}[m[2].toLowerCase()]||1);
const waterMass=t=>{const m=t.match(new RegExp('물\\s*'+mass,'i'));if(m)return {g:grams(m),approx:false};const v=t.match(/물\s*([+-]?\d+(?:\.\d+)?)\s*(ml|l|리터|밀리리터)/i);return v?{g:+v[1]*(/^(L|리터)$/i.test(v[2])?1000:1),approx:true}:null;};
const exp=(id,v,notes=[])=>({steps:[{do:'exp',id,v}],notes,by:'intent',kind:'exp',log:[]});
const ask=(q,chips=[])=>({steps:[],notes:[],ask:{q,chips},by:'ask',log:[]});
export function direct(t){
 t=t.replace(/[−－]\s*/g,'-').replace(/-\s+(?=\d)/g,'-').replace(/(\d)\s+(?=wt\s*%)/gi,'$1');
 if(gold.test(t)&&silver.test(t)&&/녹는\s?(점|온도|범위)|융점|고상선|액상선|다\s?녹|녹기/.test(t)){
  if(/(?:mol|at|원자|몰)\s*%/i.test(t))return ask('금·은 합금의 원자 조성 대신 질량%로 알려 주세요.');
  const parts=[...t.matchAll(/(금|은|Au|Ag)\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*(?:wt\s*%|질량\s*%|%)/gi)];
  if(parts.length){
   const au=parts.map(m=>/^(금|Au)$/i.test(m[1])?+m[2]:100-Number(m[2]));
   if(parts.length!==t.split('%').length-1 || parts.length>2 || au.some(n=>n<0||n>100||Math.abs(n-au[0])>1e-6)
     || (parts.length===2 && /^(금|Au)$/i.test(parts[0][1])===/^(금|Au)$/i.test(parts[1][1])))
    return ask('금과 은의 질량비를 확인해 주세요. 각 비율은 0~100%이고 합계는 100%여야 해요.');
   return exp('pdmelt',{s:'Ag-Au',x:au[0]});
  }
  return ask('금과 은은 연속 고용체를 이루므로 섞는 비율에 따라 녹기 시작하는 온도와 완전히 녹는 온도가 달라요. 금·은의 질량비를 알려 주세요.',['금 50 wt% + 은 50 wt% 녹는 범위']);
 }
 if(/식초/.test(t)&&/pH|산도/i.test(t)&&!/적정|중화|섞|넣|희석|반응|베이킹소다/.test(t)){
  if(/wt\s*%|질량\s*%/i.test(t))return ask('질량%를 g/100 mL 산도로 바꾸려면 식초의 밀도가 필요해요. 제품에 표시된 산도(g/100 mL)를 알려 주세요.');
  const acid=[...t.matchAll(/([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*(?:%|g\s*\/\s*100\s*ml)/gi)], c=acid[0];
  if(acid.length>1 || (c && (+c[1]<.001||+c[1]>20)) || (!c && /[\d%]/.test(t)))
   return ask('표시 산도를 확인해 주세요. 0.001~20 g/100 mL 범위에서 한 가지 값만 입력해 주세요.');
  return exp('vinegarph',{ac:c?+c[1]:5},c?['표시 산도를 g/100 mL로 해석했어요.']:['산도가 없어서 아세트산 5 g/100 mL인 식초를 예로 계산했어요.']);
 }
 if(/몇\s*몰(?!\s*농도)|몰수|물질량|몇\s*mol(?!\s*\/)/i.test(t)&&!/반응|생성|필요한|수득|당량|농도/.test(t)){
  if(new RegExp('-\\s*\\d+(?:\\.\\d+)?\\s*(?:kg|mg|g|그램|킬로그램|밀리그램)','i').test(t))return ask('질량은 0 이상으로 입력해 주세요.');
  const xs=DB.spot(t).filter(x=>x.s.key!=='water');
  let x=xs.find(x=>new RegExp('^\\s*'+mass,'i').test(t.slice(x.i+x.w.length)));
  if(x){const m=t.slice(x.i+x.w.length).match(new RegExp('^\\s*'+mass,'i'));return exp('amount',{q:x.s.key,g:grams(m)});}
  if(salt.test(t)){const m=t.match(new RegExp('(?:소금|염화나트륨|NaCl)\\s*'+mass,'i'));if(m)return exp('amount',{q:'소금',g:grams(m)});}
 }
 if(salt.test(t)&&/어는\s?점|얼어|얼\s?기|동결/.test(t)&&!/외부|얼음\s?(양|비율)|공정|부동액|몰랄/.test(t)){
  const m=t.match(new RegExp('(?:소금|염화나트륨|NaCl)\\s*'+mass,'i')), w=waterMass(t);
  if(m&&w&&grams(m)>=0&&w.g>0){const g=grams(m), molal=g/58.44/w.g*1000; if(g===0||molal>=1)return exp('brine',{s:'NaCl',w:100*g/(g+w.g),T:0},w.approx?['물 1 mL를 약 1 g으로 보았어요.']:[]);return exp('collig',{u:'NaCl',g,s:'water',w:w.g},w.approx?['물 1 mL를 약 1 g으로 보았어요.']:[]);}
  const c=t.match(/([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*(?:wt\s?%|질량\s?%|%)/i);if(c&&(+c[1]<0||+c[1]>=100))return ask('소금의 질량 비율을 확인해 주세요.');if(c)return exp('brine',{s:'NaCl',w:+c[1],T:0});
  return ask('소금을 넣으면 물의 어는점이 내려가요. 정확한 온도는 농도에 따라 달라지므로 소금 질량과 물의 양을 알려 주세요.',['소금 10 g을 물 500 g에 넣으면 어는점']);
 }
 if(/(?<![가-힣])(?:순철|철)(?=$|[^가-힣]|은|의|이|을)|\bFe\b/.test(t)&&/구조|무슨\s?상|어떤\s?상/.test(t)&&!/강철|탄소강|주철|탄소|합금|산화철|wt\s?%|\bFe-/.test(t)){
  const m=t.match(/([+-]?\d+(?:\.\d+)?)\s*(?:°\s?C|℃|도)/);if(m)return exp('ironphase',{T:+m[1]},['순철, 상압 평형으로 계산해요.']);
 }
 return null;
}
export function metalNamed(t){const subs=DB.spot(t);const hit=subs.find(x=>/^(?:Al|Fe|Ag|Au|Cu|Ni|Zn|Mg|Ti|W|Pt|Co|Cr|Sn|Pb|Na|K|Li|Ca)$/.test(x.s.f||'')||/^(?:알루미늄|철|은|금|구리|니켈|아연|마그네슘|타이타늄|티타늄|텅스텐|백금|코발트|크로뮴|주석|납|나트륨|칼륨|리튬|칼슘)$/.test(x.s.ko||''))?.s;if(hit)return hit;const named=['알루미늄','마그네슘','타이타늄','티타늄','텅스텐','백금','코발트','크로뮴','구리','니켈','아연','주석','납','철','금','은','나트륨','칼륨','리튬','칼슘'].find(n=>new RegExp('(?<![가-힣])'+n+'(?=$|[^가-힣]|이랑|하고|은|는|이|가|을|를|의|과|와|도|에|로|으로)').test(t));return named?{ko:named}:null;}
export function metalAsk(t){const m=metalNamed(t);if(!m)return null;const n=m.ko||m.name;return {q:`${n}${J(n,'으로')} 무엇을 알아볼까요? 금속 고체는 보통 분자가 아니라 결정으로 다뤄요.`,chips:[`${n} 녹는점`,`${n} 밀도`,`${n} 결정 구조`]};}
