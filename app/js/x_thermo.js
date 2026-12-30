// Equilibrium, reaction thermodynamics and kinetics.
import * as H from './thermo.js'; import * as DB from './chemdb.js'; import { num, one, txt, P, S, line, fig, bars, C } from './lab.js'; import { J } from './ui.js';
const SRC = '열역학 자료: NASA TM-4513 (미국 정부 공공자료)과 298 K 표준값', ERR = 'ΔG°는 보통 ±1~5 kJ/mol이라 K는 몇 배까지 달라질 수 있어요. 기체는 이상기체로 봤어요.';
const R = 8.314462618, K = t => t + 273.15, f1 = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1);
export const parseR = async (t, T) => { await H.ready(); const q = H.read(t, T); if (!q || !q.a.length || !q.b.length) throw new Error('반응식을 "N2 + 3 H2 = 2 NH3"처럼 = 앞뒤로 적어 주세요'); const bad = [...q.a, ...q.b].find(x => !x || x.bad); if (bad !== undefined) throw new Error(`'${bad?.bad || '?'}'의 열역학 자료가 앱에 없어요`); const A = q.a.map(x => x.r), B = q.b.map(x => x.r), k = H.balance(A, B); if (!k) throw new Error('양쪽 원소가 맞지 않아서 계수를 맞출 수 없어요'); return { A, B, na: k.slice(0, A.length), nb: k.slice(A.length) }; };
const eq = r => H.eqText(r.A, r.na, r.B, r.nb), eqm = r => eq(r).replace(/[₀-₉]+/g, m => '_{' + [...m].map(c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).join('') + '}').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, m => '^{' + [...m].map(c => c === '⁺' ? '+' : c === '⁻' ? '−' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('') + '}');
export const RX = `N2 + 3 H2 = 2 NH3|암모니아 합성|400
2 SO2 + O2 = 2 SO3|삼산화황 만들기|450
CO + H2O(g) = CO2 + H2|수성가스 전환|400
CH4 + H2O(g) = CO + 3 H2|메테인 개질|800
CO + 2 H2 = CH3OH(g)|메탄올 합성|250
CO2 + 4 H2 = CH4 + 2 H2O(g)|이산화탄소로 메테인 만들기|350
N2O4(g) = 2 NO2|사산화이질소 분해|25
N2 + O2 = 2 NO|일산화질소 생성|2000
2 NO + O2 = 2 NO2|일산화질소 산화|25
H2 + I2(g) = 2 HI|아이오딘화수소 생성|430
H2 + Cl2 = 2 HCl|염화수소 합성|25
C + CO2 = 2 CO|부두아르 반응|700
C + H2O(g) = CO + H2|수성가스 만들기|800
CaCO3 = CaO + CO2|석회석 분해|850
MgCO3 = MgO + CO2|탄산마그네슘 분해|400
Ca(OH)2 = CaO + H2O(g)|소석회 분해|500
Mg(OH)2 = MgO + H2O(g)|수산화마그네슘 분해|300
2 NaHCO3 = Na2CO3 + H2O(g) + CO2|베이킹소다 분해|120
NH4Cl = NH3 + HCl|염화암모늄 분해|300
CuSO4 = CuO + SO3|황산구리 분해|650
2 KClO3 = 2 KCl + 3 O2|염소산칼륨 분해|300
2 Ag2O = 4 Ag + O2|산화은 분해|200
2 HgO = 2 Hg + O2|산화수은 분해|500
2 H2O2 = 2 H2O + O2|과산화수소 분해|25
2 O3 = 3 O2|오존 분해|25
N2H4(l) = N2 + 2 H2|하이드라진 분해|25
2 H2O(l) = 2 H2 + O2|물 분해|25
2 H2 + O2 = 2 H2O(l)|수소 연소|25
CH4 + 2 O2 = CO2 + 2 H2O(l)|메테인 연소|25
C2H6 + 3.5 O2 = 2 CO2 + 3 H2O(l)|에테인 연소|25
C3H8 + 5 O2 = 3 CO2 + 4 H2O(l)|프로페인 연소|25
C2H5OH(l) + 3 O2 = 2 CO2 + 3 H2O(l)|에탄올 연소|25
C6H12O6 + 6 O2 = 6 CO2 + 6 H2O(l)|포도당 산화|37
C2H4 + H2 = C2H6|에텐 수소화|200
C2H2 + 2 H2 = C2H6|아세틸렌 수소화|200
C6H6(g) + 3 H2 = C6H12(g)|벤젠 수소화|200
C2H4 + H2O(g) = C2H5OH(g)|에탄올 합성|300
Fe2O3 + 2 Al = 2 Fe + Al2O3|테르밋 반응|25
Fe2O3 + 3 CO = 2 Fe + 3 CO2|용광로 환원|900
FeO + CO = Fe + CO2|산화철(II) 환원|900
Fe3O4 + 4 H2 = 3 Fe + 4 H2O(g)|수소 환원 제철|700
CuO + H2 = Cu + H2O(g)|산화구리 환원|300
ZnO + C = Zn(g) + CO|아연 제련|1000
2 ZnS + 3 O2 = 2 ZnO + 2 SO2|섬아연석 배소|900
TiO2 + 2 C + 2 Cl2 = TiCl4(g) + 2 CO|크롤 공정 염소화|900
TiCl4(g) + 2 Mg(l) = Ti + 2 MgCl2(l)|타이타늄 제련|850
SiO2 + 2 C = Si + 2 CO|규소 제련|1700
SiO2 + 3 C = SiC + 2 CO|탄화규소 만들기|1600
SiCl4(g) + 2 H2 = Si + 4 HCl|실리콘 증착|1100
SiH4 = Si + 2 H2|실레인 분해|600
3 SiCl4(g) + 4 NH3 = Si3N4 + 12 HCl|질화규소 증착|800
WO3 + 3 H2 = W + 3 H2O(g)|텅스텐 환원|900
4 Al + 3 O2 = 2 Al2O3|알루미늄 산화|25
2 Mg + O2 = 2 MgO|마그네슘 연소|25
4 Fe + 3 O2 = 2 Fe2O3|철의 산화|25
2 Cu + O2 = 2 CuO|구리 산화|300
Fe + S = FeS|철과 황 반응|200
2 Na + Cl2 = 2 NaCl|소금 만들기|25
C(d) = C(흑연)|다이아몬드가 흑연으로|25
CaO + H2O(l) = Ca(OH)2|생석회에 물 넣기|25
CaC2 + 2 H2O(l) = C2H2 + Ca(OH)2|카바이드와 물|25
2 Al + 3 H2O(g) = Al2O3 + 3 H2|알루미늄과 수증기|400
CO2 + C = 2 CO|이산화탄소 환원|900
2 CO + O2 = 2 CO2|일산화탄소 산화|25
4 NH3 + 5 O2 = 4 NO + 6 H2O(g)|암모니아 산화|850
4 NH3 + 3 O2 = 2 N2 + 6 H2O(g)|암모니아 연소|600
2 NO = N2 + O2|일산화질소 분해|500
Zn + H2SO4(l) = ZnSO4 + H2|아연과 황산|25
B2O3 + 3 Mg = 2 B + 3 MgO|붕소 만들기|800
Cr2O3 + 2 Al = 2 Cr + Al2O3|크로뮴 테르밋|25
V2O5 + 5 Ca = 2 V + 5 CaO|바나듐 환원|900
2 PbS + 3 O2 = 2 PbO + 2 SO2|방연석 배소|700
PbO + C = Pb + CO|납 제련|700`.split('\n').map(l => l.replace('C(흑연)', 'C').split('|'));
const SOLO = RX.map(r => r[0]);
/* why a downhill reaction may still not be seen */
const sp = L => L.map(r => ({ f: r.f, xf: H.pretty(r).replace(/[₀-₉]/g, d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).replace(/[^A-Za-z0-9().]/g, ''), st: r.st, cap: H.tagd(r) + (H.KN[r.f] ? ' ' + H.KN[r.f] : '') }));
const slow = (r, T) => { const L = r.B.concat(r.A); if (r.A.some(x => x.dia)) return '열역학으로는 흑연 쪽이 안정하지만, 원자 결합을 모두 끊어야 해서 실온에서는 사실상 일어나지 않아요.'; if (T < 700 && r.A.some(x => x.f === 'N2')) return 'N≡N 결합이 아주 세서, 촉매 없이는 이 온도에서 아주 느려요.'; if (T < 550 && r.A.some(x => x.f === 'O2') ) return '연소와 산화는 불꽃이나 촉매 없이는 실온에서 아주 느릴 수 있어요.'; if (T < 600 && r.A.every(x => x.st === 's')) return '고체끼리는 실온에서 섞기만 해서는 거의 반응하지 않아요. 불을 붙이거나 높은 온도가 필요해요.'; if (T < 500 && r.A.some(x => x.f === 'H2' || x.f === 'CO' || x.f === 'CH4')) return '촉매 없이는 이 온도에서 느릴 수 있어요.'; return null; };
const verdict = (G, lnK) => Math.abs(G) < 1 ? ['거의 평형', '정반응과 역반응이 비슷해요.'] : G < 0 ? ['정반응 쪽', 'ΔG°가 음수라 표준 상태에서 오른쪽으로 가요.'] : ['역반응 쪽', 'ΔG°가 양수라 표준 상태에서 왼쪽으로 가요.'];
const spT = (r) => { const L = [...r.A, ...r.B].map(H.span); return [Math.max(200, ...L.map(x => x[0] - 50)), Math.min(3000, Math.max(1500, ...L.map(x => x[1])))]; };
/* the temperature where ΔG changes sign, letting every substance take its stable form */
const Gof = (r, T) => { const sw = x => x.st === 'aq' || x.dia ? x : (() => { const s = H.stable(x.f, T); return s && s.st !== 'aq' && (x.st !== 'g' || s.st === 'g') && !(x.st === 'g' && s.st !== 'g') ? s : x; })(); return H.rxn(r.A.map(sw), r.na, r.B.map(sw), r.nb, T); };
const cross = (r, a = 250, b = 2800) => { let p = Gof(r, a).G; for (let T = a + 10; T <= b; T += 10) { const g = Gof(r, T).G; if (g * p < 0) { let lo = T - 10, hi = T; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; Gof(r, m).G * p > 0 ? lo = m : hi = m; } return lo; } p = g; } return null; };
const E = []; export default E;

