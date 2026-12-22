"""Gera o mapa de luz do retrato usado na retícula do Hero.

Entrada: assets/img/thiago-cracha.webp (site atual). Saída: src/assets/retrato-mapa.webp,
em tons de cinza: 0 = linha fina, 255 = linha cheia. O céu vira um tom único e baixo, para o
cabelo escuro recortar contra ele. Uso: python3 tools/retrato.py
"""
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter, ImageOps

raiz = Path(__file__).resolve().parents[1]
foto = Image.open(raiz.parent / "assets/img/thiago-cracha.webp").convert("RGB")
w, h = foto.size
foto = foto.crop((0, int(h * .27), w, h))
w, h = foto.size

# céu: azul bem acima do vermelho
r, g, b = foto.split()
ceu = ImageChops.subtract(b, r).point(lambda v: 255 if v > 52 else 0)
ceu = ceu.filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(1.6))

luz = ImageOps.autocontrast(ImageOps.grayscale(foto), cutoff=(2, 2))
suave = luz.filter(ImageFilter.GaussianBlur(38))
# contraste local: tira a sombra larga e realça traços do rosto
luz = Image.merge("L", [Image.blend(luz, ImageChops.add(ImageChops.subtract(luz, suave, 1, 128), luz, 2), .55)])
luz = luz.filter(ImageFilter.UnsharpMask(6, 90, 2))
luz = ImageOps.autocontrast(luz, cutoff=(3, 3)).point(lambda v: int(255 * (v / 255) ** 1.15))

fundo = Image.new("L", (w, h), 46)
mapa = Image.composite(fundo, luz, ceu).resize((480, round(480 * h / w)), Image.LANCZOS)
destino = raiz / "src/assets/retrato-mapa.webp"
destino.parent.mkdir(parents=True, exist_ok=True)
mapa.convert("RGB").save(destino, quality=82, method=6)
print(destino, mapa.size, destino.stat().st_size)
