// Funções puras de src/js/text.js: busca, substituição, âncoras e linhas.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {esc, slugify, escRe, decodeSafe, buildRegex, execAll, lineStarts, lineAt, lineOffset, expandReplacement} from '../../src/js/text.js';

const opts = (o = {}) => ({findRegex: false, findWord: false, findCase: false, ...o});
const matches = (q, s, o) => [...s.matchAll(buildRegex(q, opts(o)))].map(m => m[0]);

test('esc escapa o que importa em HTML', () => {
  assert.equal(esc('<a href="x">&</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
});

test('slugify segue o formato de âncora do GitHub', () => {
  assert.equal(slugify('Olá, Mundo!'), 'olá-mundo');
  assert.equal(slugify('API v2.0 (beta)'), 'api-v20-beta');
  assert.equal(slugify('  a  b  '), 'a--b');
  assert.equal(slugify('snake_case e kebab-case'), 'snake_case-e-kebab-case');
  assert.equal(slugify('Ação ✔ concluída'), 'ação--concluída');
});

test('decodeSafe não explode com % inválido', () => {
  assert.equal(decodeSafe('a%20b'), 'a b');
  assert.equal(decodeSafe('100%'), '100%');
});

test('escRe: o texto vira literal', () => {
  const s = 'a.b*c+(d)?[e]{f}|g^h$i\\j';
  assert.ok(new RegExp(escRe(s)).test(s));
  assert.ok(!new RegExp(escRe('a.b')).test('axb'));
});

test('busca literal: caixa e caracteres especiais', () => {
  assert.deepEqual(matches('a.b', 'a.b axb A.B'), ['a.b', 'A.B']);
  assert.deepEqual(matches('a.b', 'a.b axb A.B', {findCase: true}), ['a.b']);
  assert.doesNotThrow(() => buildRegex('(', opts()));
});

test('palavra inteira respeita letras acentuadas', () => {
  assert.deepEqual(matches('gato', 'gato gatos o gato, pégato', {findWord: true}), ['gato', 'gato']);
  assert.deepEqual(matches('café', 'café cafés', {findWord: true}), ['café']);
  assert.deepEqual(matches('ação', 'ação ações reação', {findWord: true}), ['ação']);
});

test('regex: válida, inválida e sintaxe tolerada sem a flag u', () => {
  assert.deepEqual(matches('\\d+', 'a1 b22', {findRegex: true}), ['1', '22']);
  assert.throws(() => buildRegex('(', opts({findRegex: true})));
  // \: é inválido com a flag u; a busca cai para a regex sem u em vez de dar erro
  const re = buildRegex('a\\:b', opts({findRegex: true}));
  assert.ok(!re.unicode);
  assert.ok(re.test('a:b'));
});

test('execAll: pula ocorrências vazias e respeita o limite', () => {
  assert.deepEqual(execAll(/x*/g, 'axxbx', 10), [1, 3, 4, 5]);
  assert.deepEqual(execAll(/a/g, 'aaaa', 2), [0, 1, 1, 2]);
});

test('linhas: início, linha de um offset e offset de uma linha', () => {
  const src = 'um\ndois\n\nquatro';
  const ls = lineStarts(src);
  assert.deepEqual(ls, [0, 3, 8, 9]);
  assert.equal(lineAt(ls, 0), 0);
  assert.equal(lineAt(ls, 4), 1);
  assert.equal(lineAt(ls, 8), 2);
  assert.equal(lineAt(ls, 12), 3);
  assert.equal(lineOffset(src, 3), 9);
  assert.equal(lineOffset(src, 99), src.length);
});

test('substituição com regex: grupos, nomes e escapes', () => {
  const input = 'nome: Ana';
  const m = /(?<k>\w+): (\w+)/.exec(input);
  assert.equal(expandReplacement('$2 ($1)', m, input), 'Ana (nome)');
  assert.equal(expandReplacement('$<k>=$&', m, input), 'nome=nome: Ana');
  assert.equal(expandReplacement('$$1 \\n\\t\\\\', m, input), '$1 \n\t\\');
  assert.equal(expandReplacement('$10', m, input), 'nome0'); // $1 seguido de "0"
  assert.equal(expandReplacement('$9', m, input), '$9');      // grupo inexistente: literal
  assert.equal(expandReplacement('$<x>', m, input), '');      // nome inexistente: vazio
  const m2 = /b/.exec('abc');
  assert.equal(expandReplacement("[$`|$']", m2, 'abc'), '[a|c]');
});
