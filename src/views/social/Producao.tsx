import { Fragment } from 'react';
import { SST, SSC, KCOL } from '@/lib/constantes';
import { today, addD, dmy } from '@/lib/util';
import { coName, sF, sQ, sDate } from '@/lib/seletores';
import { pCard } from '@/ui/partes';
import { S } from '@/lib/estado';
import { chave, type CSS } from '@/ui/campos';

export function Producao() {
  const t = today(),
    all = sQ(sF()),
    mode = S.pmode || 'kanban';
  const tg = (
    <div className="pchips">
      <button className={mode === 'kanban' ? 'on' : ''} data-act="pmode" data-k="kanban">
        Quadro
      </button>
      <button className={mode === 'crono' ? 'on' : ''} data-act="pmode" data-k="crono">
        Cronograma
      </button>
    </div>
  );
  if (mode === 'crono') {
    const fr = addD(t, -7),
      to = addD(t, 45),
      it = all
        .filter((x) => !x.matchedTo && x.st !== 'espera' && sDate(x) && sDate(x) >= fr && sDate(x) <= to)
        .sort((a, b) => (sDate(a) < sDate(b) ? -1 : 1)),
      nd = all.filter((x) => !x.matchedTo && ['prod', 'rev', 'aprov'].includes(x.st) && !sDate(x));
    const by = {};
    it.forEach((x) => {
      (by[sDate(x)] = by[sDate(x)] || []).push(x);
    });
    return (
      <>
        {tg}
        <p className="meta">
          De {dmy(fr)} a {dmy(to)}: o que está planejado, programado e postado. Mudar a etapa ou a data de um conteúdo
          atualiza aqui, no calendário da Visão geral e na prévia do feed.
        </p>
        {Object.keys(by).length ? (
          Object.entries<any[]>(by).map(([d, a], i) => (
            <div key={i} className="crd">
              <div className={`crdd ${d === t ? 'tod' : ''}`}>
                <b>{dmy(d)}</b>
                <span>
                  {new Date(d + 'T12:00:00Z').toLocaleDateString('pt-BR', {
                    weekday: 'short',
                    timeZone: 'UTC',
                  })}
                </span>
              </div>
              <div
                style={{
                  flex: '1',
                  display: 'grid',
                  gap: '6px',
                }}
              >
                {a.map((x, i) => (
                  <div
                    key={chave(x, i)}
                    className="ed"
                    data-act="sopen"
                    data-id={x.id}
                    style={{
                      cursor: 'pointer',
                    }}
                  >
                    <span
                      className="stc"
                      style={
                        {
                          '--c': SSC[x.st],
                        } as CSS
                      }
                    >
                      {SST[x.st]}
                    </span>
                    <b
                      style={{
                        fontWeight: '500',
                        flex: '1',
                      }}
                    >
                      {x.t}
                    </b>
                    <span className="meta">
                      {coName(x.co)}
                      {x.fo ? ' · ' + x.fo : ''}
                      {x.sched && x.st === 'agend' ? ' · ' + x.sched.slice(11, 16) : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <p className="none">Nada com data nesse intervalo.</p>
        )}
        {nd.length ? (
          <>
            <p className="sec">Em andamento sem data ({nd.length})</p>
            <div className="list">
              {nd.map((x, i) => (
                <div
                  key={chave(x, i)}
                  className="ed"
                  data-act="sopen"
                  data-id={x.id}
                  style={{
                    cursor: 'pointer',
                  }}
                >
                  <span
                    className="stc"
                    style={
                      {
                        '--c': SSC[x.st],
                      } as CSS
                    }
                  >
                    {SST[x.st]}
                  </span>
                  <b
                    style={{
                      fontWeight: '500',
                      flex: '1',
                    }}
                  >
                    {x.t}
                  </b>
                  <span className="meta">{coName(x.co)}</span>
                </div>
              ))}
            </div>
          </>
        ) : null}
      </>
    );
  }
  const wait = all.filter((x) => x.st === 'espera');
  const colItems = (k) =>
    all
      .filter(
        (x) =>
          !x.matchedTo &&
          (k === 'aprov' ? ['aprov', 'agend'].includes(x.st) : x.st === k) &&
          (k !== 'pub' || (x.pub || '') >= addD(t, -30)),
      )
      .sort((a, b) =>
        k === 'pub' ? ((b.pub || '') < (a.pub || '') ? -1 : 1) : (sDate(a) || '9') < (sDate(b) || '9') ? -1 : 1,
      );
  return (
    <>
      {tg}
      <div className="board sboard">
        {KCOL.map(([k, l], i) => {
          const c = colItems(k);
          return (
            <div
              key={i}
              className="col"
              data-scol={k}
              style={
                {
                  '--cc': SSC[k],
                } as CSS
              }
            >
              <h3>
                <span className="sp">{l}</span>
                <span className="mute">{c.length}</span>
              </h3>
              <div className="cards">
                {c.slice(0, k === 'pub' ? 30 : 200).map((x, i) => (
                  <Fragment key={chave(x, i)}>{pCard(x)}</Fragment>
                ))}
              </div>
              {k !== 'pub' ? (
                <button className="addc" data-act="snew" data-st={k}>
                  + Novo conteúdo
                </button>
              ) : (
                <p
                  className="meta"
                  style={{
                    margin: '6px 4px',
                  }}
                >
                  Últimos 30 dias
                </p>
              )}
            </div>
          );
        })}
      </div>
      {wait.length ? (
        <>
          <p className="sec">Em espera ({wait.length})</p>
          <div className="list">
            {wait.map((x, i) => (
              <div key={chave(x, i)} className="ed">
                <b
                  style={{
                    fontWeight: '500',
                    flex: '1',
                    cursor: 'pointer',
                  }}
                  data-act="sopen"
                  data-id={x.id}
                >
                  {x.t}
                </b>
                <span className="meta">{coName(x.co)}</span>
                <button className="btn" data-act="smove" data-id={x.id} data-st="prod">
                  Retomar
                </button>
              </div>
            ))}
          </div>
        </>
      ) : null}
      <p className="src">
        Arraste os cards entre as colunas ou use “Avançar →”. Programados ficam na coluna Aprovados com a etiqueta azul.
        Postados mostra os últimos 30 dias; o histórico completo está em Mais vistos.
      </p>
    </>
  );
}
