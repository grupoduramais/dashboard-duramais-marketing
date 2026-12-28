/* Registros fictícios, usados só nos testes. Nada daqui entra no sistema. */
export const AGORA = '2027-03-10T14:00:00-03:00';
const h = (s) => new Date(s + '-03:00').toISOString();
const empresas = [
  ['conpel', 'Conpel'], ['embalagens', 'DuraMais Embalagens'], ['recicla', 'DuraMais Recicla'],
  ['transportes', 'DuraMais Transportes'], ['grupo', 'Grupo DuraMais'], ['stamp', 'Stamp'],
  ['grafica', 'Gráfica DuraMais'], ['vinco', 'Vinco'], ['shop', 'DuraMaisShop'],
];
const T = [
  ['Revisar folder de teste', 'conpel', 'julio', 'todo', '2027-03-10', 'alta'],
  ['Cartaz de segurança', 'embalagens', 'eduarda', 'doing', '2027-03-08', 'critica'],
  ['Post do Dia da Água', 'recicla', 'eduarda', 'review', '2027-03-15', 'media'],
  ['Adesivo da frota', 'transportes', null, 'waiting', '2027-03-20', 'baixa'],
  ['Relatório mensal', 'grupo', 'julio', 'approval', '2027-03-12', 'alta'],
  ['Catálogo novo', 'stamp', 'eduarda', 'plan', null, 'media'],
  ['Convite interno', 'grupo', 'julio', 'inbox', null, 'media'],
  ['[Conpel SP] Material de apresentação', 'conpel', 'julio', 'todo', '2027-03-25', 'media'],
  ['Banner da loja', 'shop', 'eduarda', 'done', '2027-03-05', 'media'],
  ['Papelaria', 'grafica', 'julio', 'done', '2027-02-20', 'baixa'],
  ['Ação cancelada', 'vinco', null, 'canceled', '2027-02-10', 'baixa'],
];
const tasks = T.map(([title, companyId, assigneeId, status, due, priority], i) => ({
  id: 't' + i, code: 'DM-T' + i, title, companyId, assigneeId, status, due, priority,
  description: 'Descrição de teste ' + i, requester: 'Setor ' + i, category: 'Design', project: '', start: null,
  needsApproval: i === 0, notes: '', links: '', effort: 4, spent: null,
  checklist: i === 0 ? [{ t: 'Primeiro passo', d: true }, { t: 'Segundo passo', d: false }] : [],
  comments: i === 0 ? [{ text: 'Comentário de teste', by: 'Júlio', at: h('2027-03-09T10:00:00') }] : [],
  createdAt: h('2027-02-0' + ((i % 8) + 1) + 'T09:00:00'), updatedAt: h('2027-03-0' + ((i % 8) + 1) + 'T09:00:00'),
  doneAt: status === 'done' ? h(due + 'T16:00:00') : null, archived: false, deleted: false, source: 'manual',
}));
const fases = ['ideia', 'ideia', 'prod', 'rev', 'aprov', 'agend', 'espera', 'agend'];
const plano = fases.map((st, i) => ({
  id: 'p' + i, t: ['Bastidores da fábrica', 'Dica de reciclagem', 'Vídeo da frota', 'Carrossel de produtos', 'Depoimento da equipe',
    'Campanha da água', 'Pauta em espera', 'Novidade do catálogo'][i],
  co: ['conpel', 'recicla', 'transportes', 'embalagens', 'grupo', 'recicla', 'conpel', 'stamp'][i], st,
  fo: ['Reels', 'Carrossel', 'Vídeo', 'Post', 'Stories', 'Reels', 'Post', 'Post'][i], pil: null, resp: i % 2 ? 'eduarda' : 'julio',
  plan: '2027-03-' + (12 + i), sched: st === 'agend' ? `2027-03-${12 + i}T09:30` : null, pub: null, net: ['Instagram'],
  rot: i % 2 ? 'Roteiro de teste' : '', leg: i > 3 ? 'Legenda de teste' : '', notes: '', arts: [], src: null,
  comms: i === 3 ? [{ scope: 'geral', n: null, text: 'Trocar a cor', by: 'Júlio', at: h('2027-03-09T10:00:00'), done: false }] : [],
  hist: [{ at: h('2027-03-01T10:00:00'), by: 'Júlio', a: 'criou' }], task: i === 2 ? 't2' : null,
  createdAt: h('2027-03-01T10:00:00'), updatedAt: h('2027-03-0' + (i + 1) + 'T10:00:00'),
}));
const posts = [...Array(12)].map((_, i) => {
  const d = new Date(Date.parse('2027-03-09T18:00:00-03:00') - i * 3.3 * 864e5 - i * 36e5);
  const dia = new Date(+d - 3 * 36e5).toISOString().slice(0, 10);
  return {
    id: 'm_' + (1000 + i), t: 'Postagem publicada ' + (i + 1), co: ['conpel', 'embalagens', 'recicla'][i % 3], st: 'pub',
    fo: ['Reels', 'Carrossel', 'Post'][i % 3], pub: dia, ts: d.toISOString(), net: ['Instagram'], likes: 20 + i * 7, comments: i,
    eng: 20 + i * 8, views: i < 4 ? 900 + i * 50 : null, reach: i < 4 ? 700 + i * 40 : null, shares: i < 4 ? 3 : null,
    saves: i < 4 ? 5 : null, link: 'https://www.instagram.com/p/teste' + i + '/', caption: 'Legenda da postagem ' + (i + 1),
    src: 'meta', matchedTo: null, createdAt: d.toISOString(), updatedAt: d.toISOString(),
  };
});
export const EXEMPLO = {
  companies: empresas.map(([id, name], i) => ({ id, name, order: i + 1, active: true })),
  people: [
    { id: 'julio', name: 'Júlio', role: 'Gestor de Marketing', manager: true, order: 1, active: true },
    { id: 'eduarda', name: 'Eduarda', role: 'Analista', order: 2, active: true },
  ],
  tasks,
  social: [...plano, ...posts],
  logs: [
    { id: 'l1', taskId: 't0', code: 'DM-T0', title: tasks[0].title, action: 'criou', changes: null, by: 'Júlio', at: h('2027-03-08T10:00:00') },
    { id: 'l2', taskId: 't0', code: 'DM-T0', title: tasks[0].title, action: 'moveu', changes: { status: ['inbox', 'todo'] }, by: 'Júlio', at: h('2027-03-09T11:00:00') },
  ],
  messages: [],
  notes: [
    { id: '2027-03-10', text: 'Anotação de hoje\nsegunda linha', updatedAt: h('2027-03-10T09:12:00') },
    { id: '2027-03-09', text: 'Anotação de ontem', updatedAt: h('2027-03-09T09:12:00') },
  ],
  calendar: [
    { id: 'c1', t: 'Convenção de teste', s: '2027-03-22', e: '2027-03-24', m: 3, co: ['grupo'], ty: ['Evento'], ch: ['Presencial'], tm: ['RH'], ph: 'Consolidar', ap: true, cc: '', fo: 'Encontro', pu: 'Equipe', kpi: 'Presença', d: 'Encontro de teste', st: 'Aguardando planejamento estratégico' },
    { id: 'c2', t: 'Campanha de teste', s: '2027-06-05', e: null, m: 6, co: ['recicla', 'conpel'], ty: ['Campanha'], ch: ['Instagram'], tm: ['COM'], ph: 'Novo ciclo', ap: false, d: 'Campanha', st: 'Aguardando planejamento estratégico' },
  ],
  revenue: [
    { id: 'm12', months: ['Mar/26', 'Abr/26', 'Mai/26', 'Jun/26', 'Jul/26', 'Ago/26', 'Set/26', 'Out/26', 'Nov/26', 'Dez/26', 'Jan/27', 'Fev/27'],
      cols: ['Stamp AM', 'DuraMais Recicla', 'DuraMais Embalagens'], rows: [...Array(12)].map((_, i) => [1e6 + i * 5e4, 2e6 + i * 3e4, 1.5e6 - i * 1e4]), source: 'planilha de teste', url: '' },
    { id: 'annual', years: [2019, 2020, 2021, 2022, 2023, 2024, 2025], rows: ['Stamp AM', 'DuraMais Recicla'].map((co, i) => ({ co, v: [...Array(7)].map((_, j) => (i + 1) * 1e7 + j * 2e6) })), source: 'planilha de teste' },
    { id: 'plan', conpel2025: 1e8, conpel2026: 1.1e8, conpelGrowth: 10, conpelAvg2025: 8.3e6, conpelAvg2026: 9.2e6, conpelMonthPlan: 9e6, conpelMonthReal: 9.1e6, group2026Plan: 1.5e8, group2026Est: 1.55e8, group2027Goal: 1.7e8, sousa2027Goal: 'teste', invest2026: 1e5, invest2027: 1.2e5, source: 'planilha de teste' },
  ],
  kpiv: [{ id: 'nps__2027-03__all', v: 60, obs: '' }, { id: 'nps__2027-02__all', v: 55, obs: '' }],
  kpim: [{ id: 'nps__all', meta: 65 }, { id: 'posts__all', meta: 12 }],
  projects: [{ id: 'conpelsp', status: 'Pausado', facts: [['Assunto', 'Fato de teste']], tl: [{ d: '2027-01-10', t: 'Marco de teste', ok: true }, { d: '', t: 'Marco sem data', ok: false }],
    dec: [{ q: 'Pergunta de teste?', r: '', st: 'em aberto' }], ac: [{ t: 'Ação de teste', ok: false }], mk: [['Público', 'Mensagem de teste']],
    clip: [{ d: '2027-03-02', v: 'Jornal', t: 'Matéria de teste', u: 'https://example.com/', tom: 'neutro', tipo: '' }], notes: '', notion: '' }],
  profiles: ['conpel', 'embalagens', 'recicla'].map((co, i) => ({
    id: co + '-ig', co, net: 'Instagram', handle: 'perfil_' + co, url: 'https://www.instagram.com/', followers: 1000 * (i + 1),
    fhist: [{ d: '2027-02-08', v: 900 * (i + 1) }, { d: '2027-03-09', v: 1000 * (i + 1) }], freq: 3, last: null, active: true,
  })),
  snews: [{ id: 'n1', kind: 'Tendência', co: null, text: 'Novidade de teste', link: '', at: h('2027-03-08T10:00:00') }],
  shoots: [{ id: 's1', tema: 'Gravação de teste', pessoa: 'Equipe', co: 'conpel', d: '2027-03-18', h: '10:00', local: 'Fábrica', part: '', rot: '', links: ['p2'], st: 'agendada' }],
  meetings: [
    { id: 'r1', t: 'Reunião semanal', d: '2027-03-11', h: '09:00', ty: 'Rotina', co: 'grupo', part: 'Júlio, Eduarda', loc: 'Sala 1', pauta: 'Item um\nItem dois', ata: '', dec: '', acts: [], st: 'agendada' },
    { id: 'r2', t: 'Reunião passada', d: '2027-03-03', h: '09:00', ty: 'Rotina', co: 'conpel', part: '', loc: '', pauta: '', ata: 'Ata', dec: 'Decidido', acts: [{ t: 'Encaminhar arquivo', resp: 'eduarda', due: '2027-03-09', done: false }], st: 'realizada' },
  ],
  comps: [{ id: 'k1', co: 'embalagens', n: 'Concorrente de teste', h: 'concorrente', net: 'Instagram', f: 5000, p: 10, e: 1.2, d: '2027-03-01', src: 'consulta manual', o: '', posts: [] }],
  feedprev: [],
};
