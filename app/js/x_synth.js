// Planning a synthesis: the target is taken apart by known reactions until every piece is a substance the app knows.
import * as RT from './retro.js'; import * as DB from './chemdb.js'; import { txt, num, one, P, S, named, pic } from './lab.js'; import { J } from './ui.js';
const E = []; export default E; const SY = '합성 경로';
/* targets whose route the app can actually find, checked one by one */
const T = [["aspirin", "아스피린"], ["acetaminophen", "아세트아미노펜"], ["benzocaine", "benzocaine"], ["ethyl acetate", "에틸아세테이트"], ["methyl acetate", "아세트산메틸"], ["butyl acetate", "아세트산뷰틸"], ["isoamyl acetate", "아세트산아이소아밀"], ["methyl salicylate", "살리실산메틸"], ["ethyl benzoate", "벤조산에틸"], ["phenacetin", "phenacetin"], ["acetanilide", "아세트아닐라이드"], ["aniline", "아닐린"], ["nitrobenzene", "나이트로벤젠"], ["benzyl alcohol", "벤질알코올"], ["acetophenone", "아세토페논"], ["cinnamaldehyde", "신남알데하이드"], ["styrene", "스타이렌"], ["bromoethane", "브로모에테인"], ["1-butanol", "뷰탄올"], ["2-propanol", "이소프로판올"], ["cyclohexanol", "사이클로헥산올"], ["diethyl ether", "다이에틸에터"], ["acetic anhydride", "아세트산무수물"], ["benzoic acid", "벤조산"], ["salicylic acid", "살리실산"], ["paracetamol", "아세트아미노펜"], ["eugenol", "eugenol"], ["methyl benzoate", "벤조산메틸"], ["ethyl formate", "폼산에틸"], ["propyl acetate", "propyl acetate"], ["ethyl propionate", "ethyl propionate"], ["benzophenone", "벤조페논"], ["chalcone", "chalcone"], ["dibenzalacetone", "dibenzylideneacetone"], ["4-nitroaniline", "4-nitroaniline"], ["4-bromoacetanilide", "4'-bromoacetanilide"], ["p-nitrotoluene", "4-nitrotoluene"], ["benzyl chloride", "염화벤질"], ["phenylacetic acid", "phenylacetic acid"], ["mandelic acid", "dl-mandelic acid"], ["lactic acid", "락트산"], ["glycerol", "글리세롤"], ["ethylene glycol", "에틸렌글라이콜"], ["urea", "요소"], ["menthol", "멘톨"], ["anethole", "anethole"], ["saligenin", "salicyl alcohol"], ["saccharin", "saccharin"], ["ketoprofen", "ketoprofen"], ["diphenylmethanol", "benzhydrol"], ["benzil", "benzil"], ["benzoin", "benzoin"], ["adipic acid", "아디프산"], ["succinic anhydride", "succinic anhydride"], ["phthalic anhydride", "프탈산무수물"], ["maleic anhydride", "말레산무수물"], ["epichlorohydrin", "에피클로로하이드린"], ["styrene oxide", "styrene oxide"], ["propylene oxide", "산화프로필렌"], ["allyl alcohol", "allyl alcohol"], ["crotonaldehyde", "crotonaldehyde"], ["mesityl oxide", "mesityl oxide"], ["furfural", "2-furaldehyde"], ["furfuryl alcohol", "furfuryl alcohol"], ["morpholine", "모폴린"], ["sulfanilamide", "sulfanilamide"], ["sulfanilic acid", "sulfanilic acid"], ["indigo", "인디고"], ["ethyl acetoacetate", "ethyl acetoacetate"], ["diethyl malonate", "diethyl malonate"], ["malonic acid", "말론산"], ["cyanoacetic acid", "cyanoacetic acid"], ["acetamide", "아세트아마이드"], ["formamide", "폼아마이드"], ["dimethylformamide", "다이메틸폼아마이드"], ["gallic acid", "갈산"], ["cinnamic acid", "신남산"], ["coumarin", "coumarin"], ["umbelliferone", "7-hydroxycoumarin"], ["butyl butyrate", "butyl butyrate"], ["ethyl butyrate", "ethyl butyrate"], ["pentyl acetate", "amyl acetate"], ["octyl acetate", "octyl acetate"], ["methyl methacrylate", "메타크릴산메틸"], ["acrylic acid", "아크릴산"], ["methacrylic acid", "메타크릴산"], ["vinyl acetate", "아세트산바이닐"], ["acrylonitrile", "아크릴로나이트릴"], ["styrene glycol", "styrene glycol"]];

