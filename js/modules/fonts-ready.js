/* =========================
   ESPERA AS FONTES DO SITE
   O CSS do Google Fonts carrega sem bloquear a pintura (preload). Até ele chegar,
   document.fonts.load() responde na hora sem nada; por isso esperamos o CSS antes.
========================= */

const stylesheet = () => new Promise((resolve) => {
  const link = document.querySelector('link[href*="fonts.googleapis.com/css2"]');
  if (!link || (link.rel === 'stylesheet' && link.sheet)) {
    resolve();
    return;
  }
  link.addEventListener('load', resolve, { once: true });
  link.addEventListener('error', resolve, { once: true });
  // se algo falhar, o desenho segue com a fonte reserva em vez de travar
  setTimeout(resolve, 4000);
});

export async function fontsReady(...fonts) {
  await stylesheet();
  await Promise.all(fonts.map((font) => document.fonts.load(font).catch(() => [])));
}
