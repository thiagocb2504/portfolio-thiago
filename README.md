# Portfólio · Thiago Brito

Meu portfólio pessoal, em português e inglês: **https://thiagobrito.is-a.dev**

[![Abertura do portfólio, com o nome Thiago Brito e o retrato desenhado em linhas](portfolio-v2/public/og.jpg)](https://thiagobrito.is-a.dev)

## O que tem no site

- **Abertura:** o retrato é desenhado em linhas que engordam onde a foto é clara, com uma lente que segue o mouse.
- **Tecnologias:** um diagrama liga cada tecnologia aos projetos e trabalhos em que ela foi usada.
- **Projetos:** capas com vídeo do projeto em uso e páginas com o problema, as decisões e o resultado.
- **Experiência:** uma régua em escala real, em que cada traço é um mês.
- **[Resumo para recrutadores](https://thiagobrito.is-a.dev/#resumo):** o essencial em uma tela, com link próprio.

## Feito com

React 19, TypeScript, Vite, Tailwind CSS 4, Motion, GSAP e Lenis. O código fica em [`portfolio-v2/`](portfolio-v2/), e o [README de lá](portfolio-v2/README.md) explica como rodar e onde mexer.

- **Acessibilidade:** navegação por teclado, foco visível, contraste conferido e animações desligadas para quem pede movimento reduzido.
- **Desempenho:** os vídeos só baixam na hora de tocar, e os objetos 3D são quadros já renderizados, sem WebGL.
- **Publicação:** cada push na `main` gera e publica o site pelo GitHub Actions, que depois mede as notas do Lighthouse.

A raiz do repositório guarda a [versão anterior](README-versao-anterior.md), em HTML, CSS e JavaScript puro.
