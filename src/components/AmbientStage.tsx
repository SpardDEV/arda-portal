import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { SoundMood } from '../data/demoData';

interface AmbientStageProps {
  mood: SoundMood;
  paused?: boolean;
}

export function AmbientStage({ mood, paused = false }: AmbientStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = useReducedMotion();
  const off = Boolean(paused || prefersReduced);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = Math.min(window.innerWidth, 1440);
      canvas.height = Math.min(window.innerHeight, 900);
    };
    resize();
    window.addEventListener('resize', resize);

    const count = mood === 'elven' || mood === 'council' ? 28 : 34;
    const parts = Array.from({ length: count }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + (i % 3) * 0.9,
      vx: (Math.random() - 0.5) * 0.00025,
      vy: mood === 'forge' || mood === 'mordor' ? -(0.00035 + Math.random() * 0.0007) : -(0.00012 + Math.random() * 0.0003),
      alpha: 0.2 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    }));

    let raf = 0;
    const draw = (now: number) => {
      const t = now / 1000;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (!off) {
        for (const p of parts) {
          p.x = (p.x + p.vx + 1) % 1;
          p.y = (p.y + p.vy + 1) % 1;
          const flick = 0.55 + 0.45 * Math.sin(t * 2.2 + p.phase);
          const x = p.x * w;
          const y = p.y * h;

          let color = `rgba(214, 165, 76, ${p.alpha * flick})`;
          if (mood === 'elven') color = `rgba(175, 232, 224, ${p.alpha * flick})`;
          else if (mood === 'forge' || mood === 'mordor') color = `rgba(255, 128, 38, ${p.alpha * flick})`;
          else if (mood === 'cavern') color = `rgba(170, 200, 220, ${p.alpha * flick * 0.8})`;
          else if (mood === 'council') color = `rgba(242, 231, 210, ${p.alpha * flick})`;

          ctx.beginPath();
          ctx.arc(x, y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        }
      }

      if (!off && !document.hidden) {
        raf = requestAnimationFrame(draw);
      }
    };

    const onVis = () => {
      if (!document.hidden && !off) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(draw);
      }
    };
    document.addEventListener('visibilitychange', onVis);

    if (!off) raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [mood, off]);

  // Feixes sutis de luz / lareira conforme o ambiente
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {mood === 'elven' && (
        <div
          className="absolute inset-0 opacity-60"
          style={{
            background:
              'linear-gradient(125deg, rgba(214,165,76,0.0) 15%, rgba(235,212,158,0.12) 38%, rgba(94,184,176,0.10) 56%, rgba(0,0,0,0) 78%)',
          }}
        />
      )}
      {mood === 'tavern' && (
        <div
          className={`absolute inset-0 ${off ? '' : 'animate-pulse'}`}
          style={{
            animationDuration: '4.5s',
            background:
              'radial-gradient(circle at 82% 62%, rgba(255, 136, 36, 0.24) 0%, rgba(214, 120, 30, 0.08) 38%, rgba(0,0,0,0) 68%)',
          }}
        />
      )}
      {(mood === 'forge' || mood === 'mordor') && (
        <div
          className={`absolute inset-0 ${off ? '' : 'animate-pulse'}`}
          style={{
            animationDuration: '3.6s',
            background:
              'radial-gradient(circle at 50% 88%, rgba(255, 86, 20, 0.26) 0%, rgba(160, 32, 8, 0.1) 42%, rgba(0,0,0,0) 75%)',
          }}
        />
      )}
      {mood === 'cavern' && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(165deg, rgba(165,205,230,0.12) 0%, rgba(120,160,185,0.05) 35%, rgba(0,0,0,0) 68%)',
          }}
        />
      )}
      <canvas ref={canvasRef} className="h-full w-full opacity-80" />
    </div>
  );
}
