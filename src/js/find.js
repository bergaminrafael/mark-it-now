/* Localizar e substituir.
   A busca roda sobre o markdown (state.src), que é o que a substituição altera.
   Para realçar no texto formatado, compara cada bloco que tem ocorrências com o próprio texto renderizado:
   se a mesma expressão acha a mesma quantidade lá, cada ocorrência vira um Range exato (CSS Custom Highlight API);
   se não acha (ex.: a busca pegou sintaxe como ** ou a URL de um link), desce para os sub-blocos (item, linha da
   tabela) e, no limite, realça o elemento inteiro. */
import {$, scroller, stage, doc, under, findBar, findInput, replaceInput, findEntry, findCount, findRuler, btnFind} from './dom.js';
import {prefs, savePrefs, D, EASE_OUT, EASE_IN} from './prefs.js';
import {state, find} from './state.js';
import {escRe, buildRegex, execAll, lineStarts, lineAt, lineOffset, expandReplacement} from './text.js';
import {rangeOf, topBlocks, findByLine, selectableFor, rel, stageY, firstVisible, ensureVisible} from './blocks.js';
import {select} from './selection.js';
import {commitSource, flash, undo} from './render.js';
import {closeEditor, editorSelection} from './editor.js';
import {closeMenu} from './menu.js';
import {toast, updateHints} from './ui.js';

const FIND_LIMIT = 10000;
const HL = !!(window.CSS && CSS.highlights && window.Highlight);
const fmtN = n => n.toLocaleString('pt-BR');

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
function scan(src, re) { // → {offsets, capped} | {slow:true} | null (cancelada)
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

/* ---- das ocorrências no markdown para o texto formatado ---- */
// texto renderizado de um elemento, com "\n" entre parágrafos, células e itens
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
export function drawFindBoxes() { // ocorrências que não deu para localizar dentro do texto: realça o elemento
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
export function drawRuler() { // marcas na borda direita: onde estão as ocorrências no documento inteiro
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
export function scheduleFind(mode, delay) {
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
export async function runFind(mode = 'keep') {
  clearTimeout(find.timer); find.timer = 0; find.dirty = false;
  const gen = ++find.gen, q = findInput.value, src = state.src, prev = find.matches[find.cur];
  find.error = ''; find.re = null;
  if (q) { try { find.re = buildRegex(q, prefs); } catch { find.error = 'Regex inválida'; } }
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
/** A ocorrência atual dentro do bloco [line, line+len) → seleção no mini editor. */
export function matchIn(line, len) {
  const m = currentMatch();
  if (!m) return null;
  const off = lineOffset(state.src, line);
  return m.s >= off && m.e <= off + len ? {from:m.s - off, to:m.e - off} : null;
}

/* ---- substituição ---- */
// Regex: $& $1…$99 $<nome> $` $' $$ como no JavaScript, mais \n, \t e \\ (expandReplacement). Modo normal: texto literal.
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
  toast(n === 1 ? '1 ocorrência substituída' : `${fmtN(n)} ocorrências substituídas`, {label:'Desfazer', fn: undo});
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
export function openFind(replace) {
  let pre = '';
  if (state.editing) { pre = editorSelection(); closeEditor(); }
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
export function closeFind() {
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
/** Teclado: true = a tecla é da busca (ou do campo de texto da barra). */
export function findKey(e, mod) {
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
