#!/usr/bin/env bash
# Mede a memória do app: abre um arquivo, espera estabilizar e soma o PSS
# (memória proporcional, sem contar duas vezes as bibliotecas compartilhadas)
# do processo do app e dos processos do WebKit. Roda DENTRO do container:
#   dev/run.sh dev/mem.sh [arquivo.md]
set -u
APP=${APP:-/home/dev/target/release/mark-it-now}
FILE=${1:-/work/README.md}
"$APP" "$FILE" >/tmp/app.log 2>&1 &
sleep "${WAIT:-8}"
printf '%-18s %7s %7s %7s %7s\n' processo PSS anon arquivo shmem
tot_p=0; tot_r=0
while read -r pid comm; do
  f=/proc/$pid/smaps_rollup; [ -r "$f" ] || continue
  pss=$(awk '/^Pss:/{print $2}' "$f"); rss=$(awk '/^Rss:/{print $2}' "$f")
  awk -v c="$comm" '/^Pss:/{p=$2}/^Pss_Anon:/{a=$2}/^Pss_File:/{fl=$2}/^Pss_Shmem:/{sh=$2}END{printf "%-18s %7.1f %7.1f %7.1f %7.1f\n", c, p/1024, a/1024, fl/1024, sh/1024}' "$f"
  tot_p=$((tot_p + pss)); tot_r=$((tot_r + rss))
done < <(ps -eo pid=,comm= | awk '$2 ~ /^(mark-it-now|WebKit)/')
awk -v p="$tot_p" 'BEGIN{printf "%-18s %7.1f  (MB)\n", "TOTAL", p/1024}'
pkill -f "$APP" 2>/dev/null; sleep 1
echo "--- log do app ---"; grep -v '^$' /tmp/app.log | head -20
