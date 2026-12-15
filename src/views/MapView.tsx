import { useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { BookOpen, Compass, Flame, Hammer, Lock, Mountain, Pause, Play, ScrollText, Shield, Volume2, VolumeX } from 'lucide-react';
import { ROOMS, type RoomId } from '../data/demoData';
import { AmbientStage } from '../components/AmbientStage';
import { MotionButton } from '../components/ui/Primitives';

interface MapViewProps {
  onSelectRoom: (id: RoomId) => void;
  onLock: () => void;
  paused: boolean;
  onTogglePause: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

const ICONS: Record<RoomId, typeof Flame> = {
  'barad-dur': Flame,
  valfenda: BookOpen,
  ponei: ScrollText,
  isengard: Hammer,
  moria: Mountain,
  conselho: Shield,
};

export function MapView({
  onSelectRoom,
  onLock,
  paused,
  onTogglePause,
  muted,
  onToggleMute,
}: MapViewProps) {
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState<RoomId | null>(null);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 90, damping: 24 });
  const sy = useSpring(py, { stiffness: 90, damping: 24 });

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    if (paused || prefersReduced || e.pointerType !== 'mouse') return;
    const nx = (e.clientX / window.innerWidth - 0.5) * -14;
    const ny = (e.clientY / window.innerHeight - 0.5) * -10;
    px.set(nx);
    py.set(ny);
  };

  return (
    <motion.main
      initial={{ opacity: 0, scale: 1.03 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      onPointerMove={handleMove}
      className="relative h-full w-full overflow-hidden bg-[#0a090c]"
    >
      {/* Palco 16:9 travado com parallax sutil */}
      <motion.div
        style={{
          x: paused || prefersReduced ? 0 : sx,
          y: paused || prefersReduced ? 0 : sy,
          width: 'max(103vw, calc(103vh * 16 / 9))',
          height: 'max(103vh, calc(103vw * 9 / 16))',
        }}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      >
        <img
          src="art/mapa-arda.jpg"
          alt="Mapa aéreo da Terra-média"
          className="h-full w-full select-none object-fill"
          draggable={false}
        />

        {/* Marcadores sobre os lugares reais da arte */}
        {ROOMS.map((room) => {
          const Icon = ICONS[room.id];
          const isHot = hovered === room.id;
          return (
            <motion.button
              key={room.id}
              type="button"
              onClick={() => onSelectRoom(room.id)}
              onMouseEnter={() => setHovered(room.id)}
              onMouseLeave={() => setHovered(null)}
              data-cursor-label={`Entrar: ${room.title}`}
              style={{ left: `${room.mapPos.x}%`, top: `${room.mapPos.y}%` }}
              whileHover={{ scale: 1.07, y: -3 }}
              whileTap={{ scale: 0.95 }}
              className="group absolute z-10 -translate-x-1/2 -translate-y-1/2 focus-visible:outline-2 focus-visible:outline-[#d6a54c]"
            >
              {/* Aura para salas ativas */}
              {room.activeCount && !paused && (
                <span
                  aria-hidden="true"
                  className="absolute -inset-2 animate-ping rounded-full opacity-35"
                  style={{ backgroundColor: room.accent, animationDuration: '2.6s' }}
                />
              )}

              <span
                className={`relative flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-[0_10px_28px_rgba(0,0,0,0.72)] backdrop-blur-md transition-colors sm:px-3.5 sm:py-2 sm:text-[13px] ${
                  isHot
                    ? 'border-[#d6a54c] bg-[#161310]/95 text-[#f2e7d2]'
                    : 'border-[#f2e7d2]/22 bg-[#0d0b0e]/82 text-[#f2e7d2]'
                }`}
              >
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full"
                  style={{ backgroundColor: `${room.accent}28`, color: room.accent }}
                >
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="whitespace-nowrap">{room.title}</span>
                {room.activeCount && (
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: room.accent, boxShadow: `0 0 8px ${room.accent}` }}
                  />
                )}
              </span>
            </motion.button>
          );
        })}
      </motion.div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(10,9,12,0.74) 0%, rgba(10,9,12,0.08) 22%, rgba(10,9,12,0.12) 74%, rgba(10,9,12,0.84) 100%)',
        }}
      />

      <AmbientStage mood="council" paused={paused} />

      {/* HUD superior limpa e alinhada nas bordas */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-7">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d6a54c]/40 bg-[#0d0b0e]/80 text-[#d6a54c] backdrop-blur-md">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-wide text-[#f2e7d2] sm:text-xl">
              Arda · Mapa da Terra-média
            </h1>
            <p className="text-xs text-[#a89982]">
              Escolha um salão para entrar · Prévia visual (modo demo)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <MotionButton onClick={onToggleMute} data-cursor-label={muted ? 'Ligar som' : 'Silenciar'}>
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span className="hidden sm:inline">{muted ? 'Mudo' : 'Som'}</span>
          </MotionButton>
          <MotionButton onClick={onTogglePause} data-cursor-label={paused ? 'Retomar FX' : 'Pausar FX'}>
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            <span className="hidden sm:inline">{paused ? 'Retomar' : 'Pausar'}</span>
          </MotionButton>
          <MotionButton onClick={onLock} data-cursor-label="Voltar ao Portão">
            <Lock className="h-4 w-4" />
            <span className="hidden sm:inline">Trancar</span>
          </MotionButton>
        </div>
      </header>

      {/* Dock inferior rápido para navegação confortável no celular e desktop */}
      <nav
        aria-label="Acesso rápido aos salões"
        className="absolute inset-x-0 bottom-0 z-20 px-4 pb-4 sm:px-7 sm:pb-5"
      >
        <div className="mx-auto flex max-w-5xl items-center gap-2 overflow-x-auto rounded-2xl border border-[#f2e7d2]/14 bg-[#0d0b0e]/82 p-2 backdrop-blur-xl">
          {ROOMS.map((room) => {
            const Icon = ICONS[room.id];
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => onSelectRoom(room.id)}
                data-cursor-label={room.subtitle}
                className="flex min-h-[44px] flex-none items-center gap-2 rounded-xl border border-transparent px-3 py-2 text-left text-xs font-semibold text-[#f2e7d2] transition-colors hover:border-[#d6a54c]/45 hover:bg-[#1a1612]/90"
              >
                <Icon className="h-4 w-4 shrink-0" style={{ color: room.accent }} />
                <span className="whitespace-nowrap">{room.title}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </motion.main>
  );
}
