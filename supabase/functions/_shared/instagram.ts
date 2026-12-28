/* Regras da leitura do Instagram, sem rede nem banco, para poderem ser testadas. */
export const FUSO = 'America/Fortaleza';
const FORMATO: Record<string, string> = { REELS: 'Reels', STORY: 'Stories', CAROUSEL_ALBUM: 'Carrossel', IMAGE: 'Post', VIDEO: 'Vídeo' };
export interface Midia {
  id: string;
  caption?: string;
  like_count?: number;
  comments_count?: number;
  media_type?: string;
  media_product_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  timestamp?: string;
}
export const dia = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: FUSO }).format(new Date(iso));
export function titulo(legenda?: string) {
  const l = (legenda || '').split('\n').map((x) => x.trim()).find(Boolean) || 'Postagem sem legenda';
  return l.length > 90 ? l.slice(0, 87) + '…' : l;
}
export const idDe = (m: Midia) => 'ig' + m.id;
/** Data em ISO; o Instagram escreve o fuso sem dois-pontos (+0000). */
export function quando(m: Midia) {
  const t = Date.parse((m.timestamp || '').replace(/([+-]\d\d)(\d\d)$/, '$1:$2'));
  return Number.isNaN(t) ? null : new Date(t).toISOString();
}
/* Quem esconde as curtidas não tem o número lido: fica vazio, nunca zero. */
const metricas = (m: Midia) => {
  const likes = m.like_count ?? null, comments = m.comments_count ?? null;
  return { likes, comments, eng: likes == null && comments == null ? null : (likes || 0) + (comments || 0) };
};
export function novaLinha(m: Midia, co: string | null) {
  const ts = quando(m);
  if (!ts) return null;
  const tipo = m.media_product_type && m.media_product_type !== 'FEED' ? m.media_product_type : m.media_type;
  return {
    id: idDe(m), co, net: ['Instagram'], fo: FORMATO[tipo || ''] || 'Post', st: 'pub', pub: dia(ts), ts,
    link: m.permalink?.startsWith('https://') ? m.permalink : '', caption: m.caption || '', t: titulo(m.caption), src: 'meta',
    ...metricas(m),
  };
}
/** O que mudou na postagem já registrada, ou null. */
export function mudou(antes: any, m: Midia) {
  const n = { ...metricas(m), caption: m.caption || '' };
  const u = Object.fromEntries(Object.entries(n).filter(([k, v]) => (antes[k] ?? null) !== v));
  return Object.keys(u).length ? u : null;
}
export function resumo(ms: Midia[]) {
  /* postagem com curtidas escondidas puxaria a média para baixo */
  const e = ms.filter((m) => m.like_count != null).map((m) => metricas(m).eng).filter((x): x is number => x != null);
  const datas = ms.map(quando).filter((x): x is string => !!x).map(dia).sort();
  return { recent: ms.length, avg_eng: e.length ? Math.round(e.reduce((s, x) => s + x, 0) / e.length) : null, ultima: datas.at(-1) || null };
}
export const imagemDe = (m: Midia) => m.thumbnail_url || (m.media_type === 'VIDEO' ? '' : m.media_url || '');
