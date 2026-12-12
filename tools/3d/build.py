"""Junta os quadros renderizados pelo render.py numa sprite WebP para o site.

    python3 tools/3d/build.py <projeto> [<projeto> ...]

Lê tools/3d/out/<projeto>/r{linha}_c{coluna}.png e grava em assets/projetos/3d/:
  <nome>.webp         quadro de frente (imagem estática, usada no toque e sem JavaScript)
  <nome>-sprite.webp  todos os ângulos, em COLS × ROWS
"""
import sys
from pathlib import Path
from PIL import Image

COLS, ROWS = 11, 3
HERE = Path(__file__).resolve().parent
DEST = HERE.parent.parent / "assets" / "projetos" / "3d"
# nome no render.py → data-project no index.html
NAMES = {"campo": "campo-minado"}


def build(project):
    src = HERE / "out" / project
    frames = [[Image.open(src / f"r{r}_c{c:02d}.png").convert("RGB") for c in range(COLS)] for r in range(ROWS)]
    w, h = frames[0][0].size
    sheet = Image.new("RGB", (w * COLS, h * ROWS))
    for r, row in enumerate(frames):
        for c, im in enumerate(row):
            sheet.paste(im, (c * w, r * h))
    name = NAMES.get(project, project)
    DEST.mkdir(parents=True, exist_ok=True)
    frames[ROWS // 2][COLS // 2].save(DEST / f"{name}.webp", quality=82, method=6)
    sheet.save(DEST / f"{name}-sprite.webp", quality=74, method=6)
    sizes = [round((DEST / f).stat().st_size / 1024, 1) for f in (f"{name}.webp", f"{name}-sprite.webp")]
    print(f"{name}: frente {sizes[0]} KB, sprite {sizes[1]} KB ({w * COLS}×{h * ROWS})")


for p in sys.argv[1:]:
    build(p)
