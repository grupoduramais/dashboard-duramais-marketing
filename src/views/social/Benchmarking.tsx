import { NETS } from '@/lib/constantes';
import { today, addD, dmy, nfmt, ymLab } from '@/lib/util';
import { coName, inter, relData } from '@/lib/seletores';
import { bars, coOpts } from '@/ui/partes';
import { S } from '@/lib/estado';
import { chave, Select, Campo } from '@/ui/campos';

export function Benchmarking() {
  const b = S.btab || 'conc';
  return (
    <>
      <div className="pchips">
        <button className={b === 'conc' ? 'on' : ''} data-act="btab" data-k="conc">
          Concorrentes
        </button>
        <button className={b === 'rel' ? 'on' : ''} data-act="btab" data-k="rel">
          Relatório do mês
        </button>
      </div>
      {b === 'conc' ? Concorrentes() : RelatorioMes()}
    </>
  );
}

export function Concorrentes() {
  const t = today(),
    cs = S.comps.filter((c) => !S.sco || c.co === S.sco),
    cos = [...new Set(cs.map((c) => c.co))];
  const ours = (co) => {
    const ps = S.profiles.filter((p) => p.co === co && p.net === 'Instagram' && p.active !== false),
      posts = S.social.filter(
        (x) =>
          x.co === co &&
          x.st === 'pub' &&
          !x.matchedTo &&
          x.pub >= addD(t, -29) &&
          (x.net || ['Instagram']).includes('Instagram'),
      );
    const f = ps.reduce((s, p) => s + (+p.followers || 0), 0);
    return {
      f: ps.some((p) => p.followers) ? f : null,
      n: posts.length,
      e: posts.length ? posts.reduce((s, x) => s + (+x.likes || 0) + (+x.comments || 0), 0) / posts.length : null,
      h: ps
        .map((p) => p.handle)
        .filter(Boolean)
        .join(', '),
    };
  };
  return (
    <>
      <div
        className="ovc"
        style={{
          marginBottom: '14px',
        }}
      >
        <div className="ovh">
          <span>Adicionar concorrente.</span>
        </div>
        <div className="qadd">
          <Select id="bc_co">{coOpts(S.sco || '', 'Empresa do Grupo')}</Select>
          <Campo id="bc_n" placeholder="Nome do concorrente" />
          <Campo id="bc_h" placeholder="@perfil" />
          <Select id="bc_net">
            {NETS.map((n, i) => (
              <option key={chave(n, i)}>{n}</option>
            ))}
          </Select>
          <Campo type="number" min="0" id="bc_f" placeholder="Seguidores" />
          <Campo type="number" min="0" id="bc_p" placeholder="Posts nos últimos 30 dias" />
          <Campo type="number" min="0" id="bc_e" placeholder="Média de curtidas + comentários" />
          <Campo type="date" id="bc_d" value={t} aria-label="Data do levantamento" />
          <Campo
            id="bc_src"
            placeholder="Fonte (ex.: contagem manual no perfil)"
            style={{
              gridColumn: 'span 2',
            }}
          />
          <button className="btn pri" data-act="bcadd">
            Adicionar
          </button>
        </div>
        <p className="empty">
          Os números de concorrentes são sempre lançados por você e mostrados com a data do levantamento. O sistema não
          lê perfis de terceiros.
        </p>
      </div>
      {cos.length ? (
        cos.map((co, ix) => {
          const o = ours(co),
            l = cs.filter((c) => c.co === co);
          return (
            <div
              key={chave(co, ix)}
              className="ovc"
              style={{
                marginBottom: '14px',
              }}
            >
              <div className="ovh">
                <span>{coName(co) || 'Sem empresa'}.</span>
              </div>
              <div className="scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Perfil</th>
                      <th className="num">Seguidores</th>
                      <th className="num">Posts em 30 dias</th>
                      <th className="num">Média de interações</th>
                      <th>Origem do dado</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="our">
                      <td>
                        <b>{o.h || coName(co)}</b> <span className="meta">(nós)</span>
                      </td>
                      <td className="num">{nfmt(o.f)}</td>
                      <td className="num">{o.n}</td>
                      <td className="num">{nfmt(o.e)}</td>
                      <td className="meta">Instagram; seguidores lançados em Perfis</td>
                      <td />
                    </tr>
                    {l.map((c, i) => (
                      <tr key={chave(c, i)}>
                        <td>
                          <b>{c.n}</b>{' '}
                          <span className="meta">
                            {c.h || ''} · {c.net || ''}
                          </span>
                        </td>
                        <td className="num">{nfmt(c.f)}</td>
                        <td className="num">{nfmt(c.p)}</td>
                        <td className="num">{nfmt(c.e)}</td>
                        <td className="meta">
                          {c.src || 'manual'} · {c.d ? dmy(c.d) + '/' + c.d.slice(2, 4) : ''}
                        </td>
                        <td>
                          <button className="btn" data-act="bcopen" data-id={c.id}>
                            Abrir
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {l.some((c) => (c.posts || []).length) ? (
                <>
                  <p className="sec">Posts recentes dos concorrentes</p>
                  <div className="list">
                    {l
                      .flatMap((c) =>
                        (c.posts || []).map((p) => ({
                          ...p,
                          cn: c.n,
                        })),
                      )
                      .sort((a, b) => ((b.d || '') < (a.d || '') ? -1 : 1))
                      .slice(0, 8)
                      .map((p, ix) => (
                        <div key={chave(p, ix)} className="ed">
                          <span
                            className="meta"
                            style={{
                              minWidth: '52px',
                            }}
                          >
                            {p.d ? dmy(p.d) : ''}
                          </span>
                          <span
                            style={{
                              flex: '1',
                            }}
                          >
                            <b
                              style={{
                                fontWeight: '500',
                              }}
                            >
                              {p.cn}
                            </b>{' '}
                            · {p.t || ''}
                            <span className="meta">
                              {p.fo ? ' · ' + p.fo : ''}
                              {p.i != null ? ' · ' + nfmt(p.i) + ' interações' : ''}
                            </span>
                          </span>
                          {p.link && /^https:\/\//.test(p.link) ? (
                            <a className="btn" href={p.link} target="_blank" rel="noopener">
                              Ver
                            </a>
                          ) : null}
                        </div>
                      ))}
                  </div>
                </>
              ) : null}
            </div>
          );
        })
      ) : (
        <p className="none">Nenhum concorrente cadastrado{S.sco ? ' para ' + coName(S.sco) : ''}.</p>
      )}
    </>
  );
}

export function RelatorioMes() {
  const ym = S.rpm || today().slice(0, 7),
    cos = S.companies.filter((c) => c.active !== false && (!S.sco || c.id === S.sco));
  const list = cos
    .map((c) => [c, relData(c.id, ym)] as const)
    .filter(([c, r]) => S.sco || r.cur.length || Object.values(r.stg).some(Boolean));
  return (
    <>
      <div className="sbar">
        <button className="btn" data-act="rpm" data-d="-1" aria-label="Mês anterior">
          ‹
        </button>
        <b>{ymLab(ym)}</b>
        <button className="btn" data-act="rpm" data-d="1" aria-label="Próximo mês">
          ›
        </button>
        <span className="meta">
          Gerado dos dados da plataforma: publicações do Instagram, quadro de produção e métricas lançadas.
        </span>
      </div>
      {list.length ? (
        list.map(([c, r], ix) => {
          const dv = r.itP ? (r.it / r.itP - 1) * 100 : null;
          return (
            <div
              key={ix}
              className="ovc"
              style={{
                marginBottom: '14px',
              }}
            >
              <div className="ovh">
                <span>{c.name}.</span>
                <button className="btn" data-act="relcopy" data-c={c.id}>
                  Copiar relatório
                </button>
              </div>
              <div className="mgrid m4">
                <div className="mc">
                  <span className="ml">Publicados</span>
                  <b>{r.cur.length}</b>
                  <span className="mv meta">mês anterior: {r.prev.length}</span>
                </div>
                <div className="mc">
                  <span className="ml">Interações</span>
                  <b>{nfmt(r.it)}</b>
                  <span className="mv">
                    {dv != null ? (
                      <span className={dv >= 0 ? 'up' : 'dn'}>
                        {dv >= 0 ? '▲' : '▼'} {Math.abs(dv).toFixed(0)}%
                      </span>
                    ) : (
                      <span className="meta">sem comparação</span>
                    )}
                  </span>
                </div>
                <div className="mc">
                  <span className="ml">Média por post</span>
                  <b>{r.cur.length ? nfmt(r.it / r.cur.length) : '—'}</b>
                  <span className="mv meta">curtidas + comentários + lançados</span>
                </div>
                <div className="mc">
                  <span className="ml">Produção no mês</span>
                  <b>{r.created}</b>
                  <span className="mv meta">pautas novas · {r.appr} aprovadas</span>
                </div>
              </div>
              <div
                className="grid2"
                style={{
                  gap: '14px',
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
                    Melhores conteúdos
                  </p>
                  {r.best.length ? (
                    r.best.map((x, i) => (
                      <div
                        key={chave(x, i)}
                        className="ed"
                        data-act="sopen"
                        data-id={x.id}
                        style={{
                          cursor: 'pointer',
                        }}
                      >
                        <b>{i + 1}</b>
                        <span
                          style={{
                            flex: '1',
                          }}
                        >
                          {x.t}
                          <br />
                          <span className="meta">
                            {dmy(x.pub)} · {x.views != null ? nfmt(x.views) + ' visualizações · ' : ''}
                            {nfmt(inter(x))} interações
                          </span>
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="none">Sem publicações no mês.</p>
                  )}
                  <p className="sec">Formatos publicados</p>
                  {Object.keys(r.fo).length ? bars(r.fo) : <p className="none">—</p>}
                </div>
                <div>
                  <p
                    className="sec"
                    style={{
                      marginTop: '0',
                    }}
                  >
                    Produção agora
                  </p>
                  {bars({
                    Pautas: r.stg.ideia,
                    'Em produção': r.stg.prod,
                    'Em aprovação': r.stg.rev,
                    Aprovados: r.stg.aprov,
                    Programados: r.stg.agend,
                  })}
                  <p className="sec">Próximos passos</p>
                  {r.next.length ? (
                    <ul className="nx2">
                      {r.next.map((s, i) => (
                        <li key={chave(s, i)}>{s}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="none">Manter o ritmo atual.</p>
                  )}
                </div>
              </div>
            </div>
          );
        })
      ) : (
        <p className="none">Nenhuma atividade de redes sociais neste mês.</p>
      )}
    </>
  );
}
