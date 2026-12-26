// Working a target molecule backwards: well-known disconnections, applied until every precursor is a substance the app knows.
import * as DB from './chemdb.js';
let O = null; export const ocl = async () => O ||= await DB.ocl();
const mol = s => { const m = O.Molecule.fromSmiles(s); m.addImplicitHydrogens(); m.ensureHelperArrays(1); return m; };
const frag = s => { const m = O.Molecule.fromSmiles(s); m.setFragment(true); return m; };
export const canon = s => { try { return mol(s).toSmiles(); } catch { return s; } };
const QC = new Map(), query = s => QC.get(s) || QC.set(s, frag(s)).get(s);
/* every match of a fragment, as the atom numbers of the target in the fragment's own order */
const matches = (m, q) => { const s = new O.SSSearcher(); s.setMol(query(q), m); s.findFragmentInMolecule(); return s.getMatchList().map(x => Array.from(x)); };
const has = (m, q) => matches(m, q).length > 0;

/* ---- what the app will not plan a route to, whoever asks ---- */
const BLOCK = [
  ['과산화물', 'COOC'], ['과산화물', 'OO'], ['아자이드', 'N=[N+]=[N-]'], ['아자이드', 'N=N=N'],
  
  ['질산 에스터', 'CON(=O)=O'], ['나이트라민', 'NN(=O)=O'],
  ['유기인 신경작용제', 'P(=O)F'], ['유기인 신경작용제', 'P(=O)SCCN'], ['유기인 신경작용제', 'P(=O)C#N'],
  ['겨자류', 'ClCCSCCCl'], ['겨자류', 'ClCCN(CCCl)'],
  ['암페타민류', 'c1ccccc1CC(C)N', (m, x) => plainAmine(m, nAt(m, x))], ['카티논류', 'c1ccccc1C(=O)C(C)N', (m, x) => plainAmine(m, nAt(m, x))], ['펜타닐류', 'c1ccccc1N(C(=O)CC)C1CCN(CC1)CCc1ccccc1'],
  ['트립타민류', 'c1ccc2[nH]cc(CCN)c2c1', (m, x) => plainAmine(m, nAt(m, x, 1))], ['리세르그산류', 'CN1CC(C(=O)N)CC2c3cccc4[nH]ccc(c34)CC21'],
  ['염소산염·과염소산염', 'OCl(=O)=O'], ['사이안화물', 'N#C[Na]'], ['사이안화물', 'N#C[K]'],
];
/* a molecule to leave alone: the answer says which family, never how to make it */
/* a free amine, not the nitrogen of an amide or a ring */
const nAt = (m, x, last) => { const N = x.filter(i => m.getAtomicNo(i) === 7); return last ? N[N.length - 1] : N[0]; };
const plainAmine = (m, i) => { if (i === undefined || m.getAtomicNo(i) !== 7) return false; for (let k = 0; k < m.getAllConnAtoms(i); k++) { const a = m.getConnAtom(i, k); if (m.getAtomicNo(a) !== 6) continue; for (let j = 0; j < m.getAllConnAtoms(a); j++) if (m.getAtomicNo(m.getConnAtom(a, j)) === 8 && m.getConnBondOrder(a, j) === 2) return false; } return true; };
export const blocked = (m, skip) => { if (!O) return null; for (const [n, q, ok] of BLOCK) { try { for (const x of matches(m, q)) if (!ok || ok(m, x)) return n; } catch { } } const no2 = matches(m, 'N(=O)=O').length; if (no2 >= 2) return '나이트로기 둘 이상'; return null; };

/* ---- disconnections, written as the forward reaction that makes the bond ---- */
/* q: what to look for. cut: which two matched atoms the bond between them comes apart at.
   a/b: what to put on each of those two atoms to finish the precursors. r: a reagent that comes with it. */
