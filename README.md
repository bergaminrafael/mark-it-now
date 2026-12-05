# Mark It Now

<img src="assets/icon/mark-it-now.svg" width="96" align="right" alt="">

Leitor de markdown para Linux/GNOME com edição por bloco: o arquivo abre formatado; selecione um
elemento (mouse ou ↑ ↓), aperte **Enter** para editar o markdown original num mini editor e **Esc**
para aplicar. **Ctrl+F** localiza e **Ctrl+H** substitui no markdown (texto, palavra inteira ou regex), com as
ocorrências realçadas no texto formatado.

- **Links** (Ctrl+clique): `#seção` rola até o título; outro `.md` abre no próprio app (**Alt+←** volta);
  `http(s)`/`mailto` abrem no navegador; outros arquivos locais são mostrados na pasta, nunca executados.
- **Imagens relativas** (`img/x.png`, `../x.png`, `/x.png` a partir da raiz do repositório git) aparecem
  como no GitHub.
- **Arquivo mudou no disco** (outro editor, `git pull`…): sem alterações locais, recarrega sozinho; com
  alterações, avisa e só recarrega se você pedir (Ctrl+Z volta à sua versão).
- **HTML embutido** é sanitizado (DOMPurify) e a CSP do app bloqueia scripts: abrir um `.md` qualquer não
  executa nada.

Stack: Tauri 2 (Rust) + WebKitGTK; interface em HTML/CSS/JS puro (`src/`, módulos ES em `src/js/`, sem etapa
de build; o mapa dos módulos está no topo de `src/main.js`), markdown-it, highlight.js,
DOMPurify e CodeMirror 6 no mini editor. highlight.js e CodeMirror são carregados sob demanda; o CodeMirror
é empacotado com esbuild a partir de `lib/codemirror-entry.js` (`npm run vendor`, que roda no `npm install`).

## Instalação (Ubuntu/Debian)

```sh
dev/deb.sh                                     # gera dist/mark-it-now_<versão>_amd64.deb no container
sudo apt install ./dist/mark-it-now_*_amd64.deb
xdg-mime default mark-it-now.desktop text/markdown   # opcional: abrir .md com o Mark It Now por padrão
```

O pacote instala o binário `mark-it-now`, a entrada `mark-it-now.desktop` (aparece em "Abrir com" para
arquivos markdown) e os ícones no tema `hicolor`. Depende só de `libwebkit2gtk-4.1-0` e `libgtk-3-0`.
Para remover: `sudo apt remove mark-it-now`.

## Desenvolvimento (tudo dentro de um container; nada é instalado no host)

```sh
dev/run.sh npm install                 # dependências JS (+ copia as libs para src/vendor)
dev/run.sh npm run tauri dev           # roda o app com recarga ao editar src/
MARK_IT_NOW_FILE=/work/README.md dev/run.sh npm run tauri dev   # abrindo um arquivo
dev/run.sh npm run tauri build -- --no-bundle                   # binário otimizado
dev/run.sh                             # shell no container
dev/run.sh dev/mem.sh /work/dev/amostras/exemplo.md   # mede a memória (PSS) do app
dev/run.sh env WEBKIT_DISABLE_DMABUF_RENDERER=1 npm run tauri dev   # sem o caminho DMABUF da GPU (~44 MB a menos)
```

O container monta só esta pasta (em `/work`), o socket Wayland, a GPU (`/dev/dri`) e as fontes do
host (somente leitura). Caches de cargo/npm e a pasta `target` ficam em volumes do Docker
(`mark-it-now-*`). Arquivos fora desta pasta não são visíveis para o app dentro do container.

### Testes de interface

```sh
dev/e2e/run.sh                   # compila (debug) e roda os testes no app de verdade
E2E_ONLY=links dev/e2e/run.sh    # só os testes cujo nome contém "links"
```

Rodam no container, sem janela no host: o app (WebKitGTK) abre num display virtual (Xvfb) e é controlado
pelo `tauri-driver` + `WebKitWebDriver` (WebDriver). Os testes ficam em `dev/e2e/fumaca.mjs`, com um
cliente WebDriver mínimo em `dev/e2e/webdriver.mjs`; as fixtures em `dev/e2e/fixtures/`. Screenshots e
logs (compilação, driver, app) vão para `dev/e2e/out/`. Compilam em `target/e2e` no volume, sem disputar
a pasta de build do `dev/run.sh`.

### Aparência do sistema (portal XDG)

O app segue tema claro/escuro, cor de destaque, alto contraste, fontes (interface, monoespaçada e
documento) e a ordem dos botões da janela (`button-layout`), lendo o portal
`org.freedesktop.portal.Settings` — funciona no GNOME e em compositores como o niri com
xdg-desktop-portal-gnome/gtk. Mudanças no sistema aparecem com o app aberto.

No container, o acesso ao D-Bus da sessão passa por um `xdg-dbus-proxy` (o mesmo filtro do Flatpak)
num container auxiliar, `mark-it-now-dbus`, que só deixa passar a leitura de configurações do portal: o
chaveiro, as notificações e o resto da sessão ficam invisíveis. Só esse container auxiliar roda sem o
perfil AppArmor do Docker, porque a sessão D-Bus do Ubuntu recusa processos com esse perfil.
Pelo mesmo motivo o dconf fica de fora, e o container usa `GSETTINGS_BACKEND=memory`: o seletor de
arquivos do GTK não guarda tamanho e ordenação entre execuções, mas também não escreve no dconf do host.

- `MARK_IT_NOW_PORTAL=0 dev/run.sh …` — roda sem acesso ao portal (aparência padrão)
- `MARK_IT_NOW_DEBUG=1` — o app imprime a aparência lida do sistema

### Limpeza

```sh
docker rm -f mark-it-now-dbus
docker rmi mark-it-now-dev
docker volume rm mark-it-now-cargo mark-it-now-target mark-it-now-npm mark-it-now-dbus
```
