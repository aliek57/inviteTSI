import * as THREE from 'three';
import type {
  CardMessageContent,
  InvitationRecord,
  ResponseChoice,
} from '../types/invitation';

export const CARD_CANVAS_W = 1024;
export const CARD_CANVAS_H = 1440;

export const ENV_CANVAS_W = 1440;
export const ENV_CANVAS_H = 968;

export const CHECKBOX_REGIONS = {
  accept: { boxX: 0.13, boxY: 0.69, boxSize: 0.072, hitX: 0.234, hitY: 0.715, hitW: 0.26, hitH: 0.115 },
  decline: { boxX: 0.53, boxY: 0.69, boxSize: 0.072, hitX: 0.64, hitY: 0.715, hitW: 0.27, hitH: 0.115 },
} as const;

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let y = startY;

  for (let i = 0; i < words.length; i++) {
    const candidate = `${line}${words[i]} `;
    if (ctx.measureText(candidate).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, y);
      line = `${words[i]} `;
      y += lineHeight;
    } else {
      line = candidate;
    }
  }
  ctx.fillText(line.trim(), x, y);
  return y + lineHeight;
}

export function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function createEnvelopeFrontTexture(
  invitation: InvitationRecord,
  logoImg: HTMLImageElement | null
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = ENV_CANVAS_W;
  canvas.height = ENV_CANVAS_H;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#121215';
  ctx.fillRect(0, 0, ENV_CANVAS_W, ENV_CANVAS_H);

  ctx.strokeStyle = 'rgba(255, 204, 0, 0.5)';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, ENV_CANVAS_W - 84, ENV_CANVAS_H - 84);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(42, 42);
  ctx.lineTo(ENV_CANVAS_W / 2, ENV_CANVAS_H * 0.5);
  ctx.lineTo(ENV_CANVAS_W - 42, 42);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(42, ENV_CANVAS_H - 42);
  ctx.lineTo(ENV_CANVAS_W * 0.36, ENV_CANVAS_H * 0.44);
  ctx.moveTo(ENV_CANVAS_W - 42, ENV_CANVAS_H - 42);
  ctx.lineTo(ENV_CANVAS_W * 0.64, ENV_CANVAS_H * 0.44);
  ctx.stroke();

  if (logoImg && logoImg.naturalWidth > 0) {
    const logoW = 300;
    const logoH = (logoImg.naturalHeight / logoImg.naturalWidth) * logoW;
    ctx.drawImage(logoImg, 88, 82, logoW, logoH);
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 48px "Cinzel", serif';
    ctx.textAlign = 'left';
    ctx.fillText('UTFPR', 88, 142);
  }

  ctx.strokeStyle = '#FFCC00';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(ENV_CANVAS_W - 260, 82, 172, 64);
  ctx.fillStyle = '#FFCC00';
  ctx.font = '700 28px "Cinzel", serif';
  ctx.textAlign = 'center';
  ctx.fillText('2026.2', ENV_CANVAS_W - 174, 124);

  ctx.textAlign = 'center';

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'italic 700 62px "Lora", Georgia, serif';
  ctx.fillText(invitation.name, ENV_CANVAS_W / 2, 665);

  ctx.strokeStyle = '#FFCC00';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(ENV_CANVAS_W / 2 - 220, 712);
  ctx.lineTo(ENV_CANVAS_W / 2 + 220, 712);
  ctx.stroke();

  ctx.fillStyle = '#F4F4F5';
  ctx.font = '700 28px "Cinzel", serif';
  ctx.fillText('CONVITE PARA COLAÇÃO DE GRAU', ENV_CANVAS_W / 2, 775);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

export function createCardFrontTexture(
  invitation: InvitationRecord,
  logoImg: HTMLImageElement | null
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_CANVAS_W;
  canvas.height = CARD_CANVAS_H;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0D0D0F';
  ctx.fillRect(0, 0, CARD_CANVAS_W, CARD_CANVAS_H);

  ctx.strokeStyle = '#FFCC00';
  ctx.lineWidth = 4;
  ctx.strokeRect(60, 60, CARD_CANVAS_W - 120, CARD_CANVAS_H - 120);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(76, 76, CARD_CANVAS_W - 152, CARD_CANVAS_H - 152);

  if (logoImg && logoImg.naturalWidth > 0) {
    const logoW = 370;
    const logoH = (logoImg.naturalHeight / logoImg.naturalWidth) * logoW;
    ctx.drawImage(logoImg, (CARD_CANVAS_W - logoW) / 2, 165, logoW, logoH);
  } else {
    ctx.fillStyle = '#FFCC00';
    ctx.fillRect(CARD_CANVAS_W / 2 - 44, 175, 88, 12);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 62px "Cinzel", serif';
    ctx.textAlign = 'center';
    ctx.fillText('UTFPR', CARD_CANVAS_W / 2, 255);
  }

  ctx.textAlign = 'center';

  ctx.fillStyle = '#FFCC00';
  ctx.fillRect(CARD_CANVAS_W / 2 - 75, 365, 150, 5);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 62px "Cinzel", Georgia, serif';
  ctx.fillText('CONVITE', CARD_CANVAS_W / 2, 505);

  ctx.fillStyle = '#FFCC00';
  ctx.font = '600 38px "Lora", Georgia, serif';
  ctx.fillText('Colação de Grau 2026.2', CARD_CANVAS_W / 2, 580);

  ctx.fillStyle = '#F4F4F5';
  ctx.font = '600 28px "DM Sans", sans-serif';
  ctx.fillText('SISTEMAS PARA INTERNET', CARD_CANVAS_W / 2, 645);

  ctx.strokeStyle = 'rgba(255, 204, 0, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(170, 1015);
  ctx.lineTo(CARD_CANVAS_W - 170, 1015);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'italic 700 54px "Lora", Georgia, serif';
  ctx.fillText(invitation.name, CARD_CANVAS_W / 2, 1115);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

export function createCardInsideLeftTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_CANVAS_W;
  canvas.height = CARD_CANVAS_H;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, CARD_CANVAS_W, CARD_CANVAS_H);

  const foldShadow = ctx.createLinearGradient(CARD_CANVAS_W - 44, 0, CARD_CANVAS_W, 0);
  foldShadow.addColorStop(0, 'rgba(0,0,0,0)');
  foldShadow.addColorStop(1, 'rgba(0,0,0,0.16)');
  ctx.fillStyle = foldShadow;
  ctx.fillRect(CARD_CANVAS_W - 44, 0, 44, CARD_CANVAS_H);

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(52, 52, CARD_CANVAS_W - 104, CARD_CANVAS_H - 104);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