export const R = [
  { n: '에스터화', q: 'C(=O)OC', cut: [2, 3], a: 'H', b: 'O', fwd: '카복실산 + 알코올, 진한 황산, 가열 (피셔 에스터화)', rev: '에스터를 산과 알코올로' },
  { n: '아마이드 짝지음', q: 'C(=O)N', cut: [0, 2], a: 'O', b: 'H', fwd: '카복실산 + 아민, EDC·HOBt 또는 산염화물', rev: '아마이드를 산과 아민으로', no: 'C(=O)N(C=O)' },
  { n: '윌리엄슨 에터 합성', q: 'COC', cut: [1, 2], a: 'H', b: 'Br', ok: (m, x) => sp3(m, x[0]) && sp3(m, x[2]), fwd: '알코올의 알콕사이드(NaH) + 1차 할로젠화물', rev: '에터를 알코올과 할로젠화물로' },
  { n: '그리냐르 반응', q: 'CC(O)C', cut: [0, 2], a: '=O', b: 'Br', ok: (m, x) => sp3(m, x[0]) && sp3(m, x[2]) && heavy(m, x[1]) === 1, fwd: '케톤·알데하이드 + R–MgBr, 무수 에터, 그다음 물', rev: '알코올을 카보닐과 그리냐르로', need: m => true },
  { n: '알코올 산화', q: 'CC(=O)O', cut: null, ok: (m, x) => heavy(m, x[3]) === 1 && m.getAllHydrogens(x[3]) > 0, make: (m, x) => repl(m, x[1], 'acid2alc'), fwd: '1차 알코올 + KMnO₄ 또는 Jones 시약', rev: '카복실산을 1차 알코올에서' },
  { n: '나이트로 환원', q: 'c1ccccc1N', cut: null, ok: (m, x) => heavy(m, x[6]) === 1 && m.getAtomCharge(x[1]) === 0, make: (m, x) => repl(m, x[6], 'amine2nitro'), fwd: '아릴 나이트로 + H₂/Pd 또는 Sn/HCl', rev: '방향족 아민을 나이트로 화합물에서' },
  { n: '방향족 나이트로화', q: 'c1ccccc1N(=O)=O', cut: [5, 6], a: 'H', b: null, fwd: '진한 질산 + 진한 황산, 50 °C 아래', rev: '나이트로기를 떼기' },
  ...['Cl', 'Br', 'I'].map(x => ({ n: '방향족 할로젠화', q: `c1ccccc1${x}`, cut: [5, 6], a: 'H', b: null, fwd: `${x === 'Cl' ? 'Cl₂' : x === 'Br' ? 'Br₂' : 'I₂와 산화제'}, FeBr₃ 같은 루이스 산 촉매`, rev: '아릴 할로젠을 떼기' })),
  { n: '프리델–크래프츠 아실화', q: 'c1ccccc1C(=O)C', cut: [5, 6], a: 'H', b: 'Cl', fwd: '산염화물 + AlCl₃, 무수 조건', rev: '아릴 케톤을 아렌과 산염화물로' },
  ...['Cl', 'Br', 'I'].map(x => ({ n: '알코올의 할로젠화', q: `C${x}`, cut: [0, 1], a: 'O', b: null, ok: (m, i) => !m.isAromaticAtom(i[0]) && heavy(m, i[0]) <= 3, fwd: `알코올 + H${x === 'Cl' ? 'Cl (또는 SOCl₂)' : x}`, rev: '할로젠화물을 알코올에서' })),
  { n: '알코올 탈수', q: 'C=C', cut: null, make: (m, x) => repl(m, x[0], 'ene2ol', x[1]), fwd: '알코올 + 진한 황산, 170 °C (자이체프 규칙)', rev: '알켄을 알코올에서' },
  { n: '알데하이드·케톤 환원', q: 'CO', cut: null, ok: (m, x) => sp3(m, x[0]) && heavy(m, x[1]) === 1 && m.getAllHydrogens(x[0]) > 0 && m.getAllHydrogens(x[1]) > 0, make: (m, x) => repl(m, x[0], 'alc2carbonyl'), fwd: '카보닐 + NaBH₄ (또는 LiAlH₄)', rev: '알코올을 카보닐에서' },
  { n: '그리냐르 + 이산화탄소', q: 'CCC(=O)O', cut: [0, 1], a: 'Br', b: null, ok: (m, x) => heavy(m, x[1]) === 2, fwd: 'R–MgBr + 드라이아이스, 그다음 묽은 산', rev: '카복실산을 할로젠화물에서' },
  { n: '알돌 축합', q: 'C(O)CC=O', cut: [0, 1], a: '=O', b: null, ok: (m, x) => hasH(m, x[2]), fwd: '두 카보닐 + 묽은 염기(NaOH), 낮은 온도', rev: 'β-하이드록시 카보닐을 두 카보닐로', no: null, split: 'aldol' },
  { n: '알돌 축합 (물이 빠진 것)', q: 'C=CC=O', cut: [0, 1], a: '=O', b: null, ok: (m, x) => heavy(m, x[0]) >= 2, fwd: '두 카보닐 + 묽은 NaOH, 가열하면 물이 빠져요', rev: '엔온을 두 카보닐로' },
  { n: '이민 형성', q: 'C=N', cut: [0, 1], a: '=O', b: 'H', fwd: '카보닐 + 1차 아민, 약산성, 물을 빼면서', rev: '이민을 카보닐과 아민으로' },
];

