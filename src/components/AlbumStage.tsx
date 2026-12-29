import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '@/config/birthday';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface AlbumStageProps {
  initialOpened?: boolean;
  onComplete: () => void;
}

export function AlbumStage({ initialOpened = false, onComplete }: AlbumStageProps) {
  const [opened, setOpened] = useState(initialOpened);
  const [pageIdx, setPageIdx] = useState(0);
  const pages = BIRTHDAY_CONFIG.albumPages;
  const current = pages[pageIdx];

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="relative z-10 flex h-[100dvh] w-full items-center justify-center overflow-hidden px-4 py-14 sm:py-10"
    >
      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.button
            key="envelope"
            type="button"
            onClick={() => setOpened(true)}
            initial={{ opacity: 0, scale: 0.9, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, rotate: -2 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -6, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="relative flex h-[min(410px,64dvh)] w-[min(320px,84vw)] flex-col items-center justify-center overflow-hidden rounded-[26px] border border-amber-900/10 bg-gradient-to-b from-[#fffdf9] to-[#f6ede0] shadow-[0_26px_70px_rgba(0,0,0,0.6),0_0_42px_rgba(255,130,175,0.16)]"
          >
            <div
              className="absolute inset-x-0 top-0 h-[44%] border-b border-amber-900/10 bg-gradient-to-b from-[#f1e5d3] to-[#fbf5ec]"
              style={{ clipPath: 'polygon(0 0, 100% 0, 50% 82%)' }}
            />
            <div className="relative z-10 mb-4 flex flex-col items-center text-center">
              <span className="font-cormorant text-base italic tracking-wider text-[#8c6d63]">untuk</span>
              <span className="font-script text-[2rem] font-bold leading-tight text-[#4a2a36]">
                {BIRTHDAY_CONFIG.name}
              </span>
            </div>

            <div className="relative z-10 flex h-16 w-16 items-center justify-center">
              <span className="animate-pulse-ring absolute inset-0 rounded-full border-2 border-rose-500/45" />
              <Heart className="h-12 w-12 animate-pulse-beat fill-[#e63e62] text-[#e63e62] drop-shadow-[0_8px_18px_rgba(230,62,98,0.42)]" />
            </div>

            <div className="pointer-events-none absolute bottom-7 left-1/2 w-[82%] -translate-x-1/2">
              <svg viewBox="0 0 220 74" fill="none" className="h-auto w-full">
                <path
                  d="M26 74 C24 52, 34 38, 46 34 C54 31, 56 40, 52 46 C59 38, 69 42, 65 50 C71 45, 79 49, 73 57 C78 55, 84 62, 76 74 Z"
                  fill="#f5dcc5"
                  stroke="#8a6c5a"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M194 74 C196 52, 186 38, 174 34 C166 31, 164 40, 168 46 C161 38, 151 42, 155 50 C149 45, 141 49, 147 57 C142 55, 136 62, 144 74 Z"
                  fill="#f5dcc5"
                  stroke="#8a6c5a"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="absolute bottom-2.5 text-xs tracking-wide text-[#8a6c63]">Ketuk hati untuk membuka</span>
          </motion.button>
        ) : (
          <motion.div
            key="album"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex max-h-full w-full max-w-[820px] flex-col items-center gap-3.5 sm:gap-4"
          >
            <Card className="relative w-full shrink-0 border-amber-100/50 bg-gradient-to-b from-[#fffdf9] to-[#f7efe2] px-5 py-4 text-center text-[#3f2530] shadow-[0_18px_48px_rgba(0,0,0,0.48)] sm:px-8 sm:py-5">
              <Heart className="absolute right-4 top-3.5 h-3.5 w-3.5 fill-rose-400/70 text-rose-400/70" aria-hidden="true" />
              <AnimatePresence mode="wait">
                <motion.p
                  key={pageIdx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3 }}
                  className="font-cormorant text-[clamp(1.05rem,2.3vw,1.42rem)] font-medium italic leading-snug text-[#412732]"
                >
                  {current.message}
                </motion.p>
              </AnimatePresence>
            </Card>

            <AnimatePresence mode="wait">
              <motion.div
                key={`spread-${pageIdx}`}
                initial={{ opacity: 0, y: 10, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.985 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="grid w-full grid-cols-2 gap-3 sm:gap-5"
              >
                {[current.left, current.right].map((item, i) => (
                  <figure
                    key={`${pageIdx}-${i}`}
                    className="flex min-h-0 flex-col overflow-hidden rounded-2xl bg-[#fffdf9] p-2 pb-2.5 shadow-[0_18px_42px_rgba(0,0,0,0.48)] sm:rounded-[22px] sm:p-2.5 sm:pb-3.5"
                  >
                    <div className="relative h-[min(300px,38dvh)] w-full overflow-hidden rounded-xl bg-[#efe6dc] sm:rounded-2xl">
                      <img
                        src={item.src}
                        alt={item.caption}
                        className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-105"
                      />
                    </div>
                    <figcaption className="mt-1.5 truncate text-center font-script text-base text-[#6b4353] sm:mt-2 sm:text-xl">
                      {item.caption}
                    </figcaption>
                  </figure>
                ))}
              </motion.div>
            </AnimatePresence>

            <div className="mt-1 flex w-full shrink-0 items-center justify-between gap-2">
              <Button
                variant="glass"
                size="sm"
                disabled={pageIdx === 0}
                onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Sebelumnya</span>
              </Button>

              <div className="flex items-center gap-2">
                {pages.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Halaman ${idx + 1}`}
                    onClick={() => setPageIdx(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === pageIdx
                        ? 'w-6 bg-rose-400 shadow-[0_0_12px_rgba(255,92,147,0.75)]'
                        : 'w-2 bg-white/30 hover:bg-white/50'
                    }`}
                  />
                ))}
              </div>

              <Button
                variant={pageIdx === pages.length - 1 ? 'default' : 'glass'}
                size="sm"
                onClick={() => {
                  if (pageIdx < pages.length - 1) setPageIdx((p) => p + 1);
                  else onComplete();
                }}
              >
                <span>{pageIdx === pages.length - 1 ? 'Kolase Hati' : 'Lanjut'}</span>
                {pageIdx < pages.length - 1 ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <Heart className="h-3.5 w-3.5 fill-current" />
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
