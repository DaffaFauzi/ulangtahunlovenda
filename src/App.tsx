import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Music2, RotateCcw, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { musicBox } from '@/lib/musicBox';
import { StarFieldBackground } from '@/components/StarFieldBackground';
import { IntroStage } from '@/components/IntroStage';
import { MatrixStage } from '@/components/MatrixStage';
import { CakeStage } from '@/components/CakeStage';
import { AlbumStage } from '@/components/AlbumStage';
import { CollageStage } from '@/components/CollageStage';
import { EnchantedRoseStage } from '@/components/EnchantedRoseStage';

type Stage = 'intro' | 'matrix' | 'cake' | 'album' | 'collage' | 'rose';

export default function App() {
  const [stage, setStage] = useState<Stage>('intro');
  const [musicOn, setMusicOn] = useState(false);
  const [albumOpened, setAlbumOpened] = useState(false);

  const handleStart = () => {
    setMusicOn(musicBox.start());
    setStage('matrix');
  };

  const handleToggleMusic = () => {
    setMusicOn(musicBox.toggle());
  };

  const handleReplay = () => {
    setAlbumOpened(false);
    setStage('matrix');
  };

  const showStars = stage === 'cake' || stage === 'album' || stage === 'collage';

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#06030b]">
      {/* Persistent Starry Night Sky for Stages 1B-1D */}
      <StarFieldBackground active={showStars} />

      {/* Floating Top-Right Controls */}
      <div className="fixed right-4 top-4 z-40 flex items-center gap-2">
        <Button
          variant="glass"
          size="icon"
          onClick={handleToggleMusic}
          aria-label="Putar atau hentikan musik"
          title="Musik"
        >
          {musicOn ? <Music2 className="h-4 w-4 text-rose-200" /> : <VolumeX className="h-4 w-4 text-rose-200/70" />}
        </Button>

        {stage !== 'intro' && (
          <Button
            variant="glass"
            size="icon"
            onClick={handleReplay}
            aria-label="Ulangi dari awal"
            title="Ulangi"
          >
            <RotateCcw className="h-4 w-4 text-rose-100" />
          </Button>
        )}
      </div>

      {/* Seamless Stage Transitions */}
      <AnimatePresence mode="wait">
        {stage === 'intro' && <IntroStage key="intro" onStart={handleStart} />}
        {stage === 'matrix' && <MatrixStage key="matrix" onComplete={() => setStage('cake')} />}
        {stage === 'cake' && (
          <CakeStage
            key="cake"
            onNext={() => {
              setAlbumOpened(false);
              setStage('album');
            }}
          />
        )}
        {stage === 'album' && (
          <AlbumStage
            key="album"
            initialOpened={albumOpened}
            onComplete={() => setStage('collage')}
          />
        )}
        {stage === 'collage' && (
          <CollageStage
            key="collage"
            onBack={() => {
              setAlbumOpened(true);
              setStage('album');
            }}
            onNext={() => setStage('rose')}
          />
        )}
        {stage === 'rose' && (
          <EnchantedRoseStage key="rose" onBack={() => setStage('collage')} />
        )}
      </AnimatePresence>
    </main>
  );
}
