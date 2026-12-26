/* English and Korean side by side.
   The app's own text is written in Korean in the code. For English the rendered text is swapped
   through a dictionary: an exact hit first, then a pattern where the numbers and the Latin words
   (substance names, formulas, units) are holes, so "물 20 g" and "에탄올 5 g" share one entry. */
import { store } from './ui.js';
const HOLE_N = '\u0001', HOLE_S = '\u0002';
const RE = /[+\-\u2212]?\d+(?:[.,]\d+)?|[\u2070\u00b9\u00b2\u00b3\u2074-\u2079\u207a\u207b]+|[A-Za-z][A-Za-z0-9\u2080-\u2089\u00b0\-]*/g;
const NUM = /[+\-\u2212]?\d+(?:[.,]\d+)?|[\u2070\u00b9\u00b2\u00b3\u2074-\u2079\u207a\u207b]+/g;
let D = { x: {}, t: {}, t2: {}, t3: {}, nm: {}, kw: {}, rnm: {} }, L = store.get('lang', 'en'), ready = false, miss = new Map();

export const lang = () => L;
export const isEn = () => L === 'en';
export async function load() { if (ready || L !== 'en') return; D = await fetch('data/en.json').then(r => r.json()).catch(() => ({ x: {}, t: {}, t2: {}, t3: {}, nm: {}, kw: {}, rnm: {} })); ready = true; buildNameRe(); }
function buildNameRe() {
  const ks = Object.keys(D.nm || {}).filter(s => s.length > 1);
  if (!ks.length || !Object.keys(D.t3 || {}).length) return;
  ks.sort((a, b) => b.length - a.length);
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  NRE = new RegExp('(?<![\uac00-\ud7a3])(?:' + ks.map(esc).join('|') + ')|' + RE.source, 'g');
  WRE = new RegExp('(?<![\uac00-\ud7a3])(?:' + ks.map(esc).join('|') + ')', 'g');
  const all = Object.keys(D.nm || {}).sort((a, b) => b.length - a.length);
  WRE1 = new RegExp('(?<![\uac00-\ud7a3])(?:' + all.map(esc).join('|') + ')', 'g');
}
export function setLang(v) { L = v; store.set('lang', v); location.reload(); }

const key = s => { const a = []; const k = s.replace(RE, m => { a.push(m); return /[A-Za-z]/.test(m[0]) ? HOLE_S : HOLE_N; }); return [k, a]; };
const keyN = s => { const a = []; const k = s.replace(NUM, m => { a.push(m); return HOLE_N; }); return [k, a]; };
const fill = (t, a) => { let i = 0; return t.replace(/[\u0001\u0002]/g, () => a[i++] ?? ''); };
const fill2 = (t, a) => t.replace(/\u0001(.)/g, (_, c) => a[c.charCodeAt(0) - 48] ?? '');

/* one string, Korean in, English out when the dictionary knows it */
function tr0(t, dep) {
  const hit = D.x[t];
  if (hit !== undefined) return hit;
  const [kn, an] = keyN(t);
  const tn = D.t[kn];
  if (tn) return fill(tn, an);
  const [k, a] = key(t);
  const tp = D.t2[k];
  if (tp) return fill2(tp, a);
  const t3 = nameTry(t);
  if (t3 !== null) return t3;
  const sf = sfxTry(t);
  if (sf !== null) return sf;
  return ruleTry(t, dep);
}

export function tr(s) {
  if (L !== 'en' || !s) return s;
  s = String(s);
  if (!/[\uac00-\ud7a3]/.test(s)) return s;
  const hit = D.x[s];
  if (hit !== undefined) return hit;
  const t = s.trim();
  const r = tr0(t, 0);
  if (r !== null) return s.replace(t, r);
  if (t.includes('\n')) {
    const parts = t.split('\n'), done = parts.map(p => (p.trim() && /[\uac00-\ud7a3]/.test(p)) ? tr0(p.trim(), 0) : p);
    if (done.every(x => x !== null)) return s.replace(t, done.map((x, i) => parts[i].replace(parts[i].trim(), x)).join('\n'));
  }
  if (!miss.has(t)) miss.set(t, 0);
  miss.set(t, miss.get(t) + 1);
  return s;
}
function sfxTry(t) {
  const S = D.sfx || {};
  for (const k in S) {
    if (!t.endsWith(k)) continue;
    const head = t.slice(0, t.length - k.length);
    if (/[\uac00-\ud7a3]/.test(head)) continue;
    return S[k].replace('{h}', head.trim());
  }
  return null;
}
let WRE = null, WRE1 = null;
const HAN = /[\uac00-\ud7a3]/;
/* a name is lowered mid-sentence only when its first word is an ordinary word, so Laves C14, T (τ, …) and Al₁₃Fe₄ keep their capitals */
const lcFirst = v => /^[A-Z][a-z]{2,}(?:-[a-z]+)*(?:\s|$)/.test(v) && !/[0-9₀-₉]/.test(v) ? v.charAt(0).toLowerCase() + v.slice(1) : v;

