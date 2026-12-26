// The calculation notebook: numbered lines of working, with the running line highlighted.
import { h } from './ui.js'; import { eqDom } from './eq.js';
export const lineDom = (l, i, now) => h('div', { className: 'ln' + (now ? ' now' : '') + (l.bad ? ' bad' : '') }, h('i', {}, String(i + 1)), h('div', {}, h('h4', {}, l.t), l.eq ? eqDom(l.eq) : null, l.s ? h('p', {}, l.s) : null));
export const bigDom = b => h('div', { className: 'big' + (b.k === 'pH' || /^[−\d.]/.test(b.v) && b.v.length < 14 ? '' : ' t') }, h('span', {}, b.k), h('b', {}, b.v), b.s ? h('p', { className: 'm' }, b.s) : null);
