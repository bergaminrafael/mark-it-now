# leitor-md

Leitor de markdown para Linux/GNOME com edição por bloco: o arquivo abre formatado; selecione um
elemento (mouse ou ↑ ↓), aperte **Enter** para editar o markdown original num mini editor e **Esc**
para aplicar. **Ctrl+F** localiza e **Ctrl+H** substitui no markdown (texto, palavra inteira ou regex), com as
ocorrências realçadas no texto formatado.

Stack: Tauri 2 (Rust) + WebKitGTK; interface em HTML/CSS/JS puro (`src/`), markdown-it, highlight.js e
CodeMirror 6 no mini editor. highlight.js e CodeMirror são carregados sob demanda; o CodeMirror é
empacotado com esbuild a partir de `lib/codemirror-entry.js` (`npm run vendor`, que roda no `npm install`).

## Desenvolvimento (tudo dentro de um container; nada é instalado no host)

```sh
dev/run.sh npm install                 # dependências JS (+ copia as libs para src/vendor)
dev/run.sh npm run tauri dev           # roda o app com recarga ao editar src/
LEITOR_FILE=/work/README.md dev/run.sh npm run tauri dev   # abrindo um arquivo
dev/run.sh npm run tauri build -- --no-bundle              # binário otimizado
dev/run.sh                             # shell no container
dev/run.sh dev/mem.sh /work/dev/amostras/exemplo.md   # mede a memória (PSS) do app
dev/run.sh env WEBKIT_DISABLE_DMABUF_RENDERER=1 npm run tauri dev   # sem o caminho DMABUF da GPU (~44 MB a menos)
```

O container monta só esta pasta (em `/work`), o socket Wayland, a GPU (`/dev/dri`) e as fontes do
host (somente leitura). Caches de cargo/npm e a pasta `target` ficam em volumes do Docker
(`leitor-md-*`). Arquivos fora desta pasta não são visíveis para o app dentro do container.

### Aparência do sistema (portal XDG)

O app segue tema claro/escuro, cor de destaque, alto contraste, fontes (interface, monoespaçada e
documento) e a ordem dos botões da janela (`button-layout`), lendo o portal
`org.freedesktop.portal.Settings` — funciona no GNOME e em compositores como o niri com
xdg-desktop-portal-gnome/gtk. Mudanças no sistema aparecem com o app aberto.

No container, o acesso ao D-Bus da sessão passa por um `xdg-dbus-proxy` (o mesmo filtro do Flatpak)
num container auxiliar, `leitor-md-dbus`, que só deixa passar a leitura de configurações do portal: o
chaveiro, as notificações e o resto da sessão ficam invisíveis. Só esse container auxiliar roda sem o
perfil AppArmor do Docker, porque a sessão D-Bus do Ubuntu recusa processos com esse perfil.
Pelo mesmo motivo o dconf fica de fora, e o container usa `GSETTINGS_BACKEND=memory`: o seletor de
arquivos do GTK não guarda tamanho e ordenação entre execuções, mas também não escreve no dconf do host.

- `LEITOR_PORTAL=0 dev/run.sh …` — roda sem acesso ao portal (aparência padrão)
- `LEITOR_DEBUG=1` — o app imprime a aparência lida do sistema

### Limpeza

```sh
docker rm -f leitor-md-dbus
docker rmi leitor-md-dev
docker volume rm leitor-md-cargo leitor-md-target leitor-md-npm leitor-md-dbus
```
