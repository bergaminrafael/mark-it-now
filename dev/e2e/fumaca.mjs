// Testes de fumaça da interface: o app de verdade (Tauri + WebKitGTK) controlado pelo tauri-driver.
// Roda dentro do container, por dev/e2e/run.sh. Variáveis:
//   E2E_APP_BIN  binário do app (obrigatória)
//   E2E_DRIVER   endereço do tauri-driver (padrão http://127.0.0.1:4444)
//   E2E_ONLY     roda só os testes cujo nome contém este texto
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { Session, waitForDriver } from './webdriver.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'out');
const FIX = path.join(HERE, 'fixtures');
const DRIVER = process.env.E2E_DRIVER || 'http://127.0.0.1:4444';
const APP = process.env.E2E_APP_BIN;
const ONLY = process.env.E2E_ONLY || '';
if (!APP) { console.error('E2E_APP_BIN não definida'); process.exit(2); }

const c = process.stdout.isTTY ? {g: '\x1b[32m', r: '\x1b[31m', d: '\x1b[2m', b: '\x1b[1m', x: '\x1b[0m'} : {g: '', r: '', d: '', b: '', x: ''};
const info = msg => console.log(`  ${c.d}· ${msg}${c.x}`);
class Falha extends Error {}
const ok = (cond, msg) => { if (!cond) throw new Falha(msg); };

/* ---- sessões: uma por fixture, reaproveitada entre os testes ---- */
const sessions = new Map();
async function open(file) {
  if (sessions.has(file)) return sessions.get(file);
  for (const [f, s] of sessions) { await s.close(); sessions.delete(f); } // um app aberto por vez
  const s = await Session.create(DRIVER, {application: APP, args: [file]});
  sessions.set(file, s);
  // pronto = documento carregado, blocos no #doc e aparência aplicada (a classe booting deixa a página invisível)
  await s.waitFor(() => window.__proto && __proto.state.src.length > 0 &&
    document.querySelector('#doc > *') && !document.documentElement.classList.contains('booting'),
    {timeout: 15000, msg: 'app carregar o documento'});
  // e a entrada terminar (fade da janela e blocos deslizando): screenshots e posições já no estado final
  await s.waitFor(() => getComputedStyle(document.getElementById('app')).opacity === '1', {timeout: 5000, msg: 'janela aparecer'});
  await settle(s);
  return s;
}
// espera as animações finitas acabarem (as infinitas, como o cursor piscando do CodeMirror, não contam)
const settle = (s, timeout = 5000) => s.waitFor(() => document.getAnimations().every(a =>
  a.playState !== 'running' || a.effect?.getComputedTiming().endTime === Infinity), {timeout, msg: 'animações terminarem'});
const shot = async (s, name) => { await settle(s); await s.screenshot(path.join(OUT, name)); };

/* ---- testes ---- */
const tests = [];
const test = (name, file, fn) => tests.push({name, file, fn});

test('documento renderiza', path.join(FIX, 'basico.md'), async s => {
  const r = await s.exec(() => ({
    blocks: document.querySelectorAll('#doc > *').length,
    h1: document.querySelector('#doc h1')?.textContent,
    li: document.querySelectorAll('#doc li').length,
    pre: !!document.querySelector('#doc pre'),
    file: document.getElementById('fileName').textContent,
    ua: navigator.userAgent,
  }));
  info(r.ua);
  ok(r.blocks >= 5, `esperava ≥ 5 blocos em #doc, há ${r.blocks}`);
  ok(r.h1 === 'Documento de teste', `título: ${JSON.stringify(r.h1)}`);
  ok(r.li === 3, `esperava 3 itens de lista, há ${r.li}`);
  ok(r.pre, 'bloco de código não renderizou');
  ok(r.file === 'basico.md', `nome do arquivo no cabeçalho: ${JSON.stringify(r.file)}`);
});

