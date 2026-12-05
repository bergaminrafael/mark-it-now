// Realce de sintaxe linha a linha do markdown, para as linhas de contexto em volta do mini editor.
// Função pura (string → HTML): sem DOM.
import {esc} from './text.js';

const mk = t => `<span class="t-mk">${esc(t)}</span>`;

export function hlInline(s) {
  const re = /(`+)(.+?)\1|(\*\*|__)(?=\S)(.+?)\3|(?<![\w*])(\*|_)(?=\S)(.+?)\5(?![\w*])|~~(.+?)~~|(!?\[)([^\]]*)\]\(([^)\s]*)\)|(<\/?[a-zA-Z][^>]*>)|(https?:\/\/[^\s<>()]+)/g;
  let out = '', last = 0, m;
  while ((m = re.exec(s))) {
    out += esc(s.slice(last, m.index));
    if (m[1]) out += `<span class="t-code">${esc(m[0])}</span>`;
    else if (m[3]) out += mk(m[3]) + `<span class="t-strong">${hlInline(m[4])}</span>` + mk(m[3]);
    else if (m[5]) out += mk(m[5]) + `<span class="t-em">${hlInline(m[6])}</span>` + mk(m[5]);
    else if (m[7] !== undefined) out += mk('~~') + `<span class="t-del">${hlInline(m[7])}</span>` + mk('~~');
    else if (m[8]) out += mk(m[8]) + `<span class="t-link">${hlInline(m[9])}</span>` + mk('](') + `<span class="t-url">${esc(m[10])}</span>` + mk(')');
    else if (m[11]) out += `<span class="t-tag">${esc(m[11])}</span>`;
    else out += `<span class="t-url">${esc(m[0])}</span>`;
    last = re.lastIndex;
  }
  return out + esc(s.slice(last));
}

/** st = {fence:boolean}: estado entre linhas (dentro de bloco de código). */
export function hlLine(line, st) {
  let m;
  if (st.fence) {
    if (/^\s*(`{3,}|~{3,})\s*$/.test(line)) { st.fence = false; return mk(line); }
    return `<span class="t-codeblock">${esc(line)}</span>`;
  }
  if ((m = /^(\s*)(`{3,}|~{3,})(.*)$/.exec(line))) { st.fence = true; return esc(m[1]) + mk(m[2]) + `<span class="t-lang">${esc(m[3])}</span>`; }
  if ((m = /^(#{1,6})(\s.*)?$/.exec(line))) return mk(m[1]) + `<span class="t-h">${hlInline(m[2] || '')}</span>`;
  if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(line)) return mk(line);
  if ((m = /^(\s*>+ ?)(.*)$/.exec(line))) return mk(m[1]) + `<span class="t-quote">${hlInline(m[2])}</span>`;
  if (/^\s*\|/.test(line)) {
    if (/^\s*\|?[\s:|-]+\|?\s*$/.test(line) && line.includes('-')) return mk(line);
    return line.split('|').map(hlInline).join(mk('|'));
  }
  if ((m = /^(\s*)([-*+]|\d+[.)])(\s+)(\[[ xX]\](?=\s))?(.*)$/.exec(line)))
    return esc(m[1]) + mk(m[2]) + esc(m[3]) + (m[4] ? `<span class="t-task">${esc(m[4])}</span>` : '') + hlInline(m[5]);
  return hlInline(line);
}