const NO = [[/(^|[\s(])(tnt|rdx|hmx|petn|pentaerythritol tetranitrate|nitroglycerin|nitroglycerine|trinitrotoluene|cyclonite|tetryl|picric|lead azide|tatp|hmtd|astrolite)($|[\s),])/i, '폭발물'], [/티엔티|티앤티|트라이나이트로톨루엔|니트로글리세린|나이트로글리세린|피크르산|과산화아세톤/, '폭발물'], [/(^|[\s(])(sarin|soman|tabun|cyclosarin|vx|novichok|mustard gas|sulfur mustard|lewisite|phosgene oxime)($|[\s),])/i, '신경작용제·화학무기'], [/사린|소만|타분|브이엑스|겨자\s?가스|머스타드\s?가스|노비촉/, '신경작용제·화학무기'], [/(^|[\s(])(methamphetamine|amphetamine|mdma|fentanyl|carfentanil|heroin|diacetylmorphine|cocaine|lsd|lysergic|psilocybin|dmt|ketamine|mephedrone|cathinone|captagon|ghb|pcp|phencyclidine|nitazene|desomorphine|krokodil|flakka)($|[\s),])/i, '마약류'], [/메스암페타민|메트암페타민|필로폰|암페타민|엑스터시|엠디엠에이|펜타닐|카펜타닐|헤로인|코카인|필로폰|리세르그산\s?다이에틸아마이드|실로시빈|케타민|메페드론|합성\s?대마/, '마약류'], [/(^|[\s(])(ricin|abrin|botulinum|anthrax|saxitoxin|tetrodotoxin)($|[\s),])/i, '독소'], [/리신\s?독소|보툴리눔|탄저|테트로도톡신/, '독소'], [/(^|[\s(])(chlorine gas|hydrogen cyanide|cyanogen chloride|thermite|potassium cyanide|sodium cyanide|phosgene|white phosphorus)($|[\s),])/i, '위험 물질'], [/염소\s?가스|사이안화수소|청산가리|사이안화칼륨|사이안화나트륨|시안화칼륨|포스겐|황린|테르밋/, '위험 물질']];
export const blocked = t => NO.find(([r]) => r.test(' ' + String(t || '').trim() + ' '))?.[1] || '';
/* a name has to match a substance's own name, not merely look like it: a loose search once turned 'TNT' into an unrelated nitrile */
const norm = x => String(x || '').toLowerCase().replace(/[\s\-_,'()\[\]]/g, '');
const same = (a, b) => { a = norm(a); b = norm(b); return !!a && !!b && (a === b || (a.length > 3 && b.includes(a)) || (b.length > 3 && a.includes(b))); };
const named_ = (r, t) => same(r.name, t) || same(DB.ko(r.name), t) || (r.syn || []).some(x => same(x, t)) || norm(r.f) === norm(t);
const sub = async t => {
  await DB.load(); const q = String(t || '').trim();
  let r = DB.get(q.toLowerCase());
  if (!r) { const sp = DB.spot(q)[0]?.s; if (sp && named_(sp, q)) r = sp; }
  if (!r) r = DB.find(q, 6).find(x => named_(x, q));
  if (!r) throw new Error(`'${q}'${J(q, '을')} 앱의 물질 목록에서 정확히 찾지 못했어요. 이름이나 화학식을 그대로 써 주세요`);
  return r;
};

const nm = f => f.ko || f.smi, chem = s => s.replace(/(\d+)/g, (_, d) => [...d].map(c => '₀₁₂₃₄₅₆₇₈₉'[c]).join(''));
E.push({
  id: 'retro', f: SY, n: '합성 경로 찾기 (역합성)', d: '만들고 싶은 물질을 거꾸로 쪼개서, 살 수 있는 물질에서 시작하는 길을 찾아요', kw: '역합성 합성 경로 레트로 어떻게 만들어 제조',
  src: '교과서에 나오는 되짚기 규칙(에스터화, 아마이드, 윌리엄슨, 그리냐르, 프리델–크래프츠, 알돌, 환원과 산화 등)과 앱의 물질 목록',
  err: '실제로 해 본 경로가 아니라 규칙으로 찾은 길이에요. 수율, 보호기, 부반응, 입체는 들어 있지 않아요. 위험하거나 규제되는 물질은 경로를 만들지 않아요.', pr: 8,
  in: [txt('q', '만들 물질', '아스피린'), num('d', '거슬러 올라갈 단계', '', 3, 1, 4)],
  re: /역합성|합성\s?경로|어떻게\s?만들|만드는\s?법|합성법|제조법|어떻게\s?합성/,
  parse: t => ({ q: (t.match(/^(.+?)\s*(?:은|는|을|를|이|가)?\s*(?:어떻게|무엇으로)?\s*(?:합성|만들|제조)/) || [])[1]?.trim() || t.replace(/합성\s?경로|역합성|찾아줘|알려줘|어떻게|만드는\s?법|만들어|\?/g, '').trim() }),
  need: v => !!v.q,
  async run(v) {
    const nb = blocked(v.q);
    if (nb) return { big: ['이 물질은', '경로를 만들지 않아요', `${nb}에 해당해서, 만드는 방법은 알려 드릴 수 없어요.`], L: [['왜', '', '위험하거나 규제되는 물질이라 합성 경로를 내놓지 않아요.']], res: [['물질', v.q], ['분류', nb]], warn: ['안전과 법규 때문에 이 물질의 합성 경로는 다루지 않아요.'] };
    const r = await sub(v.q), R = await RT.plan(r.smi, Math.round(v.d), 4);
    if (R.bad) return { big: ['이 물질은', '경로를 만들지 않아요', `${R.bad}에 해당해서, 만드는 방법은 알려 드릴 수 없어요.`], L: [['왜', '', '위험하거나 규제되는 물질이라 합성 경로를 내놓지 않아요. 성질이나 위험성은 물질 화면에서 볼 수 있어요.']], res: [['물질', DB.ko(r.name) || r.name], ['분류', R.bad]], warn: ['안전과 법규 때문에 이 물질의 합성 경로는 다루지 않아요.'] };
    const K = DB.ko(r.name) || r.name;
    if (!R.routes.length) return { big: ['찾은 경로', '없어요', `${Math.round(v.d)}단계 안에서는 앱이 아는 반응으로 ${K}까지 가는 길을 못 찾았어요.`], L: [['되짚어 본 반응', '', '에스터화, 아마이드, 윌리엄슨 에터, 그리냐르, 프리델–크래프츠, 알돌, 나이트로화와 환원, 산화와 환원, 할로젠화, 탈수 17가지를 모두 시도했어요.'], ['해 볼 것', '', '단계를 늘리거나, 중간체(예: 산, 알코올, 할로젠화물)를 직접 넣어서 다시 물어보세요.']], res: [['물질', K], ['화학식', chem(r.f || '')], ['시도한 단계', Math.round(v.d)]], model: { smi: r.smi, cap: K } };
    const best = R.routes.reduce((a, b) => b.length < a.length ? b : a), steps = [...best].reverse();
    const L = [['목표', `${chem(r.f || '')}`, `${K}. 뒤에서부터 쪼개서 앱이 아는 물질까지 왔어요.`]];
    steps.forEach((s, i) => L.push([`${i + 1}단계 · ${s.rule}`, chem(`${s.from.map(nm).join(' + ')} → ${i === steps.length - 1 ? K : '중간체'}`), s.how]));
    L.push(['확인', '', `출발 물질 ${[...new Set(steps.flatMap(s => s.from.filter(f => f.have).map(nm)))].length}가지가 모두 앱의 물질 목록에 있어요.`]);
    const start = [...new Set(steps.flatMap(s => s.from.map(nm)))];
    /* the route drawn as boxes and arrows, so it can be read at a glance */
    const cv = document.createElement('canvas'); cv.className = 'chart mic';
    const rows = steps.map((s, i) => ({ from: s.from.map(nm).join(' + '), rule: s.rule, to: i === steps.length - 1 ? K : '중간체 ' + (i + 1) }));
    const HH = 40 + rows.length * 196;
    pic(cv, HH, (g, fz) => { const lt = document.documentElement.dataset.theme === 'light', ink = lt ? '#15181b' : '#e8eaec', mut = lt ? '#5b656c' : '#98a2a9', line = lt ? '#cfd4d8' : '#343a3f'; g.fillStyle = lt ? '#fff' : '#111315'; g.fillRect(0, 0, 640, HH);
      const cut = (t, n) => t.length > n ? t.slice(0, n - 1) + '…' : t;
      const box = (y, t, strong) => { g.strokeStyle = strong ? (lt ? '#2b6f92' : '#5cb3d6') : line; g.lineWidth = strong ? 2.4 : 1.6; g.beginPath(); g.roundRect(16, y, 608, 92, 18); g.stroke(); g.fillStyle = ink; g.font = `${strong ? '600 ' : ''}34px Plex, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(cut(t, 24), 320, y + 47); };
      rows.forEach((r, i) => { const y = 18 + i * 196; box(y, r.from); g.strokeStyle = mut; g.lineWidth = 2.4; g.beginPath(); g.moveTo(320, y + 96); g.lineTo(320, y + 132); g.stroke(); g.beginPath(); g.moveTo(310, y + 120); g.lineTo(320, y + 133); g.lineTo(330, y + 120); g.stroke(); g.fillStyle = mut; g.font = '28px Plex, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(cut(r.rule, 14), 344, y + 114); if (i === rows.length - 1) box(y + 140, r.to, 1); });
    });
    return {
      big: ['가장 짧은 길', `${steps.length}단계`, `${start.slice(0, 3).join(', ')}${start.length > 3 ? ' 등' : ''}에서 시작해요.`], L,
      res: [['물질', K], ['단계 수', `${steps.length}단계`], ['출발 물질', start.join(', ')], ['다른 경로', `${R.routes.length - 1}가지`]],
      sec: R.routes.length > 1 ? [{ h: '다른 경로', md: R.routes.filter(x => x !== best).map((x, i) => `${i + 1}. ` + [...x].reverse().map(s => `${s.rule} (${s.from.map(nm).join(' + ')})`).join(' → ')).join('\n') }] : [],
      figs: [['경로', { el: cv }]], model: { smi: r.smi, cap: K }, warn: ['규칙으로 찾은 길이에요. 실제로 할 때는 안전 자료와 문헌을 꼭 확인하세요.'], _n: steps.length, _s: start
    };
  },
  ex: () => T.flatMap(([e, k]) => [[`${k} 어떻게 만들어?`, { q: e, d: 3 }], [`${k} 합성 경로 찾아줘`, { q: e, d: 3 }], [`${k} 만드는 법 알려줘`, { q: e, d: 2 }]]),
  chk: [[{ q: 'aspirin', d: 3 }, r => r._n, 1, 0, '아스피린은 살리실산 + 아세트산 1단계'], [{ q: 'acetaminophen', d: 3 }, r => r._s.length, 2, 0, '아세트아미노펜은 4-아미노페놀 + 아세트산'], [{ q: 'aniline', d: 2 }, r => r._n, 1, 0, '아닐린은 나이트로벤젠 환원 1단계'], [{ q: 'cinnamaldehyde', d: 2 }, r => r._n, 1, 0, '신남알데하이드는 알돌 축합 1단계']]
});