test('teclado: ↓ seleciona, Enter abre o mini editor, Esc fecha', path.join(FIX, 'basico.md'), async s => {
  const foco = await s.exec(() => document.activeElement?.id || document.activeElement?.tagName);
  info(`foco inicial: ${foco}`);
  await s.press('ArrowDown');
  const sel = await s.waitFor(() => __proto.state.sel && __proto.state.sel.tagName, {msg: 'seleção após ↓'});
  info(`selecionado: <${sel.toLowerCase()}>`);
  ok(sel === 'H1', `↓ deveria selecionar o primeiro bloco (H1), selecionou ${sel}`);
  await s.press('ArrowDown');
  const sel2 = await s.waitFor(() => __proto.state.sel?.tagName === 'P' && 'P', {msg: 'segundo ↓ selecionar o parágrafo'});
  ok(sel2 === 'P', 'segundo ↓');

  await s.press('Enter');
  const ed = await s.waitFor(() => {
    const cm = document.querySelector('#editor .cm-content');
    return __proto.state.editing && cm && !document.getElementById('editor').hidden &&
      {focado: cm.contains(document.activeElement), texto: cm.textContent};
  }, {timeout: 8000, msg: 'mini editor (CodeMirror) abrir'});
  info(`CodeMirror com foco: ${ed.focado}; conteúdo: ${JSON.stringify(ed.texto.slice(0, 40))}…`);
  ok(ed.texto.startsWith('Primeiro parágrafo'), `o editor deveria mostrar o markdown do parágrafo: ${JSON.stringify(ed.texto)}`);
  ok(ed.focado, 'o CodeMirror deveria receber o foco ao abrir');
  await shot(s, '2-editor-aberto.png');
  const vis = await s.exec(() => { // o editor está mesmo na tela, por cima do parágrafo?
    const r = document.getElementById('editor').getBoundingClientRect(), cs = getComputedStyle(document.getElementById('editor'));
    return {w: Math.round(r.width), h: Math.round(r.height), opacity: cs.opacity, visibility: cs.visibility};
  });
  info(`editor: ${vis.w}×${vis.h}px, opacity ${vis.opacity}`);
  ok(vis.w > 100 && vis.h > 20 && vis.opacity === '1' && vis.visibility === 'visible', `editor invisível: ${JSON.stringify(vis)}`);

  await s.press('Escape');
  await s.waitFor(() => !__proto.state.editing && document.getElementById('editor').hidden, {timeout: 5000, msg: 'Esc fechar o editor'});
  const selDepois = await s.exec(() => __proto.state.sel?.tagName);
  ok(selDepois === 'P', `Esc no editor deveria manter o bloco selecionado (seleção: ${selDepois})`);
  const dirty = await s.exec(() => __proto.state.src !== __proto.state.saved);
  ok(!dirty, 'abrir e fechar o editor sem mudar nada não deveria sujar o documento');
});

test('Ctrl+F: realces (CSS Custom Highlight API) e contador', path.join(FIX, 'basico.md'), async s => {
  const api = await s.exec(() => ({css: !!(window.CSS && CSS.highlights), ctor: typeof window.Highlight}));
  info(`CSS.highlights: ${api.css}; Highlight: ${api.ctor}`);
  ok(api.css && api.ctor === 'function', 'WebKitGTK sem CSS Custom Highlight API');

  await s.press('Escape'); // sai da seleção, para a busca partir do topo
  await s.press('Ctrl+F');
  await s.waitFor(() => !document.getElementById('find').hidden && document.activeElement?.id === 'findInput',
    {msg: 'barra de busca abrir com foco no campo'});
  await s.type('marcador');
  const r = await s.waitFor(() => {
    const t = document.getElementById('findCount').textContent, h = CSS.highlights.get('find');
    return /^1 de \d/.test(t) && h && h.size > 0 && {contador: t, realces: h.size, atual: CSS.highlights.get('find-cur')?.size ?? 0,
      ranges: [...h].map(r => r.toString())};
  }, {timeout: 5000, msg: 'contador "1 de N" e realces'});
  info(`contador: "${r.contador}"; realces: ${r.realces} (${r.ranges.join(', ')}); atual: ${r.atual}`);
  ok(r.contador === '1 de 3', `contador: ${JSON.stringify(r.contador)}`);
  ok(r.realces === 3, `esperava 3 realces exatos, há ${r.realces}`);
  ok(r.ranges.every(t => t.toLowerCase() === 'marcador'), `realces fora do lugar: ${r.ranges}`);
  ok(r.atual === 1, 'a ocorrência atual deveria ter realce próprio (find-cur)');
  await shot(s, '3-busca-realces.png');

  await s.press('Enter'); // próxima
  await s.waitFor(() => document.getElementById('findCount').textContent === '2 de 3', {msg: 'Enter ir para "2 de 3"'});
  await s.press('Escape');
  await s.waitFor(() => !__proto.find.open && !CSS.highlights.has('find'), {msg: 'Esc fechar a busca e limpar os realces'});
});