E.push({ id: 'rxn', f: '평형과 반응', n: '정반응·역반응 판단', d: 'ΔH, ΔS, ΔG와 평형상수로 반응이 어느 쪽으로 가는지', kw: '깁스 자유에너지 엔탈피 엔트로피 평형상수', src: SRC, err: ERR, pr: 5.5,
  in: [txt('r', '반응식', 'N2 + 3 H2 = 2 NH3', { ph: '예: CaCO3 = CaO + CO2' }), num('T', '온도', '°C', 25, -50, 2500)], re: /[A-Za-z0-9)]\s*(=|⇌|→|<=>|->)|정반응|역반응|자발적|평형\s?상수/, need: v => /=|⇌|→|<=>|->/.test(v.r || ''), parse: t => { const m = t.match(/([A-Za-z0-9₀-₉가-힣()+.\s]*(?:=|⇌|→|<=>|->)[A-Za-z0-9₀-₉()+.\s]*[A-Za-z0-9₀-₉)])/); const n = t.match(/(-?\d+(?:\.\d+)?)\s*(?:°C|℃|도)/); const nm = !m && RX.find(([, n]) => t.replace(/\s/g, '').includes(n.replace(/\s/g, ''))); if (nm) return { r: nm[0], T: n ? +n[1] : +nm[2] }; return { r: (m ? m[1] : t).replace(/^.*?(?=[A-Z0-9])/, '').replace(/\s+(에서|의).*$/, '').trim(), ...(n ? { T: +n[1] } : {}) }; },
  async run(v) { const T = K(v.T), r = await parseR(v.r, T), q = H.rxn(r.A, r.na, r.B, r.nb, T), [a, b] = verdict(q.G), s = slow(r, T), Tc = cross(r), w = []; if (q.G < 0 && s) w.push('속도가 느릴 수 있어요. ' + s); const pts = line(t => Gof(r, K(t)).G, -20, Math.min(2200, spT(r)[1] - 273)); return { big: [a, `ΔG° ${f1(q.G)} kJ/mol`, b], L: [['반응식', eqm(r), '양쪽 원자 수가 맞게 계수를 맞췄어요.'], ['반응 엔탈피', `Δ~H~° = Σ~nH~(생성물) − Σ~nH~(반응물) = **${f1(q.H)} kJ/mol**`, q.H < 0 ? '열을 내보내는 반응이에요.' : '열을 빨아들이는 반응이에요.'], ['반응 엔트로피', `Δ~S~° = **${f1(q.S)} J/(mol·K)**`, q.dn > 0 ? '기체 분자 수가 늘어서 무질서해져요.' : q.dn < 0 ? '기체 분자 수가 줄어서 엔트로피가 작아져요.' : ''], ['깁스 에너지', `Δ~G~° = Δ~H~° − ~T~Δ~S~° = ${f1(q.H)} − ${T.toFixed(0)} × (${(q.S / 1000).toFixed(4)}) = **${f1(q.G)} kJ/mol**`], ['평형상수', `~K~ = ~e~^{−Δ~G~°/~RT~} = **${P(q.K)}**`, q.K > 1 ? 'K가 1보다 커서 평형에서 생성물이 많아요.' : 'K가 1보다 작아서 평형에서 반응물이 많아요.'], ...(Tc ? [['방향이 바뀌는 온도', `Δ~G~° = 0 → ~T~ = **${(Tc - 273.15).toFixed(0)} °C**`, q.H > 0 ? '이보다 뜨거우면 정반응 쪽이에요.' : '이보다 차가우면 정반응 쪽이에요.']] : [])], res: [['ΔH°', f1(q.H) + ' kJ/mol'], ['ΔS°', f1(q.S) + ' J/(mol·K)'], ['ΔG°', f1(q.G) + ' kJ/mol'], ['평형상수 K', S(q.K)], ['방향이 바뀌는 온도', Tc ? (Tc - 273.15).toFixed(0) + ' °C' : '없음 (계산한 범위)']], figs: [['온도와 ΔG°', fig([{ pts }, { pts: [[pts[0][0], 0], [pts.at(-1)[0], 0]], color: '#6b747b', w: 1, dash: [4, 4] }], '온도 (°C)', 'ΔG° (kJ/mol)', { dots: [[v.T, q.G]] })], ['온도와 log K', fig([line(t => Gof(r, K(t)).logK, Math.max(25, v.T - 300), v.T + 700)], '온도 (°C)', 'log K', { dots: [[v.T, q.logK]] })]], warn: w, sp: sp([...r.B, ...r.A]), _: q, _Tc: Tc }; },
  ex: () => RX.flatMap(([r, n, T]) => { const L = [[`${n} 반응은 ${T}도에서 정반응일까, 역반응일까?`, { r, T: +T }], [`${r} 25도에서 ΔG 계산해줘`, { r, T: 25 }], [`${n} 평형상수 ${+T + 100}도에서 구해줘`, { r, T: +T + 100 }]]; return L; }),
  chk: [[{ r: 'N2 + H2 = NH3', T: 25 }, r => r._.G, -32.9, .5, '암모니아 합성 ΔG°'], [{ r: 'N2 + H2 = NH3', T: 25 }, r => r._.H, -91.8, .5, '암모니아 합성 ΔH°'], [{ r: 'H2 + O2 = H2O(l)', T: 25 }, r => r._.G / 2, -237.1, .3, '물 생성 ΔG°'], [{ r: 'CO + H2O(g) = CO2 + H2', T: 726.85 }, r => r._.K, 1.4, .1, '수성가스 전환 K (1000 K)'], [{ r: 'N2O4(g) = NO2', T: 25 }, r => r._.K, .147, .02, 'N₂O₄ 분해 K (25 °C)'], [{ r: 'CaCO3 = CaO + CO2', T: 25 }, r => r._Tc - 273.15, 895, 15, '석회석이 1기압으로 분해되는 온도'], [{ r: 'C(d) = C', T: 25 }, r => r._.G, -2.9, .2, '다이아몬드→흑연 ΔG°'], [{ r: 'Fe2O3 + Al = Fe + Al2O3', T: 25 }, r => r._.H, -851.5, 3, '테르밋 ΔH°']] });

const gasRX = RX.filter(([r]) => !/FeS|Al2O3|KClO3|\(l\)|C\(d\)|B2O3|V2O5|C6H12O6/.test(r));
E.push({ id: 'equil', f: '평형과 반응', n: '평형 조성과 전환율', d: '넣은 양, 온도, 압력에서 평형까지 가면 무엇이 얼마나 남는지', kw: '수득률 전환율 하버', src: SRC, err: ERR, pr: 2,
  in: [txt('r', '반응식', 'N2 + 3 H2 = 2 NH3'), num('T', '온도', '°C', 400, -50, 2500), num('P', '압력', 'bar', 200, .001, 1000), txt('n', '넣은 몰수', '', { ph: '비우면 계수대로. 예: 1, 3' })], re: /평형\s?조성|전환율|수득률|얼마나\s?생/, need: v => v.r, parse: t => { const m = RX.find(([r, n]) => t.includes(n)); return m ? { r: m[0] } : /=/.test(t) ? { r: t.match(/[A-Z0-9][A-Za-z0-9()+\s]*=[A-Za-z0-9()+\s]*[A-Za-z0-9)]/)?.[0] } : {}; },
  async run(v) { const T = K(v.T), r = await parseR(v.r, T), all = [...r.A, ...r.B]; if (!all.some(x => x.st === 'g')) throw new Error('이 반응에는 기체가 없어서 끝까지 가거나 전혀 안 가요. 정반응·역반응 판단으로 확인하세요'); const g = String(v.n || '').split(/[,\s]+/).filter(Boolean).map(Number), n0 = [...r.na.map((k, i) => g[i] > 0 ? g[i] : k), ...r.nb.map(() => 0)], e = H.settle(r.A, r.na, r.B, r.nb, n0, T, v.P), q = H.rxn(r.A, r.na, r.B, r.nb, T), Xc = r.A.map((x, i) => 1 - e.n[i] / n0[i]), li = Xc.indexOf(Math.max(...Xc)), gt = e.n.reduce((s, n, i) => s + (all[i].st === 'g' ? n : 0), 0), xT = line(t => 100 * H.settle(r.A, r.na, r.B, r.nb, n0, K(t), v.P).x / e.hi, Math.max(25, v.T - 350), v.T + 450, 70), xP = line(p => 100 * H.settle(r.A, r.na, r.B, r.nb, n0, T, 10 ** p).x / e.hi, -2, 3, 60), gi = all.map((x, i) => [x, i]).filter(([x]) => x.st === 'g'), pr = r.B.findIndex(x => x.st === 'g'); return { big: ['평형 전환율', `${(Xc[li] * 100).toFixed(1)}%`, `${H.tagd(all[li])} 기준`], L: [['반응식', eqm(r)], ['평형상수', `~K~ = ~e~^{−Δ~G~°/~RT~} = **${P(q.K)}**`, `${v.T} °C에서 ΔG° = ${f1(q.G)} kJ/mol`], ['평형 조건', `~Q~ = Π(~p~_i/~p~°)^{~ν~_i} = ~K~`, '반응이 나아간 정도 ξ를 바꿔 가며 Q가 K와 같아지는 점을 찾아요.'], ['나아간 정도', `~ξ~ = **${P(e.x)} mol** (최대 ${P(e.hi)} mol)`], ...gi.map(([x, i]) => [`${H.tagd(x)} 비율`, `~y~ = {${P(e.n[i])} / ${P(gt)}} = **${(100 * e.n[i] / gt).toFixed(2)}%**`])], res: all.map((x, i) => [H.tagd(x), `${S(n0[i])} → ${S(e.n[i])} mol`]), figs: [['평형 조성', bars(all.map((x, i) => [H.tagd(x), e.n[i], S(e.n[i]) + ' mol']))], ['온도와 전환율', fig([xT], '온도 (°C)', '반응 진행 (%)', { y: [0, 105], dots: [[v.T, 100 * e.x / e.hi]] })], ['압력과 전환율', fig([xP], 'log 압력 (bar)', '반응 진행 (%)', { y: [0, 105], dots: [[Math.log10(v.P), 100 * e.x / e.hi]] })]], note: v.P > 50 ? '압력이 높으면 실제 기체는 이상기체에서 벗어나요. 암모니아 합성은 200기압에서 몇 % 정도 차이가 나요.' : '', sp: sp([...r.B, ...r.A]), _y: pr >= 0 ? e.n[r.A.length + pr] / gt : 0, _x: Xc[li] }; },
  ex: () => gasRX.flatMap(([r, n, T]) => [[1, 0], [10, 0], [50, 100]].map(([p, d]) => [`${n}을 ${+T + d}도, ${p}기압에서 하면 평형 조성은?`, { r, T: +T + d, P: p }])),
  chk: [[{ r: 'N2 + H2 = NH3', T: 400, P: 200 }, r => r._y * 100, 36, 3, '하버 공정 NH₃ % (400 °C, 200 bar, 문헌 36~39)'], [{ r: 'N2 + H2 = NH3', T: 500, P: 300 }, r => r._y * 100, 26.4, 3.5, '하버 공정 NH₃ % (500 °C, 300 atm)'], [{ r: 'N2O4(g) = NO2', T: 25, P: 1 }, r => r._x * 100, 18.5, 1.5, 'N₂O₄ 해리도 % (25 °C, 1 bar)']] });

