// Materials that a molecule database leaves out: everyday oxides and semiconductors, polymers, and every compound in the crystal library. Densities of polymers are typical textbook values.
const M = `graphite|흑연|C|7782-42-5||f
diamond|다이아몬드|C|7782-40-3||f
barium titanate|타이타늄산 바륨|BaTiO3|12047-27-7||c
tungsten carbide|탄화텅스텐|WC|12070-12-1||d
iron(iii) oxide|산화철(III)|Fe2O3|1309-37-1|hematite,ferric oxide|c
iron(ii,iii) oxide|자철석|Fe3O4|1317-61-9|magnetite|c
copper(ii) oxide|산화구리(II)|CuO|1317-38-0|cupric oxide,copper oxide|c
copper(i) oxide|산화구리(I)|Cu2O|1317-39-1|cuprous oxide|c
zinc sulfide|황화아연|ZnS|1314-98-3|sphalerite|e
bismuth telluride|텔루륨화비스무트|Bi2Te3|1304-82-1||e
stainless steel 304|스테인리스강 304|Fe70Cr19Ni9Mn2||sus304,스텐,스테인리스강,스테인리스,스테인레스|b
carbon steel|탄소강|Fe98CMn||steel,강철|b
brass|황동|Cu65Zn35||놋쇠|b
bronze|청동|Cu94Sn6|||b
ti-6al-4v|타이타늄 합금 (Ti-6Al-4V)|Ti86Al10V4||티타늄합금|b
aluminum 6061|알루미늄 6061|Al98MgSi|||b
soda-lime glass|소다석회 유리|Si25O60Na10Ca4||window glass,유리|c
borosilicate glass|붕규산 유리|Si27O64B8Na3||pyrex|c`;
const Q = `polyethylene|폴리에틸렌|C2H4|9002-88-4|pe,hdpe|a|CCCCCCCCCCCC|.95|130
polypropylene|폴리프로필렌|C3H6|9003-07-0|pp|a|CC(C)CC(C)CC(C)CC(C)C|.905|165
polystyrene|폴리스타이렌|C8H8|9003-53-6|ps,폴리스티렌|a|CC(CC(CC(C)C1=CC=CC=C1)C1=CC=CC=C1)C1=CC=CC=C1|1.05|
poly(vinyl chloride)|폴리염화비닐|C2H3Cl|9002-86-2|pvc|a|CC(Cl)CC(Cl)CC(Cl)CC(C)Cl|1.39|
polytetrafluoroethylene|테플론|C2F4|9002-84-0|ptfe|b|FC(F)(F)C(F)(F)C(F)(F)C(F)(F)C(F)(F)C(F)(F)F|2.2|327
poly(methyl methacrylate)|아크릴 수지|C5H8O2|9011-14-7|pmma|a|CC(C)(CC(C)(CC(C)(C)C(=O)OC)C(=O)OC)C(=O)OC|1.18|
poly(ethylene terephthalate)|페트|C10H8O4|25038-59-9|pet,폴리에스터|a|O=C(OCCO)C1=CC=C(C=C1)C(=O)OCCOC(=O)C1=CC=CC=C1|1.38|260
nylon 6|나일론 6|C6H11NO|25038-54-4|pa6|b|CC(=O)NCCCCCC(=O)NCCCCCC(=O)NC|1.13|220
nylon 66|나일론 66|C12H22N2O2|32131-17-2|pa66,나일론|b|CC(=O)NCCCCCCNC(=O)CCCCC(=O)NC|1.14|265
polycarbonate|폴리카보네이트|C16H14O3|25037-45-0|pc|b|COC(=O)OC1=CC=C(C=C1)C(C)(C)C1=CC=C(OC(=O)OC)C=C1|1.2|
poly(vinyl alcohol)|폴리비닐알코올|C2H4O|9002-89-5|pva|a|CC(O)CC(O)CC(O)CC(C)O|1.27|230
polyacrylonitrile|폴리아크릴로나이트릴|C3H3N|25014-41-9|pan|b|CC(CC(CC(C)C#N)C#N)C#N|1.18|
polydimethylsiloxane|실리콘 고무|C2H6OSi|9016-00-6|pdms|c|C[Si](C)(C)O[Si](C)(C)O[Si](C)(C)O[Si](C)(C)C|.97|
polyisoprene|천연고무|C5H8|9003-31-0|natural rubber|c|CC(C)=CCCC(C)=CCCC(C)=CC|.92|
poly(lactic acid)|폴리락트산|C3H4O2|26100-51-6|pla|d|CC(O)C(=O)OC(C)C(=O)OC(C)C(=O)OC|1.25|170
polycaprolactone|폴리카프로락톤|C6H10O2|24980-41-4|pcl|d|CC(=O)OCCCCCC(=O)OCCCCCC(=O)OC|1.145|60
poly(ethylene oxide)|폴리에틸렌옥사이드|C2H4O|25322-68-3|peo,peg|a|COCCOCCOCCOCCOC|1.21|65
poly(vinylidene fluoride)|폴리플루오린화비닐리덴|C2H2F2|24937-79-9|pvdf|b|CC(F)(F)CC(F)(F)CC(F)(F)CC(C)(F)F|1.78|170
polyimide (kapton)|폴리이미드|C22H10N2O5|25036-53-7|kapton,캡톤|b|O=C1N(C2=CC=C(OC3=CC=CC=C3)C=C2)C(=O)C2=CC=CC=C12|1.42|
cellulose|셀룰로스|C6H10O5|9004-34-6||d|OCC1OC(OC2C(O)C(O)C(O)OC2CO)C(O)C(O)C1O|1.5|400`;
export const DENS = {}, TAG = { a: '금속 원소', b: '합금·금속간 화합물', c: '산화물·유리', d: '탄화물·질화물·붕화물', e: '반도체', f: '탄소', g: '광물·그 밖' };
const NOM = new Set('H He B C N O F Ne Si P S Cl Ar Ge As Se Br Kr Te I Xe'.split(' ')), els = f => [...new Set([...f.matchAll(/[A-Z][a-z]?/g)].map(m => m[0]))];
export const tag = f => { const e = els(f), n = e.filter(x => NOM.has(x)); if (e.length === 1) return e[0] === 'C' ? 'f' : ['Si', 'Ge', 'Se', 'Te'].includes(e[0]) ? 'e' : n.length ? 'g' : 'a'; if (!n.length) return 'b'; if (e.includes('O')) return 'c'; const III = ['Al', 'Ga', 'In', 'Cd', 'Zn', 'Pb', 'Hg'], V = ['N', 'P', 'As', 'Sb', 'S', 'Se', 'Te']; if (e.length === 2 && e.some(x => III.includes(x)) && e.some(x => V.includes(x))) return 'e'; if (e.every(x => NOM.has(x) || true) && ['C', 'N', 'B'].some(x => e.includes(x))) return 'd'; if (['Cl', 'F', 'Br', 'I'].some(x => e.includes(x))) return 'g'; return ['Si', 'P', 'As', 'Sb', 'Ge'].some(x => e.includes(x)) ? 'b' : 'g'; };
const red = f => { const c = {}; for (const [, e, n] of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) c[e] = (c[e] || 0) + (+n || 1); const g = Object.values(c).reduce(function q(a, b) { return b ? q(b, a % b) : a; }); return Object.keys(c).sort().map(e => e + c[e] / g).join(''); };
/* adds rows and marks existing ones; returns extra Korean names */
export function extend(L, X) { const ko = [], has = new Map(); L.forEach(r => { const k = red(r[3] || 'X'); if (!has.has(k) && !(/C/.test(k.replace(/C[a-z]/g, '')) && /H/.test(k.replace(/H[a-z]/g, '')))) has.set(k, r); }); const put = (n, k, f, cas, syn, code, smi = '', mp = '') => { L.push([n, (syn || '').replaceAll(',', '|'), cas || '', f, smi, mp, code, '']); if (k) ko.push([k, n]); return L.at(-1); }; const alias = (r, k) => ko.push([k, r[0]]);
  for (const l of M.split('\n')) { const [n, k, f, cas, syn, t] = l.split('|'); has.set(red(f) + (n === 'diamond' ? 'd' : ''), put(n, k, f, cas, syn, 'y' + t)); for (const s of (syn || '').split(',')) if (/[가-힣]/.test(s)) ko.push([s, n]); }
  for (const l of Q.split('\n')) { const [n, k, f, cas, syn, t, smi, d, mp] = l.split('|'); put(n, k, f, cas, syn, 'q' + t, smi, mp ? String(+mp + 273) : '900'); DENS[n] = +d; for (const s of syn.split(',')) if (/[가-힣]/.test(s)) ko.push([s, n]); }
  for (const x of X) { const k = red(x.f), r = has.get(k), t = 'y' + tag(x.f); if (r) { if (!r[6].split(',').some(c => c[0] === 'y')) r[6] += ',' + t; continue; } const n = x.n.replace(/^[A-Za-z0-9]+ (?=[가-힣])/, ''); has.set(k, put(/[가-힣]/.test(x.n) ? x.f.toLowerCase() : x.n.toLowerCase(), /[가-힣]/.test(n) ? n : '', x.f, '', x.f, t)); }
  for (const [k, f] of KF.trim().split(' ').map(x => x.split('='))) { const r = has.get(red(f)); if (r) ko.push([k.replaceAll('_', ' '), r[0]]); } return ko; }