test('regex catastrófica não trava a janela', path.join(FIX, 'regex-lenta.md'), async s => {
  const temWorker = await s.exec(() => typeof Worker);
  ok(temWorker === 'function', `Worker indisponível: ${temWorker}`);
  await s.press('Ctrl+F');
  await s.waitFor(() => document.activeElement?.id === 'findInput', {msg: 'foco no campo de busca'});
  const regexOn = () => document.querySelector('[data-opt=findRegex]').getAttribute('aria-pressed') === 'true';
  if (!(await s.exec(regexOn))) await s.press('Alt+R');
  ok(await s.exec(regexOn), 'Alt+R deveria ligar o modo regex');

  await s.type('(a+)+$');
  // enquanto o worker gira, a página tem que continuar respondendo
  const t0 = Date.now();
  const lat = [];
  let msg = '';
  while (Date.now() - t0 < 6000) {
    const t = Date.now();
    msg = await s.exec(() => document.getElementById('findCount').textContent);
    lat.push(Date.now() - t);
    if (msg === 'Regex lenta demais' || msg === 'Sem resultados') break; // o JavaScriptCore pode desistir sozinho (limite de retrocesso)
    await new Promise(r => setTimeout(r, 50));
  }
  info(`"${msg}" após ~${Date.now() - t0} ms; resposta da página: máx ${Math.max(...lat)} ms em ${lat.length} consultas`);
  ok(msg === 'Regex lenta demais' || msg === 'Sem resultados', `a busca deveria terminar (worker com prazo ou limite do motor): ${JSON.stringify(msg)}`);
  ok(Math.max(...lat) < 500, `a página travou enquanto a regex rodava (${Math.max(...lat)} ms sem responder)`);
  await shot(s, '4-regex-lenta.png');

  // o worker foi descartado; uma busca nova cria outro e funciona
  await s.press('Backspace');
  const r = await s.waitFor(() => /^1 de \d/.test(document.getElementById('findCount').textContent) &&
    document.getElementById('findCount').textContent, {timeout: 5000, msg: 'busca voltar a funcionar após apagar o $'});
  info(`após apagar o $: "${r}"`);
});

/* ---- documento: imagens, links, segurança, arquivo mudando no disco (issues #1–#5) ---- */
const LINKS = path.join(FIX, 'links', 'README.md');
// Ctrl+clique sintético no link cujo texto contém `texto`
const ctrlClick = (s, texto) => s.exec(t => {
  const a = [...document.querySelectorAll('#doc a')].find(a => a.textContent.includes(t));
  if (!a) return false;
  a.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true, ctrlKey: true}));
  return true;
}, texto);
const lastToast = s => s.exec(() => document.querySelector('.toast span')?.textContent || '');

