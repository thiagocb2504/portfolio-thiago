# Portfólio · Thiago Brito

Meu portfólio pessoal, em português e inglês: **https://thiagobrito.is-a.dev**

[![Capa do portfólio: a palavra Portfolio em letras vinho sobre creme, ao lado de Thiago Brito em preto e branco](portfolio-v3/og/og.jpg)](https://thiagobrito.is-a.dev)

## O que tem no site

- **Cartazes:** cada parte é uma lâmina em creme, vinho e preto, com títulos que ocupam a largura toda.
- **Projetos:** capas com vídeo do projeto em uso e páginas com o problema, as decisões e o resultado.
- **[Currículo](https://thiagobrito.is-a.dev/curriculo/):** abre dentro do site e pode ser baixado em PDF, com o design do site ou no modelo padrão, em português ou inglês.
- **Barra:** mostra a parte que está sendo lida, se enche conforme a leitura e abre a lista de projetos com fotos.

## Feito com

HTML, CSS e JavaScript puro, gerados por um script em Node a partir de dados em TypeScript. O código fica em [`portfolio-v3/`](portfolio-v3/), e o [README de lá](portfolio-v3/README.md) explica como rodar e onde mexer.

- **Acessibilidade:** navegação por teclado, foco visível e animações desligadas para quem pede movimento reduzido. Sem JavaScript, todo o conteúdo continua na página.
- **Desempenho:** os vídeos só baixam na hora de tocar, e a página não carrega nenhum framework.
- **Publicação:** cada push na `main` gera e publica o site pelo GitHub Actions, que depois mede as notas do Lighthouse.

Em `assets/` ficam os originais das capturas e das fotos, e em [`tools/3d/`](tools/3d/) os scripts do Blender que renderizam os objetos 3D. As versões anteriores do site estão no histórico do git.
