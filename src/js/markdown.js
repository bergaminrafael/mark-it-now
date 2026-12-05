// markdown-it com mapa de linhas (data-l="início:fim" em cada bloco), tarefas, âncoras e HTML sanitizado.
// Não toca no DOM ao ser importado (os testes de unidade usam o `md` no Node).
import {esc, slugify, SCHEME, decodeSafe} from './text.js';

let tpl = null;

/** null se o markdown-it não carregou (o main.js mostra o erro). */
export const md = window.markdownit ? window.markdownit({
  html:true, linkify:true, typographer:true,
  highlight(str, lang) {
    if (window.hljs && lang && hljs.getLanguage(lang)) { try { return hljs.highlight(str, {language:lang, ignoreIllegals:true}).value; } catch {} }
    return '';
  }
}) : null;

if (md) {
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
  // âncoras no formato do GitHub; data-slug em vez de id: não colide com nada da página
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
  // sem o DOMPurify, o HTML embutido vira texto
  if (!window.DOMPurify) md.set({html:false});
}

/* Segurança: o HTML embutido passa pelo DOMPurify (sem scripts, eventos, estilos, formulários),
   e a CSP do app bloqueia scripts inline de qualquer forma. */
const PURIFY = {FORBID_TAGS:['style', 'form', 'input', 'button', 'textarea', 'select', 'link', 'meta', 'base'], FORBID_ATTR:['style']};

function fixMedia(root) { // imagens relativas: servidas pelo app (protocolo doc://) a partir da pasta do documento
  if (!window.__TAURI__) return;
  for (const img of root.querySelectorAll('img[src]')) {
    const src = img.getAttribute('src');
    if (!src || SCHEME.test(src) || src.startsWith('//') || src.startsWith('#')) continue;
    img.setAttribute('src', 'doc://localhost/' + encodeURIComponent(decodeSafe(src.split(/[?#]/)[0])));
  }
}

/** Renderiza o markdown num DocumentFragment (reaproveitado: consuma antes da próxima chamada). */
export function renderHtml(src) {
  const env = {};
  let html = md.render(src, env);
  if (env.html) html = DOMPurify.sanitize(html, PURIFY);
  tpl = tpl || document.createElement('template');
  tpl.innerHTML = html;
  fixMedia(tpl.content);
  return tpl.content;
}
