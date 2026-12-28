import { Jimp } from 'npm:jimp@2';
import { atender, Aviso, lerTudo, ok, segredo } from '../_shared/comum.ts';
import { idDe, imagemDe, mudou, novaLinha, resumo, type Midia } from '../_shared/instagram.ts';

const CAMPOS = 'id,caption,like_count,comments_count,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp';
const GRAPH = 'https://graph.facebook.com/' + (Deno.env.get('META_API_VERSION') || 'v26.0');
/* Reduzir imagem usa processador, que é limitado por chamada: o que sobra fica para a próxima leitura. */
const MINIATURAS_POR_VEZ = 4;
const NOVO_DEMAIS = 150_000;

async function graph(caminho: string, limite: number): Promise<Midia[]> {
  const r = await fetch(`${GRAPH}/${caminho}?fields=${CAMPOS}&limit=${limite}`, {
    headers: { authorization: 'Bearer ' + segredo('META_ACCESS_TOKEN') },
    signal: AbortSignal.timeout(20_000),
  });
  const j = await r.json().catch(() => ({}));
  if (j.error?.code === 190) throw new Aviso('o acesso ao Meta venceu e precisa ser renovado');
  if (!r.ok) throw new Aviso(j.error?.message || 'o Meta não respondeu agora');
  return j.data || [];
}

export default {
  fetch: atender({ agendada: true }, async ({ servidor: sb, corpo }) => {
    segredo('META_ACCESS_TOKEN');
    const perfis = ok(await sb.from('profiles').select('*').eq('active', true).not('ig_id', 'is', null)) as any[];
    const erros: string[] = [];
    let lidos = 0, novas = 0, cota = MINIATURAS_POR_VEZ;

    const vez = perfis.filter((p) => !(corpo.automatico && p.last_sync && Date.now() - Date.parse(p.last_sync) < NOVO_DEMAIS));
    const leituras = await Promise.all(
      vez.map(async (p) => {
        try {
          const feed = await graph(`${p.ig_id}/media`, 25);
          /* stories só existem por 24 horas; sem eles a leitura do feed continua valendo */
          const stories = await graph(`${p.ig_id}/stories`, 25).catch(() => [] as Midia[]);
          return { p, feed, stories };
        } catch (e: any) {
          erros.push(`${p.handle || p.id}: ${e instanceof Aviso ? e.message : 'o Meta não respondeu agora'}`);
          return null;
        }
      }),
    );
    for (const l of leituras) {
      if (!l) continue;
      const { p, feed, stories } = l;
      const ms = [...feed, ...stories.map((s) => ({ ...s, media_product_type: 'STORY' }))];
      const antes = new Map(
        (ms.length ? await lerTudo(() => sb.from('social').select('*').in('id', ms.map(idDe))) : []).map((x) => [x.id, x]),
      );
      const criar = ms.filter((m) => !antes.has(idDe(m))).map((m) => novaLinha(m, p.co)).filter((x) => x != null);
      if (criar.length) {
        const feitas = ok(await sb.from('social').upsert(criar, { onConflict: 'id', ignoreDuplicates: true }).select('id')) as any[];
        novas += feitas.length;
      }
      for (const m of ms) {
        const ex = antes.get(idDe(m)), u = ex && mudou(ex, m);
        if (!u) continue;
        ok(await sb.from('social').update(u).eq('id', ex.id));
        const { caption: _, ...numeros } = u;
        if (ex.matched_to && Object.keys(numeros).length) ok(await sb.from('social').update(numeros).eq('id', ex.matched_to));
      }
      for (const m of ms) {
        if (!cota) break;
        const url = imagemDe(m), id = idDe(m);
        if (!url || antes.get(id)?.thumb) continue;
        cota--;
        try {
          const r = await fetch(url, { signal: AbortSignal.timeout(15_000) });
          if (!r.ok) continue;
          const img = await Jimp.read(await r.arrayBuffer());
          if (img.bitmap.width > 360) img.resize({ w: 360 });
          const jpg = await img.getBuffer('image/jpeg', { quality: 78 });
          ok(await sb.storage.from('miniaturas').upload(id + '.jpg', jpg, { contentType: 'image/jpeg', upsert: true }));
          ok(await sb.from('social').update({ thumb: id + '.jpg' }).eq('id', id));
        } catch (e) {
          console.error('miniatura', id, e);
        }
      }
      const { ultima, ...r } = resumo(feed);
      ok(
        await sb.from('profiles').update({
          last_sync: new Date().toISOString(),
          ...(feed.length ? r : {}),
          ...(ultima && (!p.last || ultima > p.last) ? { last: ultima } : {}),
        }).eq('id', p.id),
      );
      lidos++;
    }
    return { lidos, novas, erros };
  }),
};
