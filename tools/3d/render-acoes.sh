#!/usr/bin/env bash
# Renderiza os gestos dos objetos da órbita (20 quadros cada) e a estrada da carreira.
#   tools/3d/render-acoes.sh                 tudo
#   tools/3d/render-acoes.sh banco cifra     só os gestos citados
set -euo pipefail
cd "$(dirname "$0")"
BLENDER="${BLENDER:-/mnt/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"
if [[ "$BLENDER" == *.exe ]]; then w() { wslpath -w "$1"; }; else w() { realpath "$1"; }; fi
run() { "$BLENDER" -b -P "$(w render.py)" -- "$@" 2>&1 | grep -E "Error|Traceback|OK " || true; }
fonts=("$(w fonts/GeistMono.ttf)" "$(w fonts/InstrumentSerif-Italic.ttf)")

PROJECTS=("$@")
[ ${#PROJECTS[@]} -eq 0 ] && PROJECTS=(vinivinhos doces pagamentos cadastro cifra calculadora campo banco carreira)
for p in "${PROJECTS[@]}"; do
  echo "== $p"
  if [ "$p" = carreira ]; then
    mkdir -p out/carreira
    run carreira "$(w out)" "${fonts[@]}"
    python3 build.py carreira || echo "falhou: carreira"
  else
    mkdir -p "out/$p-acao"
    run "$p" "$(w out)" "${fonts[@]}" acao
    python3 build.py "$p-acao" || echo "falhou: $p"
  fi
done
