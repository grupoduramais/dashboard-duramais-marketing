import { brl, mi, sum } from '@/lib/util';
import { bars, srcL } from '@/ui/partes';
import { S } from '@/lib/estado';
import { chave } from '@/ui/campos';

const pc = (v: number) => (v >= 0 ? '+' : '') + v.toFixed(1).replace('.', ',') + '%';
const cerca = (v) => (v == null ? '—' : '~' + mi(v));
const editar = (
  <button className="btn" data-act="fated">
    Atualizar dados
  </button>
);
const semDado = (o: string) => (
  <p className="none">— {o} aparece aqui depois de lançado em “Atualizar dados”, a partir da planilha da Diretoria.</p>
);

export function Faturamento() {
  const R = Object.fromEntries(S.rev.map((d) => [d.id, d])),
    M = R.m12,
    A = R.annual,
    P: Record<string, any> = R.plan || {};
  if (!M?.rows?.length && !A?.rows?.length)
    return (
      <>
        <div className="top">
          <h1>Faturamento</h1>
          {S.got.rev ? editar : null}
        </div>
        {S.got.rev ? semDado('O faturamento por empresa') : <p className="none">Carregando dados de faturamento…</p>}
      </>
    );
  const tab = S.rtab || 'm12',
    mt: number[] = (M?.rows || []).map(sum),
    n = mt.length,
    tot = sum(mt),
    last = mt[n - 1],
    prev = mt[n - 2],
    mx = Math.max(...mt, 1);
  const byCo = (M?.cols || [])
    .map((c, i) => ({
      c,
      v: sum(M.rows.map((r) => r[i])),
    }))
    .sort((a, b) => b.v - a.v);
  const yT: number[] = (A?.years || []).map((y, i) => sum(A.rows.map((r) => r.v[i]))),
    ymx = Math.max(...yT, 1),
    ult = yT.length - 1;
  const k = (v, l, c = '') => (
    <div
      className={`kpi ${c || ''}`}
      style={{
        cursor: 'default',
      }}
    >
      <b>{v}</b>
      <span>{l}</span>
    </div>
  );
  const head = (
    <>
      <div className="top">
        <div>
          <p
            className="mute"
            style={{
              margin: '0 0 4px',
            }}
          >
            Uso interno · dados da Diretoria
          </p>
          <h1>
            {n ? (
              <>
                {M.months[n - 1]} {last === mx && n > 1 ? `foi o maior mês dos últimos ${n},` : 'fechou'} com {mi(last)} sem
                a Conpel
              </>
            ) : (
              'Faturamento'
            )}
          </h1>
        </div>
        <div className="ovact">
        {editar}
        <div className="seg">
          {[
            ['m12', '12 meses'],
            ['det', 'Mensal por empresa'],
            ['ano', 'Histórico anual'],
          ].map(([a, b], i) => (
            <button key={i} className={tab === a ? 'on' : ''} data-act="rtab" data-t={a}>
              {b}
            </button>
          ))}
        </div>
        </div>
      </div>
      <div className="kpis">
        {k(n ? mi(tot) : '—', n ? `${n} meses (${M.months[0]} a ${M.months[n - 1]}), sem Conpel` : 'Últimos 12 meses, sem Conpel')}
        {k(
          mi(last),
          n ? M.months[n - 1] + (prev ? ' · ' + pc((last / prev - 1) * 100) + ' sobre ' + M.months[n - 2] : '') : 'Último mês',
          n ? 'ok' : '',
        )}
        {k(
          mi(P.conpel2026),
          'Conpel 2026 estimado' + (P.conpelGrowth != null ? ' · +' + String(P.conpelGrowth).replace('.', ',') + '% sobre 2025' : ''),
        )}
        {k(
          (P.group2026Est != null ? '~' : '') + mi(P.group2026Est),
          'Grupo 2026 estimado' + (P.group2026Plan != null ? ' (previsto ' + mi(P.group2026Plan) + ')' : ''),
        )}
        {k(mi(P.group2027Goal), 'Meta do grupo para 2027')}
      </div>
    </>
  );
  if (tab === 'det')
    return !n ? (
      <>
        {head}
        {semDado('O faturamento mensal')}
      </>
    ) : (
      <>
        {head}
        <div className="card">
          <h2>Faturamento mensal por empresa</h2>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Mês</th>
                  {M.cols.map((c, i) => (
                    <th key={chave(c, i)} className="num">
                      {c}
                    </th>
                  ))}
                  <th className="num">Total</th>
                </tr>
              </thead>
              <tbody>
                {M.rows.map((r, i) => (
                  <tr key={chave(r, i)}>
                    <td>{M.months[i]}</td>
                    {r.map((v, i) => (
                      <td key={chave(v, i)} className="num">
                        {brl(v)}
                      </td>
                    ))}
                    <td className="num">
                      <b>{brl(mt[i])}</b>
                    </td>
                  </tr>
                ))}
                <tr className="tot">
                  <td>Total</td>
                  {M.cols.map((c, i) => (
                    <td key={chave(c, i)} className="num">
                      {brl(sum(M.rows.map((r) => r[i])))}
                    </td>
                  ))}
                  <td className="num">{brl(tot)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          {srcL(M)}
        </div>
      </>
    );
  if (tab === 'ano')
    return !yT.length ? (
      <>
        {head}
        {semDado('O histórico anual')}
      </>
    ) : (
      <>
        {head}
        <div className="grid2">
          <div className="card">
            <h2>Total do grupo por ano</h2>
            {A.years.map((y, i) => (
              <div key={chave(y, i)} className="bar">
                <span>{y}</span>
                <i
                  style={{
                    width: `${(yT[i] / ymx) * 100}%`,
                  }}
                />
                <em>{mi(yT[i])}</em>
              </div>
            ))}
            <p
              className="meta"
              style={{
                margin: '10px 0 0',
              }}
            >
              De {mi(yT[0])} em {A.years[0]} para {mi(yT[ult])} em {A.years[ult]}.
              {yT[ult - 1] ? ` Em ${A.years[ult]}, ${pc((yT[ult] / yT[ult - 1] - 1) * 100)} sobre ${A.years[ult - 1]}.` : ''}
            </p>
          </div>
          <div className="card">
            <h2>{A.years[ult]} por empresa</h2>
            {bars(Object.fromEntries(A.rows.map((r) => [r.co, r.v[ult] || 0])), 'g', (v) =>
              (Math.round(v / 1e5) / 10).toLocaleString('pt-BR') + ' mi',
            )}
          </div>
        </div>
        <div
          className="card"
          style={{
            marginTop: '16px',
          }}
        >
          <h2>Faturamento anual por empresa</h2>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Empresa</th>
                  {A.years.map((y, i) => (
                    <th key={chave(y, i)} className="num">
                      {y}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {A.rows.map((r, i) => (
                  <tr key={chave(r, i)}>
                    <td>{r.co}</td>
                    {r.v.map((v, i) => (
                      <td key={chave(v, i)} className="num">
                        {brl(v)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="tot">
                  <td>Total</td>
                  {yT.map((v, i) => (
                    <td key={chave(v, i)} className="num">
                      {brl(v)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          {srcL(A)}
        </div>
      </>
    );
  if (!n)
    return (
      <>
        {head}
        {semDado('O faturamento dos últimos 12 meses')}
      </>
    );
  return (
    <>
      {head}
      <div className="card">
        <h2>Total mensal do grupo, sem Conpel</h2>
        <div className="vb">
          {mt.map((v, i) => (
            <div key={chave(v, i)} className={v === mx ? 'hi' : ''}>
              <em>{(v / 1e6).toFixed(1).replace('.', ',')}</em>
              <i
                style={{
                  height: `${(v / mx) * 100}%`,
                }}
              />
              {M.months[i]}
            </div>
          ))}
        </div>
        <p
          className="meta"
          style={{
            margin: '10px 0 0',
          }}
        >
          Valores em R$ milhões. Média mensal: {mi(tot / n)}.
        </p>
      </div>
      <div
        className="grid2"
        style={{
          marginTop: '16px',
        }}
      >
        <div className="card">
          <h2>Participação em {n} meses</h2>
          {byCo.map((o, i) => (
            <div key={chave(o, i)} className="bar g">
              <span title={o.c}>{o.c}</span>
              <i
                style={{
                  width: `${(o.v / (byCo[0].v || 1)) * 100}%`,
                }}
              />
              <em>{((o.v / (tot || 1)) * 100).toFixed(1).replace('.', ',')}%</em>
            </div>
          ))}
        </div>
        <div className="card">
          <h2>Conpel e metas</h2>
          <table>
            <tbody>
              {[
                ['Conpel 2025', brl(P.conpel2025)],
                ['Conpel 2026 (estimado)', mi(P.conpel2026)],
                ['Média mensal Conpel 2025 → 2026', mi(P.conpelAvg2025) + ' → ' + mi(P.conpelAvg2026)],
                ['Conpel por mês: previsto x realizado', cerca(P.conpelMonthPlan) + ' x ' + cerca(P.conpelMonthReal)],
                ['Grupo 2026: previsto x estimado', mi(P.group2026Plan) + ' x ' + cerca(P.group2026Est)],
                ['Meta do grupo 2027', mi(P.group2027Goal)],
                ['Meta DuraMais Sousa 2027', P.sousa2027Goal || '—'],
                ['Investimento 2026 x teto 2027', mi(P.invest2026) + ' x ' + mi(P.invest2027)],
              ].map(([a, b], i) => (
                <tr key={i}>
                  <td>{a}</td>
                  <td className="num">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {P.source ? srcL(P) : null}
        </div>
      </div>
      <div
        className="card"
        style={{
          marginTop: '16px',
        }}
      >
        <h2>{n} meses por empresa</h2>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Empresa</th>
                <th className="num">Total {n} meses</th>
                <th className="num">Média mensal</th>
                <th className="num">Participação</th>
              </tr>
            </thead>
            <tbody>
              {byCo.map((o, i) => (
                <tr key={chave(o, i)}>
                  <td>{o.c}</td>
                  <td className="num">{brl(o.v)}</td>
                  <td className="num">{brl(o.v / n)}</td>
                  <td className="num">{((o.v / (tot || 1)) * 100).toFixed(1).replace('.', ',')}%</td>
                </tr>
              ))}
              <tr className="tot">
                <td>Total sem Conpel</td>
                <td className="num">{brl(tot)}</td>
                <td className="num">{brl(tot / n)}</td>
                <td className="num">100%</td>
              </tr>
            </tbody>
          </table>
        </div>
        {srcL(M)}
      </div>
    </>
  );
}