E.push({ id: 'lechat', f: '평형과 반응', n: '르샤틀리에 이동', d: '평형에 있던 반응에 온도, 압력, 농도 변화를 주면 어느 쪽으로 움직이는지', src: SRC, err: ERR, pr: 3,
  in: [txt('r', '반응식', 'N2 + 3 H2 = 2 NH3'), num('T', '처음 온도', '°C', 400, -50, 2500), num('P', '처음 압력', 'bar', 50, .001, 1000), one('c', '바꾸는 것', [['T+', '온도 올리기'], ['T-', '온도 내리기'], ['P+', '압력 올리기'], ['P-', '압력 내리기'], ['A+', '반응물 더 넣기'], ['B-', '생성물 빼내기']], 'T+')], re: /르\s?샤틀리에|평형\s?이동|(온도|압력|반응물|생성물).*(올리|내리|높이|낮추|넣|빼).*(평형|치우|이동|어느\s?쪽)/, parse: t => { const m = RX.find(([r, n]) => t.includes(n)), o = {}; if (m) o.r = m[0]; o.c = /온도.*(내리|낮추)/.test(t) ? 'T-' : /온도/.test(t) ? 'T+' : /압력.*(내리|낮추)/.test(t) ? 'P-' : /압력/.test(t) ? 'P+' : /생성물/.test(t) ? 'B-' : 'A+'; return o; },
  async run(v) { let T = K(v.T); const r = await parseR(v.r, T), all = [...r.A, ...r.B], n0 = [...r.na, ...r.nb.map(() => 0)], a = H.settle(r.A, r.na, r.B, r.nb, n0, T, v.P); let T2 = T, P2 = v.P, n1 = [...a.n]; if (v.c === 'T+') T2 = T + 100; if (v.c === 'T-') T2 = Math.max(220, T - 100); if (v.c === 'P+') P2 = v.P * 3; if (v.c === 'P-') P2 = v.P / 3; if (v.c === 'A+') n1[0] += r.na[0]; if (v.c === 'B-') n1[r.A.length] *= .3; const b = H.settle(r.A, r.na, r.B, r.nb, n1, T2, P2), q = H.rxn(r.A, r.na, r.B, r.nb, T), q2 = H.rxn(r.A, r.na, r.B, r.nb, T2), d = b.x, dir = Math.abs(d) < 1e-6 ? '거의 움직이지 않음' : d > 0 ? '정반응 쪽으로' : '역반응 쪽으로', t = [], N = 90, k = .06; for (let i = 0; i <= N; i++) t.push(i); const L = all.map((x, i) => ({ pts: t.map(z => [z, z < 30 ? a.n[i] : b.n[i] + (n1[i] - b.n[i]) * Math.exp(-(z - 30) * k)]), t: H.tagd(x), color: C[i % 8] })); const why = { 'T+': q.H > 0 ? '열을 빨아들이는 반응이라, 뜨거워지면 정반응이 늘어요.' : '열을 내는 반응이라, 뜨거워지면 역반응이 늘어요.', 'T-': q.H > 0 ? '열을 빨아들이는 반응이라, 식히면 역반응이 늘어요.' : '열을 내는 반응이라, 식히면 정반응이 늘어요.', 'P+': q.dn < 0 ? '기체 분자 수가 줄어드는 쪽이 정반응이라 그쪽으로 가요.' : q.dn > 0 ? '기체 분자 수가 줄어드는 쪽이 역반응이라 그쪽으로 가요.' : '양쪽 기체 분자 수가 같아서 압력에 영향을 받지 않아요.', 'P-': q.dn > 0 ? '기체 분자 수가 느는 쪽이 정반응이라 그쪽으로 가요.' : q.dn < 0 ? '기체 분자 수가 느는 쪽이 역반응이라 그쪽으로 가요.' : '양쪽 기체 분자 수가 같아서 압력에 영향을 받지 않아요.', 'A+': '넣은 반응물을 써서 없애는 쪽으로 가요.', 'B-': '빠진 생성물을 채우는 쪽으로 가요.' }[v.c]; return { big: ['평형 이동', dir, why], L: [['반응식', eqm(r)], ['처음 평형', `~K~ = ${P(q.K)} (${v.T} °C)`], ...(T2 !== T ? [['바뀐 평형상수 (반트호프 식)', `ln{~K~_2/~K~_1} = −{Δ~H~°/~R~}({1/~T~_2} − {1/~T~_1}) → ~K~_2 = **${P(q2.K)}**`, `${(T2 - 273.15).toFixed(0)} °C, ΔH° = ${f1(q.H)} kJ/mol`]] : [['평형상수', '~K~는 그대로', '온도가 같으면 K는 바뀌지 않고, Q만 바뀌어요.']]), ['움직인 양', `Δ~ξ~ = **${P(d)} mol**`, why]], res: all.map((x, i) => [H.tagd(x), `${S(a.n[i])} → ${S(b.n[i])} mol`]), figs: [['시간에 따른 양', fig(L, '시간 (임의 단위)', '양 (mol)')]], note: '그래프의 빠르기는 모양만 보여 주는 값이에요. 끝값은 계산한 평형이에요.', sp: sp([...r.B, ...r.A]), _d: d }; },
  ex: () => gasRX.slice(0, 34).flatMap(([r, n, T]) => [['T+', '온도를 올리면'], ['P+', '압력을 올리면'], ['A+', '반응물을 더 넣으면']].map(([c, w]) => [`${n}에서 ${w} 평형이 어디로 이동해?`, { r, T: +T, P: 1, c }])),
  chk: [[{ r: 'N2 + H2 = NH3', T: 400, P: 50, c: 'T+' }, r => Math.sign(r._d), -1, 0, '발열 반응 가열 → 역반응'], [{ r: 'N2 + H2 = NH3', T: 400, P: 50, c: 'P+' }, r => Math.sign(r._d), 1, 0, '기체 수 감소 반응 가압 → 정반응'], [{ r: 'H2 + I2(g) = HI', T: 430, P: 1, c: 'P+' }, r => Math.abs(r._d), 0, 1e-6, '기체 수가 같으면 압력 무관']] });

E.push({ id: 'qk', f: '평형과 반응', n: '반응 지수 Q와 K 비교', d: '지금 농도(압력)에서 반응이 어느 쪽으로 갈지', src: SRC, err: ERR, pr: 4,
  in: [txt('r', '반응식', 'N2 + 3 H2 = 2 NH3'), num('T', '온도', '°C', 400, -50, 2500), txt('p', '각 기체의 압력 (bar), 식 순서대로', '10, 30, 5')], re: /반응\s?지수|Q.*K|Q\s?값/,
  async run(v) { const T = K(v.T), r = await parseR(v.r, T), all = [...r.A, ...r.B], nu = [...r.na.map(x => -x), ...r.nb], g = all.map((x, i) => [x, i]).filter(([x]) => x.st === 'g' || x.st === 'aq'), p = String(v.p).split(/[,\s]+/).filter(Boolean).map(Number); if (p.length !== g.length || p.some(x => !(x > 0))) throw new Error(`기체가 ${g.length}가지예요 (${g.map(([x]) => H.tagd(x)).join(', ')}). 압력을 그 순서로 ${g.length}개 적어 주세요`); const q = H.rxn(r.A, r.na, r.B, r.nb, T), lnQ = g.reduce((s, [x, i], k) => s + nu[i] * Math.log(p[k]), 0), G = q.G + R * T * lnQ / 1000, Q = Math.exp(lnQ), dir = Math.abs(G) < .2 ? '평형' : G < 0 ? '정반응 쪽으로' : '역반응 쪽으로'; return { big: ['가는 방향', dir, `Q ${S(Q)}, K ${S(q.K)}`], L: [['반응식', eqm(r)], ['평형상수', `~K~ = **${P(q.K)}**`], ['반응 지수', `~Q~ = Π~p~_i^{~ν~_i} = **${P(Q)}**`, g.map(([x], k) => `${H.tagd(x)} ${p[k]} bar`).join(', ')], ['지금 상태의 깁스 에너지', `Δ~G~ = Δ~G~° + ~RT~ ln ~Q~ = ${f1(q.G)} + (${f1(R * T * lnQ / 1000)}) = **${f1(G)} kJ/mol**`, G < 0 ? 'Q가 K보다 작아서 생성물이 더 생겨요.' : 'Q가 K보다 커서 생성물이 도로 줄어요.']], res: [['Q', S(Q)], ['K', S(q.K)], ['ΔG', f1(G) + ' kJ/mol']], figs: [['Q와 K (log)', bars([['log Q', lnQ / Math.LN10 + 60, (lnQ / Math.LN10).toFixed(2)], ['log K', q.logK + 60, q.logK.toFixed(2)]])]], sp: sp([...r.B, ...r.A]), _G: G }; },
  ex: () => [['N2 + 3 H2 = 2 NH3', '암모니아 합성', 400, [[10, 30, 5], [10, 30, 1], [50, 150, 60], [1, 3, 2], [20, 60, .1]]], ['CO + H2O(g) = CO2 + H2', '수성가스 전환', 500, [[1, 1, 1, 1], [1, 1, 5, 5], [.1, .1, 1, 1], [5, 5, 1, 1]]], ['N2O4(g) = 2 NO2', '사산화이질소 분해', 25, [[1, 1], [.5, .1], [1, .3], [.1, 1]]], ['2 SO2 + O2 = 2 SO3', '삼산화황 만들기', 600, [[1, 1, 1], [.1, .1, 5], [1, .5, .1]]], ['H2 + I2(g) = 2 HI', '아이오딘화수소 생성', 430, [[1, 1, 1], [1, 1, 10], [.1, .1, 2]]], ['CaCO3 = CaO + CO2', '석회석 분해', 800, [[1], [.1], [.0004]]], ['C + CO2 = 2 CO', '부두아르 반응', 700, [[1, 1], [.1, 1], [1, .1]]]].flatMap(([r, n, T, L]) => L.map(p => [`${n}, ${T}도에서 압력이 ${p.join(', ')} bar일 때 Q와 K 비교해줘`, { r, T, p: p.join(', ') }])),
  chk: [[{ r: 'CaCO3 = CaO + CO2', T: 800, p: '1' }, r => Math.sign(r._G), 1, 0, '800 °C, CO₂ 1 bar에서는 석회석이 분해되지 않음'], [{ r: 'CaCO3 = CaO + CO2', T: 800, p: '0.0004' }, r => Math.sign(r._G), -1, 0, '공기 중 CO₂ 압력에서는 분해됨']] });

