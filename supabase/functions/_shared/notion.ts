/* De uma página do Notion para os campos do sistema. Só leitura: nada volta para o Notion. */
export const semAcento = (s: unknown) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const texto = (p: any): string => (p?.title || p?.rich_text || []).map((x: any) => x.plain_text).join('').trim();
const opcao = (p: any): string => (p?.status || p?.select)?.name || '';
const varias = (p: any): string[] => (p?.multi_select || []).map((x: any) => x.name);
const data = (p: any): string | null => p?.date?.start || null;
const id = (pg: any) => 'n' + pg.id.replace(/-/g, '');

const STATUS: Record<string, string> = {
  solicitacoes: 'inbox', planejamento: 'plan', 'para execucao': 'todo', 'em execucao': 'doing',
  'aprovado - publicar/entregar': 'doing', 'aguardando terceiros': 'waiting', 'em alteracao': 'review',
  'aguardando aprovacao': 'approval',
};
export function statusDemanda(s: string) {
  const n = semAcento(s);
  return n.includes('concluido') ? 'done' : STATUS[n] || null;
}
const ETAPA: Record<string, string> = {
  ideia: 'ideia', 'em rascunho': 'prod', 'em filmagem': 'prod', 'em edicao': 'prod', 'pronto para revisao': 'rev',
  'em analise': 'rev', 'aprovado para publicacao': 'aprov', agendado: 'agend', publicado: 'pub', 'em espera': 'espera',
};
export const etapaConteudo = (s: string) => ETAPA[semAcento(s)] || null;

const ESTRELAS = ['media', 'baixa', 'baixa', 'media', 'alta', 'critica'];
export const prioridade = (s: string) => ESTRELAS[(s.match(/⭐/gu) || []).length] || 'media';

/** Empresa do sistema para um nome do Notion ("Conpel SP", "Stamp AM", "Recicla"…). */
export function empresa(nome: string, empresas: { id: string; name: string }[]) {
  const n = semAcento(nome), curto = (x: string) => semAcento(x).replace(/^duramais /, '');
  const c =
    empresas.find((e) => semAcento(e.name) === n) ||
    empresas.find((e) => curto(e.name) === curto(nome)) ||
    empresas.find((e) => n.startsWith(semAcento(e.name) + ' '));
  return c?.id || null;
}
export interface Cadastros {
  empresas: { id: string; name: string }[];
  pessoas: { id: string; name: string }[];
}

export function lerDemanda(pg: any, c: Cadastros) {
  const p = pg.properties, emp = varias(p['Empresa']), resp = varias(p['Responsável']), pr = opcao(p['Prioridade']);
  const obs = [
    emp.length > 1 || (emp[0] && !c.empresas.some((e) => semAcento(e.name) === semAcento(emp[0]))) ? 'Empresas no Notion: ' + emp.join(', ') : '',
    resp.length > 1 ? 'Responsáveis no Notion: ' + resp.join(', ') : '',
  ].filter(Boolean);
  const st = opcao(p['Status']), status = statusDemanda(st) || 'inbox';
  return {
    id: id(pg), code: 'NT-' + id(pg).slice(-5).toUpperCase(), title: texto(p['Demanda']) || 'Demanda sem título', description: texto(p['Descrição']),
    company_id: emp.map((e) => empresa(e, c.empresas)).find(Boolean) || null,
    assignee_id: c.pessoas.find((x) => semAcento(x.name) === semAcento(resp[0]))?.id || null,
    requester: texto(p['Solicitante']), due: data(p['Prazo'])?.slice(0, 10) || null, priority: prioridade(pr),
    needs_approval: semAcento(pr).includes('aprovacao'), status, notes: obs.join('\n'),
    done_at: status === 'done' ? pg.last_edited_time : null, source: 'notion', notion_url: pg.url, created_at: pg.created_time,
    n_status: st, n_due: data(p['Prazo'])?.slice(0, 10) || null, n_title: texto(p['Demanda']) || 'Demanda sem título',
  };
}
export function lerConteudo(pg: any, c: Cadastros) {
  const p = pg.properties, st = opcao(p['Status']), pub = data(p['Data de publicação']), etapa = etapaConteudo(st) || 'ideia';
  const plan = (pub || data(p['Data prometida']))?.slice(0, 10) || null;
  return {
    id: id(pg), t: texto(p['Nome do conteúdo']) || 'Conteúdo sem título',
    co: varias(p['Empresa']).map((e) => empresa(e, c.empresas)).find(Boolean) || null,
    st: etapa, fo: opcao(p['Formato']), plan, sched: etapa === 'agend' && pub?.includes('T') ? horaLocal(pub) : null,
    pub: etapa === 'pub' ? plan : null, notes: texto(p['Observação']), net: ['Instagram'], n_url: pg.url,
    created_at: pg.created_time, n_st: st, n_plan: plan, n_t: texto(p['Nome do conteúdo']) || 'Conteúdo sem título',
  };
}
const horaLocal = (iso: string) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Fortaleza', dateStyle: 'short', timeStyle: 'short' })
    .format(new Date(iso)).replace(' ', 'T');

/* Os campos n_* guardam o último valor visto no Notion. Só o que mudou lá é trazido,
   e assim o que a equipe ajustou aqui não é desfeito pela leitura do dia seguinte. */
export function mudancaDemanda(antes: any, n: ReturnType<typeof lerDemanda>) {
  const u: Record<string, any> = {};
  if ((antes.n_status || '') !== n.n_status) {
    Object.assign(u, { n_status: n.n_status });
    if (n.status !== antes.status) Object.assign(u, { status: n.status, done_at: n.done_at });
  }
  if ((antes.n_due || null) !== n.n_due) Object.assign(u, { n_due: n.n_due, due: n.due });
  if ((antes.n_title || '') !== n.n_title) Object.assign(u, { n_title: n.n_title, title: n.title });
  return Object.keys(u).length ? u : null;
}
export function mudancaConteudo(antes: any, n: ReturnType<typeof lerConteudo>) {
  const u: Record<string, any> = {};
  if ((antes.n_st || '') !== n.n_st) {
    u.n_st = n.n_st;
    /* conteúdo já ligado à postagem real não volta de etapa */
    if (n.st !== antes.st && !antes.ig_id) Object.assign(u, { st: n.st, ...(n.sched ? { sched: n.sched } : {}), ...(n.pub ? { pub: n.pub } : {}) });
  }
  if ((antes.n_plan || null) !== n.n_plan) Object.assign(u, { n_plan: n.n_plan, plan: n.plan, ...(n.sched ? { sched: n.sched } : {}) });
  if ((antes.n_t || '') !== n.n_t) Object.assign(u, { n_t: n.n_t, t: n.t });
  return Object.keys(u).length ? u : null;
}
