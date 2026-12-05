// Reposiciona o que é desenhado por cima do documento quando o layout muda (largura, fontes, tema).
import {scroller, selBar, hoverBar, tint} from './dom.js';
import {state, find} from './state.js';
import {place} from './selection.js';
import {positionEditor} from './editor.js';
import {drawFindBoxes, drawRuler} from './find.js';

export function relayout() {
  place(selBar, state.sel, {snap:true}); place(tint, state.sel, {snap:true}); place(hoverBar, null);
  positionEditor(true);
  if (find.open) { drawFindBoxes(); drawRuler(); }
}
let lastW = 0;
new ResizeObserver(() => { if (scroller.clientWidth !== lastW) { lastW = scroller.clientWidth; relayout(); } }).observe(scroller);
document.fonts && document.fonts.ready.then(relayout);
