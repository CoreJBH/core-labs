import { num, txt, one, S } from './lab.js';
import * as DB from './chemdb.js';
const E = []; export default E;
const f = '계산기와 안전';
E.push({ id:'amount', f, n:'질량에서 몰수 구하기', d:'질량을 몰질량으로 나누어 몰수를 계산해요.', kw:'몰수 물질량', src:'물질 목록의 몰질량, n = m/M', err:'순수한 물질의 질량 기준이에요.', in:[txt('q','물질','소금'),num('g','질량','g',10,0,1e9)], async run(v) {
 await DB.elements(); await DB.load(); const s=DB.get(v.q.toLowerCase())||DB.spot(v.q)[0]?.s; if(!s || !(s.M>0)) throw Error('몰질량 자료가 없어요.');
 const n=v.g/s.M; return {big:['몰수',S(n,5)+' mol', '반응·손실이 없다고 가정한 용질의 양이에요.'],L:[['몰수',`~n~ = {~m~ / ~M~} = { ${v.g} g / ${S(s.M,5)} g/mol} = **${S(n,5)} mol**`]],res:[['몰질량',S(s.M,5)+' g/mol'],['질량',v.g+' g']],_n:n};
}, ex:()=>[['소금 10 g은 몇 몰이야?',{q:'소금',g:10}]],chk:[[{q:'소금',g:10},r=>r._n,10/58.44,.0001,'NaCl 10 g']]});
E.push({id:'vinegarph',f:'용액과 전기화학',n:'식초의 pH',d:'아세트산의 약산 평형으로 pH를 어림해요.',kw:'산도 아세트산 pH',src:'25 °C 아세트산 pKa 4.756 (앱의 산 해리 자료)',err:'다른 산, 염, 활동도 및 온도의 영향은 제외해요. 실제 pH는 제품별로 재야 해요.',in:[num('ac','산도 (100 mL당 아세트산)','g',5,.001,20)],run(v){
 const c=v.ac*10/60.052, ka=10**(-4.756), h=2*ka*c/(Math.sqrt(ka*ka+4*ka*c)+ka), ph=-Math.log10(h);
 return {big:['예상 pH',ph.toFixed(2),`산도 ${v.ac} g/100 mL, 25 °C의 근사값이에요.`],L:[['농도',`~C~ = ${S(c,5)} mol/L`],['약산 평형','~K~_a = {[H^+][Ac^-] / [HAc]}'],['pH',`−log[H^+] = **${ph.toFixed(2)}**`]],res:[['아세트산 농도',S(c,5)+' mol/L']],_ph:ph};
},ex:()=>[['산도 5% 식초 pH',{ac:5}]],chk:[[{ac:5},r=>r._ph,2.42,.02,'아세트산 50 g/L']]});
E.push({id:'ironphase',f:'결정과 전자',n:'순철의 온도별 결정 구조',d:'상압 평형에서 순철의 결정 구조를 알려줘요.',kw:'알파철 감마철 델타철 BCC FCC',src:'순철의 상압 평형 변태 온도 약 912, 1394, 1538 °C',err:'순철 평형 기준이며 탄소량·합금 원소·가열 및 냉각 이력에 따라 달라져요.',in:[num('T','온도','°C',600,0,3000)],run(v){
 const close=[912,1394,1538].some(x=>Math.abs(v.T-x)<1), phase=v.T<912?'α-철 (체심입방, BCC)':v.T<1394?'γ-철 (면심입방, FCC)':v.T<1538?'δ-철 (체심입방, BCC)':'액상 (결정 구조 없음)';
 return {big:['순철의 상',phase,`상압 평형, ${v.T} °C${close?' (변태 온도 부근으로 두 상이 공존할 수 있어요.)':''}`],L:[['상압 평형','912 °C 미만 α-철, 912~1394 °C γ-철, 1394~1538 °C δ-철, 그 이상 액상']],res:[['온도',v.T+' °C']],_phase:phase};
},ex:()=>[['철 600도에서 결정 구조는?',{T:600}]],chk:[[{T:600},r=>r._phase.includes('BCC')?1:0,1,0,'순철 600 °C BCC']]});