function ruleTry(t, dep = 0) {
  if (!WRE) return null;
  const grp = x => {
    const e = D.nm[x];
    if (e !== undefined) return e;
    let w = x.replace(WRE, m => D.nm[m] ?? m);
    if (HAN.test(w) && WRE1) w = x.replace(WRE1, m => D.nm[m] ?? m);
    if (!HAN.test(w)) return w;
    if (dep < 4) {
      const inner = tr0(x, dep + 1);
      if (inner !== null && !HAN.test(inner)) return inner;
    }
    return null;
  };
  for (const [p, r] of D.rx || []) {
    const m = t.match(new RegExp(p));
    if (!m) continue;
    let ok = true;
    const out = r.replace(/\$(l?)(\d)/g, (_, lo, i) => {
      const v = grp(m[+i] ?? '');
      if (v === null) { ok = false; return ''; }
      return lo ? lcFirst(v) : v;
    });
    if (ok && !HAN.test(out)) return out;
  }
  const w = t.replace(WRE, m => D.nm[m] ?? m);
  return HAN.test(w) ? null : w;
}
let NRE = null;
function nameTry(t) {
  if (!D.t3 || !NRE) return null;
  const a = [];
  const k = t.replace(NRE, m => { a.push(m); return /[\uac00-\ud7a3]/.test(m[0]) ? '\u0003' : (/[A-Za-z]/.test(m[0]) ? '\u0002' : '\u0001'); });
  const tp = D.t3[k];
  if (!tp) return null;
  return tp.replace(/[\u0001\u0004\u0005](.)/g, (_, c) => {
    const v = a[c.charCodeAt(0) - 48] ?? '';
    const e = D.nm[v];
    if (e === undefined) return v;
    return _[0] === '\u0005' ? e.charAt(0).toLowerCase() + e.slice(1) : e;
  });
}
export const misses = () => [...miss.entries()].sort((a, b) => b[1] - a[1]);

/* the whole screen, after it is drawn */
const ATTR = ['aria-label', 'placeholder', 'title', 'alt'];
export function node(n) {
  if (L !== 'en' || !n) return;
  if (n.nodeType === 3) { const v = tr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; return; }
  if (n.nodeType !== 1) return;
  if (n.dataset?.noTr !== undefined) return;
  const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
  const L2 = []; for (let x = w.nextNode(); x; x = w.nextNode()) L2.push(x);
  for (const x of L2) { const v = tr(x.nodeValue); if (v !== x.nodeValue) x.nodeValue = v; }
  for (const el of [n, ...n.querySelectorAll('*')]) {
    if (el.nodeType !== 1) continue;
    for (const a of ATTR) { const v = el.getAttribute?.(a); if (v) { const t2 = tr(v); if (t2 !== v) el.setAttribute(a, t2); } }
  }
}
let obs = null;
export function watch(root = document.body) {
  if (L !== 'en' || obs) return;
  node(root);
  obs = new MutationObserver(ms => { for (const m of ms) { for (const n2 of m.addedNodes) node(n2); if (m.type === 'characterData') node(m.target); } });
  obs.observe(root, { childList: true, subtree: true, characterData: true });
}

/* canvas lettering: charts and pictures draw their own text, so hook it once */
let hooked = 0;
export function hookCanvas() {
  if (L !== 'en' || hooked || typeof CanvasRenderingContext2D === 'undefined') return;
  hooked = 1;
  for (const k of ['fillText', 'strokeText']) {
    const f = CanvasRenderingContext2D.prototype[k];
    CanvasRenderingContext2D.prototype[k] = function (t, ...r) { return f.call(this, typeof t === 'string' ? tr(t) : t, ...r); };
  }
  const m = CanvasRenderingContext2D.prototype.measureText;
  CanvasRenderingContext2D.prototype.measureText = function (t) { return m.call(this, typeof t === 'string' ? tr(t) : t); };
}


/* an English order, turned into the Korean the parser reads */
let KRE = null;
function buildKoRe() {
  const ks = [...Object.keys(D.kw || {}), ...Object.keys(D.rnm || {})];
  if (!ks.length) return;
  ks.sort((a, b) => b.length - a.length);
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  KRE = new RegExp('(?<![A-Za-z])(?:' + ks.map(esc).join('|') + ')(?![A-Za-z])', 'gi');
}
export function koish(s) {
  if (!s) return s;
  if (!KRE) buildKoRe();
  if (!KRE) return s;
  const low = s.trim().toLowerCase();
  for (const [p, r] of D.inrx || []) {
    const m = low.match(new RegExp(p));
    if (m) { s = r.replace(/\$(\d)/g, (_, i) => m[+i] ?? ''); break; }
  }
  let out = s.replace(KRE, m => { const k = m.toLowerCase(); return D.kw[k] ?? D.rnm[k] ?? m; });
  out = out.replace(/(\d(?:[.,]\d+)?)\s*°\s*C\b/g, '$1도').replace(/(\d(?:[.,]\d+)?)\s*도/g, '$1도');
  return out;
}
