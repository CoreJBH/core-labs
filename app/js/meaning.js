import {vocabulary} from './domain-data.js';
// Do not infer an experiment from a unit alone. Both spans must be present, disjoint.
const restricted=new Set(['retro','safe','mixany','prop','unit']);
const entries=Object.entries(vocabulary).filter(([id])=>!restricted.has(id)).map(([id,[a,b]])=>[id,a.sort((x,y)=>y.length-x.length),b.sort((x,y)=>y.length-x.length)]);
const compact=t=>t.normalize('NFKC').replace(/\s+/gu,'').toLowerCase();
export function signals(text){
 const s=compact(text);
 const paired=[],single=[];
 for(const [id,topics,results]of entries){
   let one=false,both=false;
   for(const token of topics){
     if(!s.includes(token))continue;
     if(token.length>=2)one=true;
     const rem=s.replace(token,'_');
     if(results.some(f=>rem.includes(f))){both=true;break}
   }
   if(id==='henry'&&/상전이|삼중점|임계점/.test(s)&&!/용해|녹는/.test(s))continue;
   if(id==='nernst'&&/태양전지/.test(s))continue;
   if(id==='gvisc'&&/유리전이/.test(s))continue;
   if(id==='therm'&&/반응속도|확산거리/.test(s))continue;
   if(both)paired.push(id);
   if(one||results.some(f=>f.length>=3&&s.includes(f)))single.push(id);
 }
 return {paired,single};
}
export function outside(t){
 const q=compact(t);
 if(/견적|얼마에사|얼마에팔|택배|파는곳|어디서(?:사|구)|배송|중고|상품|수리|신고|보험|청구서|서비스센터|설치비|할인|쇼핑|판매처|시중가격|분리수거/.test(q))return true;
 if(/그만|필요없|하지마|됐어|취소|중단|못하겠|하지않(?!고|는|으)|하지말|초기화|다음에|다시나중에|안해도|삭제|지워|하지않을|기억해|저장해/.test(q))return true;
 if(/시간표|가사|운세|점심|문장.*바꿔|영어로|일본어|중국어|삼행시|글쓰기|글씨|앱에서|프린트|저장위치|텍스트크기|글자크기|테마|메뉴|보내줘|자기소개|강의추천/.test(q))return true;
 if(/먹어|마시면|복용|응급|통증|상처|진료|치료|다쳤|의료|아픈|아팠|약국|처방|건강|(?<!반)감기|기침|두통|몸살|열이나|체했|멀미|알레르기|알러지|화상입|뜨거운물에데/.test(q))return true;
 if(/내일|어제|오늘날씨|현재날씨|우리동네|지난번|지난주|아까그|그때그|찾아가|지도앱|길찾기|주변에|날씨|전화해|실시간/.test(q))return true;
 if(/한번에(?:다|모두)|둘을같이|여러개|둘다|모두계산|동시에|각각계산해줘/.test(q))return true;
 return false;
}
export function physicalConflict(t){
 const s=t.normalize('NFKC').toLowerCase().replace(/−/g,'-').replace(/(안|바깥|봉|관)\s*지름/g,'$1지름');
 const quantity={두께:/^(?:mm|μm|nm|cm|m|밀리미터|미터)$/,지름:/^(?:mm|μm|nm|cm|m|밀리미터|미터)$/,전압:/^(?:mv|v|kv|볼트)$/,부피:/^(?:l|ml|μl|리터|밀리리터|cm3|m3)$/,넓이:/^(?:cm2|m2|mm2)$/,파장:/^(?:nm|μm|m)$/};
 for(const m of s.matchAll(/(두께|지름|전압|부피|넓이|파장)(?:은|는|이|가)?\s*[:=]?\s*([+-]?(?:\d+[.]?\d*|[.]\d+)(?:e[+-]?\d+)?)\s*(밀리미터|미터|밀리리터|리터|초|분|시간|기압|그램|암페어|볼트|도|%|[a-zμ]+[23]?)/gu)){
   if(!quantity[m[1]].test(m[3])||(m[1]!=='전압'&&+m[2]<=0))return true;
 }
 return false;
}
// Only unambiguous direct units of a known measure. Unit aliases preserve magnitude.
const fixed={
 prep:{'M':'c','mol/L':'c','mL':'V'},resis:{A:'I',m:'L'},electro:{A:'I',min:'t','분':'t','cm²':'A'},
 brine:{'°C':'T','도':'T','wt%':'w'},qdot:{nm:'d'}
};
export function literalUnits(text,e){
 const units=fixed[e.id];
 if(e.id==='tern'&&/3원계/.test(text)&&!/[0-9]/.test(text.replace('3원계','')))return {};
 if(!units||/[=<>:~±≈]|(?:이상|이하|대신|아니|말고|약간|범위|정도|미만|초과|또는|에서부터|내지)/u.test(text))return null;
 const v={};let matched=0;
 const s=text.replace(/(\d)미터(?![가-힣]*미터)/gu,'$1m').replace(/−/g,'-').replace(/영하\s*(?=\d)/gu,'-').replace(/℃/gu,'°C');
 const rem=s.replace(/(^|[^\d.+-])([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*(mol\/L|mL|wt%|cm²|°C|min|nm|A|M|m|도|분)(?![A-Za-z0-9/²³])/gu,(_,pre,num,u)=>{
   const k=units[u], i=e.in.find(a=>a.k===k);
   if(!i||i.if||i.one||i.txt||Object.hasOwn(v,k)||!Number.isFinite(+num)||!(+num>=i.lo&&+num<=i.hi))return _;
   if(i.u!==u&&!(u==='도'&&i.u==='°C'||u==='M'&&i.u==='mol/L'||u==='분'&&i.u==='min'))return _;
   v[k]=+num;matched++;return pre+' ';
 });
 if(!matched||/\d/.test(rem))return null;
 return v;
}
