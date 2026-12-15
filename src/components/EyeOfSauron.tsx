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
  top = '9.7%',
  width = '11.4%',
}: EyeOfSauronProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = useReducedMotion();
  const staticMode = Boolean(paused || prefersReduced);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const gazeX = useSpring(rawX, { stiffness: 170, damping: 24, mass: 0.5 });
  const gazeY = useSpring(rawY, { stiffness: 170, damping: 24, mass: 0.5 });

  const stateRef = useRef({
    focused,
    errorFlash: 0,
    lastMouseMove: 0,
    staticMode,
  });
  stateRef.current.focused = focused;
  stateRef.current.staticMode = staticMode;

  useEffect(() => {
    if (errorKey > 0) {
      stateRef.current.errorFlash = 1;
    }
  }, [errorKey]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / Math.max(window.innerWidth * 0.42, 220);
      const dy = (e.clientY - cy) / Math.max(window.innerHeight * 0.42, 180);
      rawX.set(Math.max(-1, Math.min(1, dx)));
      rawY.set(Math.max(-1, Math.min(1, dy)));
      stateRef.current.lastMouseMove = performance.now();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [rawX, rawY]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 520;
    const H = 300;
    canvas.width = W;
    canvas.height = H;

    // Filamentos determinísticos de fogo ao redor da íris (inspirados na referência)
    const filaments = Array.from({ length: 84 }, (_, i) => {
      const angle = (i / 84) * Math.PI * 2;
      const seed = Math.sin(i * 12.9898) * 43758.5453;
      const frac = seed - Math.floor(seed);
      return {
        angle,
        len: 46 + frac * 42,
        width: 1.4 + (i % 4) * 0.85,
        speed: 1.6 + frac * 2.4,
        phase: frac * Math.PI * 2,
      };
    });

    const drawLightning = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      amp: number,
      seedOffset: number,
      alpha: number,
    ) => {
      const steps = 11;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const bx = x1 + (x2 - x1) * t;
        const by = y1 + (y2 - y1) * t;
        const jitter = Math.sin(seedOffset + i * 3.7) * amp * Math.sin(t * Math.PI);
        const jy = Math.cos(seedOffset * 1.3 + i * 5.1) * amp * 0.7 * Math.sin(t * Math.PI);
        ctx.lineTo(bx + jitter * 0.35, by + jy);
      }
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = `rgba(255, 224, 140, ${alpha})`;
      ctx.lineWidth = 1.6;
      ctx.shadowColor = '#ff7b1a';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;
    };

    let raf = 0;
    let start = performance.now();

    const drawFrame = (now: number) => {
      const t = (now - start) / 1000;
      const { focused: isFoc, lastMouseMove, staticMode: isStatic } = stateRef.current;

      if (stateRef.current.errorFlash > 0) {
        stateRef.current.errorFlash = Math.max(0, stateRef.current.errorFlash - 0.035);
      }
      const err = stateRef.current.errorFlash;

      // Em repouso / touch, o Olho faz uma varredura lenta procurando
      const idleSec = (now - lastMouseMove) / 1000;
      let gx = gazeX.get();
      let gy = gazeY.get();
      if (!isStatic && (lastMouseMove === 0 || idleSec > 4.5)) {
        gx = Math.sin(t * 0.55) * 0.42;
        gy = Math.cos(t * 0.38) * 0.16;
      } else if (isStatic) {
        gx = 0;
        gy = 0;
      }

      ctx.clearRect(0, 0, W, H);
      const cx = W * 0.5;
      const cy = H * 0.5;
      const px = cx + gx * 18;
      const py = cy + gy * 10;

      // 1. Halo atmosférico alcançando os dois chifres
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const outer = ctx.createRadialGradient(px, py, 14, cx, cy, 240);
      outer.addColorStop(0, err > 0.1 ? 'rgba(255, 65, 30, 0.95)' : 'rgba(255, 165, 45, 0.85)');
      outer.addColorStop(0.28, 'rgba(235, 78, 12, 0.58)');
      outer.addColorStop(0.58, 'rgba(130, 20, 4, 0.25)');
      outer.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = outer;
      ctx.fillRect(0, 0, W, H);

      // Ponte horizontal de chama ligando os chifres
      const bridge = ctx.createRadialGradient(cx, cy, 20, cx, cy, 250);
      bridge.addColorStop(0, 'rgba(255, 145, 32, 0.6)');
      bridge.addColorStop(0.55, 'rgba(220, 60, 10, 0.26)');
      bridge.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1.9, 0.42);
      ctx.translate(-cx, -cy);
      ctx.fillStyle = bridge;
      ctx.beginPath();
      ctx.arc(cx, cy, 130, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2. Filamentos radiais de fogo (íris fibrosa)
      const pulse = isStatic ? 1 : 0.94 + Math.sin(t * 3.4) * 0.06 + (isFoc ? 0.08 : 0);
      for (const f of filaments) {
        const wave = isStatic ? 0 : Math.sin(t * f.speed + f.phase);
        const a = f.angle + wave * 0.04;
        const stretchX = 1.28;
        const stretchY = 0.92;
        const rIn = 18;
        const rOut = (f.len + wave * 11) * pulse;
        const x0 = px + Math.cos(a) * rIn * stretchX;
        const y0 = py + Math.sin(a) * rIn * stretchY;
        const x1 = px + Math.cos(a) * rOut * stretchX;
        const y1 = py + Math.sin(a) * rOut * stretchY;

        const g = ctx.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, 'rgba(255, 240, 165, 0.92)');
        g.addColorStop(0.35, err > 0.1 ? 'rgba(255, 70, 30, 0.88)' : 'rgba(255, 128, 18, 0.85)');
        g.addColorStop(0.8, 'rgba(185, 36, 5, 0.35)');
        g.addColorStop(1, 'rgba(90, 10, 0, 0)');

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.strokeStyle = g;
        ctx.lineWidth = f.width;
        ctx.stroke();
      }

      // Coroa de fogo brilhante interna
      const crown = ctx.createRadialGradient(px, py, 12, px, py, 76 * pulse);
      crown.addColorStop(0, 'rgba(255, 246, 196, 0.95)');
      crown.addColorStop(0.32, 'rgba(255, 146, 26, 0.82)');
      crown.addColorStop(0.68, 'rgba(210, 48, 8, 0.35)');
      crown.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = crown;
      ctx.beginPath();
      ctx.ellipse(px, py, 86 * pulse, 64 * pulse, 0, 0, Math.PI * 2);
      ctx.fill();

      // 3. Raios elétricos conectando o Olho aos chifres esquerdo e direito
      const seedT = isStatic ? 1.4 : Math.floor(t * 14) * 0.77;
      drawLightning(px - 22, py - 2, 14, cy - 12, 16, seedT, 0.72);
      drawLightning(px - 26, py + 7, 22, cy + 16, 14, seedT + 4.1, 0.52);
      drawLightning(px + 22, py - 2, W - 14, cy - 10, 16, seedT + 8.3, 0.72);
      drawLightning(px + 26, py + 8, W - 22, cy + 18, 14, seedT + 12.6, 0.52);

      ctx.restore();

      // 4. Pupila vertical em fenda negra de obsidiana + borda incandescente
      const slitW = isFoc ? 8.5 : 11.5;
      const slitH = isFoc ? 46 : 42;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(px, py - slitH);
      ctx.bezierCurveTo(px + slitW * 1.35, py - slitH * 0.42, px + slitW * 1.35, py + slitH * 0.42, px, py + slitH);
      ctx.bezierCurveTo(px - slitW * 1.35, py + slitH * 0.42, px - slitW * 1.35, py - slitH * 0.42, px, py - slitH);
      ctx.closePath();

      ctx.shadowColor = err > 0.1 ? '#ff3311' : '#ffb838';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#090404';
      ctx.fill();

      ctx.shadowBlur = 6;
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = err > 0.1 ? 'rgba(255, 110, 70, 0.95)' : 'rgba(255, 224, 130, 0.95)';
      ctx.stroke();
      ctx.restore();

      if (!isStatic && !document.hidden) {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    const onVis = () => {
      if (!document.hidden && !stateRef.current.staticMode) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(drawFrame);
      }
    };
    document.addEventListener('visibilitychange', onVis);

    raf = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [gazeX, gazeY, staticMode]);

  return (
    <motion.div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 select-none"
      style={{ left, top, width, aspectRatio: '520 / 300' }}
      animate={
        errorKey > 0
          ? { x: [0, -5, 5, -3, 3, 0], scale: [1, 1.07, 1] }
          : { scale: focused ? 1.06 : 1 }
      }
      transition={{ duration: 0.38 }}
    >
      {/* Reflexo suave nas pontas internas dos chifres */}
      <div
        className="absolute -inset-6 rounded-full opacity-75 blur-xl"
        style={{
          mixBlendMode: 'screen',
          background:
            'radial-gradient(ellipse at center, rgba(255,150,35,0.65) 0%, rgba(215,65,12,0.28) 45%, rgba(0,0,0,0) 75%)',
        }}
      />
      <canvas ref={canvasRef} className="relative h-full w-full" />
    </motion.div>
  );
}