/* anything put together, all the way to the lowest Gibbs energy */
const HAZ = [[/H2O2|HNO3|KClO3|KMnO4|ClKO3|KMnO4|H4N2O3|KNO3|HNO3|O3|ClNaO|K2Cr2O7|Cl2|F2/, r => r.c.C && r.c.H || ['Al', 'Mg', 'P', 'S', 'C'].includes(r.f), '센 산화제와 탈 수 있는 물질이에요. 섞이면 불이 나거나 폭발할 수 있어요.'], [/^(Na|K|Li|Cs|Ca|CaH2|HNa|HLi)$/, r => r.f === 'H2O' || r.f === 'ClH' || r.f === 'H2O4S', '물이나 산과 만나면 수소가 나오면서 불이 붙거나 터질 수 있어요.'], [/^H2$/, r => r.f === 'O2' || r.f === 'Cl2', '수소와 산소, 염소는 작은 불꽃에도 폭발해요.'], [/^(CHN|CKN|CNNa)$/, r => r.f === 'ClH' || r.f === 'H2O4S', '독성이 매우 센 사이안화수소가 나와요.'], [/^(Fe2O3|CuO|Cr2O3|Fe3O4|MnO2)$/, r => r.f === 'Al' || r.f === 'Mg', '테르밋 반응이에요. 2000 °C가 넘게 뜨거워지고 물로 끌 수 없어요.']];
export const hazard = L => { const w = []; for (const [a, b, t] of HAZ) if (L.some(x => a.test(x.f)) && L.some(x => !a.test(x.f) && b(x))) w.push('위험한 조합: ' + t); return w; };
const MIX = `Fe2O3, 2 Al|산화철과 알루미늄|1500
CuO, H2|산화구리와 수소|400
C, O2|탄소와 산소|1000
2 C, O2|탄소와 부족한 산소|1000
CH4, 2 O2|메테인과 산소|1800
CH4, O2|메테인과 부족한 산소|1000
N2, O2|질소와 산소|2200
H2, Cl2|수소와 염소|500
2 Na, Cl2|나트륨과 염소|25
Na2CO3, 2 HCl|탄산나트륨과 염화수소|25
CaCO3, SiO2|석회석과 모래|1200
SiO2, 3 C|모래와 탄소|1800
Mg, CO2|마그네슘과 이산화탄소|900
2 Mg, SiO2|마그네슘과 모래|800
Zn, S|아연과 황|500
Fe, S|철과 황|600
Fe, 2 S|철과 넉넉한 황|400
Cu, S|구리와 황|400
2 ZnS, 3 O2|황화아연과 산소|900
TiO2, 2 C, 2 Cl2|산화타이타늄, 탄소, 염소|900
TiCl4, 2 Mg|사염화타이타늄과 마그네슘|850
Al, N2|알루미늄과 질소|1200
Si, C|규소와 탄소|1500
3 Si, 2 N2|규소와 질소|1400
Ti, C|타이타늄과 탄소|1500
Ti, N2|타이타늄과 질소|1200
Cr2O3, 2 Al|산화크로뮴과 알루미늄|1800
Fe, H2O|철과 수증기|700
Al2O3, 3 C|알루미나와 탄소|2300
WO3, 3 H2|산화텅스텐과 수소|900
CaO, H2O|생석회와 물|25
CaO, CO2|생석회와 이산화탄소|600
MgO, CO2|마그네시아와 이산화탄소|300
NH3, HCl|암모니아와 염화수소|25
4 NH3, 5 O2|암모니아와 산소|900
2 SO2, O2|이산화황과 산소|500
H2S, 2 SO2|황화수소와 이산화황|250
2 H2S, SO2|클라우스 반응 조합|250
CO, H2O|일산화탄소와 물|400
CO2, H2|이산화탄소와 수소|700
CO2, 4 H2|이산화탄소와 넉넉한 수소|350
CH4, CO2|메테인과 이산화탄소|900
CH4, H2O|메테인과 수증기|850
CH4|메테인만 가열|1000
NH3|암모니아만 가열|500
H2O|물만 가열|2500
CaCO3|석회석만 가열|950
NaHCO3|베이킹소다만 가열|200
C6H12O6|설탕 같은 탄수화물 가열|600
C2H5OH, 3 O2|에탄올과 산소|1000
KNO3, S, 3 C|질산칼륨, 황, 탄소|1500
KClO3|염소산칼륨 가열|400
Pb, S|납과 황|400
PbO, C|산화납과 탄소|800
ZnO, C|산화아연과 탄소|1100
NiO, H2|산화니켈과 수소|400
B2O3, 3 Mg|산화붕소와 마그네슘|1000
Li, H2|리튬과 수소|400
Al, 3 Cl2|알루미늄과 염소|400
Si, 2 Cl2|규소와 염소|500
SiCl4, 2 H2|사염화규소와 수소|1100
V2O5, 5 Ca|산화바나듐과 칼슘|1000
Cu, O2|구리와 산소|500
Fe, O2|철과 산소|600
4 Fe, 3 O2|철과 넉넉한 산소|600
Mg, O2|마그네슘과 산소|1000
S, O2|황과 산소|300
P, O2|인과 산소|300
Fe3O4, 4 CO|자철석과 일산화탄소|900
Nb, C|나이오븀과 탄소|1000
Na, H2O|나트륨과 물|25
Ca, 2 H2O|칼슘과 물|25
C2H2, O2|아세틸렌과 산소|2500
N2, 3 H2|질소와 수소|400`.split('\n').map(l => l.split('|'));
E.push({ id: 'mixany', f: '평형과 반응', n: '아무 물질이나 섞기', d: '여러 물질을 함께 넣고 온도를 정하면 열역학적으로 무엇이 남는지, 정반응인지', kw: '생성물 예측 깁스 최소화 반응', src: SRC, err: ERR, pr: 5,
  in: [txt('m', '넣을 물질 (몰수 물질, …)', 'Fe2O3, 2 Al', { ph: '예: CH4, 2 O2' }), num('T', '온도', '°C', 1500, 0, 3000), num('P', '압력', 'bar', 1, .001, 500)], re: /(섞|넣|가열|반응).*(남|생기|뭐|무엇|생성물|평형)|다\s?섞/, need: v => v.m,
  parse: t => { const L = [...t.matchAll(/(?:(\d+(?:\.\d+)?)\s*(?:mol|몰)?\s*)?(?<![A-Za-z0-9])([A-Z][A-Za-z0-9()]*)(?![A-Za-z])(?:\s*(\d+(?:\.\d+)?)\s*(?:mol|몰))?/g)].filter(m => /^([A-Z][a-z]?\d*|\([A-Z][A-Za-z0-9]*\)\d*)+$/.test(m[2])); return L.length && !/[=⇌→]/.test(t) ? { m: L.map(m => (m[3] || m[1] || '') + ' ' + m[2]).join(', ') } : {}; },
  async run(v) { await H.ready(); const T = K(v.T), it = String(v.m).split(/[,+]/).map(x => x.trim()).filter(Boolean).map(x => { const m = x.match(/^(\d+(?:\.\d+)?)?\s*(?:mol|몰)?\s*(.+)$/), q = H.read(m[2] + ' = H2O', 298.15); const r = q?.a[0]?.r; if (!r) throw new Error(`'${m[2]}'의 열역학 자료가 앱에 없어요. 화학식(예: Fe2O3)으로 적어 보세요`); return { r, n: +(m[1] || 1) }; }); const b = {}; it.forEach(x => Object.entries(x.r.c).forEach(([e, k]) => { b[e] = (b[e] || 0) + k * x.n; })); if (Object.keys(b).length > 7) throw new Error('원소는 7가지까지 넣을 수 있어요'); const go = T => H.minimize(H.list(), b, T, v.P), m = go(T); if (!m) throw new Error('이 조합은 풀지 못했어요'); const big = m.out.filter(x => x.n > 1e-4 * it.reduce((s, x) => s + x.n, 0)), G0 = it.reduce((s, x) => { const r = H.stable(x.r.f, T) || x.r; return s + x.n * H.prop(r, T).g; }, 0), H0 = it.reduce((s, x) => s + x.n * H.prop(H.stable(x.r.f, T) || x.r, T).h, 0), H1 = m.out.reduce((s, x) => s + x.n * H.prop(x.r, T).h, 0), dG = m.G - G0, kept = it.filter(x => (m.out.filter(y => y.r.f === x.r.f).reduce((s, y) => s + y.n, 0)) > .98 * x.n), none = kept.length === it.length, news = big.filter(x => !it.some(y => y.r.f === x.r.f)); const top = {}, Ts = []; const lo = Math.max(25, v.T - 700), hi = Math.min(3000, v.T + 700), TT = Array.from({ length: 26 }, (_, i) => lo + (hi - lo) * i / 25), few = new Set(); for (const z of [m, go(K(lo)), go(K(hi))]) z?.out.forEach(x => { if (x.n > 1e-9) few.add(x.r); }); const LL = H.list().filter(r => few.has(r) || r.st !== 'g'), go2 = T => H.minimize(LL, b, T, v.P); for (const t of TT) { const z = go2(K(t)); if (!z) continue; Ts.push(t); const s = {}; z.out.forEach(x => { const k = H.tagd(x.r); s[k] = (s[k] || 0) + x.n; }); for (const k in s) (top[k] ||= new Map()).set(t, s[k]); } const tot = it.reduce((s, x) => s + x.n, 0), ser = Object.entries(top).map(([k, M]) => [k, M, Math.max(...M.values())]).filter(x => x[2] > .03 * tot).sort((a, b) => b[2] - a[2]).slice(0, 7); const haz = hazard(it.map(x => x.r)); const s = v.T < 400 && !none && !(it.some(x => x.r.st === 'l' || x.r.f === 'H2O' || x.r.f === 'ClH' && it.some(y => y.r.f === 'H3N')) ) ? ['속도가 느릴 수 있어요. 낮은 온도에서는 열역학적으로 가능해도 섞기만 해서는 안 일어나는 경우가 많아요.'] : []; const X = H.pretty; return { big: none ? ['결과', '새로 생기는 것이 거의 없어요', '이 온도에서는 넣은 그대로가 가장 안정해요.'] : ['남는 것', big.filter(x => x.n > .02 * tot).slice(0, 4).map(x => H.tagd(x.r)).join(', '), dG < 0 ? `정반응이에요. 전체 ΔG ${f1(dG)} kJ` : ''], L: [['넣은 것', '', it.map(x => `${H.tagd(x.r)} ${x.n} mol`).join(', ')], ['원소별 총량', '', Object.entries(b).map(([e, n]) => `${e} ${P(n)}`).join(', ')], ['깁스 에너지를 가장 작게', '~G~ = Σ~n~_i(~μ~_i° + ~RT~ ln ~a~_i) → 최소,  Σ~a~_{ij}~n~_j = ~b~_i', `이 원소들로 만들 수 있는 물질 ${H.list().filter(r => !r.q && r.st !== 'aq' && Object.keys(r.c).every(e => b[e] > 0)).length}가지를 모두 넣고 풀었어요.`], ['전체 변화', `Δ~G~ = **${f1(dG)} kJ**,  Δ~H~ = **${f1(H1 - H0)} kJ**`, none ? '바뀌는 것이 거의 없어요.' : H1 < H0 ? '열이 나와요.' : '열을 받아야 해요.'], ...(news.length ? [['새로 생긴 것', '', news.map(x => `${H.tagd(x.r)} ${P(x.n)} mol`).join(', ').replace(/ × 10\^\{([^}]*)\}/g, 'e$1')]] : [])], res: big.slice(0, 9).map(x => [H.tagd(x.r) + (H.KN[x.r.f] ? ` ${H.KN[x.r.f]}` : ''), S(x.n) + ' mol']), figs: [['평형 조성', bars(big.slice(0, 9).map(x => [H.tagd(x.r), x.n, S(x.n) + ' mol']))], ['온도에 따른 조성', fig(ser.map(([k, M], i) => ({ pts: Ts.map(t => [t, M.get(t) || 0]), t: k, color: C[i % 8] })), '온도 (°C)', '양 (mol)', { more: { h: 330 } })]], warn: [...haz, ...s], note: '끝까지 평형에 도달했을 때의 결과예요. 실제로는 속도, 섞임, 표면 때문에 도중에 멈출 수 있어요.', sp: sp([...(news.length ? news : big)].sort((a, b) => b.n - a.n).map(x => x.r)), _m: m, _dG: dG, _T: T }; },
  ex: () => MIX.flatMap(([m, n, T]) => [[`${n}${J(n, '을')} ${T}도로 가열하면 뭐가 생겨?`, { m, T: +T }], [`${m} ${Math.max(25, +T - 300)}도에서 섞으면 무엇이 남아?`, { m, T: Math.max(25, +T - 300) }], [`${n} 조합, ${+T + 300}도에서 평형 생성물 알려줘`, { m, T: Math.min(3000, +T + 300) }]]),
  chk: [[{ m: 'Fe2O3, 2 Al', T: 1226 }, r => r._m.out.find(x => x.r.f === 'Al2O3')?.n, 1, .01, '테르밋: Al₂O₃ 1 mol'], [{ m: 'CH4, 2 O2', T: 25 }, r => r._dG, -818, 3, '메테인 연소 ΔG'], [{ m: 'CaCO3', T: 1000 }, r => r._m.out.find(x => x.r.f === 'CO2')?.n, 1, .01, '1000 °C 석회석 분해'], [{ m: 'N2, O2', T: 2227 }, r => r._m.out.find(x => x.r.f === 'NO')?.n, .056, .006, '2500 K에서 NO (Kp 약 3.4×10⁻³)']] });

