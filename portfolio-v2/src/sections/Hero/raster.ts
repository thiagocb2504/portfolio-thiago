/* Retícula de linhas: a luz da foto vira espessura de linha, como nos cartazes suíços
   impressos em uma cor. Duas versões ficam prontas fora da tela, uma grossa e uma fina;
   a lente só recorta a fina por cima da grossa. Por isso mover o cursor custa quase nada. */

export interface LightMap {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

export interface Placement {
  /** Altura do retrato em relação à altura do Hero. */
  scale: number;
  /** Onde fica o centro do rosto, na largura do Hero (0 a 1). */
  faceX: number;
  /** Deslocamento do topo do retrato, em relação à altura do Hero. */
  top: number;
  /** Distância entre linhas, em px: fora e dentro da lente. */
  pitch: [number, number];
  lensRadius: number;
  /** Trecho da largura (0 a 1) em que o retrato aparece aos poucos, da esquerda para a direita. */
  fade: [number, number] | null;
}

export interface Point {
  x: number;
  y: number;
}

/** Centro do rosto no mapa (0 a 1). */
const FACE_X = 0.445;
const FACE_Y = 0.385;

export async function loadLightMap(url: string): Promise<LightMap> {
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = new OffscreenCanvas(image.naturalWidth, image.naturalHeight);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Canvas 2D indisponível');
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
  const data = new Uint8ClampedArray(canvas.width * canvas.height);
  for (let i = 0; i < data.length; i++) data[i] = pixels[i * 4] ?? 0;
  return { data, width: canvas.width, height: canvas.height };
}

export class Raster {
  private context: CanvasRenderingContext2D;
  private coarse: OffscreenCanvas | null = null;
  private fine: OffscreenCanvas | null = null;
  private width = 0;
  private height = 0;
  private ratio = 1;
  private placement: Placement | null = null;

  constructor(
    private canvas: HTMLCanvasElement,
    private map: LightMap,
    private colors: { line: string; lens: string; background: string; accent: string },
  ) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D indisponível');
    this.context = context;
  }

  resize(width: number, height: number, placement: Placement): void {
    this.width = width;
    this.height = height;
    this.placement = placement;
    this.ratio = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(width * this.ratio);
    this.canvas.height = Math.round(height * this.ratio);
    this.coarse = this.plot(placement.pitch[0], this.colors.line, 1, placement.fade);
    this.fine = this.plot(placement.pitch[1], this.colors.lens, 0.62, null);
  }

  /** Ponto de repouso da lente: o rosto. */
  get rest(): Point {
    if (!this.placement) return { x: 0, y: 0 };
    return {
      x: this.placement.faceX * this.width,
      y: (this.placement.top + FACE_Y * this.placement.scale) * this.height,
    };
  }

  private light(x: number, y: number): number {
    const { map, placement } = this;
    if (!placement) return 0;
    const scale = (this.height * placement.scale) / map.height;
    const u = (x - placement.faceX * this.width) / scale + FACE_X * map.width;
    const v = (y - placement.top * this.height) / scale;
    if (v < 0 || v >= map.height - 1) return 0;
    // fora da foto, a linha segue com a última luz da borda
    const cu = Math.min(Math.max(u, 0), map.width - 2);
    const x0 = Math.floor(cu);
    const y0 = Math.floor(v);
    const fx = cu - x0;
    const fy = v - y0;
    const at = (i: number, j: number) => map.data[j * map.width + i] ?? 0;
    const value =
      (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) +
      (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy;
    return value / 255;
  }

  /** `gamma` abaixo de 1 abre as sombras: dentro da lente, o lado escuro do rosto aparece. */
  private plot(pitch: number, color: string, gamma: number, fade: Placement['fade']): OffscreenCanvas {
    const sheet = new OffscreenCanvas(this.canvas.width, this.canvas.height);
    const context = sheet.getContext('2d');
    if (!context) throw new Error('Canvas 2D indisponível');
    context.scale(this.ratio, this.ratio);
    context.fillStyle = color;
    const step = Math.max(1.5, pitch / 3);

    for (let y = pitch / 2; y < this.height; y += pitch) {
      const top: number[] = [];
      for (let x = 0; x <= this.width + step; x += step) top.push(this.light(x, y) ** gamma * pitch * 0.46);
      context.beginPath();
      context.moveTo(0, y);
      top.forEach((half, i) => context.lineTo(i * step, y - half));
      for (let i = top.length - 1; i >= 0; i--) context.lineTo(i * step, y + (top[i] ?? 0));
      context.fill();
    }

    if (fade) {
      const gradient = context.createLinearGradient(fade[0] * this.width, 0, fade[1] * this.width, 0);
      gradient.addColorStop(0, 'transparent');
      gradient.addColorStop(1, '#000');
      context.globalCompositeOperation = 'destination-in';
      context.fillStyle = gradient;
      context.fillRect(0, 0, this.width, this.height);
    }
    return sheet;
  }

  /** `progress` abre as linhas da esquerda para a direita; `lens` vai de 0 (fechada) a 1. */
  draw(progress: number, lens: number, point: Point): void {
    const { context, coarse, fine, placement, ratio } = this;
    if (!coarse || !fine || !placement) return;
    const { width, height } = this.canvas;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, width, height);

    if (progress >= 1) context.drawImage(coarse, 0, 0);
    else {
      const rows = Math.ceil(this.height / placement.pitch[0]);
      const band = placement.pitch[0] * ratio;
      for (let row = 0; row < rows; row++) {
        // cada linha sai um pouco depois da anterior, em dois blocos entrelaçados
        const delay = (row / rows) * 0.45 + (row % 2) * 0.12;
        const local = Math.min(1, Math.max(0, (progress * 1.57 - delay) / 1));
        const w = Math.round(width * (1 - (1 - local) ** 3));
        if (w > 0) context.drawImage(coarse, 0, row * band, w, band, 0, row * band, w, band);
      }
    }

    const radius = placement.lensRadius * lens * ratio;
    if (radius < 1) return;
    const x = point.x * ratio;
    const y = point.y * ratio;

    // mira: vai da borda da tela até o anel, sem cruzar o rosto
    context.fillStyle = this.colors.accent;
    context.globalAlpha = 0.6;
    const reach = (from: number, to: number) => from + (to - from) * lens;
    context.fillRect(0, y, reach(0, x - radius), ratio);
    context.fillRect(reach(width, x + radius), y, width - reach(width, x + radius), ratio);
    context.fillRect(x, 0, ratio, reach(0, y - radius));
    context.fillRect(x, reach(height, y + radius), ratio, height - reach(height, y + radius));
    context.globalAlpha = 1;

    context.save();
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.clip();
    context.fillStyle = this.colors.background;
    context.fillRect(0, 0, width, height);
    context.drawImage(fine, 0, 0);
    context.restore();

    context.strokeStyle = this.colors.accent;
    context.lineWidth = ratio;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.stroke();
  }
}
