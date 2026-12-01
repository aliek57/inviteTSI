import { useEffect, useRef } from 'react';

export interface BackgroundProps {
  tileSize?: number;
  maxHeight?: number;
  baseColor?: string;
  crestColor?: string;
  speed?: number;
}

function hexToRgb(hex: string) {
  const cleanHex = hex.replace('#', '');
  const fullHex =
    cleanHex.length === 3
      ? cleanHex
          .split('')
          .map((c) => c + c)
          .join('')
      : cleanHex;
  const bigint = parseInt(fullHex, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
}

export function Background({
  tileSize = 36,
  maxHeight = 46,
  baseColor = '#141416',
  crestColor = '#262318',
  speed = 0.02,
}: BackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationFrameId = 0;
    let width = 0;
    let height = 0;
    let time = 0;

    const valleyRgb = hexToRgb(baseColor);
    const peakRgb = hexToRgb(crestColor);

    const leftFaceColor = '#0D0D0F';
    const rightFaceColor = '#131316';

    const topColorLUT: string[] = new Array(101);
    const wireColorLUT: string[] = new Array(101);

    for (let i = 0; i <= 100; i++) {
      const ratio = i / 100;
      const eased = ratio * ratio;

      const r = Math.floor(valleyRgb.r + (peakRgb.r - valleyRgb.r) * eased);
      const g = Math.floor(valleyRgb.g + (peakRgb.g - valleyRgb.g) * eased);
      const b = Math.floor(valleyRgb.b + (peakRgb.b - valleyRgb.b) * eased);
      topColorLUT[i] = `rgb(${r},${g},${b})`;

      const wr = Math.floor(246 + (255 - 246) * eased);
      const wg = Math.floor(244 + (204 - 244) * eased);
      const wb = Math.floor(239 + (0 - 239) * eased);
      const wa = (0.04 + eased * 0.13).toFixed(3);
      wireColorLUT[i] = `rgba(${wr},${wg},${wb},${wa})`;
    }

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = container.clientWidth;
      height = container.clientHeight;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    handleResize();

    const tileW = tileSize * 0.8660254;
    const tileH = tileSize * 0.5;
    const invMaxHeight = 1 / Math.max(maxHeight, 1);

    const draw = () => {
      if (width === 0 || height === 0) {
        animationFrameId = requestAnimationFrame(draw);
        return;
      }

      time += speed;

      ctx.fillStyle = '#0B0B0C';
      ctx.fillRect(0, 0, width, height);

      const originX = width * 0.5;
      const originY = height * 0.5;

      const corners = [
        { x: -tileW, y: -tileH },
        { x: width + tileW, y: -tileH },
        { x: -tileW, y: height + maxHeight + tileH + 24 },
        { x: width + tileW, y: height + maxHeight + tileH + 24 },
      ];

      let minC = Infinity;
      let maxC = -Infinity;
      let minR = Infinity;
      let maxR = -Infinity;

      for (const pt of corners) {
        const u = (pt.x - originX) / tileW;
        const v = (pt.y - originY) / tileH;
        const c = (u + v) * 0.5;
        const r = (v - u) * 0.5;
        if (c < minC) minC = c;
        if (c > maxC) maxC = c;
        if (r < minR) minR = r;
        if (r > maxR) maxR = r;
      }

      const startR = Math.floor(minR) - 1;
      const endR = Math.ceil(maxR) + 1;
      const startC = Math.floor(minC) - 1;
      const endC = Math.ceil(maxC) + 1;

      for (let r = startR; r <= endR; r++) {
        for (let c = startC; c <= endC; c++) {
          const isoX = originX + (c - r) * tileW;
          const isoY = originY + (c + r) * tileH;

          const wave1 = Math.sin(time * 1.8 + c * 0.24 + r * 0.22);
          const wave2 = Math.cos(time * 1.3 + c * 0.14 - r * 0.28);
          const h = (wave1 + wave2 + 2) * 0.25 * maxHeight;

          const py = isoY - h;

          if (
            isoX + tileW < 0 ||
            isoX - tileW > width ||
            py + h + 20 < 0 ||
            py - tileH > height
          ) {
            continue;
          }

          const topP1Y = py - tileH;
          const topP2X = isoX + tileW;
          const topP3Y = py + tileH;
          const topP4X = isoX - tileW;
          const sideBottomShift = h + 20;

          ctx.beginPath();
          ctx.moveTo(topP4X, py);
          ctx.lineTo(isoX, topP3Y);
          ctx.lineTo(isoX, topP3Y + sideBottomShift);
          ctx.lineTo(topP4X, py + sideBottomShift);
          ctx.closePath();
          ctx.fillStyle = leftFaceColor;
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(isoX, topP3Y);
          ctx.lineTo(topP2X, py);
          ctx.lineTo(topP2X, py + sideBottomShift);
          ctx.lineTo(isoX, topP3Y + sideBottomShift);
          ctx.closePath();
          ctx.fillStyle = rightFaceColor;
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(isoX, topP1Y);
          ctx.lineTo(topP2X, py);
          ctx.lineTo(isoX, topP3Y);
          ctx.lineTo(topP4X, py);
          ctx.closePath();

          const rawLight = h * invMaxHeight;
          const clamped = rawLight > 1 ? 1 : rawLight < 0 ? 0 : rawLight;
          const lutIdx = (clamped * 100) | 0;

          ctx.fillStyle = topColorLUT[lutIdx];
          ctx.fill();

         ctx.strokeStyle = wireColorLUT[lutIdx];
          ctx.lineWidth = 0.65;
          ctx.stroke();
        }
      }

      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      resizeObserver.disconnect();
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [tileSize, maxHeight, baseColor, crestColor, speed]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0B0B0C]"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(11, 11, 12, 0.14) 0%, rgba(11, 11, 12, 0.72) 100%)',
        }}
      />
    </div>
  );
}

export default Background;