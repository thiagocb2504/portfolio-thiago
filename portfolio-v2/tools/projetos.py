"""Prepara as imagens dos projetos a partir do site atual.

Capturas: duas larguras (800 e 1200). Renders 3D: a luz vermelha vira o verde-limão da identidade nova,
sem renderizar de novo. De cada objeto saem a capa, `giro` (11 × 3 ângulos), `acao` (20 quadros, 5 por linha)
e `mini` (a ação na metade do tamanho, para a miniatura do celular). Os quadros vêm de ../tools/3d/out quando
existem; sem eles (não vão para o git), das sprites do site atual. Uso: python3 tools/projetos.py
"""
from pathlib import Path
from PIL import Image, ImageChops

raiz = Path(__file__).resolve().parents[1]
origem, destino = raiz.parent / "assets/projetos", raiz / "src/assets/projetos"
destino.mkdir(parents=True, exist_ok=True)

for nome in ["vinivinhos-inicio", "vinivinhos-catalogo", "vinivinhos-lista", "vinivinhos-painel", "vinivinhos-claro", "doces-barraca", "doces-mesa", "doces-inicio", "doces-festas", "doces-manu",
             "pagamentos-simulador", "pagamentos-recusado", "pagamentos-capa", "pagamentos-strategy", "pagamentos-codigo", "cifra-cifrar", "cifra-descobrir",
             "ponto-rh", "ponto-colaborador", "ponto-atividade", "perfumaria-inicio", "perfumaria-casa", "perfumaria-loja"]:
    foto = Image.open(origem / f"{nome}.webp").convert("RGB")
    for w in (800, 1200):
        foto.resize((w, round(w * foto.height / foto.width)), Image.LANCZOS).save(destino / f"{nome}-{w}.webp", quality=80, method=6)

LIMA, FUNDO = (197, 244, 103), 16
W, H = 640, 337
QUADROS = raiz.parent / "tools/3d/out"


def verde(img):
    r, g, b = img.convert("RGB").split()
    neutro = ImageChops.darker(ImageChops.darker(r, g), b)
    vermelho = ImageChops.subtract(r, neutro).point(lambda v: min(255, int(v * 1.25)))
    canais = [ImageChops.add(neutro, vermelho.point(lambda v, c=c: v * c // 255)) for c in LIMA]
    # o preto do render encontra o fundo da página
    return Image.merge("RGB", [c.point(lambda v: max(v, FUNDO)) for c in canais])


def folha(pngs, colunas, pronta):
    """Monta a sprite com os quadros originais ou, sem eles, usa a que já está no site atual."""
    if not all(p.exists() for p in pngs):
        return Image.open(pronta)
    img = Image.new("RGB", (W * colunas, H * (len(pngs) // colunas)))
    for i, p in enumerate(pngs):
        img.paste(Image.open(p).convert("RGB"), (i % colunas * W, i // colunas * H))
    return img


for nome in ["cadastro", "cifra", "banco"]:
    giro = verde(folha([QUADROS / nome / f"r{r}_c{c:02d}.png" for r in range(3) for c in range(11)], 11, origem / f"3d/{nome}-sprite.webp"))
    acao = verde(folha([QUADROS / f"{nome}-acao" / f"f_{f:02d}.png" for f in range(20)], 5, origem / f"3d/{nome}-acao.webp"))
    giro.crop((5 * W, H, 6 * W, 2 * H)).save(destino / f"{nome}-3d-640.webp", quality=86, method=6)
    giro.save(destino / f"{nome}-3d-giro.webp", quality=76, method=6)
    acao.save(destino / f"{nome}-3d-acao.webp", quality=76, method=6)
    acao.resize((acao.width // 2, acao.height // 2), Image.LANCZOS).save(destino / f"{nome}-3d-mini.webp", quality=74, method=6)
