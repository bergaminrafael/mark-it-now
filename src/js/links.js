// Links (Ctrl+clique): #seção rola até o título; outro .md abre aqui (Alt+← volta); http(s)/mailto abrem no
// navegador; outros arquivos locais são mostrados na pasta (nunca executados).
import {TAURI, doc} from './dom.js';
import {SCHEME, decodeSafe, slugify} from './text.js';
import {rel, stageY, scrollToY} from './blocks.js';
import {select} from './selection.js';
import {current, openPath, guardUnsaved} from './files.js';
import {toast} from './ui.js';

const backStack = []; // arquivos de onde se chegou seguindo links
const MD_EXT = /\.(md|markdown|mdown|mkd|mkdn|txt)$/i;

export const canGoBack = () => backStack.length > 0;

function goToSlug(hash) {
  if (!hash) return true;
  const want = decodeSafe(hash), all = [...doc.querySelectorAll('[data-slug]')];
  const h = all.find(n => n.dataset.slug === want) || all.find(n => n.dataset.slug === slugify(want));
  if (!h) { toast(`Seção não encontrada: #${want}`); return false; }
  select(h, {scroll:false});
  scrollToY(stageY() + rel(h).top - 24);
  return true;
}
export async function goBack() {
  const p = backStack.pop();
  if (!p) return;
  if (!(await guardUnsaved())) { backStack.push(p); return; }
  await openPath(p);
}
export async function followLink(href) {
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
