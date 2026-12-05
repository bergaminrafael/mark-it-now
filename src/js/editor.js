// Mini editor (CodeMirror 6) do markdown de um bloco, aberto acima/abaixo dele ou no fluxo do texto.
import {scroller, doc, editor, edScroll, edCm, edCtxTop, edCtxBot, edInfo, selBar, tint, hoverBar} from './dom.js';
import {prefs, D, EASE_OUT, EASE_IN} from './prefs.js';
import {state} from './state.js';
import {hlLine} from './mdline.js';
import {rangeOf, pathOf, topOf, findByLine, rel, stageY, ensureVisible} from './blocks.js';
import {place, select} from './selection.js';
import {applySource, loadScript, flash, rerender} from './render.js';
import {matchIn} from './find.js';
import {updateDirty} from './files.js';
import {closeMenu} from './menu.js';
import {toast, updateHints} from './ui.js';

const row = (n, html, cls = '') => `<div class="ed-row ${cls}"><span class="ln">${n}</span><span class="tx">${html || '​'}</span></div>`;

/* CodeMirror 6: carregado na primeira seleção (pré-busca) ou no primeiro Enter. */
export let view = null;
let cmPromise = null, cmLook = null;
const idle = window.requestIdleCallback ? f => requestIdleCallback(f, {timeout:1500}) : f => setTimeout(f, 300);
const loadEditor = () => cmPromise || (cmPromise = loadScript('vendor/codemirror.js').then(() => window.CM, err => { cmPromise = null; throw err; }));
export function prefetchEditor() { if (!cmPromise) idle(() => loadEditor().catch(() => {})); }
function cmAppearance() { // tema e cores de sintaxe, ligados às variáveis CSS do app (seguem tema e cor de destaque)
  if (cmLook) return cmLook;
  const {EditorView, HighlightStyle, syntaxHighlighting, tags:t} = window.CM;
  cmLook = [
    EditorView.theme({
      '&': {backgroundColor:'transparent', color:'var(--fg)', fontSize:'inherit'},
      '&.cm-focused': {outline:'none'},
      '.cm-scroller': {fontFamily:'var(--mono)', lineHeight:'1.62', overflow:'visible'},
      '.cm-content': {padding:'0', caretColor:'var(--accent-text)'},
      '.cm-line': {padding:'0 18px 0 0'},
      '.cm-gutters': {backgroundColor:'transparent', border:'none', color:'var(--dim)'},
      '.cm-lineNumbers .cm-gutterElement': {minWidth:'52px', boxSizing:'border-box', padding:'0 14px 0 0', fontSize:'.92em', fontVariantNumeric:'tabular-nums', opacity:'.55'},
      '.cm-activeLine, .cm-activeLineGutter': {backgroundColor:'var(--ed-line)'},
      '.cm-lineNumbers .cm-activeLineGutter': {color:'var(--accent-text)', opacity:'1'},
      '.cm-cursor, .cm-dropCursor': {borderLeft:'2px solid var(--accent-text)'},
      '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground':
        {backgroundColor:'color-mix(in srgb, var(--accent) 28%, transparent)'},
    }),
    syntaxHighlighting(HighlightStyle.define([
      {tag:[t.heading, t.heading1, t.heading2, t.heading3, t.heading4, t.heading5, t.heading6], color:'var(--accent-text)', fontWeight:'700'},
      {tag:t.strong, fontWeight:'700'},
      {tag:t.emphasis, fontStyle:'italic'},
      {tag:t.strikethrough, textDecoration:'line-through', color:'var(--dim)'},
      {tag:t.link, color:'var(--accent-text)'},
      {tag:t.url, color:'var(--sx-url)'},
      {tag:t.monospace, color:'var(--sx-code)'},
      {tag:[t.processingInstruction, t.contentSeparator, t.labelName], color:'var(--sx-mk)'},
      {tag:t.quote, color:'var(--dim)'},
      {tag:t.atom, color:'var(--sx-str)'},
      {tag:[t.tagName, t.angleBracket, t.attributeName], color:'var(--sx-kw)'},
      {tag:t.attributeValue, color:'var(--sx-str)'},
    ])),
  ];
  return cmLook;
}
function cmExtensions(ed) {
  const C = window.CM, apply = () => { closeEditor(); return true; };
  return [
    C.lineNumbers({formatNumber: n => String(n + ed.s)}), // numeração real do arquivo
    C.highlightActiveLineGutter(), C.highlightActiveLine(), C.drawSelection(), C.history(),
    C.EditorView.lineWrapping,
    C.markdown({base:C.markdownLanguage}), // GFM; Enter continua listas e citações
    cmAppearance(),
    C.Prec.highest(C.keymap.of([{key:'Escape', run:apply}, {key:'Mod-Enter', run:apply}])),
    C.keymap.of([...C.defaultKeymap, ...C.historyKeymap, C.indentWithTab]),
    C.EditorView.contentAttributes.of({spellcheck:'false', autocapitalize:'off', autocorrect:'off'}),
    C.EditorView.updateListener.of(u => { if (u.docChanged) onEditorChange(); }),
  ];
}
const editorText = () => view ? view.state.doc.toString() : '';
function renderContext() { // duas linhas de contexto acima e abaixo, com a numeração do arquivo
  const ed = state.editing, n = view.state.doc.lines;
  let top = '';
  for (let i = Math.max(0, ed.s - 2); i < ed.s; i++) top += row(i + 1, hlLine(ed.base[i], {fence:false}));
  let bot = '';
  for (let k = 0; k < 2 && ed.e + k < ed.base.length; k++) bot += row(ed.s + n + k + 1, hlLine(ed.base[ed.e + k], {fence:false}));
  edCtxTop.innerHTML = top; edCtxBot.innerHTML = bot;
  edInfo.textContent = n > 1 ? `linhas ${ed.s + 1}–${ed.s + n} · Markdown` : `linha ${ed.s + 1} · Markdown`;
}
function onEditorChange() {
  const ed = state.editing;
  if (!ed) return;
  renderContext();
  positionEditor();
  if (prefs.live) { clearTimeout(ed.timer); ed.timer = setTimeout(liveApply, 70); }
}
const composeSrc = ed => [...ed.base.slice(0, ed.s), editorText(), ...ed.base.slice(ed.e)].join('\n');
function markFocus() {
  for (const n of doc.querySelectorAll(':scope > .focus')) n.classList.remove('focus');
  const ed = state.editing;
  if (ed && ed.el && ed.el.isConnected) topOf(ed.el).classList.add('focus');
}
function placeSpacer(ed) {
  if (!ed.spacer || !ed.el || !ed.el.isConnected) return;
  const t = topOf(ed.el);
  if (t.nextSibling !== ed.spacer) doc.insertBefore(ed.spacer, t.nextSibling);
}
export function positionEditor(snap) {
  const ed = state.editing;
  if (!ed) return;
  const h = editor.offsetHeight;
  let top;
  if (ed.spacer) top = rel(ed.spacer).top + 10;
  else {
    const a = ed.el && ed.el.isConnected ? rel(ed.el) : ed.lastRect;
    if (!a) return;
    ed.lastRect = a;
    top = ed.place === 'below' ? a.top + a.height + 12 : a.top - 12 - h;
  }
  if (snap) editor.classList.add('snap');
  editor.style.top = Math.round(top) + 'px';
  if (snap) { editor.offsetWidth; editor.classList.remove('snap'); }
}
const ro = new ResizeObserver(() => {
  const ed = state.editing;
  if (!ed) return;
  positionEditor();
  if (ed.spacer && !ed.spacerAnim) ed.spacer.style.height = (editor.offsetHeight + 20) + 'px';
});
export function openEditor(el) {
  if (!el || state.editing) return;
  if (!window.CM) {
    loadEditor().then(() => { if (!state.editing && el.isConnected) openEditor(el); }, () => toast('Não consegui carregar o editor'));
    return;
  }
  const C = window.CM;
  getSelection().removeAllRanges();
  closeMenu();
  editor.getAnimations().forEach(a => a.cancel());
  const [s, e] = rangeOf(el);
  const base = state.src.split('\n');
  const ed = state.editing = {el, s, e, base, tag:el.tagName, depth:pathOf(el).length - 1, place:'below', before:state.src, changed:new Set(), timer:0};
  const text = base.slice(s, e).join('\n');
  const pick = matchIn(s, text.length);
  edScroll.style.maxHeight = Math.round(scroller.clientHeight * 0.6) + 'px';
  editor.hidden = false;
  if (!view) view = new C.EditorView({parent:edCm});
  view.setState(C.EditorState.create({doc:text, selection:pick ? C.EditorSelection.single(pick.from, pick.to) : C.EditorSelection.cursor(text.length), extensions:cmExtensions(ed)}));
  renderContext();
  const h = editor.offsetHeight;
  if (!prefs.floating) {
    ed.spacer = document.createElement('div');
    ed.spacer.className = 'spacer';
    ed.spacer.style.height = '0px';
    placeSpacer(ed);
  } else {
    const r = rel(el), top = stageY() + r.top - scroller.scrollTop, bottom = top + r.height;
    const below = scroller.clientHeight - bottom, above = top, need = h + 28;
    ed.place = below >= need ? 'below' : above >= need ? 'above' : (below >= above ? 'below' : 'above');
  }
  editor.dataset.place = ed.place;
  editor.style.transformOrigin = ed.place === 'below' ? '50% 0' : '50% 100%';
  positionEditor(true);
  if (D(1)) {
    const fromClip = ed.place === 'below' ? 'inset(0 0 100% 0 round 12px)' : 'inset(100% 0 0 0 round 12px)';
    editor.animate([
      {opacity:0, transform:`translateY(${ed.place === 'below' ? -8 : 8}px) scale(.985)`, clipPath:fromClip},
      {opacity:1, transform:'none', clipPath:'inset(0 0 0 0 round 12px)'}
    ], {duration:D(320), easing:EASE_OUT});
    if (ed.spacer) {
      ed.spacerAnim = true;
      ed.spacer.animate([{height:'0px'}, {height:(h + 20) + 'px'}], {duration:D(320), easing:EASE_OUT})
        .finished.then(() => { ed.spacerAnim = false; }, () => {});
    }
  }
  if (ed.spacer) ed.spacer.style.height = (h + 20) + 'px';
  if (prefs.dim) doc.classList.add('dimming');
  markFocus();
  state.hover = null; place(hoverBar, null);
  view.focus();
  if (pick) { // ocorrência da busca visível no editor
    const c = view.coordsAtPos(pick.from), er = edScroll.getBoundingClientRect();
    if (c) edScroll.scrollTop += c.top - er.top - edScroll.clientHeight / 3;
  } else edScroll.scrollTop = edScroll.scrollHeight; // cursor no fim do bloco
  ro.observe(editor);
  const r = rel(el), et = parseFloat(editor.style.top);
  const top = Math.min(r.top, et), bottom = Math.max(r.top + r.height, et + h);
  if (bottom - top + 112 > scroller.clientHeight) ensureVisible(et, et + h, 24);
  else ensureVisible(top, bottom, 40);
  updateHints();
}
function liveApply() { // prévia ao vivo: aplica enquanto digita, sem entrar no histórico
  const ed = state.editing;
  if (!ed) return;
  const src = composeSrc(ed);
  if (src === state.src) return;
  const res = applySource(src, {afterSwap: () => { ed.el = findByLine(ed.s, ed.tag, ed.depth); placeSpacer(ed); markFocus(); }});
  res.removed.forEach(n => ed.changed.delete(n));
  res.added.forEach(n => ed.changed.add(n));
  positionEditor();
  if (ed.el) select(ed.el, {scroll:false}); else { place(selBar, null); place(tint, null); }
}
/** Aplica a edição (uma entrada no histórico) e fecha o editor. */
export function closeEditor() {
  const ed = state.editing;
  if (!ed) return;
  clearTimeout(ed.timer);
  const src = composeSrc(ed);
  if (src !== state.src) {
    const res = applySource(src, {crossfade:true, afterSwap: () => { ed.el = findByLine(ed.s, ed.tag, ed.depth); placeSpacer(ed); }});
    res.removed.forEach(n => ed.changed.delete(n));
    res.added.forEach(n => ed.changed.add(n));
  }
  state.editing = null;
  ro.unobserve(editor);
  if (src !== ed.before) { state.undo.push(ed.before); state.redo.length = 0; }
  doc.classList.remove('dimming');
  markFocus();
  if (D(1)) {
    editor.animate([{opacity:1, transform:'none'}, {opacity:0, transform:`translateY(${ed.place === 'below' ? -6 : 6}px) scale(.985)`}],
      {duration:D(180), easing:EASE_IN, fill:'forwards'})
      .finished.then(a => { if (!state.editing) editor.hidden = true; a.cancel(); }, () => {});
  } else editor.hidden = true;
  if (ed.spacer) {
    const sp = ed.spacer;
    if (D(1)) sp.animate([{height:sp.offsetHeight + 'px'}, {height:'0px'}], {duration:D(300), easing:EASE_OUT, fill:'forwards'})
      .finished.then(() => sp.remove(), () => sp.remove());
    else sp.remove();
  }
  view.contentDOM.blur();
  scroller.focus({preventScroll:true});
  select(ed.el && ed.el.isConnected ? ed.el : findByLine(ed.s, ed.tag, ed.depth), {scroll:false});
  if (src !== ed.before) flash([...ed.changed], 90);
  if (state.rehighlight) { state.rehighlight = false; setTimeout(() => { if (!state.editing) rerender(); }, D(400)); }
  updateDirty();
  updateHints();
}
/** Fecha sem aplicar nem animar (outro documento vai entrar no lugar). */
export function discardEditor() {
  if (!state.editing) return;
  state.editing = null;
  editor.hidden = true;
  ro.unobserve(editor);
  doc.classList.remove('dimming');
}
/** Texto selecionado no editor (para pré-preencher a busca). */
export const editorSelection = () => { const r = view.state.selection.main; return view.state.sliceDoc(r.from, r.to); };
