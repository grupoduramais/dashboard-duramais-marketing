import { KG, KPIS, REVCO } from '@/lib/constantes';
import { today, dayDiff, ymLab, ymAdd, brl, mi, diaDe } from '@/lib/util';
import { isOpen, canLate, coName, lastPost } from '@/lib/seletores';
import { S } from '@/lib/estado';

export function kAuto(k, ym, co) {
  const inM = (s) => (s || '').startsWith(ym),
    cf = (x) => !co || x === co;
  const P = S.social.filter((x) => x.src === 'meta' && inM(x.pub) && cf(x.co)),
    T = S.tasks.filter((t) => !t.deleted && cf(t.companyId));
  const sum = (a, f) => a.reduce((s, x) => s + (Number(f(x)) || 0), 0);
  switch (k) {
    case 'fat':
    case 'fatv': {
      const r = S.rev.find((x) => x.id === 'm12');
      if (!r) return null;
      const val = (m) => {
        const i = r.data?.months ? r.data.months.indexOf(ymLab(m)) : (r.months || []).indexOf(ymLab(m));
        const D = r.data || r;
        if (i < 0) return null;
        let s = 0,
          any = false;
        D.cols.forEach((c, j) => {
          if (!co || REVCO[c] === co) {
            const v = D.rows[i][j];
            if (v != null) {
              s += v;
              any = true;
            }
          }
        });
        return any ? s : null;
      };
      if (k === 'fat') return val(ym);
      const a = val(ym),
        b = val(ymAdd(ym, -1));
      return a != null && b ? (a / b - 1) * 100 : null;
    }
    case 'imp':
    case 'impneg': {
      const c = (S.projects.find((p) => p.id === 'conpelsp')?.clip || []).filter(
        (x) => inM(x.d) && (!co || co === 'conpel' || co === 'grupo'),
      );
      return k === 'imp' ? c.length : c.filter((x) => x.tom === 'negativo').length;
    }
    case 'posts':
      return P.length;
    case 'inter':
      return sum(P, (x) => x.eng);
    case 'avg':
      return P.length ? sum(P, (x) => x.eng) / P.length : null;
    case 'appl':
      return P.length ? sum(P, (x) => x.likes) / P.length : null;
    case 'conv':
      return P.length ? sum(P, (x) => x.comments) / P.length : null;
    case 'engr': {
      const pr = S.profiles.filter((p) => p.igId && cf(p.co) && p.followers);
      if (!pr.length) return null;
      const rs = pr
        .map((p) => {
          const pp = P.filter((x) => x.co === p.co);
          return pp.length ? (sum(pp, (x) => x.eng) / pp.length / p.followers) * 100 : null;
        })
        .filter((v) => v != null);
      return rs.length ? rs.reduce((a, b) => a + b, 0) / rs.length : null;
    }
    case 'freq': {
      const pr = S.profiles.filter((p) => p.active !== false && cf(p.co));
      if (!pr.length) return null;
      const t = today();
      return (
        (pr.filter((p) => {
          const l = lastPost(p);
          return l && dayDiff(l, t) <= (p.freq || 3);
        }).length /
          pr.length) *
        100
      );
    }
    case 'ader': {
      const pl = S.social.filter((x) => x.src !== 'meta' && inM(x.plan) && cf(x.co));
      return pl.length ? (pl.filter((x) => x.st === 'pub').length / pl.length) * 100 : null;
    }
    case 'fora':
      return P.filter((x) => !x.matchedTo).length;
    case 'vid':
      return P.length ? (P.filter((x) => ['Reels', 'Vídeo'].includes(x.fo)).length / P.length) * 100 : null;
    case 'done':
      return T.filter((t) => t.status === 'done' && inM(t.doneAt)).length;
    case 'sla': {
      const d = T.filter((t) => t.status === 'done' && inM(t.doneAt) && t.due);
      return d.length ? (d.filter((t) => diaDe(t.doneAt) <= t.due).length / d.length) * 100 : null;
    }
    case 'ciclo': {
      const d = T.filter((t) => t.status === 'done' && inM(t.doneAt) && t.createdAt);
      return d.length
        ? d.reduce((s, t) => s + Math.max(0, (Date.parse(t.doneAt) - Date.parse(t.createdAt)) / 864e5), 0) / d.length
        : null;
    }
    case 'nova':
      return T.filter((t) => inM(t.createdAt)).length;
    case 'back':
      return T.filter(isOpen).length;
    case 'atr': {
      const t = today();
      return T.filter((x) => canLate(x) && x.due && x.due < t).length;
    }
    case 'urg': {
      const n = T.filter((t) => inM(t.createdAt));
      return n.length ? (n.filter((t) => t.priority === 'critica').length / n.length) * 100 : null;
    }
  }
  return null;
}

export const kKey = (id, ym, co) => id + '__' + ym + '__' + (co || 'all');

export function kVal(k, ym, co) {
  if (k.auto) return kAuto(k.auto, ym, co);
  const d = S.kpiv.find((x) => x.id === kKey(k.id, ym, co));
  return d && d.v != null && d.v !== '' ? Number(d.v) : null;
}

export const kMeta = (k, co) => {
  const m = S.kpim.find((x) => x.id === k.id + '__' + (co || 'all'));
  return m && m.meta != null && m.meta !== '' ? Number(m.meta) : null;
};

export const kFmt = (v, u) =>
  v == null || isNaN(v)
    ? '—'
    : u === 'brl'
      ? Math.abs(v) >= 1e6
        ? mi(v)
        : brl(v)
      : u === 'brl2'
        ? v.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })
        : u === 'pct'
          ? v.toLocaleString('pt-BR', {
              maximumFractionDigits: 1,
            }) + '%'
          : u === 'dec'
            ? v.toLocaleString('pt-BR', {
                maximumFractionDigits: 1,
              })
            : u === 'dias'
              ? v.toLocaleString('pt-BR', {
                  maximumFractionDigits: 1,
                }) + ' dias'
              : Math.round(v).toLocaleString('pt-BR');

export function kStat(k, v, m) {
  if (v == null || m == null) return '';
  const ok = k.dir === 'down' ? v <= m : v >= m;
  const near = k.dir === 'down' ? v <= m * 1.15 : v >= m * 0.85;
  return ok ? 'ok' : near ? 'near' : 'bad';
}

export function repText() {
  const ym = S.rym || today().slice(0, 7),
    co = S.rco || '';
  let s = `Relatório de marketing · ${co ? coName(co) : 'Grupo DuraMais'} · ${ymLab(ym)}\n`;
  for (const [gid, gn] of KG) {
    const L = KPIS.filter((k) => k.g === gid)
      .map((k) => ({
        k,
        v: kVal(k, ym, co),
        m: kMeta(k, co),
      }))
      .filter((x) => x.v != null);
    if (!L.length) continue;
    s +=
      `\n${gn}\n` +
      L.map(({ k, v, m }) => `- ${k.n}: ${kFmt(v, k.u)}${m != null ? ' (meta ' + kFmt(m, k.u) + ')' : ''}`).join('\n') +
      '\n';
  }
  const miss = KPIS.filter((k) => kVal(k, ym, co) == null).length;
  s += `\n${miss} indicadores sem dado no mês.`;
  return s;
}
