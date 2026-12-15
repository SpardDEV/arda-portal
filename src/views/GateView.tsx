import { useEffect, useRef, useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Eye, EyeOff, Flame, KeyRound, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { EyeOfSauron } from '../components/EyeOfSauron';
import { AmbientStage } from '../components/AmbientStage';
import { MotionButton } from '../components/ui/Primitives';

interface GateViewProps {
  onUnlock: () => void;
  paused: boolean;
  onTogglePause: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

const VALID_PASSWORDS = new Set(['mellon', 'arda', 'barad-dur', '1234']);

export function GateView({
  onUnlock,
  paused,
  onTogglePause,
  muted,
  onToggleMute,
}: GateViewProps) {
  const [pass, setPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [focused, setFocused] = useState(false);
  const [errorKey, setErrorKey] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const prefersReduced = useReducedMotion();
  const staticMode = Boolean(paused || prefersReduced);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const sync = () => {
      if (staticMode || document.hidden) {
        vid.pause();
      } else {
        vid.play().catch(() => {});
      }
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [staticMode]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = pass.trim().toLowerCase();
    if (VALID_PASSWORDS.has(cleaned)) {
      setErrorMsg('');
      onUnlock();
      return;
    }
    setErrorKey((k) => k + 1);
    setErrorMsg('O Olho recusou esta palavra-passe.');
  };

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="relative h-full w-full overflow-hidden bg-[#0a090c]"
    >
      {/* Palco 16:9 travado como cover para o Olho nunca descolar dos chifres */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{
          width: 'max(100vw, calc(100vh * 16 / 9))',
          height: 'max(100vh, calc(100vw * 9 / 16))',
        }}
      >
        <video
          ref={videoRef}
          src="art/barad-dur.mp4"
          poster="art/barad-dur.jpg"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-label="Torre de Barad-dûr em Mordor"
          className="h-full w-full select-none object-fill"
        />
        <EyeOfSauron focused={focused || pass.length > 0} errorKey={errorKey} paused={paused} />
      </div>

      {/* Vinheta escura para leitura e profundidade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 30%, rgba(10,9,12,0.06) 0%, rgba(10,9,12,0.48) 55%, rgba(10,9,12,0.88) 100%)',
        }}
      />

      <AmbientStage mood="mordor" paused={paused} />

      {/* Controles discretos no canto superior direito */}
      <div className="absolute right-4 top-4 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleMute}
          data-cursor-label={muted ? 'Ativar áudio' : 'Silenciar áudio'}
          aria-label={muted ? 'Ativar áudio' : 'Silenciar áudio'}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#f2e7d2]/15 bg-[#0a090c]/70 text-[#f2e7d2] backdrop-blur-md transition-colors hover:border-[#d6a54c]"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={onTogglePause}
          data-cursor-label={paused ? 'Retomar efeitos' : 'Pausar efeitos'}
          aria-label={paused ? 'Retomar efeitos' : 'Pausar efeitos'}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#f2e7d2]/15 bg-[#0a090c]/70 text-[#f2e7d2] backdrop-blur-md transition-colors hover:border-[#d6a54c]"
        >
          {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </button>
      </div>

      {/* Caixa de senha centralizada um pouco abaixo do centro */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-end px-4 pb-[8vh] sm:pb-[11vh]">
        <motion.section
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[410px] rounded-2xl border border-[#d6a54c]/30 bg-[#0d0b0e]/82 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.82)] backdrop-blur-xl sm:p-6"
        >
          <div className="mb-4 text-center">
            <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-[#ff6b1a]/35 bg-[#ff6b1a]/12 px-3 py-0.5 text-[11px] font-semibold tracking-wider text-[#ffae63] uppercase">
              <Flame className="h-3 w-3" />
              <span>Portão de Mordor</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-wide text-[#f2e7d2] sm:text-[26px]">
              Arda · Terra-média
            </h1>
            <p className="mt-1 text-xs text-[#a89982]">
              Diga amigo e entre para acessar o mapa e os salões.
            </p>
          </div>

          <form onSubmit={submit} className="space-y-3">
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#d6a54c]/80" />
              <input
                type={showPass ? 'text' : 'password'}
                value={pass}
                onChange={(e) => {
                  setPass(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                placeholder="Palavra-passe do portão…"
                aria-label="Senha de entrada"
                autoComplete="current-password"
                className="min-h-[46px] w-full rounded-xl border border-[#d6a54c]/30 bg-[#151210]/90 pl-10 pr-11 text-sm text-[#f2e7d2] placeholder:text-[#a89982]/65 focus:border-[#ff8c2a] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#a89982] hover:text-[#f2e7d2]"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {errorMsg && (
              <motion.p
                key={errorKey}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-center text-xs font-medium text-[#ff8e72]"
              >
                {errorMsg}
              </motion.p>
            )}

            <MotionButton
              type="submit"
              variant="gold"
              data-cursor-label="Abrir Mapa"
              className="w-full justify-center text-sm tracking-wide"
            >
              Cruzar o Portão
            </MotionButton>
          </form>

          <p className="mt-3.5 text-center text-[11.5px] text-[#a89982]">
            Prévia visual pública (dados demo) · palavra demo:{' '}
            <button
              type="button"
              onClick={() => setPass('mellon')}
              className="font-mono-code font-semibold text-[#d6a54c] underline decoration-dotted underline-offset-4 hover:text-[#f2e7d2]"
            >
              mellon
            </button>
          </p>
        </motion.section>
      </div>
    </motion.main>
  );
}
