// Peças de interface: OSD de atalhos, toasts, diálogos e o alerta de alterações não salvas.
import {$, scroller, findBar, replaceInput, hints, hintsInner, toasts, backdrop, alertBox} from './dom.js';
import {D, EASE_OUT, EASE_IN} from './prefs.js';
import {state, find} from './state.js';
import {esc} from './text.js';

/* ---------------- OSD de atalhos ---------------- */
const k = s => `<kbd>${s}</kbd>`, sep = '<span class="sep">·</span>';
let pokeT = 0;
export function poke() { // mostra o OSD; ele some sozinho depois de um tempo sem teclas
  hints.classList.remove('idle');
  clearTimeout(pokeT);
  pokeT = setTimeout(() => hints.classList.add('idle'), 4500);
}
export function updateHints() {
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

/* ---------------- toasts ---------------- */
/** action = {label, fn}: botão no toast. */
export function toast(msg, action, ms = 3200) {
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

/* ---------------- diálogos ---------------- */
/** Aberto e não fechando: durante a animação de saída o teclado já volta para o documento. */
export const dialogOpen = (bd = backdrop) => !bd.hidden && !bd.dataset.closing;
export function openDialog(bd = backdrop) {
  bd.getAnimations({subtree:true}).forEach(x => x.cancel());
  delete bd.dataset.closing;
  bd.hidden = false;
  if (!D(1)) return;
  bd.animate([{opacity:0}, {opacity:1}], {duration:D(200)});
  bd.firstElementChild.animate([{opacity:0, transform:'scale(.94)'}, {opacity:1, transform:'none'}], {duration:D(300), easing:'cubic-bezier(.34,1.2,.64,1)'});
}
export function closeDialog(bd = backdrop) {
  if (!D(1)) { bd.hidden = true; return; }
  bd.dataset.closing = '1';
  bd.firstElementChild.animate([{opacity:1}, {opacity:0, transform:'scale(.97)'}], {duration:D(140), easing:EASE_IN, fill:'forwards'});
  bd.animate([{opacity:1}, {opacity:0}], {duration:D(160), fill:'forwards'}).finished.then(() => {
    bd.hidden = true;
    delete bd.dataset.closing;
    bd.getAnimations({subtree:true}).forEach(x => x.cancel());
  }, () => {});
}
backdrop.addEventListener('click', e => { if (e.target === backdrop) closeDialog(); });

/* Alterações não salvas: "save" | "discard" | "cancel". */
let alertResolve = null;
export function askSave() {
  if (alertResolve) return Promise.resolve('cancel');
  $('alertBody').textContent = `Se você não salvar, as alterações em “${$('fileName').textContent}” serão perdidas.`;
  openDialog(alertBox);
  alertBox.querySelector('[data-r="save"]').focus({preventScroll:true});
  return new Promise(res => { alertResolve = res; });
}
export function answerAlert(r) {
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
