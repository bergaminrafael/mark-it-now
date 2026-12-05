#!/usr/bin/env bash
# Gera o pacote .deb dentro do container e copia para dist/.
# Instalação no host: sudo apt install ./dist/mark-it-now_*_amd64.deb
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p dist
dev/run.sh bash -lc '
  set -e
  rm -rf /home/dev/target/release/bundle/deb
  npm run tauri build -- --bundles deb
  cp /home/dev/target/release/bundle/deb/*.deb /work/dist/
'
ls -lh dist/*.deb
