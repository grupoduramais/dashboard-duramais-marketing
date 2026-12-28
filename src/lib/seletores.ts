import { ST, PR, PRR, FL, STOPW } from '@/lib/constantes';
import { norm, today, addD, nowISO, dmy, nfmt, dayDiff, ymLab, mLines, TZ, diaDe } from '@/lib/util';
import { S } from '@/lib/estado';
import type { Conteudo } from '@/lib/tipos';
import { artUrl, linkDe } from '@/lib/arquivos';

export const live = () => S.tasks.filter((t) => !t.deleted && !t.archived);

export const isOpen = (t) => t.status !== 'done' && t.status !== 'canceled';

export const canLate = (t) => isOpen(t) && t.status !== 'plan';

export const coName = (id) => S.companies.find((c) => c.id === id)?.name || '';

export const pName = (id) => S.people.find((p) => p.id === id)?.name || '';

export const sortT = (a) =>
  a
    .slice()
    .sort((x, y) =>
      (x.due || '9999') < (y.due || '9999')
        ? -1
        : (x.due || '9999') > (y.due || '9999')
          ? 1
          : (PRR[x.priority] ?? 2) - (PRR[y.priority] ?? 2),
    );

export function stats() {
  const L = live(),
    O = L.filter(isOpen),
    d = today(),
    w = addD(d, 7),
    w0 = addD(d, -7);
  const C = O.filter((t) => t.status !== 'plan');
  return {
    L,
    O,
    d,
    plan: O.filter((t) => t.status === 'plan'),
    today: C.filter((t) => t.due === d),
    late: C.filter((t) => t.due && t.due < d),
    week: C.filter((t) => t.due && t.due >= d && t.due <= w),
    appr: O.filter((t) => t.status === 'approval' || t.needsApproval),
    wait: O.filter((t) => t.status === 'waiting'),
    urgent: O.filter((t) => t.priority === 'critica' || t.priority === 'alta'),
    deleg: O.filter((t) => t.assigneeId && !S.people.find((p) => p.id === t.assigneeId)?.manager),
    doneW: L.filter((t) => t.status === 'done' && t.doneAt && diaDe(t.doneAt) >= w0),
    stale: O.filter((t) => t.updatedAt && diaDe(t.updatedAt) <= addD(d, -5)),
  };
}

export function filtered() {
  const f = S.f,
    q = norm(f.q);
  return sortT(
    live().filter(
      (t) =>
        (f.done || isOpen(t)) &&
        (!f.co || t.companyId === f.co) &&
        (!f.who || (f.who === 'none' ? !t.assigneeId : t.assigneeId === f.who)) &&
        (!f.st || t.status === f.st) &&
        (!f.pr || t.priority === f.pr) &&
        (!q || norm(t.title + ' ' + t.code + ' ' + t.description).includes(q)),
    ),
  );
}

export function chText(c: Record<string, [any, any]> | null) {
  if (!c) return '';
  return Object.entries(c)
    .map(([k, [a, b]]) => `${FL[k] || k}: ${fmtV(k, a)} → ${fmtV(k, b)}`)
    .join(' · ');
}

export function fmtV(k, v) {
  if (v == null || v === '') return 'vazio';
  if (k === 'status') return ST[v] || v;
  if (k === 'priority') return PR[v] || v;
  if (k === 'companyId') return coName(v) || '?';
  if (k === 'assigneeId') return pName(v) || '?';
  if (k === 'due' || k === 'start') return dmy(v);
  if (typeof v === 'boolean') return v ? 'sim' : 'não';
  return String(v);
}

export const sF = () => S.social.filter((x) => !S.sco || x.co === S.sco);

export function lastPost(p) {
  let l = p.last || '';
  for (const x of S.social)
    if (x.st === 'pub' && x.pub && x.co === p.co && (x.net || []).includes(p.net) && x.pub > l) l = x.pub;
  return l;
}

export const toks = (s) => [
  ...new Set(
    String(s || '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/\[[^\]]*\]/g, ' ')
      .replace(/\b\d{1,2}\/\d{1,2}\b/g, ' ')
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4 && !STOPW.has(w)),
  ),
];

export const openPlans = () =>
  S.social.filter(
    (x) => x.src !== 'meta' && !x.igId && ['ideia', 'prod', 'rev', 'aprov', 'agend'].includes(x.st) && x.co,
  );

