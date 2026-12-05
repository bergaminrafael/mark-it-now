#!/usr/bin/env bash
# Todos os testes, no container, como o CI roda. Use antes de cada commit.
#   dev/check.sh          -> unidade (JS e Rust) e interface
#   dev/check.sh unit     -> só os testes de unidade do JS (dev/unit, rápidos)
#   dev/check.sh rust     -> só os testes do Rust
#   dev/check.sh e2e      -> só os testes de interface (dev/e2e)
set -euo pipefail
cd "$(dirname "$0")/.."
[ $# -gt 0 ] || set -- unit rust e2e
for part in "$@"; do
  case $part in
    unit) printf '\033[1m» testes de unidade (JS)\033[0m\n'
          dev/run.sh bash -c '[ -d node_modules ] || npm ci --no-audit --no-fund; npm test' ;;
    # mesma pasta de build do e2e: as dependências compiladas servem para os dois
    rust) printf '\033[1m» testes de unidade (Rust)\033[0m\n'
          dev/run.sh bash -c 'cd src-tauri && CARGO_TARGET_DIR=/home/dev/target/e2e cargo test --lib' ;;
    e2e)  printf '\033[1m» testes de interface\033[0m\n'
          dev/e2e/run.sh ;;
    *)    echo "parte desconhecida: $part (use unit, rust ou e2e)" >&2; exit 2 ;;
  esac
done
