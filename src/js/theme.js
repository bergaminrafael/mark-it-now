// Claro/escuro, cor de destaque, tema do documento, fontes e botões da janela.
// "Sistema" = o que o portal XDG informa (lido pelo Rust); fora do app, prefers-color-scheme do navegador.
import {root, TAURI, win} from './dom.js';
import {prefs, savePrefs, ACCENTS, D, EASE_OUT} from './prefs.js';
import {refreshMenu, menuOpen} from './menu.js';
import {relayout} from './layout.js';

const mqDark = matchMedia('(prefers-color-scheme: dark)');
export let sys = null; // {colorScheme, accent, highContrast, uiFont, monoFont, documentFont, buttonLayout}

const systemDark = () => sys ? sys.colorScheme === 'dark' : mqDark.matches;
const wantsDark = () => prefs.scheme === 'dark' || (prefs.scheme === 'system' && systemDark());
export function applyScheme() {
  root.classList.toggle('dark', wantsDark());
  root.classList.toggle('hc', !!(sys && sys.highContrast));
}
mqDark.addEventListener('change', () => { if (prefs.scheme === 'system' && !sys) applyScheme(); });
const accentColor = () => prefs.accent === 'system' ? ((sys && sys.accent) || ACCENTS.blue) : (ACCENTS[prefs.accent] || ACCENTS.blue);
export const applyAccent = () => root.style.setProperty('--accent', accentColor());

/** origin: o botão clicado; a troca claro/escuro abre num círculo a partir dele. */
export function setScheme(mode, origin) {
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
export function setAccent(key) {
  prefs.accent = key; savePrefs();
  applyAccent();
  refreshMenu();
}
export function setDocTheme(key) {
  if (prefs.doc === key) return;
  prefs.doc = key; savePrefs();
  const run = () => { root.dataset.doc = key; refreshMenu(); relayout(); };
  if (document.startViewTransition && D(1)) document.startViewTransition(run); else run();
}

/* ---------------- aparência do sistema (portal XDG, via Rust) ---------------- */
const cssFamily = f => f && f.family ? `"${f.family.replace(/["\\]/g, '')}"` : null;
function setVar(name, value) { value ? root.style.setProperty(name, value) : root.style.removeProperty(name); }
export function applySystemAppearance(a) {
  const wasDark = root.classList.contains('dark');
  sys = a || null;
  const run = () => {
    applyScheme(); applyAccent();
    setVar('--sys-ui-font', cssFamily(sys && sys.uiFont));
    setVar('--sys-mono-font', cssFamily(sys && sys.monoFont));
    setVar('--sys-doc-font', cssFamily(sys && sys.documentFont));
    renderWindowButtons(sys && sys.buttonLayout);
    if (menuOpen()) refreshMenu();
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

/** Aplica as preferências salvas e, no app, passa a seguir a aparência do sistema. */
export function startAppearance() {
  root.dataset.doc = prefs.doc;
  applyAccent();
  applyScheme();
  if (!TAURI) return;
  TAURI.event.listen('appearance', e => applySystemAppearance(e.payload));
  TAURI.core.invoke('get_appearance').then(a => applySystemAppearance(a), () => applySystemAppearance(null));
  setTimeout(() => { if (root.classList.contains('booting')) applySystemAppearance(sys); }, 800); // nunca fica invisível
}
