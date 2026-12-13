# Currículo em imagem

No computador, a janela do currículo (`js/modules/cv-viewer.js`) mostra o próprio PDF com o leitor do
navegador. No celular, onde PDF dentro da página costuma não funcionar, ela mostra
`assets/cv/curriculo.webp`: a página do PDF desenhada em imagem.

Quando o PDF mudar, gere a imagem de novo:

1. Com o servidor local no ar (`python3 -m http.server 5500`), abra `http://localhost:5500/tools/cv/render.html`.
   A página desenha o currículo com o PDF.js na largura da janela. O PDF.js fica só nesta ferramenta, não no site.
2. Para sair com 1275 px de largura (150 dpi), deixe a janela com essa largura ou rode no console:

   ```js
   const c = document.querySelector('canvas');
   c.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'cv.png'; a.click(); });
   ```

3. Converta para WebP sem perda com 32 cores (texto em fundo branco fica com uns 85 KB):

   ```bash
   python3 -c "from PIL import Image; Image.open('cv.png').convert('RGB').quantize(32, dither=Image.Dither.NONE).convert('RGB').save('assets/cv/curriculo.webp', lossless=True, method=6)"
   ```
