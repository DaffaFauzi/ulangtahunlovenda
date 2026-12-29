import { useEffect, useRef } from 'react';

interface StarFieldProps {
  active: boolean;
}

export function StarFieldBackground({ active }: StarFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;

    const stars = Array.from({ length: 150 }, () => ({
      rx: Math.random(),
      ry: Math.random(),
      r: Math.random() * 1.65 + 0.35,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.008,
      tint: Math.random() < 0.28 ? '#ffc2d6' : '#ffffff',
    }));

    const hearts = Array.from({ length: 12 }, () => ({
      rx: Math.random(),
      y: Math.random() * window.innerHeight,
      size: Math.random() * 7 + 5,
      vy: Math.random() * 0.32 + 0.14,
      sway: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.2 + 0.07,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawMiniHeart = (x: number, y: number, s: number, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ff6b9d';
      ctx.beginPath();
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s, -s * 0.35, -s * 0.55, -s * 1.05, 0, -s * 0.45);
      ctx.bezierCurveTo(s * 0.55, -s * 1.05, s, -s * 0.35, 0, s * 0.35);
      ctx.fill();
      ctx.restore();
    };

    const loop = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      if (active) {
        const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
        grad.addColorStop(0, '#1c0b26');
        grad.addColorStop(0.55, '#0b0614');
        grad.addColorStop(1, '#040208');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        for (const s of stars) {
          const a = 0.24 + 0.76 * (0.5 + 0.5 * Math.sin(s.phase + t * 0.001 * s.speed * 60));
          ctx.globalAlpha = a;
          ctx.fillStyle = s.tint;
          ctx.beginPath();
          ctx.arc(s.rx * w, s.ry * h, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        for (const ht of hearts) {
          ht.y -= ht.vy;
          if (ht.y < -20) {
            ht.y = h + 20;
            ht.rx = Math.random();
          }
          drawMiniHeart(ht.rx * w + Math.sin(t * 0.001 + ht.sway) * 14, ht.y, ht.size, ht.alpha);
        }
      }
      raf = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener('resize', resize);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
