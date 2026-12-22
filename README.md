# Portfólio · Thiago Brito

> **O site no ar é o da pasta [`portfolio-v2/`](portfolio-v2/)**, em React, TypeScript e Vite, publicado por `.github/workflows/publicar.yml`.
> O resto deste README descreve a versão anterior, que continua guardada na raiz do repositório.

Portfólio pessoal feito em **HTML, CSS e JavaScript puro**, sem framework e sem etapa de build, publicado no GitHub Pages.

**Site:** https://thiagobrito.is-a.dev
**Bastidores da versão anterior:** [`como-fiz/index.html`](como-fiz/index.html): decisões, medições no Lighthouse e bugs que deram trabalho

## O que tem na página

- **Início:** nome com efeito elétrico em WebGL e crachá 3D com física de corda (dá para arrastar e clicar para virar)
- **Experiência:** uma estrada neon em 3D que a rolagem percorre: INSS, FI Group e CDS Solutions, onde uma IDE mostra o código rolando
- **Projetos:** órbita interativa com os projetos, cada um representado por um objeto 3D que se vira para o cursor e faz um gesto ao ser clicado; cada projeto abre uma janela com detalhes, telas e links
- **Stack:** um teclado 3D: cada tecla acende e mostra onde usei aquela tecnologia; e como uso IA (Claude) no dia a dia
- **Currículo:** um cofre que abre conforme a rolagem, com o currículo lá dentro; ele abre numa janela do site, com botão de baixar
- **Formação e contato:** cursos, pasta com os certificados (clique para ampliar), currículo em PDF, e-mail, WhatsApp, LinkedIn e GitHub

## Decisões técnicas

