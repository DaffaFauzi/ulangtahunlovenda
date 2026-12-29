import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { BIRTHDAY_CONFIG } from '@/config/birthday';
import { Button } from '@/components/ui/button';

interface MatrixStageProps {
  onComplete: () => void;
}

/** Crisp, modern pinpoint LED dot sprite — NO chunky blurry white blobs! */
function createGlowDotSprite(core: string, halo: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 24;
  c.height = 24;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(12, 12, 0.5, 12, 12, 11);
  grad.addColorStop(0, core);
  grad.addColorStop(0.28, core);
  grad.addColorStop(0.55, halo);
  grad.addColorStop(1, 'rgba(255, 92, 147, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 24, 24);
  return c;
}

export function MatrixStage({ onComplete }: MatrixStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const off = document.createElement('canvas');
    const offCtx = off.getContext('2d');
    if (!offCtx) return;

    const spriteLight = createGlowDotSprite('rgba(255,220,235,0.95)', 'rgba(255,95,155,0.28)');
    const spritePink = createGlowDotSprite('rgba(255,130,180,0.95)', 'rgba(255,60,125,0.26)');
    const spriteDeep = createGlowDotSprite('rgba(245,75,135,0.92)', 'rgba(195,25,90,0.24)');

    const chars = 'LOVENDAKIENDRA0123456789HAPPYBIRTHDAY';
    const fontSize = 15;
    const maxParticles = 1400;

    let w = 0;
    let h = 0;
    let raf = 0;
    let columns: { y: number; speed: number; len: number }[] = [];
    let particles: {
      x: number;
      y: number;
      tx: number;
      ty: number;
      vx: number;
      vy: number;
      size: number;
      active: boolean;
      sprite: HTMLCanvasElement;
    }[] = [];

    let seqIndex = 0;
    let seqTimer = 0;
    let finishedTimer = 0;
    let lastTime = performance.now();
    let stopped = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      off.width = Math.max(320, Math.floor(w));
      off.height = Math.max(240, Math.floor(h));

      const colCount = Math.ceil(w / fontSize);
      columns = Array.from({ length: colCount }, () => ({
        y: Math.random() * -h * 0.75,
        speed: Math.random() * 160 + 130,
        len: Math.floor(Math.random() * 14 + 10),
      }));
    };

    const sampleTargets = (token: string) => {
      offCtx.clearRect(0, 0, off.width, off.height);
      offCtx.fillStyle = '#fff';
      const targets: { x: number; y: number }[] = [];

      if (token === 'HEART') {
        const scale = Math.min(w, h) * 0.0138;
        const cx = w * 0.5;
        const cy = h * 0.48;
        const step = Math.max(6, Math.round(Math.min(w, h) / 76));
        for (let y = -18 * scale; y <= 18 * scale; y += step) {
          for (let x = -18 * scale; x <= 18 * scale; x += step) {
            const nx = x / (scale * 13.5);
            const ny = -y / (scale * 13.5);
            const eq = Math.pow(nx * nx + ny * ny - 1, 3) - nx * nx * ny * ny * ny;
            if (eq <= 0) targets.push({ x: cx + x, y: cy + y });
          }
        }
      } else {
        const isDigit = token.length <= 2;
        const isFullName = token.includes(' ');
        let fs = isDigit
          ? Math.min(w * 0.3, h * 0.34)
          : isFullName
          ? Math.min(w * 0.145, h * 0.19)
          : Math.min(w * 0.19, h * 0.22);
        offCtx.font = `700 ${fs}px "Plus Jakarta Sans", Arial, sans-serif`;
        const mw = offCtx.measureText(token).width;
        const maxW = w * 0.88;
        if (mw > maxW) fs *= maxW / mw;
        offCtx.font = `700 ${fs}px "Plus Jakarta Sans", Arial, sans-serif`;
        offCtx.textAlign = 'center';
        offCtx.textBaseline = 'middle';
        offCtx.fillText(token, off.width * 0.5, off.height * 0.5);

        const img = offCtx.getImageData(0, 0, off.width, off.height).data;
        const step = Math.max(5, Math.round(Math.min(w, h) / (isDigit ? 105 : isFullName ? 132 : 118)));
        for (let y = 0; y < off.height; y += step) {
          for (let x = 0; x < off.width; x += step) {
            if (img[(y * off.width + x) * 4 + 3] > 150) targets.push({ x, y });
          }
        }
      }

      for (let i = targets.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [targets[i], targets[j]] = [targets[j], targets[i]];
      }
      return targets.slice(0, maxParticles);
    };

    const assignToken = (token: string) => {
      const targets = sampleTargets(token);
      if (particles.length === 0) {
        particles = Array.from({ length: maxParticles }, () => ({
          x: w * 0.5 + (Math.random() - 0.5) * 180,
          y: h * 0.5 + (Math.random() - 0.5) * 180,
          tx: w * 0.5,
          ty: h * 0.5,
          vx: 0,
          vy: 0,
          size: Math.random() * 2.2 + 4.8,
          active: false,
          sprite: spritePink,
        }));
      }

      particles.forEach((p, i) => {
        if (i < targets.length) {
          p.tx = targets[i].x;
          p.ty = targets[i].y;
          p.active = true;
          const r = Math.random();
          if (token === 'HEART') {
            p.sprite = r < 0.25 ? spriteLight : r < 0.65 ? spritePink : spriteDeep;
          } else {
            p.sprite = r < 0.35 ? spriteLight : spritePink;
          }
        } else {
          p.tx = w * 0.5 + (Math.random() - 0.5) * w * 0.72;
          p.ty = h * 0.5 + (Math.random() - 0.5) * h * 0.72;
          p.active = false;
        }
      });
    };

    const durationFor = (token: string) => {
      if (token === '3' || token === '2' || token === '1') return 0.96;
      if (token === 'HEART') return 2.35;
      if (token.includes(' ')) return 1.85;
      return 1.25;
    };

    resize();
    ctx.fillStyle = '#050208';
    ctx.fillRect(0, 0, w, h);
    assignToken(BIRTHDAY_CONFIG.matrixSequence[0]);

    const onResize = () => {
      resize();
      assignToken(BIRTHDAY_CONFIG.matrixSequence[seqIndex]);
    };
    window.addEventListener('resize', onResize);

    const frame = (ts: number) => {
      if (stopped) return;
      const dt = Math.min(0.033, (ts - lastTime) / 1000 || 0.016);
      lastTime = ts;

      ctx.fillStyle = 'rgba(5, 2, 8, 0.24)';
      ctx.fillRect(0, 0, w, h);

      ctx.font = `600 ${fontSize - 1}px monospace`;
      ctx.textAlign = 'center';
      for (let i = 0; i < columns.length; i++) {
        const col = columns[i];
        col.y += col.speed * dt;
        const x = i * fontSize + fontSize * 0.5;
        const headRow = Math.floor(col.y / fontSize);
        for (let j = 0; j < 2; j++) {
          const py = (headRow - j) * fontSize;
          if (py > -fontSize && py < h + fontSize) {
            ctx.fillStyle = j === 0 ? '#ffc4dc' : '#ff3d81';
            ctx.globalAlpha = j === 0 ? 0.9 : 0.58;
            ctx.fillText(chars[(i * 7 + headRow + j) % chars.length], x, py);
          }
        }
        if (col.y - col.len * fontSize > h) {
          col.y = Math.random() * -240;
          col.speed = Math.random() * 160 + 130;
        }
      }
      ctx.globalAlpha = 1;

      const token = BIRTHDAY_CONFIG.matrixSequence[seqIndex];
      seqTimer += dt;
      if (seqIndex < BIRTHDAY_CONFIG.matrixSequence.length - 1) {
        if (seqTimer >= durationFor(token)) {
          seqTimer = 0;
          seqIndex++;
          assignToken(BIRTHDAY_CONFIG.matrixSequence[seqIndex]);
        }
      } else {
        finishedTimer += dt;
        if (finishedTimer >= durationFor('HEART')) {
          stopped = true;
          onCompleteRef.current();
          return;
        }
      }

      const isHeart = token === 'HEART';
      const beatScale = isHeart ? 1 + 0.042 * Math.sin(ts * 0.0072) : 1;
      const cx = w * 0.5;
      const cy = h * 0.48;

      // Mathematically stable exponential glide (NEVER explodes, silky smooth at any FPS!)
      const activeSmooth = 1 - Math.exp(-10.5 * dt);
      const idleSmooth = 1 - Math.exp(-2.8 * dt);

      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const tx = isHeart && p.active ? cx + (p.tx - cx) * beatScale : p.tx;
        const ty = isHeart && p.active ? cy + (p.ty - cy) * beatScale : p.ty;
        const k = p.active ? activeSmooth : idleSmooth;
        p.x += (tx - p.x) * k;
        p.y += (ty - p.y) * k;

        if (p.active) {
          ctx.globalAlpha = 0.94;
          const sz = p.size;
          const half = sz * 0.5;
          ctx.drawImage(p.sprite, p.x - half, p.y - half, sz, sz);
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55 }}
      className="relative h-[100dvh] w-full overflow-hidden bg-[#050208]"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      <Button
        variant="glass"
        size="sm"
        onClick={onComplete}
        className="fixed bottom-5 right-5 z-20 border-rose-300/30 text-rose-100/85"
      >
        Lewati
      </Button>
    </motion.section>
  );
}
