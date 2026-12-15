import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ROOMS, type RoomId } from './data/demoData';
import { CustomCursor } from './components/CustomCursor';
import { soundEngine } from './components/SoundEngine';
import { GateView } from './views/GateView';
import { MapView } from './views/MapView';
import { RoomView } from './views/RoomView';

type ScreenState = { kind: 'gate' } | { kind: 'map' } | { kind: 'room'; id: RoomId };

export function App() {
  const [screen, setScreen] = useState<ScreenState>({ kind: 'gate' });
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2600);
  }, []);

  useEffect(() => {
    soundEngine.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    if (screen.kind === 'gate') {
      soundEngine.stop();
    } else if (screen.kind === 'map') {
      soundEngine.playMood('council');
    } else {
      const r = ROOMS.find((item) => item.id === screen.id);
      if (r) soundEngine.playMood(r.mood);
    }
  }, [screen]);

  const handleUnlock = () => {
    soundEngine.unlock();
    soundEngine.playChime(440);
    setScreen({ kind: 'map' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative h-full w-full overflow-hidden bg-[#0a090c] text-[#f2e7d2]">
        <CustomCursor enabled={!paused} />

        <AnimatePresence mode="wait">
          {screen.kind === 'gate' && (
            <GateView
              key="gate"
              onUnlock={handleUnlock}
              paused={paused}
              onTogglePause={() => setPaused((p) => !p)}
              muted={muted}
              onToggleMute={() => setMuted((m) => !m)}
            />
          )}

          {screen.kind === 'map' && (
            <MapView
              key="map"
              onSelectRoom={(id) => {
                soundEngine.playChime(528);
                setScreen({ kind: 'room', id });
              }}
              onLock={() => setScreen({ kind: 'gate' })}
              paused={paused}
              onTogglePause={() => setPaused((p) => !p)}
              muted={muted}
              onToggleMute={() => setMuted((m) => !m)}
            />
          )}

          {screen.kind === 'room' && (
            <RoomView
              key={`room-${screen.id}`}
              roomId={screen.id}
              onBack={() => setScreen({ kind: 'map' })}
              onSwitchRoom={(id) => {
                soundEngine.playChime(587);
                setScreen({ kind: 'room', id });
              }}
              paused={paused}
              onTogglePause={() => setPaused((p) => !p)}
              muted={muted}
              onToggleMute={() => setMuted((m) => !m)}
              onToast={showToast}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {toast && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#d6a54c]/55 bg-[#12100f]/95 px-4 py-2 text-xs font-semibold text-[#f2e7d2] shadow-2xl backdrop-blur-md"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default App;
