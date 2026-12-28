import { useSyncExternalStore, type ReactElement } from 'react';
import { flushSync } from 'react-dom';
import type {
  AcaoCalendario, Concorrente, Conteudo, Empresa, Gravacao, Mensagem, MetaIndicador, Nota, Novidade, Perfil, Pessoa,
  Previa, Projeto, Receita, Registrado, Reuniao, Tarefa, ValorIndicador,
} from './tipos';

/* Estado único do app: as coleções carregadas do banco e o que está aberto na tela.
   Quem altera S chama render() para as telas se atualizarem. */
export interface Estado {
  tasks: Tarefa[];
  companies: Empresa[];
  people: Pessoa[];
  logs: Registrado[];
  msgs: Mensagem[];
  notes: Nota[];
  cal: AcaoCalendario[];
  rev: Receita[];
  kpiv: ValorIndicador[];
  kpim: MetaIndicador[];
  projects: Projeto[];
  social: Conteudo[];
  profiles: Perfil[];
  snews: Novidade[];
  shoots: Gravacao[];
  meetings: Reuniao[];
  comps: Concorrente[];
  feedprev: Previa[];
  got: Record<string, boolean>;
  view: string;
  mode: string;
  f: { co: string; who: string; st: string; pr: string; q: string; done: boolean };
  stab: string;
  sco: string;
  open: string | null;
  /** Conteúdo do painel lateral, montado na hora em que ele é aberto. */
  gaveta: ReactElement | null;
  gavetaN: number;
  draft: any;
  hist: Registrado[] | null;
  busy: boolean;
  pending: Mensagem[] | null;
  chat: boolean;
  conn: { st: '' | 'ok' | 'bad'; txt: string };
  aviso: string;
  pergunta: { msg: string; responder: (sim: boolean) => void } | null;
  /** Nome de quem está usando, gravado no histórico. */
  eu: string;
  /** Demais escolhas de tela (abas, filtros, períodos). */
  [tela: string]: any;
}

export const S: Estado = {
  tasks: [], companies: [], people: [], logs: [], msgs: [], notes: [], cal: [], rev: [], kpiv: [], kpim: [],
  projects: [], social: [], profiles: [], snews: [], shoots: [], meetings: [], comps: [], feedprev: [],
  got: {}, view: 'overview', mode: 'list', f: { co: '', who: '', st: '', pr: '', q: '', done: false },
  stab: 'visao', sco: '', open: null, gaveta: null, gavetaN: 0, draft: null, hist: null, busy: false, pending: null,
  chat: false, conn: { st: '', txt: 'Conectando ao banco…' }, aviso: '', pergunta: null, eu: 'Você',
};

const CHAVE = 'dmos';
try {
  const p = JSON.parse(localStorage.getItem(CHAVE) || '{}');
  if (p.mode) S.mode = p.mode;
  if (p.view) S.view = p.view;
  if (p.wide) S.wide = true;
} catch {
  /* sem armazenamento no navegador: começa na Visão geral */
}
export const keep = () => {
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ mode: S.mode, view: S.view, wide: !!S.wide }));
  } catch {
    /* idem */
  }
};

let versao = 0;
const ouvintes = new Set<() => void>();
export function render() {
  versao++;
  ouvintes.forEach((f) => f());
}
const assinar = (f: () => void) => {
  ouvintes.add(f);
  return () => void ouvintes.delete(f);
};
/** Faz o componente acompanhar o estado. */
export const useEstado = () => useSyncExternalStore(assinar, () => versao);

let abertoAntes: string | null = null;
/** Abre (ou atualiza) o painel lateral. É síncrono: quem chama já encontra os campos na página. */
export function mostrar(el: ReactElement) {
  if (S.open !== abertoAntes) S.gavetaN++;
  abertoAntes = S.open;
  S.gaveta = el;
  flushSync(render);
}
export function closeTask() {
  S.open = null;
  S.draft = null;
  abertoAntes = null;
  render();
}

let hAviso: ReturnType<typeof setTimeout>;
export function toast(t: string) {
  S.aviso = t;
  render();
  clearTimeout(hAviso);
  hAviso = setTimeout(() => {
    S.aviso = '';
    render();
  }, 3800);
}
export const ask = (msg: string) =>
  new Promise<boolean>((r) => {
    S.pergunta = {
      msg,
      responder: (sim) => {
        S.pergunta = null;
        render();
        r(sim);
      },
    };
    render();
  });
export function setConn(st: '' | 'ok' | 'bad', txt: string) {
  S.conn = { st, txt };
  render();
}