test('imagens relativas carregam pelo protocolo doc://', LINKS, async s => {
  const imgs = await s.waitFor(() => {
    const l = [...document.querySelectorAll('#doc img')];
    return l.length === 4 && l.every(i => i.complete) && l.map(i => ({src: i.getAttribute('src'), w: i.naturalWidth, alt: i.alt}));
  }, {timeout: 8000, msg: '4 imagens terminarem de carregar'});
  for (const i of imgs) info(`${i.w ? 'carregou' : 'quebrada'} (${i.w}px): ${decodeURIComponent(i.src)}`);
  ok(imgs.every(i => i.src.startsWith('doc://localhost/')), 'as imagens relativas deveriam usar doc://');
  ok(imgs.filter(i => i.w > 0).length === 3, 'as 3 referências ao ponto.svg (pasta, raiz do repositório, ./ em HTML) deveriam carregar');
  ok(imgs.find(i => i.alt === 'nada').w === 0, 'a imagem inexistente deveria aparecer quebrada');
  // fora da raiz do documento e fora da lista de tipos de imagem: recusado
  const fora = await s.execAsync(() => {
    const t = src => new Promise(r => { const i = new Image(); i.onload = () => r('carregou'); i.onerror = () => r('recusado'); i.src = src; });
    return Promise.all([t('doc://localhost/' + encodeURIComponent('../../../../../etc/hostname')),
                        t('doc://localhost/' + encodeURIComponent('/etc/hostname')),
                        t('doc://localhost/' + encodeURIComponent('outro.md'))]);
  });
  info(`fora da raiz / não imagem: ${fora.join(', ')}`);
  ok(fora.every(r => r === 'recusado'), 'o protocolo doc:// não pode servir arquivos fora da raiz nem que não sejam imagens');
  await shot(s, 'links-imagens.png');
});

test('links: âncora, outro .md com seção, Alt+← volta, inexistente', LINKS, async s => {
  ok(await ctrlClick(s, 'Esta página'), 'link #imagens não encontrado');
  const h = await s.waitFor(() => __proto.state.sel?.dataset.slug, {msg: 'âncora selecionar o título'});
  info(`#imagens → título "${h}"`);
  ok(h === 'imagens', `âncora selecionou ${h}`);

  ok(await ctrlClick(s, 'Outro arquivo'), 'link outro.md não encontrado');
  const r = await s.waitFor(() => document.getElementById('fileName').textContent === 'outro.md' && __proto.state.sel?.dataset.slug,
    {timeout: 5000, msg: 'abrir outro.md na seção'});
  info(`outro.md#segunda-parte → seleção "${r}"`);
  ok(r === 'segunda-parte', `seção selecionada: ${r}`);
  await shot(s, 'links-outro.png');

  await s.press('Alt+ArrowLeft');
  await s.waitFor(() => document.getElementById('fileName').textContent === 'README.md', {timeout: 5000, msg: 'Alt+← voltar ao README'});
  info('Alt+← voltou ao README.md');

  ok(await ctrlClick(s, 'Arquivo inexistente'), 'link sumiu.md não encontrado');
  const t = await s.waitFor(() => (document.querySelector('.toast span')?.textContent || '').includes('não encontrado') &&
    document.querySelector('.toast span').textContent, {msg: 'aviso de arquivo não encontrado'});
  info(`inexistente: "${t}"`);
});

