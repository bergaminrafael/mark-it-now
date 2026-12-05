// Preferências (localStorage) e velocidade das animações.
import {root} from './dom.js';

export const EASE_OUT = 'cubic-bezier(.16,1,.3,1)';
export const EASE_IN = 'cubic-bezier(.4,0,1,1)';
export const ACCENTS = {blue:'#3584e4',teal:'#2190a4',green:'#3a944a',yellow:'#c88800',orange:'#ed5b00',red:'#e62d42',pink:'#d56199',purple:'#9141ac',slate:'#6f8396'};
export const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');

export const prefs = (() => {
  const d = {v:2,scheme:'system',accent:'system',doc:'adwaita',floating:true,live:true,dim:true,slow:false,findCase:false,findWord:false,findRegex:false};
  try {
    const saved = JSON.parse(localStorage.getItem('mark-it-now.prefs') || localStorage.getItem('mdproto.prefs') || '{}');
    if (!saved.v) delete saved.accent; // v1 não tinha "cor do sistema": passa a seguir o sistema
    return {...d, ...saved, v:2};
  } catch { return d; }
})();
export const savePrefs = () => { try { localStorage.setItem('mark-it-now.prefs', JSON.stringify(prefs)); } catch {} };

const speed = () => mqReduce.matches ? 0 : (prefs.slow ? 5 : 1);
/** Duração ajustada: 0 com "reduzir movimento", ×5 em câmera lenta. `D(1)` é falso quando não há animação. */
export const D = ms => ms * speed();
export const syncSpeed = () => root.style.setProperty('--s', String(speed() || 0.001));
