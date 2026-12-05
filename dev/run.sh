#!/usr/bin/env bash
# Roda um comando dentro do container de desenvolvimento.
#   dev/run.sh                 -> shell
#   dev/run.sh npm run tauri dev
set -euo pipefail
cd "$(dirname "$0")/.."
IMG=${LEITOR_IMG:-leitor-md-dev}
[ "$IMG" = leitor-md-dev ] && docker build -q -t "$IMG" --build-arg UID="$(id -u)" --build-arg GID="$(id -g)" dev >/dev/null

args=(--rm --init
  -v "$PWD":/work -w /work
  -v leitor-md-cargo:/home/dev/.cargo/registry
  -v leitor-md-target:/home/dev/target
  -v leitor-md-npm:/home/dev/.npm
  --shm-size 1g
  --label leitor-md=dev
)
[ -t 0 ] && args+=(-it)
# GPU
if [ -d /dev/dri ]; then
  args+=(--device /dev/dri)
  for g in render video; do gid=$(getent group "$g" | cut -d: -f3 || true); [ -n "$gid" ] && args+=(--group-add "$gid"); done
fi
# Wayland
if [ -n "${WAYLAND_DISPLAY:-}" ] && [ -S "$XDG_RUNTIME_DIR/$WAYLAND_DISPLAY" ]; then
  args+=(-e WAYLAND_DISPLAY="$WAYLAND_DISPLAY" -v "$XDG_RUNTIME_DIR/$WAYLAND_DISPLAY:/run/xdg/$WAYLAND_DISPLAY")
fi
# Fontes do host (somente leitura)
args+=(-v /usr/share/fonts:/usr/share/fonts/host:ro)
[ -d "$HOME/.local/share/fonts" ] && args+=(-v "$HOME/.local/share/fonts:/usr/local/share/fonts/host-user:ro")
# Barramento D-Bus da sessão: só com LEITOR_DBUS=1 (necessário para ler tema/cor de destaque pelo portal)
if [ "${LEITOR_DBUS:-0}" = 1 ] && [ -S "$XDG_RUNTIME_DIR/bus" ]; then
  args+=(-e DBUS_SESSION_BUS_ADDRESS=unix:path=/run/xdg/bus -v "$XDG_RUNTIME_DIR/bus:/run/xdg/bus")
fi

exec docker run "${args[@]}" "$IMG" "${@:-bash}"
