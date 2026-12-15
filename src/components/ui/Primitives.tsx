import type { ReactNode } from 'react';
import { useState } from 'react';
import { AnimatePresence, motion, type HTMLMotionProps } from 'framer-motion';
import { Check, Copy, X } from 'lucide-react';

interface MotionButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'gold' | 'ghost' | 'elven';
  children: ReactNode;
}

export function MotionButton({
  variant = 'ghost',
  className = '',
  children,
  ...rest
}: MotionButtonProps) {
  const styles =
    variant === 'gold'
      ? 'border-[#d6a54c]/70 bg-[#d6a54c]/18 text-[#f2e7d2] hover:bg-[#d6a54c]/28 hover:border-[#d6a54c]'
      : variant === 'elven'
        ? 'border-[#5eb8b0]/60 bg-[#5eb8b0]/16 text-[#e6f6f4] hover:bg-[#5eb8b0]/28 hover:border-[#5eb8b0]'
        : 'border-[#f2e7d2]/15 bg-[#151311]/75 text-[#f2e7d2] hover:border-[#d6a54c]/55 hover:bg-[#1e1a16]/90';

  return (
    <motion.button
      whileHover={{ y: -2, scale: 1.015 }}
      whileTap={{ scale: 0.965 }}
      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold backdrop-blur-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d6a54c] ${styles} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

interface CopyCodeButtonProps {
  code: string;
  command: string;
  onCopied?: (msg: string) => void;
}

export function CopyCodeButton({ code, command, onCopied }: CopyCodeButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = command;
      ta.style.cssText = 'position:fixed;opacity:0;left:-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        // ignore
      }
      ta.remove();
    }
    setCopied(true);
    onCopied?.(`Copiado: "${command}"`);
    window.setTimeout(() => setCopied(false), 1300);
  };

  return (
    <motion.button
      type="button"
      onClick={handleCopy}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.95 }}
      title={`Copiar "${command}" para o Claude`}
      className={`font-mono-code inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-[#d6a54c] ${
        copied
          ? 'border-[#3c9c6b] bg-[#3c9c6b]/25 text-[#d9f7e6]'
          : 'border-[#d6a54c]/60 bg-[#d6a54c]/15 text-[#f2e7d2] hover:bg-[#d6a54c] hover:text-[#0a090c]'
      }`}
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3 w-3 opacity-80" />}
      <span>{code}</span>
    </motion.button>
  );
}

interface TabItem {
  id: string;
  label: string;
}

interface SlidingTabsProps {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  layoutKey: string;
}

export function SlidingTabs({ items, value, onChange, layoutKey }: SlidingTabsProps) {
  return (
    <div
      role="tablist"
      className="inline-flex flex-wrap gap-1 rounded-xl border border-[#f2e7d2]/12 bg-[#0a090c]/65 p-1 backdrop-blur-md"
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`relative min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#d6a54c] ${
              active ? 'text-[#0a090c]' : 'text-[#a89982] hover:text-[#f2e7d2]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={`tabs-pill-${layoutKey}`}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-[#d6a54c]"
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ModelBadge({ modelo }: { modelo: string }) {
  const low = modelo.toLowerCase();
  const cls = low.includes('opus')
    ? 'border-[#dc3535]/55 bg-[#dc3535]/18 text-[#ffc7c7]'
    : low.includes('sonnet')
      ? 'border-[#d6a54c]/55 bg-[#d6a54c]/18 text-[#f7dca0]'
      : low.includes('haiku')
        ? 'border-[#3c9c6b]/55 bg-[#3c9c6b]/18 text-[#a6efc6]'
        : low.includes('gemini')
          ? 'border-[#5eb8b0]/55 bg-[#5eb8b0]/18 text-[#bceee9]'
          : 'border-[#f2e7d2]/25 bg-[#f2e7d2]/10 text-[#f2e7d2]';

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${cls}`}>
      {modelo}
    </span>
  );
}

interface PreviewDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function PreviewDialog({ open, onClose, title, subtitle, children }: PreviewDialogProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl border border-[#d6a54c]/35 bg-[#12100f]/95 p-5 text-[#f2e7d2] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#f2e7d2]/12 pb-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#f2e7d2]">{title}</h3>
                {subtitle && <p className="mt-0.5 text-xs text-[#a89982]">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar janela"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#f2e7d2]/15 text-[#a89982] hover:border-[#d6a54c] hover:text-[#f2e7d2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
