// Cliente WebDriver mínimo (W3C), sem dependências: fala com o tauri-driver, que repassa ao WebKitWebDriver.
// Só o necessário para os testes de interface: sessão, scripts, teclado, screenshot.
import { writeFile } from 'node:fs/promises';

// códigos das teclas especiais no WebDriver (https://w3c.github.io/webdriver/#keyboard-actions)
const KEYS = {
  Backspace: '', Tab: '', Enter: '', Shift: '', Control: '', Ctrl: '',
  Alt: '', Escape: '', Esc: '', Space: ' ', PageUp: '', PageDown: '',
  End: '', Home: '', ArrowLeft: '', ArrowUp: '', ArrowRight: '', ArrowDown: '',
  Delete: '', F3: '', F10: '', Meta: '',
};
const keyOf = name => KEYS[name] ?? (name.length === 1 ? name.toLowerCase() : null);

export class WebDriverError extends Error {}

async function request(base, method, path, body, timeout = 30000) {
  let res;
  try {
    res = await fetch(base + path, {
      method,
      headers: body ? {'content-type': 'application/json; charset=utf-8'} : {},
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(timeout),
    });
  } catch (err) {
    throw new WebDriverError(`${method} ${path}: ${err.name === 'TimeoutError' ? `sem resposta em ${timeout} ms` : err.message}`);
  }
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { throw new WebDriverError(`${method} ${path}: resposta inválida (${res.status}): ${text.slice(0, 200)}`); }
  const v = json.value;
  if (!res.ok || (v && typeof v === 'object' && 'error' in v)) throw new WebDriverError(`${method} ${path}: ${v?.error ?? res.status}: ${v?.message ?? text.slice(0, 200)}`);
  return v;
}

// espera o driver responder em /status (o tauri-driver sobe em background)
export async function waitForDriver(base, timeout = 15000) {
  const end = Date.now() + timeout;
  for (;;) {
    try { await request(base, 'GET', '/status', null, 1000); return; } catch (err) {
      if (Date.now() > end) throw new WebDriverError(`driver não respondeu em ${base}: ${err.message}`);
    }
    await new Promise(r => setTimeout(r, 200));
  }
}

export class Session {
  constructor(base, id, caps) { this.base = base; this.id = id; this.caps = caps; }

  // tauri:options = {application, args}: o tauri-driver abre o binário do app em vez de um navegador
  static async create(base, {application, args = []}, timeouts = {script: 15000}) {
    const v = await request(base, 'POST', '/session', {
      capabilities: {alwaysMatch: {browserName: 'wry', 'tauri:options': {application, args}}},
    }, 60000);
    const s = new Session(base, v.sessionId, v.capabilities);
    await s.cmd('POST', '/timeouts', timeouts);
    return s;
  }

  cmd(method, path, body, timeout) { return request(this.base, method, `/session/${this.id}${path}`, body, timeout); }

  // executa uma função (ou o corpo de uma) na página; os argumentos precisam ser serializáveis em JSON
  exec(fn, ...args) {
    const script = typeof fn === 'function' ? `return (${fn}).apply(null, arguments);` : fn;
    return this.cmd('POST', '/execute/sync', {script, args});
  }

  // como exec, mas a função pode ser assíncrona: espera a promessa (até o timeout de script da sessão)
  async execAsync(fn, ...args) {
    const script = `const done = arguments[arguments.length - 1];
      Promise.resolve().then(() => (${fn}).apply(null, Array.prototype.slice.call(arguments, 0, -1)))
        .then(v => done({ok: v === undefined ? null : v}), e => done({err: String(e && e.stack || e)}));`;
    const r = await this.cmd('POST', '/execute/async', {script, args});
    if (r && 'err' in r) throw new WebDriverError(`erro no script: ${r.err}`);
    return r && r.ok;
  }

  // repete a função na página até ela devolver algo verdadeiro
  async waitFor(fn, {timeout = 5000, interval = 50, msg = 'condição'} = {}, ...args) {
    const end = Date.now() + timeout;
    let last;
    for (;;) {
      last = await this.exec(fn, ...args);
      if (last) return last;
      if (Date.now() > end) throw new WebDriverError(`tempo esgotado (${timeout} ms) esperando: ${msg}`);
      await new Promise(r => setTimeout(r, interval));
    }
  }

  // teclas pela API de ações (eventos de teclado de verdade, no elemento com foco):
  //   press('ArrowDown'), press('Ctrl+F'), press('Alt+R', 'Escape')
  async press(...combos) {
    const actions = [];
    for (const combo of combos) {
      const parts = combo.split('+').filter(Boolean), codes = parts.map(keyOf);
      const bad = parts.find((p, i) => !codes[i]);
      if (bad) throw new WebDriverError(`tecla desconhecida: ${bad}`);
      for (const value of codes) actions.push({type: 'keyDown', value});
      for (const value of codes.reverse()) actions.push({type: 'keyUp', value});
    }
    await this.cmd('POST', '/actions', {actions: [{type: 'key', id: 'teclado', actions}]});
    await this.cmd('DELETE', '/actions');
  }

  // digita um texto caractere a caractere no elemento com foco
  async type(text) {
    const actions = [];
    for (const ch of text) actions.push({type: 'keyDown', value: ch}, {type: 'keyUp', value: ch});
    await this.cmd('POST', '/actions', {actions: [{type: 'key', id: 'teclado', actions}]});
  }

  // alternativa a type(): Element Send Keys num elemento achado por seletor CSS
  async sendKeys(selector, text) {
    const el = await this.cmd('POST', '/element', {using: 'css selector', value: selector});
    const id = el['element-6066-11e4-a52e-4f735466cecf']; // chave fixa do W3C para referências a elementos
    await this.cmd('POST', `/element/${id}/value`, {text});
  }

  async screenshot(file) {
    const b64 = await this.cmd('GET', '/screenshot');
    if (file) await writeFile(file, Buffer.from(b64, 'base64'));
    return b64;
  }

  async close() {
    try { await this.cmd('DELETE', '', null, 10000); } catch {}
  }
}
