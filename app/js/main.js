// Core Labs: splash, the four tabs, and the pages that open from them.
import { $, h, btn, store } from './ui.js';
import * as I18N from './i18n.js';
const D = document.body, svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, panel = $('#panel');
export const ICON = { chat: 'M4 5h16v11H10l-4 4v-4H4z', mats: 'M9 3h6M10 3v6L4.5 19a1.500 1.500 0 0 0 1.400 2h12.200a1.500 1.500 0 0 0 1.400-2L14 9V3M7.500 15h9', tools: 'M4 6h16M4 12h16M4 18h16M8 4v4M16 10v4M11 16v4', log: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7' };
/* id: [title, module, tab it belongs to, dock the 3D view above] */
export const PAGES = { chat: ['Core Labs', 'chat', 'chat'], mats: ['물질', 'mats', 'mats'], tools: ['도구', 'toolbox', 'tools'], log: ['기록', 'records', 'log'], help: ['주문 가이드', 'help', 'log'], solution: ['용액 계산기', 'solution', 'tools'], atoms: ['원자로 분자 만들기', 'atoms', 'tools', 1], molecule: ['분자 계산', 'molecule', 'tools', 1], react: ['반응 예측', 'react', 'tools', 1], orbital: ['원자 오비탈', 'orbital', 'tools', 1], elements: ['주기율표', 'elements', 'tools'], crystal: ['결정과 X선 회절', 'crystal', 'tools', 1], dynamics: ['금속·기체 분자동역학', 'dynamics', 'tools', 2], own: ['내 측정 데이터', 'own', 'tools'], ashby: ['재료 선택 (Ashby)', 'ashby', 'tools'], instr: ['기기분석', 'instruments', 'tools'], lab: ['실험', 'lab', 'tools'] };
const nav = $('nav'), NB = {}; [['chat', '실험'], ['mats', '물질'], ['tools', '도구'], ['log', '기록']].forEach(([id, t]) => { const b = h('button', { type: 'button', on: { click: () => { location.hash === '#' + id ? go(id) : location.hash = id; } } }); b.innerHTML = svg(ICON[id]); b.append(t); nav.append(b); NB[id] = b; });
const cache = {}; let seq = 0, stage = null, chat = null, page = null; const home = $('#dock');
export const title = t => { $('#where').textContent = t; }, act = (t, f) => { const b = $('#act'); b.textContent = t || ''; b.hidden = !t; b.onclick = f || null; };
export async function go(hash) { const [id0, ...rest] = decodeURIComponent(hash).split('/'), id = PAGES[id0] ? id0 : 'chat', [t, mod, tab, dock] = PAGES[id], my = ++seq, arg = rest.join('/'); for (const k in NB) NB[k].setAttribute('aria-current', k === tab ? 'page' : 'false'); title(t); act(''); $('#hist').hidden = true; $('#menu').hidden = false; $('#bk').hidden = Object.hasOwn(NB, id) && !arg; D.dataset.tab = id;
  try { stage ||= await import('./stage.js'); const L = cache[mod] ||= { ...(await import(`./${mod}.js`)) }; if (my !== seq) return; if (page && page !== L) page.close?.(); page = L; if (id === 'chat') chat = L; if (id !== 'chat' || arg || !stage.el.isConnected) home.append(stage.el); $('#hud').replaceChildren(); $('#ash')?.remove(); if (dock) { home.append(stage.el); D.dataset.dock = dock > 1 ? 'tall' : '1'; } else { if (id !== 'chat') home.append(stage.el); delete D.dataset.dock; } const el = L.box ||= h('div', { className: 'pane' }); panel.replaceChildren(el); panel.scrollTop = 0; await L.open(el, stage, arg); }
  catch (e) { console.error(e); panel.replaceChildren(h('p', { className: 'w' }, '이 화면을 열지 못했어요: ' + e.message), btn('다시 열기', () => go(hash))); } }
$('#menu').addEventListener('click', () => import('./drawer.js').then(m => m.show()));
$('#bk').innerHTML = svg('M15 5l-7 7 7 7'); $('#bk').addEventListener('click', () => { if (history.length > 1) history.back(); else location.hash = 'chat'; });
addEventListener('hashchange', () => go(location.hash.slice(1)));
const wait = new Promise(r => setTimeout(r, 1100));
(async () => { await I18N.load(); I18N.hookCanvas(); I18N.watch(document.body); await go(location.hash.slice(1) || 'chat'); await wait; $('#splash')?.classList.add('off'); setTimeout(() => $('#splash')?.remove(), 500); setTimeout(() => import('./chemdb.js').then(async D => { await D.load(); await D.elements(); await D.ocl(); }).catch(() => {}), 900);
})();
if (window.CORE_BRIDGE) import('./bridge.js').then(m => m.start(async () => { if (D.dataset.tab !== 'chat') { location.hash = 'chat'; await go('chat'); } return chat; }));
