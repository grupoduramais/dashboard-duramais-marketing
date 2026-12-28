import { KG, REFS, KPIS } from '@/lib/constantes';
import { today, ymLab, ymAdd } from '@/lib/util';
import { kVal, kMeta, kFmt, kStat } from '@/lib/indicadores';
import { S } from '@/lib/estado';
import { chave, Campo } from '@/ui/campos';

export function Relatorios() {
  const ym = S.rym || today().slice(0, 7),
    co = S.rco || '',
    pm = ymAdd(ym, -1);
  const cos = S.companies.filter((c) => c.active !== false);
  const all = KPIS.map((k) => ({
    k,
    v: kVal(k, ym, co),
    p: kVal(k, pm, co),
    m: kMeta(k, co),
  }));
  const withData = all.filter((x) => x.v != null).length,
    autoN = KPIS.filter((k) => k.auto).length;
  const g = S.rg || '';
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
            {KPIS.length} indicadores · {autoN} calculados pelo sistema · {withData} com dado em {ymLab(ym)}
          </p>
          <h1>Relatório de marketing · {ymLab(ym)}</h1>
        </div>
        <div
          style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <button className="btn" data-act="rmon" data-d="-1" aria-label="Mês anterior">
            ‹
          </button>
          <Campo
            type="month"
            id="rym"
            value={ym}
            style={{
              border: '1px solid var(--line)',
              background: 'var(--panel)',
              borderRadius: '8px',
              padding: '6px 8px',
              color: 'var(--ink)',
              font: 'inherit',
              minHeight: '40px',
            }}
          />
          <button className="btn" data-act="rmon" data-d="1" aria-label="Próximo mês">
            ›
          </button>
          <button className="btn pri" data-act="rcopy">
            Copiar resumo
          </button>
        </div>
      </div>
      <div className="cochips">
        <button className={co ? '' : 'on'} data-act="rco" data-c="">
          Grupo (todas)
        </button>
        {cos.map((c, i) => (
          <button key={chave(c, i)} className={co === c.id ? 'on' : ''} data-act="rco" data-c={c.id}>
            {c.name}
          </button>
        ))}
      </div>
      <div className="stabs">
        {[['', 'Todos'], ...KG.map((x) => [x[0], x[1]])].map(([k, l], i) => (
          <button key={i} className={g === k ? 'on' : ''} data-act="rg" data-g={k}>
            {l}
          </button>
        ))}
      </div>
      <p
        className="meta"
        style={{
          margin: '-6px 0 14px',
        }}
      >
        Verde: na meta · amarelo: até 15% da meta · vermelho: abaixo · cinza: sem meta. Indicadores marcados como{' '}
        <b>manual</b> recebem o número do mês ao clicar no cartão. Faturamento da Conpel ainda não está na base mensal.
      </p>
      {KG.filter((x) => !g || x[0] === g).map(([gid, gn, gd], i) => {
        const L = all.filter((x) => x.k.g === gid);
        return (
          <section
            key={i}
            style={{
              marginBottom: '22px',
            }}
          >
            <p
              className="sec"
              style={{
                marginBottom: '2px',
              }}
            >
              {gn}
            </p>
            <p
              className="meta"
              style={{
                margin: '0 0 10px',
              }}
            >
              {gd}
            </p>
            <div className="kgrid">
              {L.map(({ k, v, p, m }, i) => {
                const st = kStat(k, v, m),
                  dv =
                    v != null && p != null && p !== 0 && k.u !== 'pct'
                      ? (v / p - 1) * 100
                      : v != null && p != null && k.u === 'pct'
                        ? v - p
                        : null;
                const up = dv != null && dv !== 0 ? dv > 0 === (k.dir !== 'down') : null;
                return (
                  <button key={i} className={`kc2 ${st}`} data-act="kopen" data-id={k.id}>
                    <span className="kt">{k.n}</span>
                    <span className="kv">{kFmt(v, k.u)}</span>
                    <span className="km">
                      {dv != null && isFinite(dv) ? (
                        <>
                          <span
                            style={{
                              color: up == null ? 'var(--mute)' : up ? 'var(--green)' : 'var(--red)',
                            }}
                          >
                            {dv > 0 ? '▲' : dv < 0 ? '▼' : '='}{' '}
                            {Math.abs(dv).toLocaleString('pt-BR', {
                              maximumFractionDigits: 1,
                            })}
                            {k.u === 'pct' ? ' p.p.' : '%'}
                          </span>{' '}
                          vs {ymLab(pm)}
                        </>
                      ) : (
                        '\u00a0'
                      )}
                    </span>
                    <span className="kf">
                      {m != null ? 'Meta ' + kFmt(m, k.u) + ' · ' : ''}
                      <span className={`tag ${k.auto ? 'au' : 'ma'}`}>{k.auto ? 'automático' : 'manual'}</span> ·{' '}
                      {k.a === 'Manual' ? 'Manual GDM' : k.a}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
      <details
        className="card"
        style={{
          marginTop: '8px',
        }}
      >
        <summary
          style={{
            cursor: 'pointer',
            fontWeight: '600',
          }}
        >
          Referências dos indicadores
        </summary>
        <ul
          className="clean"
          style={{
            marginTop: '8px',
          }}
        >
          {Object.values(REFS).map((r, i) => (
            <li key={chave(r, i)}>{r}</li>
          ))}
        </ul>
      </details>
    </>
  );
}
