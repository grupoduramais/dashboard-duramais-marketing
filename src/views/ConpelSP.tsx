import { Fragment } from 'react';
import { ST, SPRX } from '@/lib/constantes';
import { today, dmy } from '@/lib/util';
import { pName } from '@/lib/seletores';
import { respOpts } from '@/ui/partes';
import { S } from '@/lib/estado';
import type { Projeto } from '@/lib/tipos';
import { ou, chave, css, Select, Area, Campo, Check } from '@/ui/campos';

/** Situações do projeto; a lista própria, quando existe, vem do banco. */
const SITUACOES = (p: Projeto) => [
  ...new Set([
    ...(p.texts?.situacoes || ['Em análise', 'Aguardando decisão', 'Comunicação em execução', 'Unidade em operação', 'Pausado']),
    ...(p.status ? [p.status] : []),
  ]),
];
const tirar = (k: string, i: number) => (
  <button className="cursor-pointer border-0 bg-transparent px-2 text-apagado hover:text-vermelho" data-act="sptirar" data-k={k} data-i={i} aria-label="Excluir este item">
    ✕
  </button>
);

export function ConpelSP() {
  const p = S.projects.find((x) => x.id === 'conpelsp');
  if (!p)
    return (
      <>
        <div className="top">
          <h1>Conpel São Paulo</h1>
        </div>
        <p className="none">
          {S.got.projects ? 'O painel do projeto ainda não foi criado.' : 'Carregando dados do projeto…'}
        </p>
        {S.got.projects ? (
          <button className="btn pri" data-act="spcriar">
            Criar o painel
          </button>
        ) : null}
      </>
    );
  const dec = p.dec || [],
    ac = p.ac || [],
    clip = (p.clip || []).slice().sort((a, b) => ((b.d || '') < (a.d || '') ? -1 : 1)),
    mk = p.mk || [];
  const tasks = S.tasks.filter(
    (t) => !t.deleted && (t.companyId === 'conpel' || t.companyId === 'grupo') && SPRX.test(t.title || ''),
  );
  const acOk = ac.filter((a) => a.ok).length,
    decOk = dec.filter((d) => d.st === 'decidido').length,
    neg = clip.filter((c) => c.tom === 'negativo').length;
  const tone = (t) => (t === 'negativo' ? 'var(--red)' : t === 'positivo' ? 'var(--green)' : 'var(--mute)');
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
            {p.texts?.sub || 'Conpel · Projeto de expansão em São Paulo'}
          </p>
          <h1>Conpel São Paulo</h1>
        </div>
        <div
          style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          {String(p.notion || '').startsWith('https://') ? (
            <a className="btn" href={p.notion} target="_blank" rel="noopener">
              Plano no Notion
            </a>
          ) : null}
          <span
            className="tag ma"
            style={{
              fontSize: '13px',
              padding: '6px 12px',
            }}
          >
            {p.status || ''}
          </span>
          <Select
            id="sp_st"
            aria-label="Situação do projeto"
            style={{
              border: '1px solid var(--line)',
              background: 'var(--panel)',
              borderRadius: '8px',
              padding: '6px 8px',
              color: 'var(--ink)',
              font: 'inherit',
              minHeight: '40px',
            }}
          >
            {SITUACOES(p).map((s, i) => (
              <option key={chave(s, i)} selected={s === p.status}>
                {s}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div className="kpis">
        <div className="kpi">
          <b>
            {decOk}/{dec.length}
          </b>
          <span>Decisões da Diretoria tomadas</span>
        </div>
        <div className="kpi">
          <b>
            {acOk}/{ac.length}
          </b>
          <span>Ações do plano concluídas</span>
        </div>
        <div className="kpi">
          <b>{clip.length}</b>
          <span>Matérias na imprensa</span>
        </div>
        <div className="kpi">
          <b
            style={{
              color: neg ? 'var(--red)' : 'var(--green)',
            }}
          >
            {neg}
          </b>
          <span>Matérias com tom negativo</span>
        </div>
      </div>
      <div className="grid2">
        <div className="card">
          <h2>O que se sabe (fatos públicos)</h2>
          <dl
            style={{
              margin: '0',
              fontSize: '14px',
            }}
          >
            {(p.facts || []).map((f, i) => (
              <Fragment key={chave(f, i)}>
                <dt
                  className="meta"
                  style={{
                    marginTop: '8px',
                  }}
                >
                  {f[0]}
                </dt>
                <dd
                  style={{
                    margin: '0',
                  }}
                >
                  {f[1]} {tirar('facts', i)}
                </dd>
              </Fragment>
            ))}
          </dl>
          <div className="addl">
            <Campo id="sp_facts_a" placeholder="Assunto" aria-label="Assunto do fato" />
            <Campo id="sp_facts_b" placeholder="O que se sabe" aria-label="O que se sabe" />
            <button className="btn" data-act="spmais" data-k="facts">
              Adicionar
            </button>
          </div>
        </div>
        <div className="card">
          <h2>Linha do tempo</h2>
          {(p.tl || [])
            .slice()
            .sort((a, b) => ((a.d || '9') < (b.d || '9') ? -1 : 1))
            .map((m, i) => (
              <label
                key={chave(m, i)}
                className="ckl"
                style={{
                  display: 'flex',
                  gap: '8px',
                  alignItems: 'flex-start',
                  padding: '5px 0',
                  fontSize: '14px',
                }}
              >
                <Check type="checkbox" data-sptl={(p.tl || []).indexOf(m)} checked={!!m.ok} />
                <span>
                  <b
                    style={{
                      fontWeight: '500',
                    }}
                  >
                    {m.d ? dmy(m.d) + '/' + m.d.slice(2, 4) : 'a definir'}
                  </b>{' '}
                  · {m.t}
                </span>
                {tirar('tl', (p.tl || []).indexOf(m))}
              </label>
            ))}
          <div className="addl">
            <Campo type="date" id="sp_tl_a" aria-label="Data do marco" />
            <Campo id="sp_tl_b" placeholder="Novo marco" aria-label="Novo marco" />
            <button className="btn" data-act="spmais" data-k="tl">
              Adicionar
            </button>
          </div>
        </div>
      </div>
      <div
        className="card"
        style={{
          marginTop: '16px',
        }}
      >
        <h2>Decisões abertas para a Diretoria</h2>
        <p
          className="meta"
          style={{
            margin: '-4px 0 10px',
          }}
        >
          {p.texts?.origem || 'Nenhuma peça sai antes destas respostas.'}
        </p>
        {dec.map((d, i) => (
          <div
            key={chave(d, i)}
            className="ed"
            style={{
              alignItems: 'flex-start',
            }}
          >
            <div
              style={{
                flex: '1',
                minWidth: '240px',
              }}
            >
              <b
                style={{
                  fontWeight: '500',
                }}
              >
                {i + 1}. {d.q}
              </b>
              <Area
                data-spdec={i}
                placeholder="Resposta da Diretoria"
                style={{
                  width: '100%',
                  marginTop: '6px',
                  border: '1px solid var(--line)',
                  background: 'var(--bg)',
                  borderRadius: '8px',
                  padding: '8px',
                  color: 'var(--ink)',
                  font: 'inherit',
                  minHeight: '44px',
                }}
                value={d.r || ''}
              />
            </div>
            <Select
              data-spdst={i}
              style={{
                border: '1px solid var(--line)',
                background: 'var(--panel)',
                borderRadius: '8px',
                padding: '6px',
                color: 'var(--ink)',
                minHeight: '40px',
              }}
            >
              {['em aberto', 'em discussão', 'decidido'].map((s, i) => (
                <option key={chave(s, i)} selected={s === (d.st || 'em aberto')}>
                  {s}
                </option>
              ))}
            </Select>
            {tirar('dec', i)}
          </div>
        ))}
        <div className="addl">
          <Campo id="sp_dec_b" placeholder="Nova pergunta para a Diretoria" aria-label="Nova pergunta para a Diretoria" />
          <button className="btn" data-act="spmais" data-k="dec">
            Adicionar
          </button>
        </div>
      </div>
      <div
        className="grid2"
        style={{
          marginTop: '16px',
        }}
      >
        <div className="card">
          <h2>Plano de ação</h2>
          {ac.map((a, i) => (
            <label
              key={chave(a, i)}
              className="ckl"
              style={{
                display: 'flex',
                gap: '8px',
                alignItems: 'flex-start',
                padding: '5px 0',
                fontSize: '14px',
              }}
            >
              <Check type="checkbox" data-spac={i} checked={!!a.ok} />
              <span style={css(a.ok ? 'text-decoration:line-through;color:var(--mute)' : '')}>{a.t}
                {a.resp || a.due ? (
                  <span className="meta">
                    {' '}
                    · {[pName(a.resp), a.due ? 'até ' + dmy(a.due) : ''].filter(Boolean).join(' · ')}
                  </span>
                ) : null}
              </span>
              {tirar('ac', i)}
            </label>
          ))}
          <div className="addl" style={{ flexWrap: 'wrap' }}>
            <Campo id="sp_ac_b" placeholder="Nova ação" aria-label="Nova ação" style={{ flex: '1 1 100%' }} />
            <Select id="sp_ac_r" className="cell" aria-label="Responsável">
              {respOpts('')}
            </Select>
            <Campo type="date" id="sp_ac_a" aria-label="Prazo da ação" />
            <button className="btn" data-act="spmais" data-k="ac">
              Adicionar
            </button>
          </div>
        </div>
        <div className="card">
          <h2>Públicos e ações de marketing</h2>
          {mk.map((m, i) => (
            <p
              key={chave(m, i)}
              style={{
                margin: '0 0 10px',
                fontSize: '14px',
              }}
            >
              <b
                style={{
                  fontWeight: '600',
                }}
              >
                {m[0]}
              </b>
              <br />
              {m[1]} {tirar('mk', i)}
            </p>
          ))}
          <div className="addl">
            <Campo id="sp_mk_a" placeholder="Público" aria-label="Público" />
            <Campo id="sp_mk_b" placeholder="Mensagem ou ação de marketing" aria-label="Mensagem ou ação de marketing" />
            <button className="btn" data-act="spmais" data-k="mk">
              Adicionar
            </button>
          </div>
          <p className="src">
            {p.texts?.tom || 'Tom: institucional, técnico e sóbrio.'}
          </p>
        </div>
      </div>
      <div
        className="card"
        style={{
          marginTop: '16px',
        }}
      >
        <h2>Imprensa (clipping)</h2>
        <div className="qadd">
          <Campo type="date" id="cl_d" value={today()} />
          <Campo id="cl_v" placeholder="Veículo" />
          <Campo
            id="cl_t"
            placeholder="Título da matéria"
            style={{
              gridColumn: 'span 2',
            }}
          />
          <Campo id="cl_u" placeholder="Link (https://…)" />
          <Select id="cl_tom">
            <option>neutro</option>
            <option>positivo</option>
            <option>negativo</option>
          </Select>
          <button className="btn pri" data-act="spclip">
            Adicionar
          </button>
        </div>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Veículo</th>
                <th>Matéria</th>
                <th>Tipo</th>
                <th>Tom</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {ou(clip.map((c, ix) => {
                const i = (p.clip || []).indexOf(c);
                return (
                  <tr key={chave(c, ix)}>
                    <td>{c.d ? dmy(c.d) + '/' + c.d.slice(2, 4) : ''}</td>
                    <td>{c.v}</td>
                    <td>
                      {String(c.u || '').startsWith('https://') ? (
                        <a
                          href={c.u}
                          target="_blank"
                          rel="noopener"
                          style={{
                            color: 'var(--navy)',
                          }}
                        >
                          {c.t}
                        </a>
                      ) : (
                        c.t
                      )}
                    </td>
                    <td className="meta">{c.tipo || ''}</td>
                    <td>
                      <span
                        style={{
                          color: tone(c.tom),
                          fontWeight: '600',
                        }}
                      >
                        {c.tom || 'neutro'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn dng"
                        data-act="spclipdel"
                        data-i={i}
                        style={{
                          minHeight: '30px',
                          padding: '2px 8px',
                          fontSize: '12px',
                        }}
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                );
              })) || (
                <tr>
                  <td colSpan={6} className="none">
                    Nenhuma matéria registrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="src">
          Registre aqui as matérias que importam: elas entram nos Relatórios, no indicador de menções na imprensa.
        </p>
      </div>
      <div
        className="grid2"
        style={{
          marginTop: '16px',
        }}
      >
        <div className="card">
          <h2>Demandas ligadas</h2>
          {tasks.length ? (
            tasks.map((t, i) => (
              <div
                key={chave(t, i)}
                className="log"
                data-act="open"
                data-id={t.id}
                style={{
                  cursor: 'pointer',
                }}
              >
                <b>{t.title}</b>
                <span className="meta">
                  {ST[t.status] || ''}
                  {t.due ? ' · prazo ' + dmy(t.due) : ''}
                </span>
              </div>
            ))
          ) : (
            <p className="none">Nenhuma demanda com SP ou São Paulo no título.</p>
          )}
          <button
            className="btn"
            data-act="spnew"
            style={{
              marginTop: '8px',
            }}
          >
            Nova demanda da unidade SP
          </button>
        </div>
        <div className="card">
          <h2>Anotações do projeto</h2>
          <Area
            id="sp_notes"
            placeholder="Decisões de reunião, pontos com o jurídico, retorno do comercial…"
            style={{
              width: '100%',
              minHeight: '180px',
              border: '1px solid var(--line)',
              background: 'var(--bg)',
              borderRadius: '8px',
              padding: '10px',
              color: 'var(--ink)',
              font: 'inherit',
            }}
            value={p.notes || ''}
          />
          <p className="src">Salva ao sair do campo.</p>
          <label className="f" style={{ marginTop: '10px' }}>
            Link do plano no Notion
            <Campo id="sp_notion" type="url" placeholder="https://…" value={p.notion || ''} />
          </label>
        </div>
      </div>
    </>
  );
}
