#!/usr/bin/env bash
# Testes de interface (e2e): o app de verdade (Tauri + WebKitGTK) num display virtual dentro do container.
# Nenhuma janela abre no host. Rode no host:
#   dev/e2e/run.sh                  -> compila (debug), roda os testes, screenshots em dev/e2e/out/
#   E2E_ONLY=regex dev/e2e/run.sh   -> só os testes cujo nome contém "regex"
# Dentro do container o mesmo script roda com --no-container.
set -euo pipefail
cd "$(dirname "$0")/../.."
APP=mark-it-now                     # nome do binário
TARGET=/home/dev/target/e2e         # pasta de build própria no volume mark-it-now-target
DISPLAY_NUM=99
PORT=4444

if [ "${1:-}" != --no-container ]; then
  # sem WAYLAND_DISPLAY o run.sh não monta o socket do host; sem portal, nada de D-Bus da sessão
  exec env -u WAYLAND_DISPLAY MARK_IT_NOW_PORTAL=0 \
    dev/run.sh env E2E_ONLY="${E2E_ONLY:-}" dev/e2e/run.sh --no-container
fi

# ---- daqui para baixo: dentro do container ----
OUT=dev/e2e/out
rm -rf "$OUT" && mkdir -p "$OUT"
pids=()
cleanup() {
  for p in "${pids[@]}"; do kill "$p" 2>/dev/null || true; done
  pkill -x "$APP" 2>/dev/null || true
  pkill -x WebKitWebDriver 2>/dev/null || true
  wait 2>/dev/null || true
}
trap cleanup EXIT
trap 'exit 130' INT TERM

step() { printf '\033[2m» %s\033[0m\n' "$*"; }
t0=$SECONDS

export CARGO_TARGET_DIR=$TARGET
if [ ! -d node_modules ]; then step "npm ci"; npm ci --no-audit --no-fund >"$OUT/npm.log" 2>&1 || { tail -30 "$OUT/npm.log"; exit 1; }; fi
[ -f src/vendor/codemirror.js ] || npm run -s vendor
step "compilando $APP (debug, com o frontend embutido)"
if ! npm run -s tauri build -- --debug --no-bundle >"$OUT/build.log" 2>&1; then
  tail -40 "$OUT/build.log"; echo "falha na compilação (log completo em $OUT/build.log)"; exit 1
fi
BIN=$CARGO_TARGET_DIR/debug/$APP
step "compilado em $((SECONDS - t0)) s"

# display virtual; o Dockerfile define GDK_BACKEND=wayland, aqui é X11
export DISPLAY=:$DISPLAY_NUM GDK_BACKEND=x11
unset WAYLAND_DISPLAY
Xvfb ":$DISPLAY_NUM" -screen 0 1280x1024x24 -nolisten tcp >"$OUT/xvfb.log" 2>&1 &
pids+=($!)
for _ in $(seq 50); do [ -S "/tmp/.X11-unix/X$DISPLAY_NUM" ] && break; sleep 0.1; done
[ -S "/tmp/.X11-unix/X$DISPLAY_NUM" ] || { cat "$OUT/xvfb.log"; echo "Xvfb não subiu"; exit 1; }

# tauri-driver (porta 4444) -> WebKitWebDriver (4445); a saída do app também cai neste log
tauri-driver --port "$PORT" >"$OUT/driver.log" 2>&1 &
pids+=($!)

status=0
E2E_APP_BIN=$BIN E2E_DRIVER=http://127.0.0.1:$PORT node dev/e2e/fumaca.mjs || status=$?
step "total: $((SECONDS - t0)) s (logs em $OUT/)"
exit "$status"