/* reversible reaction rates */
E.push({ id: 'revkin', f: '반응 속도', n: '정반응·역반응 속도로 평형까지', d: '속도 상수 k정, k역으로 시간에 따른 농도를 풀어 평형에 다가가는 곡선', src: '아레니우스 식과 상세 균형', err: '넣은 활성화 에너지와 빈도 인자만큼 정확해요.', pr: 4,
  in: [one('t', '반응 꼴', [['A=B', 'A ⇌ B'], ['A=2B', 'A ⇌ 2 B'], ['2A=B', '2 A ⇌ B'], ['A+B=C', 'A + B ⇌ C'], ['A+B=C+D', 'A + B ⇌ C + D']], 'A=B'), num('A', '빈도 인자 A', '1/s', 1e10, 1, 1e18), num('Ea', '정반응 활성화 에너지', 'kJ/mol', 75, 0, 500), num('dH', '반응 엔탈피 ΔH', 'kJ/mol', -20, -500, 500), num('dS', '반응 엔트로피 ΔS', 'J/(mol·K)', -40, -500, 500), num('T', '온도', '°C', 60, -100, 2000), num('a', '처음 농도 (A)', 'mol/L', 1, 1e-6, 50), num('b', '처음 농도 (B)', 'mol/L', 1, 0, 50, { if: v => v.t.startsWith('A+') })], re: /역반응.*속도|가역\s?반응|평형에\s?(도달|다가)|속도\s?상수.*평형|평형까지.{0,8}(얼마|시간|걸려)/,
  async run(v) { const T = K(v.T), kf = v.A * Math.exp(-v.Ea * 1000 / R / T), G = v.dH - T * v.dS / 1000, Kq = Math.exp(-G * 1000 / R / T), kb = kf / Kq, [l, r] = v.t.split('='), cnt = s => { const m = s.split('+').map(x => x.match(/(\d*)([A-D])/)); return m.map(q => [q[2], +(q[1] || 1)]); }, L = cnt(l), Q = cnt(r), names = [...new Set([...L, ...Q].map(x => x[0]))], c = Object.fromEntries(names.map(n => [n, 0])); c.A = v.a; if (L.some(x => x[0] === 'B')) c.B = v.b; const rate = c => kf * L.reduce((s, [n, k]) => s * Math.max(0, c[n]) ** k, 1) - kb * Q.reduce((s, [n, k]) => s * Math.max(0, c[n]) ** k, 1), der = c => { const w = rate(c), d = Object.fromEntries(names.map(n => [n, 0])); L.forEach(([n, k]) => d[n] -= k * w); Q.forEach(([n, k]) => d[n] += k * w); return d; }; let lo = 0, hi = Math.min(...L.map(([n, k]) => c[n] / k)); const at = x => Object.fromEntries(names.map(n => [n, c[n] - (L.find(q => q[0] === n)?.[1] || 0) * x + (Q.find(q => q[0] === n)?.[1] || 0) * x])); for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; rate(at(m)) > 0 ? lo = m : hi = m; } const xe = lo, ce = at(xe); let r0 = rate(c), tau = xe / r0; const pts = Object.fromEntries(names.map(n => [n, []])), fr = [], bk = []; let t = 0, x = 0; const N = 1500, tEnd = tau * 7, dt = tEnd / N; let half = null; for (let i = 0; i <= N; i++) { const cc = at(x); if (i % 8 === 0) { names.forEach(n => pts[n].push([t, cc[n]])); fr.push([t, kf * L.reduce((s, [n, k]) => s * cc[n] ** k, 1)]); bk.push([t, kb * Q.reduce((s, [n, k]) => s * cc[n] ** k, 1)]); } if (half === null && x >= xe / 2) half = t; const f = y => rate(at(y)), k1 = f(x), k2 = f(x + dt * k1 / 2), k3 = f(x + dt * k2 / 2), k4 = f(x + dt * k3); x = Math.min(hi, x + dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4)); t += dt; } const u = tEnd < 1e-3 ? [1e6, 'µs'] : tEnd < 1 ? [1e3, 'ms'] : tEnd < 300 ? [1, '초'] : tEnd < 18000 ? [1 / 60, '분'] : tEnd < 4e5 ? [1 / 3600, '시간'] : [1 / 86400, '일'], sc = q => q.map(([a, b]) => [a * u[0], b]); const TX = { 'A=B': 'A ⇌ B', 'A=2B': 'A ⇌ 2 B', '2A=B': '2 A ⇌ B', 'A+B=C': 'A + B ⇌ C', 'A+B=C+D': 'A + B ⇌ C + D' }[v.t]; return { big: ['평형 전환율', `${(100 * xe * L[0][1] / v.a).toFixed(1)}%`, `절반까지 ${S(half * u[0])} ${u[1]}`], L: [['반응식', TX], ['정반응 속도 상수', `~k~_{정} = ~Ae~^{−~E~_a/~RT~} = ${P(v.A)} × e^{−${v.Ea * 1000}/(8.314 × ${T.toFixed(0)})} = **${P(kf)}**`], ['평형상수', `~K~ = ~e~^{−(Δ~H~ − ~T~Δ~S~)/~RT~} = **${P(Kq)}**`, `ΔG = ${f1(G)} kJ/mol`], ['역반응 속도 상수', `~k~_{역} = ~k~_{정}/~K~ = **${P(kb)}**`, '평형에서는 두 방향 속도가 같아야 해요.'], ['속도식', `{~d~[A]/~dt~} = −~k~_{정}[A]${L[0][1] > 1 ? '^2' : ''}${L[1] ? '[B]' : ''} + ~k~_{역}${Q.map(([n, k]) => `[${n}]${k > 1 ? '^' + k : ''}`).join('')}`, '룽게-쿠타 방법으로 1,500번 나눠 풀었어요.']], res: [['k정', S(kf)], ['k역', S(kb)], ['K', S(Kq)], ...names.map(n => [`평형 농도 [${n}]`, S(ce[n]) + ' mol/L'])], figs: [['시간과 농도', fig(names.map((n, i) => ({ pts: sc(pts[n]), t: `[${n}]`, color: C[i] })), `시간 (${u[1]})`, '농도 (mol/L)')], ['정·역반응 속도', fig([{ pts: sc(fr), t: '정반응' }, { pts: sc(bk), t: '역반응' }], `시간 (${u[1]})`, '속도 (mol/(L·s))')]], _x: xe / v.a, _K: Kq, _c: ce }; },
  ex: () => ['A=B', 'A=2B', '2A=B', 'A+B=C', 'A+B=C+D'].flatMap(t => [[60, -20, -40, 60], [75, -20, -40, 60], [75, -20, -40, 120], [75, 15, 60, 60], [90, -50, -120, 100], [90, -5, 0, 100], [55, 5, 30, 25], [110, 40, 100, 200], [85, -35, -90, 40], [65, 0, 0, 25]].map(([Ea, dH, dS, T]) => [`${t.replace('=', ' ⇌ ').replace('+', ' + ')} 가역 반응, 활성화 에너지 ${Ea} kJ/mol, ΔH ${dH} kJ/mol, ${T}도에서 평형까지`, { t, Ea, dH, dS, T }])),
  chk: [[{ t: 'A=B', dH: 0, dS: 0, Ea: 60, T: 25 }, r => r._x, .5, 1e-3, 'K = 1이면 절반에서 멈춤'], [{ t: 'A+B=C+D', dH: -10, dS: 0, T: 25 }, r => r._c.C * r._c.D / r._c.A / r._c.B / r._K, 1, 1e-3, '평형 농도비 = K']] });
