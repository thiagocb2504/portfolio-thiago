"""Prepara as imagens dos projetos, de ../assets/projetos/ para src/assets/projetos/.

Capturas: duas larguras (800 e 1200). Renders 3D: um quadro parado, com a luz vermelha trocada por verde-limão.
Uso: python3 tools/projetos.py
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

for nome in ["cadastro", "cifra", "banco"]:
    # a sprite tem 11 colunas por 3 linhas; o quadro do meio é o objeto de frente
    quadro = Image.open(origem / f"3d/{nome}-sprite.webp").convert("RGB").crop((5 * W, H, 6 * W, 2 * H))
    r, g, b = quadro.split()
    neutro = ImageChops.darker(ImageChops.darker(r, g), b)
    vermelho = ImageChops.subtract(r, neutro).point(lambda v: min(255, int(v * 1.25)))
    canais = [ImageChops.add(neutro, vermelho.point(lambda v, c=c: v * c // 255)) for c in LIMA]
    # o preto do render não fica mais escuro que o das capturas
    verde = Image.merge("RGB", [c.point(lambda v: max(v, FUNDO)) for c in canais])
    verde.save(destino / f"{nome}-3d-640.webp", quality=86, method=6)
