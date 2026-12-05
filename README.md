# leitor-md

Leitor de markdown para Linux/GNOME com edição por bloco: o arquivo abre formatado; selecione um
elemento (mouse ou ↑ ↓), aperte **Enter** para editar o markdown original num mini editor e **Esc**
para aplicar.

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
(`leitor-md-*`). Para remover tudo: `docker rmi leitor-md-dev && docker volume rm leitor-md-cargo leitor-md-target leitor-md-npm`.

Arquivos fora desta pasta não são visíveis para o app dentro do container.