test('alterações não salvas: pergunta antes de trocar de arquivo', LINKS, async s => {
  const arquivo = () => s.exec(() => document.getElementById('fileName').textContent);
  const sujo = () => s.exec(() => __proto.state.src !== __proto.state.saved);
  await s.exec(() => __proto.select(document.querySelector('#doc > p')));
  await s.press('Enter');
  await s.waitFor(() => __proto.state.editing, {timeout: 8000, msg: 'abrir o editor'});
  await s.type(' Editado.');
  await s.press('Escape');
  await s.waitFor(() => !__proto.state.editing && __proto.state.src.includes('Editado.'), {msg: 'aplicar a edição'});

  ok(await ctrlClick(s, 'Outro arquivo'), 'link outro.md não encontrado');
  const corpo = await s.waitFor(() => !document.getElementById('alert').hidden && document.getElementById('alertBody').textContent,
    {msg: 'diálogo de alterações não salvas'});
  ok(corpo.includes('README.md'), `texto do diálogo: ${corpo}`);
  await shot(s, 'nao-salvo.png');
  await s.press('Escape');
  await s.waitFor(() => document.getElementById('alert').hidden, {msg: 'Esc cancelar'});
  ok(await arquivo() === 'README.md' && await sujo(), 'cancelar deveria manter o arquivo e as alterações');
  info('Esc: cancelou, alterações mantidas');

  ok(await ctrlClick(s, 'Outro arquivo'), 'link outro.md não encontrado');
  await s.waitFor(() => !document.getElementById('alert').hidden, {msg: 'diálogo de novo'});
  await s.exec(() => document.querySelector('#alert [data-r=discard]').click());
  await s.waitFor(() => document.getElementById('fileName').textContent === 'outro.md', {timeout: 5000, msg: '"Descartar" abrir outro.md'});
  ok(!(await sujo()), 'outro.md não deveria abrir sujo');
  await s.press('Alt+ArrowLeft');
  await s.waitFor(() => document.getElementById('fileName').textContent === 'README.md', {timeout: 5000, msg: 'voltar ao README'});
  ok(!(await s.exec(() => __proto.state.src.includes('Editado.'))), 'a alteração descartada não deveria voltar');
  info('Descartar: abriu outro.md; ao voltar, o README está como no disco');
});

test('a janela nunca navega para fora do app', LINKS, async s => {
  const antes = await s.exec(() => location.href);
  ok(await ctrlClick(s, 'Site do GNOME'), 'link externo não encontrado'); // vai para o opener (navegador do sistema)
  await new Promise(r => setTimeout(r, 400));
  await s.exec(() => { location.href = 'https://example.com/'; });
  await new Promise(r => setTimeout(r, 800));
  const depois = await s.exec(() => location.href);
  info(`${antes} → ${depois}`);
  ok(depois === antes, `a janela navegou para ${depois}`);
});

test('HTML hostil não executa nem cobre a interface', path.join(FIX, 'seguranca.md'), async s => {
  await new Promise(r => setTimeout(r, 500));
  const r = await s.exec(() => {
    // a CSP sozinha também barra eventos inline, mesmo sem passar pelo DOMPurify
    document.getElementById('doc').insertAdjacentHTML('beforeend', '<img src="nada" onerror="window.__csp=1">');
    return new Promise(done => setTimeout(() => done({
      pwned: window.__pwned ?? null, csp: window.__csp ?? null,
      app: getComputedStyle(document.getElementById('app')).display,
      fixo: [...document.querySelectorAll('#doc *')].some(n => getComputedStyle(n).position === 'fixed'),
      iframe: !!document.querySelector('#doc iframe'), meta: !!document.querySelector('#doc meta'),
      texto: document.querySelector('#doc b')?.textContent, href: location.href,
    }), 400));
  });
  info(JSON.stringify(r));
  ok(r.pwned === null, `script do documento executou (${r.pwned})`);
  ok(r.csp === null, 'a CSP deveria bloquear eventos inline');
  ok(r.app !== 'none' && !r.fixo, 'o documento não pode esconder nem cobrir a interface');
  ok(!r.iframe && !r.meta, 'iframe/meta deveriam ser removidos');
  ok(r.texto === 'negrito', 'o HTML inofensivo deveria continuar');
  ok(r.href.startsWith('tauri:') || r.href.includes('tauri.localhost'), `a janela saiu do app: ${r.href}`);
});

