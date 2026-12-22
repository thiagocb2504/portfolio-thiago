# Portfólio v2: Swiss Technology

React 19, TypeScript, Vite, Tailwind CSS 4, Motion, GSAP e Lenis. É o site no ar em https://thiagobrito.is-a.dev; a raiz do repositório guarda a versão anterior.

```bash
npm install
npm run dev        # desenvolvimento
npm run typecheck  # só os tipos
npm run build      # tipos + produção em dist/
```

## Idiomas

Português na raiz e inglês em `/en/`. O endereço decide a língua (`src/i18n/locale.ts`) e os componentes leem tudo de `useContent()`. Nos arquivos de `src/data/`, um texto com tradução é `{ pt: '…', en: '…' }`; um texto simples vale para as duas línguas.

## Onde mexer

| O quê | Arquivo |
| --- | --- |
| Cores, tipografia, espaço, grid, curvas | `src/styles/tokens.css` |
| Nome, frase, links, redes, disponibilidade | `src/data/personal.ts` |
| Textos da seção Sobre | `src/data/about.ts` |
| Tecnologias e onde foram usadas | `src/data/technologies.ts` |
| Projetos e estudos de caso | `src/data/projects.ts` |
| Experiência | `src/data/experience.ts` |
| Itens do menu | `src/data/navigation.ts` |
| Botões, títulos de seção e avisos | `src/data/interface.ts` |
| Endereço público (canônica e Open Graph) | `VITE_SITE_URL` em `.env` |
| Envio do formulário | `VITE_CONTACT_ENDPOINT` em `.env`; vazio abre o e-mail do visitante |
| Contagem de visitas | `VITE_GOATCOUNTER` em `.env`; os eventos ficam em `src/lib/analytics.ts` |
| Retrato do Hero | `tools/retrato.py` gera `src/assets/retrato-mapa.webp` |
| Capturas e renders dos projetos | `tools/projetos.py` gera `src/assets/projetos/` |

## Quem anima o quê

- **GSAP**: só a abertura do Hero (`src/sections/Hero/useHeroIntro.ts`).
- **Motion**: menu, item ativo, entradas na rolagem, progresso e deslocamento do título.
- **Canvas 2D**: o retrato e a lente (`src/sections/Hero/raster.ts`). O desenho para quando a lente para.
- **Canvas 2D, objetos 3D dos projetos** (`src/components/Object3D/`): quadros renderizados no Blender (`../tools/3d/`), sem WebGL. Cada objeto faz um gesto ao aparecer, ao passar o mouse ou ao toque, e se vira para o mouse (no celular, gira com a rolagem). Com movimento reduzido fica a imagem parada.
- **Lenis**: rolagem suave, desligada com `prefers-reduced-motion`.

## Rotas e publicação

A página inicial é `/` e cada estudo de caso fica em `/projetos/<slug>/`; em inglês, `/en/` e `/en/projects/<slug>/`. O `npm run build` deixa `dist/` pronto para o GitHub Pages: `tools/paginas.mjs` cria um HTML por página e língua (título, descrição, canônica e `hreflang` próprios), `404.html`, `robots.txt` e `sitemap.xml`, e copia do site atual o `CNAME`, o `.well-known`, o currículo e o contato em vCard.

Cada push na `main` que mexe nesta pasta publica o site, pelo workflow `.github/workflows/publicar.yml`. `/como-fiz/` e `/en/how-i-built/`, do site anterior, levam à página inicial.

As imagens de compartilhamento são `public/og.jpg` e `public/og-en.jpg` (1200×630), capturas do Hero.
