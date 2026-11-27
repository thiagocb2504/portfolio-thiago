/* =========================
   PASTA DE CERTIFICADOS
   A lista de links no HTML é a fonte: sem JavaScript ela aparece como
   grade de miniaturas. Com JavaScript vira a pasta do React Bits, e cada
   certificado abre ampliado numa janela.
========================= */

// o componente da pasta (~66 KB) só é baixado quando ela chega perto da tela

const block = document.querySelector('.certs');
const stage = block?.querySelector('.certs-stage');
const links = block ? [...block.querySelectorAll('.cert-link')] : [];
const dialog = document.querySelector('#cert-dialog');
const EN = document.documentElement.lang === 'en';

function openCertificate(link) {
  if (!dialog) {
    window.open(link.href, '_blank', 'noopener');
    return;
  }
  const img = dialog.querySelector('.cert-figure img');
  img.src = link.getAttribute('href');
  img.alt = link.dataset.alt ?? '';
  dialog.querySelector('.cert-figure-title').textContent = link.dataset.title;
  dialog.querySelector('.cert-figure-meta').textContent = link.dataset.meta;
  dialog.querySelector('.cert-figure-open').href = link.getAttribute('href');
  dialog.showModal();
}

if (dialog) {
  dialog.querySelector('.pdialog-close').addEventListener('click', () => dialog.close());
  // clique fora da caixa fecha
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

if (stage && links.length) {
  // as folhas só são criadas na hora de montar a pasta: uma <img> criada solta já começa a baixar
  const makeItems = () => links.map((link) => {
    const page = document.createElement('div');
    page.className = 'cert-page';
    page.innerHTML = `
      <div class="cert-page-img"><img alt="" draggable="false" decoding="async"></div>
      <p class="cert-page-title"></p>
      <p class="cert-page-meta"></p>`;
    page.querySelector('img').src = link.dataset.thumb;
    page.querySelector('.cert-page-title').textContent = link.dataset.title;
    page.querySelector('.cert-page-meta').textContent = link.dataset.meta;
    return { node: page, label: `${EN ? 'View certificate' : 'Ver certificado'}: ${link.dataset.title}`, link };
  });

  // no celular as folhas sobem empilhadas; no desktop se espalham lado a lado
  const small = window.matchMedia('(max-width: 700px)');
  const layoutFor = () => (small.matches ? { size: 1.05, layout: 'stack' } : { size: 1.7, layout: 'spread' });

  // reserva a altura da pasta (aba + corpo = 196px × tamanho) para nada pular quando ela nascer
  const reserve = () => {
    const style = getComputedStyle(stage);
    const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
    stage.style.minHeight = `${Math.ceil(196 * layoutFor().size + padding)}px`;
  };

  let folder = null;
  const build = async () => {
    const { createFolder } = await import('../components/folder.js');
    folder = createFolder(stage, {
      items: makeItems(),
      label: EN ? 'Certificates' : 'Certificados',
      ariaLabel: EN ? 'Certificates folder' : 'Pasta de certificados',
      variant: 'glass',
      frost: 0.3,
      color: '#d90f0f',
      paperColor: '#fbf7f5',
      tabPosition: 'left',
      theme: 'dark',
      zoomOnClick: false,
      ...layoutFor(),
      onItemClick: (item) => openCertificate(item.link)
    });
    // o balão (tooltip) mostra o nome do certificado
    folder.root.querySelectorAll('.folder-item').forEach((node, index) => {
      node.dataset.tip = links[index].dataset.title;
    });
  };

  small.addEventListener('change', () => {
    reserve();
    folder?.update(layoutFor());
  });
  block.classList.add('has-folder');
  reserve();

  // a pasta (WebGL do vidro + miniaturas) só é montada quando chega perto da tela
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near.disconnect();
      build();
    }, { rootMargin: '600px 0px' });
    near.observe(stage);
  } else {
    build();
  }
}
