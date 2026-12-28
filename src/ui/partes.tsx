import { Fragment } from 'react';
import { ST, PR, SNK } from '@/lib/constantes';
import { today, dmy, nfmt, diaDe } from '@/lib/util';
import { canLate, coName, pName, sDate, isImg, thumbOf } from '@/lib/seletores';
import { S } from '@/lib/estado';
import { chave } from '@/ui/campos';
import { artUrl } from '@/lib/arquivos';

export const due = (t) => {
  if (t.status === 'plan') return <span className="due mute">a planejar</span>;
  if (!t.due) return <span className="due mute">sem prazo</span>;
  const d = today();
  return (
    <span className={`due ${canLate(t) && t.due < d ? 'late' : canLate(t) && t.due === d ? 'tod' : ''}`}>
      {dmy(t.due)}
    </span>
  );
};

export const pill = (t) => <span className={`pill p-${t.priority}`}>{PR[t.priority] || 'Média'}</span>;

export const row = (t) => (
  <div className="row" data-act="open" data-id={t.id}>
    <button className={`chk ${t.status === 'done' ? 'on' : ''}`} data-act="done" data-id={t.id} aria-label="Concluir" />
    <div className="rt">
      <b>{t.title}</b>
      <span className="meta">
        {t.code} · {coName(t.companyId) || 'Sem empresa'} · {pName(t.assigneeId) || 'A definir'} · {ST[t.status]}
      </span>
    </div>
    {pill(t)}
    {due(t)}
  </div>
);

export const rows = (a, msg) =>
  a.length ? (
    a.map((x, i) => <Fragment key={chave(x, i)}>{row(x)}</Fragment>)
  ) : (
    <p className="none">{msg || 'Nada aqui.'}</p>
  );

export function bars(map: Record<string, number>, cls = '', fmt: (v: number) => string | number = (v) => v) {
  const e = Object.entries(map).sort((a, b) => b[1] - a[1]);
  const m = Math.max(1, ...e.map((x) => x[1]));
  return e.length ? (
    e.map(([k, v], i) => (
      <div key={i} className={`bar ${cls || ''}`}>
        <span title={k}>{k}</span>
        <i
          style={{
            width: `${Math.max(4, (v / m) * 100)}%`,
          }}
        />
        <em>{fmt(v)}</em>
      </div>
    ))
  ) : (
    <p className="none">Sem demandas abertas.</p>
  );
}

export const opts = (o: Record<string, string>, v, blank: string | null = null) => (
  <>
    {blank != null ? <option value="">{blank}</option> : null}
    {Object.entries(o).map(([k, l], i) => (
      <option key={i} value={k} selected={k === v}>
        {l}
      </option>
    ))}
  </>
);

export const coOpts = (v, blank: string | null = null) =>
  opts(
    Object.fromEntries(S.companies.filter((c) => c.active !== false || c.id === v).map((c) => [c.id, c.name])),
    v,
    blank,
  );

export const pOpts = (v, blank: string | null = null) =>
  opts(
    Object.fromEntries(S.people.filter((p) => p.active !== false || p.id === v).map((p) => [p.id, p.name])),
    v,
    blank,
  );

export const respOpts = (v) => (
  <>
    <option value="">A definir</option>
    {S.people
      .filter((p) => !p.removed)
      .map((p, i) => (
        <option key={chave(p, i)} value={p.id} selected={p.id === v}>
          {p.name}
        </option>
      ))}
  </>
);

