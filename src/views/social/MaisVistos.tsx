import { Fragment } from 'react';
import { COC } from '@/lib/constantes';
import { dmy, nfmt } from '@/lib/util';
import { coName, thumbOf, hrOf, inter, sPer, sScope, pubsIn, folScope } from '@/lib/seletores';
import { scopeBar } from '@/views/social/VisaoRede';
import { S } from '@/lib/estado';
import { chave, type CSS, Campo } from '@/ui/campos';

export function MaisVistos() {
  const sc = sScope(),
    P = sPer(),
    cur = pubsIn(P.a, P.b, sc),
    hasV = cur.some((x) => x.views != null),
    key = S.srank || (hasV ? 'views' : 'eng');
  const val = (x) => (key === 'eng' ? inter(x) : x[key] == null ? -1 : +x[key]);
  const rk = cur
      .slice()
      .sort((a, b) => val(b) - val(a) || (b.pub < a.pub ? -1 : 1))
      .slice(0, 40),
    ed = !!S.medit;
  const inp = (x, f) => (
    <Campo
      className="mx"
      type="number"
      min="0"
      inputMode="numeric"
      data-mx={`${x.id}|${f}`}
      value={x[f] ?? ''}
      aria-label={f}
    />
  );
  const rows = rk.map((x, i) => {
    const th = thumbOf(x);
    return (
      <tr key={chave(x, i)}>
        <td className="num">
          <b>{i + 1}</b>
        </td>
        <td>
          <div
            className="rth"
            style={
              {
                '--fc': COC[x.co] || '#2a397b',
              } as CSS
            }
          >
            {th ? <img src={th} alt="" loading="lazy" /> : null}
          </div>
        </td>
        <td className="t" data-act="sopen" data-id={x.id}>
          {x.t}
          {x.link && /^https:\/\//.test(x.link) ? (
            <>
              {' '}
              <a
              href={x.link}
              target="_blank"
              rel="noopener"
              className="meta"
              style={{
                color: 'var(--navy)',
              }}
            >
              ver post
            </a>
            </>
          ) : null}
        </td>
        <td>{x.fo || ''}</td>
        <td>
          {coName(x.co)}
          {x.pil ? (
            <>
              <br />
              <span className="meta">{x.pil}</span>
            </>
          ) : null}
        </td>
        <td>
          {dmy(x.pub)}/{x.pub.slice(2, 4)}
        </td>
        <td className="num">{ed ? inp(x, 'views') : nfmt(x.views)}</td>
        <td className="num">{ed ? inp(x, 'reach') : nfmt(x.reach)}</td>
        <td className="num">
          {nfmt(inter(x))}
          {ed ? (
            <div className="mx2">
              {inp(x, 'shares')}
              {inp(x, 'saves')}
            </div>
          ) : null}
        </td>
      </tr>
    );
  });
  const hrs = (a) => {
    const k = a.map((x) => [hrOf(x), x]).filter((z) => z[0] != null),
      c = [...Array(24)].map(() => ({
        n: 0,
        i: 0,
      }));
    k.forEach(([h, x]) => {
      c[h].n++;
      c[h].i += inter(x);
    });
    return {
      c,
      k: k.length,
      tot: a.length,
    };
  };
  const hBox = (title, a, emptyMsg) => {
    const r = hrs(a);
    if (!r.k)
      return (
        <div className="ovc">
          <div className="ovh">
            <span>{title}</span>
          </div>
          <p className="empty">{emptyMsg}</p>
        </div>
      );
    const mx = Math.max(...r.c.map((z) => (z.n ? z.i / z.n : 0)), 1),
      best = r.c.map((z, h) => [h, z.n ? z.i / z.n : 0]).sort((a, b) => b[1] - a[1])[0];
    return (
      <div className="ovc">
        <div className="ovh">
          <span>{title}</span>
          <span className="meta">
            {r.k} de {r.tot} com horário
          </span>
        </div>
        <div className="hbars">
          {r.c.map((z, h) => (
            <i
              key={chave(z, h)}
              title={`${h}h: ${z.n} post(s), média ${nfmt(z.n ? z.i / z.n : 0)} interações`}
              className={`${z.n ? '' : 'z'} ${best[1] && h === best[0] ? 'best' : ''}`}
              style={{
                height: `${z.n ? Math.max(8, (z.i / z.n / mx) * 100) : 3}%`,
              }}
            />
          ))}
        </div>
        <div className="axis">
          <span>0h</span>
          <span>6h</span>
          <span>12h</span>
          <span>18h</span>
          <span>23h</span>
        </div>
        <p className="empty">
          Altura: média de interações por post publicado naquela hora.
          {best[1] ? ` Melhor resposta até agora: ${best[0]}h.` : ''}
        </p>
      </div>
    );
  };
  const profs = folScope(sc),
    act = profs.filter((p) => p.activeHours),
    demo = profs.filter((p) => p.demo && (p.demo.age || p.demo.gender || p.demo.city));
  const dBars = (txt) =>
    String(txt || '')
      .split('\n')
      .map((l) => l.split(':'))
      .filter((z) => z.length > 1 && !isNaN(parseFloat(z[1])))
      .map(([k, v], i) => (
        <div key={i} className="bar">
          <span title={k.trim()}>{k.trim()}</span>
          <i
            style={{
              width: `${Math.min(100, parseFloat(v))}%`,
            }}
          />
          <em>{String(parseFloat(v)).replace('.', ',')}%</em>
        </div>
      ));
  return (
    <>
      {scopeBar()}
      <div
        className="ovh"
        style={{
          marginTop: '4px',
        }}
      >
        <span
          style={{
            fontSize: '22px',
          }}
        >
          Conteúdos mais vistos.
        </span>
        <div
          className="pchips"
          style={{
            margin: '0',
          }}
        >
          {[
            ['views', 'Visualizações'],
            ['reach', 'Alcance'],
            ['eng', 'Interações'],
          ].map(([k, l], i) => (
            <button key={i} className={key === k ? 'on' : ''} data-act="srank" data-k={k}>
              {l}
            </button>
          ))}
          <button className={ed ? 'on' : ''} data-act="medit">
            {ed ? 'Concluir lançamento' : 'Lançar métricas'}
          </button>
        </div>
      </div>
      {rk.length ? (
        <div className="scroll">
          <table className="rtab">
            <thead>
              <tr>
                <th>#</th>
                <th />
                <th>Conteúdo</th>
                <th>Formato</th>
                <th>Empresa / área</th>
                <th>Data</th>
                <th className="num">Visualizações</th>
                <th className="num">Alcance</th>
                <th className="num">
                  Interações
                  {ed ? (
                    <>
                      <br />
                      <span className="meta">compart. · salvos</span>
                    </>
                  ) : null}
                </th>
              </tr>
            </thead>
            <tbody>{rows}</tbody>
          </table>
        </div>
      ) : (
        <p className="none">Nenhuma publicação neste período.</p>
      )}
      <p className="src">
        {hasV || cur.some((x) => x.reach != null)
          ? ''
          : 'Visualizações e alcance ainda não foram lançados neste período, por isso o ranking está por interações. '}
        Use “Lançar métricas” para digitar visualizações, alcance, compartilhamentos e salvos que aparecem no Instagram
        de cada post.
      </p>
      <div
        className="cgrid c2"
        style={{
          marginTop: '14px',
        }}
      >
        {hBox(
          'Horário dos posts.',
          cur.filter((x) => x.fo !== 'Stories'),
          'Sem horário registrado para os posts do período.',
        )}
        {hBox(
          'Horário dos stories.',
          cur.filter((x) => x.fo === 'Stories'),
          'Nenhum story no período. A leitura só traz stories que estão no ar, e só enquanto ficam 24 horas.',
        )}
      </div>
      <div
        className="cgrid c2"
        style={{
          marginTop: '14px',
        }}
      >
        <div className="ovc">
          <div className="ovh">
            <span>Horário ativo do público.</span>
          </div>
          {act.length ? (
            act.map((p, i) => (
              <p
                key={chave(p, i)}
                style={{
                  margin: '0 0 8px',
                }}
              >
                <b>{p.handle || coName(p.co)}</b>
                <br />
                {p.activeHours}
                <br />
                <span className="meta">lançado manualmente{p.demoAt ? ' em ' + dmy(p.demoAt) : ''}</span>
              </p>
            ))
          ) : (
            <p className="empty">
              Sem dado. O horário em que os seguidores estão online fica no Instagram Insights, que a leitura automática não
              libera. Se quiser, copie de lá e lance em Perfis → Editar.
            </p>
          )}
        </div>
        <div className="ovc">
          <div className="ovh">
            <span>Público.</span>
          </div>
          {demo.length ? (
            demo.map((p, i) => (
              <Fragment key={chave(p, i)}>
                <p
                  className="sec"
                  style={{
                    marginTop: '0',
                  }}
                >
                  {p.handle || coName(p.co)}{' '}
                  <span className="meta">· lançado manualmente{p.demoAt ? ' em ' + dmy(p.demoAt) : ''}</span>
                </p>
                {p.demo.age ? (
                  <>
                    <p className="meta">Faixa etária</p>
                    {dBars(p.demo.age)}
                  </>
                ) : null}
                {p.demo.gender ? (
                  <>
                    <p className="meta">Gênero</p>
                    {dBars(p.demo.gender)}
                  </>
                ) : null}
                {p.demo.city ? (
                  <>
                    <p className="meta">Cidades</p>
                    {dBars(p.demo.city)}
                  </>
                ) : null}
              </Fragment>
            ))
          ) : (
            <p className="empty">
              Sem dado real de demografia. Os números de idade, gênero e cidade ficam no Instagram Insights; quando
              lançados em Perfis → Editar, aparecem aqui.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
