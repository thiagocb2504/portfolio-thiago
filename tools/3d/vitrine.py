"""Vitrine dos 8 objetos 3D: vídeo, WebP animado e prévia de link, feitos das sprites do site.

    python3 tools/3d/vitrine.py

Os quadros vêm de assets/projetos/3d/*-sprite.webp (linha do meio: os objetos virando de um
lado para o outro). Lado a lado, as linhas neon de cada render se juntam numa prateleira.

Gera:
  tools/3d/out/vitrine/f_000.png…   quadros do vídeo (1600×900, 30 fps), que o encode.py junta em MP4
  assets/3d/vitrine.webp            WebP animado (800×450), para o README do GitHub
  assets/og/og-como-fiz-pt.jpg / -en.jpg   prévia de link da página Como fiz (1200×630)
"""
import math

import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
SPRITES = ROOT / "assets" / "projetos" / "3d"
ORDER = ["vinivinhos", "doces", "pagamentos", "cadastro", "cifra", "calculadora", "campo-minado", "banco"]
COLS, ROWS = 11, 3  # grade das sprites
PAPER, INK, INK3, ACCENT = (11, 9, 9), (242, 235, 230), (150, 138, 132), (255, 59, 59)

MONO = str(HERE / "fonts" / "GeistMono.ttf")
SERIF = str(HERE / "fonts" / "InstrumentSerif-Italic.ttf")


def frames_of(name):
    """Os 11 quadros da linha do meio (sem inclinar para cima ou para baixo)."""
    sheet = Image.open(SPRITES / f"{name}-sprite.webp").convert("RGB")
    w, h = sheet.width // COLS, sheet.height // ROWS
    return [sheet.crop((c * w, h, c * w + w, 2 * h)) for c in range(COLS)]


OBJECTS = [frames_of(n) for n in ORDER]


def pose(frames, x):
    """Quadro do ângulo mais próximo do giro x (-1 a 1). Misturar dois ângulos deixaria fantasma."""
    return frames[round((x + 1) / 2 * (COLS - 1))]


def shelf(size, tile_w, top, yaws):
    """Os 8 objetos em 2 prateleiras de 4, lado a lado."""
    canvas = Image.new("RGB", size, PAPER)
    tile_h = round(tile_w * 337 / 640)
    left = (size[0] - tile_w * 4) // 2
    for i, (frames, x) in enumerate(zip(OBJECTS, yaws)):
        im = pose(frames, x).resize((tile_w, tile_h), Image.LANCZOS)
        canvas.paste(im, (left + (i % 4) * tile_w, top + (i // 4) * tile_h))
    return canvas


def fade_edges(im, top, bottom, side=160, edge=40):
    """Funde a faixa dos renders (fundo preto puro) com o fundo da página, sem emenda."""
    w, h = im.size
    x = np.arange(w, dtype=np.float32)
    y = np.arange(h, dtype=np.float32)
    fx = np.clip(np.minimum(x, w - 1 - x) / side, 0, 1)
    fy = np.clip(np.minimum(y - top, bottom - y) / edge, 0, 1)
    m = np.outer(fy, fx)
    m = m * m * (3 - 2 * m)  # suaviza a rampa
    a = np.asarray(im, dtype=np.float32)
    bg = np.array(PAPER, dtype=np.float32)
    # dentro da faixa, o preto do render vira o fundo da página e o resto fica igual
    lifted = np.maximum(a, bg)
    out = bg + (lifted - bg) * m[..., None]
    return Image.fromarray(out.clip(0, 255).astype(np.uint8))


def texts(im, lines):
    d = ImageDraw.Draw(im)
    for (x, y), body, font, size, color in lines:
        d.text((x, y), body, font=ImageFont.truetype(font, size), fill=color)
    return im


# ---------------------------------------------------------------- vídeo e WebP animado
def video():
    out = HERE / "out" / "vitrine"
    out.mkdir(parents=True, exist_ok=True)
    fps, seconds = 30, 6
    total = fps * seconds
    small = []
    for n in range(total):
        t = n / total
        # uma onda que corre pela prateleira: cada objeto vira um pouco depois do anterior
        yaws = [0.9 * math.sin(math.tau * t - i * 0.55) for i in range(8)]
        im = shelf((1600, 900), 400, 230, yaws)
        im = fade_edges(im, 230, 230 + 2 * 211)
        texts(im, [
            ((120, 96), "thiagobrito.is-a.dev", MONO, 26, ACCENT),
            ((118, 128), "Cada projeto, um objeto.", SERIF, 64, INK),
            ((120, 760), "modelados por código no Blender · giram com o cursor", MONO, 24, INK3),
        ])
        im.save(out / f"f_{n:03d}.png")
        if n % 2 == 0:
            small.append(im.resize((800, 450), Image.LANCZOS))
    dest = ROOT / "assets" / "3d"
    dest.mkdir(parents=True, exist_ok=True)
    small[0].save(dest / "vitrine.webp", save_all=True, append_images=small[1:],
                  duration=round(2000 / fps), loop=0, quality=70, method=6)
    print(f"vídeo: {total} quadros em {out}")
    print(f"vitrine.webp: {round((dest / 'vitrine.webp').stat().st_size / 1024)} KB")


# ---------------------------------------------------------------- prévia de link
def og():
    for lang, title, note in (
        ("pt", "Como fiz este site", "Decisões, medições e os objetos 3D feitos no Blender"),
        ("en", "How I built this site", "Decisions, measurements and the 3D objects made in Blender"),
    ):
        # todos olham para o centro, como na órbita quando o cursor sai da página
        im = shelf((1200, 630), 270, 250, [(0.6, 0.25, -0.25, -0.6)[i % 4] for i in range(8)])
        im = fade_edges(im, 250, 250 + 2 * 142)
        texts(im, [
            ((72, 64), "thiagobrito.is-a.dev", MONO, 22, ACCENT),
            ((70, 92), title, SERIF, 76, INK),
            ((72, 186), note, MONO, 20, INK3),
        ])
        path = ROOT / "assets" / "og" / f"og-como-fiz-{lang}.jpg"
        im.save(path, quality=88)
        print(f"{path.name}: {round(path.stat().st_size / 1024)} KB")


video()
og()
