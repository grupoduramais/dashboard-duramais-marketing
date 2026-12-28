import { Fragment } from 'react';
import { COC } from '@/lib/constantes';
import { dmy } from '@/lib/util';
import { coName, sF, sQ, sDate, thumbOf } from '@/lib/seletores';
import { chave, type CSS, Campo } from '@/ui/campos';


export function Programar() {
  const all = sQ(sF()),
    para = all.filter((x) => x.st === 'aprov'),
    prog = all.filter((x) => x.st === 'agend' && !x.igSched),
    ag = all.filter((x) => x.st === 'agend' && x.igSched);
  const ok = (b, l) => (
    <span className={`rd ${b ? 'ok' : ''}`}>
      {b ? '✓' : '✗'} {l}
    </span>
  );
  const one = (x) => {
    const th = thumbOf(x),
      na = (x.arts || []).length,
      sd = (x.sched || '').slice(0, 10) || x.plan || '',
      sh = (x.sched || '').slice(11, 16) || '';
    return (
      <div className="pgc">
        <div
          className="pgt"
          style={
            {
              '--fc': COC[x.co] || '#2a397b',
            } as CSS
          }
        >
          {th ? <img src={th} alt="" loading="lazy" /> : <span>{x.fo || ''}</span>}
        </div>
        <div className="pgb">
          <b
            data-act="sopen"
            data-id={x.id}
            style={{
              cursor: 'pointer',
            }}
          >
            {x.t}
          </b>
          <span className="meta">
            {coName(x.co)}
            {x.fo ? ' · ' + x.fo : ''}
            {x.st === 'agend'
              ? ' · ' +
                (x.igSched ? 'agendado no Instagram' : 'programado aqui') +
                (x.sched ? ' para ' + dmy(x.sched.slice(0, 10)) + ' ' + x.sched.slice(11, 16) : '')
              : ''}
          </span>
          <div className="rds">
            {ok(na || thumbOf(x), na ? na + ' arte' + (na > 1 ? 's' : '') : 'artes')}
            {ok(!!x.leg, 'legenda')}
            {ok(!!x.sched, 'dia e hora')}
          </div>
          <div className="pgf">
            <Campo type="date" id={`pd_${x.id}`} value={sd} aria-label="Dia" />
            <Campo type="time" id={`ph_${x.id}`} value={sh} aria-label="Hora" />
            <button className="btn pri" data-act="sprog" data-id={x.id}>
              {x.st === 'agend' ? 'Reprogramar' : 'Programar'}
            </button>
          </div>
          <div className="pgf">
            {na ? (
              (x.arts || []).map((r, i) => (
                <button key={chave(r, i)} className="btn" data-act="sdl" data-id={x.id} data-i={i}>
                  Baixar {na > 1 ? 'arte ' + (i + 1) : 'arte'}
                </button>
              ))
            ) : null}
            <button className="btn" data-act="scopy" data-id={x.id} disabled={!x.leg}>
              Copiar legenda
            </button>
            {x.st === 'agend' ? (
              <>
                <button className={`btn ${x.igSched ? '' : 'grn'}`} data-act="sigs" data-id={x.id}>
                  {x.igSched ? 'Desmarcar agendamento' : 'Já agendei no Instagram'}
                </button>
                <button className="btn" data-act="smove" data-id={x.id} data-st="pub">
                  Marcar como postado
                </button>
              </>
            ) : null}
          </div>
        </div>
      </div>
    );
  };
  const sec = (l, a, e) => (
    <>
      <p className="sec">
        {l} ({a.length})
      </p>
      {a.length ? (
        <div className="pgg">
          {a
            .sort((p, q) => ((sDate(p) || '9') < (sDate(q) || '9') ? -1 : 1))
            .map((x, i) => (
              <Fragment key={chave(x, i)}>{one(x)}</Fragment>
            ))}
        </div>
      ) : (
        <p className="none">{e}</p>
      )}
    </>
  );
  return (
    <>
      <div className="kpis k3">
        <div className="kpi">
          <b>{para.length}</b>
          <span>Para programar</span>
        </div>
        <div className="kpi">
          <b>{prog.length}</b>
          <span>Programados aqui</span>
        </div>
        <div className="kpi">
          <b>{ag.length}</b>
          <span>Agendados no Instagram</span>
        </div>
      </div>
      <div className="banner">
        Programar organiza dia e hora no sistema e na prévia do feed. A publicação continua sendo feita por você no
        Instagram ou no Meta Business Suite; o sistema não publica nada sozinho. Quando o post for ao ar, ele é
        reconhecido pela leitura do Instagram e ligado a este conteúdo.
      </div>
      {sec('Para programar', para, 'Nenhum conteúdo aprovado esperando data.')}
      {sec('Programados aqui', prog, 'Nada programado.')}
      {sec('Agendados no Instagram', ag, 'Nada marcado como agendado no Instagram.')}
    </>
  );
}
