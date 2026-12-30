// What the person actually named. Reads substances and materials from the order and hands them to the chosen experiment.
// A reaction is only written when it is in the app's own list or follows a fixed textbook pattern and its atoms balance; otherwise the app asks back.
import * as H from './thermo.js';import * as DB from './chemdb.js';import {J} from './ui.js';
/* ---- names ---- */
const T=(s,k)=>s.trim().split(/\s+/).map(x=>{const i=x.lastIndexOf('=');return [x.slice(0,i).replace(/_/g,' '),x.slice(i+1),k]});
const CHEM=T(`물=H2O 수증기=H2O 스팀=H2O 증류수=H2O 얼음=H2O 수소=H2 산소=O2 질소=N2 공기=AIR 대기=AIR 오존=O3 암모니아=NH3 암모니아수=NH3 메탄=CH4 메테인=CH4 천연가스=CH4 도시가스=CH4 에탄=C2H6 에테인=C2H6 프로판=C3H8 프로페인=C3H8 부탄=C4H10 뷰테인=C4H10 부테인=C4H10 에틸렌=C2H4 에텐=C2H4 아세틸렌=C2H2 에타인=C2H2 프로필렌=C3H6 프로펜=C3H6 벤젠=C6H6 톨루엔=C7H8 헥산=C6H14 헥세인=C6H14 사이클로헥세인=C6H12 사이클로헥산=C6H12 옥탄=C8H18 옥테인=C8H18 메탄올=CH3OH 에탄올=C2H5OH 알코올=C2H5OH 아세톤=C3H6O 아세트산=CH3COOH 초산=CH3COOH 빙초산=CH3COOH 식초=CH3COOH 폼산=HCOOH 개미산=HCOOH 글리세롤=C3H8O3 글리세린=C3H8O3 아닐린=C6H7N 나프탈렌=C10H8 클로로포름=CHCl3 클로로폼=CHCl3 사염화탄소=CCl4 이황화탄소=CS2 폼알데하이드=CH2O 포름알데히드=CH2O 포도당=C6H12O6 글루코스=C6H12O6 설탕=C12H22O11 자당=C12H22O11 요소=CH4N2O 벤조산=C7H6O2 옥살산=C2H2O4 이산화탄소=CO2 탄산가스=CO2 드라이아이스=CO2 일산화탄소=CO 일산화질소=NO 산화질소=NO 이산화질소=NO2 사산화이질소=N2O4 아산화질소=N2O 오산화이질소=N2O5 이산화황=SO2 아황산가스=SO2 삼산화황=SO3 황화수소=H2S 염화수소=HCl 염산=HCl 위산=HCl 황산=H2SO4 질산=HNO3 인산=H3PO4 붕산=H3BO3 플루오린화수소=HF 불화수소=HF 불산=HF 브로민화수소=HBr 브롬화수소=HBr 아이오딘화수소=HI 요오드화수소=HI 사이안화수소=HCN 시안화수소=HCN 과산화수소=H2O2 과산화수소수=H2O2 하이드라진=N2H4 포스핀=PH3 실레인=SiH4 실란=SiH4 다이보레인=B2H6 염소=Cl2 염소가스=Cl2 브로민=Br2 브롬=Br2 아이오딘=I2 요오드=I2 플루오린=F2 불소=F2 탄소=C 흑연=C 숯=C 코크스=C 목탄=C 카본=C 다이아몬드=C(d) 황=S 인=P 백린=P 적린=P 규소=Si 실리콘=Si 웨이퍼=Si 붕소=B 모래=SiO2 실리카=SiO2 석영=SiO2 규사=SiO2 이산화규소=SiO2 산화규소=SiO2 알루미나=Al2O3 마그네시아=MgO 지르코니아=ZrO2 티타니아=TiO2 이산화타이타늄=TiO2 이산화티타늄=TiO2 이산화티탄=TiO2 산화타이타늄=TiO2 산화티타늄=TiO2 생석회=CaO 소석회=Ca(OH)2 석회수=Ca(OH)2 석회석=CaCO3 대리석=CaCO3 분필=CaCO3 조개껍데기=CaCO3 달걀껍데기=CaCO3 방해석=CaCO3 석고=CaSO4 카바이드=CaC2 탄화칼슘=CaC2 베이킹소다=NaHCO3 식소다=NaHCO3 중조=NaHCO3 중탄산나트륨=NaHCO3 탄산수소나트륨=NaHCO3 소다회=Na2CO3 세탁소다=Na2CO3 가성소다=NaOH 양잿물=NaOH 소금=NaCl 식염=NaCl 염화암모늄=NH4Cl 질산암모늄=NH4NO3 탄산수소암모늄=NH4HCO3 황산암모늄=N2H8SO4 염소산칼륨=KClO3 염소산나트륨=NaClO3 과염소산칼륨=KClO4 과망가니즈산칼륨=KMnO4 과망간산칼륨=KMnO4 다이크로뮴산칼륨=K2Cr2O7 질산은=AgNO3 이산화망가니즈=MnO2 이산화망간=MnO2 자철석=Fe3O4 사산화삼철=Fe3O4 적철석=Fe2O3 철광석=Fe2O3 삼산화이철=Fe2O3 산화제이철=Fe2O3 산화제일철=FeO 황철석=FeS2 방연석=PbS 섬아연석=ZnS 아산화구리=Cu2O 산화제이구리=CuO 이산화납=PbO2 이산화주석=SnO2 삼산화텅스텐=WO3 산화텅스텐=WO3 삼산화몰리브데넘=MoO3 오산화바나듐=V2O5 산화바나듐=V2O5 오산화이인=P4O10 오산화인=P4O10 산화붕소=B2O3 이산화저마늄=GeO2 사염화타이타늄=TiCl4 사염화티타늄=TiCl4 사염화규소=SiCl4 삼염화인=PCl3 오염화인=PCl5 육플루오린화황=SF6 육불화황=SF6 삼플루오린화붕소=BF3 질화규소=Si3N4 탄화규소=SiC 실리콘카바이드=SiC 질화붕소=BN 탄화텅스텐=WC 질화알루미늄=AlN 수소화나트륨=NaH 수소화칼슘=CaH2 수소화리튬=LiH 과산화나트륨=Na2O2 헬륨=He 네온=Ne 아르곤=Ar 크립톤=Kr 제논=Xe 합성가스=? 락스=? 휘발유=? 가솔린=? 등유=? 경유=? 디젤=? 양초=? 유기물=? 파라핀=? 종이=? 우유=? 식용유=? 올리브유=? 기름=?`,'chem');
const NICK={나트륨:'소듐 나트리움',칼륨:'포타슘',타이타늄:'티타늄 티탄 티타니움',크로뮴:'크롬',망가니즈:'망간',저마늄:'게르마늄',몰리브데넘:'몰리브덴 몰리브데늄',나이오븀:'니오븀 니오브',탄탈럼:'탄탈륨 탄탈',란타넘:'란탄 란타늄',안티모니:'안티몬',우라늄:'우라늄',셀레늄:'셀렌',텔루륨:'텔루르',이터븀:'이테르븀',스트론튬:'스트론듐',구리:'동 쿠퍼',수은:'머큐리',은:'실버',금:'골드',백금:'플래티넘',알루미늄:'알미늄',주석:'틴'};
// metal: usual charge first, then the others that have their own names
const Q={Li:[1],Na:[1],K:[1],Rb:[1],Cs:[1],Ag:[1],Be:[2],Mg:[2],Ca:[2],Sr:[2],Ba:[2],Zn:[2],Cd:[2],Al:[3],Ga:[3],In:[3],Sc:[3],Y:[3],La:[3],Ce:[3],Nd:[3],Bi:[3],Fe:[3,2],Cu:[2,1],Co:[2,3],Ni:[2],Mn:[2,4],Cr:[3],Sn:[4,2],Pb:[2,4],Ti:[4],Zr:[4],Hf:[4],V:[5],Nb:[5],Ta:[5],W:[6],Mo:[6],Hg:[2],Ge:[4],Si:[4],B:[3],U:[4],Th:[4],Pd:[2],Pt:[2],Au:[3]};
const AN=[['산화','O',2],['황화','S',2],['셀레늄화','Se',2],['텔루륨화','Te',2],['염화','Cl',1],['브로민화','Br',1],['브롬화','Br',1],['아이오딘화','I',1],['요오드화','I',1],['플루오린화','F',1],['불화','F',1],['질화','N',3],['수산화','(OH)',1],['탄산','(CO3)',2],['황산','(SO4)',2],['아황산','(SO3)',2],['질산','(NO3)',1],['인산','(PO4)',3],['탄산수소','(HCO3)',1],['옥살산','(C2O4)',2],['크로뮴산','(CrO4)',2],['아세트산','(C2H3O2)',1],['초산','(C2H3O2)',1],['사이안화','(CN)',1]];
const gcd=(a,b)=>b?gcd(b,a%b):a,salt=(m,q,a,z)=>{const g=gcd(q,z),x=z/g,y=q/g,A=y>1?(/^\(/.test(a)?a+y:a+y):a.replace(/^\((.*)\)$/,'$1');return m+(x>1?x:'')+A};
/* materials that have no single formula, with their kind */
const MAT=[...T(`강철=steel 강=steel 연강=steel 철강=steel 저탄소강=steel 탄소강=steel 철판=steel 철봉=steel 철근=steel 철사=steel 못=steel 쇠못=steel 쇠=steel 쇠막대=steel 쇠봉=steel 강판=steel 강봉=steel 중탄소강=s45c 고탄소강=hcs 공구강=toolsteel 스프링강=springsteel 합금강=4340 스테인리스=304 스테인리스강=304 스텐=304 스텐리스=304 스테인레스=304 스뎅=304 주철=castiron 무쇠=castiron 선철=castiron 황동=brass 놋쇠=brass 청동=bronze 양은=nickelsilver 두랄루민=al2024 티타늄_합금=ti64 타이타늄_합금=ti64 티타늄합금=ti64 타이타늄합금=ti64 순타이타늄=Ti 순티타늄=Ti 순알루미늄=Al 순구리=Cu 마그네슘_합금=az31 마그네슘합금=az31 인코넬=718 니켈_합금=718 니켈합금=718 초합금=718 단결정_니켈=cmsx 내열강=s590 니크롬=nichrome 칸탈=kanthal 콘스탄탄=constantan 인바=invar 니티놀=nitinol 퍼멀로이=permalloy 땜납=solder 아말감=amalgam 알루미늄_합금=al6061 알루미늄합금=al6061`,'metal'),...T(`사파이어=sapphire 유리=glass 창유리=glass 소다석회유리=glass 소다유리=glass 강화유리=glass 붕규산유리=borosil 붕규산_유리=borosil 파이렉스=borosil 석영유리=SiO2 납유리=leadglass 콘크리트=concrete 시멘트=cement 모르타르=cement 벽돌=brick 세라믹=ceramic 도자기=ceramic 타일=ceramic 화강암=granite 석재=granite 텅스텐_카바이드=WC 텅스텐카바이드=WC 초경=WC 스티로폼=eps 우레탄폼=pufoam 글라스울=glasswool 유리솜=glasswool 암면=rockwool 코르크=cork 석고보드=gypsum 공기층=AIR 에어로겔=aerogel 대나무=bamboo 목재=wood 나무=wood 합판=wood 뼈=bone 그래핀=graphene 풀러렌=C60 탄소_나노튜브=cnt 탄소나노튜브=cnt 운모=mica 점토=clay 제올라이트=zeolite 활성탄=ac`,'solid'),...T(`갈륨비소=GaAs 비소화갈륨=GaAs 갈륨아세나이드=GaAs 질화갈륨=GaN 갈륨나이트라이드=GaN 인화갈륨=GaP 인화인듐=InP 비소화인듐=InAs 인듐비소=InAs 비소화알루미늄=AlAs 안티모니화인듐=InSb 안티모니화갈륨=GaSb 텔루륨화카드뮴=CdTe 카드뮴텔루라이드=CdTe 카드뮴셀레나이드=CdSe 셀레늄화카드뮴=CdSe 셀렌화카드뮴=CdSe 카드뮴설파이드=CdS 카드뮴_셀레나이드=CdSe 카드뮴_설파이드=CdS 카드뮴_텔루라이드=CdTe 납_셀레나이드=PbSe 셀렌화납=PbSe 황화카드뮴=CdS 셀레늄화납=PbSe 납셀레나이드=PbSe 텔루륨화납=PbTe 산화인듐주석=ITO 페로브스카이트=?`,'semi'),...T(`폴리에틸렌=PE 고밀도_폴리에틸렌=PE 저밀도_폴리에틸렌=PE 폴리프로필렌=PP 폴리스타이렌=PS 폴리스티렌=PS 폴리스타일렌=PS 폴리메틸메타크릴레이트=PMMA 아크릴=PMMA 아크릴수지=PMMA 플렉시글라스=PMMA 폴리염화비닐=PVC 염화비닐수지=PVC 피브이씨=PVC 폴리비닐알코올=PVA 폴리아크릴로나이트릴=PAN 폴리아크릴로니트릴=PAN 폴리플루오린화비닐리덴=PVDF 테플론=PTFE 페트=PET 폴리에틸렌테레프탈레이트=PET 나일론=PA66 나일론66=PA66 나일론_66=PA66 나일론_6,6=PA66 나일론6=PA6 나일론_6=PA6 폴리카보네이트=PC 폴리락트산=PLA 폴리유산=PLA 폴리에틸렌옥사이드=PEO 폴리에틸렌글라이콜=PEO 폴리다이메틸실록산=PDMS 실리콘_고무=PDMS 실리콘고무=PDMS 천연고무=PI 천연_고무=PI 라텍스=PI 폴리아이소프렌=PI 폴리뷰타다이엔=PB 폴리부타디엔=PB 부타디엔고무=PB 폴리아크릴산=PAA 폴리우레탄=PU 우레탄=PU 네오프렌=CR 클로로프렌=CR 니트릴고무=NBR 니트릴_고무=NBR 부틸고무=IIR 폴리이미드=PIM 폴리아미드=? 캡톤=PIM 폴리에스터=UP 폴리에스테르=UP 에폭시=EP 에폭시수지=EP 베이클라이트=PF 페놀수지=PF 멜라민=MF 셀룰로스=CEL 셀룰로오스=CEL 셀로판=CEL 셀룰로스_아세테이트=CA 폴리설폰=PSU 폴리아이소뷰틸렌=PIB 키토산=CHI 녹말=STA 전분=STA 젤라틴=GEL 단백질=PROT 폴리아세트산비닐=PVAC 폴리아세탈=POM 폴리피롤=PPY 에이비에스=ABS 실크=SILK 양모=WOOL 면=COT`,'poly'),...T(`에틸렌글라이콜=EG 에틸렌글리콜=EG 부동액=EG 프로필렌글라이콜=PG 아이소프로판올=IPA 이소프로판올=IPA 이소프로필알코올=IPA 아이소프로필알코올=IPA 뷰탄올=BuOH 부탄올=BuOH 1-뷰탄올=BuOH 1-부탄올=BuOH 프로판올=PrOH 다이에틸에터=Et2O 다이에틸_에터=Et2O 디에틸에테르=Et2O 에테르=Et2O 에터=Et2O 아세트산_에틸=EtOAc 아세트산에틸=EtOAc 에틸아세테이트=EtOAc 다이클로로메테인=DCM 디클로로메탄=DCM 염화메틸렌=DCM 테트라하이드로퓨란=THF 디메틸설폭사이드=DMSO 다이메틸설폭사이드=DMSO 아세토나이트릴=MeCN 아세토니트릴=MeCN 자일렌=XYL 크실렌=XYL 펜테인=C5H12 펜탄=C5H12 헵테인=C7H16 헵탄=C7H16 폼아마이드=FA 포름아미드=FA 다이아이오도메테인=DIM 피리딘=PYR 페놀=PHOH 장뇌=CAMP 캠퍼=CAMP 메틸에틸케톤=MEK 사이클로헥산온=CHO 클로로벤젠=PhCl 리모넨=LIM 자일리톨=XYLI 카페인=CAF 아스피린=ASP 염료=DYE 메틸렌블루=MB 페인트=? 꿀=HONEY 혈액=BLOOD 피=? 잉크=INK 바닷물=SEA 해수=SEA 소금물=BRINE`,'liq')];
const FORM={PE:'PE',PP:'PP',PS:'PS',PMMA:'PMMA',PVC:'PVC',PVA:'PVA',PAN:'PAN',PVDF:'PVDF',PTFE:'PTFE',PET:'PET',PLA:'PLA',PEO:'PEO',PEG:'PEO',PDMS:'PDMS',PEEK:'PEEK',ABS:'ABS',PU:'PU',HDPE:'PE',LDPE:'PE',DOP:'DOP',THF:'THF',DMF:'DMF',DMSO:'DMSO',NMP:'NMP',SDS:'SDS',CTAB:'CTAB',DTAB:'DTAB',SDBS:'SDBS',CTAC:'CTAC',EDTA:'EDTA',HEPES:'HEPES',MES:'MES',MOPS:'MOPS',PBS:'PBS',FTO:'FTO',ITO:'ITO',SUS:'304',PC:'PC',MMA:'MMA',PI:'PIM',PAA:'PAA',NBR:'NBR',SBR:'SBR',EPDM:'EPDM',EPS:'eps',XPS:null,DNA:null,AFM:null,SEM:null,TEM:null,XRD:null,FTIR:null,NMR:null,UV:null,CVD:null,BET:null,DLVO:null,SAM:null,CNT:'cnt',HCP:null,BCC:null,FCC:null,CCT:null,TTT:null,LED:null,CMC:null,HLB:null,QCM:null,WLF:null,HV:null,HB:null,HRC:null,AI:null,OK:null,TPU:'PU'};
let L=null,EL=null,KN=new Map(),RX=[];
const tail='(?=$|[^가-힣]|은|는|이|가|을|를|과|와|의|에|도|로|으로|만|랑|하고|까지|부터|보다|인지|인데|이라|처럼|마다|든|같|속|안|위|쪽|판|봉|선|막|박|못|줄|관|통|벽|병|잔|호일|포일|박막|조각|가루|분말|덩|알갱이|입자|나노|기체|가스|증기|액|용액|수용액|이온|전극|전지|도금|합금|산화|환원|분해|연소|합성|생성|반응|개질|전환|제련|배소|결정|웨이퍼|섬유|수지|표면|기판|파이프|막대|비커|태우|타는|타면|녹이|녹는|섞|넣|끓|얼|용매|용기|토치|불꽃|배관|시편|시료|샘플|완충|관|필름|코팅|화합물|만들|굽|구우|원료|광물|단결정|폼)';
const one={유리:'(?!\\s*(?:한|해|하|할|함|전이|로[운울워]))',못:'(?=이랑|이나|과|을|으로)',은:'(?!\\s*(?:몇|얼마|어떻|왜|뭐))',금:'(?!이\\s?(?:간|가|갔|나|생)|방|속|지|액|요|일)',인:'(?=[을은과와,\\s]|이랑|하고)(?!\\s*(?:것|거|경우|상태|물질|조건|용액|기체|지))',동:'(?=[을과의]|\\s*도금|판|선|박|으로)',물:'(?!질|리|건|론|체|량|성)',황:'(?!색|동|산)',납:'(?!땜)',강:'(?!도|한|하|성|화|의\\s*실|력|제)',철:'(?!저|학|거)',면:'(?!$|적|이|\\s|을|은|에|의|간)',숯:'',쇠:'(?!퇴)',피:'(?!로|복)',주석:'',요소:'',기름:'',꿀:''};
const push=(n,id,k,extra)=>{n=n.toLowerCase();if(id==='?')id='?'+n;if(!KN.has(n)){KN.set(n,1);L.push({n,id,k,...extra})}};
export async function ready(){
 if(L)return;await H.ready();EL=await DB.elements();({RX}=await import('./x_thermo.js'));L=[];
 const METAL=new Set(Object.keys(Q));
 for(const [n,f,k] of [...CHEM,...MAT])push(n,f,k);
 for(const e of EL){const D={H:'H2',N:'N2',O:'O2',F:'F2',Cl:'Cl2',Br:'Br2',I:'I2'};if(e.z>94)continue;for(const n of [e.n,...(NICK[e.n]||'').split(' ').filter(Boolean)])push(n,D[e.s]||e.s,'metal',{el:e.s})}
 for(const e of EL){if(!METAL.has(e.s))continue;
  for(const n of [e.n,...(NICK[e.n]||'').split(' ').filter(Boolean)])for(const [w,a,z] of AN){
   const qs=Q[e.s],put=(name,q)=>push(name,salt(e.s,q,a,z),'salt');
   let q=qs[0];if(e.s==='Cr'||e.s==='Fe'||e.s==='Sn'&&a!=='O'||e.s==='Mn')q=e.s==='Sn'?2:e.s==='Fe'&&/황산|황화|탄산/.test(w)?2:q;
   put(w+n,q);if(a==='O'&&qs[0]>=1&&['Sn','Ti','Zr','Hf','U','Th','Si','Ge','Mn','Pb'].includes(e.s))put('이산화'+n,4);
   qs.forEach(q=>{const R=['','I','II','III','IV','V','VI'][q];put(`${w}${n}(${R})`,q);put(`${w}${n} ${q}`,q)});
   if(qs.length>1&&a.length<3&&z===1)qs.forEach(q=>put(['','일','이','삼','사','오','육'][q]+w+n,q));
  }
  for(const n of [e.n,...(NICK[e.n]||'').split(' ').filter(Boolean)])for(const [w,a,z] of [['산화물','O',2],['황화물','S',2],['염화물','Cl',1]])for(const sp of [' ',''])push(n+sp+w,salt(e.s,e.s==='Sn'&&a!=='O'?2:e.s==='Fe'&&a==='S'?2:Q[e.s][0],a,z),'salt');
  push('탄화'+e.n,e.s==='Al'?'Al4C3':e.s==='Fe'?'Fe3C':e.s==='B'?'B4C':e.s+'C','salt');
 }
 L.sort((a,b)=>b.n.length-a.n.length);
}
const PRE=/(?:^|[^가-힣])(?:순|고순도|금속|기체|액체|고체|묽은|진한|뜨거운|순수한?|폐|생|무수|사|건조|용융|녹은)$/;
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const HIL=f=>f?.replace(/[₀-₉]/g,c=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(c));
const UNK=/(?<![가-힣])([가-힣]{0,8}(?:화|산|염)(?:수소|나트륨|칼륨|칼슘|마그네슘|암모늄|리튬|바륨|아연|구리|철|납|은|주석|망가니즈|코발트|니켈|알루미늄|란타넘|세륨|이트륨|비스무트))(?=$|[^가-힣]|은|는|이|가|을|를|과|와|의|에|도|로|으로|만|랑|이랑|하고|분해|합성)/gu;
/* every substance or material named, in order of appearance */
export function mentions(text){
 const t=HIL(text.normalize('NFC')),s=t.toLowerCase(),used=new Uint8Array(t.length),out=[],take=(i,n,o)=>{used.fill(1,i,i+n);out.push({i,end:i+n,...o})};
 for(const w of L){let i=-1;while((i=s.indexOf(w.n,i+1))>=0){
  if(used[i]||used[i+w.n.length-1])continue;
  const before=t.slice(0,i),after=t.slice(i+w.n.length);
  if(/[가-힣]$/.test(before)&&/^[가-힣]/.test(w.n)&&!PRE.test(before)&&!used[i-1])continue;
  if(/^[a-z\d]/.test(w.n)&&/[a-z\d]$/i.test(before)||/[a-z\d]$/.test(w.n)&&/^[a-z\d]/i.test(after))continue;
  if(/[가-힣]$/.test(w.n)&&!new RegExp('^'+tail,'u').test(after))continue;
  if(/^\d+$/.test(w.n)&&(!/(?:알루미늄|스테인리스|스테인레스|스텐|두랄루민|합금|강|AA|SUS|AISI)\s*$/i.test(before)&&!/^\s*(?:알루미늄|스테인리스|스테인레스|합금|강)/.test(after)))continue;
  if(w.n.length===1&&/[^\s(,+·]$/.test(before))continue;
  if(/^(?:탄|인|황|아황|옥살|크로뮴|아세트|초)산은$/.test(w.n)&&!/^(?:[이을를과]|이랑|\s*\d)/.test(after))continue; // "인산은" is phosphoric acid with a particle
  if(Object.hasOwn(one,w.n)&&one[w.n]&&!new RegExp('^'+one[w.n],'u').test(after))continue;
  if(w.n==='탄소'&&/^\s*(?:강|함량|당량|농도|\d+(?:\.\d+)?\s*(?:%|wt|퍼센트))/.test(after))continue;
  if(w.n==='실리콘'&&/^\s*(?:고무|오일)/.test(after))continue;
  take(i,w.n.length,{name:t.slice(i,i+w.n.length),id:w.id,k:w.k,el:w.el});
 }}
 for(const m of t.matchAll(/(?<![A-Za-z\d.])(\d{0,2}\s?)((?:[A-Z][a-z]?\d*|\((?:[A-Z][a-z]?\d*)+\)\d*)+)(?![A-Za-z])/g)){
  const at=m.index+m[1].length,f=m[2];if(used[at]||/[A-Za-z]0/.test(f)||/^(?:PV|IV|VI|CV|Mc|Ra|Tg|Pa|HIP|CIP|PBC|SCF|Mn(?=\s*M))$/.test(f)||f==='Mn'&&/^\s*[M,]/.test(t.slice(at+2)))continue;
  if(Object.hasOwn(FORM,f)){if(FORM[f])take(at,f.length,{name:f,id:FORM[f],k:'poly'});continue}
  const c=H.comp(f);if(!Object.keys(c).every(e=>EL.some(x=>x.s===e))||/^(?:[A-Z]|(?:Pa|Hz|No|Es|At))$/.test(f)&&!/^[CSP]$/.test(f))continue;
  if(/^[CSP]$/.test(f)&&(/(?:^|[^A-Za-z\d)])\d+(?:\.\d+)?\s*$/.test(t.slice(0,at))&&!/^\s*[+=→,]/.test(t.slice(at+1))||/°\s*$|[Δ_-]$/.test(t.slice(0,at))||!/^\s*(?:$|[+=→,]|와|과|이랑|랑|를|을|가|이\s|하고|\s+넣)/.test(t.slice(at+1))||/^[SP]$/.test(f)&&!/[=+→]|[A-Z][a-z]?\d/.test(t.slice(0,at)+t.slice(at+1))||/\/$/.test(t.slice(0,at))||t[at+1]==='/'))continue;
  if(/^[A-Z]{2,}$/.test(f)&&f.length>2&&!H.stable(f)&&!/\d/.test(f))continue;
  take(at,f.length,{name:f,id:f,k:Object.keys(c).length>1?'salt':'metal',el:Object.keys(c).length===1?Object.keys(c)[0]:undefined});
 }
 for(const m of t.matchAll(UNK)){if(used[m.index]||used[m.index+m[1].length-1])continue;take(m.index,m[1].length,{name:m[1],id:'?'+m[1],k:'salt'})}
 for(const x of DB.spot(t)){if(used[x.i]||used[x.i+x.w.length-1]||x.w.length<2||/[가-힣]$/.test(x.w)&&!new RegExp('^'+tail+(one[x.w]||''),'u').test(t.slice(x.i+x.w.length))||/^[가-힣]/.test(x.w)&&/[가-힣]/.test(t[x.i-1]||' '))continue;if(/^[a-z]+$/.test(x.w)&&x.w.length<4)continue;take(x.i,x.w.length,{name:t.slice(x.i,x.i+x.w.length),id:x.s.f&&H.stable(x.s.f)&&x.s.f.length<9?x.s.f:'?'+x.w,k:'liq',db:x.s})}
 return out.sort((a,b)=>a.i-b.i);
}
/* ---- which side of the reaction each one stands on ---- */
const CONJ=/^\s*(?:이랑|랑|과|와|하고|,|\+|및|그리고|\s)*\s*$/,GO='(?:분해|갈라|갈려|쪼개|나뉘|나눠|변하|변해|변한|바뀌|바뀐|바뀔|바뀜|변함|됨|된|될|되|돼|된|전환|떨어져)',ADV='(?:\\s*(?:얼마나|얼마|몇\\s*(?:퍼센트|%|몰|g|그램)[가-힣]*|완전히|저절로|잘|다|다시|도로|거의|전부))*\\s*';
export function roles(text,M){
 const t=HIL(text.normalize('NFC')),G=[];
 for(const m of M){const g=G.at(-1);if(g){const gap=t.slice(g.at(-1).end,m.i).replace(/\d+(?:\.\d+)?\s*(?:몰|mol|g|kg|mg|그램|bar|기압)\s*(?:의|씩)?/g,' ').replace(/^(?:\s*(?:가루|분말|기체|가스|조각|판|호일|증기))/,'');if(CONJ.test(gap)&&/\S/.test(gap)){g.push(m);continue}}G.push([m])}
 for(const m of [...M])if(m.name==='합성가스'){m.id='CO';m.name='일산화탄소';M.push({...m,id:'H2',name:'수소',twin:m})}
 G.forEach((g,k)=>{
  const a=t.slice(g.at(-1).end,G[k+1]?.[0].i??t.length).replace(/^\s*\d+(?:\.\d+)?\s*(?:kg|mg|g|그램|킬로그램|톤|몰|mol)(?![A-Za-z])/,'').replace(/^\s*(?:가루|분말|기체|가스|조각|판|호일|증기)(?=[가-힣\s])/,''),b=t.slice(k?G[k-1].at(-1).end:0,g[0].i),last=k===G.length-1;let r='in';
  const near=a.slice(0,26);
  if(new RegExp('^\\s*(?:으로|로)(?:는)?'+ADV+GO).test(near)||new RegExp('^\\s*(?:이|가)?\\s*(?:되|돼|된|되는|될)').test(near))r='out';
  else if(/^\s*(?:을|를|은|는)?\s*(?:얼마나\s*|많이\s*|더\s*|최대\s*|몇\s*(?:g|그램|kg|몰|mol|퍼센트|%)[가-힣]*\s*)*(?:만들|만드|얻|생산|제조|뽑|합성|추출)/.test(near)||/^\s*(?:합성|생성|제조|생산)(?!가스)/.test(near))r='out';
  else if(/^\s*(?:이야|야|이냐|냐|일까|인가|인지)(?=$|[\s?,])/.test(near))r='out';
  else if(/^\s*(?:이|가|은|는|도|만)?\s*(?:최대|총|전체의)?\s*(?:몇\s*(?:g|그램|kg|몰|mol|퍼센트|%|리터|L)[가-힣]*|얼마나|얼마)?\s*(?:이|가)?\s*(?:생기|생겨|생길|생긴|나오|나와|나올|나온|발생|만들어|남아|남지|남을|얻어|석출|떨어져\s*나|떨어지|빠져|빠지|날아)/.test(near)||/^\s*(?:의\s*)?(?:수율|수득률|생산량)/.test(near))r='out';
  else if(/^\s*(?:을|를)?\s*(?:더|추가로|계속)\s*(?:넣|공급|주입)|^\s*(?:을|를)\s*(?:계속\s*)?(?:빼|제거|뽑아내|없애)|^\s*(?:이|가|은|는)?\s*(?:쪽|늘|줄|많아|적어|더\s*(?:늘|줄|많|생))|^\s*(?:사이\s*|의\s*)?평형/.test(near))r='any';
  else if(/^\s*(?:은|는|이|가)?\s*(?:최대\s*)?(?:몇|얼마)/.test(near)&&/(?:몇|얼마)/.test(near)&&!/필요|넣|써|쓰|있어야|드는|들어/.test(a))r='ask';
  else if(/^\s*(?:은|는|이|가)?\s*(?:몇|얼마)/.test(near))r='need';
  if(r!=='out'&&/(?:내놓는|나오는|나온|생기는|생긴|생성되는|만들어지는|얻는|얻은|발생하는|발생한|(?:나올|얻을|생길|만들|뽑을|발생할)\s*수\s*있는)\s*$/.test(b))r='out';
  g.forEach(m=>{m.r=r;for(const z of M)if(z.twin===m)z.r=r});
 });
 return M;
}
/* ---- amounts spoken next to a name ---- */
const UM={g:1,그램:1,kg:1e3,킬로그램:1e3,킬로:1e3,mg:1e-3,톤:1e6,t:1e6};
export function amounts(text,M,unit){ // unit: 'g' | 'mol' | 'bar'
 const t=HIL(text.normalize('NFC')),u=unit==='g'?'kg|mg|g|그램|킬로그램|킬로|톤':unit==='mol'?'mol|몰(?!\\s*농도)|M(?![a-zA-Z])':'bar|기압|atm';
 const X=[...t.matchAll(new RegExp('(\\d+(?:\\.\\d+)?)\\s*('+u+')(?![A-Za-z])','gu'))].map(m=>({i:m.index,end:m.index+m[0].length,v:+m[1]*(unit==='g'?UM[m[2]]:1)})),o=new Map();
 for(const x of X){let best=null,d=99;for(const m of M){if(o.has(m))continue;const after=x.i>=m.end,g=after?t.slice(m.end,x.i):t.slice(x.end,m.i);if(!after&&x.end>m.i)continue;if(M.some(z=>z!==m&&(after?z.i>=m.end&&z.i<x.i:z.i>=x.end&&z.i<m.i)))continue;const bad=after?!/^\s*(?:가루|분말|기체|가스|조각|판|호일|을|를|은|는|이|가|도|의|만|:|\s|압력이?|분압이?|양)*$/.test(g):!/^\s*(?:의|짜리|인|씩)?\s*$/.test(g);if(bad)continue;const k=g.length+(after?0:.5);if(k<d){d=k;best=m}}if(best)o.set(best,x.v)}
 if(!o.size||o.size<M.length){const m=t.match(/각각\s*((?:\d+(?:\.\d+)?\s*(?:bar|몰|mol|g|기압)?\s*[,와과\s]\s*)+\d+(?:\.\d+)?)/u);const n=m?.[1].match(/\d+(?:\.\d+)?/g)?.map(Number);if(n?.length===M.length)M.forEach((x,i)=>o.set(x,n[i]))}
 return o;
}
/* ---- reactions ---- */
const FUEL=c=>c.C&&c.H,OX={Li:'Li2O',Mg:'MgO',Ca:'CaO',Ba:'BaO',Sr:'SrO',Al:'Al2O3',Fe:'Fe2O3',Cu:'CuO',Zn:'ZnO',Ti:'TiO2',Zr:'ZrO2',Si:'SiO2',B:'B2O3',Sn:'SnO2',W:'WO3',Cr:'Cr2O3',Ni:'NiO',Pb:'PbO',Nb:'Nb2O5',Ta:'Ta2O5',V:'V2O5',P:'P4O10',S:'SO2',C:'CO2',H2:'H2O',CO:'CO2',SO2:'SO3',NO:'NO2',Cd:'CdO',Be:'BeO',Hg:'HgO',Mo:'MoO3'};
const red=f=>{const c=H.comp(f),k=Object.keys(c);return k.length===2&&c.O?k.find(e=>e!=='O'):null};
const N=f=>H.stable(f)?.f||null,cmp=f=>H.comp(f),METALS=new Set(Object.keys(Q).filter(x=>!['Si','B','Ge'].includes(x)));
const HAL={Cl2:'Cl',Br2:'Br',I2:'I',F2:'F'},ACIDS={HCl:['Cl',1],HBr:['Br',1],HI:['I',1],HF:['F',1],H2SO4:['(SO4)',2],HNO3:['(NO3)',1]},qOf=(m,a)=>m==='Fe'&&(a==='acid'||a==='S')?2:m==='Sn'&&a==='acid'?2:Q[m]?.[0];
const same=(a,b)=>N(a)&&N(a)===N(b),has=(A,f)=>A.some(x=>same(x,f));
const WD=/분해|갈라|쪼개|나뉘|굽|구우|구울|구워|열분해|해리/,WB=/연소|태우|태운|태울|타는|타면|탈 때|불\s?붙|불을|점화|(?<![수가-힣])산화(?=$|[^가-힣]|시키|시킬|시켜|되|될|돼|된|하|할|반응|에서|가|는|를)|녹슬|녹스|녹슨|녹이\s?슬/;
/* right-hand sides that follow fixed patterns, one list per set of starting materials; [reactants, products] */
function patterns(A,t){
 const o=[],add=(a,b)=>{if([...a,...b].every(N))o.push([a,b])},[x,y]=A,c=A.map(cmp),single=A.length===1;
 const pair=(p,q)=>{const i=A.findIndex(p);if(i<0||A.length!==2)return null;return q(A[1-i])?[A[i],A[1-i]]:null};
 if(single){const f=x,C=cmp(f),k=Object.keys(C),m=k.find(e=>METALS.has(e));
  if(WD.test(t)||!WB.test(t)){
   if(m&&C.C===1&&C.O===3&&!C.H&&k.length===3){add([f],[C[m]===2?m+'2O':m+'O','CO2'])}
   if(m&&C.H&&C.O===C.H&&k.length===3){const q=C.O/(C[m]||1);if(q>1||m==='Li')add([f],[salt(m,q,'O',2),'H2O'])}
   if(m&&C.H===1&&C.C===1&&C.O===3)add([f],[m+'2CO3','H2O','CO2']);
   const D={NH3:['N2','H2'],SO3:['SO2','O2'],NO:['N2','O2'],N2O:['N2','O2'],NO2:['NO','O2'],HI:['H2','I2'],HCl:['H2','Cl2'],HBr:['H2','Br2'],H2S:['H2','S'],CH4:['C','H2'],H2O:['H2','O2'],H2O2:['H2O','O2'],NH4NO3:['N2O','H2O'],C2H6:['C2H4','H2'],C3H8:['C3H6','H2'],CH3OH:['CO','H2'],N2O5:['NO2','O2'],CO2:['CO','O2'],SiH4:['Si','H2'],PCl5:['PCl3','Cl2'],PCl3:[],AgCl:['Ag','Cl2'],NaCl:['Na','Cl2'],NH4HCO3:['NH3','H2O','CO2'],KClO4:['KCl','O2'],NaClO3:['NaCl','O2'],CO:['C','CO2'],HgO:['Hg','O2'],MnO2:['Mn3O4','O2'],CuSO4:['CuO','SO3']};
   for(const d in D)if(same(d,f)&&D[d].length)add([f],D[d]);
   if((WD.test(t)||/산소/.test(t))&&red(f)&&METALS.has(red(f))&&!has([f],'MnO2'))add([f],[red(f),'O2']);
  }
 }
 const burn=(f)=>{const C=cmp(f),k=Object.keys(C),d=Object.keys(OX).find(z=>same(z,f));if(d)return [OX[d]];if(!k.every(e=>'CHONS'.includes(e))||!(C.C||C.H)||same(f,'H2O')||same(f,'CO2')||same(f,'H2O2')||same(f,'HNO3')||same(f,'H2SO4'))return same(f,'ZnS')?['ZnO','SO2']:same(f,'PbS')?['PbO','SO2']:same(f,'FeS2')?['Fe2O3','SO2']:same(f,'SiH4')?['SiO2','H2O']:null;return [C.C&&'CO2',C.H&&'H2O',C.S&&'SO2',C.N&&'N2'].filter(Boolean)};
 const f1=single&&WB.test(t)?x:pair(f=>same(f,'O2'),()=>true)?.[1];
 if(f1&&!same(f1,'O2')){const b=burn(f1);if(b)add([f1,'O2'],b);else if(same(f1,'N2'))add(['N2','O2'],['NO'])}
 if(A.length===2){let p;
  if(p=pair(f=>METALS.has(f),g=>Object.keys(ACIDS).some(k=>same(k,g)))){const [m,a]=p,k=Object.keys(ACIDS).find(k=>same(k,a)),[an,z]=ACIDS[k];if(k!=='HNO3')add([m,k],[salt(m,qOf(m,'acid'),an,z),'H2'])}
  if(p=pair(f=>['Na','K','Li','Ca','Ba','Mg'].includes(f),g=>same(g,'H2O')))add([p[0],'H2O'],[p[0]==='Mg'&&/수증기|스팀/.test(t)?'MgO':salt(p[0],Q[p[0]][0],'(OH)',1),'H2']);
  if(p=pair(f=>['Fe','Al','Zn'].includes(f),g=>same(g,'H2O')))add([p[0],'H2O'],[{Fe:'Fe3O4',Al:'Al2O3',Zn:'ZnO'}[p[0]],'H2']);
  if(p=pair(f=>['CaO','MgO','BaO','SrO','Na2O','K2O','Li2O'].some(k=>same(k,f)),()=>true)){const m=red(p[0]),q=Q[m][0],g=p[1];if(same(g,'H2O'))add([p[0],'H2O'],[salt(m,q,'(OH)',1)]);if(same(g,'CO2'))add([p[0],'CO2'],[salt(m,q,'(CO3)',2)]);if(same(g,'SiO2')&&m==='Ca')add(['CaO','SiO2'],['CaSiO3']);if(same(g,'SO3'))add([p[0],'SO3'],[salt(m,q,'(SO4)',2)]);}
  const acid=f=>Object.keys(ACIDS).find(k=>same(k,f));
  if(p=pair(f=>!!acid(f),()=>true)){const k=acid(p[0]),[an,z]=ACIDS[k],g=p[1],C=cmp(g),e=Object.keys(C),m=e.find(q=>METALS.has(q));
   if(m&&e.length===3&&C.H&&C.O===C.H){add([g,k],[salt(m,C.O/C[m],an,z),'H2O'])}
   else if(m&&red(g)===m){add([g,k],[salt(m,2*C.O/C[m],an,z),'H2O'])}
   else if(m&&C.C===1&&C.O===3){add([g,k],[salt(m,C.H?1:2/C[m],an,z),'H2O','CO2'])}
   else if(m&&C.S&&e.length===2)add([g,k],[salt(m,2*C.S/C[m],an,z),'H2S']);
   else if(same(g,'NH3')&&k==='HCl')add(['NH3','HCl'],['NH4Cl']);else if(same(g,'NH3')&&k==='HNO3')add(['NH3','HNO3'],['NH4NO3']);}
  if(p=pair(f=>red(f)&&METALS.has(red(f))||same(f,'SiO2')||same(f,'B2O3'),()=>true)){const [ox,g]=p,m=red(ox);
   if(same(g,'H2'))add([ox,'H2'],[m,'H2O']);if(same(g,'CO'))add([ox,'CO'],[m,'CO2']);
   if(same(g,'C')){if(['Ti','Zr','Si','W','Ta','Nb','V'].includes(m)&&/탄화/.test(t))add([ox,'C'],[m+'C','CO']);else add([ox,'C'],[m,['Cu','Pb','Hg','Ag'].includes(m)&&!/일산화/.test(t)?'CO2':'CO'])}
   if(['Al','Mg','Ca','Si'].includes(g)&&g!==m)add([ox,g],[m,OX[g]])}
  if(p=pair(f=>HAL[f],g=>METALS.has(g)||['H2','Si','B'].includes(g)))add([p[1],p[0]],[p[1]==='H2'?'H'+HAL[p[0]]:salt(p[1],qOf(p[1]),HAL[p[0]],1)]);
  if(p=pair(f=>same(f,'S'),g=>METALS.has(g)||g==='H2'))add([p[1],'S'],[p[1]==='H2'?'H2S':salt(p[1],qOf(p[1],'S'),'S',2)]);
  if(p=pair(f=>same(f,'N2'),()=>true)){const D={Al:'AlN',Ti:'TiN',Si:'Si3N4',Li:'Li3N',B:'BN',Zr:'ZrN',Cr:'CrN',V:'VN',H2:'NH3',O2:'NO',Mg:'Mg3N2'}[p[1]];if(D)add([p[1],'N2'],[D])}
  if(p=pair(f=>same(f,'C'),()=>true)){const D={Si:'SiC',Ti:'TiC',W:'WC',Ta:'TaC',Al:'Al4C3',Fe:'Fe3C',Zr:'ZrC',Nb:'NbC'}[p[1]];if(D)add([p[1],'C'],[D]);if(same(p[1],'H2O'))add(['C','H2O'],['CO','H2']);if(same(p[1],'CO2'))add(['C','CO2'],['CO']);if(same(p[1],'H2'))add(['C','H2'],['CH4'])}
  if(p=pair(f=>f==='H2',g=>['Na','Li','Ca','K'].includes(g)))add([p[1],'H2'],[salt(p[1],Q[p[1]][0],'H',1)]);
  if(p=pair(f=>METALS.has(f),g=>{const C=cmp(g);return Object.keys(C).some(e=>METALS.has(e))&&(C.S===1&&C.O===4||C.Cl&&Object.keys(C).length===2||C.N===C.O/3&&C.N)})){const [m,s]=p,C=cmp(s),k=Object.keys(C).find(e=>METALS.has(e)),[an,z]=C.S?['(SO4)',2]:C.Cl?['Cl',1]:['(NO3)',1];if(k!==m)add([m,s],[salt(m,qOf(m,'acid'),an,z),k])}
  {const ion=f=>{const C=cmp(f),e=Object.keys(C),m=e.find(q=>METALS.has(q));if(!m)return null;const n=C[m],a=C.S===1&&C.O===4?['(SO4)',2]:C.S===1&&e.length===2?['S',2]:C.N&&C.O===3*C.N?['(NO3)',1,C.N]:C.C&&C.O===3*C.C&&!C.H?['(CO3)',2,C.C]:C.O&&C.H===C.O?['(OH)',1,C.O]:e.length===2&&C.Cl?['Cl',1,C.Cl]:e.length===2&&C.Br?['Br',1,C.Br]:e.length===2&&C.I?['I',1,C.I]:null;return a&&{m,q:(a[2]||1)*a[1]/n,a}};
   const u=ion(x),w=ion(y),SOLID=['AgCl','AgBr','AgI','BaSO4','PbI2','PbSO4','PbCl2','CaCO3','BaCO3','SrSO4','Mg(OH)2','Fe(OH)3','Al(OH)3','Cu(OH)2','CuS','CdS','PbS','Ag2S','ZnS','Ag2CO3','CaF2'];
   if(u&&w&&u.m!==w.m&&u.a[0]!==w.a[0]&&u.q>=1&&w.q>=1){const P1=salt(u.m,u.q,w.a[0],w.a[1]),P2=salt(w.m,w.q,u.a[0],u.a[1]);if([P1,P2].some(z=>SOLID.some(k=>same(k,z))))add([x,y],[P1,P2])}}
  if(p=pair(f=>same(f,'CH4'),()=>true)){if(same(p[1],'H2O'))add(['CH4','H2O'],['CO','H2']);if(same(p[1],'CO2'))add(['CH4','CO2'],['CO','H2'])}
 }
 return o;
}
const tx=(A,B)=>A.join(' + ')+' = '+B.join(' + ');
const spl=r=>r.split('=').map(s=>s.split(/\s\+\s/).map(x=>x.trim().replace(/^\d+(?:\.\d+)?\s+/,'')));
const bare=f=>f.replace(/\((?:g|l|s|aq)\)$/,'').replace(/^C\(d\)$/,'C(d)');
const MORE=[['CH4 + CO2 = 2 CO + 2 H2','메테인 건식 개질',850],['CO + 3 H2 = CH4 + H2O(g)','일산화탄소로 메테인 만들기',350],['CO2 + 3 H2 = CH3OH(g) + H2O(g)','이산화탄소로 메탄올 만들기',250],['CH3OH(g) = CO + 2 H2','메탄올 분해',300],['4 HCl + O2 = 2 H2O(g) + 2 Cl2','염화수소 산화',400],['2 H2S + SO2 = 3 S + 2 H2O(g)','클라우스 반응',250],['C2H6 = C2H4 + H2','에테인 분해',800],['C3H8 = C3H6 + H2','프로페인 분해',600],['NH3 + HCl = NH4Cl','염화암모늄 만들기',25],['CH4 = C + 2 H2','메테인 열분해',900],['C2H5OH(g) = C2H4 + H2O(g)','에탄올 탈수',300],['2 H2S = 2 H2 + 2 S','황화수소 분해',1000],['CH4N2O + H2O = 2 NH3 + CO2','요소 가수분해',100],['C2H5OH + O2 = CH3COOH + H2O','에탄올 산화',25]];
let RL=null;const rlist=()=>RL||=[...RX,...MORE].map(([r,n,T])=>{const [a,b]=spl(r);return {r,n,T:+T,A:a.map(bare),B:b.map(bare)}});
function bal(r){try{const q=H.read(r,298.15);if(!q)return null;const A=q.a.map(x=>x?.r),B=q.b.map(x=>x?.r);if([...A,...B].some(x=>!x))return null;return {A,B,k:H.balance(A,B)}}catch{return null}}
const NAMED=[[/하버/,'암모니아 합성'],[/수성\s?가스\s?(?:전환|시프트)|WGS/i,'수성가스 전환'],[/부두아르|부두아/,'부두아르 반응'],[/테르밋|테르미트|thermit/i,'테르밋 반응'],[/수성\s?가스\s?(?:반응|만들|제조)/,'수성가스 만들기'],[/크롤/,'타이타늄 제련'],[/용광로|고로에서/,'용광로 환원'],[/수소\s?환원\s?제철/,'수소 환원 제철'],[/(?:메테인|메탄)\s?(?:의\s?)?(?:수증기\s?)?개질/,'메테인 개질'],[/사바티에/,'이산화탄소로 메테인 만들기'],[/접촉법/,'삼산화황 만들기'],[/오스트발트/,'암모니아 산화']];
/* the reaction the order speaks of: {r,T?,given} or {ask,chips} or null when no substance is named */
export function reaction(text,M){
 const t=text,known=M.filter(m=>m.id[0]!=='?'&&N(m.id)||m.id==='AIR'||m.id==='C(d)'),bad=M.filter(m=>!known.includes(m)&&!['steel','AIR'].includes(m.id));
 for(const m of M)if(m.id==='steel'){m.id='Fe';known.push(m)}
 const nm=NAMED.find(([re])=>re.test(t));if(nm){const x=rlist().find(z=>z.n===nm[1]);if(!M.some(m=>m.r==='in'&&!has([...x.A,...x.B],m.id)&&m.id!=='AIR'))return {...x,by:'list'}}
 if(!M.length)return null;
 if(bad.length)return {ask:`${bad[0].name}${J(bad[0].name,'은')} 앱에 열역학 자료가 없어서 계산할 수 없어요. 들어 있는 물질로 반응식을 적어 주세요. 예: CaCO3 = CaO + CO2`};
 const u=L=>[...new Map(L.map(m=>[m.id==='C(d)'?'C(d)':m.id==='AIR'?'O2':N(m.id),m.id==='AIR'?'O2':m.id])).values()];
 let IN=u(known.filter(m=>m.r==='in')),OUT=u(known.filter(m=>m.r==='out')),ANY=u(known.filter(m=>['any','ask','need'].includes(m.r)));
 OUT=OUT.filter(f=>!has(IN,f));ANY=ANY.filter(f=>!has(IN,f)&&!has(OUT,f));
 if(IN.length===1&&!OUT.length&&known.length===1&&known[0].r==='in'&&/만드는|만들기|제조|합성(?!가스)|생성/.test(t)&&!WD.test(t)&&!WB.test(t)){OUT=IN;IN=[]}
 const burn=WB.test(t),dec=WD.test(t)&&!burn;
 if(IN.length===1&&!OUT.length&&!ANY.length&&!dec&&!burn&&!/환원|제련|뽑|개질|전환(?!율)/.test(t)&&rlist().some(x=>x.B.length===1&&same(x.B[0],IN[0]))){ANY=IN;IN=[]}
 // "수소로 산화구리를 환원", "이산화황 산화": oxygen is implied by burning, never otherwise
 const okA=x=>IN.every(f=>has(x.A,f)),okB=x=>OUT.every(f=>has(x.B,f)),okN=x=>ANY.every(f=>has(x.A,f)||has(x.B,f));
 const extra=x=>x.A.filter(f=>!has(IN,f)&&!has(ANY,f)&&!(burn&&same(f,'O2'))).length,moreB=x=>x.B.filter(f=>!has(OUT,f)&&!has(ANY,f)).length;
 let C=rlist().filter(x=>okA(x)&&okB(x)&&okN(x)).map(x=>({...x,by:'list'}));
 if(IN.some(f=>f==='C(d)')||OUT.some(f=>f==='C(d)'))C=C.filter(x=>/다이아/.test(x.n));else C=C.filter(x=>!/다이아/.test(x.n));
 if(OUT.length===1&&!IN.length&&C.some(x=>x.B.length===1))C=C.filter(x=>x.B.length===1);
 const tight=C.filter(x=>extra(x)===0&&(IN.length||ANY.length));
 const verb=x=>(dec?x.A.length===1||IN.length>1:true)&&(burn?has(x.A,'O2'):true)&&(burn||has(IN,'O2')||has(ANY,'O2')||!has(x.A,'O2')||has(OUT,'O2'));
 const lone=!IN.length&&!OUT.length&&ANY.length===1&&!dec&&!burn&&(!/넣|추가|주입|공급|빼|제거|뽑아|없애|불어|부으/.test(t)||/빼|제거|뽑아|없애/.test(t)&&has(['NH3','SO3','HI','CH3OH'],ANY[0]));
 if(IN.length===1&&ANY.length===1&&!OUT.length&&Object.keys(cmp(IN[0])).length>1&&Object.keys(cmp(IN[0])).includes(ANY[0])&&METALS.has(ANY[0])){OUT=ANY;ANY=[];C=C.filter(x=>okA(x)&&okB(x))}
 let P=lone?rlist().filter(x=>x.B.length===1&&same(x.B[0],ANY[0])):[];if(!P.length)P=tight.filter(verb);if(!P.length&&OUT.length&&!IN.length&&!burn)P=C.filter(x=>x.B.length&&!dec);if(!P.length&&OUT.length&&IN.length)P=C.filter(x=>extra(x)<=1);
 if(!P.length&&dec&&ANY.length)P=C.filter(x=>x.A.length===1);
 P.sort((a,b)=>IN.length?extra(a)-extra(b)||moreB(a)-moreB(b):moreB(a)-moreB(b)||extra(a)-extra(b));
 // what was said on both sides, taken literally, when its atoms balance
 if(IN.length&&OUT.length){const b=bal(tx(IN,OUT));if(b?.k&&!P.some(x=>x.A.length===IN.length&&x.B.length===OUT.length))return {r:tx(IN,OUT),A:IN,B:OUT,by:'said'}}
 const best=P.filter(x=>extra(x)===extra(P[0])&&moreB(x)===moreB(P[0]));
 if(best.length===1||best.length>1&&best.every(x=>x.A.length===best[0].A.length&&x.A.every(f=>has(best[0].A,f))&&x.B.every(f=>has(best[0].B,f))))return best[0];
 const gen=[];const S=IN.length?IN:ANY;
 if(S.length)for(const [a,b] of patterns(S,t)){if(!OUT.every(f=>has(b,f))||!ANY.every(f=>has(a,f)||has(b,f)))continue;const r=tx(a,b);if(bal(r)?.k)gen.push({r,A:a,B:b,by:'pattern'})}
 if(gen.length)return gen[0];
 // a plain list of everything in the pot: the listed reaction that holds exactly these, or the one split that balances
 {const all=[...IN,...OUT,...ANY];if(all.length>=2){const W=rlist().filter(x=>okB(x)&&(okA(x)||!OUT.length&&all.every(f=>has(x.A,f)||has(x.B,f)))&&all.every(f=>has(x.A,f)||has(x.B,f))&&(!burn||has(x.A,'O2'))),n=x=>x.A.length+x.B.length-all.length;if(!W.length&&all.length>=3)W.push(...rlist().filter(x=>okB(x)&&all.every(f=>has(x.A,f)||has(x.B,f))&&has(x.A,all[0])));const m=Math.min(...W.map(n)),b=W.filter(x=>n(x)===m);if(b.length&&(m===0||all.length>=2&&b.length===1&&m<=1))return b[0];
  if(all.length>=3&&all.length<=5){const S=[];for(let k=1;k<(1<<all.length)-1;k+=2){const a=all.filter((_,i)=>k>>i&1),c=all.filter((_,i)=>!(k>>i&1));if(OUT.some(f=>has(a,f)))continue;if(bal(tx(a,c))?.k)S.push([a,c])}if(S.length===1)return {r:tx(...S[0]),A:S[0][0],B:S[0][1],by:'said'}}}}
 // a synthesis asked the other way round: the listed reaction read backwards
 if(dec&&(IN.length===1||ANY.length===1)){const f=(IN[0]||ANY[0]),x=rlist().find(z=>z.B.length===1&&same(z.B[0],f));if(x)return {r:tx(x.B,x.A),A:x.B,B:x.A,T:x.T,by:'list'}}
 if(IN.length>=3&&!OUT.length){const last=known.filter(m=>m.r==='in').at(-1);last.r='out';const z=reaction(text,M);if(z&&!z.ask)return z;last.r='in'}
 const show=[...new Set((P.length?P:C).slice(0,3).map(x=>x.r))],who=known.map(m=>m.name).slice(0,3).join(', ');
 return {ask:show.length>1?`${who}${J(who,'이')} 들어가는 반응이 여러 가지예요. 반응식을 골라 주세요.`:`${who}${J(who,'으로')} 어떤 반응을 계산할지 하나로 정하지 못했어요. 넣는 물질과 생기는 물질을 함께 적어 주세요. 예: CaCO3 = CaO + CO2`,eqs:show.length>1?show:[]};
}
const ko=x=>H.nameOf(H.stable(x)||{f:x,st:'s'}),fmt=n=>String(+n.toPrecision(4));
/* ---- one filler per family; each returns {v, notes, fill} or {ask, chips} or null ---- */
const eqIn=v=>/=|⇌|→|<=>|->/.test(v.r||'');
const NOUN={rxn:'정반응인지 봐줘',equil:'평형 조성',lechat:'평형 이동',qk:'Q와 K 비교',dscale:'몇 g 나와?',green:'원자 경제'};
function fillReaction(id,e,text,v){
 const M=roles(text,mentions(text)),notes=[],fill={};let x;
 if(id==='green'&&M.every(m=>m.id==='H2O'))return null;
 if(!eqIn(v)&&/[=⇌→]|->/.test(text)){const m=text.match(/((?:\d+\s*)?[가-힣A-Za-z0-9()₀-₉]+(?:\s*\+\s*(?:\d+\s*)?[가-힣A-Za-z0-9()₀-₉]+)*)\s*(?:=|⇌|→|->)\s*((?:\d+\s*)?[가-힣A-Za-z0-9()₀-₉]+(?:\s*\+\s*(?:\d+\s*)?[A-Za-z0-9()₀-₉가-힣]+)*)/u);if(m){const A=mentions(m[1]),B=mentions(m[2]);if(A.length&&B.length&&[...A,...B].every(q=>N(q.id)))x={r:tx(A.map(q=>q.id),B.map(q=>q.id)),A:A.map(q=>q.id),B:B.map(q=>q.id),by:'said'}}}
 if(eqIn(v)){const [a,b]=spl(v.r.replace(/⇌|→|<=>|->/g,'='));x={r:v.r,A:a.map(bare),B:(b||[]).map(bare),by:'eq'};
  if(!bal(v.r)?.k)return null}
 x||=reaction(text,M);if(!x)return null;
 if(x.ask)return {ask:x.ask,chips:(x.eqs||[]).map(r=>r+' '+NOUN[id])};
 let r=x.r;const front=(side,f)=>{const i=side.findIndex(z=>same(z,f));if(i>0){const s=side.splice(i,1);side.unshift(s[0]);return true}};
 const A=[...x.A],B=[...x.B];
 if(id==='green'){const w=M.find(m=>m.r==='out'&&has(B,m.id));if(w&&front(B,w.id))r=tx(A,B)}
 if(id==='lechat'){const t=text,move=M.find(m=>new RegExp('^\\s*(?:을|를)?\\s*(?:더|추가로|계속|조금|많이|\\s)*(?:넣|추가|공급|주입|빼|제거|뽑아|없애)').test(t.slice(m.end)));delete v.c;
  if(move){const out=/^\s*(?:을|를)?\s*(?:더|추가로|계속|조금|많이|\s)*(?:빼|제거|뽑아|없애)/.test(t.slice(move.end)),a=has(A,move.id),b=has(B,move.id);
   if(a&&!out){v.c='A+';if(front(A,move.id))r=tx(A,B)}else if(b&&out){v.c='B-';if(front(B,move.id))r=tx(A,B)}else if(a||b)return {ask:`이 실험은 반응물을 더 넣거나 생성물을 빼는 경우만 계산해요. ${move.name}${J(move.name,'은')} ${a?'반응물':'생성물'}이에요. 어느 쪽으로 볼까요?`,chips:[`${r} 반응물을 더 넣으면 평형 이동`,`${r} 생성물을 빼면 평형 이동`]}}
  else v.c=/생성물[^가-힣]*(?:을|를)?\s*(?:계속\s*)?(?:빼|제거|뽑|없애)/.test(t)?'B-':/반응물[^가-힣]*(?:을|를)?\s*(?:더|추가)/.test(t)?'A+':/압력[^.]{0,8}(?:내리|내려|낮|줄|떨어)|부피[^.]{0,8}(?:늘|키우|커|넓)|감압/.test(t)?'P-':/압력[^.]{0,8}(?:올|높|키|늘|세게)|부피[^.]{0,8}(?:줄|작|좁)|가압|압축|누르/.test(t)?'P+':/온도[^.]{0,8}(?:내리|내려|낮|떨어)|식히|식으면|차갑|냉각/.test(t)?'T-':/온도[^.]{0,8}(?:올|높)|가열|뜨겁|데우|열을?\s*가/.test(t)?'T+':undefined;
  if(v.c===undefined)delete v.c}
 v.r=r;if(x.T&&x.by==='list'&&v.T===undefined&&e.in.some(i=>i.k==='T'))fill.T=x.T;
 const b=bal(r);if(!b?.k)return {ask:'반응식의 양쪽 원소가 맞지 않아요. 넣는 물질과 생기는 물질을 모두 적어 주세요.'};
 if(x.by!=='list'&&x.by!=='eq'||r!==x.r){const [p,q]=spl(r),c=(L,o)=>L.map((f,i)=>(b.k[o+i]===1?'':b.k[o+i]+' ')+f).join(' + ');v.r=r=c(p,0)+' = '+c(q,p.length)}
 const S=[...b.A,...b.B],w=k=>H.mass(S[k].f)*b.k[k],of=m=>S.findIndex(s=>s.f===(m.id==='AIR'?'O2':N(m.id)));
 if(x.by==='pattern')notes.push('반응식은 말한 물질로 만들었어요. 맞는지 확인해 주세요 · '+H.eqText(b.A,b.k.slice(0,b.A.length),b.B,b.k.slice(b.A.length),s=>H.pretty(s)));
 if(id==='dscale'||id==='equil'){
  const g=amounts(text,M,id==='dscale'?'g':'mol'),mol=id==='dscale'?amounts(text,M,'mol'):null,got=[];
  for(const m of M){const k=of(m);if(k<0)continue;let q=g.get(m);if(q===undefined&&mol?.get(m)!==undefined)q=mol.get(m)*H.mass(S[k].f);if(q!==undefined&&got[k]===undefined)got[k]=q}
  const per=k=>id==='dscale'?w(k):b.k[k],na=b.A.length,known=got.map((q,k)=>q===undefined?null:k).filter(k=>k!==null);
  if(known.length){const inn=known.filter(k=>k<na),y=id==='dscale'&&v.y?v.y/100:1;
   const n=inn.length?Math.max(...inn.map(k=>got[k]/per(k))):Math.max(...known.map(k=>got[k]/per(k)))/y;
   const Z=b.A.map((_,k)=>got[k]??n*per(k)),miss=b.A.map((_,k)=>k).filter(k=>got[k]===undefined);
   v[id==='dscale'?'g':'n']=Z.map(q=>String(+q.toPrecision(6))).join(', ');
   if(miss.length)notes.push('말하지 않은 양은 반응식에 맞춰 정했어요 · '+miss.map(k=>H.pretty(S[k])+' '+fmt(Z[k])+(id==='dscale'?' g':'몰')).join(', '));
  }else if(id==='dscale'){const nums=/\d\s*(?:g|kg|그램|톤|몰|mol)(?![A-Za-z])/.test(text);if(nums&&!eqIn({r:text}))return {ask:`${b.A.map(s=>H.pretty(s)).join(', ')}의 양을 물질 이름 바로 옆에 적어 주세요. 예: ${b.A.map(s=>H.pretty(s)+' 10 g').join(', ')}`};fill.g=b.A.map((_,k)=>fmt(w(k))).join(', ')}
 }
 if(id==='qk'){const G=S.filter(s=>s.st==='g'||s.st==='aq'),p=amounts(text,M,'bar'),P=G.map(s=>{const m=M.find(m=>N(m.id)===s.f&&p.has(m));return m?p.get(m):undefined});
  const list=!P.some(q=>q!==undefined)&&text.match(/(\d+(?:\.\d+)?(?:\s*[,、]\s*\d+(?:\.\d+)?)+)/)?.[1].split(/[,、]\s*/).map(Number);
  if(list?.length===G.length)v.p=list.join(', ');else if(P.every(q=>q!==undefined))v.p=P.join(', ');else if(v.p&&String(v.p).split(/[,\s]+/).length===G.length){}
  else return {ask:`${G.map(s=>H.pretty(s)).join(', ')}의 압력(bar)을 모두 적어 주세요. 예: ${r} 압력 ${G.map((_,i)=>i+1).join(', ')} bar`}}
 return {notes,fill,used:['g','mol','bar'].flatMap(u=>[...amounts(text,M,u).values()])};
}
function fillMix(e,text,v){
 const M=roles(text,mentions(text)),notes=[],fill={},t=text;for(const m of M)if(m.id==='steel')m.id='Fe';
 if(!M.length)return null;
 const bad=M.find(m=>m.id!=='AIR'&&(m.id[0]==='?'||!N(m.id)));
 if(bad)return {ask:`${bad.name}${J(bad.name,'은')} 앱에 열역학 자료가 없어서 섞어 볼 수 없어요. 다른 물질이나 화학식으로 적어 주세요. 예: Fe2O3, 2 Al`};
 let I=M.filter(m=>m.r!=='out'&&m.r!=='ask');const inert=I.filter(m=>['Ar','He','Ne'].includes(m.id));I=I.filter(m=>!inert.includes(m));
 if(!I.length)return {ask:'무엇을 넣을지 적어 주세요. 예: 마그네슘과 염산을 섞으면 뭐가 생겨?'};
 const seen=new Set();I=I.filter(m=>{const k=m.id==='AIR'?'AIR':N(m.id);return seen.has(k)?false:seen.add(k)});
 const air=I.some(m=>m.id==='AIR'),F=I.filter(m=>m.id!=='AIR').map(m=>m.id),burn=WB.test(t);
 if((air||burn&&F.length===1&&!has(F,'O2')))F.push('O2');
 if(!F.length||F.length===1&&F[0]==='O2'&&air)return {ask:'공기와 무엇을 함께 넣을지 적어 주세요. 예: 메테인을 공기로 태우면 뭐가 생겨?'};
 const mol=amounts(t,M,'mol'),g=amounts(t,M,'g'),amt=F.map(f=>{const m=I.find(q=>q.id!=='AIR'&&same(q.id,f));if(!m)return undefined;const q=mol.get(m)??(g.has(m)?g.get(m)/H.mass(N(m.id)):undefined);return q});
 const lead=F.map((f,i)=>{const m=I.find(q=>same(q.id,f));const c=m&&t.slice(Math.max(0,m.i-3),m.i).match(/(\d+(?:\.\d+)?)\s$/);return c&&/^[A-Z]/.test(m.name)?+c[1]:undefined});lead.forEach((q,i)=>{if(amt[i]===undefined&&q)amt[i]=q});
 let k=null,x=null;{const R=reactionFor(F,t);if(R){const b=bal(tx(R.A,R.B));if(b?.k)k=F.map(f=>{const i=b.A.findIndex(s=>s.f===N(f));return i<0?null:b.k[i]});x=R;if(k?.some(q=>q===null))k=null}}
 const few=/모자라|부족|적게|불완전|조금만/.test(t),many=/넉넉|충분|과량|과잉|많이|듬뿍/.test(t),base=k||F.map(()=>1),s=Math.max(...F.map((_,i)=>amt[i]!==undefined?amt[i]/base[i]:0))||1;
 let n=F.map((f,i)=>amt[i]??base[i]*s);const spare=F.findIndex(f=>same(f,'O2')),said=amt.some(q=>q!==undefined);
 if(spare>=0&&amt[spare]===undefined&&(few||many)){n[spare]*=few?.5:2}
 const parts=F.map((f,i)=>(n[i]===1?'':fmt(n[i])+' ')+f);if(air&&!has(F,'N2'))parts.push(fmt(n[spare]*3.76)+' N2');
 v.m=parts.join(', ');
 if(amt.some(q=>q===undefined)&&F.length>1)notes.push('가정 · 넣은 양은 '+F.map((f,i)=>`${H.pretty(N(f))} ${fmt(n[i])}몰`).join(', ')+(k?few&&spare>=0?' (산소는 필요한 양의 절반)':many&&spare>=0?' (산소는 필요한 양의 두 배)':' (반응식 비율)':' (같은 몰수)')+(air?', 공기 속 질소도 함께 넣었어요':''));
 if(M.some(m=>/염산|위산/.test(m.name)))notes.push('염산은 물을 뺀 염화수소로 계산해요');
 if(inert.length)notes.push(inert[0].name+'은(는) 반응하지 않아서 뺐어요');
 if(v.T===undefined){fill.T=x?.T&&x.by==='list'?(F.length===1?x.T+100:Math.max(x.T,burn?1000:x.T)):burn||/가열|달구|굽|구우|구워|태우|뜨겁|고온|제련/.test(t)?1000:25;}
 return {notes,fill,used:[...mol.values(),...g.values()]};
}
/* the textbook reaction of exactly these starting materials, used only for sensible amounts */
function reactionFor(F,t){const x=rlist().find(z=>z.A.length===F.length&&F.every(f=>has(z.A,f))&&!/다이아/.test(z.n));if(x)return {...x,by:'list'};for(const [a,b] of patterns(F,F.length===1?'분해':t))if(a.length===F.length)return {A:a,B:b};return null}
/* ---- fields that choose one material from a list ---- */
const ALT={sapphire:['Al2O3'],SEA:['NaCl'],BRINE:['NaCl'],H2CO3:['CO2'],ST:['PS'],BD:['PB'],VC:['PVC'],MMA:['PMMA'],AN:['PAN'],AAc:['PAA'],UP:['PET'],C4H6:['PB'],Fe:['steel'],steel:['Fe'],s45c:['steel','Fe'],Mg:['az31'],Al:['al6061','al1100'],al2024:[],Ti:['ti64'],ti64:[],'304':[],glass:['유리'],Zn:[],Si:[],C:['cfib'],CH3COOH:['acetic'],'C(d)':['C'],SiO2:['quartz'],AIR:[],PA6:[],PI:[],cnt:[],WC:[],Cu:[],brass:[]};
const BYCODE={buffer:{acetic:['CH3COOH'],phos:['H3PO4','PBS'],tris:['tris'],ammonia:['NH3'],carb:['H2CO3','NaHCO3','CO2'],carb2:['H2CO3x'],citric:['citric'],formic:['HCOOH'],hepes:['HEPES'],mes:['MES'],borate:['H3BO3'],lactic:['lactic'],glycine:['gly'],mops:['MOPS']},alpha:{h3po4:['H3PO4','HPO4','H2PO4','PO4'],h2co3:['H2CO3','HCO3','CO3','CO2','NaHCO3'],citric:['citric'],acetic:['CH3COOH'],nh4:['NH3','NH4'],h2s:['H2S'],oxalic:['C2H2O4'],edta:['EDTA'],gly:['gly'],hf:['HF'],tart:['tartaric'],boric:['H3BO3'],hclo:['hclo'],hcn:['HCN']},glass:{SiO2:['SiO2','Si'],B2O3:['B2O3','B','H3BO3'],P2O5:['P2O5','P4O10','P','H3PO4'],GeO2:['GeO2','Ge'],Na2O:['Na2O','Na'],Li2O:['Li2O','Li'],K2O:['K2O','K'],CaO:['CaO','Ca','CaCO3'],MgO:['MgO','Mg'],BaO:['BaO','Ba'],PbO:['PbO','Pb','leadglass'],ZnO:['ZnO','Zn'],Al2O3:['Al2O3','Al']}};
const LABEL={'steel':'steel','s45c':'s45c','4340':'4340','304':'304','6061':'al6061','7075':'al7075','1100':'Al','ti64':'ti64','ti':'Ti','az31':'az31','ni718':'718','718':'718','hdpe':'PE','nylon':'PA66','pmma':'PMMA','pc':'PC','SS':'304','Brass':'brass','brass':'brass','br':'brass','s590':'s590','cmsx':'cmsx','1cr':'1cr','cf':'cfib','cfh':'cfib','gl':'glassfib','ar':'aramid','sic':'sicfib','bo':'boronfib','fl':'flax','알루미늄 7075-T6':'al7075','알루미늄 6061-T6':'al6061','합금강 4340':'4340','타이타늄 Ti-6Al-4V':'ti64'};
const EXTRA=T(`탄소_섬유=cfib 탄소섬유=cfib 유리_섬유=glassfib 유리섬유=glassfib 아라미드=aramid 아라미드_섬유=aramid 케블라=aramid 보론_섬유=boronfib 아마_섬유=flax 대마_섬유=hemp 대마=hemp 현무암_섬유=basalt 바잘트_섬유=basalt 탄화규소_섬유=sicfib 6061=al6061 7075=al7075 1100=Al 2024=al2024 s45c=s45c sm45c=s45c scm440=scm440 aisi_4340=4340 4340=4340 sus304=304 sus316=316 316l=316 스테인리스_316=316 스테인리스_304=304 ss400=steel az91=az91 7075-t6=al7075 6061-t6=al6061 ti-6al-4v=ti64 구연산=citric 시트르산=citric 젖산=lactic 숙신산=succinic 석신산=succinic 말레산=maleic 푸마르산=fumaric 말산=malic 타타르산=tartaric 주석산=tartaric 프탈산=phthalic 살리실산=salicylic 아스코브산=ascorbic 비타민c=ascorbic 하이포아염소산=hclo 글라이신=gly 글리신=gly 트리스=tris 탄산=H2CO3 인산염=H3PO4 암모늄=NH3 붕산염=H3BO3 아세트산염=CH3COOH 카페인=CAF 염화비닐=VC 스타이렌=ST 스티렌=ST 아크릴로나이트릴=AN 아크릴로니트릴=AN 무수말레산=MAH 뷰타다이엔=BD 부타디엔=BD 아세트산_비닐=VAc 아세트산비닐=VAc 초산비닐=VAc 아크릴산_메틸=MA 아크릴산메틸=MA 메틸메타크릴레이트=MMA 말레산무수물=MAH 비닐아세테이트=VAc 비타민_c=ascorbic 인산이수소=H3PO4 인산수소=H3PO4 탄산수소=H2CO3 아크릴산=AAc`,'x');
const FIELD={flame:{f:'chem'},heatr:{f:'chem'},pourbaix:{m:1},corr:{m:1},electro:{m:1},ksp:{s:1},alpha:{a:1},buffer:{b:1},henry:{g:1},tafel:{m:1},vapor:{s:1},realgas:{g:1},heatq:{s:1},conduct:{m:1},pull:{m:1},therm:{m:1},beam:{m:1},poiss:{m:1},press:{m:1},hallp:{m:1},crack:{m:1},fatig:{m:1},creep:{m:1},nucl:{m:1},sinter:{m:1},dens:{m:1},debye:{m:1},dspc:{m:1},vac:{m:1},photo:{m:1},resis:{m:1},fermi:{m:1},dope:{m:1},pn:{m:1},qdot:{m:1},band:{m:1},nano:{m:1},capil:{l:1},dlvo:{A:1},cmc:{s:1},pstruct:{p:1},mwd:{p:1},wlf:{p:1},visco:{p:1},rubb:{p:1},hansen:{s:1},prep:{r:1},pt:{s:1},brine:{s:1}};
// words that stand around the subject in that experiment without being the subject
const CTX={flame:'O2 AIR N2 Fe steel Cu Al',heatr:'H2O O2 AIR',pourbaix:'H2O O2 NaCl',corr:'H2O O2 NaCl SEA BRINE HCl H2SO4',electro:'H2O',ksp:'H2O',alpha:'H2O H2',buffer:'H2O HCl NaOH NaCl BLOOD',henry:'H2O AIR',tafel:'H2 H2O',heatq:'AIR',conduct:'AIR',photo:'',dlvo:'H2O NaCl BRINE',cmc:'H2O ?기름',prep:'H2O',brine:'H2O BRINE SEA',visco:'THF H2O C7H8 PhCl',hansen:'',capil:'glass',nucl:'',sinter:'',resis:'',dope:'P B As Sb Al Ga In N2',pn:'P B As Sb',qdot:'',press:'H2 O2 N2 AIR H2O CO2 CH4 C3H8',crack:'Au H2O',dspc:'',pt:'',vapor:'AIR H2O',realgas:'',nano:'',creep:'',rubb:'',photo2:'',band:'',vac:'',debye:'',dens:'',fermi:'',pull:'H2O AIR',therm:'H2O AIR',beam:'H2O AIR',poiss:'H2O AIR',hallp:'',fatig:'H2O AIR SEA'};
let OPT=new Map(),EXT=0;
const idsIn=s=>mentions(s).map(m=>m.id);
function options(e,k){const key=e.id+'.'+k;if(!OPT.has(key)){const i=e.in.find(i=>i.k===k);OPT.set(key,i.one.map(([c,l])=>{const s=String(l),S=new Set();if(BYCODE[e.id]?.[c]){for(const x of BYCODE[e.id][c])S.add(x)}else if(LABEL[c]&&i.one.some(o=>['steel','s45c','cf','SS','s590','cmsx'].includes(o[0])||/7075/.test(o[1])))S.add(LABEL[c]);else{if(c==='br')S.add('brass');for(const x of idsIn(s.replace(/\(pKa.*$|\(데칼린.*$|\(THF.*$|\(물 \d.*$|\(DMF.*$|\(m-.*$|\(톨루엔.*$/,'')))S.add(x);if(/^[A-Z][A-Za-z0-9()]*$/.test(c)&&!S.size)S.add(c);if(/^[A-Z][a-z]?$/.test(c)&&EL.some(x=>x.s===c))S.add(c)}
 return {c,l:s.split(/\s\(/)[0],S:[...S]}}))}return OPT.get(key)}
const ext=()=>{if(!EXT){EXT=1;for(const [n,id] of EXTRA){const i=L.findIndex(x=>x.n===n);if(i>=0)L.splice(i,1);L.push({n,id,k:'x'})}L.sort((a,b)=>b.n.length-a.n.length);OPT.clear()}};
const eqv=(a,b)=>a===b||/^[A-Z]/.test(a)&&/^[A-Z]/.test(b)&&N(a)&&N(a)===N(b);
function match(O,id){const h=O.filter(o=>o.S.some(s=>eqv(s,id)));if(h.length)return {h};for(const a of ALT[id]||[]){const q=O.filter(o=>o.S.some(s=>eqv(s,a)));if(q.length)return {h:q,alt:q[0].l}}return null}
const fmt4=w=>String(+w.toFixed(2));
const list=(O,n=4)=>O.slice(0,n).map(o=>o.l).join(', ');
function askOne(e,i,O,m){return {ask:`${m.name}${J(m.name,'은')} 이 실험에 자료가 없어요. ${i.n}${J(i.n.replace(/\s*\(.*$/,''),'으로')} 고를 수 있는 것은 ${list(O,6)}${O.length>6?` 등 ${O.length}가지예요`:'예요'}.`,chips:[]}}
function fillOne(e,text,v){
 let M=mentions(text);const notes=[];
 if(e.id==='electro')M=M.filter(m=>M.length<2||!/^\s*(?:판|막대|봉|기판|표면)?\s*(?:에|위)/.test(text.slice(m.end)));
 if(e.id==='dspc')M=M.filter(m=>{if(!/^\s*(?:소스|타깃|타겟|선원|관구|K)/.test(text.slice(m.end)))return true;const w={Cu:1.5406,Mo:.7107,Co:1.7889}[m.el||m.id];if(w)v.w=e.in.find(i=>i.k==='w').one.find(o=>+o[0]===w)?.[0]??v.w;return false});
 const code=M.find(m=>/^(?:al\d|az\d|ti64|\d{3,4}|scm|s45c|castiron|bronze|brass)/.test(m.id));if(code)M=[code,...M.filter(m=>m!==code)];
 for(const k in FIELD[e.id]){const i=e.in.find(i=>i.k===k),O=options(e,k),ctx=new Set((CTX[e.id]||'').split(' ')),c=[];
  for(const m of M){const h=match(O,m.id);if(h)c.push({m,...h})}
  const strong=code&&!c.some(x=>x.m===code)&&FIELD[e.id][k]?[]:c.filter(x=>!ctx.has(x.m.id)),use=strong[0]||(c.length&&v[k]!==undefined?c.find(x=>x.h.some(o=>o.c===v[k])):null)||null;
  const miss=M.filter(m=>!ctx.has(m.id)&&!c.some(x=>x.m===m)&&!(e.id==='hansen'&&(['chem','liq'].includes(m.k)||['THF','DMF','DMSO','NMP'].includes(m.id))));
  if(use){const keep=use.h.some(o=>o.c===v[k]);if(!keep)v[k]=(use.h.find(o=>/^순/.test(o.l))||use.h[0]).c;if(use.alt&&!keep)notes.push(`${use.m.name}${J(use.m.name,'은')} 목록에 없어서 가장 가까운 ${use.alt} 값으로 했어요`);
   continue}
  if(miss.length&&code&&miss[0]!==code&&miss.includes(code))miss.unshift(code);
  if(miss.length&&e.id==='prep'){const m=miss[0],f=m.id[0]!=='?'&&/^[A-Z(]/.test(m.id)&&m.k!=='poly'?m.id:m.db?.f,w=f&&H.mass(f);if(w>1){v.r='x';v.M=+w.toFixed(3);notes.push(`${m.name}${J(m.name,'은')} 화학식 ${H.pretty(H.hill(f))}, 화학식량 ${fmt4(w)} g/mol로 계산해요 (물이 붙은 시약이면 그만큼 더 필요해요)`);continue}}
  if(miss.length)return askOne(e,i,O,miss[0]);
 }
 return {notes,fill:{}};
}
/* two choices filled from two names */
function fillPair(e,text,v,ks,o={}){
 const M=mentions(text).filter(m=>!(o.ctx||[]).includes(m.id)),notes=[],OO=ks.map(k=>options(e,k)),hit=[];
 for(const m of M){const h=OO.map(O=>match(O,m.id));if(!h.some(Boolean)){if(o.kinds&&!o.kinds.includes(m.k))continue;return askOne(e,e.in.find(i=>i.k===ks[0]),OO[0],m)}hit.push({m,h})}
 if(!hit.length)return null;
 if(o.same){const L=[];for(const x of hit)if(!L.some(y=>y.h[0]?.h[0].c===x.h[0]?.h[0].c))L.push(x);
  if(L.length>=2){const c=ks.map((k,j)=>(L[j].h[j]?.h.find(z=>z.c===v[k])||L[j].h[j]?.h[0])?.c);if(c.every(Boolean)){const now=ks.map(k=>v[k]);if([...now].sort().join()!==[...c].sort().join())ks.forEach((k,j)=>v[k]=c[j])}}
  else{const c=L[0].h[0]?.h[0].c;if(c!==undefined&&!ks.some(k=>v[k]===c)){v[ks[0]]=c}
   if(o.both&&!ks.every(k=>v[k]!==undefined))return {ask:`${L[0].m.name}${J(L[0].m.name,'과')} 짝지을 ${o.both} 함께 적어 주세요. 고를 수 있는 것은 ${list(OO[0].filter(z=>z.c!==c),6)} 등이에요.`}}}
 else ks.forEach((k,j)=>{const x=hit.find(x=>x.h[j]);if(x){if(!x.h[j].h.some(z=>z.c===v[k]))v[k]=x.h[j].h[0].c}});
 return {notes,fill:{}};
}
function mixPair(e,text,v,k,what){ // one option holds two names
 const M=mentions(text),O=options(e,k);if(!M.length)return null;const A=[...new Set(M.map(m=>m.id))];
 const f=O.filter(o=>A.filter(a=>o.S.some(s=>eqv(s,a))).length>=Math.min(2,A.length)&&(A.length<2||A.slice(0,2).every(a=>o.S.some(s=>eqv(s,a)))));
 if(f.length===1||f.some(o=>o.c===v[k])){v[k]=f.some(o=>o.c===v[k])?v[k]:f[0].c;return {notes:[],fill:{}}}
 if(A.length===1&&k==='s'){const o=O.find(o=>o.S.includes('H2O')&&o.S.some(s=>eqv(s,A[0])));if(o){v[k]=o.c;return {notes:['물과 섞인 것으로 계산해요'],fill:{}}}}
 if(A.length===1)return {ask:`${M[0].name}${J(M[0].name,'과')} 함께 넣을 물질을 적어 주세요. 고를 수 있는 것은 ${list(f.length?f:O,6)} 등이에요.`};
 return {ask:`${M.slice(0,2).map(m=>m.name).join(', ')} ${what}은 이 실험에 없어요. 고를 수 있는 것은 ${list(f.length?f:O,6)} 등이에요.`}}
/* a stored constant belongs to one substance: when another is named and its constant is not given, ask for the constant */
const NEED={extract:[['D'],'분배 계수 (유기/물)','카페인 분배 계수 8, 물 100 mL, 유기 용매 50 mL'],beer:[['e'],'몰흡광계수 (L/(mol·cm))','몰흡광계수 5000, 흡광도 0.5'],order:[['k'],'속도 상수나 반감기','반감기 10분, 30분 뒤'],arrh:[['Ea'],'활성화 에너지 (kJ/mol)','활성화 에너지 50 kJ/mol, 25도에서 35도'],langm:[['q','K'],'최대 흡착량과 흡착 상수','최대 흡착량 200 mg/g, 흡착 상수 0.05'],revkin:[['Ea','A','dH'],'활성화 에너지와 반응 엔탈피','활성화 에너지 60 kJ/mol, ΔH -20 kJ/mol']};
const RHO={H2O:.997,ice:.917,SiO2:2.2,glass:2.5,PS:1.05,PMMA:1.18,PE:.95,PTFE:2.2,Au:19.3,TiO2:4.2,Al2O3:3.95,ZnO:5.6,Fe3O4:5.2,Fe2O3:5.25,PLA:1.25,CeO2:7.2,ZrO2:5.7,ac:2.1,graphene:2.2,PROT:1.35};
export function fill(e,text,v){
 ext();const id=e.id;if(/상온|실온/.test(text)&&v.T===undefined&&e.in.some(i=>i.k==='T'&&i.u==='°C'&&i.lo<=25))v.T=25;
 if(['rxn','equil','lechat','qk','dscale','green'].includes(id))return fillReaction(id,e,text,v);
 if(id==='mixany')return /^[\s\d.A-Z]/.test(v.m||'')&&/,|\+/.test(text)&&!/[가-힣]{2,}\s*(?:랑|과|와|를|을)/.test(text)?null:fillMix(e,text,v);
 if(id==='nernst')return fillPair(e,text,v,['a','b'],{same:1,both:'다른 전극을',ctx:['H2O','NaCl','H2SO4']});
 if(id==='fox')return fillPair(e,text,v,['p','q'],{same:1,both:'다른 고분자나 가소제를'});
 if(id==='elling')return fillElling(e,text,v);
 if(id==='collig')return fillCollig(e,text,v);
 if(id==='wet')return fillWet(e,text,v);
 if(id==='compo')return fillPair(e,text,v,['f','m'],{});
 if(id==='glass')return fillGlass(e,text,v);
 if(id==='diff')return fillDiff(e,text,v);
 if(id==='vle')return mixPair(e,text,v,'s','혼합물');
 if(id==='mlew')return mixPair(e,text,v,'m','조합');
 if(id==='safe')return fillSafe(e,text,v);
 if(['amount','compare'].includes(id))return fillText(e,text,v,id==='amount'?'q':'s');
 if(['dls','bet','qcm'].includes(id))return fillRho(e,text,v);
 if(id==='carb'){const m=mentions(text).find(m=>(m.el||/^[A-Z][a-z]?$/.test(m.id)||['metal','alloy'].includes(m.k))&&!['Fe','C','N','H','O','Ar','He'].includes(m.el||m.id)&&!['steel','304'].includes(m.id)&&!/강$/.test(m.name));return m?{ask:`${m.name}에 탄소가 퍼지는 자료는 앱에 없어요. 침탄은 강철만 계산할 수 있어요.`}:null} // steel constants must not stand in for another metal
 if(id==='jomi')return fillSteel(e,text,v);
 if(id==='gvisc'&&/붕규산|파이렉스|석영|실리카\s*유리|납\s*유리|보로실|알루미노/.test(text)&&!['Na','Kk','Ca','Mg','Al'].some(k=>v[k]!==undefined))return {ask:'이 유리의 조성은 앱에 없어요. Na₂O, K₂O, CaO, MgO, Al₂O₃가 각각 몇 wt%인지 적어 주세요.'};
 if(NEED[id]){const [ks,n,ex]=NEED[id],M=mentions(text).filter(m=>!['H2O','AIR'].includes(m.id));if(M.length&&!ks.some(k=>v[k]!==undefined)){
  const W=M.map(m=>m.name),near=(e.ex?.()||[]).map(([t,q])=>[W.filter(n=>t.includes(n)).length,t,q]).sort((a,b)=>b[0]-a[0])[0];
  if(near?.[0]&&ks.some(k=>near[2][k]!==undefined)){const f={};for(const i of e.in)if(v[i.k]===undefined&&near[2][i.k]!==undefined&&(ks.includes(i.k)||i.one))f[i.k]=near[2][i.k];return {notes:['앱에 있는 '+near[1].split(/[:,]/)[0]+' 자료로 계산해요'],fill:f}}
  return {ask:`${M[0].name}의 ${n}${J(n.replace(/\s*\(.*$/,''),'은')} 앱에 없어요. 값을 함께 적어 주세요. 예: ${ex}`}}}
 return FIELD[id]?fillOne(e,text,v):null;
}
function fillElling(e,text,v){
 const M=mentions(text),O=options(e,'m'),R=options(e,'r');if(!M.length)return null;let m=null,r=null;
 const elem=x=>x.el||(/^[A-Z][a-z]?$/.test(x.id)?x.id:null),oxide=x=>{const q=e.in[0].one.find(o=>eqv(o[1],x.id));if(q)return q[0];const el=elem(x)||x.id==='steel'&&'Fe';const c=el&&e.in[0].one.filter(o=>o[0].startsWith(el+':'));return c?.length?(c.find(o=>/Fe2O3/.test(o[1]))||c[0])[0]:null};
 const red=x=>({C:'C:CO',H2:'H2:H2O',CO:'CO:CO2',Al:'Al:Al2O3',Mg:'Mg:MgO',Si:'Si:SiO2',Ca:'Ca:CaO'})[x.id];
 const by=x=>/^\s*(?:가루|기체|가스)?\s*(?:으로|로|을\s*써|를\s*써|을\s*넣|를\s*넣|이면|면)/.test(text.slice(x.end));
 const rr=M.find(x=>red(x)&&by(x))||M.find(x=>red(x)&&!H.comp(x.id).O&&M.some(y=>y!==x&&oxide(y)));if(rr)r=red(rr);
 if(!rr&&M.every(x=>red(x)&&['C','H2','CO','O2','AIR'].includes(x.id)||['O2','AIR'].includes(x.id))){const q=M.find(red);if(q)v.r=red(q);return {notes:[],fill:{}}}
 const mm=M.filter(x=>x!==rr&&x.id!=='O2'&&x.id!=='AIR'&&!/^CO2?$|^H2O$/.test(x.id));
 if(mm.length){m=oxide(mm[0]);if(!m)return askOne(e,e.in[0],O.map((o,i)=>({l:e.in[0].one[i][1]})),mm[0]);v.m=m}
 const br=M.find(x=>x!==rr&&by(x)&&!red(x)&&!oxide(x));if(!r&&br)return askOne(e,e.in[1],R,br);
 if(r)v.r=r;return {notes:[],fill:{}};
}
function fillWet(e,text,v){
 const M=mentions(text),l=options(e,'l'),s=options(e,'s');if(!M.length)return null;let a,b;
 for(const m of M){const hl=match(l,m.id),hs=match(s,m.id),solid=/^\s*(?:판|표면|기판|필름|막|벽|유리|바닥)?\s*(?:위|에|표면)/.test(text.slice(m.end))||['poly','metal','solid'].includes(m.k)&&!hl;
  if(hl&&!(solid&&hs)){a||=hl.h[0].c;continue}if(hs){const w=hs.h.find(o=>o.c===v.s)||(/플루오린|발수\s*(?:처리|코팅)/.test(text)&&hs.h[1])||hs.h[0];b||=w.c;continue}
  if(solid){if(!b)b=['?',m]}else if(!a)a=['?',m]}
 if(Array.isArray(b))return askOne(e,e.in[1],s,b[1]);if(Array.isArray(a))return askOne(e,e.in[0],l,a[1]);
 if(a)v.l=a;if(b)v.s=b;return {notes:[],fill:{}};
}
function fillGlass(e,text,v){const M=mentions(text).filter(m=>m.id!=='glass');if(!M.length)return null;const F=options(e,'F'),A=options(e,'A'),B=options(e,'B');const bad=M.find(m=>![F,A,B].some(O=>match(O,m.id)));if(bad)return askOne(e,e.in[0],F,bad);const f=M.find(m=>match(F,m.id)),r=[...new Map(M.filter(m=>m!==f&&!match(F,m.id)).map(m=>[N(m.id)||m.id,m])).values()];if(f&&v.F===undefined)v.F=match(F,f.id).h[0].c;if(r[0]&&v.A===undefined&&match(A,r[0].id))v.A=match(A,r[0].id).h[0].c;if(r[1]&&v.B===undefined&&match(B,r[1].id))v.B=match(B,r[1].id).h[0].c;return {notes:[],fill:{}}}
function fillDiff(e,text,v){
 const M=mentions(text).filter(m=>m.id!=='AIR'),O=e.in[0].one,el=m=>m.el||({steel:'Fe',C:'C',Si:'Si',H2:'H',N2:'N','304':'Fe',brass:'Cu'})[m.id]||(/^[A-Z][a-z]?$/.test(m.id)?m.id:null);if(!M.length)return null;
 let host=M.find(m=>/^\s*(?:웨이퍼|기판|판|결정)?\s*(?:속|안|내부|에|으로|로|표면)/.test(text.slice(m.end)))||M[1]||M[0],guest=M.find(m=>m!==host)||(/자기\s?확산|자체\s?확산/.test(text)||M.length<2?host:null);
 const h=el(host),g=guest&&el(guest),T=v.T,hot=/γ|감마|오스테나이트/.test(text)||T>=912&&!/α|알파|페라이트/.test(text);
 if(M.length===1&&v.s===undefined&&!/자기|자체/.test(text)&&!['Cu','Al','Ag','Ti'].includes(h)){const c=O.filter(o=>o[0].split('-')[0]===g||o[0].split('-')[1].startsWith(h));return {ask:`무엇이 어디로 퍼지는지 둘 다 적어 주세요. 고를 수 있는 것은 ${(c.length?c:O).slice(0,6).map(o=>o[1]).join(', ')} 등이에요.`}}
 const c=O.filter(o=>{const [a,b]=o[0].split('-');return a===g&&(b===h||h==='Fe'&&/^F[ag]$/.test(b))});
 if(!c.length)return {ask:`${guest?.name||'?'} → ${host.name} 확산 자료는 앱에 없어요. 고를 수 있는 것은 ${O.filter(o=>o[0].endsWith('-'+h)||o[0].startsWith(g+'-')).concat(O).filter((o,i,a)=>a.indexOf(o)===i).slice(0,6).map(o=>o[1]).join(', ')} 등이에요.`};
 v.s=(c.find(o=>hot===/Fg$/.test(o[0]))||c[0])[0];return {notes:[],fill:{}};
}
function fillSafe(e,text,v){
 const W=[['bleach',/락스|표백|차아염소|하이포/],['ammonia',/암모니아|유리\s?세정/],['h2o2',/과산화수소|과산화/],['nitric',/질산(?!은|칼|염|나|암)/],['sulfuric',/황산(?!구|나|바|마|칼|아|철|알|암)/],['cyanide',/사이안화|시안화|청산/],['sulfide',/황화/],['azide',/아자이드|아지드|아지화/],['halog',/다이클로로|디클로로|클로로포름|클로로폼|염소계\s?용매/],['hf',/불산|플루오린화수소|불화수소/],['acid',/(?<![가-힣])산(?=이랑|과|하고|,|\s|$)|식초|염산|구연산|시트르산|산성|초산|아세트산|빙초산|레몬/],['acetone',/아세톤|시너|신나/],['alcohol',/알코올|에탄올|메탄올|소독용|아이소프로|이소프로/],['base',/수산화나트륨|수산화칼륨|가성소다|염기|양잿물|뚫어뻥|배수구\s?세정/],['alkali',/나트륨|칼륨|리튬/,/수산화|염화|탄산|황산|질산|과망|염소산|황화|사이안화|아자이드|베이킹|다이크로/],['powder',/(?:알루미늄|마그네슘|금속|아연|철)\s?(?:가루|분말)/],['oxid',/과망가니즈|과망간|질산염|질산칼륨|질산암모늄|질산나트륨|염소산|산화제|다이크로뮴/],['glass',/유리/,/유리\s?세정/],['metal',/구리|배관|동파이프|납(?![가-힣])/],['organic',/종이|나무|톱밥|기름|식용유|휴지|걸레|유기물|글리세린|글리세롤|설탕/],['water',/(?<![가-힣])물(?![가-힣]*질)|수증기/]];
 const h=[];for(const [k,re,no] of W){const m=text.match(re);if(m&&!(no&&no.test(text)))h.push([m.index,k])}h.sort((a,b)=>a[0]-b[0]);
 const c=h.map(x=>x[1]),cov=mentions(text).filter(m=>!W.some(([k,re])=>re.test(text.slice(Math.max(0,m.i),m.end+3)))&&m.id!=='AIR');
 if(c.length>=2){if(!([v.a,v.b].every(x=>c.includes(x))&&v.a!==v.b)){v.a=c[0];v.b=c[1]}return {notes:[],fill:{}}}
 if(cov.length)return {ask:`${cov[0].name}${J(cov[0].name,'은')} 위험 조합표에 없어서 안전한지 알려 드릴 수 없어요. 제품 라벨이나 물질안전보건자료(MSDS)를 확인해 주세요.`};
 if(c.length===1)return v.a!==undefined&&v.b!==undefined&&v.a!==v.b&&(v.a===c[0]||v.b===c[0])&&/끼리|둘/.test(text)?null:{ask:'무엇과 무엇을 섞는지 둘 다 적어 주세요. 예: 락스와 식초를 섞어도 돼?'};
 return null;
}
function fillText(e,text,v,k){const M=mentions(text).filter(m=>!/^[CSPH]$/.test(m.name));if(!M.length)return null;const m=M[0];
 if(k==='s'){if(!N(m.id)||m.id[0]==='?')return {ask:`${m.name}의 열역학 자료는 앱에 없어요. 다른 물질이나 화학식으로 적어 주세요.`};if(!v.s||!M.some(x=>N(x.id)&&N(x.id)===N(HIL(v.s))))v.s=m.id;return {notes:[],fill:{}}}
 if(/^[a-z ,()\d-]+$/i.test(v[k]||'')&&/[가-힣]/.test(m.name)&&DB.spot(m.name).length){v[k]=m.name;return {notes:[],fill:{}}} // the screen speaks Korean
 const ok=v[k]&&M.some(x=>x.name===v[k]||x.id===v[k]||x.db&&(x.db.ko===v[k]||x.db.name===v[k]));if(ok)return null;
 if(m.id[0]==='?'||['poly','solid'].includes(m.k))return m.db?(v[k]=m.db.ko||m.db.name,null):{ask:`${m.name}${J(m.name,'은')} 물질 목록에 없어요. 화학식으로 적어 주세요.`};
 const s=DB.spot(m.name)[0]?.s||DB.get(m.id.toLowerCase());v[k]=s?(DB.spot(m.name).length?m.name:s.ko||s.name):m.id;return {notes:[],fill:{}}}
function fillRho(e,text,v){if(v.r!==undefined)return null;const M=mentions(text).filter(m=>!(e.id==='dls'&&match(options(e,'l'),m.id))&&!['N2','He','Ar','H2O'].includes(m.id)&&!/^\s*(?:전극|칩|센서|기판|표면)/.test(text.slice(m.end)));if(!M.length)return null;const m=M[0],r=RHO[m.id]??RHO[N(m.id)]??EL.find(x=>x.s===m.el)?.d;if(r&&r>.5){v.r=r;return {notes:[`${m.name} 밀도 ${r} g/cm³로 계산해요`],fill:{}}}
 return e.id==='bet'?{notes:[],fill:{}}:{ask:`${m.name}의 밀도는 앱에 없어요. 밀도(g/cm³)를 함께 적어 주세요. 예: ${m.name} 밀도 2.2`}}
function fillSteel(e,text,v){if(['C','Mn','Cr','Ni','Mo'].some(k=>v[k]!==undefined))return null;const S=[[/S45C|SM45C|1045|중탄소강/i,{C:.45,Mn:.75,Cr:.05,Ni:.05,Mo:.01,Si:.25},'S45C'],[/SCM440|SCM\s?440|4140/i,{C:.4,Mn:.85,Cr:.95,Ni:.05,Mo:.2,Si:.25},'SCM440 (4140)'],[/4340|SNCM439/i,{C:.4,Mn:.8,Cr:.8,Ni:1.8,Mo:.25,Si:.25},'4340']];const x=S.find(([r])=>r.test(text));if(x){Object.assign(v,x[1]);return {notes:[x[2]+' 강의 대표 조성으로 계산해요'],fill:{}}}
 const M=mentions(text).filter(m=>!['steel','Fe','H2O','C','4340'].includes(m.id)&&!['Mn','Cr','Ni','Mo','Si'].includes(m.el));if(M.length||/[A-Z]{2,}\d{2,}|\b\d{4}\b/.test(text))return {ask:'이 강의 조성은 앱에 없어요. 탄소, 망가니즈, 크로뮴, 니켈, 몰리브데넘이 각각 몇 wt%인지 적어 주세요.'};return null}
function fillCollig(e,text,v){const M=mentions(text);if(!M.length)return null;const U=options(e,'u'),W=options(e,'s'),water=M.some(m=>['H2O','SEA','BRINE'].includes(m.id)),notes=[];let u,s;
 for(const m of M){if(m.id==='H2O')continue;const hu=match(U,m.id),hs=match(W,m.id);if(hu&&!u){u=hu.h[0].c;if(hu.alt)notes.push(m.name+J(m.name,'은')+' '+hu.alt+' 용액으로 계산해요');continue}if(hs&&!water&&!s){s=hs.h[0].c;continue}if(!hu)return askOne(e,e.in.find(i=>i.k==='u'),U,m)}
 if(u)v.u=u;if(water)v.s='water';else if(s)v.s=s;return {notes,fill:{}}}
