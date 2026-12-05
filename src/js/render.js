// Aplicar uma fonte nova: diff por bloco + FLIP (só os blocos que mudaram são trocados), desfazer/refazer.
import {doc, under, ghosts, scroller} from './dom.js';
import {D, EASE_OUT, EASE_IN} from './prefs.js';
import {state, find} from './state.js';
import {renderHtml} from './markdown.js';
import {sigOf, rangeOf, topBlocks, findByLine, rel} from './blocks.js';
import {select, bump} from './selection.js';
import {scheduleFind} from './find.js';
import {updateDirty} from './files.js';
import {toast} from './ui.js';

function copyLines(o, n) {
  o.setAttribute('data-l', n.getAttribute('data-l'));
  const a = o.querySelectorAll('[data-l]'), b = n.querySelectorAll('[data-l]');
  for (let i = 0; i < a.length && i < b.length; i++) a[i].setAttribute('data-l', b[i].getAttribute('data-l'));
}
function ghost(n) {
  const r = rel(n), g = n.cloneNode(true);
  g.classList.remove('focus');
  g.style.cssText = `position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;margin:0;pointer-events:none`;
  ghosts.appendChild(g);
  const a = g.animate([{opacity:getComputedStyle(n).opacity}, {opacity:0}], {duration:D(200), easing:EASE_IN, fill:'forwards'});
  a.finished.then(() => g.remove(), () => g.remove());
}

/* Bibliotecas sob demanda: só ocupam memória quando são usadas. */
export function loadScript(src) {
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = () => rej(new Error(src));
    document.head.appendChild(s);
  });
}
let hljsPromise = null;
export function ensureHljs(src) { // highlight.js só se o documento tiver bloco de código com linguagem
  if (window.hljs || hljsPromise || !/^\s*(`{3,}|~{3,})\s*[\w+#-]/m.test(src)) return;
  hljsPromise = loadScript('vendor/highlight.min.js').then(() => {
    if (state.editing) state.rehighlight = true; else rerender();
  }, () => {});
}
export function rerender() { // renderiza de novo a mesma fonte; o diff troca só os blocos que mudaram
  const sel = state.sel, line = sel && sel.isConnected ? rangeOf(sel)[0] : null, tag = sel && sel.tagName;
  applySource(state.src);
  if (sel && !sel.isConnected) select(line == null ? null : findByLine(line, tag), {scroll:false});
}

/** Troca o documento pela fonte src. opts: crossfade (anima a troca), afterSwap (chamado antes das medições). */
export function applySource(src, opts = {}) {
  ensureHljs(src);
  const old = topBlocks(), before = new Map();
  for (const b of old) before.set(b, b.getBoundingClientRect().top);
  const neu = [...renderHtml(src).children];
  for (const n of neu) n._sig = sigOf(n);
  const min = Math.min(old.length, neu.length);
  let p = 0; while (p < min && old[p]._sig === neu[p]._sig) p++;
  let q = 0; while (q < min - p && old[old.length-1-q]._sig === neu[neu.length-1-q]._sig) q++;
  const removed = old.slice(p, old.length - q), added = neu.slice(p, neu.length - q);
  const fade = opts.crossfade && D(1);
  if (fade) removed.forEach(ghost);
  const anchor = q ? old[old.length - q] : null;
  for (const n of added) doc.insertBefore(n, anchor);
  for (const n of removed) { n.getAnimations().forEach(a => a.cancel()); n.remove(); }
  for (let i = 0; i < p; i++) copyLines(old[i], neu[i]);
  for (let i = 0; i < q; i++) copyLines(old[old.length-1-i], neu[neu.length-1-i]);
  state.src = src;
  if (opts.afterSwap) opts.afterSwap();
  const vt = scroller.getBoundingClientRect().top, vh = scroller.clientHeight;
  for (const b of [...old.slice(0, p), ...old.slice(old.length - q)]) {
    const was = before.get(b);
    b.getAnimations().forEach(a => a.cancel());
    const now = b.getBoundingClientRect().top, dy = was - now;
    if (Math.abs(dy) < .5 || !D(1)) continue;
    if (Math.max(was, now) < vt - 300 || Math.min(was, now) > vt + vh + 300) continue;
    b.animate([{transform:`translateY(${dy}px)`}, {transform:'none'}], {duration:D(340), easing:EASE_OUT});
  }
  if (fade) for (const n of added)
    n.animate([{opacity:0, transform:'translateY(4px)'}, {opacity:1, transform:'none'}], {duration:D(280), delay:D(60), easing:EASE_OUT, fill:'backwards'});
  if (find.open) scheduleFind('keep', 120);
  return {added, removed};
}
export function flash(nodes, delay = 0) { // brilho nos blocos que mudaram
  if (!D(1)) return;
  for (const n of nodes) {
    if (!n.isConnected) continue;
    const r = rel(n), f = document.createElement('div');
    f.className = 'flash';
    f.style.top = (r.top - 5) + 'px'; f.style.height = (r.height + 10) + 'px';
    under.appendChild(f);
    f.animate([{opacity:0}, {opacity:1, offset:.18}, {opacity:0}], {duration:D(1100), delay:D(delay), easing:'ease-out'})
      .finished.then(() => f.remove(), () => f.remove());
  }
}
/** applySource que entra no histórico (Ctrl+Z). null se nada mudou. */
export function commitSource(src, opts = {}) {
  if (src === state.src) return null;
  state.undo.push(state.src); state.redo.length = 0;
  const res = applySource(src, opts);
  updateDirty();
  return res;
}
export const undo = () => historyStep(state.undo, state.redo);
export const redo = () => historyStep(state.redo, state.undo);
function historyStep(from, to) {
  if (!from.length) { bump('up'); toast(from === state.undo ? 'Nada para desfazer' : 'Nada para refazer'); return; }
  const line = state.sel && state.sel.isConnected ? rangeOf(state.sel)[0] : 0;
  to.push(state.src);
  const res = applySource(from.pop(), {crossfade:true});
  const target = res.added[0] || findByLine(line);
  select(target);
  flash(res.added, 60);
  updateDirty();
}
