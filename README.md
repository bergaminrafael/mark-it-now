# <img src="assets/icon/mark-it-now.svg" width="96" align="center" alt=""> Mark It Now

[![CI](https://github.com/bergaminrafael/mark-it-now/actions/workflows/ci.yml/badge.svg)](https://github.com/bergaminrafael/mark-it-now/actions/workflows/ci.yml)

Leitor de markdown para Linux/GNOME com edição por bloco: o arquivo abre formatado; selecione um
elemento (mouse ou ↑ ↓), aperte **Enter** para editar o markdown original num mini editor e **Esc**
para aplicar. **Ctrl+F** localiza e **Ctrl+H** substitui no markdown (texto, palavra inteira ou regex), com as
ocorrências realçadas no texto formatado.

<img width="1342" height="1063" alt="image" src="https://github.com/user-attachments/assets/1708a5a3-ef62-4fb4-ad6f-b6f4cd6373be" />

### Features

- **Links** (Ctrl+clique): `#seção` rola até o título; outro `.md` abre no próprio app (**Alt+←** volta);
  `http(s)`/`mailto` abrem no navegador; outros arquivos locais são mostrados na pasta, nunca executados.
- **Imagens relativas** (`img/x.png`, `../x.png`, `/x.png` a partir da raiz do repositório git) aparecem
  como no GitHub.
- **Arquivo mudou no disco** (outro editor, `git pull`…): sem alterações locais, recarrega sozinho; com
  alterações, avisa e só recarrega se você pedir (Ctrl+Z volta à sua versão).
- **HTML embutido** é sanitizado (DOMPurify) e a CSP do app bloqueia scripts: abrir um `.md` qualquer não
  executa nada.

### Stack
- Tauri 2 (Rust) + WebKitGTK;
- interface em HTML/CSS/JS puro (`src/`, módulos ES em `src/js/`, sem etapa de build; o mapa dos módulos está no topo de `src/main.js`), markdown-it, highlight.js,
DOMPurify e CodeMirror 6 no mini editor.
- highlight.js e CodeMirror são carregados sob demanda; o CodeMirror é empacotado com esbuild a partir de `lib/codemirror-entry.js` (`npm run vendor`, que roda no `npm install`).

## Instalação (Ubuntu/Debian, amd64)

```sh
curl -fsSL https://raw.githubusercontent.com/bergaminrafael/mark-it-now/main/install.sh | sh
xdg-mime default mark-it-now.desktop text/markdown   # opcional: abrir .md com o Mark It Now por padrão
```

O [`install.sh`](install.sh) baixa o `.deb` da [última release](https://github.com/bergaminrafael/mark-it-now/releases/latest),
confere o SHA-256 e instala com `apt` (pede a senha do sudo). Rodar de novo atualiza; `… | sh -s -- v0.9.1`
instala uma versão específica. Também dá para baixar o `.deb` da página de releases e rodar
`sudo apt install ./mark-it-now_*_amd64.deb`, ou gerar o pacote a partir do código com `dev/deb.sh`
(sai em `dist/`).

O pacote instala o binário `mark-it-now`, a entrada `mark-it-now.desktop` (aparece em "Abrir com" para
arquivos markdown) e os ícones no tema `hicolor`. Depende de `libwebkit2gtk-4.1-0`, `libgtk-3-0` e glibc
2.39 ou mais nova (Ubuntu 24.04 em diante, inclusive no WSL); traz junto a fonte `fonts-noto-color-emoji`,
que falta em instalações mínimas como a do WSL. Para remover: `sudo apt remove mark-it-now`.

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

### Testes

```sh
dev/check.sh                     # tudo, como o CI: unidade (JS e Rust) e interface — antes de cada commit
dev/check.sh unit                # só os de unidade do JS (menos de 1 s)
dev/check.sh rust                # só os do Rust (protocolo doc://: nada sai da raiz do documento)
dev/check.sh e2e                 # só os de interface
E2E_ONLY=links dev/e2e/run.sh    # só os testes de interface cujo nome contém "links"
```

- **Unidade (JS)**, em `dev/unit/`, com o `node:test`: as funções puras de `src/js/text.js` (busca,
  substituição, âncoras), `mdline.js` e o mapa de linhas do `markdown.js`, que liga cada bloco ao trecho do
  markdown.
- **Unidade (Rust)**, em `src-tauri/src/document.rs`: o protocolo `doc://` só serve imagens de dentro da
  raiz, nem por `../`, caminho absoluto, link simbólico ou `%2F`.
- **Interface**: o app (WebKitGTK) abre num display virtual (Xvfb) no container, sem janela no host, e é
  controlado pelo `tauri-driver` + `WebKitWebDriver`. Os testes ficam em `dev/e2e/fumaca.mjs`, com um
  cliente WebDriver mínimo em `dev/e2e/webdriver.mjs`; as fixtures em `dev/e2e/fixtures/`. Screenshots e
  logs vão para `dev/e2e/out/`. Compilam em `target/e2e` no volume, sem disputar a pasta do `dev/run.sh`.

O [CI](.github/workflows/ci.yml) roda o `dev/check.sh` a cada push e pull request, no mesmo container
(construído do `dev/Dockerfile`); se algo falha, os screenshots ficam nos artefatos da execução.

### Lançar uma versão

```sh
dev/versao.sh 1.0.0      # troca a versão no package.json, Cargo.toml e tauri.conf.json, faz o commit e a tag
git push --follow-tags   # a tag v1.0.0 dispara a release
```

O [workflow de release](.github/workflows/release.yml) roda os testes, confere se a tag bate com a versão
do projeto, gera o `.deb` no container e publica a release com o `.deb` e o `SHA256SUMS`, que é o que o
`install.sh` baixa. `dev/versao.sh` sem argumento mostra a versão atual.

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