/* the small edits the rules above ask for */
const sp3 = (m, i) => { if (m.getAtomicNo(i) !== 6 || m.isAromaticAtom(i)) return false; for (let k = 0; k < m.getAllConnAtoms(i); k++) if (m.getConnBondOrder(i, k) > 1) return false; return true; };
const heavy = (m, i) => { let n = 0; for (let k = 0; k < m.getAllConnAtoms(i); k++) if (m.getAtomicNo(m.getConnAtom(i, k)) > 1) n++; return n; }, hasH = (m, i) => m.getAllHydrogens(i) > 0;
const addAtom = (m, i, el, order = 1) => { const a = m.addAtom(O.Molecule.getAtomicNoFromLabel(el)), b = m.addBond(i, a); if (order === 2) m.setBondOrder(b, 2); return a; };
const put = (m, i, what) => { if (!what) return; if (what === '=O') addAtom(m, i, 'O', 2); else if (what === 'H') { } else addAtom(m, i, what); };
const delH = (m, i, n = 9) => { const H = []; for (let k = 0; k < m.getAllConnAtoms(i); k++) { const a = m.getConnAtom(i, k); if (m.getAtomicNo(a) === 1) H.push(a); } H.slice(0, n).forEach(a => m.markAtomForDeletion(a)); if (H.length) m.deleteMarkedAtomsAndBonds(); return H.length; };
function repl(m, i, how, j) {
  if (how === 'acid2alc') { const o = m.getConnAtom(i, [...Array(m.getAllConnAtoms(i)).keys()].find(k => m.getAtomicNo(m.getConnAtom(i, k)) === 8 && m.getConnBondOrder(i, k) === 2)); m.markAtomForDeletion(o); m.deleteMarkedAtomsAndBonds(); return true; }
  if (how === 'amine2nitro') { delH(m, i, 2); addAtom(m, i, 'O', 2); addAtom(m, i, 'O', 2); return true; }
  if (how === 'alc2carbonyl') { delH(m, i, 1); m.ensureHelperArrays(1); const k = [...Array(m.getAllConnAtoms(i)).keys()].find(k => m.getAtomicNo(m.getConnAtom(i, k)) === 8 && m.getConnBondOrder(i, k) === 1); if (k === undefined) return false; m.setBondOrder(m.getConnBond(i, k), 2); return true; }
  if (how === 'ene2ol') { const b = m.getBond(i, j); if (b < 0) return false; m.setBondOrder(b, 1); addAtom(m, i, 'O'); return true; }
  if (how === 'alc2carbonylO') { delH(m, i, 1); return true; }
  return false;
}
/* one disconnection: the precursors as SMILES, or null when the rule does not fit here */
function cutAt(smi, rule, x) {
  const m = mol(smi); m.ensureHelperArrays(1);
  if (rule.cut) { const b = m.getBond(x[rule.cut[0]], x[rule.cut[1]]); if (b < 0) return null; m.deleteBond(b); put(m, x[rule.cut[0]], rule.a); put(m, x[rule.cut[1]], rule.b); }
  else if (!rule.make(m, x)) return null;
  m.addImplicitHydrogens();
  const parts = [], F = m.getFragments(); for (const f of F) { f.addImplicitHydrogens(); parts.push(f.toSmiles()); }
  const heavyN = t => { try { const x = mol(t); return x.getAtoms(); } catch { return 9; } }, carbon = t => /C|c/.test(t.replace(/Cl|Ca|Cu|Co|Cr|Cd|Cs|Ce/g, ''));
  return parts.filter(t => t && t !== '[H][H]' && !(heavyN(t) <= 3 && !carbon(t)));
}
/* substances the app knows, plus the bench reagents a first-year lab has */
const EXTRA = ['O', 'CO', 'CCO', 'CC(C)O', 'CCCO', 'CCCCO', 'CC(=O)O', 'CC(=O)Cl', 'CC(=O)OC(C)=O', 'c1ccccc1', 'Cc1ccccc1', 'CCOCC', 'ClCCl', 'C(Cl)(Cl)Cl', 'CS(C)=O', 'CC#N', 'N', 'CN', 'CCN', 'CCBr', 'CBr', 'CCCl', 'CI', 'C=O', 'CC=O', 'CC(C)=O', 'OC(=O)O', 'Cl', 'Br', 'O=S(=O)(O)O', 'O[N+](=O)[O-]', 'c1ccncc1', 'C1CCOC1'];
let KNOWN = null; const known = async () => { if (KNOWN) return KNOWN; await DB.load(); KNOWN = new Map(EXTRA.map(x => [canon(x), null])); return KNOWN; };
/* is this a substance the app knows? the app's own smiles are written another way, so compare by formula first, then by canonical form */
const SELL = new Map();
export async function sell(smi) {
  const c = canon(smi); if (SELL.has(c)) return SELL.get(c);
  const K = await known(); let out = null;
  { const r = DB.bySmiles(c); if (r) out = { ok: 1, ko: DB.ko(r.name) || r.name }; }
  if (!out) { const m = mol(c), f = m.getMolecularFormula().formula; for (const i of DB.search(f).slice(0, 120)) { const r = DB.at(i); if (!r?.smi) continue; let q = ''; try { q = canon(r.smi); } catch { continue; } if (q === c) { out = { ok: 1, ko: DB.ko(r.name) || r.ko || r.name }; break; } } }
  if (!out && K.has(c)) out = { ok: 1, ko: null };
  if (!out) { const m = mol(c); out = { ok: m.getAtoms() <= 3 ? 1 : 0, ko: null }; }
  SELL.set(c, out); return out;
}