export function drawCardInsideRightCanvas(
  canvas: HTMLCanvasElement,
  content: CardMessageContent,
  selectedChoice: ResponseChoice | null,
  markProgress: number,
  hoveredChoice: ResponseChoice | null
): void {
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, CARD_CANVAS_W, CARD_CANVAS_H);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, CARD_CANVAS_W, CARD_CANVAS_H);

  const foldShadow = ctx.createLinearGradient(0, 0, 36, 0);
  foldShadow.addColorStop(0, 'rgba(0,0,0,0.16)');
  foldShadow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = foldShadow;
  ctx.fillRect(0, 0, 36, CARD_CANVAS_H);

  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 3;
  ctx.strokeRect(46, 46, CARD_CANVAS_W - 92, CARD_CANVAS_H - 92);

  const x = 82;
  const maxW = CARD_CANVAS_W - 164;

  ctx.fillStyle = '#000000';
  ctx.font = '700 66px "Lora", Georgia, serif';
  let y = drawWrappedText(ctx, content.greeting, x, 195, maxW, 78);

  ctx.fillStyle = '#000000';
  ctx.font = '600 46px "Lora", Georgia, serif';
  y = drawWrappedText(ctx, content.body, x, y + 26, maxW, 64);

  const detailsTop = y + 28;

  ctx.fillStyle = '#000000';
  ctx.font = '700 38px "Cinzel", serif';
  ctx.fillText(content.dateLabel, x, detailsTop + 56);

  ctx.fillStyle = '#000000';
  ctx.font = '700 38px "Lora", Georgia, serif';
  const afterDateY = drawWrappedText(ctx, content.dateValue, x, detailsTop + 104, maxW, 50);

  ctx.fillStyle = '#000000';
  ctx.font = '700 38px "Cinzel", serif';
  ctx.fillText(content.locationLabel, x, afterDateY + 22);

  ctx.fillStyle = '#000000';
  ctx.font = '700 38px "Lora", Georgia, serif';
  drawWrappedText(ctx, content.locationValue, x, afterDateY + 70, maxW, 50);

  const options: Array<{ key: ResponseChoice; label: string }> = [
    { key: 'accept', label: 'SIM' },
    { key: 'decline', label: 'NÃO' },
  ];

  for (const opt of options) {
    const region = CHECKBOX_REGIONS[opt.key];
    const bx = region.boxX * CARD_CANVAS_W;
    const by = region.boxY * CARD_CANVAS_H;
    const bSize = region.boxSize * CARD_CANVAS_W;
    const isHovered = hoveredChoice === opt.key;
    const isSelected = selectedChoice === opt.key;

    if (isHovered || isSelected) {
      ctx.fillStyle = 'rgba(255, 204, 0, 0.45)';
      ctx.fillRect(bx - 18, by - 18, 275, bSize + 36);
    }

    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 6;
    ctx.strokeRect(bx, by, bSize, bSize);

    ctx.fillStyle = '#000000';
    ctx.font = '700 54px "Cinzel", serif';
    ctx.fillText(opt.label, bx + bSize + 26, by + bSize - 12);

    if (isSelected && markProgress > 0) {
      const pad = 11;
      const x1 = bx + pad;
      const y1 = by + pad;
      const x2 = bx + bSize - pad;
      const y2 = by + bSize - pad;

      ctx.save();
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';

      const stroke1 = Math.min(1, markProgress / 0.5);
      if (stroke1 > 0) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 + (x2 - x1) * stroke1, y1 + (y2 - y1) * stroke1);
        ctx.stroke();
      }

      if (markProgress > 0.5) {
        const stroke2 = Math.min(1, (markProgress - 0.5) / 0.5);
        ctx.beginPath();
        ctx.moveTo(x2, y1);
        ctx.lineTo(x2 + (x1 - x2) * stroke2, y1 + (y2 - y1) * stroke2);
        ctx.stroke();
      }

      ctx.restore();
    }
  }
}