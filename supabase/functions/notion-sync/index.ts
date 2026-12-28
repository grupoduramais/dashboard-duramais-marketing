import { atender, Aviso, lerTudo, ok, segredo } from '../_shared/comum.ts';
import { lerConteudo, lerDemanda, mudancaConteudo, mudancaDemanda, type Cadastros } from '../_shared/notion.ts';

async function paginas(base: string): Promise<any[]> {
  const out: any[] = [];
  let cursor: string | undefined;
  do {
    const r = await fetch(`https://api.notion.com/v1/data_sources/${base}/query`, {
      method: 'POST',
      headers: {
        authorization: 'Bearer ' + segredo('NOTION_TOKEN'), 'notion-version': '2026-03-11', 'content-type': 'application/json',
      },
      body: JSON.stringify({ result_type: 'page', page_size: 100, start_cursor: cursor }),
      signal: AbortSignal.timeout(30_000),
    });
    if (r.status === 429) {
      await new Promise((f) => setTimeout(f, 1000 * Math.min(30, Number(r.headers.get('retry-after')) || 1)));
      continue;
    }
    const j = await r.json().catch(() => ({}));
    if (r.status === 404) throw new Aviso('a integração do Notion não tem acesso à base; compartilhe a base com ela');
    if (!r.ok) throw new Aviso('o Notion recusou a leitura: ' + (j.message || r.status));
    out.push(...j.results.filter((p: any) => p.object === 'page' && !p.in_trash));
    cursor = j.has_more ? j.next_cursor : undefined;
    if (!cursor) break;
  } while (true);
  return out;
}

export default {
  fetch: atender({ agendada: true }, async ({ servidor: sb }) => {
    const cad: Cadastros = {
      empresas: ok(await sb.from('companies').select('id,name')) as any[],
      pessoas: ok(await sb.from('people').select('id,name').eq('removed', false)) as any[],
    };
    const total = { novas: 0, alteradas: 0 };
    async function levar(base: string, tabela: string, ler: any, comparar: any, depois?: (l: any, u: any | null) => object) {
      const antes = new Map((await lerTudo(() => sb.from(tabela).select('*').like('id', 'n%'))).map((x) => [x.id, x]));
      const novas: any[] = [], logs: any[] = [];
      for (const pg of await paginas(base)) {
        const n = ler(pg, cad), ex = antes.get(n.id);
        if (!ex) {
          novas.push(n);
          continue;
        }
        const u = comparar(ex, n);
        if (!u) continue;
        ok(await sb.from(tabela).update(u).eq('id', n.id));
        total.alteradas++;
        if (depois) logs.push(depois(ex, u));
      }
      for (let i = 0; i < novas.length; i += 200) {
        const lote = novas.slice(i, i + 200);
        ok(await sb.from(tabela).upsert(lote, { onConflict: 'id', ignoreDuplicates: true }));
        if (depois) logs.push(...lote.map((l) => depois(l, null)));
      }
      total.novas += novas.length;
      if (logs.length) ok(await sb.from('logs').insert(logs));
    }
    await levar(segredo('NOTION_BASE_DEMANDAS'), 'tasks', lerDemanda, mudancaDemanda, (t, u) => ({
      task_id: t.id, code: t.code, title: t.title, by: 'Notion', action: u ? 'editou' : 'trouxe do Notion',
      changes: u && Object.fromEntries(Object.keys(u).filter((k) => ['status', 'due', 'title'].includes(k)).map((k) => [k, [t[k] ?? null, u[k] ?? null]])),
    }));
    const conteudo = Deno.env.get('NOTION_BASE_CONTEUDO');
    if (conteudo) await levar(conteudo, 'social', lerConteudo, mudancaConteudo);
    return total;
  }),
};
