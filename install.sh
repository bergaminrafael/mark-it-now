#!/bin/sh
# Instala ou atualiza o Mark It Now a partir das releases do GitHub (Ubuntu/Debian, amd64).
#
#   curl -fsSL https://raw.githubusercontent.com/bergaminrafael/mark-it-now/main/install.sh | sh
#   curl -fsSL …/install.sh | sh -s -- v0.9.1     # uma versão específica
#
# Baixa o .deb e o SHA256SUMS da release, confere o checksum e instala com apt (pede a senha do sudo).
# Rodar de novo atualiza; se já estiver na versão, não faz nada. Para remover: sudo apt remove mark-it-now
#
# Tudo fica dentro de main(), chamada só na última linha: se o download do script for interrompido no
# meio, nada roda pela metade.
set -eu

REPO=bergaminrafael/mark-it-now

say() { printf '\033[1m%s\033[0m\n' "$*"; }
die() { printf '\033[31merro:\033[0m %s\n' "$*" >&2; exit 1; }

main() {
  tag=${1:-latest}
  for cmd in curl sha256sum dpkg apt-get; do
    command -v "$cmd" >/dev/null 2>&1 || die "preciso de '$cmd' (este instalador é para Ubuntu/Debian)"
  done
  arch=$(dpkg --print-architecture)
  [ "$arch" = amd64 ] || die "só há pacote para amd64 (esta máquina é $arch)"

  if [ "$tag" = latest ]; then
    base="https://github.com/$REPO/releases/latest/download"
  else
    case $tag in v*) ;; *) tag="v$tag" ;; esac
    base="https://github.com/$REPO/releases/download/$tag"
  fi

  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' EXIT
  chmod 755 "$tmp" # o apt lê o .deb com o usuário _apt

  curl -fsSL "$base/SHA256SUMS" -o "$tmp/SHA256SUMS" || die "não achei a release ($tag) em github.com/$REPO/releases"
  deb=$(grep -o 'mark-it-now_[0-9][^ ]*_amd64\.deb' "$tmp/SHA256SUMS" | head -n 1)
  [ -n "$deb" ] || die "a release não tem o .deb para amd64"
  nova=${deb#mark-it-now_}
  nova=${nova%_amd64.deb}
  atual=$(dpkg-query -W -f='${Version}' mark-it-now 2>/dev/null || true)

  if [ "$atual" = "$nova" ]; then
    say "O Mark It Now $nova já está instalado."
    return 0
  fi

  if [ -n "$atual" ]; then say "Atualizando o Mark It Now: $atual → $nova"; else say "Instalando o Mark It Now $nova"; fi
  curl -fL --progress-bar "$base/$deb" -o "$tmp/$deb"
  (cd "$tmp" && grep " $deb\$" SHA256SUMS | sha256sum -c --quiet -) || die "o checksum do $deb não confere; nada foi instalado"
  chmod 644 "$tmp/$deb"

  sudo=
  [ "$(id -u)" -eq 0 ] || sudo=sudo
  # --allow-downgrades: quando se pede uma versão anterior à instalada
  $sudo apt-get install -y --allow-downgrades "$tmp/$deb"

  say "Pronto: Mark It Now $nova."
  if [ -z "$atual" ]; then
    echo "Para abrir arquivos .md com ele por padrão:"
    echo "  xdg-mime default mark-it-now.desktop text/markdown"
  fi
}

main "$@"
