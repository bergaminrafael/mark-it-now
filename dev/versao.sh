#!/usr/bin/env bash
# Versão do app, que fica em package.json, src-tauri/Cargo.toml e src-tauri/tauri.conf.json.
#   dev/versao.sh           -> mostra a versão (falha se os arquivos discordam)
#   dev/versao.sh 1.0.0     -> troca nos três (e nos lockfiles), faz o commit e cria a tag v1.0.0
# A release sai quando a tag chega ao GitHub: git push --follow-tags
set -euo pipefail
cd "$(dirname "$0")/.."

atual() {
  local pkg cargo conf
  pkg=$(grep -m1 -oP '"version":\s*"\K[^"]+' package.json)
  cargo=$(grep -m1 -oP '^version = "\K[^"]+' src-tauri/Cargo.toml)
  conf=$(grep -m1 -oP '"version":\s*"\K[^"]+' src-tauri/tauri.conf.json)
  if [ "$pkg" != "$cargo" ] || [ "$pkg" != "$conf" ]; then
    echo "versões diferentes: package.json $pkg, Cargo.toml $cargo, tauri.conf.json $conf" >&2
    return 1
  fi
  echo "$pkg"
}

if [ $# -eq 0 ]; then atual; exit; fi

nova=$1
[[ $nova =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "versão inválida: $nova (use X.Y.Z)" >&2; exit 2; }
velha=$(atual)
[ "$nova" != "$velha" ] || { echo "já está em $nova" >&2; exit 2; }
git diff --quiet && git diff --cached --quiet || { echo "há alterações não commitadas; faça o commit antes" >&2; exit 1; }
git rev-parse -q --verify "refs/tags/v$nova" >/dev/null && { echo "a tag v$nova já existe" >&2; exit 1; }

sed -i "0,/\"version\": \"[^\"]*\"/s//\"version\": \"$nova\"/" package.json src-tauri/tauri.conf.json
sed -i "0,/^version = \"[^\"]*\"/s//version = \"$nova\"/" src-tauri/Cargo.toml
# lockfiles: a entrada do próprio pacote (a linha depois do nome)
sed -i "/^name = \"mark-it-now\"\$/{n;s/^version = \"[^\"]*\"/version = \"$nova\"/}" src-tauri/Cargo.lock
sed -i "/\"name\": \"mark-it-now\",\$/{n;s/\"version\": \"[^\"]*\"/\"version\": \"$nova\"/}" package-lock.json
[ "$(atual)" = "$nova" ]

git commit -q -am "Versão $nova"
git tag -a "v$nova" -m "Mark It Now $nova"
echo "$velha -> $nova: commit e tag v$nova criados."
echo "Para publicar a release: git push --follow-tags"
