export type RoomId =
  | 'barad-dur'
  | 'valfenda'
  | 'ponei'
  | 'isengard'
  | 'moria'
  | 'conselho';

export type SoundMood = 'mordor' | 'elven' | 'tavern' | 'forge' | 'cavern' | 'council';

export interface RoomMeta {
  id: RoomId;
  title: string;
  subtitle: string;
  guardian: string;
  model: string;
  art: string;
  mood: SoundMood;
  accent: string;
  mapPos: { x: number; y: number };
  activeCount?: number;
  summary: string;
}

export const ROOMS: RoomMeta[] = [
  {
    id: 'barad-dur',
    title: 'Barad-dûr · O Olho',
    subtitle: 'Torre de Vigia & Cota',
    guardian: 'O Senhor do Escuro & O Olho',
    model: 'Opus · Vigia Sonnet',
    art: 'art/barad-dur.jpg',
    mood: 'mordor',
    accent: '#ff6b1a',
    mapPos: { x: 50, y: 40 },
    activeCount: 1,
    summary: 'Coordenação principal, vigia diária de consumo e os 4 Nazgûl especialistas.',
  },
  {
    id: 'valfenda',
    title: 'Biblioteca de Valfenda',
    subtitle: 'Acervo, Notas & PDFs em Rede',
    guardian: 'Pengolodh, o Arquivista',
    model: 'Sonnet',
    art: 'art/valfenda.jpg',
    mood: 'elven',
    accent: '#5eb8b0',
    mapPos: { x: 27, y: 29 },
    summary: 'Notas técnicas por área, normas de engenharia e download direto de PDFs pela rede.',
  },
  {
    id: 'ponei',
    title: 'Pônei Saltitante',
    subtitle: 'Quadro de Missões & Tarefas',
    guardian: 'Barliman Butterbur',
    model: 'Sonnet',
    art: 'art/ponei-saltitante.jpg',
    mood: 'tavern',
    accent: '#d6a54c',
    mapPos: { x: 73, y: 36 },
    summary: 'Acompanhamento de tarefas por projeto, modelo recomendado e atalho de cópia.',
  },
  {
    id: 'moria',
    title: 'Salões de Moria',
    subtitle: 'Infraestrutura, Hooks & Scripts',
    guardian: 'Goblins de Sistema',
    model: 'Haiku',
    art: 'art/moria.jpg',
    mood: 'cavern',
    accent: '#8ca3b0',
    mapPos: { x: 19, y: 69 },
    activeCount: 1,
    summary: 'Automação local, graphify, ganchos de sessão e manutenção rápida.',
  },
  {
    id: 'isengard',
    title: 'Forjas de Isengard',
    subtitle: 'Execução, Código & Revisão',
    guardian: 'Orcs de Produção',
    model: 'Sonnet',
    art: 'art/isengard.jpg',
    mood: 'forge',
    accent: '#ff8c2a',
    mapPos: { x: 74, y: 74 },
    summary: 'Implementação de código, testes automatizados e revisão pré-commit.',
  },
  {
    id: 'conselho',
    title: 'Conselho Branco',
    subtitle: 'Decisões de Arquitetura',
    guardian: 'Registro Estratégico',
    model: 'Opus',
    art: 'art/conselho-branco.jpg',
    mood: 'council',
    accent: '#e4d5b7',
    mapPos: { x: 61, y: 15 },
    summary: 'Histórico de decisões duráveis, justificativas técnicas e padrões visuais.',
  },
];

export interface LibraryDoc {
  id: string;
  title: string;
  area: 'Erebor · Engenharia' | 'Isengard · Software' | 'Abismo de Helm · Segurança' | 'Lothlórien · Design' | 'PDFs';
  kind: 'nota' | 'pdf';
  size: string;
  updated: string;
  tags: string[];
  excerpt: string;
}

