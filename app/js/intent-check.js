import {targets,withdrawn} from "./semantic.js";
// Deterministic evidence takes precedence over weak one-word matches.
const rules={
  lechat:/평형.*(?:옮|이동|밀리|밀림|치우)|르샤틀리에/u,
  qk:/반응(?:몫|지수)|평형상수.*(?:대소|비교|크냐|작냐)/u,
  rxn:/(?:자발|저절로).*(?:반응|진행)|반응.*(?:자발|저절로)/u,
  revkin:/정반응.*역반응.*(?:속도|시간)|양방향.*속도/u,
  pourbaix:/푸베|포베|pourbaix|전위.*(?:산성도|ph|부동태)|ph.*전위/u,
  corr:/부식.*(?:년|두께|깊이|속도|침식)|부식률/u,
  beer:/흡광|(?:빛|광)흡수.*농도/u,
  henry:/헨리(?:상수|법칙)|(?:탄산|용존).*(?:기체|압력)/u,
  ionic:/이온세기|활동도계수/u,
  buffer:/완충(?:액|용액)/u,
  dew:/이슬(?:점|맺)|결로온도/u,
  vapor:/증기압|감압.*(?:끓|비점)/u,
  brine:/(?:소금|염수|염화나트륨).*(?:얼음|결빙|얼리|얼기|어는점)/u,
  collig:/(?:설탕|포도당|용질|자당|요소|부동액).*(?:얼기|얼음|어는|끓는|비점)|총괄성/u,
  hallp:/(?:입계|결정립).*(?:항복|강도)|홀페치/u,
  pull:/인장(?:시편|강도|시험)|(?:잡아당|늘린).*(?:응력|변형률)/u,
  fatig:/피로(?:수명|한도|파괴)|반복하중.*(?:사이클|끊어|파괴)/u,
  beam:/외팔보|(?:보의|양끝).*(?:처짐|처지|굽힘|휘어)/u,
  crack:/균열.*(?:임계|파괴|길이)|파괴인성/u,
  sinter:/소결.*(?:크기|성장)|분말.*(?:소결|입성장)/u,
  siox:/(?:웨이퍼|실리콘).*(?:산화|산소)|산화막.*(?:성장|두께)/u,
  nucl:/핵생성|임계핵|핵.*(?:최소크기|최소반지름)/u,
  dens:/격자.*밀도|결정.*이론밀도/u,
  dspc:/브래그|면간(?:거리|격)|밀러지수.*간격/u,
  photo:/광전효과|일함수|빛.*(?:나오는|튀어나).*(?:전자|에너지)/u,
  band:/밴드구조|띠구조|상태밀도/u,
  wet:/접촉각|액적.*젖/u,
  visco:/고유점도|분자량.*점도|점도.*분자량/u,
  wlf:/wlf|시간온도중첩/u,
  prep:/(?:시약|용액).*(?:조제|필요량|필요한질량)|몰농도.*(?:필요|질량|무게)/u,
  dilu:/희석|원액.*묽|진한용액.*물.*(?:넣|채우)/u,
  pdlever:/지렛대|레버룰|상태도.*상분율/u,
  pdmelt:/액상선|고상선|합금.*(?:다녹|녹는범위|녹기시작)/u,
  pdcouple:/확산쌍|두금속.*(?:계면|반응층)|금속.*경계.*반응층/u,
  pdsolvus:/고용(?:한계|도한계)|고용.*석출량/u,
};
const pairs=Object.entries(rules);
export function precise(text){
 const s=text.normalize('NFKC').toLowerCase().replace(/\s+/gu,'');
 return [...new Set([...targets(s),...pairs.filter(([k,re])=>re.test(s)).map(([k])=>k)])];
}
export function conflict(t){
 const w=withdrawn(t);if(w===true)return true;
 const s=t.normalize('NFKC').replace(/−/gu,'-');
 if(/하지\s*마|빼고|(?:말고|아니고)\s*(?:뭐|뭔|$)|설명만|(?:회사|연구소)\s*채용|(?:약은|교체\s*비용|구매\s*링크|마셔도|알레르기|시험\s*답안|파일명|기록\s*삭제)/u.test(s))return true;
 const fields=new Set();let loose='';
 const dims={온도:/^(?:도|°C|K)$/i,압력:/^(?:[kM]?Pa|bar|atm|기압|mmHg)$/i,전류:/^(?:[μum]?A|암페어)$/i,질량:/^(?:[μumk]?g|그램|킬로그램)$/i,길이:/^(?:[μucmnk]?m|미터)$/i,시간:/^(?:초|분|시간|s|min|h)$/i,습도:/^%$/,농도:/^(?:M|mM|%|ppm|mol\/L)$/i};
 for(const m of s.matchAll(/(온도|습도|전류|압력|질량|시간|길이|농도)(?:은|는|가|이)?\s*[:=]?\s*([-+]?\d+(?:\.\d+)?(?:e[-+]?\d+)?)\s*(°C|암페어|킬로그램|그램|미터|기압|시간|도|초|분|%|[a-zA-Zμ]+(?:\/[a-zA-Z]+)?)/gu)){
  const [,key,val,unit]=m;
  if(!dims[key].test(unit)&&new RegExp(key+'\\s*[-+]?\\d').test(m[0])){loose='near';continue} // 'oxygen 30 deg': next to each other, not said to be equal
  if(key==='전류' && /^(?:μ|m|u)?A\/cm$/iu.test(unit) && /부식/.test(s))continue;
  if(!dims[key].test(unit))return true;
  if(fields.has(key))return 'twice';
  fields.add(key);
  if(key==='습도'&&(+val<0||+val>100))return true;
  if(['길이','질량','시간'].includes(key)&&+val<0)return true;
 }
 const domains=[/점도|분자량/,/도금|전기분해/,/접합|태양전지/,/인장|경도|담금질/,/이슬점|습도/,/열전도/,/부식/,/유리전이/,/밴드갭|띠구조/].filter(re=>re.test(s));
  if(domains.length>1&&/동시|한\s*번에|둘\s*다|하고|이야|구하고|이랑/u.test(s))return true;
 return w||loose||false;
}
export const clarify=()=>({steps:[],notes:[],by:'ask',log:[],ask:{q:'실험 하나를 골라 조건마다 값과 단위를 하나씩 적어 주세요.',chips:[]}});

