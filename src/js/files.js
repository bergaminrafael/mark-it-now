// Abrir, salvar e acompanhar o arquivo no disco.
// No app (Tauri) os arquivos passam pelo Rust; no navegador, cai no <input type=file> e no download.
import {$, TAURI, win, app, scroller, doc, drop} from './dom.js';
import {D, EASE_OUT} from './prefs.js';
import {state, find} from './state.js';
import {renderHtml} from './markdown.js';
import {sigOf, rangeOf, topBlocks, findByLine} from './blocks.js';
import {select} from './selection.js';
import {ensureHljs, commitSource, flash} from './render.js';
import {closeEditor, discardEditor} from './editor.js';
import {scheduleFind} from './find.js';
import {toast, askSave} from './ui.js';

const fileInput = $('fileInput');
const MD_FILTERS = [{name:'Markdown', extensions:['md','markdown','mdown','txt']}];
export let current = {path:null, name:'PLANO-DE-TESTES.md'};

export const updateDirty = () => $('dirty').classList.toggle('on', state.src !== state.saved);

export async function guardUnsaved() { // true = pode seguir (salvo, descartado ou nada a salvar)
  if (state.editing) closeEditor();
  if (state.src === state.saved) return true;
  const r = await askSave();
  if (r === 'cancel') return false;
  if (r === 'save') return save();
  return true;
}

export async function openFile() {
  if (!(await guardUnsaved())) return;
  if (!TAURI) return fileInput.click();
  const path = await TAURI.dialog.open({multiple:false, directory:false, filters:MD_FILTERS});
  if (path) openPath(path);
}
export async function openPath(path) { // true = abriu
  try { loadFile(await TAURI.core.invoke('read_file', {path})); return true; }
  catch (err) { toast(`Não consegui abrir: ${err}`); return false; }
}
function setFileInfo(f) {
  current = {path:f.path, name:f.name};
  $('fileName').textContent = f.name;
  $('filePath').textContent = f.dir;
  if (TAURI) win.setTitle(f.name).catch(() => {});
}
/** f = {path, name, dir, contents}, como vem do Rust. */
export function loadFile(f) { loadDocument(f.contents, f.name, f.dir); setFileInfo(f); }

/** Troca o documento inteiro (sem histórico, sem diff). */
export function loadDocument(text, name, path) {
  discardEditor();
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

export async function save() { // true = salvo (ou nada a salvar); false = cancelado ou erro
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

/* ---- o arquivo mudou no disco ---- */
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

/* ---- botão, arrastar e soltar, fechar a janela ---- */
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