export function lineSVG(series: number[], cmp: number[] | null = null) {
  const W = 320,
    H = 110,
    n = series.length,
    mx = Math.max(1, ...series, ...(cmp || []));
  const pt = (a) =>
    a
      .map((v, i) => `${((i / Math.max(1, n - 1)) * W).toFixed(1)},${(H - 6 - (v / mx) * (H - 14)).toFixed(1)}`)
      .join(' ');
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      style={{
        width: '100%',
        height: '110px',
        display: 'block',
      }}
      aria-hidden="true"
    >
      {[0.25, 0.5, 0.75].map((f, i) => (
        <line key={chave(f, i)} x1="0" x2={W} y1={H * f} y2={H * f} stroke="currentColor" strokeOpacity=".08" />
      ))}
      {cmp ? (
        <polyline
          points={pt(cmp)}
          fill="none"
          stroke="#2a397b"
          strokeOpacity=".35"
          strokeWidth="2"
          strokeDasharray="4 4"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
      <polygon points={`0,${H} ${pt(series)} ${W},${H}`} fill="#2a397b" fillOpacity=".08" />
      <polyline points={pt(series)} fill="none" stroke="#2a397b" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function mCard(lbl, cur, prev, src, fmt = null) {
  const f = fmt || nfmt;
  let d = <span className="meta">sem comparação</span>;
  if (cur != null && prev != null) {
    if (prev !== 0) {
      const p = (cur / prev - 1) * 100;
      d = (
        <>
          <span className={p >= 0 ? 'up' : 'dn'}>
            {p >= 0 ? '▲' : '▼'}{' '}
            {Math.abs(p).toLocaleString('pt-BR', {
              maximumFractionDigits: 0,
            })}
            %
          </span>
          <span className="meta"> vs anterior</span>
        </>
      );
    } else if (cur > 0) d = <span className="up">▲ antes era 0</span>;
    else d = <span className="meta">igual ao anterior</span>;
  }
  return (
    <div className="mc">
      <span className="ml">{lbl}</span>
      <b>{cur == null ? '—' : f(cur)}</b>
      <span className="mv">{d}</span>
      <span className="ms">{src}</span>
    </div>
  );
}

export function chartBox(title, series, days, total, note = '') {
  const has = series.some((v) => v);
  return (
    <div className="ovc">
      <div className="ovh">
        <span>{title}</span>
        <span className="meta">{has ? nfmt(total) + ' no período' : ''}</span>
      </div>
      {has ? (
        <>
          {lineSVG(series)}
          <div className="axis">
            <span>{dmy(days[0])}</span>
            <span>{dmy(days[days.length - 1])}</span>
          </div>
        </>
      ) : (
        <p className="empty">Sem dado neste período.</p>
      )}
      {note ? <p className="empty">{note}</p> : null}
    </div>
  );
}

export function boards(x, small = false) {
  const a = x.arts || [];
  return a.length ? (
    <div className={`brd ${small ? 'sm' : ''}`}>
      {a.map((r, i) => (
        <a key={chave(r, i)} href={artUrl(r)} target="_blank" rel="noopener" title={r.name || ''}>
          <span className="bn">{i + 1}</span>
          {isImg(r) ? (
            <img src={artUrl(r)} alt={`Prancha ${i + 1}`} loading="lazy" />
          ) : (
            <span className="bf">
              {(r.type || 'arquivo').split('/').pop()}
              <br />
              {(r.name || '').slice(0, 24)}
            </span>
          )}
        </a>
      ))}
    </div>
  ) : thumbOf(x) ? (
    <div className={`brd ${small ? 'sm' : ''}`}>
      <a>
        <span className="bn">1</span>
        <img src={thumbOf(x)} alt="" loading="lazy" />
      </a>
    </div>
  ) : (
    <p className="empty">Nenhuma arte anexada. Abra o conteúdo para enviar as pranchas.</p>
  );
}

export const snItem = (n) => (
  <div className="snl">
    <span
      className="k"
      style={{
        background: `color-mix(in srgb,${SNK[n.kind] || '#888'} 20%,transparent)`,
      }}
    >
      {n.kind || 'Nota'}
    </span>
    <span className="meta">
      {coName(n.co) || 'Grupo / geral'} · {n.at ? dmy(diaDe(n.at)) + '/' + diaDe(n.at).slice(2, 4) : ''}
    </span>
    <p
      style={{
        margin: '6px 0 0',
        fontSize: '14px',
        whiteSpace: 'pre-wrap',
      }}
    >
      {n.text}
    </p>
    {n.link ? (
      <a
        href={n.link}
        target="_blank"
        rel="noopener"
        className="meta"
        style={{
          color: 'var(--navy)',
        }}
      >
        {n.link.slice(0, 70)}
      </a>
    ) : null}
    <div
      style={{
        textAlign: 'right',
      }}
    >
      <button
        className="btn dng"
        data-act="sndel"
        data-id={n.id}
        style={{
          minHeight: '28px',
          padding: '2px 8px',
          fontSize: '12px',
        }}
      >
        Excluir
      </button>
    </div>
  </div>
);

export const srcL = (d) => (
  <>
    <p className="src">
      Fonte: {d.source || 'não informada'}
      {d.url && /^https:\/\//.test(d.url) ? (
        <>
          {' '}
          ·{' '}
          <a href={d.url} target="_blank" rel="noopener">
            abrir
          </a>
        </>
      ) : null}
    </p>
    {(d.notes || []).map((n, i) => (
      <p key={chave(n, i)} className="src">
        {n}
      </p>
    ))}
  </>
);

export function calCard(c) {
  const per = c.s ? dmy(c.s) + (c.e && c.e !== c.s ? ' a ' + dmy(c.e) : '') : 'data a definir';
  return (
    <div
      className="kc"
      data-act="cal"
      data-id={c.id}
      style={{
        cursor: 'pointer',
      }}
    >
      <b>{c.t}</b>
      <div className="ft">
        <span className="due">{per}</span>
        {c.ap ? <span className="pill p-alta">Aprovação da Diretoria</span> : null}
        {c.task ? <span className="pill">Demanda criada</span> : null}
      </div>
      <span className="meta">
        {(c.co || []).map(coName).filter(Boolean).join(', ')} · {(c.ty || []).join(', ')}
      </span>
    </div>
  );
}

export function pCard(x) {
  const t = today(),
    th = thumbOf(x),
    d = sDate(x);
  return (
    <div className="kc sk" draggable data-drag={`s:${x.id}`} data-act="sopen" data-id={x.id}>
      {th ? (
        <div className="kth">
          <img src={th} alt="" loading="lazy" />
        </div>
      ) : null}
      <div className="tg">
        <span className="co">{coName(x.co) || 'Sem empresa'}</span>
        {x.st === 'agend' ? (
          <span
            className="cd"
            style={{
              color: '#2f7fd8',
            }}
          >
            Programado
          </span>
        ) : null}
      </div>
      <b>{x.t}</b>
      {x.leg ? <span className="leg">{x.leg.slice(0, 110)}</span> : null}
      <div className="ft">
        {x.fo ? <span className="meta">{x.fo}</span> : null}
        {d ? (
          <span className={`due ${d < t && !['pub', 'agend'].includes(x.st) ? 'late' : ''}`}>
            {dmy(d)}
            {x.sched && x.st === 'agend' ? ' ' + x.sched.slice(11, 16) : ''}
          </span>
        ) : null}
        <span
          className="meta"
          style={{
            marginLeft: 'auto',
          }}
        >
          {pName(x.resp) || ''}
        </span>
      </div>
      <div className="ftk">
        <span className={x.rot ? 'ok' : ''}>roteiro</span>
        <span className={x.leg ? 'ok' : ''}>legenda</span>
        <span className={(x.arts || []).length ? 'ok' : ''}>
          {(x.arts || []).length} arte{(x.arts || []).length !== 1 ? 's' : ''}
        </span>
        {x.task ? <span className="ok">demanda</span> : null}
        {(x.comms || []).some((c) => !c.done) ? <span className="warn">ajustes</span> : null}
        {x.st !== 'pub' ? (
          <button className="nx" data-act="snext" data-id={x.id} aria-label="Avançar etapa">
            Avançar →
          </button>
        ) : null}
      </div>
    </div>
  );
}
