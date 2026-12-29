import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CakeStageProps {
  onNext: () => void;
}

const LINE1 = [
  { ch: 'H', cls: 'text-[#ffe066]' },
  { ch: 'A', cls: 'text-[#ff8fb8]' },
  { ch: 'P', cls: 'text-[#8ef0d8]' },
  { ch: 'P', cls: 'text-[#fff1db]' },
  { ch: 'Y', cls: 'text-[#d5b3ff]' },
];

const LINE2 = [
  { ch: 'B', cls: 'text-[#ffb98a]' },
  { ch: 'I', cls: 'text-[#8ef0d8]' },
  { ch: 'R', cls: 'text-[#ff8fb8]' },
  { ch: 'T', cls: 'text-[#ffe066]' },
  { ch: 'H', cls: 'text-[#d5b3ff]' },
  { ch: 'D', cls: 'text-[#fff1db]' },
  { ch: 'A', cls: 'text-[#ff8fb8]' },
  { ch: 'Y', cls: 'text-[#ffe066]' },
];

export function CakeStage({ onNext }: CakeStageProps) {
  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-4 py-8 text-center"
    >
      <div className="flex max-w-lg flex-col items-center gap-4 sm:gap-5">
        <div className="flex flex-col items-center gap-2 sm:gap-3" aria-label="Happy Birthday">
          {[LINE1, LINE2].map((line, li) => (
            <div key={li} className="flex items-center justify-center gap-1.5 sm:gap-3">
              {line.map((item, idx) => (
                <span
                  key={`${li}-${idx}`}
                  className={`relative inline-block animate-bob font-sans text-[clamp(1.85rem,6vw,3.2rem)] font-extrabold leading-none drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)] ${item.cls}`}
                  style={{ animationDelay: `${(idx * 0.14 + li * 0.2).toFixed(2)}s` }}
                >
                  <i className="animate-flame-flicker absolute -top-3.5 left-1/2 h-3 w-[7px] -translate-x-1/2 rounded-[50%_50%_50%_50%/65%_65%_35%_35%] bg-[radial-gradient(circle_at_50%_72%,#fff8c4_0%,#ffb703_55%,#fb5607_100%)] shadow-[0_0_12px_rgba(255,190,50,0.92)]" />
                  {item.ch}
                </span>
              ))}
            </div>
          ))}
        </div>

        <div className="flex h-[clamp(155px,28vh,235px)] w-[clamp(155px,28vh,235px)] items-center justify-center">
          <svg className="h-full w-full overflow-visible" viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="haloGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(255,155,195,0.32)" />
                <stop offset="100%" stopColor="rgba(255,155,195,0)" />
              </radialGradient>
            </defs>
            <circle cx="110" cy="118" r="88" fill="url(#haloGrad)" />
            <g className="animate-float-note" fill="#ffd86b">
              <circle cx="164" cy="70" r="4" />
              <rect x="167" y="52" width="2.2" height="18" rx="1" />
              <path d="M167 52 L179 49 L179 54 L167 57 Z" />
            </g>
            <g className="animate-float-note" style={{ animationDelay: '0.6s' }} fill="#ff94bb">
              <circle cx="48" cy="84" r="3.6" />
              <rect x="51" y="68" width="2" height="16" rx="1" />
            </g>
            <ellipse cx="110" cy="196" rx="46" ry="9" fill="rgba(0,0,0,0.35)" />
            <g className="animate-sway" style={{ transformOrigin: '110px 185px' }}>
              <polygon points="104,22 88,62 122,60" fill="#ff6b9d" />
              <path d="M97 41 L115 41" stroke="#ffe184" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M92 52 L119 51" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
              <circle cx="104" cy="21" r="6" fill="#ffe184" />
              <ellipse cx="82" cy="76" rx="11" ry="15" transform="rotate(-18 82 76)" fill="#fff6f0" />
              <ellipse cx="82" cy="76" rx="6" ry="9" transform="rotate(-18 82 76)" fill="#ffc2d6" />
              <ellipse cx="136" cy="76" rx="11" ry="15" transform="rotate(18 136 76)" fill="#fff6f0" />
              <ellipse cx="136" cy="76" rx="6" ry="9" transform="rotate(18 136 76)" fill="#ffc2d6" />
              <ellipse cx="92" cy="188" rx="14" ry="8" fill="#fff6f0" />
              <ellipse cx="128" cy="188" rx="14" ry="8" fill="#fff6f0" />
              <ellipse cx="110" cy="154" rx="34" ry="36" fill="#fff6f0" />
              <path d="M84 128 Q110 138 136 128 Q138 136 134 140 Q110 148 86 140 Z" fill="#ff85ad" />
              <ellipse cx="110" cy="96" rx="38" ry="33" fill="#fff6f0" />
              <ellipse cx="86" cy="104" rx="7" ry="4.5" fill="#ffb3c6" opacity="0.8" />
              <ellipse cx="134" cy="104" rx="7" ry="4.5" fill="#ffb3c6" opacity="0.8" />
              <path d="M92 94 Q97 88 102 94" fill="none" stroke="#4a353b" strokeWidth="3" strokeLinecap="round" />
              <path d="M118 94 Q123 88 128 94" fill="none" stroke="#4a353b" strokeWidth="3" strokeLinecap="round" />
              <ellipse cx="110" cy="100" rx="3.2" ry="2.4" fill="#ff6b9d" />
              <path d="M104 105 Q110 111 116 105" fill="none" stroke="#4a353b" strokeWidth="2.2" strokeLinecap="round" />
              <g>
                <rect x="66" y="138" width="46" height="7" rx="3.5" transform="rotate(-24 89 141)" fill="#8c5a3c" />
                <ellipse cx="122" cy="158" rx="18" ry="15" fill="#d99457" stroke="#8c5a3c" strokeWidth="2.5" />
                <ellipse cx="106" cy="149" rx="13" ry="11" fill="#e6a86c" stroke="#8c5a3c" strokeWidth="2.5" />
                <circle cx="118" cy="157" r="5" fill="#5e3a24" />
                <line x1="70" y1="136" x2="132" y2="162" stroke="#ffecc2" strokeWidth="1" opacity="0.75" />
              </g>
              <g className="animate-strum" style={{ transformOrigin: '129px 150px' }}>
                <ellipse cx="129" cy="150" rx="9" ry="7" fill="#fff6f0" />
              </g>
              <ellipse cx="86" cy="144" rx="8" ry="6.5" fill="#fff6f0" />
            </g>
          </svg>
        </div>

        <p className="font-cormorant text-[clamp(1.2rem,3vw,1.6rem)] italic leading-snug text-rose-50/92">
          Selamat 24 tahun, Lovenda. Resmi makin dewasa, tapi tenang — belum wajib jadi orang yang terlalu serius.
        </p>

        <Button size="lg" onClick={onNext} className="mt-1">
          <span>Buka Kartunya</span>
          <Heart className="h-4 w-4 animate-pulse-beat fill-current" />
        </Button>
      </div>
    </motion.section>
  );
}
