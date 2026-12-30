import {focus,unquantified} from './nuance.js';
import {signals,outside,physicalConflict,literalUnits} from './meaning.js';
import {convert} from './units5.js';
import {conflict,precise,clarify} from './intent-check.js';
import {outOfScope,concepts} from './scope.js';
import * as RT from './router.js';
import * as SAID from './said.js';
let scorer=null;export const setRouter=f=>{scorer=f}; // tests feed recorded scores through here
const classify=t=>scorer?scorer(t):RT.classify(t).catch(e=>{if(e?.halt)throw e;return null});
let held=null; // the last question that waited for a choice
let near=[]; // what else the model thought of, offered when the plan shows the wrong experiment
// Guard rails for a small on-device model. The model only sorts the order into one kind and copies words and numbers into a form.
// Everything that needs judgement (defaults, step order, safety limits, scoring, the report) is code in this app.
import * as DB from './chemdb.js';
import { J } from './ui.js';
import { direct, metalAsk, metalNamed } from './intent.js';
const METAL = ['Cu', 'Ag', 'Au', 'Ni', 'Pt'], GOAL = { stiff: '가볍고 단단하게', panel: '가볍고 단단한 판', rod: '안 늘어나는 막대', strong: '가볍고 튼튼하게', tie: '안 끊어지는 줄', spring: '스프링', hinge: '얇은 경첩', tough: '잘 안 깨지게', crack: '압력 용기', heatsink: '열 식히기', insul: '열 막기', shock: '열 충격', still: '정밀 부품', wire: '가벼운 전선', insE: '전기 막기' }, XTL = ['cu', 'al', 'au', 'fe', 'w', 'mg', 'ti', 'si', 'dia', 'gra', 'gaas', 'gan', 'nacl', 'mgo', 'cscl', 'caf2', 'tio2', 'al2o3', 'sio2', 'sto', 'spin', 'ybco'];
/* slot types: sub = substance named in the order, num = number that stands in the order, one = pick from a list; a trailing * means a list */
export const KIND = {
  solution: { n: '녹이기·가열', hint: '녹이다, 섞다, 가열, 식히기, 용액 만들기', re: /녹|용액|가열|끓|데우|식히|희석|섞/, ex: ['소금 5 g을 물 50 mL에 녹여줘', { what: ['소금', '물'], g: 5, ml: 50 }], slots: { what: ['sub*', '어떤 물질을 쓸까요?', 1], g: ['num', null, 0, [.0001, 5000]], ml: ['num', null, 0, [.1, 5000]], M: ['num', null, 0, [1e-7, 20]], T: ['num', null, 0, [-20, 400]], min: ['num', null, 0, [.01, 10080]] }, chips: ['소금 5 g을 물 50 mL에', '설탕 20 g을 물 100 mL에', '황산구리 5 g을 물 100 mL에'] },
  titration: { n: '적정', hint: '적정, 중화, 당량점', re: /적정|당량점|중화/, ex: ['0.1 M 염산 20 mL를 NaOH로 적정', { what: '염산', M: .1, ml: 20, with: 'NaOH' }], slots: { what: ['sub', '무엇을 적정할까요?', 1], M: ['num', null, 0, [1e-5, 5]], ml: ['num', null, 0, [1, 250]], with: ['sub', null, 0], M2: ['num', null, 0, [1e-4, 5]] }, chips: ['아세트산', '염산', '암모니아', '인산'] },
  react: { n: '생성물 예측', hint: '반응, 생성물, 합성, 연소', re: /반응|생성물|합성|연소|태우|생기|섞으면/, ex: ['에틸렌이랑 브로민화수소 반응', { a: '에틸렌', b: '브로민화수소' }], slots: { a: ['sub', '어떤 두 물질을 섞을까요?', 1], b: ['sub', '무엇과 섞을까요?', 1] }, chips: ['에탄올과 아세트산', '프로필렌과 염화수소', '메테인과 산소'] },
  molecule: { n: '분자 계산', hint: 'HOMO, LUMO, 에너지, 오비탈, 쌍극자, 분자 구조', re: /HOMO|LUMO|오비탈|궤도|쌍극자|양자|에너지|정전|분자/i, ex: ['물이랑 암모니아 HOMO 비교', { what: ['물', '암모니아'], show: 'homo' }], slots: { what: ['sub*', '어떤 분자를 계산할까요?', 1], show: ['one', null, 0, ['homo', 'lumo', 'dens', 'esp']] }, chips: ['물', '벤젠', '카페인', '아스피린'] },
  sam: { n: '표면 단분자층', hint: 'SAM, 단분자층, 표면 흡착, 코팅', re: /SAM|단분자|흡착|코팅/i, ex: ['금 표면에 옥탄싸이올 SAM 만들기', { what: '옥탄싸이올', metal: 'Au' }], slots: { what: ['sub', '어떤 분자로 덮을까요?', 1], metal: ['one', null, 0, ['Au', 'Ag', 'Cu', 'Pt']], M: ['num*', null, 0, [1e-7, 1]], h: ['num*', null, 0, [.01, 240]], T: ['num*', null, 0, [0, 100]] }, chips: ['3-MPTMS', '1-octanethiol', '1-dodecanethiol'] },
  instr: { n: '기기분석', hint: '적외선, 라만, UV, NMR, XPS, SEM, TEM, AFM, 스펙트럼, 전자현미경', re: /적외선|FT-?IR|라만|raman|UV|자외선|흡광|NMR|핵자기|XPS|광전자|AFM|원자힘|SEM(?!I)|TEM(?!P)|전자\s?현미경|스펙트럼/i, ex: ['에탄올 NMR 찍어줘', { kind: 'nmr', what: '에탄올' }], slots: { kind: ['one', '어떤 기기로 잴까요?', 1, ['ftir', 'raman', 'uvvis', 'nmr', 'xps', 'sem', 'tem', 'afm']], what: ['sub', null, 0] }, chips: ['에탄올 적외선', '아스피린 NMR', '금 나노입자 SEM', '실리콘 TEM'] },
  crystal: { n: '결정과 X선', hint: '결정 구조, 격자, XRD, X선 회절', re: /결정|XRD|회절|격자/i, ex: ['실리콘 XRD 보여줘', { id: 'si' }], slots: { id: ['one', '어떤 결정을 볼까요?', 1, XTL] }, chips: ['실리콘', '소금', '구리', '다이아몬드', '석영'] },
  select: { n: '재료 고르기', hint: '재료 추천, 가벼운, 단단한, 단열, 방열', re: /재료|소재|단열|방열/, ex: ['가볍고 단단한 재료 골라줘', { goal: 'stiff' }], slots: { goal: ['one', '무엇이 가장 중요해요?', 1, Object.keys(GOAL)] }, chips: ['가볍고 단단한 재료', '가볍고 튼튼한 재료', '단열재', '방열판 재료', '스프링 재료'] },
  tensile: { n: '금속 당기기', hint: '인장, 당기기, 강도 시험', re: /인장|당기|당겨|늘려/, ex: ['니켈 막대 당겨줘', { metal: 'Ni' }], slots: { metal: ['one', '어떤 금속을 당길까요?', 1, METAL] }, chips: ['구리', '금', '니켈'] },
  melt: { n: '금속 녹이기', hint: '금속이나 나노입자를 녹이기', re: /녹는|녹여|녹이|용융/, ex: ['금 나노입자 녹여줘', { metal: 'Au' }], slots: { metal: ['one', '어떤 금속을 녹일까요?', 1, METAL] }, chips: ['금', '구리', '은'] },
};
/* ---- the two prompts a small model ever sees: short, one job each, one example per kind ---- */
export const promptKind = t => `주문을 읽고 실험 종류 하나만 골라 JSON으로 답하세요.\n${Object.entries(KIND).map(([k, v]) => `${k}: ${v.hint}`).join('\n')}\nunknown: 위에 없거나 모르겠음\n\n${Object.entries(KIND).map(([k, v]) => `주문: ${v.ex[0]}\n{"kind":"${k}"}`).join('\n')}\n\n주문: ${t}\n`;
export const promptForm = (k, t, err) => { const K = KIND[k]; return `주문에 나온 말과 숫자를 그대로 옮겨 적으세요. 주문에 없는 칸은 null로 두세요. 새로 지어내지 마세요.\n칸: ${Object.entries(K.slots).map(([s, v]) => `${s}(${{ sub: '물질 이름', num: '숫자', one: (v[3] || []).join('|') }[v[0].replace('*', '')]}${v[0].endsWith('*') ? ' 목록' : ''})`).join(', ')}\n\n주문: ${K.ex[0]}\n${JSON.stringify(K.ex[1])}\n${err ? `\n앞의 답이 틀렸어요: ${err}\n` : ''}\n주문: ${t}\n`; };
/* llama.cpp grammars (GBNF): the model physically cannot write anything outside the form */
const Q = s => `"\\"${s}\\""`;
export const grammarKind = () => `root ::= "{\\"kind\\":" (${[...Object.keys(KIND), 'unknown'].map(Q).join(' | ')}) "}"`;
export const grammarForm = k => { const S = Object.entries(KIND[k].slots), one = [], T = (s, v) => { const b = v[0].replace('*', ''), r = b === 'one' ? `e-${s.toLowerCase()}` : b; if (b === 'one') one.push(`e-${s.toLowerCase()} ::= ${v[3].map(Q).join(' | ')}`); return v[0].endsWith('*') ? `("null" | "[" ${r} ("," ${r}){0,5} "]")` : `("null" | ${r})`; }; return `root ::= "{" ${S.map(([s, v], i) => `"${i ? ',' : ''}\\"${s}\\":" ${T(s, v)}`).join(' ')} "}"\nsub ::= "\\"" [^"\\\\\\x00-\\x1F]{1,60} "\\""\nnum ::= "-"? [0-9]{1,6} ("." [0-9]{1,6})?\n${one.join('\n')}`; };
/* ---- checking a filled form: nothing passes that the order did not say ---- */
const inText = (t, x) => t.replace(/\s/g, '').toLowerCase().includes(String(x).replace(/\s/g, '').toLowerCase()), sub = async x => { await DB.load(); const a = DB.spot(String(x))[0]?.s; return a || DB.get(String(x).toLowerCase()) || null; };
export async function check(k, f, text) { const K = KIND[k], bad = [], out = {}, note = []; if (!K) return { bad: ['kind'], out }; const nums = [...text.matchAll(/\d+(?:\.\d+)?/g)].map(m => +m[0]); for (const [s, [ty, ask, must, lim]] of Object.entries(K.slots)) { let v = f?.[s]; const list = ty.endsWith('*'), b = ty.replace('*', ''); if (v === null || v === undefined || v === '' || Array.isArray(v) && !v.length) { if (must) bad.push({ s, ask, why: `${s} 칸이 비었어요` }); continue; } v = list ? [v].flat() : [v].flat().slice(0, 1); const ok = []; for (const x of v) { if (b === 'sub') { if (!inText(text, x)) { bad.push({ s, ask, why: `'${x}'은 주문에 없는 말이에요` }); continue; } const r = await sub(x); if (!r) { bad.push({ s, ask: `'${x}'을 물질 창고에서 못 찾았어요. 영어 이름이나 CAS 번호로 알려 줄래요?`, why: `'${x}'을 못 찾았어요` }); continue; } ok.push(r.key); } else if (b === 'num') { const n = +x; if (!isFinite(n) || !nums.some(q => [q, q / 1000, q * 1000, q / 60, q * 60].some(z => Math.abs(z - n) < 1e-9 + Math.abs(n) * 1e-6))) { note.push(`${s} 값은 주문에 없어서 기본값을 썼어요.`); continue; } if (n < lim[0] || n > lim[1]) { bad.push({ s, ask: `${n}은 할 수 있는 범위(${lim[0]}~${lim[1]})를 벗어나요. 얼마로 할까요?`, why: `${s}는 ${lim[0]}~${lim[1]}` }); continue; } ok.push(n); } else if (lim.includes(x)) ok.push(x); else bad.push({ s, ask, why: `${s}는 ${lim.join(', ')} 중 하나` }); } if (ok.length) out[s] = list ? ok : ok[0]; } return { bad, out, note }; }
/* recipe per kind: fixed order of tools, so the model never has to know it */
export function steps(k, f) { switch (k) { case 'titration': { const ac = DB.ACID[f.what], pk = ac?.at(-1); return [{ do: 'vessel', id: 'A', ml: (f.ml || 25) <= 40 ? 125 : (f.ml || 25) < 90 ? 250 : 500 }, { do: 'add', to: 'A', what: f.what, M: f.M || .1, ml: f.ml || 25 }, { do: 'titrate', to: 'A', with: f.with || (ac ? 'sodium hydroxide' : 'hydrochloric acid'), M: f.M2 || .1, indicator: ac ? pk < 0 ? 'BTB' : '페놀프탈레인' : DB.BASE[f.what]?.oh ? 'BTB' : '메틸오렌지' }]; } case 'react': return [{ do: 'mixreact', a: f.a, b: f.b, basis: '321g' }]; case 'molecule': return f.what.slice(0, 4).map(w => ({ do: 'molecule', what: w, basis: '321g', show: f.show || 'homo' })); case 'sam': return [{ do: 'sam', what: f.what, metal: f.metal || 'Au', grid: { C: f.M, h: f.h, T: f.T } }]; case 'crystal': return [{ do: 'crystal', id: f.id }]; case 'instr': return [{ do: 'instr', kind: f.kind, ...(f.what ? { what: f.what } : {}) }]; case 'select': return [{ do: 'ashby', goal: f.goal }]; case 'tensile': case 'melt': return [{ do: k, metal: f.metal }]; } return null; }
/* the last gate before anything runs, shared by the chat, a phone model and Claude over MCP */
export async function verify(L) { const err = []; if (!Array.isArray(L) || !L.length) return ['steps가 비어 있어요']; if (L.length > 24) return ['steps는 24개까지예요']; await DB.load(); const V = new Set(), S = x => DB.get(String(x || '').toLowerCase()) || DB.spot(String(x || ''))[0]?.s, num = (i, s, k, a, b, must) => { const v = s[k]; if (v === undefined || v === null) { if (must) err.push(`${i + 1}번 ${s.do}: ${k}가 필요해요`); return; } if (!(+v >= a && +v <= b)) err.push(`${i + 1}번 ${s.do}: ${k}는 ${a}~${b}여야 해요 (받은 값 ${v})`); }, one = (i, s, k, L, must) => { if (s[k] === undefined && !must) return; if (!L.includes(s[k])) err.push(`${i + 1}번 ${s.do}: ${k}는 ${L.join(', ')} 중 하나여야 해요`); }, sb = (i, s, k) => { const r = S(s[k]); if (!r) err.push(`${i + 1}번 ${s.do}: '${s[k]}' 물질을 못 찾았어요`); else s[k] = r.key; }; L.forEach((s, i) => { const to = () => { if (!V.has(s.to)) err.push(`${i + 1}번 ${s.do}: '${s.to}' 용기를 먼저 vessel로 꺼내야 해요`); }; switch (s?.do) { case 'exp': break; case 'vessel': s.id ||= 'A'; V.add(s.id); s.ml ||= 100; num(i, s, 'ml', 1, 5000, 1); delete s.kind; delete s.mat; break; case 'add': to(); sb(i, s, 'what'); num(i, s, 'g', 1e-6, 5000); num(i, s, 'ml', 1e-3, 5000); num(i, s, 'M', 1e-9, 20); num(i, s, 'mol', 1e-12, 100); if (!s.g && !s.ml && !s.mol) err.push(`${i + 1}번 add: g, ml, mol 중 하나가 필요해요`); break; case 'stir': to(); num(i, s, 'rpm', 10, 2000); break; case 'heat': to(); num(i, s, 'T', -20, 1200, 1); break; case 'wait': num(i, s, 'min', 0, 43200, 1); break; case 'measure': to(); one(i, s, 'with', ['ph', 'temp', 'bal'], 1); break; case 'titrate': { to(); sb(i, s, 'with'); const ab = x => DB.ACID[x] || DB.BASE[x]; if (!ab(s.with)) err.push(`${i + 1}번 titrate: ${DB.ko(s.with)}은(는) 산이나 염기가 아니라서 적정액으로 쓸 수 없어요`); if (!L.slice(0, i).some(q => q.do === 'add' && q.to === s.to && ab(q.what))) err.push(`${i + 1}번 titrate: 용기에 pKa 자료가 있는 산이나 염기가 있어야 해요`); num(i, s, 'M', 1e-5, 10, 1); s.indicator ||= 'BTB'; one(i, s, 'indicator', Object.keys(DB.INDI)); break; } case 'mixreact': sb(i, s, 'a'); if (s.b) sb(i, s, 'b'); if (s.basis) one(i, s, 'basis', ['sto3g', '321g', '631gs']); break; case 'molecule': sb(i, s, 'what'); if (s.basis) one(i, s, 'basis', ['sto3g', '321g', '631gs']); if (s.show) one(i, s, 'show', ['homo', 'lumo', 'dens', 'esp', 'shape']); break; case 'instr': one(i, s, 'kind', ['ftir', 'raman', 'uvvis', 'nmr', 'xps', 'xrd', 'sem', 'tem', 'afm'], 1); if (s.what) sb(i, s, 'what'); num(i, s, 'kV', .5, 300); num(i, s, 'fov', 10, 1e5); num(i, s, 'thick', 10, 300); break; case 'sam': sb(i, s, 'what'); s.metal ||= 'Au'; one(i, s, 'metal', ['Au', 'Ag', 'Cu', 'Pt']); break; case 'crystal': if (typeof s.id !== 'string') err.push(`${i + 1}번 crystal: id가 필요해요`); break; case 'ashby': one(i, s, 'goal', Object.keys(GOAL), 1); if (s.lim !== undefined && !(Array.isArray(s.lim) && s.lim.every(q => Array.isArray(q) && ['rho', 'E', 'sy', 'sf', 'ts', 'K', 'k', 'al', 're'].includes(q[0]) && ['min', 'max'].includes(q[1]) && isFinite(q[2])))) err.push(`${i + 1}번 ashby: lim은 [["rho", "max", 3]] 꼴이에요`); break; case 'tensile': case 'melt': one(i, s, 'metal', METAL, 1); num(i, s, 'T', 5, 1200); num(i, s, 'w', 4, 8); num(i, s, 'R', 8, 16); break; default: err.push(`${i + 1}번: '${s?.do}'라는 도구는 없어요`); } }); return err; }
/* what to ask when the order is missing something */
export async function ask(text) { await DB.load(); if (/상태도|상\s?분율|공정\s?(점|온도)|액상선|고상선/.test(text)) { const PH = await import('./phase.js').catch(() => null), XP = await import('./x_phase.js').catch(() => null); const pair = text.match(/(?<![A-Za-z])([A-Z][a-z]?)\s?[-–]\s?([A-Z][a-z]?)(?![a-zA-Z\d])/); if (pair && XP && !XP.sysOf(text)) return { q: `${pair[1]}-${pair[2]} 상태도는 앱에 없어요. 상태도 화면에서 들어 있는 계를 볼 수 있어요.`, chips: ['Fe-C 상태도', 'Cu-Ni 상태도', 'Pb-Sn 상태도'] }; } const E = Object.entries(KIND).filter(([, v]) => v.re.test(text)); const k = E[0]?.[0], subs = DB.spot(text); if (!k) return metalAsk(text) || (subs.length ? { q: `${subs[0].s.ko}${J(subs[0].s.ko,'으로')} 무엇을 해 볼까요?`, chips: [`${subs[0].s.ko} 분자를 계산해줘`, `${subs[0].s.ko}${J(subs[0].s.ko,'을')} 물에 녹여줘`, ...(DB.ACID[subs[0].s.key] || DB.BASE[subs[0].s.key] ? [`${subs[0].s.ko} 적정해줘`] : [])] } : null); const m = Object.values(KIND[k].slots).find(v => v[2]); return { k, q: k === 'react' && subs.length === 1 ? `${subs[0].s.ko}를 무엇과 섞을까요?` : m[1], chips: KIND[k].chips }; }
/* Preserve exact examples and rules before a single optional, validated suggestion. */
const refuse=()=>{const c=clarify();c.ask={...c.ask,fresh:true};return c};
const squash=t=>t.normalize('NFKC').replace(/[\s·.,?!~]/g,'').toLowerCase();
/* The phone model picks one registered experiment; this code decides whether that pick is safe to use. */
async function understand(text,rules,LB,pick){
 const titled=[...LB.X.values()].filter(e=>squash(e.n)===squash(text)),was=held;held=null;
 if(titled.length===1)return chosen(LB,titled[0].id,was?.ids.includes(titled[0].id)?was.text:'','choice');
 const P=await classify(text);if(!P)return null;near=P.filter(([k])=>LB.X.has(k)).slice(0,4).map(([k])=>k);
 const [[top,p1],[,p2]]=P,at=Object.fromEntries(P),ids=P.filter(([k])=>LB.X.has(k)).slice(0,3).map(([k])=>k),top3=ids;
 const x=LB.parse(text),known=LB.X.has(top);
 const dia=text.match(/^\s*(.{3,24}?)\s*(?:합금\s*)?(?:평형\s*)?상태도\s*(?:를|을|좀)?\s*(?:보여|그려|띄워|열어)?\s*(?:줘|주세요|줄래)?\s*[.?!~]*$/u);
 if(dia&&!/\d/.test(dia[1]))for(const id of ['tern','pdlever']){const r=chosen(LB,id,text,'catalog');if(r.steps[0]?.v.s)return r;if(id==='pdlever'&&r.ask)return r}
 const wait=(first=[])=>{const ids=[...new Set([...first,...top3.filter(k=>!first.length||at[k]>.02)])].slice(0,3);held={text,ids};return {steps:[],notes:[],by:'ask',log:[],ask:{fresh:true,q:'무엇을 계산할지 골라 주세요.',chips:ids.map(k=>LB.X.get(k).n)}}};
 if(outOfScope(text)||physicalConflict(text)||outside(text)&&(!known||p1<.9))return refuse();
 const odd=conflict(text);if((unquantified(text)||odd)&&(!known||p1<({twice:.97,contrast:.7,near:.97}[odd]||.9)))return refuse();
 const u=convert(text,LB.X.get('unit'));if(u)return u;
 if(top==='tools'||pick&&(!known||p1<PASS.p))return 'rules';
 if(top==='unknown')return x&&x.pr>=3&&p1<.6?chosen(LB,x.id,text,'lab'):x?wait([x.id]):refuse(); // offered as a button, never run unasked
 // two different molar concentrations in one order: a strong one is thinned to a weak one
 if((top==='prep'||top==='dilu')&&new Set([...text.matchAll(/(\d+(?:\.\d+)?)\s*(?:M|mM|µM|mol\/L|몰농도)(?![A-Za-z])/g)].map(m=>m[0].replace(/\s/g,''))).size===2)return chosen(LB,'dilu',text,'lab');
 if(x?.id===top)return chosen(LB,top,text,'lab');
 const pattern=precise(text),strong=focus(text,pattern.length?pattern:signals(text).paired);
 if(strong.length===1&&strong[0]===top)return chosen(LB,top,text,'catalog');
 if(p1>=PASS.p&&p1>=PASS.r*p2||p1>=.3&&p1>=8*p2)return chosen(LB,top,text,'llm');
 // the model is unsure: a rule may settle it, but only among the model's own first three
 if(strong.length===1&&ids.includes(strong[0])&&(!x||x.id===strong[0]||!ids.includes(x.id)))return chosen(LB,strong[0],text,'catalog');
 if(x&&ids.includes(x.id)&&at[x.id]>.1&&strong.length!==1)return chosen(LB,x.id,text,'catalog');
 return wait(x&&!ids.includes(x.id)?[x.id]:[]);
}
export const PASS={p:.5,r:3};
// An alloy the app has no diagram for must not be answered with another alloy's diagram.
const ALIAS={크롬:'Cr',티타늄:'Ti',티탄:'Ti',망간:'Mn',실리콘:'Si',니오븀:'Nb',몰리브덴:'Mo',탄탈륨:'Ta'};
function missingAlloy(e,v,text){
 if(!/^(?:pd|tern)/.test(e.id))return null;
 const i=e.in.find(i=>i.k==='s'&&i.one);if(!i||!i.one.some(o=>/^[A-Z][a-z]?-[A-Z][a-z]?/.test(o[0])))return null;
 const KO={...ALIAS},el=k=>k.replace(/Cg$/,'C').split('-');
 for(const x of LB_SYS(e,i)){const n=x[1].replace(/\s*\(.*$/,'').split('-'),k=el(x[0]);if(n.length===k.length)n.forEach((w,j)=>{if(/^[A-Z][a-z]?$/.test(k[j])&&/^[가-힣]+$/.test(w))KO[w]=k[j]})}
 const got=new Set(),all=new Set(Object.values(KO));
 for(const m of text.matchAll(/(?<![A-Za-z])[A-Z][a-z]?(?:\s?[-–]\s?[A-Z][a-z]?)+(?![a-zA-Z\d])/g))for(const k of m[0].split(/\s?[-–]\s?/))if(all.has(k))got.add(k);
 for(const w in KO)if(new RegExp(w.length>1?w:'(?<![가-힣])'+w+'(?=$|[\\s,·-]|과|와|에|이랑|하고|\\d)').test(text))got.add(KO[w]);
 for(const m of SAID.mentions(text))if(m.el)got.add(m.el);
 if(got.size<2||Object.hasOwn(v,'s')&&[...got].every(k=>el(v.s).includes(k)))return null;
 if(!Object.hasOwn(v,'s')){const own=i.one.find(o=>{const k=el(o[0]);return k.length===got.size&&k.every(x=>got.has(x))});if(own){v.s=own[0];return null}}
 const near=i.one.map(o=>o[0]).filter(k=>/^[A-Za-z-]+$/.test(k)&&el(k).some(x=>got.has(x))).sort((a,b)=>el(b).filter(x=>got.has(x)).length-el(a).filter(x=>got.has(x)).length).slice(0,3);
 return {steps:[],notes:[],by:'ask',log:[],ask:{fresh:true,q:[...got].join('-')+' 상태도는 앱에 없어요. 들어 있는 합금계로 다시 물어봐 주세요.',chips:near.map(k=>k+' 상태도')}};
}
const LB_SYS=(e,i)=>[...i.one,...(SYSTEMS||[])];let SYSTEMS=null;
// numbers that ended up inside a list such as "28, 6" are no longer unused
const unused=(left,v)=>{const has=Object.values(v).flatMap(x=>[...String(x).matchAll(/\d+(?:\.\d+)?/g)].map(m=>+m[0]));return left.filter(s=>!has.includes(parseFloat(s)))};
const askBack=a=>({steps:[],notes:[],by:'ask',log:[],ask:{fresh:true,q:a.ask,chips:a.chips||[]}});
export function stock(e,v){const fill={};if(/^(?:pd|tern)/.test(e.id)&&v.s&&v.s!==e.in.find(i=>i.k==='s')?.d){const X=(e.ex?.()||[]).filter(x=>x[1]?.s===v.s),m=X[X.length>>1]?.[1]||{};for(const i of e.in)if(!Object.hasOwn(v,i.k)&&typeof m[i.k]==='number')fill[i.k]=m[i.k]}return fill}
function chosen(LB,id,text,by){
 text=text.replace(/(?:\d+(?:\.\d+)?\s*)?[^\s,]+\s*(?:말고|아니고|아니라)\s+(?=\S{2})/gu,''); // what was ruled out gives no values
 const e=LB.X.get(id);let {v,left}=LB.read(id,text);
 SYSTEMS||=['pdlever','tern'].flatMap(k=>LB.X.get(k)?.in.find(i=>i.k==='s')?.one||[]);
 const none=missingAlloy(e,v,text);if(none)return none;
 // the stock composition belongs to the stock alloy: another alloy borrows a worked example of its own
 const fill=stock(e,v);
 const dflt=i=>Object.hasOwn(fill,i.k)?fill[i.k]:i.d;
 if(e.loose){Object.assign(v,e.loose(text,v)); // a stored value is never answered for a stand-in substance or property
  const miss=e.in.filter(i=>!v[i.k]);if(miss.length)return {steps:[],notes:[],by:'ask',log:[],ask:{fresh:true,q:'어떤 물질의 어떤 값이 궁금한지 함께 적어 주세요. 예: 아세톤 끓는점',chips:[]}};}
 if(id==='retro'&&v.q){ // the target alone, without the words that ask for it
  const q=text.replace(/(?:을|를|의|은|는)?\s*(?:만드|만들|합성|제조|뭐부터|무슨|어떤|어떻게|거꾸로).*$/u,'').trim(),at=q&&DB.spot(q)[0]?.s;
  if(at)v.q=at.ko||at.key;else if(q.length<2||/(?:^|\s)(?:이|그|저)\s|목표|완성품|원료|전구체|분자|물질|단계|약물|루트|경로/u.test(q))delete v.q;else v.q=q;
 }
 if(id==='compare'&&!v.s){const at=DB.spot(text)[0]?.s;if(at)v.s=at.f||at.ko}
 const said=SAID.fill(e,text,v);if(said?.ask)return askBack(said);if(said){Object.assign(fill,said.fill);left=unused(left,{...v,used:(said.used||[]).join(' ')})}
 const full=Object.fromEntries(e.in.map(i=>[i.k,Object.hasOwn(v,i.k)?v[i.k]:dflt(i)])),show=(i,x)=>i.n+' '+(i.one?.find(o=>o[0]===x)?.[1]??x)+(i.u?' '+i.u:'');
 const mine=e.in.filter(i=>Object.hasOwn(v,i.k)&&(!i.if||i.if(full))).map(i=>show(i,v[i.k])),base=e.in.filter(i=>!Object.hasOwn(v,i.k)&&i.d!==undefined&&i.d!==''&&(!i.if||i.if(full))).map(i=>show(i,dflt(i)));
 const notes=by==='lab'&&!left.length?(base.length&&/\d/.test(text)?['말하지 않은 값은 기본값으로 했어요: '+base.join(', ')]:[]):['이렇게 이해했어요 · '+[e.n,...mine].join(', '),...(base.length?['앱 기본값 · '+base.join(', ')]:[]),...(left.length?['어디에 쓸지 몰라 넣지 않은 값 · '+left.join(', ')]:[])];
 if(said?.notes?.length)notes.push(...said.notes);
 return {steps:[{do:'exp',id,v:{...fill,...v}}],said:Object.keys(v),notes,by:left.length&&by==='lab'?'catalog':by,kind:'exp',log:[]};
}
/* the same words read again for another experiment, when the plan is switched by hand */
export async function reread(id,text){const LB=await import('./lab.js');await LB.ready();await DB.load();await SAID.ready();let r=null,v={};try{r=chosen(LB,id,text||'','choice')}catch{}if(r?.steps.length)return r;try{v=LB.read(id,text||'').v||{}}catch{}return {steps:[{do:'exp',id,v}],said:Object.keys(v),notes:r?.ask?[r.ask.q]:[]}}
/* Preserve exact examples and rules before a single optional, validated suggestion. */
export async function interpret(text, llm, rules) { near=[]; const r = await interpret_(text, llm, rules); if (near.length) r.near = near; return r; }
async function interpret_(text, llm, rules) { const log = [];
 const routed=scorer||await RT.wait().catch(e=>{if(e?.halt)throw e;return false});
 if(!routed&&outOfScope(text))return {steps:[],notes:[],by:'ask',log,ask:{q:'계산할 실험과 조건을 하나씩 적어 주세요.',chips:[]}};
 if(!routed&&(unquantified(text)||conflict(text)||outside(text)||physicalConflict(text)))return clarify();
 await DB.load(); await SAID.ready(); const d=direct(text); if(d)return d; if(metalNamed(text)&&/분자\s?계산|물에\s?(?:녹이|녹여)/.test(text)&&!/반응|염산|황산|질산|적정|전해|용해도/.test(text))return {steps:[],notes:[],ask:metalAsk(text),by:'ask',log}; const BK = await import('./book.js'), whole = await BK.exact(text).catch(() => null); if (whole) return { steps: whole.map(s => ({ ...s })), notes: [], by: 'book', log }; const pick=/(재료|소재)\S*\s.*(추천|골라|고르|찾아|뭐가\s?좋)|(재료|소재)\s?(추천|골라)/.test(text); if (pick&&!routed) { const m = rules(text); if (m.steps[0]?.do === 'ashby') return { ...m, by: 'rules', log }; } const LB = await import('./lab.js'); await LB.ready(); const x = LB.parse(text), asExp = x => { const e = LB.X.get(x.id); let more=null,told=x.sure?null:Object.keys(x.v||{}); if(!x.sure&&e){x={...x,v:{...x.v}};more=SAID.fill(e,text,x.v);if(more?.ask)return askBack(more);told=Object.keys(x.v);if(more)x.v={...more.fill,...x.v}} const had = Object.keys(x.v || {}), D = (e?.in || []).filter(i => !had.includes(i.k) && !i.txt && i.d !== undefined && !i.one).map(i => `${i.n} ${i.d}${i.u ? ' ' + i.u : ''}`); return { steps: [{ do: 'exp', id: x.id, v: x.v }], ...(told?{said:told}:{}), notes: D.length && /\d/.test(text) ? [`말하지 않은 값은 기본값으로 했어요: ${D.join(', ')}`, ...(more?.notes||[])] : [...(more?.notes||[])], by: 'lab', kind: 'exp', log }; }; if(x?.sure)return asExp(x);
 if(routed){const r=await understand(text,rules,LB,pick);if(r&&r!=='rules')return r;if(r==='rules'){const p=rules(text);if(p.steps.length){const e=await verify(p.steps);if(!e.length)return {...p,by:'rules',log};log.push(...e)}if(x)return asExp(x);const a=await ask(text);return {steps:[],notes:p.notes,ask:a||refuse().ask,by:'ask',log}}}
 const units=convert(text,LB.X.get('unit'));
 if(units)return units;
 const pattern=precise(text), signal=signals(text);
 const strong=focus(text,pattern.length?pattern:signal.paired);
 if(pattern.length>0&&signal.paired.some(k=>!pattern.includes(k))&&/(?:그리고|하고|이랑|랑|,|동시에|한꺼번에)/.test(text))return clarify();
 if(strong.length>1)return clarify();
 if(strong.length===1&&strong[0]!==x?.id&&LB.X.has(strong[0])){
   const id=strong[0],e=LB.X.get(id),v=(await import('./shortlist.js')).fields(text,e)??literalUnits(text,e);
   if(v){const m=SAID.fill(e,text,v);if(m?.ask)return askBack(m);if(m)for(const k in m.fill)v[k]??=m.fill[k]}
   if(id==='mixany'&&!Object.keys(v||{}).length)return clarify();
   if(v!==null&&text.length<=320&&!/[<>]/.test(text)){
    const notes=['계산할 실험 · '+e.n];
    for(const i of e.in){
      if(i.if)continue;
      const user=Object.hasOwn(v,i.k),val=user?v[i.k]:i.d;
      if(val!==undefined)notes.push((user?'입력 · ':'앱 기본값 · ')+i.n+' '+(i.one?.find(x=>x[0]===val)?.[1]??val)+(i.u||''));
    }
    return {steps:[{do:'exp',id,v}],by:'catalog',notes,kind:'exp',log};
   }
 }
 if (x && x.pr>=3) return asExp(x); if (/결정\s?구조|X\s?선\s?회절|격자|\(\d\s?\d\s?\d\)\s?표면/.test(text) && !/TEM|\d\s*nm|가루/i.test(text)) { const id = await BK.crystalIn(text); if (id) return { steps: [{ do: 'crystal', id }], notes: [], by: 'rules', log }; } const p = rules(text); if (p.steps.length) { const e = await verify(p.steps); if (!e.length) return { ...p, by: 'rules', log }; log.push(...e); p.notes = e; } if (x) return asExp(x); 
  // A model may only propose a validated route after all existing rules fail.
  if(text.length<=320 && !/[<>]/.test(text)){
    const hints=concepts(text);
    if(hints.length>1)return {steps:[],notes:[],by:'ask',log,ask:{q:'여러 실험에 해당해요. 먼저 구할 값 하나만 적어 주세요.',chips:[]}};
    const specific=hints.length===1&&LB.X.has(hints[0]);
    try{
      let r=null;
      if(specific){
        const id=hints[0],e=LB.X.get(id),v=(await import('./shortlist.js')).fields(text,e)??literalUnits(text,e);
        if(v!==null){const m=SAID.fill(e,text,v);if(m?.ask)return askBack(m);if(m)for(const k in m.fill)v[k]??=m.fill[k];r={id,e,v,guess:[]}}
      }
      if(r){
        const defaults=r.e.in.filter(i=>!Object.hasOwn(r.v,i.k)&&i.d!==undefined).map(i=>i.n+" "+(i.one?.find(o=>o[0]===i.d)?.[1]??i.d)+(i.u||""));
        const values=Object.entries(r.v).map(([k,x])=>{
          const i=r.e.in.find(f=>f.k===k);
          return i.n+" "+(i.one?.find(o=>o[0]===x)?.[1]??x)+(i.u||"");
        });
        return {steps:[{do:'exp',id:r.id,v:r.v}],by:specific?'catalog':'llm',kind:'exp',log,
          notes:["이렇게 이해했어요 · "+[r.e.n,...values].join(", "),...(defaults.length?["앱 기본값 · "+defaults.join(", ")]:[]),...(r.guess.length?["입력에서 확인되지 않아 제외한 항목 · "+r.guess.join(", ")]:[])]};
      }
    }catch(e){log.push("기기 내 분류를 사용할 수 없습니다.");}
  }
  const y = LB.parse(text, 1); if (y) return asExp(y); const a = await ask(text); return { steps: [], notes: p.notes, ask: a, by: 'ask', log }; }