/* ---- the search: every route down to a depth, cheapest first ---- */
export async function plan(smi, depth = 3, cap = 4) {
  await ocl(); await DB.load();
  const target = canon(smi), tm = mol(target), bad = blocked(tm);
  if (bad) return { bad };
  const seen = new Map(), routes = [];
  const walk = async (s, d, path, root) => {
    if (routes.length >= cap) return;
    if (!root) { const a = await sell(s); if (a.ok) return; }
    if (d === 0) return;
    const m = mol(s); m.ensureHelperArrays(1);
    for (const rule of R) {
      if (routes.length >= cap) break;
      let X = []; try { X = matches(m, rule.q); } catch { continue; }
      if (!X.length || (rule.no && has(m, rule.no))) continue;
      for (const x of X.slice(0, 3)) {
        if (rule.ok && !rule.ok(m, x)) continue;
        let P = null; try { P = cutAt(s, rule, x); } catch { continue; }
        if (!P || P.length < 1 || P.length > 2) continue;
        if (P.some(p => canon(p) === canon(s))) continue;
        if (P.some(p => { try { return blocked(mol(p)); } catch { return true; } })) continue;
        const key = s + '>' + P.map(canon).sort().join('.');
        if (seen.has(key)) continue; seen.set(key, 1);
        const av = await Promise.all(P.map(sell));
        const step = { rule: rule.n, how: rule.fwd, from: P.map((p, i) => ({ smi: canon(p), ko: av[i].ko, have: !!av[i].ok })), to: s };
        const left = P.filter((p, i) => !av[i].ok);
        if (!left.length) { routes.push([...path, step]); continue; }
        if (d > 1) for (const p of left) await walk(canon(p), d - 1, [...path, step]);
      }
    }
  };
  await walk(target, depth, [], 1);
  const start = await sell(target);
  return { target, routes, start: start.ok ? (start.ko || target) : null, name: DB.bySmiles(target)?.ko || null };
}