const HALF = [['과산화수소 분해 (촉매 없음)', 1, 7.3e-4 / 60], ['아스피린 가수분해 (pH 7)', 1, 3.6e-6], ['설탕 가수분해 (산, 25 °C)', 1, 6.0e-5], ['N₂O₅ 분해 (45 °C)', 1, 5.0e-4], ['사이클로프로페인 이성질화 (500 °C)', 1, 6.7e-4], ['탄소-14 붕괴', 1, 3.836e-12], ['아이오딘-131 붕괴', 1, 1.0e-6], ['코발트-60 붕괴', 1, 4.17e-9], ['NO₂ 분해 (300 °C)', 2, .54], ['HI 분해 (440 °C)', 2, 3e-4], ['뷰타다이엔 이합체화 (500 K)', 2, .014], ['텅스텐 위 암모니아 분해', 0, 2.5e-4], ['에탄올 대사 (몸속)', 0, 4e-7]];
E.push({ id: 'order', f: '반응 속도', n: '반응 차수와 반감기', d: '0차, 1차, 2차 반응에서 시간이 지나면 얼마나 남는지', kw: '반감기 붕괴', src: '적분 속도식', err: '속도 상수가 정확한 만큼 정확해요.', pr: 2,
  in: [one('n', '차수', [[0, '0차'], [1, '1차'], [2, '2차']], 1), num('k', '속도 상수', '', 5e-4, 1e-15, 1e8), num('c', '처음 농도', 'mol/L', 1, 1e-9, 100), num('t', '지난 시간', 's', 1000, 0, 1e14)], re: /반감기|[012]차\s?반응|붕괴/, parse: t => { const h = HALF.find(x => t.includes(x[0].split(' (')[0])); const o = {}; if (h) o.n = h[1], o.k = h[2]; const m = t.match(/([012])차/); if (m) o.n = +m[1]; const y = t.match(/(\d+(?:\.\d+)?)\s*(년|일|시간|분)/); if (y) o.t = +y[1] * { 년: 3.156e7, 일: 86400, 시간: 3600, 분: 60 }[y[2]]; return o; },
  run(v) { const f = t => v.n === 0 ? Math.max(0, v.c - v.k * t) : v.n === 1 ? v.c * Math.exp(-v.k * t) : v.c / (1 + v.k * v.c * t), h = v.n === 0 ? v.c / 2 / v.k : v.n === 1 ? Math.LN2 / v.k : 1 / v.k / v.c, end = Math.max(v.t, h * 4), u = end < 300 ? [1, '초'] : end < 18000 ? [60, '분'] : end < 4e5 ? [3600, '시간'] : end < 6e7 ? [86400, '일'] : [3.156e7, '년'], c = f(v.t); return { big: ['남은 농도', `${P(c)} mol/L`, `처음의 ${(100 * c / v.c).toFixed(1)}%, 반감기 ${S(h / u[0])} ${u[1]}`], L: [['속도식', `−{~d~[A]/~dt~} = ~k~[A]^{${v.n}}`], ['적분한 식', v.n === 0 ? '[A] = [A]_0 − ~kt~' : v.n === 1 ? '[A] = [A]_0~e~^{−~kt~}' : '{1/[A]} = {1/[A]_0} + ~kt~'], ['반감기', v.n === 0 ? `~t~_{1/2} = {[A]_0/2~k~} = **${P(h)} s**` : v.n === 1 ? `~t~_{1/2} = {ln 2/~k~} = **${P(h)} s**` : `~t~_{1/2} = {1/~k~[A]_0} = **${P(h)} s**`, v.n === 1 ? '처음 농도와 상관없어요.' : ''], [`${S(v.t / u[0])} ${u[1]} 뒤`, `[A] = **${P(c)} mol/L**`]], res: [['반감기', `${S(h / u[0])} ${u[1]}`], ['남은 비율', (100 * c / v.c).toFixed(2) + '%'], ['99% 반응하는 시간', `${S((v.n === 0 ? .99 * v.c / v.k : v.n === 1 ? Math.log(100) / v.k : 99 / v.k / v.c) / u[0])} ${u[1]}`]], figs: [['시간과 농도', fig([line(t => f(t * u[0]), 0, end / u[0])], `시간 (${u[1]})`, '농도 (mol/L)', { dots: [[v.t / u[0], c]] })], ['직선이 되는 그래프', fig([line(t => v.n === 0 ? f(t * u[0]) : v.n === 1 ? Math.log(f(t * u[0])) : 1 / f(t * u[0]), 0, Math.min(end, v.n === 0 ? v.c / v.k : end) / u[0])], `시간 (${u[1]})`, v.n === 0 ? '[A]' : v.n === 1 ? 'ln [A]' : '1/[A]')]], _h: h, _c: c }; },
  ex: () => [...HALF.flatMap(([n, o, k]) => { const h = o === 0 ? .5 / k : o === 1 ? .693 / k : 1 / k, u = h < 300 ? [1, '초'] : h < 18000 ? [60, '분'] : h < 4e5 ? [3600, '시간'] : h < 6e7 ? [86400, '일'] : [3.156e7, '년']; return [.5, 1, 2, 5].map(m => { const t = +(h * m / u[0]).toPrecision(2); return [`${n}, ${t}${u[1]} 지나면 얼마나 남아?`, { n: o, k, t: t * u[0] }]; }); }), ...[0, 1, 2].flatMap(n => [.001, .01, .1, 1].flatMap(k => [.1, .5, 2].map(c => [`${n}차 반응, k = ${k}, 처음 농도 ${c} M일 때 반감기`, { n, k, c, t: n === 0 ? c / 2 / k : n === 1 ? .693 / k : 1 / k / c }])))],
  chk: [[{ n: 1, k: 3.836e-12 }, r => r._h / 3.156e7, 5730, 15, '탄소-14 반감기 (년)'], [{ n: 1, k: .1, c: 1, t: 10 }, r => r._c, .3679, 1e-3, 'e⁻¹']] });
E.push({ id: 'arrh', f: '반응 속도', n: '온도와 반응 속도 (아레니우스)', d: '한 온도의 속도와 활성화 에너지로 다른 온도의 속도 구하기', src: '아레니우스 식', err: '활성화 에너지가 온도에 따라 바뀌지 않는다고 봤어요.', pr: 2,
  in: [num('Ea', '활성화 에너지', 'kJ/mol', 50, 1, 1000), num('T1', '온도 1', '°C', 25, -200, 2000), num('T2', '온도 2', '°C', 35, -200, 2000), num('k1', '온도 1의 속도 상수', '', 1, 1e-30, 1e30)], re: /활성화\s?에너지|아레니우스|몇\s?배\s?빨라/,
  run(v) { const a = K(v.T1), b = K(v.T2), q = Math.exp(-v.Ea * 1000 / R * (1 / b - 1 / a)), k2 = v.k1 * q; return { big: ['속도 변화', `${P(q)}배`, `${v.T1} °C에서 ${v.T2} °C로`], L: [['아레니우스 식', '~k~ = ~Ae~^{−~E~_a/~RT~}'], ['두 온도 비교', `ln{~k~_2/~k~_1} = −{~E~_a/~R~}({1/~T~_2} − {1/~T~_1}) = **${Math.log(q).toFixed(3)}**`, `T₁ = ${a.toFixed(2)} K, T₂ = ${b.toFixed(2)} K`], ['속도 비', `{~k~_2/~k~_1} = **${P(q)}**`]], res: [['k₂', S(k2)], ['속도 비', S(q) + '배'], ['10 °C마다', S(Math.exp(-v.Ea * 1000 / R * (1 / (a + 10) - 1 / a))) + '배']], figs: [['온도와 속도', fig([line(t => v.k1 * Math.exp(-v.Ea * 1000 / R * (1 / K(t) - 1 / a)), Math.min(v.T1, v.T2) - 20, Math.max(v.T1, v.T2) + 20)], '온도 (°C)', '속도 상수', { dots: [[v.T1, v.k1], [v.T2, k2]] })], ['ln k와 1/T', fig([line(x => Math.log(v.k1) - v.Ea * 1000 / R * (x / 1000 - 1 / a), 1000 / (Math.max(a, b) + 40), 1000 / (Math.min(a, b) - 30))], '1000/T (1/K)', 'ln k')]], _q: q }; },
  ex: () => [40, 50, 60, 75, 80, 100, 120, 150, 200, 250].flatMap(Ea => [[25, 35], [25, 60], [20, 100], [4, 25], [100, 200], [37, 40]].map(([a, b]) => [`활성화 에너지 ${Ea} kJ/mol이면 ${a}도에서 ${b}도로 올릴 때 몇 배 빨라져?`, { Ea, T1: a, T2: b }])),
  chk: [[{ Ea: 53.6, T1: 25, T2: 35 }, r => r._q, 2.02, .03, '53.6 kJ/mol이면 10 °C에 약 2배']] });
