import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { S, render, setConn, toast } from './estado';
import { criarLocal } from './banco-local';

/* Uma interface só para as telas, com dois destinos possíveis:
   - Supabase, quando as variáveis VITE_SUPABASE_* existem;
   - modo local, sem servidor, que guarda tudo neste navegador (para testar o sistema). */
export type Doc = Record<string, any> & { id: string };
export interface Destino {
  ler(tabela: Colecao): Promise<Doc[]>;
  gravar(tabela: Colecao, id: string, dados: Record<string, any>): Promise<Doc>;
  alterar(tabela: Colecao, id: string, dados: Record<string, any>): Promise<Doc>;
  apagar(tabela: Colecao, id: string): Promise<void>;
}

/** Nome da coleção nas telas → tabela no banco e lugar no estado. */
export const COLECOES = {
  tasks: { tabela: 'tasks', em: 'tasks' },
  companies: { tabela: 'companies', em: 'companies', ordem: 'order' },
  people: { tabela: 'people', em: 'people', ordem: 'order' },
  messages: { tabela: 'messages', em: 'msgs', recentes: 'at', max: 80, crescente: true },
  logs: { tabela: 'logs', em: 'logs', recentes: 'at', max: 200 },
  calendar: { tabela: 'calendar_actions', em: 'cal' },
  revenue: { tabela: 'revenue', em: 'rev' },
  notes: { tabela: 'notes', em: 'notes' },
  social: { tabela: 'social', em: 'social' },
  kpiv: { tabela: 'kpi_values', em: 'kpiv' },
  kpim: { tabela: 'kpi_targets', em: 'kpim' },
  projects: { tabela: 'projects', em: 'projects' },
  profiles: { tabela: 'profiles', em: 'profiles' },
  snews: { tabela: 'social_news', em: 'snews', recentes: 'at' },
  shoots: { tabela: 'shoots', em: 'shoots' },
  meetings: { tabela: 'meetings', em: 'meetings' },
  comps: { tabela: 'competitors', em: 'comps' },
  feedprev: { tabela: 'feed_previews', em: 'feedprev' },
} as const;
export type Colecao = keyof typeof COLECOES;
type Regra = { tabela: string; em: string; ordem?: string; recentes?: string; max?: number; crescente?: boolean };
const regra = (c: Colecao): Regra => COLECOES[c];

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const chavePublica = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
export const supabase: SupabaseClient | null = url && chavePublica ? createClient(url, chavePublica) : null;
export const modoLocal = !supabase;

/* ---------- nomes de campo: camelCase nas telas, snake_case no banco ---------- */
export const paraColuna = (k: string) => k.replace(/[A-Z]/g, (c) => '_' + c.toLowerCase());
export const paraCampo = (k: string) => k.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const VAZIO_VIRA_NULO = new Set(['start', 'due', 'plan', 'pub', 'last', 'd', 's', 'e', 'co', 'companyId', 'assigneeId', 'task']);
export function paraLinha(c: Colecao, dados: Record<string, any>) {
  if (c === 'revenue') {
    const { id, createdAt, updatedAt, ...data } = dados;
    return { data };
  }
  const o: Record<string, any> = {};
  for (const [k, v] of Object.entries(dados)) if (v !== undefined) {
    /* no calendário, "d" é a descrição; nas outras tabelas é uma data */
    const nulo = v === '' && VAZIO_VIRA_NULO.has(k) && !(c === 'calendar' && k === 'd');
    o[paraColuna(k)] = nulo ? null : v;
  }
  return o;
}
export function deLinha(c: Colecao, linha: Record<string, any>): Doc {
  const o: Record<string, any> = {};
  for (const [k, v] of Object.entries(linha)) o[paraCampo(k)] = v;
  if (c === 'revenue') {
    const { data, ...resto } = o;
    return { ...data, ...resto } as Doc;
  }
  if (c === 'tasks') {
    if (!o.code) o.code = 'NT-' + String(o.id).slice(-5).toUpperCase();
    if (!o.priority) o.priority = 'media';
  }
  return o as Doc;
}

