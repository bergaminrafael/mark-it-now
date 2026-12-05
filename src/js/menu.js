// Menu principal (popover): estilo, cor de destaque, tema do documento, opções de edição e ações.
import {app, menu, btnMenu} from './dom.js';
import {prefs, savePrefs, syncSpeed, ACCENTS, D, EASE_OUT, EASE_IN} from './prefs.js';
import {sys, setScheme, setAccent, setDocTheme} from './theme.js';
import {openFile} from './files.js';
import {openFind} from './find.js';
import {openDialog} from './ui.js';

const ACCENT_NAMES = {system:'Cor de destaque do sistema',blue:'Azul',teal:'Verde-azulado',green:'Verde',yellow:'Amarelo',orange:'Laranja',red:'Vermelho',pink:'Rosa',purple:'Roxo',slate:'Ardósia'};
const DOC_THEMES = [['adwaita','Adwaita'],['livro','Livro (serifa)'],['grafite','Grafite (compacto)']];
const TOGGLES = [
  ['floating','Editor flutuante','Desligado: abre no fluxo e empurra o texto'],
  ['live','Prévia ao vivo','Atualiza o bloco enquanto você digita'],
  ['dim','Esmaecer o resto','Destaca o bloco em edição'],
  ['slow','Câmera lenta (×5)','Para inspecionar as animações'],
];
const CHECK_SVG = '<svg class="check" viewBox="0 0 16 16"><path d="M6.2 11.6 2.6 8l1.1-1.1 2.5 2.5 6.1-6.1 1.1 1.1z"/></svg>';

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

export const menuOpen = () => !menu.hidden;
export function refreshMenu() {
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
export function closeMenu() {
  if (menu.hidden || menu.dataset.closing) return;
  btnMenu.classList.remove('on');
  if (!D(1)) { menu.hidden = true; return; }
  menu.dataset.closing = '1';
  menu.animate([{opacity:1}, {opacity:0, transform:'translateY(-4px) scale(.97)'}], {duration:D(130), easing:EASE_IN, fill:'forwards'})
    .finished.then(a => { menu.hidden = true; delete menu.dataset.closing; a.cancel(); }, () => {});
}
export const toggleMenu = () => menu.hidden ? openMenu() : closeMenu();
btnMenu.addEventListener('click', toggleMenu);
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