/* flame temperature by enthalpy balance over the full equilibrium */
const small = new Map(); const FUEL = [['CH4', '메테인', 2], ['H2', '수소', .5], ['C3H8', '프로페인', 5], ['C2H2', '아세틸렌', 2.5], ['C2H6', '에테인', 3.5], ['C4H10', '뷰테인', 6.5], ['C2H4', '에틸렌', 3], ['CO', '일산화탄소', .5], ['CH3OH', '메탄올', 1.5], ['C2H5OH', '에탄올', 3], ['NH3', '암모니아', .75], ['C8H18', '옥테인', 12.5], ['C6H6', '벤젠', 7.5]];
E.push({ id: 'flame', f: '평형과 반응', n: '불꽃 온도', d: '연료를 공기나 산소로 태울 때 열이 새지 않으면 몇 도까지 올라가는지', kw: '연소 단열', src: SRC, err: '열이 전혀 새지 않는 이상적인 값이에요. 실제 불꽃은 100~300 °C 낮아요.', pr: 3,
  in: [one('f', '연료', FUEL.map(x => [x[0], x[1]]), 'CH4'), one('o', '산화제', [['air', '공기'], ['O2', '산소']], 'air'), num('p', '연료 비율 (1이 딱 맞음)', '', 1, .3, 3), num('T', '처음 온도', '°C', 25, -50, 800)], re: /불꽃\s?온도|단열.*온도|화염/, parse: t => { const m = FUEL.find(x => t.includes(x[1])); return { ...(m ? { f: m[0] } : {}), ...(/산소/.test(t) ? { o: 'O2' } : {}) }; },
  async run(v) { await H.ready(); const F = FUEL.find(x => x[0] === v.f), T0 = K(v.T), solve = ph => { const o2 = F[2] / ph, n2 = v.o === 'air' ? o2 * 3.76 : 0, b = { O: 2 * o2 }; if (n2) b.N = 2 * n2; Object.entries(H.comp(v.f)).forEach(([e, n]) => { b[e] = (b[e] || 0) + n; }); const g = H.stable(v.f, 298, 'g') || H.stable(v.f), Hi = H.prop(g, T0).h + o2 * H.prop(H.stable('O2'), T0).h + n2 * H.prop(H.stable('N2'), T0).h, L = small.get(v.f + v.o) || (() => { const all = H.list().filter(r => r.st === 'g' || r.f === 'C'), z = new Set(); for (const T of [1200, 2200, 3300]) H.minimize(all, b, T, 1)?.out.forEach(x => { if (x.n > 1e-7) z.add(x.r); }); 'C H O N CO CO2 H2O H2 O2 N2 NO HO'.split(' ').forEach(f => H.forms(f).forEach(r => r.st === 'g' && z.add(r))); const o = [...z]; small.set(v.f + v.o, o); return o; })(); let lo = 600, hi = 4500, m = null; for (let i = 0; i < 22; i++) { const T = (lo + hi) / 2; m = H.minimize(L, b, T, 1); if (!m) { hi = T; continue; } const h = m.out.reduce((s, x) => s + x.n * H.prop(x.r, T).h, 0); h < Hi ? lo = T : hi = T; } return { T: (lo + hi) / 2, m }; }; const s = solve(v.p), pts = []; for (let p = .5; p <= 1.81; p += .16) pts.push([p, solve(p).T - 273.15]); return { big: ['불꽃 온도', `${(s.T - 273.15).toFixed(0)} °C`, `${F[1]}, ${v.o === 'air' ? '공기' : '산소'}, 열이 새지 않을 때`], L: [['완전 연소', '', `${F[1]} 1 mol에 산소 ${F[2]} mol이 딱 맞아요.`], ['열 균형', 'Σ~n~_i~H~_i(처음, ~T~_0) = Σ~n~_j~H~_j(생성물, ~T~)', '나온 열이 모두 생성물을 데우는 데 쓰인다고 봐요.'], ['평형과 함께 풀기', `~T~ = **${s.T.toFixed(0)} K**`, '뜨거우면 CO₂와 H₂O가 일부 쪼개져서 온도가 덜 올라가요. 그것까지 넣었어요.']], res: s.m.out.slice(0, 8).map(x => [H.pretty(x.r), S(x.n) + ' mol']), figs: [['연료 비율과 온도', fig([pts], '연료 비율', '불꽃 온도 (°C)', { dots: [[v.p, s.T - 273.15]] })], ['타고 난 기체', bars(s.m.out.slice(0, 8).map(x => [H.pretty(x.r), x.n, S(x.n) + ' mol']))]], sp: sp([H.stable(v.f)]), _T: s.T }; },
  ex: () => FUEL.flatMap(([f, n]) => [['air', '공기'], ['O2', '산소']].flatMap(([o, w]) => [.7, 1, 1.3].map(p => [`${n}${J(n, '을')} ${w}로 태우면 불꽃 온도는? (연료 비율 ${p})`, { f, o, p }]))),
  chk: [[{ f: 'CH4' }, r => r._T, 2226, 12, '메테인-공기 (K)'], [{ f: 'H2' }, r => r._T, 2380, 15, '수소-공기 (K)'], [{ f: 'C3H8' }, r => r._T, 2267, 12, '프로페인-공기 (K)'], [{ f: 'C2H2', o: 'O2' }, r => r._T, 3341, 40, '아세틸렌-산소 (K)']] });
const OX = ['Ag:Ag2O', 'Cu:Cu2O', 'Cu:CuO', 'Ni:NiO', 'Fe:FeO', 'Fe:Fe2O3', 'C:CO', 'C:CO2', 'H2:H2O', 'Zn:ZnO', 'Cr:Cr2O3', 'Mn:MnO', 'Si:SiO2', 'Ti:TiO2', 'Al:Al2O3', 'Mg:MgO', 'Ca:CaO', 'Pb:PbO', 'V:V2O3', 'Nb:Nb2O5', 'Zr:ZrO2', 'W:WO3', 'Sn:SnO2', 'Co:CoO', 'Ta:Ta2O5', 'Li:Li2O', 'Ba:BaO', 'Sr:SrO'];
E.push({ id: 'elling', f: '평형과 반응', n: '엘링엄 도표와 금속 제련', d: '산화물을 탄소나 수소, 다른 금속으로 환원할 수 있는 온도', kw: '제련 환원 산화', src: SRC, err: '몇 kJ 차이는 온도 수십 °C에 해당해요.', pr: 3,
  in: [one('m', '환원할 산화물', OX.filter(x => !/^(C|H2):/.test(x)).map(x => [x, x.split(':')[1]]), 'Fe:FeO'), one('r', '환원제', [['C:CO', '탄소 (C→CO)'], ['H2:H2O', '수소'], ['CO:CO2', '일산화탄소'], ['Al:Al2O3', '알루미늄'], ['Mg:MgO', '마그네슘'], ['Si:SiO2', '규소'], ['Ca:CaO', '칼슘']], 'C:CO'), num('T', '온도', '°C', 900, 25, 2300)], re: /엘링엄|환원할\s?수|제련|환원(?:돼|되|시키|할)/, parse: t => { const o = {}; const m = OX.find(x => t.includes(x.split(':')[1])); if (m) o.m = m; o.r = /수소/.test(t) ? 'H2:H2O' : /일산화탄소/.test(t) ? 'CO:CO2' : /알루미늄/.test(t) ? 'Al:Al2O3' : /마그네슘/.test(t) ? 'Mg:MgO' : 'C:CO'; return o; },
  async run(v) { await H.ready(); const pair = (s, T) => { const [a, b] = s.split(':'), A = [H.stable(a, T, a === 'CO' || a === 'H2' ? 'g' : undefined), H.stable('O2', T)], B = [H.stable(b, T)], k = H.balance(A, B); if (!k) throw new Error(s); return H.rxn(A, k.slice(0, 2), B, k.slice(2), T).G / k[1]; }, T = K(v.T), a = pair(v.m, T), b = pair(v.r, T), d = b - a, [m, o] = v.m.split(':'), ro = v.r.split(':')[0]; let Tc = null, p = pair(v.r, 300) - pair(v.m, 300); for (let t = 310; t < 2700; t += 10) { const g = pair(v.r, t) - pair(v.m, t); if (g * p < 0) { Tc = t - 5; break; } p = g; } const fm = s => H.pretty(H.hill(s)), L = [v.m, v.r, ...['Al:Al2O3', 'Fe:FeO', 'Cu:Cu2O', 'C:CO2'].filter(x => x !== v.m && x !== v.r)].map((s, i) => ({ pts: line(t => pair(s, K(t)), 25, 2200, 60), t: s.split(':').map(fm).join('→'), color: C[i], w: i < 2 ? 2 : 1.1, dash: i < 2 ? [] : [5, 4] })); return { big: [`${v.T} °C에서`, d < 0 ? '환원돼요' : '환원 안 돼요', Tc ? `${(Tc - 273).toFixed(0)} °C에서 뒤집혀요` : d < 0 ? '계산한 온도에서 늘 가능해요' : '이 환원제로는 어려워요'], L: [['산화물이 생기는 에너지', `${m} + O_2: Δ~G~ = **${f1(a)} kJ/mol O_2**`], ['환원제가 산화되는 에너지', `${ro} + O_2: Δ~G~ = **${f1(b)} kJ/mol O_2**`], ['두 식의 차이', `Δ~G~ = ${f1(b)} − (${f1(a)}) = **${f1(d)} kJ/mol O_2**`, d < 0 ? '환원제 선이 더 아래에 있어서 산소를 빼앗아요.' : '산화물 선이 더 아래에 있어서 산소를 내주지 않아요.']], res: [['ΔG', f1(d) + ' kJ/mol O₂'], ['뒤집히는 온도', Tc ? (Tc - 273).toFixed(0) + ' °C' : '없음'], ['평형 산소 압력', S(Math.exp(a * 1000 / R / T)) + ' bar']], figs: [['엘링엄 도표', fig(L, '온도 (°C)', 'ΔG (kJ/mol O₂)', { more: { h: 360 }, dots: [[v.T, a], [v.T, b]] })]], model: { xf: m, cap: m + ' (환원되는 금속)' }, _Tc: Tc, _d: d }; },
  ex: () => OX.filter(x => !/^(C|H2):/.test(x)).flatMap(m => [['C:CO', '탄소'], ['H2:H2O', '수소'], ['Al:Al2O3', '알루미늄'], ['Mg:MgO', '마그네슘']].filter(r => r[0] !== m).map(([r, n]) => { const T = r === 'C:CO' ? 1200 : r === 'H2:H2O' ? 700 : 1000; return [`${m.split(':')[1]}를 ${n}${J(n, '으로')} ${T}도에서 환원할 수 있어?`, { m, r, T }]; })),
  chk: [[{ m: 'Fe:FeO', r: 'C:CO' }, r => r._Tc - 273, 730, 45, 'FeO를 탄소가 환원하기 시작하는 온도 (문헌 약 700~750)'], [{ m: 'Zn:ZnO', r: 'C:CO' }, r => r._Tc - 273, 945, 35, 'ZnO + C (문헌 약 920~950)'], [{ m: 'Al:Al2O3', r: 'C:CO', T: 1500 }, r => Math.sign(r._d), 1, 0, '1500 °C에서 탄소는 알루미나를 환원 못 함']] });
