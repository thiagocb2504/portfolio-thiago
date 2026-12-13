/* =========================
   CURRÍCULO NA TELA
   Todo link para o PDF do currículo abre uma janela dentro do site, com botão de baixar.

   - Computador com leitor de PDF no navegador: o próprio PDF num iframe (texto selecionável
     e links funcionando).
   - Celular: uma imagem da página (assets/cv/curriculo.webp, gerada por tools/cv/), porque
     PDF dentro da página costuma não funcionar no celular.
   Sem JavaScript, ou com Ctrl/Cmd/botão do meio, o link abre o PDF numa aba, como antes.
========================= */

const dialog = document.querySelector('#cv-dialog');
const sheet = dialog?.querySelector('.cv-sheet');
const EN = document.documentElement.lang === 'en';
const PDF = 'CV_TI_THIAGO_BRITO.pdf';

function fill(pdfHref) {
  if (sheet.childElementCount) return;
  const native = navigator.pdfViewerEnabled === true
    && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (native) {
    const frame = document.createElement('iframe');
    frame.src = `${pdfHref}#toolbar=0&navpanes=0&view=FitH`;
    frame.title = EN ? "Thiago Brito's résumé" : 'Currículo de Thiago Brito';
    sheet.append(frame);
    sheet.classList.add('is-pdf');
  } else {
    const img = document.createElement('img');
    img.src = pdfHref.replace(PDF, 'cv/curriculo.webp');
    img.width = 1275;
    img.height = 1650;
    img.decoding = 'async';
    img.alt = EN
      ? "Thiago Brito's résumé: full-stack development intern at CDS Solutions, projects, skills and education"
      : 'Currículo de Thiago Brito: estagiário de desenvolvimento fullstack na CDS Solutions, projetos, habilidades e formação';
    sheet.append(img);
  }
}

export function openCv(pdfHref = dialog?.querySelector('.cv-download').getAttribute('href')) {
  if (!dialog) return false;
  fill(pdfHref);
  dialog.showModal();
  return true;
}

if (dialog) {
  dialog.querySelector('.cv-close').addEventListener('click', () => dialog.close());
  // clique fora da caixa fecha
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  // qualquer link para o PDF (fora da janela) abre a janela; com teclas de abrir em aba, segue o link
  document.addEventListener('click', (event) => {
    const link = event.target.closest(`a[href*="${PDF}"]`);
    if (!link || dialog.contains(link)) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openCv(link.getAttribute('href'));
  });
}
