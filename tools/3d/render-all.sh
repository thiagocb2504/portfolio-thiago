#!/usr/bin/env bash
# Renderiza os 33 ângulos de cada projeto e monta as sprites em assets/projetos/3d/.
#   tools/3d/render-all.sh                 todos os projetos
#   tools/3d/render-all.sh banco cifra     só os citados
#   BLENDER=/caminho/blender tools/3d/render-all.sh
set -euo pipefail
cd "$(dirname "$0")"

BLENDER="${BLENDER:-/mnt/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"
PROJECTS=("$@")
[ ${#PROJECTS[@]} -eq 0 ] && PROJECTS=(vinivinhos doces pagamentos cadastro cifra calculadora campo banco)

# o Blender do Windows precisa de caminhos do Windows; no Linux os caminhos ficam como estão
if [[ "$BLENDER" == *.exe ]]; then w() { wslpath -w "$1"; }; else w() { realpath "$1"; }; fi

for p in "${PROJECTS[@]}"; do
  mkdir -p "out/$p"
  echo "== $p"
  "$BLENDER" -b -P "$(w render.py)" -- "$p" "$(w out)" "$(w fonts/GeistMono.ttf)" \
    "$(w fonts/InstrumentSerif-Italic.ttf)" 2>&1 | grep -E "tamanho|Error|Traceback|OK " || true
  python3 build.py "$p"
done
