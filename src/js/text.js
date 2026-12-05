// Funções puras sobre texto: sem DOM, podem ser testadas no Node.

export const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// âncoras no formato do GitHub (#meu-titulo)
export const slugify = s => s.trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '').replace(/\s/g, '-');

export const SCHEME = /^[a-z][a-z0-9+.-]*:/i;
export const decodeSafe = s => { try { return decodeURIComponent(s); } catch { return s; } };
export const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Regex da busca. Opções com os nomes das preferências: findRegex, findWord, findCase. */
export function buildRegex(q, {findRegex, findWord, findCase}) {
  const body = findRegex ? q : escRe(q), ci = findCase ? '' : 'i';
  try {
    return new RegExp(findWord ? `(?<![\\p{L}\\p{N}_])(?:${body})(?![\\p{L}\\p{N}_])` : body, 'gmu' + ci);
  } catch (err) {
    if (!findRegex) throw err;
    // sem a flag u a sintaxe é mais tolerante (ex.: \: ou \-); "palavra" vira \w mais as letras latinas acentuadas
    return new RegExp(findWord ? `(?<![\\w\\u00C0-\\u024F])(?:${body})(?![\\w\\u00C0-\\u024F])` : body, 'gm' + ci);
  }
}

export function execAll(re, str, max) { // [início, fim, início, fim…] das ocorrências não vazias
  const out = [];
  let m;
  re.lastIndex = 0;
  while ((m = re.exec(str))) {
    if (!m[0].length) { re.lastIndex++; continue; }
    if (out.push(m.index, m.index + m[0].length) >= max * 2) break;
  }
  return out;
}

export function lineStarts(src) {
  const ls = [0];
  for (let i = src.indexOf('\n'); i >= 0; i = src.indexOf('\n', i + 1)) ls.push(i + 1);
  return ls;
}
export function lineAt(ls, off) {
  let lo = 0, hi = ls.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (ls[mid] <= off) lo = mid; else hi = mid - 1; }
  return lo;
}
export function lineOffset(src, line) {
  let o = 0;
  for (let i = 0; i < line; i++) { const n = src.indexOf('\n', o); if (n < 0) return src.length; o = n + 1; }
  return o;
}

// Substituição com regex: $& $1…$99 $<nome> $` $' $$ como no JavaScript, mais \n, \t e \\.
export function expandReplacement(tpl, m, input) {
  return tpl.replace(/\$(?:(\$)|(&)|(`)|(')|(\d{1,2})|<([^>]*)>)|\\([nt\\])/g, (all, dollar, amp, pre, post, num, name, bs) => {
    if (bs) return bs === 'n' ? '\n' : bs === 't' ? '\t' : '\\';
    if (dollar) return '$';
    if (amp) return m[0];
    if (pre) return input.slice(0, m.index);
    if (post) return input.slice(m.index + m[0].length);
    if (name !== undefined) return m.groups ? (m.groups[name] ?? '') : all;
    const n = +num;
    if (n < m.length) return m[n] ?? '';
    if (num.length === 2 && +num[0] < m.length) return (m[+num[0]] ?? '') + num[1];
    return all;
  });
}