export const freePosts = () => S.social.filter((x) => x.src === 'meta' && !x.matchedTo);

export function mScore(pl, po) {
  if (pl.co !== po.co) return 0;
  if ((pl.rej || []).includes(po.id)) return 0;
  let ds = 0.25,
    dd = null;
  if (pl.plan && po.pub) {
    dd = dayDiff(pl.plan, po.pub);
    if (Math.abs(dd) > 21) return 0;
    ds = 1 - Math.abs(dd) / 22;
  }
  const a = toks(pl.t + ' ' + (pl.notes || '').slice(0, 80)),
    b = new Set(toks(po.caption || po.t));
  const ov = a.length ? a.filter((w) => b.has(w)).length / Math.min(a.length, 6) : 0;
  const fm = pl.fo && po.fo && pl.fo === po.fo ? 1 : 0;
  return {
    s: 0.55 * Math.min(ov, 1) + 0.35 * ds + 0.1 * fm,
    ov,
    dd,
  };
}

export function matches() {
  const P = openPlans(),
    Q = freePosts(),
    pairs = [];
  for (const pl of P)
    for (const po of Q) {
      const r = mScore(pl, po);
      if (r && r.ov > 0 && r.s >= 0.38)
        pairs.push({
          pl,
          po,
          ...r,
        });
    }
  pairs.sort((x, y) => y.s - x.s);
  const usedP = new Set(),
    usedQ = new Set(),
    best = [];
  for (const m of pairs) {
    if (usedP.has(m.pl.id) || usedQ.has(m.po.id)) continue;
    usedP.add(m.pl.id);
    usedQ.add(m.po.id);
    best.push(m);
  }
  return best;
}

export const strong = (m) => m.ov >= 0.5 && m.dd != null && Math.abs(m.dd) <= 3;

export const sText = (x) => [x.t, x.rot, x.leg, x.notes, x.caption, coName(x.co), x.pil, x.fo].join(' ').toLowerCase();

export const sQ = (a) => {
  const q = (S.sq || '').trim().toLowerCase();
  return q ? a.filter((x) => sText(x).includes(q)) : a;
};

export const sDate = (x) => (x.st === 'pub' ? x.pub || '' : (x.sched || '').slice(0, 10) || x.plan || '');

export const isImg = (a) => !a.type || String(a.type).startsWith('image/');

/** Miniatura de uma postagem lida do Instagram. */
export const thumbPost = (x: Conteudo) => (x.thumb ? linkDe('miniaturas', x.thumb) || null : null);

/** Capa do conteúdo: a primeira arte ou, sem arte, a miniatura da postagem ligada a ele. */
export function thumbOf(x: Conteudo) {
  const a = (x.arts || []).find(isImg);
  if (a) return artUrl(a) || null;
  const post = x.src === 'meta' ? x : x.igId ? S.social.find((y) => y.id === x.igId) : null;
  return post ? thumbPost(post) : null;
}

export const tsOf = (x) => x.ts || (x.igId && S.social.find((y) => y.id === x.igId)?.ts) || null;

export const hrOf = (x) => {
  const s = tsOf(x);
  if (s) {
    const h = +new Intl.DateTimeFormat('pt-BR', {
      timeZone: TZ,
      hour: '2-digit',
      hour12: false,
    }).format(new Date(s));
    return isNaN(h) ? null : h % 24;
  }
  return null;
};

export const hAdd = (x, a) =>
  [
    ...(x.hist || []),
    {
      at: nowISO(),
      by: S.eu,
      a,
    },
  ].slice(-60);

export const inter = (x) => (+x.likes || 0) + (+x.comments || 0) + (+x.shares || 0) + (+x.saves || 0);

export const sumF = (a, f) => {
  const h = a.filter((x) => x[f] != null && x[f] !== '');
  return h.length
    ? {
        v: h.reduce((s, x) => s + (+x[f] || 0), 0),
        n: h.length,
      }
    : null;
};

export const fAt2 = (p, d) => {
  let v = null,
    dd = '';
  for (const h of p.fhist || [])
    if (h.d <= d && h.d >= dd) {
      dd = h.d;
      v = h.v;
    }
  return v;
};

