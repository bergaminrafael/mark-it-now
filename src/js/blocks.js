// Árvore de blocos do documento (pelos data-l) e geometria/rolagem.
import {doc, stage, scroller} from './dom.js';
import {D} from './prefs.js';

const TRANSPARENT = new Set(['THEAD','TBODY']);

export const sigOf = n => n.outerHTML.replace(/ data-l="\d+:\d+"/g, '');
export const rangeOf = el => el.dataset.l.split(':').map(Number);
export const topBlocks = () => [...doc.children].filter(n => n.hasAttribute('data-l'));
export const topOf = el => { while (el && el.parentElement !== doc) el = el.parentElement; return el; };
function dataParent(n) {
  for (let p = n.parentElement; p && p !== doc; p = p.parentElement)
    if (p.hasAttribute('data-l') && !TRANSPARENT.has(p.tagName)) return p;
  return null;
}
export function isSelectable(n) {
  if (!n || n.nodeType !== 1 || !n.hasAttribute('data-l') || TRANSPARENT.has(n.tagName) || !doc.contains(n)) return false;
  if (n.parentElement === doc) return true;
  const p = dataParent(n);
  return !p || p.dataset.l !== n.dataset.l || n.tagName === 'LI';
}
export function parentSelectable(el) {
  for (let p = dataParent(el); p; p = dataParent(p)) if (isSelectable(p)) return p;
  return null;
}
export function childrenOf(el) {
  const out = [];
  const walk = n => { for (const c of n.children) { if (isSelectable(c)) out.push(c); else walk(c); } };
  walk(el);
  return out;
}
export const siblingsOf = el => { const p = parentSelectable(el); return p ? childrenOf(p) : topBlocks(); };
export function pathOf(t) {
  const chain = [];
  for (let n = t; n && n !== doc; n = n.parentElement) if (isSelectable(n)) chain.unshift(n);
  return doc.contains(t) ? chain : [];
}
export function selectableFor(el) {
  for (let n = el; n && n !== doc; n = n.parentElement) if (isSelectable(n)) return n;
  return null;
}
/** O bloco selecionável que começa na linha s (preferindo a mesma tag e profundidade), ou o bloco de topo que a contém. */
export function findByLine(s, tag, depth) {
  const cands = [...doc.querySelectorAll(`[data-l^="${s}:"]`)].filter(isSelectable);
  if (cands.length) {
    const same = cands.filter(c => c.tagName === tag), pool = same.length ? same : cands;
    let best = pool[0], bd = Infinity;
    for (const c of pool) { const d = Math.abs(pathOf(c).length - 1 - (depth || 0)); if (d < bd) { bd = d; best = c; } }
    return best;
  }
  for (const b of topBlocks()) { const [a, z] = rangeOf(b); if (s >= a && s < z) return b; }
  return null;
}

/* ---------------- geometria ---------------- */
export function rel(el) { // posição de layout relativa ao stage (ignora transforms das animações)
  let top = 0, left = 0, n = el;
  while (n && n !== stage) { top += n.offsetTop; left += n.offsetLeft; n = n.offsetParent; }
  return {top, left, width: el.offsetWidth, height: el.offsetHeight};
}
export const stageY = () => stage.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
export function firstVisible() {
  const vt = scroller.scrollTop - stageY(), bs = topBlocks();
  return bs.find(b => { const r = rel(b); return r.top + r.height > vt + 8; }) || bs[0] || null;
}
let scrollAnim = 0;
export function scrollToY(y) {
  y = Math.max(0, Math.min(y, scroller.scrollHeight - scroller.clientHeight));
  const from = scroller.scrollTop;
  cancelAnimationFrame(scrollAnim); scrollAnim = 0;
  if (Math.abs(y - from) < 1) return;
  const dur = D(340);
  if (!dur) { scroller.scrollTop = y; return; }
  const t0 = performance.now();
  const step = now => {
    const t = Math.min(1, (now - t0) / dur), k = 1 - Math.pow(1 - t, 4);
    scroller.scrollTop = from + (y - from) * k;
    scrollAnim = t < 1 ? requestAnimationFrame(step) : 0;
  };
  scrollAnim = requestAnimationFrame(step);
}
scroller.addEventListener('wheel', () => { cancelAnimationFrame(scrollAnim); scrollAnim = 0; }, {passive:true});
export function ensureVisible(top, bottom, margin = 56) {
  const sy = stageY(), vt = scroller.scrollTop, vh = scroller.clientHeight, a = sy + top, b = sy + bottom;
  if (b - a + 2 * margin > vh) { if (a - margin < vt || a > vt + vh - margin) scrollToY(a - margin); }
  else if (a - margin < vt) scrollToY(a - margin);
  else if (b + margin > vt + vh) scrollToY(b + margin - vh);
}
