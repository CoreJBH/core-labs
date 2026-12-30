// One stored value for one substance: melting point, boiling point, density, molar mass and the like.
// It answers from the app's own tables only, and says so plainly when a value is not in them.
import { num, one, txt, P, S } from './lab.js';
import * as DB from './chemdb.js';
const E = []; export default E; const CA = '계산기와 안전';
const C = k => k === null || k === undefined || k === '' ? null : +k - 273.15;
const PROPS = [['mp', '녹는점'], ['bp', '끓는점'], ['d', '밀도'], ['M', '분자량'], ['en', '전기음성도'], ['flash', '인화점'], ['auto', '발화점'], ['ri', '굴절률'], ['hard', '경도']];
const PW = [['mp', /녹는\s?점|녹는\s?온도|융점|어는\s?점/], ['bp', /끓는\s?점|끓는\s?온도|비등점|기화\s?온도/], ['flash', /인화점/], ['auto', /발화점|자연\s?발화/], ['ri', /굴절률/], ['en', /전기\s?음성도/], ['d', /밀도|비중/], ['M', /분자량|몰\s?질량|화학식량|원자량/], ['hard', /경도|단단한?\s?정도|모스/]];
// the property word goes out together with its particle, or the 은 of '녹는점은' would be read as silver
const cut = (t, r) => t.replace(new RegExp(`(?:${r.source})(?:(?:은|는|이|가|을|를|도|의)(?:요)?(?![가-힣]))?`, 'g'), ' ');
const NOPE = /분포|선도|차트|지도|범함수|상태\s?밀도|전자\s?밀도|확률\s?밀도|에너지\s?밀도|전류\s?밀도|대비|비교해|고르|골라|추천|합금|wt\s?%|질량\s?%|상태도|나노\s?입자|\d\s?nm|결정\s?구조로|격자\s?상수|단위\s?세포|전환율|고유\s?점도|중합/;
const ELKO = '수소 헬륨 리튬 베릴륨 붕소 탄소 질소 산소 플루오린 네온 나트륨 마그네슘 알루미늄 규소 인 황 염소 아르곤 칼륨 칼슘 스칸듐 타이타늄 바나듐 크로뮴 망가니즈 철 코발트 니켈 구리 아연 갈륨 저마늄 비소 셀레늄 브로민 크립톤 루비듐 스트론튬 이트륨 지르코늄 나이오븀 몰리브데넘 테크네튬 루테늄 로듐 팔라듐 은 카드뮴 인듐 주석 안티모니 텔루륨 아이오딘 제논 세슘 바륨 란타넘 세륨 프라세오디뮴 네오디뮴 프로메튬 사마륨 유로퓸 가돌리늄 터븀 디스프로슘 홀뮴 어븀 툴륨 이터븀 루테튬 하프늄 탄탈럼 텅스텐 레늄 오스뮴 이리듐 백금 금 수은 탈륨 납 비스무트 폴로늄 아스타틴 라돈 프랑슘 라듐 악티늄 토륨 프로트악티늄 우라늄 넵투늄 플루토늄 아메리슘 퀴륨 버클륨 캘리포늄 아인슈타이늄 페르뮴 멘델레븀 노벨륨 로렌슘 러더포듐 더브늄 시보귬 보륨 하슘 마이트너륨 다름슈타튬 뢴트게늄 코페르니슘 니호늄 플레로븀 모스코븀 리버모륨 테네신 오가네손'.split(' ');
const ELS = async () => await DB.elements();
async function look(q) {
  const t = String(q).trim(), L = await ELS(); await DB.load();
  const el = L.find(e => e.n === t || e.s === t || e.s.toLowerCase() === t.toLowerCase() || e.en.toLowerCase() === t.toLowerCase());
  const s = DB.get(t.toLowerCase()) || DB.spot(t)[0]?.s || (/^[A-Z]/.test(t) ? DB.find(t, 1)[0] || null : null);
  return { el, s, name: el ? el.n : s ? s.ko || s.name : t };
}
const UNIT = { mp: '°C', bp: '°C', flash: '°C', auto: '°C', d: 'g/cm³', M: 'g/mol', en: '', ri: '' };
const SOLVD = { water: .997, ethanol: .789, methanol: .791, acetone: .784, toluene: .867, hexane: .655, chloroform: 1.489, 'ethyl acetate': .902 };
function value(p, el, s) {
  const x = s?.x || [];
  switch (p) {
    case 'mp': return el ? C(el.mp) : s && s.mp !== null ? C(s.mp) : null;
    case 'bp': return el ? C(el.bp) : C(x[0]);
    case 'd': return el ? (el.d ?? null) : s ? (SOLVD[s.key] ?? null) : null;
    case 'M': return el ? el.w : s ? s.M : null;
    case 'en': return el ? (el.x ?? null) : null;
    case 'flash': return C(x[1]);
    case 'auto': return C(x[2]);
    case 'ri': return x[3] ? +x[3] : null;
    case 'hard': return null;
  }
  return null;
}
E.push({
  id: 'prop', f: CA, n: '물성 값 찾기', d: '물질이나 원소의 녹는점, 끓는점, 밀도, 분자량 같은 값 하나', kw: '녹는점 끓는점 밀도 분자량 원자량 전기음성도 인화점 발화점 물성',
  src: '앱에 들어 있는 물질 목록(Wikidata, Open Notebook Science, CC0)과 원소 표', err: '표에 실린 대표값이에요. 압력과 순도, 결정 모양에 따라 달라져요.', pr: 9,
  in: [txt('q', '물질', '물'), one('p', '알고 싶은 값', PROPS, 'mp')],
  re: /녹는\s?점|녹는\s?온도|융점|끓는\s?점|끓는\s?온도|비등점|인화점|발화점|굴절률|전기\s?음성도|밀도|비중|분자량|몰\s?질량|원자량|화학식량|경도|모스/,
  parse: t => {
    if (NOPE.test(t)) return {};
    const p = PW.find(([, r]) => r.test(t))?.[0]; if (!p) return {};
    if (p === 'hard' && (/\d/.test(t) || /비커스|로크웰|브리넬|HV|HB|HRC/i.test(t))) return {};
    const rest = cut(t, PW.find(([k]) => k === p)[1]).replace(/몇\s?(도|g|그램)?|얼마|알려\s?줘?|뭐야|어때|이야|야\?*|\?/g, ' ');
    const s = DB.spot(rest)[0]?.s;
    if (s) return { q: s.ko || s.name, p };
    const e = ELKO.filter(n => new RegExp(`(?<![가-힣])${n}(?![가-힣])`).test(rest)).sort((a, b) => b.length - a.length)[0];
    if (e) return { q: e, p };
    const f = rest.match(/(?<![A-Za-z])[A-Z][A-Za-z0-9]{1,11}(?![A-Za-z])/g) || [];
    for (const w of f) { const r = DB.get(w.toLowerCase()) || DB.find(w, 1)[0]; if (r) return { q: w, p }; }
    return { p };
  },
  // the router already chose this experiment: read everyday wording ("몇 도에서 끓어", "철의 ...") that the strict rule above leaves out
  loose: (t, v) => {
    const o = { ...v }, W = [['bp', /끓(?=는|어|기|을|나|고|니|냐|지|습)|기화하/], ['mp', /녹(?=는|아|기|을|나|고|니|냐|지|습)|얼(?=어|기|음|지|고|나|니|냐|까)|어는(?!\s?(?:정도|쪽|것))|굳(?=는|어|기|을|나|고)/], ['flash', /불(?:이|에)?\s?(?:잘\s?)?붙/], ['d', /무거[운워]|무겁|가벼[운워]|가볍/], ['hard', /단단/]];
    if (!o.p) { const k = W.filter(([, r]) => r.test(t)).map(x => x[0]); if (k.length === 1) o.p = k[0]; }
    if (!o.q) {
      let r = t.replace(/글루코(?:스|오스)/g, '포도당'); for (const [, x] of [...PW, ...W]) r = cut(r, x);
      const J = '(?:은|는|이|가|을|를|의|도|랑|이랑|하고|과|와|만|이라는|라는)?(?![가-힣])', c = [];
      for (const x of DB.spot(r)) c.push([x.i, x.s.ko || x.s.name]);
      for (const n of ELKO) { const m = r.match(new RegExp(`(?<![가-힣])${n}${J}`)); if (m) c.push([m.index, n]); }
      c.sort((a, b) => a[0] - b[0] || b[1].length - a[1].length); if (c.length) o.q = c[0][1];
    }
    return o;
  },
  need: v => !!v.q && !!v.p,
  async run(v) {
    const { el, s, name } = await look(v.q), pn = PROPS.find(x => x[0] === v.p)[1];
    if (!el && !s) throw new Error(`${v.q}는 앱의 물질 목록에 없어요`);
    const x = value(v.p, el, s);
    if (x === null || !isFinite(x)) throw new Error(`앱에 ${name} ${pn} 값이 없어요. 다른 값은 물질 목록에서 볼 수 있어요`);
    const u = UNIT[v.p], K = ['mp', 'bp', 'flash', 'auto'].includes(v.p);
    const L = [[`${name} ${pn}`, `**${P(x, 5)} ${u}**${K ? ` (${P(x + 273.15, 5)} K)` : ''}`]];
    if (el) L.push(['원소 표', `${el.n} (${el.s}), 원자 번호 ${el.z}, 원자량 ${P(el.w, 5)} g/mol`]);
    else if (s) L.push(['물질', `${s.ko || s.name} (${s.f || ''}), CAS ${s.cas || '없음'}`]);
    return {
      big: [`${name} ${pn}`, `${S(x, 5)}${u ? ' ' + u : ''}`, K ? `${S(x + 273.15, 5)} K` : ''],
      L, res: [[pn, `${S(x, 5)}${u ? ' ' + u : ''}`], ...(K ? [['절대 온도', `${S(x + 273.15, 5)} K`]] : []), ...(el ? [['원자 번호', String(el.z)], ['원자량', `${P(el.w, 5)} g/mol`]] : s ? [['화학식', s.f || '없음'], ['분자량', `${P(s.M, 5)} g/mol`]] : [])],
      _v: x
    };
  },
  ex: () => {
    const EL = [['수소', 1], ['헬륨', 1], ['탄소', 1], ['질소', 1], ['산소', 1], ['나트륨', 1], ['마그네슘', 1], ['알루미늄', 1], ['규소', 1], ['인', 1], ['황', 1], ['염소', 1], ['칼륨', 1], ['칼슘', 1], ['타이타늄', 1], ['크로뮴', 1], ['망가니즈', 1], ['철', 1], ['코발트', 1], ['니켈', 1], ['구리', 1], ['아연', 1], ['저마늄', 1], ['은', 1], ['주석', 1], ['텅스텐', 1], ['백금', 1], ['금', 1], ['수은', 1], ['납', 1], ['리튬', 1], ['베릴륨', 1], ['붕소', 1], ['플루오린', 1], ['아르곤', 1], ['바나듐', 1], ['지르코늄', 1], ['나이오븀', 1], ['몰리브데넘', 1], ['카드뮴', 1]];
    const SUB = ['물', '에탄올', '메탄올', '아세톤', '소금', '설탕', '포도당', '아세트산', '벤젠', '톨루엔', '헥세인', '글리세롤', '암모니아', '요소', '카페인', '아스피린', '비타민c', '에틸렌글라이콜', '다이에틸에터', '클로로폼', '사염화탄소', '페놀', '나프탈렌', '안트라센', '뷰탄올', '프로판올', '폼산', '아세토나이트릴', 'DMSO', '피리딘'];
    const o = [];
    const GAP = new Set(['헬륨:mp', '헬륨:en', '탄소:mp', '아르곤:en']);  // the element table carries no value for these
    for (const [n] of EL) for (const [k, pn] of [['mp', '녹는점'], ['bp', '끓는점'], ['d', '밀도'], ['M', '원자량'], ['en', '전기음성도']]) { if (GAP.has(`${n}:${k}`)) continue; o.push([`${n} ${pn}`, { q: n, p: k }]); }
    const NOBP = new Set(['설탕', '포도당', '카페인', '아스피린', '비타민c', '안트라센']);  // these decompose, so the table carries no boiling point
    for (const n of SUB) for (const [k, pn] of [['mp', '녹는점'], ['bp', '끓는점'], ['M', '분자량']]) { if (k === 'bp' && NOBP.has(n)) continue; o.push([`${n} ${pn}이 얼마야?`, { q: n, p: k }]); }
    return o;
  },
  chk: [
    [{ q: '물', p: 'mp' }, r => r._v, 0, 1, '물 녹는점 0 °C'],
    [{ q: '구리', p: 'mp' }, r => r._v, 1084.6, 3, '구리 녹는점 1084.6 °C'],
    [{ q: '철', p: 'mp' }, r => r._v, 1538, 5, '철 녹는점 1538 °C'],
    [{ q: '금', p: 'mp' }, r => r._v, 1064.2, 3, '금 녹는점 1064.2 °C'],
    [{ q: '철', p: 'd' }, r => r._v, 7.87, .1, '철 밀도 7.87 g/cm³'],
    [{ q: '알루미늄', p: 'd' }, r => r._v, 2.70, .05, '알루미늄 밀도 2.70 g/cm³'],
    [{ q: '물', p: 'M' }, r => r._v, 18.015, .02, '물 분자량 18.02 g/mol'],
    [{ q: '소금', p: 'M' }, r => r._v, 58.44, .05, '소금 분자량 58.44 g/mol'],
    [{ q: '산소', p: 'en' }, r => r._v, 3.44, .05, '산소 전기음성도 3.44 (폴링)'],
    [{ q: '에탄올', p: 'bp' }, r => r._v, 78.2, 2, '에탄올 끓는점 78.2 °C']
  ]
});