export function sPer() {
  const t = today(),
    p = S.sper || '30';
  let a,
    b = t;
  if (p === 'mes') a = t.slice(0, 8) + '01';
  else if (p === 'mesp') {
    const d = new Date(t.slice(0, 8) + '01T12:00:00Z');
    d.setUTCDate(0);
    b = d.toISOString().slice(0, 10);
    a = b.slice(0, 8) + '01';
  } else if (p === 'custom') {
    a = S.sfrom || addD(t, -29);
    b = S.sto || t;
    if (a > b) [a, b] = [b, a];
  } else a = addD(t, -(+p - 1));
  const n = dayDiff(a, b) + 1,
    pb = addD(a, -1),
    pa = addD(a, -n);
  return {
    a,
    b,
    n,
    pa,
    pb,
  };
}

export function sScope() {
  const pr = S.profiles.find((p) => p.id === S.sprof);
  return pr
    ? {
        co: pr.co,
        net: pr.net,
        pr,
      }
    : {
        co: S.sco || '',
        net: '',
        pr: null,
      };
}

export function pubsIn(a, b, sc) {
  sc = sc || sScope();
  return S.social.filter(
    (x) =>
      x.st === 'pub' &&
      !x.matchedTo &&
      x.pub &&
      x.pub >= a &&
      x.pub <= b &&
      (!sc.co || x.co === sc.co) &&
      (!sc.net || (x.net || ['Instagram']).includes(sc.net)),
  );
}

export const folScope = (sc) =>
  S.profiles.filter(
    (p) => p.active !== false && (sc.pr ? p.id === sc.pr.id : p.net === 'Instagram' && (!sc.co || p.co === sc.co)),
  );

export function relData(co, ym) {
  const t = today(),
    [Y, M] = ym.split('-').map(Number),
    a = ym + '-01',
    b = ym + '-' + String(new Date(Y, M, 0).getDate()).padStart(2, '0'),
    pm = new Date(Date.UTC(Y, M - 2, 1)).toISOString().slice(0, 7),
    pa = pm + '-01',
    pb = addD(a, -1);
  const sc = {
      co,
      net: '',
      pr: null,
    },
    cur = pubsIn(a, b, sc),
    prev = pubsIn(pa, pb, sc),
    C = S.social.filter((x) => x.co === co);
  const it = cur.reduce((s, x) => s + inter(x), 0),
    itP = prev.reduce((s, x) => s + inter(x), 0),
    fo = {};
  cur.forEach((x) => {
    fo[x.fo || 'Sem formato'] = (fo[x.fo || 'Sem formato'] || 0) + 1;
  });
  const best = cur
    .slice()
    .sort((p, q) => (q.views ?? -1) - (p.views ?? -1) || inter(q) - inter(p))
    .slice(0, 3);
  const appr = C.filter((x) => (x.hist || []).some((h) => h.a === 'aprovou' && diaDe(h.at).slice(0, 7) === ym)).length,
    created = C.filter((x) => diaDe(x.createdAt).slice(0, 7) === ym && x.src !== 'meta').length;
  const stg = {
    ideia: 0,
    prod: 0,
    rev: 0,
    aprov: 0,
    agend: 0,
  };
  C.forEach((x) => {
    if (x.st in stg) stg[x.st]++;
  });
  const late = C.filter((x) => ['ideia', 'prod', 'rev'].includes(x.st) && x.plan && x.plan < t).length,
    toAp = stg.rev,
    toPg = stg.aprov,
    noM = cur.filter((x) => x.views == null && x.reach == null).length,
    R = sumF(cur, 'reach'),
    V = sumF(cur, 'views');
  const prof = S.profiles
    .filter((p) => p.co === co && p.active !== false)
    .map((p) => {
      const l = lastPost(p);
      return {
        p,
        d: l ? dayDiff(l, t) : null,
      };
    })
    .filter((z) => z.d == null || z.d > (z.p.freq || 3));
  const next = [
    late
      ? `Resolver ${late} pauta${late > 1 ? 's' : ''} com data vencida (produzir, reprogramar ou pôr em espera).`
      : '',
    toAp ? `Aprovar ${toAp} conteúdo${toAp > 1 ? 's' : ''} em aprovação.` : '',
    toPg ? `Programar ${toPg} conteúdo${toPg > 1 ? 's' : ''} aprovado${toPg > 1 ? 's' : ''}.` : '',
    prof.length ? `Retomar a frequência em ${prof.map((z) => z.p.handle || z.p.net).join(', ')}.` : '',
    noM ? `Lançar visualizações e alcance de ${noM} post${noM > 1 ? 's' : ''} do mês para completar o relatório.` : '',
    stg.ideia < 3 ? 'Abastecer o banco de pautas (menos de 3 ideias).' : '',
  ].filter(Boolean);
  return {
    cur,
    prev,
    it,
    itP,
    fo,
    best,
    appr,
    created,
    stg,
    next,
    R,
    V,
  };
}

