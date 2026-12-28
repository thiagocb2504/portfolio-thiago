# Portfólio v3: cartaz

Creme, vinho e preto, com títulos condensados que ocupam a largura toda e fotos em preto e branco. É o site no ar em https://thiagobrito.is-a.dev.

```bash
npm ci          # só na primeira vez
npm run build   # gera dist/, em HTML puro, sem framework
python3 -m http.server 4391 --bind 127.0.0.1 --directory dist
```

Português fica na raiz e inglês em `/en/`. Nos arquivos de `src/data/`, um texto com tradução é `{ pt: '…', en: '…' }`; um texto simples vale para as duas línguas.

| O quê | Onde |
| --- | --- |
| Projetos e estudos de caso | `src/data/projects.ts` |
| Sobre, experiência, tecnologias, links | os outros arquivos de `src/data/` |
| Frases e quebras de título deste desenho | `words` e `posters`, no começo de `build.mjs` |
| Cores e medidas | começo de `style.css` |
| Texto do currículo (página e PDF com o desenho do site) | `curriculo.mjs` |
| Currículo padrão, de uma página | `padrao/pt.html` e `padrao/en.html` |
| Desenho do PDF | `impressao.css` |
| Capturas dos projetos | `tools/projetos.py` gera `src/assets/projetos/` a partir de `../assets/projetos/` |
| Outras fotos | `img/` |
| Imagens de compartilhamento (1200×630) | `og/`, capturas da capa |
| Animações | fim de `style.css` (o movimento) e `script.js` (a hora de cada um) |
| Contagem de visitas (GoatCounter, sem cookies) | começo de `script.js` |

## Currículo

A página `curriculo/` (`en/resume/` em inglês) oferece dois PDFs: um com o desenho do site, que sai do mesmo texto da página, e o padrão, de fundo branco e uma página, que sai de `padrao/`. Ao mudar uma informação, mude nos dois lugares. Os PDFs ficam guardados em `pdf/`, e o gerador avisa quando estão desatualizados. Para refazê-los, com o Chrome ou o Chromium instalado:

```bash
npm run pdf   # CHROME=/caminho/do/chrome, se ele não estiver no PATH
```

O padrão usa Arial, que precisa estar instalada. O do site são duas folhas A4: um texto muito maior passa do fim da folha e é cortado. Confira o PDF depois de mudar.

O PDF em português também sai em `/assets/CV_TI_THIAGO_BRITO.pdf`, o endereço de versões anteriores.

## Publicação

Cada push na `main` que mexe nesta pasta publica o site, pelo workflow `.github/workflows/publicar.yml`. O gerador cria também `404.html`, `robots.txt` e `sitemap.xml`, e copia da raiz do repositório o `CNAME`, o `.well-known` e o contato em vCard.

## Fontes

`fontes/anton-larguras.json` guarda a largura de cada letra da Anton. Com ela, o gerador calcula o corpo de cada linha para preencher a coluna. Um caractere novo num título precisa entrar nesse arquivo, e o gerador avisa se faltar.

Fontes: Anton e Newsreader, ambas com licença SIL Open Font License.