- **Sem build:** os arquivos são servidos como estão. Os efeitos visuais são componentes do [React Bits](https://reactbits.dev) que reescrevi em JavaScript puro, como módulos ES. As bibliotecas (`ogl`, `three`, `gsap`) vêm de CDN com a versão fixada.
- **Conteúdo primeiro:** todo o texto está no HTML. Se um efeito não carregar (sem WebGL, CDN fora do ar), a página mostra a versão estática: nome em texto, foto no lugar do crachá e cards no lugar da órbita.
- **Desempenho:** as bordas elétricas só são criadas quando o card chega perto da tela e são liberadas quando ele sai, para não estourar o limite de contextos WebGL do navegador.
- **Acessibilidade:** navegação por teclado, link para pular ao conteúdo, janela de detalhes com `<dialog>` nativo, textos alternativos e respeito à preferência `prefers-reduced-motion`.
- **Responsivo:** layout pensado para celular, com menu de tela cheia e órbita ajustada para toque.

## Estrutura

```
.
├── index.html               conteúdo da página (português)
├── en/index.html            versão em inglês, gerada por tools/i18n/
├── 404.html                 página de erro em neon (PT/EN), servida pelo GitHub Pages
├── como-fiz/index.html      bastidores do site (em inglês: en/how-i-built/index.html)
├── css/
│   ├── style.css            tokens de cor e tipografia, layout e animações
│   └── como-fiz.css         estilos só da página de bastidores
├── js/
│   ├── main.js              menu, relógio de Brasília, copiar e-mail, janela de projetos
│   ├── modules/             o que monta cada parte da página
│   │   ├── electric-hero.js      nome com efeito elétrico
│   │   ├── nav-header.js         navegação gooey do header
│   │   ├── particles-bg.js       partículas do fundo
│   │   ├── electric-borders.js   bordas elétricas dos cards
│   │   ├── badge.js              desenha e monta o crachá 3D
│   │   ├── projects-orbit.js     órbita dos projetos
│   │   ├── vault.js              cofre do currículo, que abre com a rolagem
│   │   ├── cv-viewer.js          currículo numa janela do site, com botão de baixar
│   │   ├── payflow.js            pagamento ao vivo no estudo de caso, com a esteira dos padrões
│   │   ├── intro-tags.js         etiquetas do topo, uma linha de detalhe por vez
│   │   ├── vision.js             demonstração do projeto de visão computacional
│   │   ├── stack-keyboard.js     a Stack como teclado 3D, com onde usei cada tecnologia
│   │   ├── project-extras.js     janela de projeto: resumo, objeto 3D que gira arrastando e abas
│   │   ├── courses.js            barra das horas de cursos
│   │   ├── career.js             a Experiência como estrada 3D que a rolagem percorre
│   │   ├── neon-cursor.js        cursor neon com rastro e ímã (só com mouse)
│   │   ├── neon-intro.js         deixa pular a abertura em neon (a animação é só CSS)
│   │   ├── tour.js               tour guiado: o site rola sozinho pelas partes principais
│   │   ├── layers.js             arquitetura do Cadastro, que a rolagem da janela anima
│   │   ├── ctf.js                bandeira do CTF no console
│   │   ├── hud-probe.js          anota os contextos WebGL para o painel do comando hud
│   │   ├── lighthouse.js         notas do Lighthouse no rodapé
│   │   ├── certificates.js       pasta de certificados e janela ampliada
│   │   ├── animate-in.js         entrada animada dos blocos
│   │   ├── github-live.js        repositórios e commits recentes pela API do GitHub
│   │   ├── terminal.js           terminal escondido (Ctrl+K)
│   │   ├── tooltips.js           balões de dica neon
│   │   ├── analytics.js          estatísticas de visita sem cookies (GoatCounter)
│   │   ├── fonts-ready.js        espera as fontes antes de desenhar em canvas
│   │   └── notes-toc.js          índice da página de bastidores
│   └── components/          componentes do React Bits em JavaScript puro
│       ├── electric-logo.js      ElectricLogo (ogl)
│       ├── gooey-nav.js          GooeyNav
│       ├── particles.js          Particles (ogl)
│       ├── electric-border.js    ElectricBorder (WebGL)
│       ├── lanyard.js            Lanyard (three.js)
│       ├── animated-content.js   AnimatedContent (GSAP)
│       ├── orbit-images.js       OrbitImages
│       ├── sprite-turn.js        objeto 3D pré-renderizado que se vira para o cursor (ou giroscópio)
│       ├── sprite-scrub.js       animação pré-renderizada controlada pela rolagem
│       ├── payment-flow.js       o fluxo do Sistema de Pagamentos, portado do Java
│       ├── pose-demo.js          esqueleto de 17 pontos em canvas (ilustração, sem IA rodando)
│       ├── sound.js              som de tecla mecânica e zumbido de neon, sintetizados (Web Audio)
│       ├── ctf.js                conferência das bandeiras do CTF (só hashes)
│       ├── hud.js                painel de engenharia (comando hud)
│       └── folder.js             Folder
└── assets/
    ├── CV_TI_THIAGO_BRITO.pdf    currículo
    ├── img/                      fotos e logo da CDS Solutions usados no crachá
    ├── certificados/             certificados de tecnologia em WebP (miniatura e ampliado)
    ├── cofre/                    a porta do cofre abrindo (sprite) e as imagens fechada e aberta
    ├── cv/                       o currículo em imagem, para a janela no celular (veja tools/cv/)
    ├── arquitetura/              a requisição descendo pelas camadas do Cadastro (sprite)
    ├── stack/                    teclado 3D apagado e aceso (PT e EN) e a posição de cada tecla
    ├── carreira/                 a estrada da carreira (sprite de 48 quadros)
    ├── thiago-brito.vcf          contato para salvar na agenda
    ├── 3d/                       vitrine dos objetos 3D em vídeo e WebP animado
    └── projetos/                 capturas de tela dos projetos web; em 3d/, as capas 3D
```

Cada módulo em `js/modules/` importa um componente de `js/components/` e o aplica na página. Assim, a lógica do efeito fica separada do uso no site.

## Para quem gosta de fuçar

- **Tour de 1 min:** o botão no topo (ou o comando `tour`) rola o site sozinho, com uma legenda em cada parte.
- **Terminal** (`Ctrl K`): além de navegar, roda `pagar 150 pix` (o fluxo do Sistema de Pagamentos), `hud` (painel com
  fps, contextos WebGL e downloads ao vivo), `cofre`, `vcard` e `ctf`.
- **CTF:** três bandeiras escondidas no site; o terminal confere só o hash SHA-256 delas. Uma está no
  [`/.well-known/security.txt`](https://thiagobrito.is-a.dev/.well-known/security.txt), que também serve para avisar de
  falhas de verdade. O `.nojekyll` existe para o GitHub Pages publicar essa pasta.
- **Lighthouse a cada deploy:** [`.github/workflows/lighthouse.yml`](.github/workflows/lighthouse.yml) mede o site
  publicado (mediana de 3 rodadas no perfil de celular) e grava as notas no branch `lighthouse`, que o rodapé lê.

## Capas 3D

Os objetos da órbita são modelados por código no Blender e renderizados em 33 ângulos, juntados numa sprite.
Na página, o quadro muda conforme o cursor (no celular, pelo giroscópio), sem WebGL. O cofre do currículo usa a
mesma técnica com a rolagem, e a mina da página 404 também saiu do Blender. Como gerar: [`tools/3d/README.md`](tools/3d/README.md).

## Versão em inglês

A página em inglês fica em [`/en/`](https://thiagobrito.is-a.dev/en/) e é **gerada** a partir da portuguesa:
o script troca só os textos, então a estrutura e os efeitos continuam idênticos. Depois de mudar o `index.html`:

```bash
python3 tools/i18n/build_en.py index.html tools/i18n/en.json en/index.html
```

Textos novos entram em `tools/i18n/en.json` (português → inglês); o script lista o que ficou sem tradução.
Os textos que vêm do JavaScript leem o `<html lang>` da página e escolhem o idioma sozinhos.

## Prévia de link

`assets/og/og-pt.jpg` e `og-en.jpg` (1200×630) aparecem quando o link é compartilhado no WhatsApp, LinkedIn etc.
Elas são desenhadas em `tools/og/og.html` com as mesmas fontes e cores do site: abra a página (com `?lang=en` para a
versão em inglês) no servidor local, fotografe a área de 1200×630 do canto superior esquerdo e salve em `assets/og/`.
A página Como fiz tem a sua própria (`og-como-fiz-pt.jpg` e `-en.jpg`), com os objetos 3D, gerada por `tools/3d/vitrine.py`.

## Rodar localmente

Os módulos ES precisam de um servidor (não abrem direto pelo arquivo):

```bash
python3 -m http.server 5500
```

Depois é só abrir `http://localhost:5500`.

## Créditos

Efeitos visuais baseados nos componentes do [React Bits](https://reactbits.dev), de David Haz; o OrbitImages é de Dominik Koch.
