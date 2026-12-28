import { Fragment } from 'react';
import { CST, MES, SST, SSC } from '@/lib/constantes';
import { dmy } from '@/lib/util';
import { coName, sDate, calF, equipeCal } from '@/lib/seletores';
import { coOpts, calCard } from '@/ui/partes';
import { S } from '@/lib/estado';
import { chave, ou, Select, Check } from '@/ui/campos';

export function Calendario() {
  const f = S.cf || {},
    a = calF(),
    tys = [...new Set(S.cal.flatMap((c) => c.ty || []))].sort();
  const fases = (S.projects.find((p) => p.id === 'calendario')?.texts as any)?.fases;
  const phases = [
    ['Consolidar', 'Jan a Abr', fases?.Consolidar],
    ['Novo ciclo', 'Mai a Ago', fases?.['Novo ciclo']],
    ['Colher', 'Set a Dez', fases?.Colher],
  ];
  return (
    <>
      <div className="top">
        <div>
          <p
            className="mute"
            style={{
              margin: '0 0 4px',
            }}
          >
            Plano anual · {S.cal.length} ações
          </p>
          <h1>Calendário de Marketing 2027</h1>
        </div>
        <button className="btn pri" data-act="calnova">
          + Nova ação
        </button>
      </div>
      {S.cal.length && S.cal.every((c) => (c.st || CST[0]) === CST[0]) ? (
        <div className="banner">
          Todas as ações estão como <b>Aguardando planejamento estratégico</b> até a Diretoria aprovar o plano de 2027.
        </div>
      ) : null}
      <div className="kpis">
        {phases.map(([p, m, d], i) => (
          <button key={i} className="kpi" data-act="calph" data-p={p}>
            <b>{S.cal.filter((c) => c.ph === p).length}</b>
            <span>
              <strong>{p}</strong> · {m}
              <br />
              {d}
            </span>
          </button>
        ))}
        <button className="kpi" data-act="calap">
          <b>{S.cal.filter((c) => c.ap).length}</b>
          <span>Precisam de aprovação da Diretoria</span>
        </button>
      </div>
      <div className="bar2">
        <Select data-cf="co" aria-label="Empresa">
          {coOpts(f.co, 'Todas as empresas')}
        </Select>
        <Select data-cf="ty" aria-label="Tipo">
          <option value="">Todos os tipos</option>
          {tys.map((t, i) => (
            <option key={chave(t, i)} selected={f.ty === t}>
              {t}
            </option>
          ))}
        </Select>
        <Select data-cf="ph" aria-label="Fase">
          <option value="">Todas as fases</option>
          {phases.map(([p], i) => (
            <option key={i} selected={f.ph === p}>
              {p}
            </option>
          ))}
        </Select>
        <label className="meta">
          <Check type="checkbox" data-cf="ap" checked={!!f.ap} /> Só pauta da Diretoria
        </label>
        <span className="meta">{a.length} ações</span>
      </div>
      <div className="board">
        {MES.map((m, i) => {
          const c = a.filter((x) => x.m === i + 1),
            mk = '2027-' + String(i + 1).padStart(2, '0'),
            sc = S.social.filter(
              (x) =>
                x.src !== 'meta' &&
                !x.matchedTo &&
                x.st !== 'espera' &&
                sDate(x).startsWith(mk) &&
                (!f.co || x.co === f.co),
            );
          return (
            <div key={chave(m, i)} className="col">
              <h3>
                {m}
                <span className="mute">{c.length}</span>
              </h3>
              {ou(c.map((x, i) => <Fragment key={chave(x, i)}>{calCard(x)}</Fragment>)) || (
                <p className="none">Nada.</p>
              )}
              {sc.length ? (
                <>
                  <p
                    className="meta"
                    style={{
                      margin: '8px 2px 4px',
                    }}
                  >
                    Conteúdos ({sc.length})
                  </p>
                  {sc
                    .sort((p, q) => (sDate(p) < sDate(q) ? -1 : 1))
                    .map((x, i) => (
                      <div
                        key={chave(x, i)}
                        className="kc"
                        data-act="sopen"
                        data-id={x.id}
                        style={{
                          cursor: 'pointer',
                          borderLeft: `3px solid ${SSC[x.st]}`,
                        }}
                      >
                        <b>{x.t}</b>
                        <div className="ft">
                          <span className="due">{dmy(sDate(x))}</span>
                          <span className="meta">
                            {SST[x.st]} · {coName(x.co)}
                          </span>
                        </div>
                      </div>
                    ))}
                </>
              ) : null}
            </div>
          );
        })}
      </div>
      <p className="meta">
        Siglas de equipe vindas do Notion:{' '}
        {Object.entries(equipeCal())
          .map(([k, v]) => k + ' ' + v)
          .join(' · ')}
        . A equipe atual de marketing é Júlio e Eduarda; ajuste os responsáveis ao transformar uma ação em
        demanda.
      </p>
    </>
  );
}
