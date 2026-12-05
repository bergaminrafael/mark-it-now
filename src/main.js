/* Mark It Now — ponto de entrada.
   Os módulos ficam em js/ (um assunto por arquivo):
     dom, prefs, state      ambiente, elementos, preferências e estado compartilhado
     text, mdline           funções puras (busca, substituição, slug, realce das linhas de contexto)
     markdown               markdown-it com mapa de linhas e HTML sanitizado
     blocks, selection      árvore de blocos, geometria, seleção e navegação
     render                 aplicar a fonte com diff + animações, desfazer/refazer
     editor                 mini editor (CodeMirror)
     find                   localizar e substituir
     files, links           abrir/salvar/disco, links entre documentos
     theme, menu, ui        aparência, menu, OSD, toasts e diálogos
     input, layout          mouse/teclado, reposicionamento
   Módulos com dependência circular só se usam dentro de funções, nunca no nível de cima. */
import {$, root, TAURI, doc, scroller} from './js/dom.js';
import {syncSpeed, mqReduce} from './js/prefs.js';
import {state, find} from './js/state.js';
import {md} from './js/markdown.js';
import {select, move} from './js/selection.js';
import {openEditor, closeEditor} from './js/editor.js';
import {openFind, closeFind, runFind} from './js/find.js';
import {loadDocument, loadFile} from './js/files.js';
import {startAppearance, applySystemAppearance} from './js/theme.js';
import {toast} from './js/ui.js';
import './js/input.js';
import './js/layout.js';

if (!md) {
  doc.innerHTML = '<div class="fail"><b>Não consegui carregar o markdown-it.</b><br>Rode <code>npm install</code> para copiar as bibliotecas para src/vendor.</div>';
} else {
  syncSpeed();
  mqReduce.addEventListener('change', syncSpeed);
  startAppearance();
  const loadSample = () => loadDocument($('sample').textContent.replace(/^\n/, ''), 'PLANO-DE-TESTES.md', 'exemplo embutido');
  if (TAURI) TAURI.core.invoke('initial_file').then(f => f ? loadFile(f) : loadSample(), err => { loadSample(); toast(`Não consegui abrir: ${err}`); });
  else loadSample();
  if (root.classList.contains('standalone')) scroller.focus({preventScroll:true});
  // para os testes de interface (dev/e2e)
  window.__proto = {state, find, loadDocument, select, openEditor, closeEditor, move, applySystemAppearance, openFind, closeFind, runFind};
}
