import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

interface EyeOfSauronProps {
  focused?: boolean;
  errorKey?: number;
  paused?: boolean;
  /** Coordenadas travadas dentro do container 16:9 */
  left?: string;
  top?: string;
  width?: string;
}

export function EyeOfSauron({
  focused = false,
  errorKey = 0,
  paused = false,
  left = '50.2%',
  top = '9.8%',
  width = '14.5%',
}: EyeOfSauronProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const staticMode = Boolean(paused || prefersReduced);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  // Pupila com resposta ágil e orgânica ao ponteiro
  const pupilX = useSpring(rawX, { stiffness: 190, damping: 24, mass: 0.45 });
  const pupilY = useSpring(rawY, { stiffness: 190, damping: 24, mass: 0.45 });

  // Coroa de fogo acompanha com inércia mais pesada
  const fireX = useSpring(rawX, { stiffness: 80, damping: 22, mass: 0.8 });
  const fireY = useSpring(rawY, { stiffness: 80, damping: 22, mass: 0.8 });

  const lastMoveRef = useRef(0);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / Math.max(window.innerWidth * 0.36, 200)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / Math.max(window.innerHeight * 0.36, 160)));
      rawX.set(nx * 14);
      rawY.set(ny * 5);
      lastMoveRef.current = performance.now();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [rawX, rawY]);

  // Varredura lenta automática quando em repouso ou em dispositivos touch
  useEffect(() => {
    if (staticMode) {
      rawX.set(0);
      rawY.set(0);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (!document.hidden && now - lastMoveRef.current > 4500) {
        const t = (now - start) / 1000;
        rawX.set(Math.sin(t * 0.65) * 7.5);
        rawY.set(Math.cos(t * 0.42) * 2.2);
      }
      if (!document.hidden) raf = requestAnimationFrame(tick);
    };
    const onVis = () => {
      if (!document.hidden) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [rawX, rawY, staticMode]);

  const maskStyle = {
    WebkitMaskImage: 'radial-gradient(ellipse 50% 48% at 50% 50%, #000 58%, rgba(0,0,0,0.4) 80%, transparent 100%)',
    maskImage: 'radial-gradient(ellipse 50% 48% at 50% 50%, #000 58%, rgba(0,0,0,0.4) 80%, transparent 100%)',
  } as const;

  return (
    <motion.div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 select-none"
      style={{ left, top, width, aspectRatio: '16 / 9' }}
      animate={
        errorKey > 0
          ? { x: [0, -5, 5, -3, 3, 0], scale: [1, 1.1, 1] }
          : { scale: focused ? 1.07 : 1 }
      }
      transition={{ duration: 0.36 }}
    >
      {/* Brilho atmosférico banhando as pontas internas dos chifres */}
      <motion.div
        className="absolute -inset-[22%] rounded-full blur-xl"
        style={{
          mixBlendMode: 'screen',
          background:
            errorKey > 0
              ? 'radial-gradient(ellipse at center, rgba(255,70,25,0.72) 0%, rgba(190,25,5,0.28) 52%, transparent 78%)'
              : 'radial-gradient(ellipse at center, rgba(255,148,35,0.68) 0%, rgba(215,58,10,0.26) 52%, transparent 78%)',
        }}
        animate={staticMode ? { opacity: 0.72 } : { opacity: [0.64, 0.88, 0.64] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Textura fotorealista principal da coroa de fogo */}
      <motion.div
        className="absolute inset-0"
        style={{
          ...maskStyle,
          mixBlendMode: 'screen',
          x: staticMode ? 0 : fireX,
          y: staticMode ? 0 : fireY,
        }}
      >
        <motion.img
          src="art/olho-fogo.jpg"
          alt=""
          draggable={false}
          className="h-full w-full object-contain"
          animate={
            staticMode
              ? { scale: 1 }
              : { scale: [1, 1.045, 1] }
          }
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>

      {/* Segunda camada de chama em contra-pulso para movimento orgânico */}
      {!staticMode && (
        <motion.div
          className="absolute inset-0"
          style={{
            ...maskStyle,
            mixBlendMode: 'screen',
          }}
          animate={{ opacity: [0.22, 0.48, 0.22], scale: [1.03, 0.98, 1.03], rotate: [-1.4, 1.4, -1.4] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <img
            src="art/olho-fogo.jpg"
            alt=""
            draggable={false}
            className="h-full w-full object-contain brightness-125 contrast-125"
          />
        </motion.div>
      )}

      {/* Pupila em fenda vertical orgânica seguindo o cursor */}
      <motion.svg
        viewBox="0 0 120 120"
        className="absolute left-1/2 top-1/2 h-[54%] w-auto -translate-x-1/2 -translate-y-1/2 overflow-visible"
        style={{
          x: staticMode ? 0 : pupilX,
          y: staticMode ? 0 : pupilY,
        }}
        animate={{ scaleX: focused ? 0.78 : 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      >
        <defs>
          <filter id="sauron-slit-fire" x="-40%" y="-25%" width="180%" height="150%">
            <feTurbulence type="fractalNoise" baseFrequency="0.065 0.035" numOctaves="3" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="4.2" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <radialGradient id="slit-core" cx="50%" cy="50%" r="52%">
            <stop offset="0%" stopColor="#050202" />
            <stop offset="72%" stopColor="#090302" />
            <stop offset="100%" stopColor="#2a0802" />
          </radialGradient>
        </defs>

        {/* Brilho dourado interno contornando a fenda */}
        <path
          d="M60 12 C73 34 73 86 60 108 C47 86 47 34 60 12 Z"
          fill="none"
          stroke={errorKey > 0 ? 'rgba(255, 95, 55, 0.95)' : 'rgba(255, 228, 145, 0.9)'}
          strokeWidth="3.2"
          filter="url(#sauron-slit-fire)"
        />
        {/* Fenda negra irregular */}
        <path
          d="M60 14 C71.5 35 71.5 85 60 106 C48.5 85 48.5 35 60 14 Z"
          fill="url(#slit-core)"
          filter="url(#sauron-slit-fire)"
        />
      </motion.svg>
    </motion.div>
  );
}
