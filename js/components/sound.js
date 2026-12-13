/* =========================
   SOM
   Sons sintetizados na hora com Web Audio, sem arquivo para baixar:
   - clack(): uma tecla de teclado mecânico (estalo de ruído filtrado + um "toc" grave);
   - hum(on): o zumbido baixo de um letreiro de neon, com falhas de vez em quando.
   Tudo começa desligado. O AudioContext só é criado depois de um clique, como os
   navegadores exigem.
========================= */

let ctx = null;
let master = null;
let noise = null;
let humNodes = null;
let flicker = 0;

function audio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.8;
    master.connect(ctx.destination);
    // 60 ms de ruído branco, reaproveitado por todas as teclas
    noise = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.06), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/** uma tecla mecânica: cada uma sai um pouco diferente da anterior */
export function clack() {
  const a = audio();
  const t = a.currentTime;
  const pitch = 0.85 + Math.random() * 0.3;

  const src = a.createBufferSource();
  src.buffer = noise;
  src.playbackRate.value = pitch;
  const band = a.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 3200 * pitch;
  band.Q.value = 1.4;
  const click = a.createGain();
  click.gain.setValueAtTime(0.35, t);
  click.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
  src.connect(band).connect(click).connect(master);
  src.start(t);
  src.stop(t + 0.06);

  const body = a.createOscillator();
  body.type = 'triangle';
  body.frequency.setValueAtTime(190 * pitch, t);
  body.frequency.exponentialRampToValueAtTime(90, t + 0.05);
  const thock = a.createGain();
  thock.gain.setValueAtTime(0.18, t);
  thock.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
  body.connect(thock).connect(master);
  body.start(t);
  body.stop(t + 0.07);
}

/** liga ou desliga o zumbido do neon */
export function hum(on) {
  const a = audio();
  const t = a.currentTime;
  if (on && !humNodes) {
    const gain = a.createGain();
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(0.018, t, 0.4);
    const low = a.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 420;
    const saw = a.createOscillator();
    saw.type = 'sawtooth';
    saw.frequency.value = 120; // a rede elétrica a 60 Hz faz o neon zumbir em 120
    const sine = a.createOscillator();
    sine.frequency.value = 60;
    const sineGain = a.createGain();
    sineGain.gain.value = 0.5;
    saw.connect(low);
    sine.connect(sineGain).connect(low);
    low.connect(gain).connect(master);
    saw.start();
    sine.start();
    humNodes = { gain, saw, sine };
    // de vez em quando o letreiro "falha" e o zumbido cai por um instante
    const glitch = () => {
      if (!humNodes) return;
      const now = a.currentTime;
      humNodes.gain.gain.setTargetAtTime(0.003, now, 0.01);
      humNodes.gain.gain.setTargetAtTime(0.018, now + 0.08, 0.03);
      flicker = setTimeout(glitch, 4000 + Math.random() * 7000);
    };
    flicker = setTimeout(glitch, 3000);
  } else if (!on && humNodes) {
    clearTimeout(flicker);
    const { gain, saw, sine } = humNodes;
    humNodes = null;
    gain.gain.setTargetAtTime(0, t, 0.15);
    saw.stop(t + 0.8);
    sine.stop(t + 0.8);
  }
}
