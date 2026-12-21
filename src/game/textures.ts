import * as THREE from 'three';

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export interface ProceduralTextureSet {
  ground: THREE.CanvasTexture;
  wall: THREE.CanvasTexture;
  crate: THREE.CanvasTexture;
  hazard: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  siteA: THREE.CanvasTexture;
  siteB: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Gera texturas procedurais pintadas de bloco cinza limpo para PORTO VELHO.
 * Sem arquivos externos, sem 404.
 */
export function createPortoVelhoTextures(maxAnisotropy: number): ProceduralTextureSet {
  // 1. Piso de concreto portuário limpo com juntas e leve textura pintada
  const [gCanvas, gCtx] = createCanvas(512);
  gCtx.fillStyle = '#aeb5bb';
  gCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 6 + Math.random() * 24;
    gCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(60,72,82,0.05)';
    gCtx.fillRect(x, y, r, r * 0.7);
  }
  gCtx.strokeStyle = 'rgba(72,82,92,0.28)';
  gCtx.lineWidth = 3;
  for (let i = 0; i <= 512; i += 128) {
    gCtx.beginPath();
    gCtx.moveTo(i, 0);
    gCtx.lineTo(i, 512);
    gCtx.stroke();
    gCtx.beginPath();
    gCtx.moveTo(0, i);
    gCtx.lineTo(512, i);
    gCtx.stroke();
  }
  const ground = finalizeTexture(gCanvas, 12, 12, maxAnisotropy);

  // 2. Parede em blocos arquitetônicos cinza-quente com faixa tática sutil
  const [wCanvas, wCtx] = createCanvas(512);
  wCtx.fillStyle = '#a7b0b8';
  wCtx.fillRect(0, 0, 512, 512);
  wCtx.fillStyle = '#9aa4ad';
  wCtx.fillRect(0, 320, 512, 192);
  wCtx.fillStyle = '#b7c0c7';
  wCtx.fillRect(0, 0, 512, 40);
  wCtx.strokeStyle = 'rgba(42,54,64,0.22)';
  wCtx.lineWidth = 3;
  for (let y = 0; y <= 512; y += 128) {
    wCtx.beginPath();
    wCtx.moveTo(0, y);
    wCtx.lineTo(512, y);
    wCtx.stroke();
  }
  for (let x = 0; x <= 512; x += 128) {
    wCtx.beginPath();
    wCtx.moveTo(x, 0);
    wCtx.lineTo(x, 512);
    wCtx.stroke();
  }
  wCtx.fillStyle = 'rgba(20,184,166,0.28)';
  wCtx.fillRect(0, 312, 512, 10);
  const wall = finalizeTexture(wCanvas, 2, 1, maxAnisotropy);

  // 3. Caixa de carga / cobertura industrial estilizada
  const [cCanvas, cCtx] = createCanvas(256);
  cCtx.fillStyle = '#73818e';
  cCtx.fillRect(0, 0, 256, 256);
  cCtx.fillStyle = '#62707d';
  cCtx.fillRect(14, 14, 228, 228);
  cCtx.strokeStyle = '#8d9ba8';
  cCtx.lineWidth = 10;
  cCtx.strokeRect(10, 10, 236, 236);
  cCtx.strokeStyle = 'rgba(30,41,51,0.35)';
  cCtx.lineWidth = 4;
  for (let y = 44; y < 220; y += 34) {
    cCtx.beginPath();
    cCtx.moveTo(26, y);
    cCtx.lineTo(230, y);
    cCtx.stroke();
  }
  const crate = finalizeTexture(cCanvas, 1, 1, maxAnisotropy);

  // 4. Faixa de segurança industrial do guindaste móvel
  const [hCanvas, hCtx] = createCanvas(256);
  hCtx.fillStyle = '#2d3740';
  hCtx.fillRect(0, 0, 256, 256);
  hCtx.fillStyle = '#eab308';
  for (let i = -256; i < 512; i += 64) {
    hCtx.beginPath();
    hCtx.moveTo(i, 0);
    hCtx.lineTo(i + 32, 0);
    hCtx.lineTo(i - 96, 256);
    hCtx.lineTo(i - 128, 256);
    hCtx.closePath();
    hCtx.fill();
  }
  const hazard = finalizeTexture(hCanvas, 2, 1, maxAnisotropy);

  // 5. Água do cais ao redor de Porto Velho
  const [aqCanvas, aqCtx] = createCanvas(256);
  aqCtx.fillStyle = '#2d5c6f';
  aqCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 80; i++) {
    aqCtx.fillStyle = i % 2 === 0 ? 'rgba(134, 206, 218, 0.14)' : 'rgba(18, 48, 62, 0.18)';
    aqCtx.fillRect(Math.random() * 256, Math.random() * 256, 36 + Math.random() * 48, 4);
  }
  const water = finalizeTexture(aqCanvas, 16, 16, maxAnisotropy);

  // 6. Piso de marcação do Ponto A e Ponto B
  const makeSite = (letter: string, tint: string) => {
    const [sCanvas, sCtx] = createCanvas(512);
    sCtx.fillStyle = '#bfc5c9';
    sCtx.fillRect(0, 0, 512, 512);
    sCtx.strokeStyle = tint;
    sCtx.lineWidth = 24;
    sCtx.strokeRect(20, 20, 472, 472);
    sCtx.strokeStyle = 'rgba(255,255,255,0.45)';
    sCtx.setLineDash([28, 20]);
    sCtx.lineWidth = 8;
    sCtx.strokeRect(56, 56, 400, 400);
    sCtx.setLineDash([]);
    sCtx.fillStyle = 'rgba(16, 28, 36, 0.25)';
    sCtx.font = 'bold 280px Barlow Condensed, sans-serif';
    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    sCtx.fillText(letter, 256, 272);
    const tex = new THREE.CanvasTexture(sCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    tex.needsUpdate = true;
    return tex;
  };

  const siteA = makeSite('A', '#14b8a6');
  const siteB = makeSite('B', '#0ea5e9');

  return {
    ground,
    wall,
    crate,
    hazard,
    water,
    siteA,
    siteB,
    dispose: () => {
      ground.dispose();
      wall.dispose();
      crate.dispose();
      hazard.dispose();
      water.dispose();
      siteA.dispose();
      siteB.dispose();
    },
  };
}
