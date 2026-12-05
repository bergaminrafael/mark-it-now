// Mouse e teclado sobre o documento.
import {app, scroller, doc, editor, hoverBar, menu, btnMenu, alertBox, backdrop} from './dom.js';
import {D} from './prefs.js';
import {state} from './state.js';
import {rangeOf, topBlocks, findByLine, childrenOf, parentSelectable, siblingsOf} from './blocks.js';
import {place, select, bump, candidate, resumeSel, move} from './selection.js';
import {commitSource, undo, redo} from './render.js';
import {openEditor, closeEditor} from './editor.js';
import {findKey} from './find.js';
import {openFile, save} from './files.js';
import {followLink, goBack, canGoBack} from './links.js';
import {closeMenu, toggleMenu} from './menu.js';
import {toast, poke, openDialog, closeDialog, dialogOpen, answerAlert} from './ui.js';

function toggleTask(li) { // [ ] ↔ [x] no markdown
  const [s] = rangeOf(li);
  const lines = state.src.split('\n');
  lines[s] = lines[s].replace(/\[( |x|X)\]/, m => m === '[ ]' ? '[x]' : '[ ]');
  commitSource(lines.join('\n'));
  const n = findByLine(s, 'LI', 0);
  if (n) {
    select(n, {scroll:false});
    const box = n.querySelector(':scope > .task, :scope > p > .task');
    if (box && D(1)) box.classList.add('pop');
  }
}

/* ---------------- mouse ---------------- */
let hoverRaf = 0;
doc.addEventListener('pointermove', e => {
  if (state.editing || hoverRaf) return;
  const t = e.target;
  hoverRaf = requestAnimationFrame(() => {
    hoverRaf = 0;
    const c = candidate(t);
    if (c === state.hover) return;
    state.hover = c;
    place(hoverBar, c && c !== state.sel ? c : null);
  });
});
doc.addEventListener('pointerleave', () => { state.hover = null; place(hoverBar, null); });
doc.addEventListener('click', e => {
  const a = e.target.closest('a');
  if (a) {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) { followLink(a.getAttribute('href') || ''); return; }
    toast('Ctrl+clique abre o link');
  }
  const box = e.target.closest('.task');
  if (box && !state.editing) { toggleTask(box.closest('li[data-l]')); return; }
  if (state.editing) return;
  if (e.detail >= 2) { if (state.sel) openEditor(state.sel); return; }
  if (!getSelection().isCollapsed) return;
  const c = candidate(e.target);
  if (c) { select(c, {scroll:false}); state.hover = null; place(hoverBar, null); }
});
scroller.addEventListener('click', e => { if (!doc.contains(e.target) && !editor.contains(e.target) && !state.editing) select(null); });
document.addEventListener('pointerdown', e => {
  if (state.editing && !editor.contains(e.target)) closeEditor();
  if (!menu.hidden && !menu.contains(e.target) && !btnMenu.contains(e.target)) closeMenu();
}, true);
scroller.addEventListener('scroll', () => app.classList.toggle('scrolled', scroller.scrollTop > 2), {passive:true});

/* ---------------- teclado ---------------- */
document.addEventListener('keydown', e => {
  poke();
  if (e.defaultPrevented) return; // já tratada (ex.: Esc no CodeMirror fecha o editor; não pode desselecionar também)
  const key = e.key, mod = e.ctrlKey || e.metaKey;
  if (dialogOpen(alertBox)) { if (key === 'Escape') { e.preventDefault(); answerAlert('cancel'); } return; }
  if (dialogOpen(backdrop)) { if (key === 'Escape' || key === '?') { e.preventDefault(); closeDialog(); } return; }
  if (!menu.hidden && (key === 'Escape' || key === 'F10')) { e.preventDefault(); closeMenu(); btnMenu.focus(); return; }
  if (findKey(e, mod)) return;
  if (state.editing) { // dentro do editor, o CodeMirror cuida das teclas (Esc e Ctrl+Enter aplicam)
    if (!editor.contains(e.target) && key === 'Escape') { e.preventDefault(); closeEditor(); }
    return;
  }
  if (mod && !e.altKey) {
    const k = key.toLowerCase();
    if (k === 'o') { e.preventDefault(); openFile(); }
    else if (k === 's') { e.preventDefault(); save(); }
    else if (e.target.closest && e.target.closest('input, textarea')) return; // desfazer nativo dentro dos campos
    else if (k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
    else if (k === 'y') { e.preventDefault(); redo(); }
    return;
  }
  if (e.altKey && !mod && key === 'ArrowLeft') { if (canGoBack()) { e.preventDefault(); goBack(); } return; }
  if (e.altKey) return;
  if (key === 'F10') { e.preventDefault(); toggleMenu(); return; }
  if (e.target.closest && e.target.closest('.popover, .find, input, textarea')) return;
  const sel = state.sel && state.sel.isConnected ? state.sel : null;
  if (!sel && /^(Arrow(Up|Down|Left|Right)|[jkhl]|Enter)$/.test(key)) {
    const r = resumeSel();
    if (r) { e.preventDefault(); select(r); return; }
  }
  switch (key) {
    case 'ArrowDown': case 'j': move(1); break;
    case 'ArrowUp': case 'k': move(-1); break;
    case 'ArrowRight': case 'l': {
      if (!sel) { move(1); break; }
      const kids = childrenOf(sel);
      kids.length ? select(kids[0]) : bump('right');
      break;
    }
    case 'ArrowLeft': case 'h': {
      if (!sel) break;
      const p = parentSelectable(sel);
      p ? select(p) : bump('left');
      break;
    }
    case 'Home': case 'g': { const s = sel ? siblingsOf(sel) : topBlocks(); select(s[0]); break; }
    case 'End': case 'G': { const s = sel ? siblingsOf(sel) : topBlocks(); select(s[s.length - 1]); break; }
    case 'Enter': sel ? openEditor(sel) : move(1); break;
    case 'Escape': if (sel) select(null); break;
    case '?': openDialog(); break;
    case ' ': {
      const li = sel && (sel.tagName === 'LI' ? sel : null);
      if (li && li.classList.contains('task-item')) { toggleTask(li); break; }
      return;
    }
    default: return;
  }
  e.preventDefault();
});
