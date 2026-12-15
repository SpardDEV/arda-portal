import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

interface CustomCursorProps {
  enabled?: boolean;
}

export function CustomCursor({ enabled = true }: CustomCursorProps) {
  const prefersReduced = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressing, setPressing] = useState(false);
  const [label, setLabel] = useState('');

  const mx = useMotionValue(-100);
  const my = useMotionValue(-100);
  const x = useSpring(mx, { stiffness: 420, damping: 32, mass: 0.35 });
  const y = useSpring(my, { stiffness: 420, damping: 32, mass: 0.35 });

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const active = enabled && finePointer && !prefersReduced;

  useEffect(() => {
    document.documentElement.classList.toggle('has-arda-cursor', active);
    return () => document.documentElement.classList.remove('has-arda-cursor');
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX);
      my.set(e.clientY);
      setVisible(true);
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        'button, a, input, [role="button"], [data-interactive]',
      );
      setHovering(Boolean(target));
      setLabel(target?.dataset.cursorLabel || '');
    };
    const onDown = () => setPressing(true);
    const onUp = () => setPressing(false);
    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [active, mx, my]);

  if (!active || !visible) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-50"
      style={{ x, y }}
    >
      {/* Anel externo dourado */}
      <motion.div
        className="-translate-x-1/2 -translate-y-1/2 rounded-full border border-[#d6a54c]/85 shadow-[0_0_16px_rgba(255,107,26,0.35)]"
        animate={{
          width: hovering ? 38 : 24,
          height: hovering ? 38 : 24,
          scale: pressing ? 0.84 : 1,
          borderColor: hovering ? 'rgba(255, 140, 42, 0.95)' : 'rgba(214, 165, 76, 0.72)',
        }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
      />
      {/* Núcleo brasa */}
      <motion.div
        className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff8c2a]"
        animate={{
          width: hovering ? 7 : 5,
          height: hovering ? 7 : 5,
          scale: pressing ? 1.4 : 1,
        }}
        transition={{ type: 'spring', stiffness: 450, damping: 28 }}
      />
      {/* CursorFollow label estilo Animate UI */}
      {label && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute left-5 top-5 whitespace-nowrap rounded-full border border-[#d6a54c]/40 bg-[#0a090c]/90 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#f2e7d2] shadow-lg backdrop-blur-md"
        >
          {label}
        </motion.div>
      )}
    </motion.div>
  );
}