const DISCO = path.join(OUT, 'disco.md');
const { writeFile: escrever } = await import('node:fs/promises');
await mkdir(OUT, {recursive: true});
await escrever(DISCO, '# No disco\n\nVersão um.\n');
test('arquivo mudou no disco: recarrega sozinho; com alterações, pergunta', DISCO, async s => {
  await escrever(DISCO, '# No disco\n\nVersão dois, escrita por outro programa.\n');
  await s.waitFor(() => document.getElementById('doc').textContent.includes('Versão dois'), {timeout: 5000, msg: 'recarregar sozinho'});
  ok(!(await s.exec(() => __proto.state.src !== __proto.state.saved)), 'após recarregar, o documento não deveria ficar sujo');
  info(`sem alterações locais: recarregou ("${await lastToast(s)}")`);

  // salvar pelo app não pode disparar o aviso de mudança no disco
  await s.press('ArrowDown', 'ArrowDown', 'Enter');
  await s.waitFor(() => __proto.state.editing, {timeout: 8000, msg: 'abrir o editor'});
  await s.type(' Local.');
  await s.press('Escape');
  await s.waitFor(() => !__proto.state.editing && __proto.state.src.includes('Local.'), {msg: 'aplicar a edição'});
  await s.press('Ctrl+S');
  await s.waitFor(() => __proto.state.src === __proto.state.saved, {msg: 'salvar'});
  await new Promise(r => setTimeout(r, 700));
  const t1 = await lastToast(s);
  info(`depois de salvar: "${t1}"`);
  ok(!t1.includes('mudou no disco'), 'o próprio salvamento disparou o aviso de mudança no disco');

  // com alterações locais: avisa e só recarrega se pedir
  await s.press('Enter');
  await s.waitFor(() => __proto.state.editing, {msg: 'abrir o editor de novo'});
  await s.type(' Mais.');
  await s.press('Escape');
  await s.waitFor(() => !__proto.state.editing && __proto.state.src !== __proto.state.saved, {msg: 'documento sujo'});
  await escrever(DISCO, '# No disco\n\nVersão três.\n');
  await s.waitFor(() => (document.querySelector('.toast span')?.textContent || '').includes('mudou no disco'), {timeout: 5000, msg: 'aviso "mudou no disco"'});
  ok(await s.exec(() => __proto.state.src.includes('Mais.')), 'não pode descartar as alterações locais sem perguntar');
  await shot(s, 'disco-aviso.png');
  await s.exec(() => document.querySelector('.toast button').click());
  await s.waitFor(() => document.getElementById('doc').textContent.includes('Versão três'), {msg: 'Recarregar'});
  info('com alterações locais: avisou; "Recarregar" trouxe a versão do disco');
  await s.press('Ctrl+Z');
  await s.waitFor(() => __proto.state.src.includes('Mais.'), {msg: 'Ctrl+Z voltar à versão local'});
  info('Ctrl+Z voltou à versão local');
});

