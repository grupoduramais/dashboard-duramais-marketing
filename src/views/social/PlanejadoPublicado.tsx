import { Fragment } from 'react';
import { SST } from '@/lib/constantes';
import { today, dmy, dayDiff, TZ } from '@/lib/util';
import { coName, openPlans, freePosts, matches } from '@/lib/seletores';
import { S } from '@/lib/estado';
import { chave, Select } from '@/ui/campos';

export function PlanejadoPublicado() {
  const t = today(),
    ms = matches().filter((m) => !S.sco || m.pl.co === S.sco),
    sugP = new Set(ms.map((m) => m.pl.id)),
    sugQ = new Set(ms.map((m) => m.po.id));
  const linked = S.social
    .filter((x) => x.igId && x.src !== 'meta' && (!S.sco || x.co === S.sco))
    .sort((a, b) => ((b.pub || '') < (a.pub || '') ? -1 : 1));
  const offPlan = freePosts()
    .filter((x) => !sugQ.has(x.id) && (!S.sco || x.co === S.sco) && x.pub && dayDiff(x.pub, t) <= 45)
    .sort((a, b) => ((b.pub || '') < (a.pub || '') ? -1 : 1));
  const missed = openPlans()
    .filter((x) => !sugP.has(x.id) && (!S.sco || x.co === S.sco) && x.plan && x.plan < t)
    .sort((a, b) => (a.plan < b.plan ? -1 : 1));
  const ym = t.slice(0, 7),
    planM = S.social.filter((x) => x.src !== 'meta' && (x.plan || '').startsWith(ym) && (!S.sco || x.co === S.sco)),
    doneM = planM.filter((x) => x.st === 'pub');
  const row = (x, extra) => (
    <div className="ed">
      <div
        style={{
          flex: '1',
          minWidth: '220px',
          cursor: 'pointer',
        }}
        data-act="sopen"
        data-id={x.id}
      >
        <b
          style={{
            fontWeight: '500',
          }}
        >
          {x.t}
        </b>
        <span
          className="meta"
          style={{
            display: 'block',
          }}
        >
          {coName(x.co) || 'Sem empresa'}
          {x.fo ? ' · ' + x.fo : ''}
          {x.plan ? ' · planejado ' + dmy(x.plan) : ''}
          {x.pub ? ' · publicado ' + dmy(x.pub) : ''}
          {x.likes != null ? ` · ♥ ${x.likes} · 💬 ${x.comments || 0}` : ''}
        </span>
      </div>
      {extra || ''}
    </div>
  );
  return (
    <>
      <div className="kpis">
        <div className="kpi">
          <b>{planM.length ? Math.round((doneM.length / planM.length) * 100) + '%' : '—'}</b>
          <span>
            Aderência ao planejamento no mês ({doneM.length} de {planM.length})
          </span>
        </div>
        <div className="kpi">
          <b>{ms.length}</b>
          <span>Ligações para confirmar</span>
        </div>
        <div className="kpi">
          <b
            style={{
              color: missed.length ? 'var(--red)' : 'var(--green)',
            }}
          >
            {missed.length}
          </b>
          <span>Planejados com data vencida e sem postagem</span>
        </div>
        <div className="kpi">
          <b>{offPlan.length}</b>
          <span>Postados fora do planejamento (45 dias)</span>
        </div>
      </div>
      <p
        className="meta"
        style={{
          margin: '-6px 0 14px',
        }}
      >
        {S.igWatching
          ? `Instagram em tempo real: relido a cada 3 minutos enquanto o sistema está aberto${
              S.igLive
                ? ' · última leitura ' +
                  new Date(S.igLive).toLocaleTimeString('pt-BR', {
                    timeZone: TZ,
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : ''
            }.`
          : 'A leitura do Instagram está desligada: ela começa quando houver um perfil com o ID do Instagram e o acesso ao Meta configurado.'}{' '}
        Ligações com texto e data muito próximos são feitas sozinhas; as demais esperam sua confirmação. Nada é alterado
        no Notion.
      </p>
      <p className="sec">Confirmar ligação: planejado no Notion × postado no Instagram</p>
      {ms.length ? (
        <div className="list">
          {ms.map((m, i) => (
            <div
              key={chave(m, i)}
              className="ed"
              style={{
                alignItems: 'stretch',
              }}
            >
              <div
                style={{
                  flex: '1',
                  minWidth: '220px',
                }}
              >
                <span className="meta">Planejado{m.pl.plan ? ' para ' + dmy(m.pl.plan) : ''}</span>
                <b
                  style={{
                    display: 'block',
                    fontWeight: '500',
                    cursor: 'pointer',
                  }}
                  data-act="sopen"
                  data-id={m.pl.id}
                >
                  {m.pl.t}
                </b>
                <span className="meta">
                  {coName(m.pl.co)} · {SST[m.pl.st]}
                </span>
              </div>
              <div
                style={{
                  flex: '1',
                  minWidth: '220px',
                }}
              >
                <span className="meta">
                  Postado em {dmy(m.po.pub)} · {m.po.fo || ''}
                </span>
                <b
                  style={{
                    display: 'block',
                    fontWeight: '500',
                  }}
                >
                  {m.po.t}
                </b>
                <span className="meta">
                  ♥ {m.po.likes ?? '—'} · 💬 {m.po.comments ?? '—'}
                  {m.po.link ? (
                    <>
                      {' '}
                      ·{' '}
                      <a
                        href={m.po.link}
                        target="_blank"
                        rel="noopener"
                        style={{
                          color: 'var(--navy)',
                        }}
                      >
                        ver post
                      </a>
                    </>
                  ) : null}
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  justifyContent: 'center',
                }}
              >
                <span className="meta">{Math.round(m.s * 100)}% de semelhança</span>
                <button className="btn grn" data-act="mlink" data-a={m.pl.id} data-b={m.po.id}>
                  É este
                </button>
                <button className="btn" data-act="mrej" data-a={m.pl.id} data-b={m.po.id}>
                  Não é
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="none">Nenhuma ligação pendente.</p>
      )}
      <p className="sec">Planejado com data vencida e ainda sem postagem</p>
      {missed.length ? (
        <div className="list">
          {missed.map((x, i) => (
            <Fragment key={chave(x, i)}>
              {row(
                x,
                <button className="btn" data-act="smove" data-id={x.id} data-st="espera">
                  Pôr em espera
                </button>,
              )}
            </Fragment>
          ))}
        </div>
      ) : (
        <p className="none">Tudo que venceu já foi postado.</p>
      )}
      <p className="sec">Postado fora do planejamento</p>
      {offPlan.length ? (
        <div className="list">
          {offPlan.map((x, i) => (
            <Fragment key={chave(x, i)}>
              {row(
                x,
                <Select
                  data-plink={x.id}
                  aria-label="Ligar a um planejado"
                  style={{
                    maxWidth: '260px',
                    border: '1px solid var(--line)',
                    background: 'var(--bg)',
                    borderRadius: '8px',
                    padding: '6px',
                    color: 'var(--ink)',
                  }}
                >
                  <option value="">Ligar a um planejado…</option>
                  {openPlans()
                    .filter((pl) => pl.co === x.co)
                    .map((pl, i) => (
                      <option key={chave(pl, i)} value={pl.id}>
                        {(pl.plan ? dmy(pl.plan) + ' · ' : '') + pl.t.slice(0, 60)}
                      </option>
                    ))}
                </Select>,
              )}
            </Fragment>
          ))}
        </div>
      ) : (
        <p className="none">Nada postado fora do planejamento.</p>
      )}
      <p className="sec">Ligados (planejado e publicado)</p>
      {linked.length ? (
        <div className="list">
          {linked.slice(0, 40).map((x, i) => (
            <Fragment key={chave(x, i)}>
              {row(
                x,
                <>
                  <span className="meta">{x.matchedAuto ? 'ligado automaticamente' : 'confirmado'}</span>
                  <button className="btn" data-act="munlink" data-id={x.id}>
                    Desfazer
                  </button>
                </>,
              )}
            </Fragment>
          ))}
        </div>
      ) : (
        <p className="none">Nenhum ainda.</p>
      )}
    </>
  );
}
