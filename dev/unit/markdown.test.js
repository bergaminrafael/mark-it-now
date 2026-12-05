// Renderização (src/js/markdown.js): o mapa de linhas é o que liga cada bloco ao seu trecho do markdown.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import markdownit from 'markdown-it';

// o módulo lê o markdown-it e o DOMPurify de window, como no app
globalThis.window = {markdownit, DOMPurify: {}};
const {md} = await import('../../src/js/markdown.js');
const html = src => md.render(src, {});

test('cada bloco leva data-l com as linhas (início:fim) do markdown', () => {
  const out = html('# Título\n\nUm parágrafo\nem duas linhas.\n\n- a\n- b\n');
  assert.match(out, /<h1 data-l="0:1"/);
  assert.match(out, /<p data-l="2:4">Um parágrafo/);
  assert.match(out, /<ul data-l="5:7">/);
  assert.match(out, /<li data-l="5:6">/);
  assert.match(out, /<li data-l="6:7">/);
});

test('blocos de código e HTML embutido também são mapeados', () => {
  const out = html('texto\n\n```js\nconst a = 1;\n```\n\n<div>cru</div>\n');
  assert.match(out, /<pre data-l="2:5" data-lang="js">/);
  assert.match(out, /<div class="raw" data-l="6:7"><div>cru<\/div>/);
});

test('linguagem do bloco de código é escapada', () => {
  assert.match(html('```"><script>\nx\n```\n'), /data-lang="&quot;&gt;&lt;script&gt;"/);
});

test('âncoras no formato do GitHub, com sufixo nas repetidas', () => {
  const out = html('# Olá Mundo\n\n## Olá Mundo\n\n## `api()` v2\n');
  assert.deepEqual([...out.matchAll(/data-slug="([^"]*)"/g)].map(m => m[1]), ['olá-mundo', 'olá-mundo-1', 'api-v2']);
});

test('tarefas viram caixas marcáveis', () => {
  const out = html('- [ ] fazer\n- [x] feito\n');
  assert.match(out, /<li data-l="0:1" class="task-item"><span class="task" role="checkbox" aria-checked="false"><\/span>fazer/);
  assert.match(out, /<span class="task done" role="checkbox" aria-checked="true"><\/span>feito/);
});

test('env.html só é ligado quando o documento tem HTML (o DOMPurify só roda nesse caso)', () => {
  const env1 = {}, env2 = {}, env3 = {};
  md.render('só **markdown**', env1);
  md.render('texto com <b>tag</b>', env2);
  md.render('<div>\nbloco\n</div>', env3);
  assert.equal(env1.html, false);
  assert.equal(env2.html, true);
  assert.equal(env3.html, true);
});
