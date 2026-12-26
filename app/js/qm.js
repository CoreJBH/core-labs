// Properties computed ahead of time with real quantum chemistry, so the phone can show them at once.
// GFN2-xTB geometry and properties for every molecule in the app's list that it could handle;
// B3LYP/def2-SVP single points on top of those geometries for the molecules that come up most.
let P = null;
export const ready = async () => P ||= await fetch('data/qm.json').then(r => r.json()).catch(() => ({ x: {}, d: {}, g: {} }));
const HA = 27.211386;
/* [energy in hartree, HOMO in eV, LUMO in eV, dipole in debye] */
export function get(smi) {
  if (!P || !smi) return null;
  const d = P.d?.[smi], x = P.x?.[smi];
  if (!d && !x) return null;
  const v = d || x;
  return { e: v[0], homo: v[1], lumo: v[2], dip: v[3], gap: v[2] - v[1],
    src: d ? 'B3LYP/def2-SVP' : 'GFN2-xTB', xtb: x ? { e: x[0], homo: x[1], lumo: x[2], dip: x[3] } : null,
    geom: P.g?.[smi] ? geom(P.g[smi]) : null };
}
export const energy = smi => P?.x?.[smi]?.[0] ?? null;      /* xTB total energy, for reaction energies */
export const dft = smi => P?.d?.[smi] ? { e: P.d[smi][0], homo: P.d[smi][1], lumo: P.d[smi][2], dip: P.d[smi][3] } : null;
export const has = smi => !!(P && (P.x?.[smi] || P.d?.[smi]));
/* "6 0.1 0.2 0.3;1 ..." -> [{z, x, y, z}] */
function geom(s) { return s.split(';').map(a => { const [z, x, y, zz] = a.split(' ').map(Number); return { z, p: [x, y, zz] }; }); }
export const note = o => o.src === 'GFN2-xTB'
  ? 'GFN2-xTB로 미리 구조를 풀고 계산해 둔 값이에요. 결합 길이는 B3LYP/6-31G* 구조와 평균 0.01 Å 차이고, 쌍극자는 알려진 값과 평균 0.37 D 차이가 나요. 브로민 화합물은 쌍극자가 더 크게 나와요.'
  : 'B3LYP/def2-SVP로 미리 계산해 둔 값이에요. 구조는 GFN2-xTB로 풀었어요.';
