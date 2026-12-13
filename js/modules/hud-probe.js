/* =========================
   SONDA DO PAINEL DE ENGENHARIA
   Carrega antes dos efeitos para anotar cada canvas que abre um contexto WebGL. O painel
   (comando hud do terminal) conta quantos desses ainda estão na página: é o orçamento de
   contextos da seção 03 da página Como fiz, ao vivo. Não muda nada no comportamento.
========================= */

const tracked = new Set();
const original = HTMLCanvasElement.prototype.getContext;

HTMLCanvasElement.prototype.getContext = function getContext(type, ...rest) {
  const context = original.call(this, type, ...rest);
  if (context && /webgl/i.test(type)) tracked.add(this);
  return context;
};

window.__hudWebgl = () => {
  let alive = 0;
  tracked.forEach((canvas) => {
    if (canvas.isConnected) alive += 1;
    else tracked.delete(canvas);
  });
  return alive;
};
