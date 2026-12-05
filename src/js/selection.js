// Seleção de bloco: barra à esquerda, realce, navegação e o bloco "sob o mouse".
import {scroller, selBar, hoverBar, tint} from './dom.js';
import {D, EASE_OUT} from './prefs.js';
import {state} from './state.js';
import {rangeOf, pathOf, rel, stageY, ensureVisible, findByLine, siblingsOf, firstVisible} from './blocks.js';
import {prefetchEditor} from './editor.js';
import {updateHints} from './ui.js';

export function place(node, el, opts = {}) {
  if (!el || !el.isConnected) { node.classList.remove('on'); return; }
  let {top, height} = rel(el);
  if (height < 18) { top -= (18 - height) / 2; height = 18; }
  const appearing = !node.classList.contains('on');
  if (appearing || opts.snap) node.classList.add('snap');
  node.style.top = top + 'px'; node.style.height = height + 'px';
  if (appearing || opts.snap) { node.offsetWidth; node.classList.remove('snap'); }
  if (appearing) {
    node.classList.add('on');
    if (node === selBar && D(1)) node.animate([{transform:'scaleY(.2)', opacity:0}, {transform:'none', opacity:1}], {duration:D(320), easing:EASE_OUT});
  }
}
export function select(el, opts = {}) {
  const prev = state.sel;
  state.sel = el && el.isConnected ? el : null;
  // ao desselecionar (Esc, clique fora), guarda onde estava: a próxima tecla de navegação volta para lá
  if (state.sel) state.lastSel = null;
  else if (prev && prev.isConnected) state.lastSel = {el:prev, line:rangeOf(prev)[0], tag:prev.tagName, depth:pathOf(prev).length - 1};
  if (state.sel) prefetchEditor();
  place(selBar, state.sel, opts); place(tint, state.sel, opts);
  if (state.hover === state.sel) place(hoverBar, null);
  if (state.sel && opts.scroll !== false) { const r = rel(state.sel); ensureVisible(r.top, r.top + r.height); }
  updateHints();
}
export function bump(dir) { // "batida" quando não há para onde ir
  const [x, y] = {down:[0,5], up:[0,-5], right:[5,0], left:[-5,0]}[dir];
  if (!D(1) || !state.sel) return;
  for (const n of [selBar, tint]) n.animate([{transform:'none'}, {transform:`translate(${x}px,${y}px)`}, {transform:'none'}], {duration:D(260), easing:'ease-out'});
}
/** Bloco que um clique em t seleciona: desce um nível dentro da seleção atual, senão o bloco de topo. */
export function candidate(t) {
  const path = pathOf(t);
  if (!path.length) return null;
  const sel = state.sel;
  if (sel && sel.isConnected) {
    const i = path.indexOf(sel);
    if (i >= 0) return path[i + 1] || sel;
    const sp = pathOf(sel);
    if (path[0] === sp[0]) return path[Math.min(sp.length - 1, path.length - 1)];
  }
  return path[0];
}
export function resumeSel() { // a seleção guardada, se ainda existe e está na tela
  const m = state.lastSel;
  state.lastSel = null;
  if (!m) return null;
  const el = m.el.isConnected ? m.el : findByLine(m.line, m.tag, m.depth);
  if (!el) return null;
  const r = rel(el), vt = scroller.scrollTop - stageY();
  return r.top < vt + scroller.clientHeight && r.top + r.height > vt ? el : null;
}
export function move(dir) {
  const sel = state.sel;
  if (!sel || !sel.isConnected) return select(firstVisible());
  const sibs = siblingsOf(sel), n = sibs[sibs.indexOf(sel) + dir];
  n ? select(n) : bump(dir > 0 ? 'down' : 'up');
}
