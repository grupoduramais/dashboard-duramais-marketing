import { Fragment } from 'react';
import { SST, SSC, SCOPE } from '@/lib/constantes';
import { today, addD, dmy, TZ } from '@/lib/util';
import { coName, pName, sF, sQ, sDate } from '@/lib/seletores';
import { boards } from '@/ui/partes';
import { chave, type CSS, Select, Campo, Check } from '@/ui/campos';

export function Aprovacao() {
  const it = sQ(sF().filter((x) => x.st === 'rev')).sort((a, b) => ((sDate(a) || '9') < (sDate(b) || '9') ? -1 : 1)),
    rec = sF().filter(
      (x) =>
        ['aprov', 'agend'].includes(x.st) &&
        (x.hist || []).some((h) => h.a === 'aprovou' && h.at.slice(0, 10) >= addD(today(), -14)),
    );
  const one = (x) => {
    const cs = x.comms || [],
      na = (x.arts || []).length;
    return (
      <div className="ovc apr">
        <div className="ovh">
          <div>
            <span
              style={{
                fontSize: '19px',
                fontWeight: '600',
                color: 'var(--navy)',
              }}
            >
              {x.t}
            </span>
            <span
              className="meta"
              style={{
                display: 'block',
              }}
            >
              {coName(x.co) || 'Sem empresa'}
              {x.fo ? ' · ' + x.fo : ''}
              {sDate(x) ? ' · ' + dmy(sDate(x)) : ''}
              {x.resp ? ' · ' + pName(x.resp) : ''}
              {x.pil ? ' · ' + x.pil : ''}
            </span>
          </div>
          <button className="lk" data-act="sopen" data-id={x.id}>
            Abrir →
          </button>
        </div>
        {boards(x)}
        <div
          className="grid2"
          style={{
            gap: '12px',
            marginTop: '12px',
          }}
        >
          <div>
            <p
              className="sec"
              style={{
                marginTop: '0',
              }}
            >
              Legenda
            </p>
            {x.leg ? (
              <>
                <p className="txt">{x.leg}</p>
                <button className="btn" data-act="scopy" data-id={x.id}>
                  Copiar legenda
                </button>
              </>
            ) : (
              <p className="empty">Sem legenda ainda.</p>
            )}
            {x.rot ? (
              <>
                <p className="sec">Roteiro</p>
                <p className="txt">{x.rot}</p>
              </>
            ) : null}
          </div>
          <div>
            <p
              className="sec"
              style={{
                marginTop: '0',
              }}
            >
              Ajustes pedidos ({cs.filter((c) => !c.done).length} em aberto)
            </p>
            {cs.length ? (
              cs.map((c, i) => (
                <label key={chave(c, i)} className={`cm ${c.done ? 'done' : ''}`}>
                  <Check type="checkbox" data-cres={`${x.id}|${i}`} checked={!!c.done} />
                  <span>
                    <b>
                      {c.scope || 'Geral'}
                      {c.n ? ' · prancha ' + c.n : ''}
                    </b>{' '}
                    {c.text}
                    <br />
                    <span className="meta">
                      {c.by || ''} · {c.at ? dmy(c.at.slice(0, 10)) : ''}
                    </span>
                  </span>
                </label>
              ))
            ) : (
              <p className="empty">Nenhum ajuste registrado.</p>
            )}
            <div className="cadd">
              <Select id={`cs_${x.id}`} aria-label="Escopo">
                {SCOPE.map((s, i) => (
                  <option key={chave(s, i)}>{s}</option>
                ))}
              </Select>
              {na ? (
                <Select id={`cn_${x.id}`} aria-label="Prancha">
                  <option value="">Todas</option>
                  {[...Array(na)].map((_, i) => (
                    <option key={i} value={i + 1}>
                      Prancha {i + 1}
                    </option>
                  ))}
                </Select>
              ) : null}
              <Campo id={`ct_${x.id}`} placeholder="Descreva o ajuste" />
              <button className="btn" data-act="cadd" data-id={x.id}>
                Adicionar
              </button>
            </div>
            {(x.hist || []).length ? (
              <>
                <p className="sec">Histórico</p>
                {(x.hist || [])
                  .slice(-5)
                  .reverse()
                  .map((h, i) => (
                    <p
                      key={chave(h, i)}
                      className="meta"
                      style={{
                        margin: '0 0 3px',
                      }}
                    >
                      {h.at
                        ? dmy(h.at.slice(0, 10)) +
                          ' ' +
                          new Date(h.at).toLocaleTimeString('pt-BR', {
                            timeZone: TZ,
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : ''}{' '}
                      · {h.by || ''} {h.a}
                    </p>
                  ))}
              </>
            ) : null}
          </div>
        </div>
        <div className="apb">
          <button className="btn grn" data-act="sappr" data-id={x.id}>
            Aprovar
          </button>
          <button className="btn dng" data-act="srepr" data-id={x.id}>
            Reprovar e voltar para produção
          </button>
          <span className="meta">Aprovar envia para Programar posts. Nada é publicado automaticamente.</span>
        </div>
      </div>
    );
  };
  return (
    <>
      {it.length ? (
        it.map((x, i) => <Fragment key={chave(x, i)}>{one(x)}</Fragment>)
      ) : (
        <div className="ovc">
          <p
            className="empty"
            style={{
              fontSize: '14px',
            }}
          >
            Nada aguardando aprovação. Quando um conteúdo for para “Em aprovação”, ele aparece aqui com as pranchas, a
            legenda e os ajustes.
          </p>
        </div>
      )}
      {rec.length ? (
        <>
          <p className="sec">Aprovados nos últimos 14 dias</p>
          <div className="list">
            {rec.map((x, i) => (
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