test('menu, tema, tarefas, substituir e desfazer', path.join(FIX, 'interacao.md'), async s => {
  const src = () => s.exec(() => __proto.state.src);
  // menu: F10 abre; estilo escuro e tema "Livro" aplicam; Esc fecha
  await s.press('F10');
  await s.waitFor(() => !document.getElementById('menu').hidden, {msg: 'F10 abrir o menu'});
  await s.exec(() => document.querySelector('#menu [data-scheme=dark]').click());
  await s.waitFor(() => document.documentElement.classList.contains('dark'), {msg: 'estilo escuro'});
  await s.exec(() => document.querySelector('#menu [data-doc=livro]').click());
  await s.waitFor(() => document.documentElement.dataset.doc === 'livro', {msg: 'tema do documento "Livro"'});
  await shot(s, 'menu-escuro-livro.png');
  await s.press('Escape');
  await s.waitFor(() => document.getElementById('menu').hidden, {msg: 'Esc fechar o menu'});
  // volta ao padrão: as preferências ficam no localStorage e valeriam para os próximos testes
  await s.exec(() => { document.querySelector('#menu [data-scheme=system]').click(); document.querySelector('#menu [data-doc=adwaita]').click(); });
  await s.waitFor(() => document.documentElement.dataset.doc === 'adwaita', {msg: 'voltar ao tema padrão'});
  info('menu: escuro e "Livro" aplicados e desfeitos');

  // tarefa: clique marca no markdown; Ctrl+Z desfaz, Ctrl+Shift+Z refaz
  await s.exec(() => document.querySelector('#doc .task:not(.done)').click());
  await s.waitFor(() => __proto.state.src.includes('- [x] primeira tarefa'), {msg: 'clique marcar a tarefa'});
  await s.press('Ctrl+Z');
  await s.waitFor(() => __proto.state.src.includes('- [ ] primeira tarefa'), {msg: 'Ctrl+Z desmarcar'});
  await s.press('Ctrl+Shift+Z');
  await s.waitFor(() => __proto.state.src.includes('- [x] primeira tarefa'), {msg: 'Ctrl+Shift+Z marcar de novo'});
  await s.press('Ctrl+Z');
  info('tarefa: marcar, desfazer, refazer');

  // substituir todas (Ctrl+H, Ctrl+Enter) e "Desfazer" no toast
  await s.press('Ctrl+H');
  await s.waitFor(() => document.activeElement?.id === 'findInput', {msg: 'Ctrl+H com foco na busca'});
  await s.type('gato');
  await s.waitFor(() => / de 2$/.test(document.getElementById('findCount').textContent), {msg: 'achar 2 ocorrências'});
  await s.exec(() => document.getElementById('replaceInput').focus());
  await s.type('cão');
  await s.press('Ctrl+Enter');
  await s.waitFor(() => !__proto.state.src.includes('gato') && (__proto.state.src.match(/cão/g) || []).length === 2, {msg: 'substituir todas'});
  const t = await s.waitFor(() => document.querySelector('.toast span')?.textContent, {msg: 'toast da substituição'});
  ok(t === '2 ocorrências substituídas', `toast: ${JSON.stringify(t)}`);
  ok(await s.exec(() => document.getElementById('dirty').classList.contains('on')), 'documento deveria ficar marcado como alterado');
  await s.exec(() => document.querySelector('.toast button').click());
  await s.waitFor(() => (__proto.state.src.match(/gato/g) || []).length === 2, {msg: '"Desfazer" no toast'});
  ok(await src() === await s.exec(() => __proto.state.saved), 'depois de desfazer, o texto deveria voltar ao do disco');
  info(`substituir todas: "${t}"; Desfazer voltou ao original`);
  await s.press('Escape');

  // diálogo de atalhos: ? abre, Esc fecha
  await s.press('?');
  await s.waitFor(() => !document.getElementById('backdrop').hidden, {msg: '? abrir os atalhos'});
  await s.press('Escape');
  await s.waitFor(() => document.getElementById('backdrop').hidden, {msg: 'Esc fechar os atalhos'});
});

/* ---- execução ---- */
await mkdir(OUT, {recursive: true});
await waitForDriver(DRIVER);
const sel = tests.filter(t => t.name.includes(ONLY));
let falhas = 0;
console.log(`${c.b}testes de interface${c.x} ${c.d}(${path.basename(APP)})${c.x}`);
for (const [i, t] of sel.entries()) {
  const t0 = performance.now();
  let s = null;
  try {
    s = await open(t.file);
    await t.fn(s);
    console.log(`${c.g}✓${c.x} ${t.name} ${c.d}(${((performance.now() - t0) / 1000).toFixed(1)} s)${c.x}`);
  } catch (err) {
    falhas++;
    console.log(`${c.r}✗ ${t.name}${c.x} ${c.d}(${((performance.now() - t0) / 1000).toFixed(1)} s)${c.x}`);
    console.log(`  ${c.r}${err instanceof Falha ? err.message : err.stack || err}${c.x}`);
  }
  if (s) await shot(s, `${i + 1}-fim.png`).catch(err => info(`sem screenshot: ${err.message}`));
}
for (const s of sessions.values()) await s.close();
console.log(falhas ? `${c.r}${falhas} de ${sel.length} falharam${c.x}` : `${c.g}${sel.length} passaram${c.x}`);
console.log(`${c.d}screenshots em ${path.relative(process.cwd(), OUT)}/${c.x}`);
process.exit(falhas ? 1 : 0);
