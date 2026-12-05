#!/usr/bin/env bash
# Roda um comando dentro do container de desenvolvimento.
#   dev/run.sh                 -> shell
#   dev/run.sh npm run tauri dev
set -euo pipefail
cd "$(dirname "$0")/.."
IMG=${MARK_IT_NOW_IMG:-mark-it-now-dev}
[ "$IMG" = mark-it-now-dev ] && docker build -q -t "$IMG" --build-arg UID="$(id -u)" --build-arg GID="$(id -g)" dev >/dev/null

args=(--rm --init -v "$PWD":/work -w /work --shm-size 1g --label mark-it-now=dev)
# caches de cargo/npm e a pasta target: volumes do Docker; com MARK_IT_NOW_CACHE, pastas comuns
# (o CI usa isso para guardar os caches entre execuções)
if [ -n "${MARK_IT_NOW_CACHE:-}" ]; then
  mkdir -p "$MARK_IT_NOW_CACHE"/{cargo,target,npm}
  args+=(-v "$MARK_IT_NOW_CACHE/cargo:/home/dev/.cargo/registry" -v "$MARK_IT_NOW_CACHE/target:/home/dev/target" -v "$MARK_IT_NOW_CACHE/npm:/home/dev/.npm")
else
  args+=(-v mark-it-now-cargo:/home/dev/.cargo/registry -v mark-it-now-target:/home/dev/target -v mark-it-now-npm:/home/dev/.npm)
fi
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
# O proxy roda num container próprio (mark-it-now-dbus) que fica ativo entre execuções; só ele
# fica sem o perfil AppArmor do Docker (a sessão D-Bus do Ubuntu recusa processos com esse perfil).
# MARK_IT_NOW_PORTAL=0 desliga.
if [ "${MARK_IT_NOW_PORTAL:-1}" = 1 ] && [ -S "${XDG_RUNTIME_DIR:-}/bus" ]; then
  PROXY=mark-it-now-dbus
  if [ -z "$(docker ps -q -f name="^${PROXY}\$")" ]; then
    docker rm -f "$PROXY" >/dev/null 2>&1 || true
    docker run -d --rm --init --name "$PROXY" --label mark-it-now=dbus \
      --security-opt apparmor=unconfined \
      -v "$XDG_RUNTIME_DIR/bus:/run/host-bus" -v mark-it-now-dbus:/run/dbus-proxy "$IMG" \
      sh -c 'rm -f /run/dbus-proxy/bus; exec xdg-dbus-proxy unix:path=/run/host-bus /run/dbus-proxy/bus --filter \
        --see=org.freedesktop.portal.Desktop \
        --call="org.freedesktop.portal.Desktop=org.freedesktop.portal.Settings.*@/org/freedesktop/portal/desktop" \
        --call="org.freedesktop.portal.Desktop=org.freedesktop.DBus.Properties.*@/org/freedesktop/portal/desktop" \
        --broadcast="org.freedesktop.portal.Desktop=org.freedesktop.portal.Settings.SettingChanged@/org/freedesktop/portal/desktop"' >/dev/null
    for _ in $(seq 50); do docker exec "$PROXY" test -S /run/dbus-proxy/bus 2>/dev/null && break; sleep 0.1; done
  fi
  args+=(-v mark-it-now-dbus:/run/dbus-proxy -e DBUS_SESSION_BUS_ADDRESS=unix:path=/run/dbus-proxy/bus)
fi
# GSettings em memória: o seletor de arquivos do GTK grava preferências (tamanho, ordenação) pelo dconf,
# que o proxy não deixa passar de propósito (seria escrever nas configurações do host). Sem isso, cada
# gravação vira um aviso "failed to commit changes to dconf". Fora do container o app usa o dconf normal.
args+=(-e GSETTINGS_BACKEND=memory)

exec docker run "${args[@]}" "$IMG" "${@:-bash}"