export const DEMO_LIBRARY: LibraryDoc[] = [
  {
    id: 'doc-1',
    title: 'NBR 5410 · Guia Rápido de Condutores (Demo)',
    area: 'Erebor · Engenharia',
    kind: 'pdf',
    size: '4,2 MB',
    updated: 'Demo · 15/12',
    tags: ['eletrica', 'nbr-5410', 'apostila'],
    excerpt: 'Tabela comparativa de ampacidade, fatores de correção por temperatura e agrupamento de circuitos em eletrodutos.',
  },
  {
    id: 'doc-2',
    title: 'Orçamento Público · Critérios de BDI e Curva ABC',
    area: 'Erebor · Engenharia',
    kind: 'nota',
    size: '18 KB',
    updated: 'Demo · 14/12',
    tags: ['orcamento', 'sinapi', 'memorial'],
    excerpt: 'Regras de arredondamento por item, separação por local construtivo e conferência de composições de referência.',
  },
  {
    id: 'doc-3',
    title: 'Drenagem Pluvial e Declividade Mínima de Calhas',
    area: 'Erebor · Engenharia',
    kind: 'pdf',
    size: '7,8 MB',
    updated: 'Demo · 12/12',
    tags: ['hidraulica', 'normas', 'manual'],
    excerpt: 'Dimensionamento por intensidade pluviométrica, seção mínima de condutores verticais e declividade padrão de 0,5%.',
  },
  {
    id: 'doc-4',
    title: 'WebView Blindada e Restrição de Domínios',
    area: 'Abismo de Helm · Segurança',
    kind: 'nota',
    size: '12 KB',
    updated: 'Demo · 10/12',
    tags: ['seguranca', 'android', 'strix'],
    excerpt: 'Checklist de bloqueio de JavaScript não confiável, sanitização de intents externos e política estrita de origem.',
  },
  {
    id: 'doc-5',
    title: 'Portal Arda · Contrato de Acesso Local via Tailscale',
    area: 'Isengard · Software',
    kind: 'nota',
    size: '9 KB',
    updated: 'Demo · 15/12',
    tags: ['rede', 'tailscale', 'seguranca'],
    excerpt: 'Especificação do servidor somente-leitura com trava de caminho real (realpath) restrita ao acervo autorizado.',
  },
  {
    id: 'doc-6',
    title: 'Direção Visual · Paleta Obsidiana, Ouro e Prata Élfica',
    area: 'Lothlórien · Design',
    kind: 'nota',
    size: '11 KB',
    updated: 'Demo · 15/12',
    tags: ['design', 'tipografia', 'ui'],
    excerpt: 'Contraste alto em superfícies translúcidas sobre arte 16:9, sem legendas soltas e com micro-interações suaves.',
  },
];

export interface DemoTask {
  id: string;
  st: ' ' | 'x' | 'R' | '?' | '~';
  tam: 'P' | 'M' | 'G';
  modelo: 'Opus' | 'Sonnet' | 'Haiku' | 'Gemini Argon' | 'Você';
  ag?: 'primario' | 'opcional';
  agMotivo?: string;
  titulo: string;
}

export interface DemoProject {
  nome: string;
  codigo: string;
  proxima: string;
  tasks: DemoTask[];
}

