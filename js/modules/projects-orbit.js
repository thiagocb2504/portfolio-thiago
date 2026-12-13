/* =========================
   ÓRBITA DOS PROJETOS
========================= */

import { createOrbitImages } from '../components/orbit-images.js';
import { createSpriteTurn } from '../components/sprite-turn.js';

const section = document.querySelector('#projetos');
const grid = section?.querySelector('.projects-grid');
const cards = [...document.querySelectorAll('.projects-grid > .pcard')];
const EN = document.documentElement.lang === 'en';

// capa 3D renderizada no Blender (tools/3d/): `base`.webp é o quadro de frente e
// `base`-sprite.webp tem todos os ângulos, usados para o objeto se virar para o cursor
function coverNode(base) {
  const media = document.createElement('div');
  media.className = 'pcard-media orbit-cover';
  media.dataset.sprite = `${base}-sprite.webp`;
  const img = document.createElement('img');
  img.src = `${base}.webp`;
  img.width = 640;
  img.height = 337;
  img.alt = ''; // o item já tem o nome do projeto no aria-label
  media.append(img);
  return media;
}

if (grid && cards.length) {
  const host = document.createElement('div');
  host.className = 'projects-orbit';
  host.setAttribute('data-animate', '');
  grid.before(host);

  // cada posição da órbita mostra a mesma ilustração do card
  const items = cards.map((card) => {
    // capa 3D no lugar da captura, quando o card tiver uma
    const cover = card.dataset.orbitCover;
    const media = cover ? coverNode(cover) : card.querySelector('.pcard-media').cloneNode(true);
    // as miniaturas só baixam quando a órbita chega perto da tela
    media.querySelectorAll('img').forEach((img) => {
      img.loading = 'lazy';
      img.decoding = 'async';
    });
    const title = card.querySelector('.pcard-open').textContent.trim();
    return { node: media, label: `${EN ? 'Open details' : 'Abrir detalhes'}: ${title}` };
  });

  const small = window.matchMedia('(max-width: 700px)').matches;

  // formato das capturas (1200×577) com a barra da janela por cima: elas aparecem inteiras, sem corte
  const ASPECT = 1.9;
  host.style.setProperty('--orbit-aspect', String(ASPECT));

  const hint = document.createElement('p');
  hint.className = 'orbit-hint mono';
  hint.textContent = EN
    ? (small ? 'Tap a project' : 'Click a project')
    : (small ? 'Toque em um projeto' : 'Clique em um projeto');

  const orbit = createOrbitImages(host, {
    items,
    // no celular a elipse fica em pé (mais alta que larga): sobra largura para itens
    // grandes o bastante para tocar com o dedo
    radiusX: small ? 95 : 360,
    radiusY: small ? 175 : 100,
    rotation: small ? -4 : -8,
    duration: 30,
    itemSize: small ? 270 : 240,
    itemAspect: ASPECT,
    depth: 0.6,
    itemRadius: 10,
    showPath: true,
    pathColor: 'rgba(255, 40, 40, 0.35)',
    // no celular a dica fica abaixo da órbita, onde os itens não a cobrem
    centerContent: small ? undefined : hint,
    // abre a mesma janela de detalhes do card
    onItemClick: (index) => cards[index].querySelector('.pcard-open').click()
  });

  // com a órbita no ar, a grade de cards sai de cena; ela continua no HTML como fonte
  // das ilustrações e dos detalhes, e volta a aparecer se a órbita não carregar
  section.classList.add('has-orbit');

  // o balão (tooltip) mostra o nome do projeto e acompanha o item enquanto ele gira
  orbit.root.querySelectorAll('.orbit-item').forEach((item, index) => {
    item.dataset.tip = cards[index].querySelector('.pcard-open').textContent.trim();
  });
  if (small) host.after(hint);

  // com mouse, cada objeto 3D se vira para o cursor; no celular, segue a inclinação do
  // aparelho. Com movimento reduzido ou economia de dados fica a imagem de frente, sem sprite
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection && navigator.connection.saveData;
  const covers = [...orbit.root.querySelectorAll('.orbit-cover')];
  const spriteItems = () => covers.map((el) => ({ el, src: el.dataset.sprite }));

  if (!reduced && finePointer) {
    createSpriteTurn(spriteItems(), {
      cols: 11,
      rows: 3,
      root: host,
      // sem cursor na página, olham para o centro da órbita
      rest: () => {
        const r = host.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }
    });
  } else if (!reduced && !saveData && 'DeviceOrientationEvent' in window) {
    const startTilt = () => createSpriteTurn(spriteItems(), { cols: 11, rows: 3, root: host, tilt: true });
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      // iPhone: o sensor só libera depois de um toque, e o Safari pergunta uma vez
      section.addEventListener('touchend', () => {
        DeviceOrientationEvent.requestPermission()
          .then((answer) => answer === 'granted' && startTilt())
          .catch(() => {});
      }, { once: true });
    } else {
      startTilt();
    }
  }

  // a miniatura acompanha o tamanho dos itens, que muda com a largura da tela
  const first = orbit.root.querySelector('.orbit-item');
  new ResizeObserver(() => {
    host.style.setProperty('--orbit-zoom', String(first.offsetWidth / 520));
  }).observe(first);
}
