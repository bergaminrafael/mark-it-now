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
# Portal XDG (tema, cor de destaque, fontes) por um proxy D-Bus filtrado, como no Flatpak:
# o container só enxerga as configurações do portal, não o resto da sessão (chaveiro etc.).
# O proxy roda num container próprio (leitor-md-dbus) que fica ativo entre execuções; só ele
# fica sem o perfil AppArmor do Docker (a sessão D-Bus do Ubuntu recusa processos com esse perfil).
# LEITOR_PORTAL=0 desliga.
if [ "${LEITOR_PORTAL:-1}" = 1 ] && [ -S "${XDG_RUNTIME_DIR:-}/bus" ]; then
  PROXY=leitor-md-dbus
  if [ -z "$(docker ps -q -f name="^${PROXY}\$")" ]; then
    docker rm -f "$PROXY" >/dev/null 2>&1 || true
    docker run -d --rm --init --name "$PROXY" --label leitor-md=dbus \
      --security-opt apparmor=unconfined \
      -v "$XDG_RUNTIME_DIR/bus:/run/host-bus" -v leitor-md-dbus:/run/dbus-proxy "$IMG" \
      sh -c 'rm -f /run/dbus-proxy/bus; exec xdg-dbus-proxy unix:path=/run/host-bus /run/dbus-proxy/bus --filter \
        --see=org.freedesktop.portal.Desktop \
        --call="org.freedesktop.portal.Desktop=org.freedesktop.portal.Settings.*@/org/freedesktop/portal/desktop" \
        --call="org.freedesktop.portal.Desktop=org.freedesktop.DBus.Properties.*@/org/freedesktop/portal/desktop" \
        --broadcast="org.freedesktop.portal.Desktop=org.freedesktop.portal.Settings.SettingChanged@/org/freedesktop/portal/desktop"' >/dev/null
    for _ in $(seq 50); do docker exec "$PROXY" test -S /run/dbus-proxy/bus 2>/dev/null && break; sleep 0.1; done
  fi
  args+=(-v leitor-md-dbus:/run/dbus-proxy -e DBUS_SESSION_BUS_ADDRESS=unix:path=/run/dbus-proxy/bus)
fi
# GSettings em memória: o seletor de arquivos do GTK grava preferências (tamanho, ordenação) pelo dconf,
# que o proxy não deixa passar de propósito (seria escrever nas configurações do host). Sem isso, cada
# gravação vira um aviso "failed to commit changes to dconf". Fora do container o app usa o dconf normal.
args+=(-e GSETTINGS_BACKEND=memory)

exec docker run "${args[@]}" "$IMG" "${@:-bash}"
