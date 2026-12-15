import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  Download,
  Eye,
  FileText,
  Flame,
  Hammer,
  Mountain,
  Pause,
  Play,
  Search,
  Shield,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DEMO_AGENTS,
  DEMO_DECISIONS,
  DEMO_LIBRARY,
  DEMO_PROJECTS,
  ROOMS,
  type LibraryDoc,
  type RoomId,
} from '../data/demoData';
import { AmbientStage } from '../components/AmbientStage';
import {
  CopyCodeButton,
  ModelBadge,
  MotionButton,
  PreviewDialog,
  SlidingTabs,
} from '../components/ui/Primitives';

interface RoomViewProps {
  roomId: RoomId;
  onBack: () => void;
  onSwitchRoom: (id: RoomId) => void;
  paused: boolean;
  onTogglePause: () => void;
  muted: boolean;
  onToggleMute: () => void;
  onToast: (msg: string) => void;
}

export function RoomView({
  roomId,
  onBack,
  onSwitchRoom,
  paused,
  onTogglePause,
  muted,
  onToggleMute,
  onToast,
}: RoomViewProps) {
  const room = ROOMS.find((r) => r.id === roomId) ?? ROOMS[0];
  const bgVideoRef = useRef<HTMLVideoElement>(null);
  const prefersReduced = useReducedMotion();
  const staticMode = Boolean(paused || prefersReduced);

  useEffect(() => {
    const vid = bgVideoRef.current;
    if (!vid || room.id !== 'barad-dur') return;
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
  }, [room.id, staticMode]);

  // Estado da Biblioteca (Valfenda)
  const [libArea, setLibArea] = useState<string>('todas');
  const [libSearch, setLibSearch] = useState('');
  const [previewDoc, setPreviewDoc] = useState<LibraryDoc | null>(null);

  // Estado do Pônei Saltitante (Quadro de Missões)
  const [projIdx, setProjIdx] = useState(0);
  const [taskFilter, setTaskFilter] = useState('pend');
  const [taskSearch, setTaskSearch] = useState('');

  const filteredDocs = useMemo(() => {
    return DEMO_LIBRARY.filter((d) => {
      if (libArea === 'PDFs' && d.kind !== 'pdf') return false;
      else if (libArea !== 'todas' && libArea !== 'PDFs' && d.area !== libArea) return false;
      if (libSearch.trim()) {
        const hay = `${d.title} ${d.area} ${d.tags.join(' ')} ${d.excerpt}`.toLowerCase();
        if (!hay.includes(libSearch.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [libArea, libSearch]);

  const currentProject = DEMO_PROJECTS[projIdx] ?? DEMO_PROJECTS[0];
  const filteredTasks = useMemo(() => {
    return currentProject.tasks.filter((t) => {
      if (taskFilter === 'pend' && t.st === 'x') return false;
      if (taskFilter === 'done' && t.st !== 'x') return false;
      if (taskFilter === 'rev' && t.st !== 'R' && t.st !== '?') return false;
      if (taskFilter === 'ag' && (!t.ag || t.st === 'x')) return false;
      if (taskSearch.trim()) {
        const hay = `${t.id} ${t.titulo} ${t.modelo} ${t.agMotivo ?? ''}`.toLowerCase();
        if (!hay.includes(taskSearch.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [currentProject, taskFilter, taskSearch]);

  const triggerDownloadDemo = (doc: LibraryDoc) => {
    onToast(`Prévia visual: quando conectado ao seu PC via Tailscale, baixa "${doc.title}" direto da rede.`);
  };

  return (
    <motion.main
      key={room.id}
      initial={{ opacity: 0, scale: 1.025 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.985 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex h-full w-full flex-col overflow-hidden bg-[#0a090c]"
    >
      {/* Fundo 16:9 da sala temática */}
      {room.id === 'barad-dur' ? (
        <video
          ref={bgVideoRef}
          src="art/barad-dur.mp4"
          poster="art/barad-dur.jpg"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-label={room.title}
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover opacity-80"
        />
      ) : (
        <img
          src={room.art}
          alt={room.title}
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover opacity-80"
          draggable={false}
        />
      )}

      {/* Camada de contraste para leitura confortável sobre a foto */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(10,9,12,0.82) 0%, rgba(10,9,12,0.52) 45%, rgba(10,9,12,0.86) 100%)',
        }}
      />

      <AmbientStage mood={room.mood} paused={paused} />

      {/* Cabeçalho consistente */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <MotionButton onClick={onBack} data-cursor-label="Voltar ao Mapa">
            <ArrowLeft className="h-4 w-4" />
            <span>Mapa</span>
          </MotionButton>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-lg font-bold tracking-wide text-[#f2e7d2] sm:text-2xl">
                {room.title}
              </h1>
              <span
                className="hidden rounded-full border px-2.5 py-0.5 text-[11px] font-semibold sm:inline-flex"
                style={{
                  borderColor: `${room.accent}66`,
                  backgroundColor: `${room.accent}22`,
                  color: room.accent,
                }}
              >
                {room.model}
              </span>
            </div>
            <p className="text-xs text-[#a89982]">
              {room.guardian} · {room.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <MotionButton onClick={onToggleMute} data-cursor-label={muted ? 'Ligar música ambiente' : 'Silenciar'}>
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span className="hidden sm:inline">{muted ? 'Mudo' : 'Música'}</span>
          </MotionButton>
          <MotionButton onClick={onTogglePause} data-cursor-label={paused ? 'Retomar efeitos' : 'Pausar efeitos'}>
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            <span className="hidden sm:inline">{paused ? 'Retomar' : 'Pausar'}</span>
          </MotionButton>
        </div>
      </header>

      {/* Conteúdo principal da sala */}
      <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col px-4 pb-4 sm:px-6 sm:pb-6">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[#f2e7d2]/14 bg-[#0d0b0e]/74 p-4 shadow-[0_24px_80px_rgba(0,0,0,0.72)] backdrop-blur-xl sm:p-6">
          {/* SALA 1: VALFENDA — BIBLIOTECA & PDFs */}
          {room.id === 'valfenda' && (
            <div className="flex min-h-0 flex-1 flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <SlidingTabs
                  layoutKey="valfenda"
                  value={libArea}
                  onChange={setLibArea}
                  items={[
                    { id: 'todas', label: 'Tudo' },
                    { id: 'Erebor · Engenharia', label: 'Engenharia' },
                    { id: 'Isengard · Software', label: 'Software' },
                    { id: 'Abismo de Helm · Segurança', label: 'Segurança' },
                    { id: 'Lothlórien · Design', label: 'Design' },
                    { id: 'PDFs', label: 'Só PDFs' },
                  ]}
                />

                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a89982]" />
                  <input
                    type="search"
                    value={libSearch}
                    onChange={(e) => setLibSearch(e.target.value)}
                    placeholder="Buscar norma, PDF ou tag…"
                    className="min-h-[40px] w-full rounded-xl border border-[#f2e7d2]/15 bg-[#151311]/85 pl-9 pr-3 text-sm text-[#f2e7d2] placeholder:text-[#a89982]/70 focus:border-[#5eb8b0] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid min-h-0 flex-1 gap-3 overflow-y-auto pr-1 md:grid-cols-2">
                {filteredDocs.map((doc) => (
                  <motion.article
                    key={doc.id}
                    whileHover={{ y: -2 }}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[#f2e7d2]/12 bg-[#141210]/78 p-4 transition-colors hover:border-[#5eb8b0]/55"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#5eb8b0]">
                          {doc.kind === 'pdf' ? <FileText className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
                          <span>{doc.area}</span>
                        </div>
                        <span className="font-mono-code text-[11px] text-[#a89982]">
                          {doc.kind.toUpperCase()} · {doc.size}
                        </span>
                      </div>
                      <h2 className="mt-1.5 text-base font-bold text-[#f2e7d2]">{doc.title}</h2>
                      <p className="mt-1 text-xs leading-relaxed text-[#a89982]">{doc.excerpt}</p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                      <div className="flex flex-wrap gap-1.5">
                        {doc.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-[#f2e7d2]/12 bg-[#0a090c]/60 px-2 py-0.5 text-[11px] text-[#a89982]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <MotionButton
                          onClick={() => setPreviewDoc(doc)}
                          className="min-h-[38px] px-3 py-1.5 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Ler</span>
                        </MotionButton>
                        <MotionButton
                          variant="elven"
                          onClick={() => triggerDownloadDemo(doc)}
                          className="min-h-[38px] px-3 py-1.5 text-xs"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Baixar</span>
                        </MotionButton>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            </div>
          )}

          {/* SALA 2: PÔNEI SALTITANTE — QUADRO DE MISSÕES */}
          {room.id === 'ponei' && (
            <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
              <aside className="flex flex-col gap-2 overflow-y-auto pr-1">
                {DEMO_PROJECTS.map((proj, idx) => {
                  const total = proj.tasks.length;
                  const done = proj.tasks.filter((t) => t.st === 'x').length;
                  const pct = Math.round((done / total) * 100);
                  const active = idx === projIdx;
                  return (
                    <button
                      key={proj.nome}
                      type="button"
                      onClick={() => setProjIdx(idx)}
                      className={`min-h-[44px] rounded-xl border p-3 text-left transition-colors ${
                        active
                          ? 'border-[#d6a54c] bg-[#d6a54c]/16'
                          : 'border-[#f2e7d2]/12 bg-[#141210]/75 hover:border-[#d6a54c]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#f2e7d2]">{proj.nome}</span>
                        <span className="font-mono-code rounded border border-[#f2e7d2]/15 px-1.5 py-0.5 text-[11px] text-[#d6a54c]">
                          {proj.codigo}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#a89982]">
                        <span>{total - done} abertas</span>
                        <span>
                          {done}/{total} ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-[#f2e7d2]/10">
                        <div className="h-full bg-[#3c9c6b]" style={{ width: `${pct}%` }} />
                      </div>
                    </button>
                  );
                })}
              </aside>

              <div className="flex min-h-0 flex-col gap-3">
                <div className="rounded-xl border border-[#d6a54c]/45 bg-[#d6a54c]/12 px-3.5 py-2.5 text-xs leading-relaxed text-[#f2e7d2]">
                  <strong className="text-[#d6a54c]">&gt;&gt;&gt; PRÓXIMA:</strong> {currentProject.proxima}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <SlidingTabs
                    layoutKey="ponei"
                    value={taskFilter}
                    onChange={setTaskFilter}
                    items={[
                      { id: 'pend', label: 'Pendentes' },
                      { id: 'rev', label: 'Revisão / ?' },
                      { id: 'ag', label: '✦ Antigravity' },
                      { id: 'done', label: 'Concluídas' },
                      { id: 'all', label: 'Todas' },
                    ]}
                  />
                  <input
                    type="search"
                    value={taskSearch}
                    onChange={(e) => setTaskSearch(e.target.value)}
                    placeholder="Filtrar tarefa…"
                    className="min-h-[38px] w-full rounded-xl border border-[#f2e7d2]/15 bg-[#151311]/85 px-3 text-xs text-[#f2e7d2] placeholder:text-[#a89982]/70 focus:border-[#d6a54c] focus:outline-none sm:w-52"
                  />
                </div>

                <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1">
                  {filteredTasks.map((t) => (
                    <div
                      key={t.id}
                      className={`flex flex-col gap-2 rounded-xl border border-[#f2e7d2]/12 bg-[#141210]/78 p-3 sm:flex-row sm:items-center sm:justify-between ${
                        t.st === 'x' ? 'opacity-65' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-code inline-flex h-6 w-6 items-center justify-center rounded border border-[#f2e7d2]/20 bg-[#0a090c] text-xs font-bold text-[#d6a54c]">
                          {t.st === 'x' ? '✓' : t.st.trim() || '·'}
                        </span>
                        <CopyCodeButton code={t.id} command={`fazer ${t.id}`} onCopied={onToast} />
                        <span className="rounded border border-[#f2e7d2]/15 px-1.5 py-0.5 text-[11px] font-semibold text-[#a89982]">
                          {t.tam}
                        </span>
                        <ModelBadge modelo={t.modelo} />
                        {t.ag && (
                          <button
                            type="button"
                            onClick={() => onToast(`Opcional no Antigravity (${t.agMotivo}): fazer ${t.id}`)}
                            title={`Opcional no Antigravity · ${t.agMotivo}`}
                            className="inline-flex min-h-[28px] items-center gap-1 rounded-full border border-dashed border-[#5eb8b0]/65 bg-[#5eb8b0]/16 px-2.5 py-0.5 text-[11px] font-bold text-[#bceee9] hover:bg-[#5eb8b0]/28"
                          >
                            <Sparkles className="h-3 w-3" />
                            <span>{t.ag === 'primario' ? 'Gemini' : 'AG'}</span>
                          </button>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed text-[#f2e7d2]/92 sm:flex-1 sm:pl-3">{t.titulo}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SALA 3: BARAD-DÛR / OLHO */}
          {room.id === 'barad-dur' && (
            <div className="grid gap-4 overflow-y-auto md:grid-cols-3">
              <div className="rounded-xl border border-[#ff6b1a]/30 bg-[#141110]/82 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#ff9f43]">
                  <Flame className="h-4 w-4" />
                  <span>Vigia Diário · 23h41</span>
                </div>
                <p className="mt-2 font-display text-2xl font-bold text-[#f2e7d2]">Dentro da média</p>
                <p className="mt-1 text-xs text-[#a89982]">
                  Script local sem cota lê os logs JSONL e alerta apenas quando alguma sessão passa de 2x a mediana.
                </p>
              </div>
              <div className="rounded-xl border border-[#d6a54c]/30 bg-[#141110]/82 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#d6a54c]">
                  <Shield className="h-4 w-4" />
                  <span>4 Nazgûl · Opus</span>
                </div>
                <p className="mt-2 font-display text-2xl font-bold text-[#f2e7d2]">Prontos sob demanda</p>
                <p className="mt-1 text-xs text-[#a89982]">
                  Segurança (Strix), Arquitetura, Colheita do Arda e Revisão de Orçamento TCE.
                </p>
              </div>
              <div className="rounded-xl border border-[#5eb8b0]/30 bg-[#141110]/82 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#5eb8b0]">
                  <Eye className="h-4 w-4" />
                  <span>Acesso Remoto Seguro</span>
                </div>
                <p className="mt-2 font-display text-2xl font-bold text-[#f2e7d2]">Tailscale + Sessão</p>
                <p className="mt-1 text-xs text-[#a89982]">
                  Nesta prévia pública apenas dados demo são exibidos. No PC ligado, a rede privada Tailscale libera os arquivos reais.
                </p>
              </div>
            </div>
          )}

          {/* SALAS 4 & 5: ISENGARD E MORIA */}
          {(room.id === 'isengard' || room.id === 'moria') && (
            <div className="grid gap-3 overflow-y-auto md:grid-cols-2">
              {DEMO_AGENTS.map((ag) => (
                <div
                  key={ag.nome}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#f2e7d2]/12 bg-[#141210]/80 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      {room.id === 'isengard' ? (
                        <Hammer className="h-4 w-4 text-[#ff8c2a]" />
                      ) : (
                        <Mountain className="h-4 w-4 text-[#8ca3b0]" />
                      )}
                      <h2 className="text-sm font-bold text-[#f2e7d2]">{ag.nome}</h2>
                    </div>
                    <p className="mt-1 text-xs text-[#a89982]">
                      {ag.sala} · {ag.projeto}
                    </p>
                  </div>
                  <div className="text-right">
                    <ModelBadge modelo={ag.modelo} />
                    <div className="mt-1 text-[11px] text-[#a89982]">
                      {ag.estado} {ag.tempo !== '—' ? `· ${ag.tempo}` : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* SALA 6: CONSELHO BRANCO */}
          {room.id === 'conselho' && (
            <div className="flex flex-col gap-3 overflow-y-auto">
              {DEMO_DECISIONS.map((dec) => (
                <article
                  key={dec.titulo}
                  className="rounded-xl border border-[#f2e7d2]/15 bg-[#141210]/80 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-base font-bold text-[#f2e7d2]">{dec.titulo}</h2>
                    <span className="font-mono-code rounded border border-[#d6a54c]/40 px-2 py-0.5 text-[11px] text-[#d6a54c]">
                      {dec.data}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#a89982]">{dec.motivo}</p>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Troca rápida entre salas */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
          {ROOMS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => onSwitchRoom(r.id)}
              className={`min-h-[40px] flex-none rounded-xl border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition-colors ${
                r.id === room.id
                  ? 'border-[#d6a54c] bg-[#d6a54c] text-[#0a090c]'
                  : 'border-[#f2e7d2]/15 bg-[#0d0b0e]/75 text-[#f2e7d2] hover:border-[#d6a54c]/55'
              }`}
            >
              {r.title}
            </button>
          ))}
        </div>
      </div>

      <PreviewDialog
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title ?? ''}
        subtitle={previewDoc ? `${previewDoc.area} · ${previewDoc.kind.toUpperCase()} (${previewDoc.size})` : ''}
      >
        {previewDoc && (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-[#f2e7d2]/90">{previewDoc.excerpt}</p>
            <div className="rounded-xl border border-[#5eb8b0]/30 bg-[#5eb8b0]/10 p-3 text-xs text-[#bceee9]">
              Esta é uma prévia estática publicada no GitHub para teste de layout e atmosfera. Quando servida pelo seu PC via Tailscale, este botão abre/baixa o arquivo real de <code>D:\Arda\biblioteca\</code>.
            </div>
            <div className="flex justify-end gap-2">
              <MotionButton onClick={() => setPreviewDoc(null)}>Fechar</MotionButton>
              <MotionButton variant="elven" onClick={() => triggerDownloadDemo(previewDoc)}>
                <Download className="h-4 w-4" />
                <span>Simular Download</span>
              </MotionButton>
            </div>
          </div>
        )}
      </PreviewDialog>
    </motion.main>
  );
}
