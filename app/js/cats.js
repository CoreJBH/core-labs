// Shelf classes. The class code of every compound was worked out from its structure beforehand; classes defined by use are short checked lists.
export const CATS = [
  { id: 's', n: '실란', c: '#0e7c86', sub: { a: '알콕시', b: '클로로', c: '티올', d: '아미노', e: '에폭시', f: '비닐·아크릴', g: '실록산', h: '그 밖' } },
  { id: 'V', n: '용매', c: '#2f78bd', list: { '양성자성': 'water|methanol|ethanol|isopropanol|1-propanol|1-butanol|tert-butanol|2-butanol|isobutanol|ethylene glycol|glycerol|acetic acid|formic acid|formamide', '비양성자성 극성': 'acetone|acetonitrile|n,n-dimethylformamide|dimethyl sulfoxide|n,n-dimethylacetamide|n-methyl-2-pyrrolidinone|tetrahydrofuran|1,4-dioxane|ethyl acetate|diethyl ether|pyridine|nitromethane|1,2-dimethoxyethane|benzonitrile|nitrobenzene|anisole', '비극성': 'hexane|heptane|pentane|octane|decane|dodecane|cyclohexane|toluene|benzene|o-xylene|m-xylene|p-xylene|mesitylene', '할로젠화': 'dichloromethane|chloroform|carbon tetrachloride|1,2-dichloroethane|chlorobenzene' } },
  { id: 'T', n: '용제', c: '#5b6fb0', list: { '케톤계': 'acetone|2-butanone|methyl isobutyl ketone|4-methyl-2-pentanone|cyclohexanone|diacetone alcohol', '에스터계': 'ethyl acetate|butyl acetate|n-butyl acetate|propyl acetate|isobutyl acetate|amyl acetate|ethyl lactate|dimethyl carbonate|propylene carbonate', '글라이콜 에터계': '2-methoxyethanol|2-ethoxyethanol|2-butoxyethanol|1-methoxy-2-propanol|propylene glycol|dipropylene glycol|1-methoxy-2-propanyl acetate', '방향족·탄화수소': 'toluene|o-xylene|m-xylene|p-xylene|limonene|hexane|heptane', '염소계': 'trichloroethylene|tetrachloroethylene|dichloromethane', '알코올계': 'isopropanol|ethanol|methanol|benzyl alcohol' } },
  { id: 'a', n: '산', c: '#b5452f', sub: { a: '무기산', b: '카복실산', c: '설폰산', d: '인산계' } },
  { id: 'b', n: '염기', c: '#7a4aa0', sub: { a: '무기 염기', b: '지방족 아민', c: '방향족 아민·질소 고리', d: '고리를 단 아민' } },
  { id: 'm', n: '금속염·금속 화합물', c: '#9a7722', sub: { a: '염화물', b: '황산염', c: '질산염', e: '플루오린·브로민·아이오딘', f: '산화물', d: '유기산염·착물', g: '유기금속', h: '그 밖' } },
  { id: 'R', n: '산화제·환원제', c: '#c2571a', list: { '산화제': 'potassium permanganate|hydrogen peroxide|potassium dichromate|sodium hypochlorite|ammonium persulfate|potassium persulfate|sodium periodate|chromium trioxide|3-chloroperoxybenzoic acid|iodine|bromine|chlorine|ozone|oxygen|nitric acid|ferric chloride|potassium ferricyanide|tert-butyl hydroperoxide|benzoyl peroxide', '환원제': 'sodium borohydride|lithium aluminum hydride|hydrazine|ascorbic acid|sodium dithionite|sodium thiosulfate|triphenylphosphine|sodium sulfite|oxalic acid|sodium cyanoborohydride|borane|formic acid|hydrogen' } },
  { id: 'p', n: '단량체·고분자 원료', c: '#3f8a55', sub: { a: '아크릴', b: '스타이렌', c: '에폭사이드', d: '아이소사이아네이트' } },
  { id: 'f', n: '계면활성제', c: '#4a86a8', sub: { a: '음이온성', b: '양이온성·아민계', c: '비이온성' } },
  { id: 't', n: '티올·황 화합물', c: '#a08a12', sub: { a: '티올', b: '황화물', c: '이황화물' } },
  { id: 'h', n: '알코올·페놀', c: '#2f8a7b', sub: { a: '알코올', b: '페놀' } },
  { id: 'k', n: '알데하이드·케톤', c: '#a34f73', sub: { a: '알데하이드', b: '케톤' } },
  { id: 'e', n: '에스터·아마이드·에터', c: '#8b5d3b', sub: { a: '에스터', c: '아마이드', b: '에터', d: '나이트릴', e: '나이트로' } },
  { id: 'o', n: '아미노산', c: '#6a7f2e', sub: { c: '아미노산' } },
  { id: 'c', n: '탄화수소', c: '#6b7278', sub: { a: '포화', b: '불포화' }, also: { r: { a: '방향족', b: '헤테로고리' } } },
  { id: 'x', n: '할로젠 화합물', c: '#5d8f3f', sub: { a: '할로젠 화합물' } },
  { id: 'y', n: '금속·세라믹·반도체', c: '#6d6875', sub: { a: '금속 원소', b: '합금·금속간 화합물', c: '산화물·유리', d: '탄화물·질화물·붕화물', e: '반도체', f: '탄소', g: '광물·그 밖' } },
  { id: 'q', n: '고분자', c: '#b06a2c', sub: { a: '범용 플라스틱', b: '엔지니어링 플라스틱', c: '고무·실리콘', d: '천연·생분해' } },
  { id: 'z', n: '그 밖의 물질', c: '#7b858c', sub: { a: '무기', b: '유기' } } ];
/* [category id] -> { all: [row], tab: { name: [row] } } */
let IDX = null; export function index(rows, IX, known) { if (IDX) return IDX; const by = {}; rows.forEach((r, i) => { for (const c of (r[6] || 'zb').split(',')) (by[c] ||= []).push(i); }); const rank = L => { const a = [], b = []; for (const i of L) (known.has(rows[i][0].toLowerCase()) ? a : b).push(i); return a.concat(b); }; IDX = {}; for (const c of CATS) { const tab = {}; if (c.list) for (const [n, s] of Object.entries(c.list)) tab[n] = s.split('|').map(k => IX.get(k)).filter(i => i !== undefined); else { for (const [k, n] of Object.entries(c.sub)) if (by[c.id + k]) tab[n] = rank(by[c.id + k]); for (const [p, S] of Object.entries(c.also || {})) for (const [k, n] of Object.entries(S)) if (by[p + k]) tab[n] = rank(by[p + k]); } IDX[c.id] = { all: rank([...new Set(Object.values(tab).flat())]), tab }; } return IDX; }
export const classOf = r => { const c = (r[6] || '').split(',')[0], k = CATS.find(x => x.id === c[0] || x.also?.[c[0]]); return k ? [k.n, k.sub?.[c[1]] && k.id === c[0] ? k.sub[c[1]] : k.also?.[c[0]]?.[c[1]] || ''] : ['', '']; };