const KF = '리튬인산철=LiFePO4 인산철리튬=LiFePO4 LFP=LiFePO4 리튬코발트산화물=LiCoO2 코발트산리튬=LiCoO2 LCO=LiCoO2 산화철=Fe2O3 산화크로뮴=Cr2O3 산화인듐=In2O3 이트리아=Y2O3 산화니켈=NiO 산화칼슘=CaO 생석회=CaO 산화바륨=BaO 염화은=AgCl 브로민화은=AgBr 세리아=CeO2 산화하프늄=HfO2 이산화망가니즈=MnO2 이산화망간=MnO2 이황화텅스텐=WS2 포스테라이트=Mg2SiO4 황산바륨=BaSO4 니켈알루미나이드=Ni3Al 타이타늄알루미나이드=TiAl 이붕화마그네슘=MgB2 자철석=Fe3O4 적철석=Fe2O3 황화카드뮴=CdS 산화구리=CuO 페로브스카이트=CaTiO3 텔루륨화카드뮴=CdTe 황철석=FeS2 시멘타이트=Fe3C 니티놀=NiTi 산화마그네슘=MgO 마그네시아=MgO 스피넬=MgAl2O4 형석=CaF2 방해석=CaCO3 석영=SiO2 실리카=SiO2';
/* everyday names for rows whose database name is odd */
export const ALSO = { oxozinc: '산화아연', gold: '금', silver: '은', copper: '구리', iron: '철', platinum: '백금', palladium: '팔라듐', nickel: '니켈', aluminum: '알루미늄', titanium: '타이타늄', tungsten: '텅스텐', silicon: '실리콘', germanium: '저마늄', zinc: '아연', tin: '주석', lead: '납', cobalt: '코발트', chromium: '크로뮴', manganese: '망가니즈', magnesium: '마그네슘', molybdenum: '몰리브데넘', tantalum: '탄탈럼', 'silicon carbide': '탄화규소', 'gallium arsenide': '갈륨비소', 'gallium nitride': '질화갈륨', 'strontium titanate': '타이타늄산 스트론튬', 'boron nitride': '질화붕소', 'silicon nitride': '질화규소', 'aluminum nitride': '질화알루미늄', zirconia: '지르코니아', 'ceric oxide': '산화세륨', 'cadmium selenide': '셀레늄화카드뮴', 'indium phosphide': '인화인듐', 'molybdenum disulfide': '이황화몰리브데넘', 'tungsten trioxide': '삼산화텅스텐', 'stannic oxide': '산화주석(IV)', 'vanadium pentoxide': '오산화바나듐', durapatite: '수산화인회석', electrocorundum: '알루미나', 'silicon dioxide': '실리카' };