E.push({ id: 'dscale', f: '평형과 반응', n: '화학량론과 수득률', d: '반응물 g을 넣으면 생성물이 몇 g 나오는지, 어느 쪽이 먼저 떨어지는지', kw: '한계 반응물 수율', src: '질량 보존과 원자량', err: '원자량이 정확해서 계산 오차는 거의 없어요.', pr: 3,
  in: [txt('r', '반응식', '2 H2 + O2 = 2 H2O'), txt('g', '반응물 질량 (g), 식 순서대로', '4, 40'), num('y', '실제로 얻은 비율', '%', 100, 0, 100)], re: /한계\s?반응물|수득률.*g|몇\s?g\s?(나|생|만들)|\d+\s?g.*(만들|합성|얻).*(몇\s?g|얼마)/, parse: t => { const R = RX.find(([, n]) => t.includes(n)) || (/만들|합성|얻|생기|생성/.test(t) ? RX.find(([, n]) => t.includes(n.split(' ')[0])) : null); const g = [...t.matchAll(/(\d+(?:\.\d+)?)\s*g/g)].map(m => m[1]); const o = {}; if (R) o.r = R[0]; if (g.length >= 2) o.g = g.join(', '); return o; }, need: v => v.r !== undefined && v.g !== undefined,
  async run(v) { const r = await parseR(v.r, 298.15), g = String(v.g).split(/[,\s]+/).filter(Boolean).map(Number); if (g.length !== r.A.length || g.some(x => !(x > 0))) throw new Error(`반응물이 ${r.A.length}가지예요. 질량을 순서대로 ${r.A.length}개 적어 주세요`); const M = [...r.A, ...r.B].map(x => H.mass(x.f)), n = g.map((x, i) => x / M[i]), xi = Math.min(...n.map((x, i) => x / r.na[i])), li = n.findIndex((x, i) => Math.abs(x / r.na[i] - xi) < 1e-12), out = r.B.map((x, i) => xi * r.nb[i] * M[r.A.length + i] * v.y / 100), left = g.map((x, i) => { const d = x - xi * r.na[i] * M[i]; return d < 1e-4 * x ? 0 : d; }), even = r.A.length > 1 && left.every(x => !x); return { big: [H.tagd(r.B[0]), `${P(out[0], 4)} g`, even ? `넣는 양: ${r.A.map((x, i) => `${H.tagd(x)} ${P(g[i], 4)} g`).join(', ')}` : `먼저 떨어지는 것: ${H.tagd(r.A[li])}`], L: [['반응식', eqm(r)], ...r.A.map((x, i) => [`${H.tagd(x)}의 몰수`, `~n~ = {${g[i]} g/${M[i].toFixed(3)} g/mol} = **${P(n[i], 4)} mol**`, `계수로 나누면 ${P(n[i] / r.na[i], 4)}`]), ['한계 반응물', '', even ? '반응물이 딱 맞게 다 쓰여요.' : `계수로 나눈 값이 가장 작은 ${H.tagd(r.A[li])}예요.`], ...r.B.map((x, i) => [`${H.tagd(x)}의 질량`, `~m~ = ${P(xi * r.nb[i], 4)} mol × ${M[r.A.length + i].toFixed(3)} g/mol${v.y < 100 ? ` × ${v.y}%` : ''} = **${P(out[i], 4)} g**`])], res: [...r.B.map((x, i) => [H.tagd(x), S(out[i], 4) + ' g']), ...r.A.map((x, i) => [H.tagd(x) + ' 넣는 양', S(g[i], 4) + ' g']), ...r.A.map((x, i) => [H.tagd(x) + ' 남는 양', S(Math.max(0, left[i] < 1e-9 ? 0 : left[i]), 3) + ' g'])], figs: [['질량', bars([...r.B.map((x, i) => [H.tagd(x), out[i], S(out[i]) + ' g']), ...r.A.map((x, i) => [H.tagd(x) + ' 남음', Math.max(0, left[i]), S(left[i] < 1e-9 ? 0 : left[i]) + ' g'])])]], sp: sp([...r.B, ...r.A]), _o: out }; },
  ex: () => RX.filter(([r]) => !/C\(d\)/.test(r)).flatMap(([r, n]) => { const k = r.split('=')[0].split('+').length; return [[10, 25, 40], [5, 5, 5]].map(L => { const g = L.slice(0, k).join(', '); return [`${n}에서 반응물을 ${g} g 넣으면 생성물이 몇 g 나와?`, { r, g }]; }); }),
  chk: [[{ r: 'H2 + O2 = H2O', g: '4, 40' }, r => r._o[0], 35.75, .1, '수소 4 g + 산소 40 g → 물 (g)'], [{ r: 'Fe2O3 + Al = Fe + Al2O3', g: '159.7, 100' }, r => r._o[0], 111.7, .1, '산화철 1 mol → 철 (g)']] });
E.push({ id: 'heatr', f: '평형과 반응', n: '반응열로 물 데우기', d: '연료나 반응물 몇 g이 물을 몇 도 올리는지', kw: '연소열 발열량', src: SRC, err: '열이 모두 물로 간다고 봤어요. 실제 효율은 30~90%예요.', pr: 3,
  in: [one('f', '연료', [...FUEL.map(x => [x[0], x[1]]), ['C', '탄소'], ['C6H12O6', '포도당']], 'C3H8'), num('g', '연료 질량', 'g', 10, .001, 1e5), num('w', '물의 양', 'L', 5, .001, 1e4), num('e', '효율', '%', 60, 1, 100)], re: /연소열|발열량|태워서.*물|물을?\s?(데우|끓)/, parse: t => { const SYN = [['CH4', /메탄|메테인|천연가스|LNG/i], ['C3H8', /프로판|프로페인|LPG/i], ['C4H10', /부탄|뷰테인/], ['C2H6', /에탄(?!올)|에테인/], ['C8H18', /옥탄(?!가)|옥테인|휘발유/], ['C2H5OH', /에탄올|에틸알코올/], ['CH3OH', /메탄올/], ['C2H4', /에틸렌|에텐/], ['C2H2', /아세틸렌|에타인/], ['H2', /수소(?!화)/], ['CO', /일산화탄소/], ['NH3', /암모니아/], ['C6H6', /벤젠/]]; const m = FUEL.find(x => t.includes(x[1])) || SYN.find(x => x[1].test(t)); return m ? { f: m[0] } : {}; }, need: v => v.f !== undefined,
  async run(v) { await H.ready(); const f = H.stable(v.f), c = f.c, A = [f, H.stable('O2')], B = [c.C && H.stable('CO2'), c.H && H.stable('H2O', 298.15, 'l'), c.N && H.stable('N2')].filter(Boolean), k = H.balance(A, B), q = H.rxn(A, k.slice(0, 2), B, k.slice(2), 298.15), h = q.H / k[0], M = H.mass(f.f), Q = -h * v.g / M, dT = Q * v.e / 100 / (4.18 * v.w); return { big: ['물 온도 상승', dT > 80 ? `${P(dT)} °C (끓어요)` : `${P(dT)} °C`, `나오는 열 ${S(Q)} kJ`], L: [['연소 반응', eqm({ A, na: k.slice(0, 2), B, nb: k.slice(2) })], ['몰 연소열', `Δ~H~ = **${f1(h)} kJ/mol**`], ['나오는 열', `~q~ = {${v.g} g/${M.toFixed(2)} g/mol} × ${(-h).toFixed(1)} = **${P(Q)} kJ**`], ['물의 온도', `Δ~T~ = {~qη~/~mc~} = {${P(Q)} × ${v.e / 100}/${v.w} kg × 4.18} = **${P(dT)} °C**`]], res: [['몰 연소열', f1(h) + ' kJ/mol'], ['1 g당', S(-h / M) + ' kJ/g'], ['나오는 CO₂', c.C ? S(v.g / M * c.C * 44.01) + ' g' : '없음']], figs: [['연료 1 g이 내는 열', bars(FUEL.map(([s, n]) => { const r = H.stable(s), A = [r, H.stable('O2')], B = [r.c.C && H.stable('CO2'), r.c.H && H.stable('H2O', 298.15, 'l'), r.c.N && H.stable('N2')].filter(Boolean), k = H.balance(A, B); return [n, -H.rxn(A, k.slice(0, 2), B, k.slice(2), 298.15).H / k[0] / H.mass(r.f)]; }).sort((a, b) => b[1] - a[1]).map(([a, b]) => [a, b, b.toFixed(1) + ' kJ/g']))]], sp: sp([f]), _h: h }; },
  ex: () => FUEL.flatMap(([f, n]) => [[1, 1], [10, 5], [100, 20], [5, .5]].map(([g, w]) => [`${n} ${g} g을 태워서 물 ${w} L를 데우면 몇 도 올라가?`, { f, g, w }])),
  chk: [[{ f: 'CH4' }, r => r._h, -890.7, 1, '메테인 연소열'], [{ f: 'C2H5OH' }, r => r._h, -1366.8, 3, '에탄올 연소열'], [{ f: 'C6H12O6' }, r => r._h, -2803, 5, '포도당 연소열'], [{ f: 'H2' }, r => r._h, -285.8, .3, '수소 연소열']] });
E.push({ id: 'compare', f: '평형과 반응', n: '물질의 열역학 값 보기', d: '한 물질의 엔탈피, 엔트로피, 비열이 온도에 따라 바뀌는 모습', src: SRC, err: '대부분 0.1~1% 안이에요.',
  in: [txt('s', '물질', 'H2O'), num('T', '온도', '°C', 25, -70, 2500)], re: /비열|표준\s?생성|몰\s?엔트로피|깁스\s?(자유\s?)?에너지|엔탈피\s?값|열역학\s?값/, need: v => v.s, parse: t => { const m = t.match(/\b([A-Z][A-Za-z0-9()]*)\b/)?.[1]; if (m) return { s: m }; const sp = DB.spot(t)[0]?.s; return sp?.f ? { s: sp.f } : {}; },
  async run(v) { await H.ready(); const T = K(v.T), q = H.read(v.s + ' = H2O', T), r = q?.a[0]?.r; if (!r) throw new Error(`'${v.s}'의 열역학 자료가 앱에 없어요`); const p = H.prop(r, T), ph = H.forms(r.f).filter(x => x.st !== 'aq'), at = t => H.stable(r.f, K(t)); return { big: ['몰 비열', `${P(p.cp)} J/(mol·K)`, `${H.tagd(r)}, ${v.T} °C`], L: [['엔탈피', `~H~(~T~) = Δ~H~_f° + ∫~C~_p ~dT~ = **${f1(p.h)} kJ/mol**`, '298 K의 원소를 0으로 둔 값이에요.'], ['엔트로피', `~S~(~T~) = ~S~° + ∫{~C~_p/~T~}~dT~ = **${p.s.toFixed(1)} J/(mol·K)**`], ['비열', `~C~_p = **${P(p.cp)} J/(mol·K)** = ${P(p.cp / H.mass(r.f))} J/(g·K)`]], res: [['상태', { g: '기체', l: '액체', s: '고체', aq: '수용액' }[r.st]], ['H', f1(p.h) + ' kJ/mol'], ['S', p.s.toFixed(2) + ' J/(mol·K)'], ['Cp', p.cp.toFixed(2) + ' J/(mol·K)'], ['자료에 있는 상태', ph.map(x => H.tagd(x)).join(', ')]], figs: [['온도와 비열', fig([line(t => H.prop(at(t), K(t)).cp, 0, 2000, 200)], '온도 (°C)', 'Cp (J/(mol·K))', { dots: [[v.T, p.cp]] })], ['온도와 엔트로피', fig([line(t => H.prop(at(t), K(t)).s, 0, 2000, 200)], '온도 (°C)', 'S (J/(mol·K))')]], sp: sp([r]), _p: p }; },
  ex: () => 'H2O CO2 N2 O2 H2 CH4 NH3 CO NO NO2 SO2 HCl Al Fe Cu Mg Zn Ti Si C Ni Cr Pb Al2O3 SiO2 TiO2 Fe2O3 MgO CaO CaCO3 NaCl KCl CuO SiC TiN C2H5OH C6H6 C2H4 C3H8 S8'.split(' ').flatMap(s => [25, 500, 1000].map(T => [`${s}의 비열과 엔트로피, ${T}도에서`, { s, T }])),
  chk: [[{ s: 'H2O', T: 25 }, r => r._p.cp, 75.3, .3, '물 Cp'], [{ s: 'Cu', T: 25 }, r => r._p.cp, 24.4, .3, '구리 Cp'], [{ s: 'N2', T: 25 }, r => r._p.s, 191.6, .2, '질소 S°']] });
