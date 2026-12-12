# Capas 3D dos projetos

Cada projeto da órbita tem um objeto 3D modelado por código no Blender e renderizado em
Cycles. Na página, o objeto **se vira para o cursor** sem WebGL: o Blender renderiza 33 ângulos
(11 na horizontal × 3 na vertical), que viram uma única imagem (sprite), e o
`js/components/sprite-turn.js` mostra o quadro do ângulo que aponta para o cursor.

| Projeto | Objeto |
|---|---|
| Vini Vinhos | garrafa e taça com vinho |
| Doces da Manu | três brigadeiros em forminhas |
| Sistema de Pagamentos | cartão com o número de teste 4242 |
| Cadastro de Usuário | chaves de JSON em volta de um usuário |
| Cifra de César | disco da cifra, alfabeto interno deslocado em 3 |
| Calculadora MAC | calculadora no estilo do macOS |
| Campo Minado | pedaço do tabuleiro com bandeira e mina |
| Banco Malvezzi | cofre |

Cores e fontes são as do site (`css/style.css`, Geist Mono e Instrument Serif).

## Arquivos

- `render.py`: modela o objeto e renderiza os quadros (roda dentro do Blender)
- `render-all.sh`: renderiza e monta todos os projetos de uma vez (uns 20 minutos na CPU)
- `build.py`: junta os quadros e grava em `assets/projetos/3d/` o quadro de frente e a sprite
- `fonts/`: fontes do Google Fonts (licença OFL), usadas nos textos em relevo
- `out/`: quadros renderizados (não vão para o git)

## Como gerar

Todos os projetos, ou só os citados:

```bash
tools/3d/render-all.sh
tools/3d/render-all.sh banco cifra
```

Um projeto passo a passo:

No WSL, usando o Blender instalado no Windows (no Linux ou no Mac, troque pelo caminho do `blender`):

```bash
cd tools/3d
B="/mnt/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"
w() { wslpath -w "$1"; }
"$B" -b -P "$(w render.py)" -- banco "$(w out)" "$(w fonts/GeistMono.ttf)" "$(w fonts/InstrumentSerif-Italic.ttf)"
python3 build.py banco
```

Acrescente `preview` no fim do comando do Blender para renderizar só o quadro de frente, em
1140×600, e conferir o modelo antes de renderizar os 33 ângulos.

## Na página

O card do projeto aponta para a capa com `data-orbit-cover="/assets/projetos/3d/<nome>"`.
Com mouse, a sprite baixa quando a órbita chega perto da tela. No toque e com
`prefers-reduced-motion`, fica só o quadro de frente e a sprite não é baixada.
