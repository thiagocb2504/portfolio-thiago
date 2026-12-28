# Capas 3D dos projetos

> Feito para a primeira versão do site, que está no histórico do git. O portfólio atual usa um quadro parado de três destes objetos: Cadastro de Usuário, Cifra de César e Banco Malvezzi.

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
  (com `cofre`, grava em `assets/cofre/` a porta abrindo)
- `vitrine.py`: os 8 objetos em duas prateleiras, feitos das sprites: quadros do vídeo, o WebP
  animado (`assets/3d/vitrine.webp`, para o README do GitHub) e a prévia de link da página Como fiz
- `encode.py`: junta os quadros da vitrine em MP4 com o ffmpeg que vem dentro do Blender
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

## Outros renders

- **Cofre do currículo** (`cofre`): o cofre oco, com a porta numa dobradiça. São 48 quadros: o segredo
  gira, a manivela vira e a porta abre. Na página, `js/modules/vault.js` escolhe o quadro pela rolagem.
- **Arquitetura** (`arquitetura`): as camadas do Cadastro em vista isométrica; em 36 quadros, a requisição
  `POST /usuario` desce do controller ao banco H2 e acende cada camada. `js/modules/layers.js` liga à rolagem da janela.
- **Teclado** (`teclado`): a Stack como teclado, a partir de `teclado.json`. Sai em duas versões, apagada e acesa,
  em PT e EN, com câmera ortográfica girada só no eixo X: o topo de cada tecla vira um retângulo exato na imagem, e a
  posição de cada um vai para `assets/stack/teclado.json`. A página acende uma tecla mostrando o recorte dela na versão acesa.
- **Gestos da órbita** (`<projeto> ... acao`): 20 quadros de frente de cada objeto fazendo uma ação curta (o cofre gira o
  segredo, a garrafa serve a taça, o cartão é aprovado, a calculadora digita...). O quadro 0 é igual à capa.
- **Carreira** (`carreira`): a estrada com as três paradas (INSS, FI Group e CDS, com uma IDE cujo código rola a cada
  quadro); 48 quadros da câmera andando por ela. `js/modules/career.js` liga à rolagem da Experiência.
- `render-acoes.sh` renderiza os gestos e a estrada de uma vez (uns 40 minutos na CPU).
- **Mina** (`mina`): a mina do campo minado com fundo transparente, que vira o 0 da página 404
  (`assets/img/mina.webp`, recortada depois do render).
- **Vitrine**: depois das sprites prontas,

```bash
python3 tools/3d/vitrine.py
cd tools/3d && "$B" -b -P "$(w encode.py)" -- "$(w out/vitrine)" "$(w ../../assets/3d)\\vitrine.mp4"
```

## Na página

O card do projeto aponta para a capa com `data-orbit-cover="/assets/projetos/3d/<nome>"`.
Com mouse, a sprite baixa quando a órbita chega perto da tela. No toque e com
`prefers-reduced-motion`, fica só o quadro de frente e a sprite não é baixada.