function destinoSupabase(sb: SupabaseClient): Destino {
  const ok = <T>(r: { data: T; error: any }) => {
    if (r.error) throw r.error;
    return r.data;
  };
  return {
    async ler(c) {
      const { tabela, recentes, max } = regra(c);
      const PAG = 1000;
      const linhas: any[] = [];
      for (let i = 0; ; i += PAG) {
        const ate = max ? Math.min(max, i + PAG) : i + PAG;
        let q = sb.from(tabela).select('*');
        q = recentes ? q.order(recentes, { ascending: false }).order('id') : q.order('id');
        const pag = ok(await q.range(i, ate - 1)) as any[];
        linhas.push(...pag);
        if (pag.length < ate - i || (max && linhas.length >= max)) break;
      }
      return linhas.map((l) => deLinha(c, l));
    },
    async gravar(c, id, dados) {
      const t = sb.from(regra(c).tabela), linha = { ...paraLinha(c, dados), id };
      /* o histórico só aceita linhas novas, e o upsert pede também permissão de alterar */
      return deLinha(c, ok(await (c === 'logs' ? t.insert(linha) : t.upsert(linha)).select().single()));
    },
    async alterar(c, id, dados) {
      return deLinha(c, ok(await sb.from(regra(c).tabela).update(paraLinha(c, dados)).eq('id', id).select().single()));
    },
    async apagar(c, id) {
      ok(await sb.from(regra(c).tabela).delete().eq('id', id));
    },
  };
}
const destino: Destino = supabase ? destinoSupabase(supabase) : criarLocal();

/* ---------- estado ---------- */
function ordenar(c: Colecao, a: Doc[]) {
  const r = regra(c);
  if (r.ordem) return a.sort((x, y) => (x[r.ordem!] ?? 999) - (y[r.ordem!] ?? 999));
  if (r.recentes) {
    const k = r.recentes, s = r.crescente ? 1 : -1;
    a.sort((x, y) => (Date.parse(x[k]) - Date.parse(y[k])) * s);
    if (r.max && a.length > r.max) return r.crescente ? a.slice(-r.max) : a.slice(0, r.max);
  }
  return a;
}
function aplicar(c: Colecao, d: Doc) {
  const { em } = regra(c);
  S[em] = ordenar(c, [...S[em].filter((x: Doc) => x.id !== d.id), d]);
}
function tirar(c: Colecao, id: string) {
  const { em } = regra(c);
  S[em] = S[em].filter((x: Doc) => x.id !== id);
}
export async function recarregar(...cs: Colecao[]) {
  await Promise.all(
    cs.map(async (c) => {
      S[regra(c).em] = ordenar(c, await destino.ler(c));
      S.got[regra(c).em] = true;
    }),
  );
  render();
}

/* ---------- interface usada pelas telas ---------- */
const novoId = (): string => crypto.randomUUID();
export const db = {
  collection(c: Colecao) {
    const doc = (id: string = novoId()) => ({
      id,
      async set(d: Record<string, any>) {
        aplicar(c, await destino.gravar(c, id, d));
        render();
      },
      async update(d: Record<string, any>) {
        aplicar(c, await destino.alterar(c, id, d));
        render();
      },
      async delete() {
        await destino.apagar(c, id);
        tirar(c, id);
        render();
      },
    });
    return { doc, add: (d: Record<string, any>) => doc().set(d) };
  },
};
/** Todo o histórico de uma demanda, do mais novo para o mais antigo. */
export async function historicoDe(taskId: string) {
  if (!supabase) return S.logs.filter((l) => l.taskId === taskId);
  const { data, error } = await supabase.from('logs').select('*').eq('task_id', taskId).order('at', { ascending: false });
  if (error) throw error;
  return data.map((l) => deLinha('logs', l)) as unknown as typeof S.logs;
}

/* ---------- carga inicial e tempo real ---------- */
const TODAS = Object.keys(COLECOES) as Colecao[];
export async function conectar() {
  const falha = (e: any) => {
    setConn('bad', 'Sem conexão com o banco');
    toast('Não foi possível ler o banco: ' + (e?.message || 'erro') + '. Os dados na tela podem estar desatualizados.');
  };
  setConn('', 'Conectando ao banco…');
  try {
    await recarregar(...TODAS);
  } catch (e) {
    falha(e);
    return () => {};
  }
  if (!supabase) {
    setConn('ok', 'Modo local: dados só neste navegador');
    return () => {};
  }
  setConn('ok', 'Sincronizado');
  const porTabela = Object.fromEntries(TODAS.map((c) => [regra(c).tabela, c])) as Record<string, Colecao>;
  let caiu = false;
  const canal = supabase
    .channel('marketing-os')
    .on('postgres_changes', { event: '*', schema: 'public' }, (p) => {
      const c = porTabela[p.table];
      if (!c) return;
      if (p.eventType === 'DELETE') tirar(c, (p.old as Doc).id);
      else aplicar(c, deLinha(c, p.new));
      render();
    })
    .subscribe((st) => {
      if (st === 'SUBSCRIBED') {
        setConn('ok', 'Sincronizado');
        /* o que mudou enquanto a conexão esteve fora não chega pelo canal */
        if (caiu) recarregar(...TODAS).catch(falha);
        caiu = false;
      } else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') {
        caiu = true;
        setConn('bad', 'Reconectando ao banco…');
      }
    });
  return () => void supabase!.removeChannel(canal);
}
