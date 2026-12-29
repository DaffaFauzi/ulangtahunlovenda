import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getAllPhotos, type PhotoItem } from '@/config/birthday';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

interface CollageStageProps {
  onBack: () => void;
  onNext: () => void;
}

export function CollageStage({ onBack, onNext }: CollageStageProps) {
  const photos = useMemo(() => getAllPhotos(), []);
  const containerRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 480, h: 360 });
  const [selected, setSelected] = useState<PhotoItem | null>(null);

  useEffect(() => {
    const update = () => {
      if (!containerRef.current) return;
      const r = containerRef.current.getBoundingClientRect();
      setBox({ w: r.width, h: r.height });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const tileW = Math.max(42, Math.min(72, Math.min(box.w / 7.8, box.h / 6.1)));
  const tileH = tileW * 1.14;
  const maxX = Math.max(60, (box.w - tileW - 24) / 2);
  const maxY = Math.max(60, (box.h - tileH - 24) / 2);
  const scaleX = maxX / 16;
  const scaleY = maxY / 16.5;

  const tiles = useMemo(() => {
    const count = 18;
    const pts: { x: number; y: number; rot: number; photo: PhotoItem }[] = [];
    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3) * scaleX;
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * scaleY;
      pts.push({
        x: hx,
        y: hy + tileH * 0.08,
        rot: Math.sin(t) * 12,
        photo: photos[i % photos.length],
      });
    }
    pts.push({ x: -scaleX * 4.5, y: -scaleY * 1.2, rot: -7, photo: photos[0] });
    pts.push({ x: scaleX * 4.5, y: -scaleY * 1.2, rot: 7, photo: photos[1 % photos.length] });
    return pts;
  }, [photos, scaleX, scaleY, tileH]);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="relative z-10 flex h-[100dvh] w-full flex-col items-center justify-between overflow-hidden px-4 py-5 sm:py-7"
    >
      <div className="shrink-0 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-rose-200/80">
          Catatan Kecil
        </p>
        <h2 className="mt-1 font-serif text-[clamp(1.3rem,3.6vw,2.05rem)] font-medium text-rose-50">
          Beberapa Hal yang Layak Disimpan
        </h2>
      </div>

      <div
        ref={containerRef}
        className="relative my-2 flex w-full max-w-[640px] flex-1 min-h-0 items-center justify-center"
      >
        {tiles.map((t, idx) => (
          <motion.button
            key={idx}
            type="button"
            initial={{ opacity: 0, x: 0, y: 0, scale: 0.14, rotate: 0 }}
            animate={{ opacity: 1, x: t.x, y: t.y, scale: 1, rotate: t.rot }}
            transition={{
              delay: 0.06 + idx * 0.04,
              type: 'spring',
              stiffness: 115,
              damping: 17,
            }}
            whileHover={{ scale: 1.22, zIndex: 40 }}
            onClick={() => setSelected(t.photo)}
            style={{ width: tileW, height: tileH, zIndex: 10 + idx }}
            className="absolute overflow-hidden rounded-[10px] border border-rose-200/85 bg-[#fffaf4] p-1 pb-2 shadow-[0_0_18px_rgba(255,110,165,0.58),0_8px_22px_rgba(0,0,0,0.45)] transition-shadow hover:shadow-[0_0_28px_rgba(255,130,185,0.92),0_14px_30px_rgba(0,0,0,0.6)]"
            aria-label={`Lihat foto: ${t.photo.caption}`}
          >
            <img src={t.photo.src} alt={t.photo.caption} className="h-full w-full rounded-[6px] object-cover" />
          </motion.button>
        ))}
      </div>

      <div className="flex shrink-0 flex-col items-center gap-3 text-center">
        <p className="text-xs text-rose-100/68 sm:text-sm">
          Ketuk foto mana pun kalau ingin melihat lebih dekat.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button variant="glass" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
            <span>Lihat Kartu</span>
          </Button>
          <Button variant="roseGold" size="default" onClick={onNext} className="group">
            <span>Lanjut ke Bagian Terakhir</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Button>
        </div>
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent
          className="max-w-sm border-rose-200/30 bg-[#fffaf3] p-3.5 pb-5 text-[#3a2630]"
          closeClassName="bg-black/10 text-[#3a2630] hover:bg-black/20"
        >
          <DialogTitle className="sr-only">{selected?.caption ?? 'Pratinjau Foto'}</DialogTitle>
          {selected && (
            <div className="flex flex-col items-center">
              <div className="max-h-[62dvh] w-full overflow-hidden rounded-2xl bg-[#efe6dc]">
                <img src={selected.src} alt={selected.caption} className="h-full w-full object-cover" />
              </div>
              <p className="mt-3 font-script text-2xl text-[#5b3343]">{selected.caption}</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </motion.section>
  );
}
