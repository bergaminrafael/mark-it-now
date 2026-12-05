// Realce das linhas de contexto do mini editor (src/js/mdline.js).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hlLine, hlInline} from '../../src/js/mdline.js';

const line = s => hlLine(s, {fence: false});
const text = html => html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

test('o texto visível é sempre a linha original', () => {
  for (const s of ['# Título *ênfase*', '- [x] tarefa com `código`', '> citação **forte**', '| a | b |', '[link](http://x.y) e <b>tag</b>', '1. item ~~riscado~~'])
    assert.equal(text(line(s)), s);
});

test('nunca deixa HTML do documento passar cru', () => {
  const out = line('<script>alert(1)</script> & "x"');
  assert.ok(!out.includes('<script>'));
  assert.ok(out.includes('&lt;script&gt;'));
});

test('marca título, lista, tarefa, citação e tabela', () => {
  assert.match(line('## Seção'), /t-h/);
  assert.match(line('- [ ] fazer'), /t-task/);
  assert.match(line('> dito'), /t-quote/);
  assert.equal(line('|---|:-:|'), '<span class="t-mk">|---|:-:|</span>');
  assert.match(hlInline('**forte** e *leve* e `cod`'), /t-strong.*t-em.*t-code/);
});

test('bloco de código: o estado atravessa as linhas', () => {
  const st = {fence: false};
  assert.match(hlLine('```js', st), /t-lang/);
  assert.equal(st.fence, true);
  assert.match(hlLine('# não é título', st), /t-codeblock/);
  hlLine('```', st);
  assert.equal(st.fence, false);
  assert.match(hlLine('# título', st), /t-h/);
});