export function relText(co, ym) {
  const r = relData(co, ym),
    L = [
      `Relatório de redes sociais · ${coName(co)} · ${ymLab(ym)}`,
      '',
      `Publicados: ${r.cur.length} (mês anterior: ${r.prev.length})${
        Object.keys(r.fo).length
          ? ' · ' +
            Object.entries(r.fo)
              .map(([k, v]) => k + ' ' + v)
              .join(', ')
          : ''
      }`,
      `Produção: ${r.created} pautas novas, ${r.appr} aprovadas no mês; hoje ${r.stg.ideia} pautas, ${r.stg.prod} em produção, ${r.stg.rev} em aprovação, ${r.stg.aprov} aprovadas e ${r.stg.agend} programadas`,
      `Engajamento: ${nfmt(r.it)} interações (mês anterior: ${nfmt(r.itP)})${r.cur.length ? ', média de ' + nfmt(r.it / r.cur.length) + ' por post' : ''}${r.R ? ' · alcance lançado: ' + nfmt(r.R.v) : ''}${r.V ? ' · visualizações lançadas: ' + nfmt(r.V.v) : ''}`,
      '',
      'Melhores conteúdos:',
      ...(r.best.length
        ? r.best.map(
            (x, i) =>
              `${i + 1}. ${x.t} (${dmy(x.pub)}) · ${x.views != null ? nfmt(x.views) + ' visualizações · ' : ''}${nfmt(inter(x))} interações`,
          )
        : ['Sem publicações no mês.']),
      '',
      'Próximos passos:',
      ...(r.next.length ? r.next.map((s) => '• ' + s) : ['• Manter o ritmo atual.']),
    ];
  return L.join('\n');
}

export const mOpenActs = () =>
  S.meetings.flatMap((m) =>
    (m.acts || [])
      .map((a, i) => ({
        ...a,
        i,
        m,
      }))
      .filter((a) => !a.done),
  );

export function mText(m) {
  const L = [
    `${m.t}`,
    `${m.d ? dmy(m.d) + '/' + m.d.slice(0, 4) : ''}${m.h ? ' às ' + m.h : ''} · ${m.ty || ''}${m.co ? ' · ' + coName(m.co) : ''}`,
    m.part ? 'Participantes: ' + m.part : '',
    '',
    ...(mLines(m.pauta).length ? ['Pauta:', ...mLines(m.pauta).map((p, i) => `${i + 1}. ${p}`), ''] : []),
    ...(m.ata ? ['Anotações:', m.ata, ''] : []),
    ...(m.dec ? ['Decisões:', m.dec, ''] : []),
    ...((m.acts || []).length
      ? [
          'Encaminhamentos:',
          ...m.acts.map(
            (a) =>
              `${a.done ? '[x]' : '[ ]'} ${a.t}${a.resp ? ' · ' + pName(a.resp) : ''}${a.due ? ' · até ' + dmy(a.due) : ''}`,
          ),
        ]
      : []),
  ];
  return L.filter((l, i) => l !== '' || L[i - 1] !== '').join('\n');
}

export function noteDay() {
  return S.nd || today();
}

export function calF() {
  const f = S.cf || {};
  return S.cal
    .filter(
      (c) =>
        (!f.co || (c.co || []).includes(f.co)) &&
        (!f.ty || (c.ty || []).includes(f.ty)) &&
        (!f.ph || c.ph === f.ph) &&
        (!f.ap || c.ap),
    )
    .sort((a, b) => a.m - b.m || ((a.s || '9') < (b.s || '9') ? -1 : 1));
}

/** Siglas de equipe usadas no Calendário 2027, cadastradas junto do projeto. */
export const equipeCal = (): Record<string, string> => ({
  RH: 'RH',
  COM: 'Comercial',
  DIR: 'Diretoria',
  ...S.projects.find((p) => p.id === 'calendario')?.texts?.equipe,
});
