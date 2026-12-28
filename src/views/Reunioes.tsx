import { Fragment, type ReactNode } from 'react';
import { MST } from '@/lib/constantes';
import { today, addD, dmy, mLines } from '@/lib/util';
import { coName, pName, mOpenActs } from '@/lib/seletores';
import { S } from '@/lib/estado';
import { chave, type CSS, Campo, Check } from '@/ui/campos';

export function Reunioes() {
  const t = today(),
    wk = addD(t, 6),
    tab = S.mtab || 'prox',
    q = (S.mq || '').trim().toLowerCase();
  const all = S.meetings.filter(
    (m) =>
      (!S.mco || m.co === S.mco) &&
      (!q || [m.t, m.part, m.pauta, m.ata, m.dec, m.ty, coName(m.co)].join(' ').toLowerCase().includes(q)),
  );
  const prox = all
    .filter((m) => m.st === 'agendada')
    .sort((a, b) => ((a.d || '9') + (a.h || '') < (b.d || '9') + (b.h || '') ? -1 : 1));
  const feitas = all
    .filter((m) => m.st !== 'agendada')
    .sort((a, b) => ((b.d || '') + (b.h || '') < (a.d || '') + (a.h || '') ? -1 : 1));
  const acts = mOpenActs()
    .filter((a) => !S.mco || a.m.co === S.mco)
    .sort((x, y) => ((x.due || '9') < (y.due || '9') ? -1 : 1));
  const nHoje = S.meetings.filter((m) => m.st === 'agendada' && m.d === t).length,
    nSem = S.meetings.filter((m) => m.st === 'agendada' && m.d >= t && m.d <= wk).length,
    nLate = acts.filter((a) => a.due && a.due < t).length;
  const sub = [
    nHoje ? `${nHoje} reunião${nHoje > 1 ? 'ões' : ''} hoje` : 'nenhuma reunião hoje',
    `${nSem} nos próximos 7 dias`,
    `${acts.length} encaminhamento${acts.length !== 1 ? 's' : ''} em aberto${nLate ? ` (${nLate} atrasado${nLate > 1 ? 's' : ''})` : ''}`,
  ].join(' · ');
  const card = (m) => {
    const pa = mLines(m.pauta),
      oa = (m.acts || []).filter((a) => !a.done).length,
      late = m.st === 'agendada' && m.d && m.d < t;
    return (
      <div className={`ovc mt ${m.d === t && m.st === 'agendada' ? 'tod' : ''} ${late ? 'late' : ''}`}>
        <div className="capd">
          <b>{m.d ? dmy(m.d) : '—'}</b>
          <span>{m.h || ''}</span>
        </div>
        <div
          style={{
            flex: '1',
            minWidth: '220px',
          }}
        >
          <div
            className="tg"
            style={{
              marginBottom: '4px',
            }}
          >
            <span className="co">{m.ty || 'Reunião'}</span>
            {m.co ? <span className="meta">{coName(m.co)}</span> : null}
            {m.st !== 'agendada' ? (
              <span
                className="stc"
                style={
                  {
                    '--c': m.st === 'realizada' ? '#2e9e6a' : '#7d7d7d',
                  } as CSS
                }
              >
                {MST[m.st]}
              </span>
            ) : null}
            {late ? (
              <span
                className="stc"
                style={
                  {
                    '--c': '#d9534f',
                  } as CSS
                }
              >
                Data passou
              </span>
            ) : null}
          </div>
          <b
            style={{
              fontSize: '16px',
              cursor: 'pointer',
            }}
            data-act="mopen"
            data-id={m.id}
          >
            {m.t}
          </b>
          <span
            className="meta"
            style={{
              display: 'block',
            }}
          >
            {[m.part ? 'Participantes: ' + m.part : '', m.loc && !/^https:\/\//.test(m.loc) ? m.loc : '']
              .filter(Boolean)
              .join(' · ')}
          </span>
          {m.st === 'agendada' && pa.length ? (
            <ol className="mpa">
              {pa.slice(0, 5).map((p, i) => (
                <li key={chave(p, i)}>{p}</li>
              ))}
              {pa.length > 5 ? <li className="meta">e mais {pa.length - 5}</li> : null}
            </ol>
          ) : null}
          {m.st !== 'agendada' && m.dec ? (
            <p
              className="meta"
              style={{
                margin: '6px 0 0',
              }}
            >
              <b>Decisões:</b> {m.dec.slice(0, 180)}
              {m.dec.length > 180 ? '…' : ''}
            </p>
          ) : null}
          {oa ? (
            <p
              className="meta"
              style={{
                margin: '4px 0 0',
              }}
            >
              {oa} encaminhamento{oa > 1 ? 's' : ''} em aberto
            </p>
          ) : null}
        </div>
        <div className="pab">
          {m.loc && /^https:\/\//.test(m.loc) ? (
            <a className="btn" href={m.loc} target="_blank" rel="noopener">
              Entrar
            </a>
          ) : null}
          <button className="btn" data-act="mopen" data-id={m.id}>
            {m.st === 'agendada' ? 'Abrir' : 'Ver ata'}
          </button>
          {m.st === 'agendada' ? (
            <button className="btn grn" data-act="mdone" data-id={m.id}>
              Registrar ata
            </button>
          ) : null}
        </div>
      </div>
    );
  };
  let body: ReactNode;
  if (tab === 'prox') {
    const by = {};
    prox.forEach((m) => {
      const k = !m.d
        ? 'Sem data'
        : m.d < t
          ? 'Data já passou'
          : m.d === t
            ? 'Hoje'
            : m.d <= wk
              ? 'Próximos 7 dias'
              : 'Mais adiante';
      (by[k] = by[k] || []).push(m);
    });
    body = prox.length ? (
      ['Data já passou', 'Hoje', 'Próximos 7 dias', 'Mais adiante', 'Sem data']
        .filter((k) => by[k])
        .map((k, i) => (
          <Fragment key={chave(k, i)}>
            <p className="sec">
              {k} ({by[k].length})
            </p>
            {by[k].map((x, i) => (
              <Fragment key={chave(x, i)}>{card(x)}</Fragment>
            ))}
          </Fragment>
        ))
    ) : (
      <div className="ovc">
        <p
          className="empty"
          style={{
            fontSize: '14px',
          }}
        >
          Nenhuma reunião agendada. Use “+ Nova reunião” para marcar a próxima.
        </p>
      </div>
    );
  } else if (tab === 'feitas')
    body = feitas.length ? (
      feitas.slice(0, 60).map((x, i) => <Fragment key={chave(x, i)}>{card(x)}</Fragment>)
    ) : (
      <p className="none">Nenhuma reunião registrada ainda.</p>
    );
  else
    body = acts.length ? (
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th />
              <th>Encaminhamento</th>
              <th>Responsável</th>
              <th>Prazo</th>
              <th>Reunião</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {acts.map((a, ix) => (
              <tr key={chave(a, ix)}>
                <td>
                  <Check type="checkbox" data-mact={`${a.m.id}|${a.i}`} aria-label="Concluir" />
                </td>
                <td>{a.t}</td>
                <td>{pName(a.resp) || a.respTxt || '—'}</td>
                <td>
                  <span className={`due ${a.due && a.due < t ? 'late' : ''}`}>{a.due ? dmy(a.due) : '—'}</span>
                </td>
                <td className="t" data-act="mopen" data-id={a.m.id}>
                  {a.m.t}
                  <br />
                  <span className="meta">{a.m.d ? dmy(a.m.d) : ''}</span>
                </td>
                <td>
                  {a.task ? (
                    <button className="btn" data-act="open" data-id={a.task}>
                      Ver demanda
                    </button>
                  ) : (
                    <button className="btn" data-act="m2task" data-id={a.m.id} data-i={a.i}>
                      Virar demanda
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (
      <p className="none">Nenhum encaminhamento em aberto.</p>
    );
  return (
    <div className="ovw sw">
      <div className="ovtop">
        <div>
          <p className="crumb">Marketing OS · Reuniões{S.mco ? ' · ' + coName(S.mco) : ''}</p>
          <h1>Reuniões.</h1>
          <p className="ovsub">{sub}</p>
        </div>
        <div className="ovact">
          <Campo
            type="search"
            id="mq"
            className="spill"
            placeholder="Buscar reunião, pauta, decisão…"
            aria-label="Buscar reuniões"
            value={S.mq || ''}
          />
          <button className="btn pri" data-act="mnew">
            + Nova reunião
          </button>
        </div>
      </div>
      <div className="cochips">
        <button className={S.mco ? '' : 'on'} data-act="mco" data-c="">
          Todas
        </button>
        {S.companies
          .filter((c) => c.active !== false)
          .map((c, i) => (
            <button key={chave(c, i)} className={S.mco === c.id ? 'on' : ''} data-act="mco" data-c={c.id}>
              {c.name}
            </button>
          ))}
      </div>
      <div className="stabs wrap" role="tablist">
        {[
          ['prox', 'Próximas', prox.length],
          ['feitas', 'Realizadas', 0],
          ['acts', 'Encaminhamentos', acts.length],
        ].map(([k, l, n], i) => (
          <button
            key={i}
            role="tab"
            aria-selected={tab === k}
            className={tab === k ? 'on' : ''}
            data-act="mtab"
            data-t={k}
          >
            {l}
            {n ? <>{' '}<span className="bdg">{n}</span></> : null}
          </button>
        ))}
      </div>
      {body}
    </div>
  );
}