export const DEMO_PROJECTS: DemoProject[] = [
  {
    nome: 'Arda · Portal',
    codigo: 'AR',
    proxima: 'AR18 — Ligar API local no PC via Tailscale com trava de leitura em /biblioteca',
    tasks: [
      { id: 'AR18', st: ' ', tam: 'M', modelo: 'Opus', titulo: 'Conectar backend local com autenticação por sessão HttpOnly e whitelist de dispositivos Tailscale.' },
      { id: 'AR19', st: ' ', tam: 'P', modelo: 'Gemini Argon', ag: 'primario', agMotivo: 'Design / UI', titulo: 'Ajustar responsividade das salas temáticas e animações de abertura no celular.' },
      { id: 'AR20', st: ' ', tam: 'P', modelo: 'Sonnet', ag: 'opcional', agMotivo: 'Imagem / Arte', titulo: 'Gerar variações sazonais para as artes 16:9 do mapa e trilhas ambientes em OGG.' },
      { id: 'AR16', st: 'x', tam: 'P', modelo: 'Sonnet', titulo: 'Separar índices de conhecimento por projeto para consultas leves.' },
    ],
  },
  {
    nome: 'Projeto Forja (Demo)',
    codigo: 'FJ',
    proxima: 'FJ01 — Unificar exportação por etapa e por ambiente com arredondamento exato',
    tasks: [
      { id: 'FJ01', st: ' ', tam: 'G', modelo: 'Opus', titulo: 'Motor de consolidação por local construtivo mantendo soma total idêntica ao modo global.' },
      { id: 'FJ02', st: ' ', tam: 'M', modelo: 'Sonnet', ag: 'opcional', agMotivo: 'Ícones / SVG', titulo: 'Atualizar barra de ferramentas 3D com ícones vetoriais e dicas animadas em SVG.' },
      { id: 'FJ03', st: 'R', tam: 'P', modelo: 'Gemini Argon', ag: 'primario', agMotivo: 'Frontend / 3D', titulo: 'Pausa automática do loop WebGL quando a aba fica oculta.' },
      { id: 'FJ04', st: 'x', tam: 'P', modelo: 'Sonnet', titulo: 'Validar geração de memorial descritivo ordenado pela planilha.' },
    ],
  },
  {
    nome: 'Projeto Estante (Demo)',
    codigo: 'ES',
    proxima: 'ES02 — Conferência visual da estante escura no dispositivo real',
    tasks: [
      { id: 'ES02', st: '?', tam: 'P', modelo: 'Você', titulo: 'Testar abertura de arquivos compactados e leitura contínua em tela OLED.' },
      { id: 'ES03', st: ' ', tam: 'M', modelo: 'Sonnet', ag: 'opcional', agMotivo: 'Design / UI', titulo: 'Refinar animações da galeria e ícones monocromáticos do leitor.' },
      { id: 'ES04', st: 'x', tam: 'P', modelo: 'Haiku', titulo: 'Corrigir limpeza do cache de pré-carregamento ao fechar o documento.' },
    ],
  },
];

export const DEMO_AGENTS = [
  { nome: 'O Senhor do Escuro', sala: 'Barad-dûr', estado: 'Ativo (Demo)', projeto: 'Arda · Portal', tempo: 'há 4m', modelo: 'Opus' },
  { nome: 'Goblin Explorador', sala: 'Salões de Moria', estado: 'Indexando (Demo)', projeto: 'Projeto Forja', tempo: 'há 1m', modelo: 'Haiku' },
  { nome: 'Pengolodh', sala: 'Valfenda', estado: 'Em repouso', projeto: '—', tempo: '—', modelo: 'Sonnet' },
  { nome: 'Barliman Butterbur', sala: 'Pônei Saltitante', estado: 'Em repouso', projeto: '—', tempo: '—', modelo: 'Sonnet' },
  { nome: 'Orc Implementador', sala: 'Forjas de Isengard', estado: 'Em repouso', projeto: '—', tempo: '—', modelo: 'Sonnet' },
  { nome: '4 Nazgûl Especialistas', sala: 'Barad-dûr', estado: 'Prontos sob demanda', projeto: 'Segurança / Arq / Orç / Colheita', tempo: '—', modelo: 'Opus' },
];

export const DEMO_DECISIONS = [
  { data: '15/12', titulo: 'Acesso externo via Tailscale em vez de abrir portas ou subir dados no GitHub', motivo: 'Mantém documentos locais e MAPA_THROR.txt fora da internet pública; apenas dispositivos aprovados alcançam o servidor.' },
  { data: '15/12', titulo: 'Olho de Sauron em Canvas + Framer Motion separado da arte base da torre', motivo: 'Permite que a pupila siga o cursor com mola física e raios cintilem entre os chifres sem depender de vídeo pesado.' },
  { data: '14/12', titulo: 'Lista única por projeto com dono e modelo explícitos', motivo: 'Evita retrabalho entre sessões e deixa claro o que exige Opus, Sonnet ou pode ir para o Antigravity.' },
];
