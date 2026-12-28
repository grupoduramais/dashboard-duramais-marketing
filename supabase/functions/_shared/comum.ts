import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, x-client-info, apikey, content-type',
  'access-control-allow-methods': 'POST, OPTIONS',
};
export const responder = (corpo: unknown, status = 200) => Response.json(corpo, { status, headers: CORS });
/** Erro com mensagem escrita para a pessoa que está usando o sistema. */
export class Aviso extends Error {
  constructor(msg: string, public status = 400) {
    super(msg);
  }
}
export function segredo(nome: string) {
  const v = Deno.env.get(nome);
  if (!v) throw new Aviso(`falta configurar ${nome} nos segredos do servidor`, 503);
  return v;
}
/* As chaves do projeto vêm no formato novo (lista em JSON) ou no antigo (uma variável só). */
function chave(nova: string, antiga: string) {
  const lista = Deno.env.get(nova);
  return (lista && (Object.values(JSON.parse(lista))[0] as string)) || segredo(antiga);
}
const semSessao = { auth: { persistSession: false, autoRefreshToken: false } };

export interface Contexto {
  /** Lê e grava com as permissões de quem chamou. Só existe quando há pessoa logada. */
  pessoa: SupabaseClient | null;
  nome: string;
  /** Lê e grava sem restrição; usar só para o que a função precisa. */
  servidor: SupabaseClient;
  corpo: any;
}
function iguais(a: string, b: string) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let d = x.length ^ y.length;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ (y[i % (y.length || 1)] ?? 0);
  return d === 0;
}
/** Atende a chamada só se vier de alguém da equipe ou, quando permitido, do agendamento. */
export function atender(op: { agendada: boolean }, fn: (c: Contexto) => Promise<unknown>) {
  return async (req: Request) => {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (req.method !== 'POST') return responder({ erro: 'use POST' }, 405);
    try {
      const url = segredo('SUPABASE_URL');
      const servidor = createClient(url, chave('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY'), semSessao);
      const agenda = req.headers.get('x-chave-agendamento');
      let pessoa: SupabaseClient | null = null, nome = 'Agendamento';
      if (op.agendada && agenda) {
        if (!iguais(agenda, segredo('CHAVE_AGENDAMENTO'))) throw new Aviso('acesso negado', 401);
      } else {
        const auth = req.headers.get('authorization') || '';
        pessoa = createClient(url, chave('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY'), {
          ...semSessao,
          global: { headers: { authorization: auth } },
        });
        const { data, error } = await pessoa.rpc('meu_acesso');
        if (error || !data) throw new Aviso('seu acesso não está liberado', 401);
        nome = data;
      }
      return responder(await fn({ pessoa, nome, servidor, corpo: await req.json().catch(() => ({})) }));
    } catch (e: any) {
      if (e instanceof Aviso) return responder({ erro: e.message }, e.status);
      console.error(e);
      return responder({ erro: 'algo falhou no servidor; os detalhes estão no registro da função' }, 500);
    }
  };
}
export const ok = <T>(r: { data: T; error: any }): T => {
  if (r.error) throw r.error;
  return r.data;
};
/** Lê a tabela inteira, em partes. */
export async function lerTudo(montar: () => any): Promise<any[]> {
  const out: any[] = [];
  for (let i = 0; ; i += 1000) {
    const p = ok<any[]>(await montar().order('id').range(i, i + 999));
    out.push(...p);
    if (p.length < 1000) return out;
  }
}
