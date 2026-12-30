// Only in the Android app: saving, copying, the back key and the colour of the system bars.
(() => { const A = window.CoreApp; if (!A) return; window.SpeechRecognition = window.webkitSpeechRecognition = undefined;
  const b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = no; r.readAsDataURL(b); });
  window.claude = { use: async n => n === 'downloads' ? { save: async ({ filename, data }) => { const b = data instanceof Blob ? data : new Blob([data]), e = A.save(filename, b.type || 'application/octet-stream', await b64(b)); if (e) throw new Error(e); } } : null };
  try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => A.copy(String(t)) }, configurable: true }); } catch { }
  /* back: close an open sheet, then the page before, and at the first page let the phone put the app away */
  window.CoreBack = () => { const s = [...document.querySelectorAll('.veil:not(.off) .sheet')].pop(); if (s) { const x = s.querySelector('[aria-label="닫기"]'); x ? x.click() : s.close ? s.close() : s.remove(); return true; } if (location.hash.length > 1 && location.hash !== '#chat') { history.length > 1 ? history.back() : location.hash = 'chat'; return true; } return false; };
  const bar = () => { const c = (getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g) || [0, 0, 0]).map(Number); A.bars((255 << 24 | c[0] << 16 | c[1] << 8 | c[2]) | 0, c[0] + c[1] + c[2] > 382); };
  addEventListener('DOMContentLoaded', () => { bar(); new MutationObserver(() => requestAnimationFrame(bar)).observe(document.body, { attributes: true }); new MutationObserver(() => requestAnimationFrame(bar)).observe(document.documentElement, { attributes: true }); });
})();
