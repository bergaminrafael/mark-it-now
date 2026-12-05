(() => {
'use strict';
const $ = id => document.getElementById(id);
const root = document.documentElement;
const TAURI = window.__TAURI__;
if (TAURI || location.protocol === 'file:' || location.hash === '#app') root.classList.add('standalone');
if (TAURI) root.classList.add('tauri', 'booting');
const win = TAURI ? TAURI.window.getCurrentWindow() : null;

const EASE_OUT = 'cubic-bezier(.16,1,.3,1)';
const EASE_IN = 'cubic-bezier(.4,0,1,1)';
const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
const mqDark = matchMedia('(prefers-color-scheme: dark)');
const ACCENTS = {blue:'#3584e4',teal:'#2190a4',green:'#3a944a',yellow:'#c88800',orange:'#ed5b00',red:'#e62d42',pink:'#d56199',purple:'#9141ac',slate:'#6f8396'};
const ACCENT_NAMES = {system:'Cor de destaque do sistema',blue:'Azul',teal:'Verde-azulado',green:'Verde',yellow:'Amarelo',orange:'Laranja',red:'Vermelho',pink:'Rosa',purple:'Roxo',slate:'Ardósia'};
const DOC_THEMES = [['adwaita','Adwaita'],['livro','Livro (serifa)'],['grafite','Grafite (compacto)']];
const TOGGLES = [
  ['floating','Editor flutuante','Desligado: abre no fluxo e empurra o texto'],
  ['live','Prévia ao vivo','Atualiza o bloco enquanto você digita'],
  ['dim','Esmaecer o resto','Destaca o bloco em edição'],
  ['slow','Câmera lenta (×5)','Para inspecionar as animações'],
];
const TRANSPARENT = new Set(['THEAD','TBODY']);
const CHECK_SVG = '<svg class="check" viewBox="0 0 16 16"><path d="M6.2 11.6 2.6 8l1.1-1.1 2.5 2.5 6.1-6.1 1.1 1.1z"/></svg>';

const prefs = (() => {
  const d = {v:2,scheme:'system',accent:'system',doc:'adwaita',floating:true,live:true,dim:true,slow:false,findCase:false,findWord:false,findRegex:false};
  try {
    const saved = JSON.parse(localStorage.getItem('mark-it-now.prefs') || localStorage.getItem('mdproto.prefs') || '{}');
    if (!saved.v) delete saved.accent; // v1 não tinha "cor do sistema": passa a seguir o sistema
    return {...d, ...saved, v:2};
  } catch { return d; }
})();
const savePrefs = () => { try { localStorage.setItem('mark-it-now.prefs', JSON.stringify(prefs)); } catch {} };
const speed = () => mqReduce.matches ? 0 : (prefs.slow ? 5 : 1);
const D = ms => ms * speed();
const syncSpeed = () => root.style.setProperty('--s', String(speed() || 0.001));

const app = $('app'), scroller = $('scroller'), stage = $('stage'), doc = $('doc'), under = $('under'), ghosts = $('ghosts');
const selBar = $('selBar'), hoverBar = $('hoverBar'), tint = $('tint');
const editor = $('editor'), edScroll = $('edScroll'), edCm = $('edCm'), edCtxTop = $('edCtxTop'), edCtxBot = $('edCtxBot'), edInfo = $('edInfo');
const alertBox = $('alert');
const findBar = $('find'), findInput = $('findInput'), replaceInput = $('replaceInput'), findEntry = $('findEntry'), findCount = $('findCount'), findRuler = $('findRuler'), btnFind = $('btnFind');
const menu = $('menu'), btnMenu = $('btnMenu'), hints = $('hints'), hintsInner = $('hintsInner'), toasts = $('toasts'), backdrop = $('backdrop'), drop = $('drop');
const tpl = document.createElement('template');

const state = {src:'', saved:'', sel:null, lastSel:null, hover:null, editing:null, undo:[], redo:[]};
// busca: matches = ocorrências no markdown ({s, e, line, el, range}); cur = atual; last = a atual quando a barra fechou
const find = {open:false, replacing:false, re:null, error:'', src:null, matches:[], capped:false, cur:-1, anchor:0, gen:0, timer:0, dirty:false, pending:0, last:null};

/* ---------------- markdown com mapa de linhas ---------------- */
if (!window.markdownit) {
  doc.innerHTML = '<div class="fail"><b>Não consegui carregar o markdown-it.</b><br>O protótipo precisa de internet para buscar a biblioteca no CDN.</div>';
  return;
}
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const md = window.markdownit({
  html:true, linkify:true, typographer:true,
  highlight(str, lang) {
    if (window.hljs && lang && hljs.getLanguage(lang)) { try { return hljs.highlight(str, {language:lang, ignoreIllegals:true}).value; } catch {} }
    return '';
  }
});
// HTML embutido: só passa pelo DOMPurify quando o documento tem HTML (o caso comum não paga nada)
md.core.ruler.push('has_html', st => {
  st.env.html = st.tokens.some(t => t.type === 'html_block' || (t.children && t.children.some(c => c.type === 'html_inline')));
});
md.core.ruler.push('source_map', st => {
  const t = st.tokens;
  for (let i = 0; i < t.length; i++) {
    const tok = t[i];
    if (tok.map && tok.nesting >= 0 && tok.type !== 'inline') tok.attrSet('data-l', tok.map[0] + ':' + tok.map[1]);
    if (tok.type === 'inline' && t[i-1] && t[i-1].type === 'paragraph_open' && t[i-2] && t[i-2].type === 'list_item_open') {
      const m = /^\[([ xX])\]\s+/.exec(tok.content);
      const first = tok.children && tok.children[0];
      if (m && first && first.type === 'text' && first.content.startsWith(m[0].slice(0,3))) {
        first.content = first.content.slice(Math.min(first.content.length, m[0].length));
        const cb = new st.Token('html_inline', '', 0);
        const done = m[1] !== ' ';
        cb.content = `<span class="task${done ? ' done' : ''}" role="checkbox" aria-checked="${done}"></span>`;
        tok.children.unshift(cb);
        t[i-2].attrJoin('class', 'task-item');
      }
    }
  }
});
// âncoras no formato do GitHub (#meu-titulo); data-slug em vez de id: não colide com nada da página
const slugify = s => s.trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '').replace(/\s/g, '-');
md.core.ruler.push('slugs', st => {
  const seen = new Map(), t = st.tokens;
  for (let i = 0; i < t.length; i++) {
    if (t[i].type !== 'heading_open') continue;
    const text = (t[i + 1].children || []).filter(c => c.type === 'text' || c.type === 'code_inline').map(c => c.content).join('');
    let slug = slugify(text);
    const n = seen.get(slug) || 0;
    seen.set(slug, n + 1);
    if (n) slug += '-' + n;
    t[i].attrSet('data-slug', slug);
  }
});
const fenceDefault = md.renderer.rules.fence;
md.renderer.rules.fence = (tokens, idx, opts, env, slf) => {
  const tok = tokens[idx], l = tok.attrGet('data-l');
  tok.attrs = (tok.attrs || []).filter(a => a[0] !== 'data-l');
  const lang = (tok.info || '').trim().split(/\s+/)[0];
  return fenceDefault(tokens, idx, opts, env, slf).replace('<pre', `<pre data-l="${l}"${lang ? ` data-lang="${esc(lang)}"` : ''}`);
};
md.renderer.rules.html_block = (tokens, idx) => `<div class="raw" data-l="${tokens[idx].attrGet('data-l')}">${tokens[idx].content}</div>`;

/* Segurança: o HTML embutido passa pelo DOMPurify (sem scripts, eventos, estilos, formulários),
   e a CSP do app bloqueia scripts inline de qualquer forma. Sem o DOMPurify, o HTML vira texto. */
const PURIFY = {FORBID_TAGS:['style', 'form', 'input', 'button', 'textarea', 'select', 'link', 'meta', 'base'], FORBID_ATTR:['style']};
if (!window.DOMPurify) md.set({html:false});
const SCHEME = /^[a-z][a-z0-9+.-]*:/i;
const decodeSafe = s => { try { return decodeURIComponent(s); } catch { return s; } };
function fixMedia(root) { // imagens relativas: servidas pelo app (protocolo doc://) a partir da pasta do documento
  if (!TAURI) return;
  for (const img of root.querySelectorAll('img[src]')) {
    const src = img.getAttribute('src');
    if (!src || SCHEME.test(src) || src.startsWith('//') || src.startsWith('#')) continue;
    img.setAttribute('src', 'doc://localhost/' + encodeURIComponent(decodeSafe(src.split(/[?#]/)[0])));
  }
}
function renderHtml(src) { // resultado em tpl.content
  const env = {};
  let html = md.render(src, env);
  if (env.html) html = DOMPurify.sanitize(html, PURIFY);
  tpl.innerHTML = html;
  fixMedia(tpl.content);
  return tpl.content;
}
const sigOf = n => n.outerHTML.replace(/ data-l="\d+:\d+"/g, '');
const rangeOf = el => el.dataset.l.split(':').map(Number);
const topBlocks = () => [...doc.children].filter(n => n.hasAttribute('data-l'));
const topOf = el => { while (el && el.parentElement !== doc) el = el.parentElement; return el; };
function dataParent(n) {
  for (let p = n.parentElement; p && p !== doc; p = p.parentElement)
    if (p.hasAttribute('data-l') && !TRANSPARENT.has(p.tagName)) return p;
  return null;
}
function isSelectable(n) {
  if (!n || n.nodeType !== 1 || !n.hasAttribute('data-l') || TRANSPARENT.has(n.tagName) || !doc.contains(n)) return false;
  if (n.parentElement === doc) return true;
  const p = dataParent(n);
  return !p || p.dataset.l !== n.dataset.l || n.tagName === 'LI';
}
function parentSelectable(el) {
  for (let p = dataParent(el); p; p = dataParent(p)) if (isSelectable(p)) return p;
  return null;
}
function childrenOf(el) {
  const out = [];
  const walk = n => { for (const c of n.children) { if (isSelectable(c)) out.push(c); else walk(c); } };
  walk(el);
  return out;
}
const siblingsOf = el => { const p = parentSelectable(el); return p ? childrenOf(p) : topBlocks(); };
function pathOf(t) {
  const chain = [];
  for (let n = t; n && n !== doc; n = n.parentElement) if (isSelectable(n)) chain.unshift(n);
  return doc.contains(t) ? chain : [];
}
function findByLine(s, tag, depth) {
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
function rel(el) { // posição de layout relativa ao stage (ignora transforms das animações)
  let top = 0, left = 0, n = el;
  while (n && n !== stage) { top += n.offsetTop; left += n.offsetLeft; n = n.offsetParent; }
  return {top, left, width: el.offsetWidth, height: el.offsetHeight};
}
const stageY = () => stage.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
let scrollAnim = 0;
function scrollToY(y) {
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
function ensureVisible(top, bottom, margin = 56) {
  const sy = stageY(), vt = scroller.scrollTop, vh = scroller.clientHeight, a = sy + top, b = sy + bottom;
  if (b - a + 2 * margin > vh) { if (a - margin < vt || a > vt + vh - margin) scrollToY(a - margin); }
  else if (a - margin < vt) scrollToY(a - margin);
  else if (b + margin > vt + vh) scrollToY(b + margin - vh);
}

/* ---------------- barra de seleção, realce ---------------- */
function place(node, el, opts = {}) {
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
function select(el, opts = {}) {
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
function bump(dir) {
  const [x, y] = {down:[0,5], up:[0,-5], right:[5,0], left:[-5,0]}[dir];
  if (!D(1) || !state.sel) return;
  for (const n of [selBar, tint]) n.animate([{transform:'none'}, {transform:`translate(${x}px,${y}px)`}, {transform:'none'}], {duration:D(260), easing:'ease-out'});
}
function candidate(t) {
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

/* ---------------- aplicar fonte com diff + FLIP ---------------- */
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
function loadScript(src) {
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = () => rej(new Error(src));
    document.head.appendChild(s);
  });
}
let hljsPromise = null;
function ensureHljs(src) { // highlight.js só se o documento tiver bloco de código com linguagem
  if (window.hljs || hljsPromise || !/^\s*(`{3,}|~{3,})\s*[\w+#-]/m.test(src)) return;
  hljsPromise = loadScript('vendor/highlight.min.js').then(() => {
    if (state.editing) state.rehighlight = true; else rerender();
  }, () => {});
}
function rerender() { // renderiza de novo a mesma fonte; o diff troca só os blocos que mudaram
  const sel = state.sel, line = sel && sel.isConnected ? rangeOf(sel)[0] : null, tag = sel && sel.tagName;
  applySource(state.src);
  if (sel && !sel.isConnected) select(line == null ? null : findByLine(line, tag), {scroll:false});
}
function applySource(src, opts = {}) {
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
function flash(nodes, delay = 0) {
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
function commitSource(src, opts = {}) {
  if (src === state.src) return null;
  state.undo.push(state.src); state.redo.length = 0;
  const res = applySource(src, opts);
  updateDirty();
  return res;
}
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

/* ---------------- mini editor ---------------- */
const mk = t => `<span class="t-mk">${esc(t)}</span>`;
function hlInline(s) {
  const re = /(`+)(.+?)\1|(\*\*|__)(?=\S)(.+?)\3|(?<![\w*])(\*|_)(?=\S)(.+?)\5(?![\w*])|~~(.+?)~~|(!?\[)([^\]]*)\]\(([^)\s]*)\)|(<\/?[a-zA-Z][^>]*>)|(https?:\/\/[^\s<>()]+)/g;
  let out = '', last = 0, m;
  while ((m = re.exec(s))) {
    out += esc(s.slice(last, m.index));
    if (m[1]) out += `<span class="t-code">${esc(m[0])}</span>`;
    else if (m[3]) out += mk(m[3]) + `<span class="t-strong">${hlInline(m[4])}</span>` + mk(m[3]);
    else if (m[5]) out += mk(m[5]) + `<span class="t-em">${hlInline(m[6])}</span>` + mk(m[5]);
    else if (m[7] !== undefined) out += mk('~~') + `<span class="t-del">${hlInline(m[7])}</span>` + mk('~~');
    else if (m[8]) out += mk(m[8]) + `<span class="t-link">${hlInline(m[9])}</span>` + mk('](') + `<span class="t-url">${esc(m[10])}</span>` + mk(')');
    else if (m[11]) out += `<span class="t-tag">${esc(m[11])}</span>`;
    else out += `<span class="t-url">${esc(m[0])}</span>`;
    last = re.lastIndex;
  }
  return out + esc(s.slice(last));
}
function hlLine(line, st) {
  let m;
  if (st.fence) {
    if (/^\s*(`{3,}|~{3,})\s*$/.test(line)) { st.fence = false; return mk(line); }
    return `<span class="t-codeblock">${esc(line)}</span>`;
  }
  if ((m = /^(\s*)(`{3,}|~{3,})(.*)$/.exec(line))) { st.fence = true; return esc(m[1]) + mk(m[2]) + `<span class="t-lang">${esc(m[3])}</span>`; }
  if ((m = /^(#{1,6})(\s.*)?$/.exec(line))) return mk(m[1]) + `<span class="t-h">${hlInline(m[2] || '')}</span>`;
  if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(line)) return mk(line);
  if ((m = /^(\s*>+ ?)(.*)$/.exec(line))) return mk(m[1]) + `<span class="t-quote">${hlInline(m[2])}</span>`;
  if (/^\s*\|/.test(line)) {
    if (/^\s*\|?[\s:|-]+\|?\s*$/.test(line) && line.includes('-')) return mk(line);
    return line.split('|').map(hlInline).join(mk('|'));
  }
  if ((m = /^(\s*)([-*+]|\d+[.)])(\s+)(\[[ xX]\](?=\s))?(.*)$/.exec(line)))
    return esc(m[1]) + mk(m[2]) + esc(m[3]) + (m[4] ? `<span class="t-task">${esc(m[4])}</span>` : '') + hlInline(m[5]);
  return hlInline(line);
}
const row = (n, html, cls = '') => `<div class="ed-row ${cls}"><span class="ln">${n}</span><span class="tx">${html || '​'}</span></div>`;
/* CodeMirror 6: carregado na primeira seleção (pré-busca) ou no primeiro Enter. */
let view = null, cmPromise = null, cmLook = null;
const idle = window.requestIdleCallback ? f => requestIdleCallback(f, {timeout:1500}) : f => setTimeout(f, 300);
const loadEditor = () => cmPromise || (cmPromise = loadScript('vendor/codemirror.js').then(() => window.CM, err => { cmPromise = null; throw err; }));
function prefetchEditor() { if (!cmPromise) idle(() => loadEditor().catch(() => {})); }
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
function renderContext() {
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
function positionEditor(snap) {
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
function openEditor(el) {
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
function liveApply() {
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
function closeEditor() {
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

/* ---------------- tarefas ---------------- */
function toggleTask(li) {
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
function resumeSel() { // a seleção guardada, se ainda existe e está na tela
  const m = state.lastSel;
  state.lastSel = null;
  if (!m) return null;
  const el = m.el.isConnected ? m.el : findByLine(m.line, m.tag, m.depth);
  if (!el) return null;
  const r = rel(el), vt = scroller.scrollTop - stageY();
  return r.top < vt + scroller.clientHeight && r.top + r.height > vt ? el : null;
}
function move(dir) {
  const sel = state.sel;
  if (!sel || !sel.isConnected) {
    const vt = scroller.scrollTop - stageY();
    const blocks = topBlocks();
    const first = blocks.find(b => { const r = rel(b); return r.top + r.height > vt + 8; }) || blocks[0];
    return select(first);
  }
  const sibs = siblingsOf(sel), n = sibs[sibs.indexOf(sel) + dir];
  n ? select(n) : bump(dir > 0 ? 'down' : 'up');
}
document.addEventListener('keydown', e => {
  poke();
  if (e.defaultPrevented) return; // já tratada (ex.: Esc no CodeMirror fecha o editor; não pode desselecionar também)
  const key = e.key, mod = e.ctrlKey || e.metaKey;
  if (!alertBox.hidden) { if (key === 'Escape') { e.preventDefault(); answerAlert('cancel'); } return; }
  if (!backdrop.hidden) { if (key === 'Escape' || key === '?') { e.preventDefault(); closeDialog(); } return; }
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
    else if (k === 'z') { e.preventDefault(); e.shiftKey ? historyStep(state.redo, state.undo) : historyStep(state.undo, state.redo); }
    else if (k === 'y') { e.preventDefault(); historyStep(state.redo, state.undo); }
    return;
  }
  if (e.altKey && !mod && key === 'ArrowLeft') { if (backStack.length) { e.preventDefault(); goBack(); } return; }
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

/* ---------------- OSD de atalhos, toasts ---------------- */
const k = s => `<kbd>${s}</kbd>`, sep = '<span class="sep">·</span>';
let pokeT = 0;
function poke() {
  hints.classList.remove('idle');
  clearTimeout(pokeT);
  pokeT = setTimeout(() => hints.classList.add('idle'), 4500);
}
function updateHints() {
  let html;
  if (state.editing) html = `${k('Esc')} aplicar e fechar${sep}${k('Ctrl')}${k('Enter')} idem${sep}clique fora também aplica`;
  else if (find.open && findBar.contains(document.activeElement))
    html = document.activeElement === replaceInput
      ? `${k('Enter')} substituir${sep}${k('Ctrl')}${k('Enter')} substituir todas${sep}${k('Esc')} fechar`
      : `${k('Enter')} próxima${sep}${k('⇧')}${k('Enter')} anterior${sep}${k('Esc')} fechar`;
  else if (state.sel) html = `${k('↑')}${k('↓')} mover${sep}${k('←')}${k('→')} nível${sep}${k('Enter')} editar${sep}${k('Ctrl')}${k('Z')} desfazer`;
  else html = `${k('↓')} ou clique para selecionar${sep}${k('Ctrl')}${k('F')} localizar${sep}${k('?')} atalhos`;
  if (hintsInner.dataset.h === html) return;
  const first = !hintsInner.dataset.h;
  hintsInner.dataset.h = html;
  poke();
  if (first || !D(1)) { hintsInner.innerHTML = html; return; }
  hintsInner.animate([{opacity:1}, {opacity:0}], {duration:D(90), fill:'forwards'}).finished.then(a => {
    hintsInner.innerHTML = hintsInner.dataset.h;
    a.cancel();
    hintsInner.animate([{opacity:0, transform:'translateY(3px)'}, {opacity:1, transform:'none'}], {duration:D(200), easing:EASE_OUT});
  }, () => {});
}
function toast(msg, action, ms = 3200) {
  for (const t of toasts.children) t.remove();
  const t = document.createElement('div');
  t.className = 'toast' + (action ? '' : ' plain');
  t.innerHTML = `<span>${esc(msg)}</span>`;
  if (action) {
    const b = document.createElement('button');
    b.textContent = action.label;
    b.onclick = () => { action.fn(); dismiss(); };
    t.appendChild(b);
  }
  toasts.appendChild(t);
  if (D(1)) t.animate([{opacity:0, transform:'translateY(14px) scale(.96)'}, {opacity:1, transform:'none'}], {duration:D(340), easing:'cubic-bezier(.34,1.3,.64,1)'});
  const timer = setTimeout(dismiss, ms);
  function dismiss() {
    clearTimeout(timer);
    if (!t.isConnected) return;
    if (!D(1)) return t.remove();
    t.animate([{opacity:1}, {opacity:0, transform:'translateY(8px)'}], {duration:D(180), easing:EASE_IN, fill:'forwards'}).finished.then(() => t.remove(), () => t.remove());
  }
}

/* ---------------- menu principal, temas ---------------- */
menu.innerHTML = `
  <div class="arrow"></div>
  <div class="styles">${['system','light','dark'].map(m => `<button class="style-btn ${m}" data-scheme="${m}" title="${{system:'Seguir o sistema',light:'Claro',dark:'Escuro'}[m]}"></button>`).join('')}</div>
  <div class="accents"><button class="accent-dot system" data-accent="system" title="${ACCENT_NAMES.system}"></button>${Object.entries(ACCENTS).map(([key, c]) => `<button class="accent-dot" style="--c:${c}" data-accent="${key}" title="${ACCENT_NAMES[key]}"></button>`).join('')}</div>
  <div class="menu-sep"></div>
  <div class="menu-label">Tema do documento</div>
  ${DOC_THEMES.map(([key, label]) => `<button class="menu-item" data-doc="${key}"><span>${label}</span>${CHECK_SVG}</button>`).join('')}
  <div class="menu-sep"></div>
  <div class="menu-label">Edição</div>
  ${TOGGLES.map(([key, label, sub]) => `<button class="menu-item" data-toggle="${key}"><span>${label}<small>${sub}</small></span><span class="switch"></span></button>`).join('')}
  <div class="menu-sep"></div>
  <button class="menu-item" data-act="open"><span>Abrir arquivo…</span><span class="accel">Ctrl+O</span></button>
  <button class="menu-item" data-act="find"><span>Localizar…</span><span class="accel">Ctrl+F</span></button>
  <button class="menu-item" data-act="replace"><span>Substituir…</span><span class="accel">Ctrl+H</span></button>
  <button class="menu-item" data-act="keys"><span>Atalhos de teclado</span><span class="accel">?</span></button>`;
function refreshMenu() {
  for (const b of menu.querySelectorAll('[data-scheme]')) b.classList.toggle('sel', b.dataset.scheme === prefs.scheme);
  for (const b of menu.querySelectorAll('[data-accent]')) b.classList.toggle('sel', b.dataset.accent === prefs.accent);
  const sysDot = menu.querySelector('.accent-dot.system');
  sysDot.classList.toggle('has-color', !!(sys && sys.accent));
  if (sys && sys.accent) sysDot.style.setProperty('--c', sys.accent);
  for (const b of menu.querySelectorAll('[data-doc]')) b.classList.toggle('sel', b.dataset.doc === prefs.doc);
  for (const b of menu.querySelectorAll('[data-toggle]')) b.classList.toggle('on', !!prefs[b.dataset.toggle]);
}
function openMenu() {
  if (!menu.hidden) return;
  refreshMenu();
  menu.hidden = false;
  btnMenu.classList.add('on');
  const ar = app.getBoundingClientRect(), br = btnMenu.getBoundingClientRect();
  const right = ar.right - (br.left + br.width / 2) - 8 - 6;
  menu.querySelector('.arrow').style.right = right + 'px';
  menu.style.transformOrigin = `calc(100% - ${right + 6}px) -6px`;
  if (D(1)) menu.animate([{opacity:0, transform:'translateY(-6px) scale(.95)'}, {opacity:1, transform:'none'}], {duration:D(220), easing:EASE_OUT});
  menu.querySelector('.style-btn.sel')?.focus({preventScroll:true});
}
function closeMenu() {
  if (menu.hidden || menu.dataset.closing) return;
  btnMenu.classList.remove('on');
  if (!D(1)) { menu.hidden = true; return; }
  menu.dataset.closing = '1';
  menu.animate([{opacity:1}, {opacity:0, transform:'translateY(-4px) scale(.97)'}], {duration:D(130), easing:EASE_IN, fill:'forwards'})
    .finished.then(a => { menu.hidden = true; delete menu.dataset.closing; a.cancel(); }, () => {});
}
const toggleMenu = () => menu.hidden ? openMenu() : closeMenu();
btnMenu.addEventListener('click', toggleMenu);
// "Sistema" = o que o portal XDG informa (no app); fora dele, prefers-color-scheme do navegador.
const systemDark = () => sys ? sys.colorScheme === 'dark' : mqDark.matches;
const wantsDark = () => prefs.scheme === 'dark' || (prefs.scheme === 'system' && systemDark());
function applyScheme() {
  root.classList.toggle('dark', wantsDark());
  root.classList.toggle('hc', !!(sys && sys.highContrast));
}
mqDark.addEventListener('change', () => { if (prefs.scheme === 'system' && !sys) applyScheme(); });
const accentColor = () => prefs.accent === 'system' ? ((sys && sys.accent) || ACCENTS.blue) : (ACCENTS[prefs.accent] || ACCENTS.blue);
const applyAccent = () => root.style.setProperty('--accent', accentColor());
function setScheme(mode, origin) {
  if (prefs.scheme === mode) return;
  const wasDark = root.classList.contains('dark');
  prefs.scheme = mode; savePrefs();
  const willDark = mode === 'dark' || (mode === 'system' && systemDark());
  const run = () => { applyScheme(); refreshMenu(); };
  if (wasDark === willDark || !document.startViewTransition || !D(1)) return run();
  const r = origin.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  root.classList.add('vt-circle');
  const vt = document.startViewTransition(run);
  vt.ready.then(() => {
    const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`]},
      {duration:D(600), easing:EASE_OUT, pseudoElement:'::view-transition-new(root)'});
  }, () => {});
  vt.finished.finally(() => root.classList.remove('vt-circle'));
}
function setAccent(key) {
  prefs.accent = key; savePrefs();
  applyAccent();
  refreshMenu();
}
function setDocTheme(key) {
  if (prefs.doc === key) return;
  prefs.doc = key; savePrefs();
  const run = () => { root.dataset.doc = key; refreshMenu(); relayout(); };
  if (document.startViewTransition && D(1)) document.startViewTransition(run); else run();
}
menu.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.scheme) setScheme(d.scheme, b);
  else if (d.accent) setAccent(d.accent);
  else if (d.doc) setDocTheme(d.doc);
  else if (d.toggle) { prefs[d.toggle] = !prefs[d.toggle]; savePrefs(); if (d.toggle === 'slow') syncSpeed(); refreshMenu(); }
  else if (d.act === 'open') { closeMenu(); openFile(); }
  else if (d.act === 'keys') { closeMenu(); openDialog(); }
  else if (d.act === 'find' || d.act === 'replace') { closeMenu(); openFind(d.act === 'replace'); }
});

function openDialog(bd = backdrop) {
  bd.getAnimations({subtree:true}).forEach(x => x.cancel());
  bd.hidden = false;
  if (!D(1)) return;
  bd.animate([{opacity:0}, {opacity:1}], {duration:D(200)});
  bd.firstElementChild.animate([{opacity:0, transform:'scale(.94)'}, {opacity:1, transform:'none'}], {duration:D(300), easing:'cubic-bezier(.34,1.2,.64,1)'});
}
function closeDialog(bd = backdrop) {
  if (!D(1)) { bd.hidden = true; return; }
  bd.firstElementChild.animate([{opacity:1}, {opacity:0, transform:'scale(.97)'}], {duration:D(140), easing:EASE_IN, fill:'forwards'});
  bd.animate([{opacity:1}, {opacity:0}], {duration:D(160), fill:'forwards'}).finished.then(() => {
    bd.hidden = true;
    bd.getAnimations({subtree:true}).forEach(x => x.cancel());
  }, () => {});
}
backdrop.addEventListener('click', e => { if (e.target === backdrop) closeDialog(); });

/* Alterações não salvas: pergunta antes de fechar a janela ou abrir outro arquivo. */
let alertResolve = null;
function askSave() {
  if (alertResolve) return Promise.resolve('cancel');
  $('alertBody').textContent = `Se você não salvar, as alterações em “${$('fileName').textContent}” serão perdidas.`;
  openDialog(alertBox);
  alertBox.querySelector('[data-r="save"]').focus({preventScroll:true});
  return new Promise(res => { alertResolve = res; });
}
function answerAlert(r) {
  if (!alertResolve) return;
  const res = alertResolve;
  alertResolve = null;
  closeDialog(alertBox);
  scroller.focus({preventScroll:true});
  res(r);
}
alertBox.addEventListener('click', e => {
  const b = e.target.closest('[data-r]');
  if (b) answerAlert(b.dataset.r);
  else if (e.target === alertBox) answerAlert('cancel');
});
async function guardUnsaved() { // true = pode seguir (salvo, descartado ou nada a salvar)
  if (state.editing) closeEditor();
  if (state.src === state.saved) return true;
  const r = await askSave();
  if (r === 'cancel') return false;
  if (r === 'save') return save();
  return true;
}

/* ---------------- arquivos ---------------- */
// No app (Tauri) os arquivos passam pelo Rust; no navegador, cai no <input type=file> e no download.
const fileInput = $('fileInput');
const MD_FILTERS = [{name:'Markdown', extensions:['md','markdown','mdown','txt']}];
let current = {path:null, name:'PLANO-DE-TESTES.md'};
async function openFile() {
  if (!(await guardUnsaved())) return;
  if (!TAURI) return fileInput.click();
  const path = await TAURI.dialog.open({multiple:false, directory:false, filters:MD_FILTERS});
  if (path) openPath(path);
}
async function openPath(path) { // true = abriu
  try { loadFile(await TAURI.core.invoke('read_file', {path})); return true; }
  catch (err) { toast(`Não consegui abrir: ${err}`); return false; }
}

/* ---------------- links ----------------
   Ctrl+clique: #seção rola até o título; outro .md abre aqui (Alt+← volta); http(s)/mailto abrem no
   navegador; outros arquivos locais são mostrados na pasta (nunca executados). */
const backStack = []; // arquivos de onde se chegou seguindo links
const MD_EXT = /\.(md|markdown|mdown|mkd|mkdn|txt)$/i;
function goToSlug(hash) {
  if (!hash) return true;
  const want = decodeSafe(hash), all = [...doc.querySelectorAll('[data-slug]')];
  const h = all.find(n => n.dataset.slug === want) || all.find(n => n.dataset.slug === slugify(want));
  if (!h) { toast(`Seção não encontrada: #${want}`); return false; }
  select(h, {scroll:false});
  scrollToY(stageY() + rel(h).top - 24);
  return true;
}
async function goBack() {
  const p = backStack.pop();
  if (!p) return;
  if (!(await guardUnsaved())) { backStack.push(p); return; }
  await openPath(p);
}
async function followLink(href) {
  if (!href) return;
  if (href.startsWith('#')) return goToSlug(href.slice(1));
  if (SCHEME.test(href)) {
    if (!/^(https?|mailto):/i.test(href)) return toast('Tipo de link não suportado');
    if (TAURI) TAURI.opener.openUrl(href).catch(err => toast(`Não consegui abrir o link: ${err}`));
    else window.open(href, '_blank', 'noopener');
    return;
  }
  if (!TAURI) return toast('Links para arquivos só funcionam no app');
  const i = href.indexOf('#'), hash = i >= 0 ? href.slice(i + 1) : '', ref = decodeSafe((i >= 0 ? href.slice(0, i) : href).split('?')[0]);
  let path;
  try { path = await TAURI.core.invoke('resolve_link', {href: ref}); }
  catch { return toast(`Arquivo não encontrado: ${ref}`); }
  if (!MD_EXT.test(path)) {
    TAURI.opener.revealItemInDir(path).then(() => toast('Mostrando o arquivo na pasta'), err => toast(`Não consegui mostrar o arquivo: ${err}`));
    return;
  }
  if (path === current.path) return goToSlug(hash);
  if (!(await guardUnsaved())) return;
  const from = current.path;
  if (!(await openPath(path))) return;
  if (from) backStack.push(from);
  if (hash) goToSlug(hash);
  toast(current.name, {label:'Voltar', fn: goBack});
}
function setFileInfo(f) {
  current = {path:f.path, name:f.name};
  $('fileName').textContent = f.name;
  $('filePath').textContent = f.dir;
  if (TAURI) TAURI.window.getCurrentWindow().setTitle(f.name).catch(() => {});
}
function loadFile(f) { loadDocument(f.contents, f.name, f.dir); setFileInfo(f); }
$('btnOpen').addEventListener('click', openFile);
fileInput.addEventListener('change', async () => {
  const f = fileInput.files[0];
  if (f) loadDocument(await f.text(), f.name, 'arquivo local');
  fileInput.value = '';
});
if (TAURI) {
  TAURI.webview.getCurrentWebview().onDragDropEvent(e => {
    const t = e.payload.type;
    if (t === 'enter' || t === 'over') drop.classList.add('on');
    else if (t === 'leave') drop.classList.remove('on');
    else if (t === 'drop') {
      drop.classList.remove('on');
      const p = (e.payload.paths || [])[0];
      if (p) guardUnsaved().then(ok => { if (ok) openPath(p); });
    }
  });
  // O Rust observa a pasta do arquivo aberto e manda o conteúdo novo quando ele muda no disco.
  TAURI.event.listen('file-changed', ({payload: p}) => {
    if (p.path !== current.path) return;
    if (p.removed) toast('O arquivo foi removido ou renomeado no disco', null, 6000);
    else diskChanged(p.contents);
  });
  // Vale para o botão, o atalho do compositor (niri, GNOME…) e qualquer outro pedido de fechar.
  win.onCloseRequested(async ev => { if (!(await guardUnsaved())) ev.preventDefault(); });
} else {
  window.addEventListener('beforeunload', e => { if (state.src !== state.saved) { e.preventDefault(); e.returnValue = ''; } });
  let dragDepth = 0;
  app.addEventListener('dragenter', e => { if ([...e.dataTransfer.types].includes('Files')) { dragDepth++; drop.classList.add('on'); } });
  app.addEventListener('dragleave', () => { if (--dragDepth <= 0) { dragDepth = 0; drop.classList.remove('on'); } });
  app.addEventListener('dragover', e => e.preventDefault());
  app.addEventListener('drop', async e => {
    e.preventDefault(); dragDepth = 0; drop.classList.remove('on');
    const f = e.dataTransfer.files[0];
    if (f && await guardUnsaved()) loadDocument(await f.text(), f.name, 'arquivo local');
  });
}
let onDisk = null; // última versão vista no disco que ainda não foi carregada
function diskChanged(text) {
  if (text === state.saved) return; // o próprio salvamento do app
  if (text === state.src) { state.saved = text; updateDirty(); return; }
  if (state.src === state.saved && !state.editing) { reloadFrom(text); toast('Atualizado a partir do disco'); return; }
  onDisk = text; // há alterações locais: não descarta nada sem perguntar
  toast('O arquivo mudou no disco', {label:'Recarregar', fn: () => onDisk != null && reloadFrom(onDisk)}, 10000);
}
function reloadFrom(text) { // entra no histórico: Ctrl+Z volta para a versão anterior
  onDisk = null;
  if (state.editing) closeEditor();
  const sel = state.sel && state.sel.isConnected ? state.sel : null, line = sel ? rangeOf(sel)[0] : null, tag = sel && sel.tagName;
  const res = commitSource(text, {crossfade:true});
  state.saved = text; updateDirty();
  if (sel && !sel.isConnected) select(findByLine(line, tag), {scroll:false});
  if (res) flash(res.added.slice(0, 40), 60);
}
async function save() { // true = salvo (ou nada a salvar); false = cancelado ou erro
  if (state.editing) closeEditor();
  if (!TAURI) {
    if (state.src === state.saved) { toast('Nada para salvar'); return true; }
    state.saved = state.src; updateDirty();
    toast('Salvo nesta sessão', {label:'Baixar .md', fn:download});
    return true;
  }
  if (state.src === state.saved && current.path) { toast('Nada para salvar'); return true; }
  let path = current.path;
  if (!path) { path = await TAURI.dialog.save({defaultPath:current.name, filters:MD_FILTERS}); if (!path) return false; }
  const snapshot = state.src;
  try {
    setFileInfo(await TAURI.core.invoke('save_file', {path, contents:snapshot}));
    state.saved = snapshot; updateDirty();
    toast('Salvo');
    return true;
  } catch (err) { toast(`Erro ao salvar: ${err}`); return false; }
}
function download() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([state.src], {type:'text/markdown'}));
  a.download = $('fileName').textContent;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const updateDirty = () => $('dirty').classList.toggle('on', state.src !== state.saved);
function loadDocument(text, name, path) {
  if (state.editing) { state.editing = null; editor.hidden = true; ro.unobserve(editor); doc.classList.remove('dimming'); }
  state.src = state.saved = text;
  state.undo = []; state.redo = [];
  ensureHljs(text);
  doc.replaceChildren(renderHtml(text));
  for (const n of topBlocks()) n._sig = sigOf(n);
  select(null);
  state.lastSel = null;
  $('fileName').textContent = name;
  $('filePath').textContent = path;
  updateDirty();
  scroller.scrollTop = 0;
  find.last = null;
  if (find.open) { find.anchor = 0; find.matches = []; scheduleFind('keep', 0); }
  if (D(1)) topBlocks().slice(0, 14).forEach((n, i) =>
    n.animate([{opacity:0, transform:'translateY(10px)'}, {opacity:1, transform:'none'}], {duration:D(460), delay:D(i * 24), easing:EASE_OUT, fill:'backwards'}));
}

/* ---------------- aparência do sistema (portal XDG, via Rust) ---------------- */
let sys = null; // {colorScheme, accent, highContrast, uiFont, monoFont, documentFont, buttonLayout}
const cssFamily = f => f && f.family ? `"${f.family.replace(/["\\]/g, '')}"` : null;
function setVar(name, value) { value ? root.style.setProperty(name, value) : root.style.removeProperty(name); }
function applySystemAppearance(a) {
  const wasDark = root.classList.contains('dark');
  sys = a || null;
  const run = () => {
    applyScheme(); applyAccent();
    setVar('--sys-ui-font', cssFamily(sys && sys.uiFont));
    setVar('--sys-mono-font', cssFamily(sys && sys.monoFont));
    setVar('--sys-doc-font', cssFamily(sys && sys.documentFont));
    renderWindowButtons(sys && sys.buttonLayout);
    if (!menu.hidden) refreshMenu();
    relayout();
  };
  // o sistema trocou claro/escuro com o app aberto: transição suave (na abertura, aplica direto)
  const booting = root.classList.contains('booting');
  if (!booting && wasDark !== wantsDark() && document.startViewTransition && D(1)) document.startViewTransition(run);
  else run();
  if (booting) requestAnimationFrame(() => root.classList.remove('booting'));
}
const WIN_BUTTONS = {
  minimize:['Minimizar', '<svg viewBox="0 0 16 16"><rect x="3.5" y="10.5" width="9" height="1.8" rx=".9"/></svg>', () => win.minimize()],
  maximize:['Maximizar', '<svg viewBox="0 0 16 16"><rect x="3.9" y="3.9" width="8.2" height="8.2" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>', () => win.toggleMaximize()],
  close:['Fechar', '<svg viewBox="0 0 16 16"><path d="M4.3 3.2 8 6.9l3.7-3.7 1.1 1.1L9.1 8l3.7 3.7-1.1 1.1L8 9.1l-3.7 3.7-1.1-1.1L6.9 8 3.2 4.3z"/></svg>', () => win.close()],
};
function renderWindowButtons(layout) { // formato do GNOME: "esquerda:direita", ex. ":minimize,maximize,close"
  if (!win) return;
  for (const b of document.querySelectorAll('.win-btn')) b.remove();
  const [left = '', right = ''] = (layout || ':close').split(':');
  const kinds = s => s.split(',').map(x => x.trim()).filter(k => WIN_BUTTONS[k]);
  const make = kind => {
    const [title, svg, fn] = WIN_BUTTONS[kind], b = document.createElement('button');
    b.className = `btn icon win-btn win-${kind}`; b.title = title; b.innerHTML = svg;
    b.addEventListener('click', fn);
    return b;
  };
  const start = document.querySelector('.hb-start'), end = document.querySelector('.hb-end');
  kinds(left).reverse().forEach(k => start.prepend(make(k)));
  kinds(right).forEach(k => end.append(make(k)));
}
if (TAURI) {
  TAURI.event.listen('appearance', e => applySystemAppearance(e.payload));
  TAURI.core.invoke('get_appearance').then(a => applySystemAppearance(a), () => applySystemAppearance(null));
  setTimeout(() => { if (root.classList.contains('booting')) applySystemAppearance(sys); }, 800); // nunca fica invisível
}

/* ---------------- localizar e substituir ----------------
   A busca roda sobre o markdown (state.src), que é o que a substituição altera.
   Para realçar no texto formatado, compara cada bloco que tem ocorrências com o próprio texto renderizado:
   se a mesma expressão acha a mesma quantidade lá, cada ocorrência vira um Range exato (CSS Custom Highlight API);
   se não acha (ex.: a busca pegou sintaxe como ** ou a URL de um link), desce para os sub-blocos (item, linha da
   tabela) e, no limite, realça o elemento inteiro. */
const FIND_LIMIT = 10000;
const HL = !!(window.CSS && CSS.highlights && window.Highlight);
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const fmtN = n => n.toLocaleString('pt-BR');
function buildRegex(q) {
  const body = prefs.findRegex ? q : escRe(q), ci = prefs.findCase ? '' : 'i';
  try {
    return new RegExp(prefs.findWord ? `(?<![\\p{L}\\p{N}_])(?:${body})(?![\\p{L}\\p{N}_])` : body, 'gmu' + ci);
  } catch (err) {
    if (!prefs.findRegex) throw err;
    // sem a flag u a sintaxe é mais tolerante (ex.: \: ou \-); "palavra" vira \w mais as letras latinas acentuadas
    return new RegExp(prefs.findWord ? `(?<![\\w\\u00C0-\\u024F])(?:${body})(?![\\w\\u00C0-\\u024F])` : body, 'gm' + ci);
  }
}
function execAll(re, str, max) { // [início, fim, início, fim…] das ocorrências não vazias
  const out = [];
  let m;
  re.lastIndex = 0;
  while ((m = re.exec(str))) {
    if (!m[0].length) { re.lastIndex++; continue; }
    if (out.push(m.index, m.index + m[0].length) >= max * 2) break;
  }
  return out;
}
/* A varredura do documento roda num worker com prazo: uma regex catastrófica, como (a+)+$, não trava a janela. */
const FIND_WORKER = `onmessage = e => {
  const {src, source, flags, limit} = e.data, re = new RegExp(source, flags), out = [];
  let m;
  while ((m = re.exec(src))) {
    if (!m[0].length) { re.lastIndex++; continue; }
    if (out.push(m.index, m.index + m[0].length) >= limit * 2) break;
  }
  postMessage({offsets: out, capped: out.length >= limit * 2});
};`;
let worker = null, workerUrl = '', scanJob = null;
const scanSync = (src, re) => { const out = execAll(re, src, FIND_LIMIT); return {offsets: out, capped: out.length >= FIND_LIMIT * 2}; };
function scan(src, re) {
  if (scanJob) scanJob.cancel();
  return new Promise(resolve => {
    let w;
    try {
      if (!worker) {
        workerUrl = workerUrl || URL.createObjectURL(new Blob([FIND_WORKER], {type:'text/javascript'}));
        worker = new Worker(workerUrl);
      }
      w = worker;
    } catch { resolve(scanSync(src, re)); return; }
    const end = r => { clearTimeout(timer); scanJob = null; w.onmessage = w.onerror = null; resolve(r); };
    const kill = r => { w.terminate(); if (worker === w) worker = null; end(r); };
    const timer = setTimeout(() => kill({slow:true}), 800);
    scanJob = {cancel: () => kill(null)};
    w.onmessage = e => end(e.data);
    w.onerror = ev => { ev.preventDefault(); kill(scanSync(src, re)); };
    w.postMessage({src, source:re.source, flags:re.flags, limit:FIND_LIMIT});
  });
}
function lineStarts(src) {
  const ls = [0];
  for (let i = src.indexOf('\n'); i >= 0; i = src.indexOf('\n', i + 1)) ls.push(i + 1);
  return ls;
}
function lineAt(ls, off) {
  let lo = 0, hi = ls.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (ls[mid] <= off) lo = mid; else hi = mid - 1; }
  return lo;
}
function lineOffset(src, line) {
  let o = 0;
  for (let i = 0; i < line; i++) { const n = src.indexOf('\n', o); if (n < 0) return src.length; o = n + 1; }
  return o;
}

/* texto renderizado de um elemento, com "\n" entre parágrafos, células e itens */
const BLOCKISH = new Set(['P','LI','TD','TH','H1','H2','H3','H4','H5','H6','PRE','DT','DD','CAPTION','SUMMARY']);
const CONTAINER = new Set(['UL','OL','TABLE','THEAD','TBODY','TFOOT','TR','BLOCKQUOTE','DL']);
function textOf(el) {
  const nodes = [], parts = [];
  let len = 0, last = null;
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const p = n.parentElement;
    if (CONTAINER.has(p.tagName) && !n.data.trim()) continue; // quebras de linha do HTML gerado
    let b = p;
    while (b !== el && !BLOCKISH.has(b.tagName)) b = b.parentElement;
    if (last && b !== last) { parts.push('\n'); len++; }
    last = b;
    nodes.push(n, len); parts.push(n.data); len += n.data.length;
  }
  return {str: parts.join(''), nodes};
}
function rangeAt(t, a, b) {
  const N = t.nodes;
  const at = (off, end) => { // índice do nó de texto onde off cai
    let lo = 0, hi = N.length / 2 - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1, st = N[mid * 2 + 1]; if (end ? st < off : st <= off) lo = mid; else hi = mid - 1; }
    return lo;
  };
  const i = at(a, false), j = at(b, true), r = document.createRange();
  r.setStart(N[i * 2], Math.min(Math.max(0, a - N[i * 2 + 1]), N[i * 2].length));
  r.setEnd(N[j * 2], Math.min(Math.max(0, b - N[j * 2 + 1]), N[j * 2].length));
  return r;
}
function dataKids(el) {
  const out = [];
  const walk = n => { for (const c of n.children) c.hasAttribute('data-l') ? out.push(c) : walk(c); };
  walk(el);
  return out;
}
function mapEl(el, list) {
  for (const m of list) { m.el = el; m.range = null; }
  const t = textOf(el), hits = execAll(find.re, t.str, list.length + 1);
  if (hits.length === list.length * 2) {
    list.forEach((m, i) => { m.range = rangeAt(t, hits[i * 2], hits[i * 2 + 1]); });
    return;
  }
  const kids = dataKids(el), rs = kids.map(rangeOf), groups = new Map();
  let k = 0;
  for (const m of list) {
    while (k < kids.length && rs[k][1] <= m.line) k++;
    if (k < kids.length && rs[k][0] <= m.line) (groups.get(kids[k]) || groups.set(kids[k], []).get(kids[k])).push(m);
  }
  for (const [kid, l] of groups) mapEl(kid, l);
}
function mapMatches() {
  const blocks = topBlocks(), rs = blocks.map(rangeOf), groups = [];
  let bi = 0, g = null;
  for (const m of find.matches) {
    while (bi < blocks.length - 1 && rs[bi][1] <= m.line) bi++;
    m.el = blocks[bi] || null; m.range = null;
    if (!m.el || m.line < rs[bi][0] || m.line >= rs[bi][1]) continue; // linha que não aparece no texto formatado
    if (!g || g.el !== m.el) groups.push(g = {el:m.el, list:[]});
    g.list.push(m);
  }
  for (const x of groups) mapEl(x.el, x.list);
}
function selectableFor(el) {
  for (let n = el; n && n !== doc; n = n.parentElement) if (isSelectable(n)) return n;
  return null;
}
function firstVisible() {
  const vt = scroller.scrollTop - stageY(), bs = topBlocks();
  return bs.find(b => { const r = rel(b); return r.top + r.height > vt + 8; }) || bs[0] || null;
}

/* ---- pintura ---- */
const exact = m => HL && m.range;
function matchRect(m, sr) { // relativo ao stage
  if (m.range) { const r = m.range.getBoundingClientRect(); if (r.width || r.height) return {top:r.top - sr.top, bottom:r.bottom - sr.top}; }
  if (m.el && m.el.isConnected) { const r = rel(m.el); return {top:r.top, bottom:r.top + r.height}; }
  return null;
}
function clearFindMarks() {
  if (HL) { CSS.highlights.delete('find'); CSS.highlights.delete('find-cur'); }
  for (const b of under.querySelectorAll('.find-box')) b.remove();
  findRuler.textContent = '';
}
function drawFindBoxes() { // ocorrências que não deu para localizar dentro do texto: realça o elemento
  for (const b of under.querySelectorAll('.find-box')) b.remove();
  const seen = new Set();
  for (const m of find.matches) {
    if (exact(m) || !m.el || !m.el.isConnected || seen.has(m.el)) continue;
    seen.add(m.el);
    if (seen.size > 400) break;
    const r = rel(m.el), d = document.createElement('div');
    d.className = 'find-box';
    d.style.top = (r.top - 3) + 'px'; d.style.height = (r.height + 6) + 'px';
    d._el = m.el;
    under.insertBefore(d, under.firstChild); // abaixo do realce da seleção
  }
  markCurBox();
}
function markCurBox() {
  const m = find.matches[find.cur];
  for (const b of under.querySelectorAll('.find-box')) b.classList.toggle('cur', !!m && !exact(m) && b._el === m.el);
}
let rulerRaf = 0;
function drawRuler() { // marcas na borda direita: onde estão as ocorrências no documento inteiro
  cancelAnimationFrame(rulerRaf);
  rulerRaf = requestAnimationFrame(() => {
    findRuler.textContent = '';
    const ms = find.matches, H = scroller.scrollHeight;
    if (!find.open || !ms.length || !H) return;
    const sy = stageY(), sr = stage.getBoundingClientRect(), used = new Set(), frag = document.createDocumentFragment();
    const step = Math.max(1, Math.ceil(ms.length / 3000));
    for (let i = 0; i < ms.length; i += step) {
      const r = matchRect(ms[i], sr);
      if (!r) continue;
      const p = (sy + r.top) / H * 100, key = Math.round(p * 4);
      if (used.has(key)) continue;
      used.add(key);
      const t = document.createElement('i');
      t.style.top = p.toFixed(2) + '%';
      frag.appendChild(t);
    }
    findRuler.appendChild(frag);
    rulerCur();
  });
}
function rulerCur() {
  let t = findRuler.querySelector('.cur');
  const m = find.matches[find.cur], r = m && matchRect(m, stage.getBoundingClientRect());
  if (!r || !find.open) { if (t) t.remove(); return; }
  if (!t) { t = document.createElement('i'); t.className = 'cur'; findRuler.appendChild(t); }
  t.style.top = ((stageY() + r.top) / scroller.scrollHeight * 100).toFixed(2) + '%';
}
function updateCount() {
  const n = find.matches.length;
  findCount.textContent = find.error || (!findInput.value ? '' :
    n ? `${fmtN(find.cur + 1)} de ${fmtN(n)}${find.capped ? '+' : ''}` : 'Sem resultados');
}
function paintCurrent() {
  const m = find.matches[find.cur];
  if (HL) {
    if (m && m.range) { const h = new Highlight(m.range); h.priority = 1; CSS.highlights.set('find-cur', h); }
    else CSS.highlights.delete('find-cur');
  }
  markCurBox();
  rulerCur();
  updateCount();
}
function paintFind() {
  const n = find.matches.length;
  findEntry.classList.toggle('error', !!find.error || (!!findInput.value && !n));
  for (const id of ['findPrev', 'findNext', 'btnReplace', 'btnReplaceAll']) $(id).disabled = !n;
  if (HL) {
    const h = new Highlight();
    for (const m of find.matches) if (m.range) h.add(m.range);
    CSS.highlights.set('find', h);
  }
  drawFindBoxes();
  drawRuler();
  paintCurrent();
}
function pulse(m) { // a ocorrência atual "salta" ao chegar nela
  if (!D(1)) return;
  if (!exact(m)) {
    const b = under.querySelector('.find-box.cur');
    if (b) b.animate([{opacity:.3, transform:'scale(1.015)'}, {opacity:1, transform:'none'}], {duration:D(420), easing:EASE_OUT});
    return;
  }
  const sr = stage.getBoundingClientRect();
  for (const r of [...m.range.getClientRects()].slice(0, 4)) {
    if (!r.width) continue;
    const d = document.createElement('div');
    d.className = 'find-pulse';
    d.style.cssText = `left:${r.left - sr.left - 3}px;top:${r.top - sr.top - 2}px;width:${r.width + 6}px;height:${r.height + 4}px`;
    under.appendChild(d);
    d.animate([
      {transform:'scale(1.6)', opacity:0},
      {transform:'scale(.94)', opacity:1, offset:.4},
      {transform:'none', opacity:1, offset:.62},
      {transform:'none', opacity:0}
    ], {duration:D(720), easing:'ease-out'}).finished.then(() => d.remove(), () => d.remove());
  }
}

/* ---- busca ---- */
const MODE_RANK = {keep:0, after:1, jump:2};
function scheduleFind(mode, delay) {
  if (!find.timer || MODE_RANK[mode] > MODE_RANK[find.mode]) find.mode = mode;
  clearTimeout(find.timer);
  find.timer = setTimeout(() => runFind(find.mode), delay);
}
function setMatches(src, offsets, capped) {
  const ls = lineStarts(src), ms = [];
  for (let i = 0; i < offsets.length; i += 2) ms.push({s:offsets[i], e:offsets[i + 1], line:lineAt(ls, offsets[i]), el:null, range:null});
  find.src = src; find.capped = capped; find.matches = ms; find.cur = ms.length ? 0 : -1;
  if (ms.length) mapMatches();
  paintFind();
}
/* mode: "jump" (consulta nova: vai à primeira ocorrência a partir da âncora), "after" (depois de substituir),
   "keep" (o documento mudou: só atualiza os realces, sem mexer na seleção) */
async function runFind(mode = 'keep') {
  clearTimeout(find.timer); find.timer = 0; find.dirty = false;
  const gen = ++find.gen, q = findInput.value, src = state.src, prev = find.matches[find.cur];
  find.error = ''; find.re = null;
  if (q) { try { find.re = buildRegex(q); } catch { find.error = 'Regex inválida'; } }
  if (!find.re) { if (scanJob) scanJob.cancel(); setMatches(src, [], false); return; }
  const res = await scan(src, find.re);
  if (gen !== find.gen || !find.open || !res) return;
  if (res.slow) { find.error = 'Regex lenta demais'; setMatches(src, [], false); return; }
  if (state.src !== src) { scheduleFind(mode, 0); return; }
  setMatches(src, res.offsets, res.capped);
  const ms = find.matches;
  if (!ms.length) return;
  const from = mode === 'keep' ? (prev ? prev.s : find.anchor) : mode === 'after' ? find.pending : find.anchor;
  let i = ms.findIndex(m => m.s >= from);
  if (i < 0) i = mode === 'keep' ? ms.length - 1 : 0; // depois da última: volta ao começo
  if (mode === 'keep') { find.cur = i; paintCurrent(); }
  else goTo(i);
}
function goTo(i) {
  const ms = find.matches;
  if (!ms.length) return;
  find.cur = (i % ms.length + ms.length) % ms.length;
  const m = ms[find.cur];
  find.anchor = m.s;
  paintCurrent();
  if (!state.editing) { const t = selectableFor(m.el); if (t && t !== state.sel) select(t, {scroll:false}); }
  const r = matchRect(m, stage.getBoundingClientRect());
  if (r) ensureVisible(r.top, r.bottom, Math.min(150, scroller.clientHeight / 4));
  pulse(m);
}
function shakeFind() {
  if (D(1)) findEntry.animate([{transform:'none'}, {transform:'translateX(-5px)'}, {transform:'translateX(4px)'}, {transform:'translateX(-2px)'}, {transform:'none'}], {duration:D(300), easing:'ease-out'});
}
function step(dir) {
  if (find.timer || find.dirty) { runFind('jump'); return; }
  if (!find.matches.length) { shakeFind(); return; }
  goTo(find.cur + dir);
}
function currentMatch() { // a ocorrência atual, se ainda vale para o texto de agora
  if (find.open) { const m = find.matches[find.cur]; return m && find.src === state.src ? m : null; }
  return find.last && find.last.src === state.src ? find.last : null;
}
function matchIn(line, len) { // a ocorrência atual dentro do bloco [line, line+len) → seleção no mini editor
  const m = currentMatch();
  if (!m) return null;
  const off = lineOffset(state.src, line);
  return m.s >= off && m.e <= off + len ? {from:m.s - off, to:m.e - off} : null;
}

/* ---- substituição ---- */
// Regex: $& $1…$99 $<nome> $` $' $$ como no JavaScript, mais \n, \t e \\. Modo normal: texto literal.
function expandReplacement(tpl, m, input) {
  return tpl.replace(/\$(?:(\$)|(&)|(`)|(')|(\d{1,2})|<([^>]*)>)|\\([nt\\])/g, (all, dollar, amp, pre, post, num, name, bs) => {
    if (bs) return bs === 'n' ? '\n' : bs === 't' ? '\t' : '\\';
    if (dollar) return '$';
    if (amp) return m[0];
    if (pre) return input.slice(0, m.index);
    if (post) return input.slice(m.index + m[0].length);
    if (name !== undefined) return m.groups ? (m.groups[name] ?? '') : all;
    const n = +num;
    if (n < m.length) return m[n] ?? '';
    if (num.length === 2 && +num[0] < m.length) return (m[+num[0]] ?? '') + num[1];
    return all;
  });
}
function replacementFor(m) {
  const tpl = replaceInput.value;
  if (!prefs.findRegex) return tpl;
  const re = new RegExp(find.re.source, find.re.flags.replace('g', '') + 'y');
  re.lastIndex = m.s;
  const x = re.exec(state.src);
  return x ? expandReplacement(tpl, x, state.src) : tpl;
}
function replaceOne() {
  if (find.timer || find.dirty || find.src !== state.src) { runFind('jump'); return; }
  const m = find.matches[find.cur];
  if (!m) { shakeFind(); return; }
  const rep = replacementFor(m), src = state.src.slice(0, m.s) + rep + state.src.slice(m.e);
  find.pending = m.s + rep.length;
  if (src === state.src) { goTo(find.cur + 1); return; }
  const res = commitSource(src, {crossfade:true});
  if (res) flash(res.added, 60);
  if (!state.sel || !state.sel.isConnected) select(findByLine(m.line), {scroll:false});
  runFind('after');
}
async function replaceAll() {
  if (find.timer || find.dirty || find.src !== state.src) await runFind('keep');
  if (!find.re || !find.matches.length || find.src !== state.src) { shakeFind(); return; }
  const tpl = replaceInput.value, rx = prefs.findRegex, src0 = state.src, count = find.matches.length;
  let n = 0;
  const src = src0.replace(new RegExp(find.re.source, find.re.flags), (...a) => {
    if (!a[0]) return '';
    n++;
    if (!rx) return tpl;
    const groups = typeof a[a.length - 1] === 'object' ? a.pop() : undefined;
    a.pop(); // o texto inteiro
    const index = a.pop();
    return expandReplacement(tpl, Object.assign(a, {index, groups}), src0);
  });
  if (src === src0) { toast('As ocorrências já estão com esse texto'); return; }
  const line = state.sel && state.sel.isConnected ? rangeOf(state.sel)[0] : find.matches[0].line;
  const res = commitSource(src, {crossfade: count <= 60});
  if (res) flash(res.added.slice(0, 40), 60);
  if (!state.sel || !state.sel.isConnected) select(findByLine(line), {scroll:false});
  runFind('keep');
  toast(n === 1 ? '1 ocorrência substituída' : `${fmtN(n)} ocorrências substituídas`, {label:'Desfazer', fn: () => historyStep(state.undo, state.redo)});
}

/* ---- barra ---- */
function setReplacing(on) {
  find.replacing = on;
  findBar.classList.toggle('replacing', on);
  $('replaceReveal').inert = !on;
  $('findToggleReplace').setAttribute('aria-expanded', String(on));
}
function syncFindOpts() {
  for (const b of findBar.querySelectorAll('[data-opt]')) b.setAttribute('aria-pressed', String(!!prefs[b.dataset.opt]));
}
function toggleFindOpt(name) {
  prefs[name] = !prefs[name]; savePrefs();
  syncFindOpts();
  if (find.open) runFind('jump');
}
function openFind(replace) {
  let pre = '';
  if (state.editing && view) { const r = view.state.selection.main; pre = view.state.sliceDoc(r.from, r.to); closeEditor(); }
  else { const s = getSelection(); if (s && !s.isCollapsed && doc.contains(s.anchorNode)) pre = s.toString(); }
  closeMenu();
  if (pre && pre.length <= 200 && !pre.includes('\n')) { findInput.value = prefs.findRegex ? escRe(pre) : pre; getSelection().removeAllRanges(); }
  else pre = '';
  const was = find.open;
  setReplacing(!!replace || (was && find.replacing));
  if (!was) {
    find.open = true;
    findBar.getAnimations().forEach(a => a.cancel());
    findBar.hidden = false;
    btnFind.classList.add('on');
    if (D(1)) findBar.animate([{opacity:0, transform:'translateY(-8px) scale(.97)'}, {opacity:1, transform:'none'}], {duration:D(240), easing:EASE_OUT});
    // ponto de partida: a última ocorrência visitada, ou o bloco selecionado, ou o topo da tela
    const sel = state.sel && state.sel.isConnected ? state.sel : null, last = currentMatch();
    const inSel = last && sel && (([a, z]) => last.line >= a && last.line < z)(rangeOf(sel));
    if (last && (!sel || inSel)) find.anchor = last.s;
    else { const b = sel || firstVisible(); find.anchor = b ? lineOffset(state.src, rangeOf(b)[0]) : 0; }
  }
  const f = replace && findInput.value ? replaceInput : findInput;
  f.focus({preventScroll:true});
  f.select();
  if (!was || pre) runFind('jump');
  updateHints();
}
function closeFind() {
  if (!find.open) return;
  const m = find.matches[find.cur];
  find.last = m && find.src === state.src ? {s:m.s, e:m.e, line:m.line, src:state.src} : null;
  find.open = false; find.gen++;
  clearTimeout(find.timer); find.timer = 0;
  if (scanJob) scanJob.cancel();
  clearFindMarks();
  btnFind.classList.remove('on');
  const hadFocus = findBar.contains(document.activeElement);
  if (D(1)) findBar.animate([{opacity:1}, {opacity:0, transform:'translateY(-6px) scale(.98)'}], {duration:D(150), easing:EASE_IN, fill:'forwards'})
    .finished.then(a => { if (!find.open) findBar.hidden = true; a.cancel(); }, () => {});
  else findBar.hidden = true;
  if (hadFocus) scroller.focus({preventScroll:true});
  updateHints();
}
const FIND_OPT_KEYS = {KeyC:'findCase', KeyW:'findWord', KeyR:'findRegex'};
function findKey(e, mod) { // true = a tecla é da busca (ou do campo de texto da barra)
  const key = e.key, k = key.toLowerCase(), inBar = findBar.contains(e.target);
  if (mod && !e.altKey && !e.shiftKey && (k === 'f' || k === 'h')) { e.preventDefault(); openFind(k === 'h'); return true; }
  if (key === 'F3' || (mod && !e.altKey && k === 'g')) {
    e.preventDefault();
    if (find.open) step(e.shiftKey ? -1 : 1); else openFind(false);
    return true;
  }
  if (!find.open) return false;
  if (inBar) {
    if (e.altKey && !mod && FIND_OPT_KEYS[e.code]) { e.preventDefault(); toggleFindOpt(FIND_OPT_KEYS[e.code]); return true; }
    if (key === 'Escape') { e.preventDefault(); closeFind(); return true; }
    if (key === 'Enter' && e.target.tagName === 'INPUT') {
      e.preventDefault();
      if (mod && find.replacing) replaceAll();
      else if (e.target === replaceInput) replaceOne();
      else step(e.shiftKey ? -1 : 1);
      return true;
    }
    return !((mod && !e.altKey && (k === 'o' || k === 's')) || key === 'F10'); // o resto fica com o campo
  }
  if (key === 'Escape' && !state.editing) { e.preventDefault(); closeFind(); return true; }
  return false;
}
findInput.addEventListener('input', () => { find.dirty = true; scheduleFind('jump', findInput.value.length < 3 ? 160 : 70); });
findBar.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); }); // o foco fica no campo
findBar.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.opt) { e.preventDefault(); toggleFindOpt(b.dataset.opt); return; }
  switch (b.id) {
    case 'findPrev': step(-1); break;
    case 'findNext': step(1); break;
    case 'findClose': closeFind(); break;
    case 'findToggleReplace':
      setReplacing(!find.replacing);
      (find.replacing ? replaceInput : findInput).focus({preventScroll:true});
      updateHints();
      break;
    case 'btnReplace': replaceOne(); break;
    case 'btnReplaceAll': replaceAll(); break;
  }
});
findBar.addEventListener('focusin', () => updateHints());
findBar.addEventListener('focusout', () => setTimeout(updateHints));
btnFind.addEventListener('click', () => find.open ? closeFind() : openFind(false));
syncFindOpts();

/* ---------------- layout ---------------- */
function relayout() {
  place(selBar, state.sel, {snap:true}); place(tint, state.sel, {snap:true}); place(hoverBar, null);
  positionEditor(true);
  if (find.open) { drawFindBoxes(); drawRuler(); }
}
let lastW = 0;
new ResizeObserver(() => { if (scroller.clientWidth !== lastW) { lastW = scroller.clientWidth; relayout(); } }).observe(scroller);
document.fonts && document.fonts.ready.then(relayout);

/* ---------------- início ---------------- */
syncSpeed();
mqReduce.addEventListener('change', syncSpeed);
root.dataset.doc = prefs.doc;
applyAccent();
applyScheme();
const loadSample = () => loadDocument($('sample').textContent.replace(/^\n/, ''), 'PLANO-DE-TESTES.md', 'exemplo embutido');
if (TAURI) TAURI.core.invoke('initial_file').then(f => f ? loadFile(f) : loadSample(), err => { loadSample(); toast(`Não consegui abrir: ${err}`); });
else loadSample();
if (root.classList.contains('standalone')) scroller.focus({preventScroll:true});
window.__proto = {state, find, loadDocument, select, openEditor, closeEditor, move, applySystemAppearance, openFind, closeFind, runFind};
})();
