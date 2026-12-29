import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BIRTHDAY_CONFIG } from '@/config/birthday';

interface IntroStageProps {
  onStart: () => void;
}

export function IntroStage({ onStart }: IntroStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;

    // Soft cinematic bokeh orbs + delicate stardust
    const bokeh = Array.from({ length: 14 }, () => ({
      rx: Math.random(),
      ry: Math.random(),
      r: Math.random() * 95 + 55,
      p: Math.random() * Math.PI * 2,
      c: Math.random() < 0.45 ? 'rgba(244, 201, 119, 0.055)' : 'rgba(255, 92, 147, 0.065)',
    }));
    const dots = Array.from({ length: 75 }, () => ({
      rx: Math.random(),
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.9 + 0.45,
      vy: Math.random() * 0.32 + 0.08,
      p: Math.random() * Math.PI * 2,
      c: Math.random() < 0.4 ? '#f4c977' : '#ff99bd',
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const loop = (t: number) => {
      ctx.clearRect(0, 0, w, h);

      for (const b of bokeh) {
        const bx = b.rx * w + Math.sin(t * 0.00035 + b.p) * 28;
        const by = b.ry * h + Math.cos(t * 0.0003 + b.p) * 20;
        const g = ctx.createRadialGradient(bx, by, 2, bx, by, b.r);
        g.addColorStop(0, b.c);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const d of dots) {
        d.y -= d.vy;
        if (d.y < -12) {
          d.y = h + 12;
          d.rx = Math.random();
        }
        const a = 0.22 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.0018 + d.p));
        ctx.globalAlpha = a;
        ctx.fillStyle = d.c;
        ctx.beginPath();
        ctx.arc(d.rx * w, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener('resize', resize);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.65 }}
      className="relative flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_40%,rgba(110,22,58,0.48),#06030b_70%)] px-6"
    >
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />

      <motion.div
        initial={{ opacity: 0, y: 22, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex max-w-xl flex-col items-center text-center"
      >
        <div className="mb-6 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-rose-200/80">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-rose-300/60" />
          <span>Sebuah halaman kecil</span>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-rose-300/60" />
        </div>

        <h1 className="font-serif text-[clamp(2.55rem,7.4vw,4.5rem)] font-semibold leading-[1.06] tracking-tight bg-gradient-to-br from-white via-rose-100 to-amber-200 bg-clip-text text-transparent drop-shadow-[0_0_34px_rgba(255,92,147,0.2)]">
          {BIRTHDAY_CONFIG.name}
        </h1>

        <p className="mt-5 max-w-md text-sm leading-relaxed text-rose-100/75 sm:text-base">
          Ada sedikit catatan kecil untuk hari ulang tahun kamu.
          <br className="hidden sm:block" /> Nyalakan suaranya ya.
        </p>

        <Button size="lg" onClick={onStart} className="mt-9 group">
          <span>Buka Halaman</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Button>
      </motion.div>
    </motion.section>
  );
}
