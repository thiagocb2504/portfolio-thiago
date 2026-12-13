/* =========================
   SPRITE SCRUB
   Animação pré-renderizada controlada de fora (pela rolagem, por exemplo).

   Os quadros vêm numa única imagem (sprite), em ordem, `cols` por linha. set(p) mostra o
   quadro da posição p, de 0 (primeiro) a 1 (último). Sem WebGL nem vídeo: cada quadro é
   só um background-position.

   createSpriteScrub(el, { src, frames, cols })
     el      — recebe a camada da sprite por cima do que já tiver dentro
     src     — a sprite; baixa quando load() é chamado
     frames  — total de quadros
     cols    — quadros por linha da sprite
========================= */

export function createSpriteScrub(el, { src, frames, cols }) {
  const rows = Math.ceil(frames / cols);
  const layer = document.createElement('div');
  layer.className = 'sprite-scrub';
  layer.setAttribute('aria-hidden', 'true');
  layer.style.backgroundSize = `${cols * 100}% ${rows * 100}%`;
  el.append(layer);

  let current = -1;
  let ready = false;
  let requested = false;

  function draw(frame) {
    const col = frame % cols;
    const row = Math.floor(frame / cols);
    layer.style.backgroundPosition =
      `${cols > 1 ? (col / (cols - 1)) * 100 : 0}% ${rows > 1 ? (row / (rows - 1)) * 100 : 0}%`;
  }

  return {
    /** baixa a sprite; ela aparece por cima quando termina de carregar */
    load() {
      if (requested) return;
      requested = true;
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        layer.style.backgroundImage = `url("${src}")`;
        ready = true;
        if (current >= 0) draw(current);
        layer.classList.add('is-ready');
      };
      img.src = src;
    },
    /** mostra o quadro da posição p (0 a 1) e devolve o número dele */
    set(p) {
      const frame = Math.round(Math.max(0, Math.min(1, p)) * (frames - 1));
      if (frame !== current) {
        current = frame;
        if (ready) draw(frame);
      }
      return frame;
    },
    get ready() {
      return ready;
    }
  };
}
