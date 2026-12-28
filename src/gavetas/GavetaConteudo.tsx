import { NETS, FMTS, SST, PIL } from '@/lib/constantes';
import { $, dmy, diaDe } from '@/lib/util';
import { live, isOpen, isImg, thumbOf } from '@/lib/seletores';
import { opts, coOpts, respOpts } from '@/ui/partes';
import { S, mostrar } from '@/lib/estado';
import { chave, Select, Area, Campo, Check, Vivo } from '@/ui/campos';
import { artUrl } from '@/lib/arquivos';

export function openSocial(id, pre = null) {
  const x = id ? S.social.find((y) => y.id === id) : null;
  if (id && !x) return;
  S.open = 's:' + (id || 'new');
  S.draft = null;
  const d = x || {
    t: '',
    co: S.sco || '',
    net: ['Instagram'],
    fo: '',
    st: 'ideia',
    plan: '',
    pub: '',
    ...pre,
  };
  const nets = NETS.map((n, i) => (
    <label
      key={chave(n, i)}
      className="meta"
      style={{
        display: 'inline-flex',
        gap: '4px',
        marginRight: '10px',
      }}
    >
      <Check type="checkbox" className="s_net" value={n} checked={!!(d.net || []).includes(n)} />
      {n}
    </label>
  ));
  const tasks = live()
    .filter((t) => isOpen(t) || t.id === d.task)
    .sort((a, b) => ((a.title || '') < (b.title || '') ? -1 : 1));
  const meta = x && x.src === 'meta',
    arts = d.arts || [];
  const num = (id, l, v, dis = false) => (
    <label className="f">
      {l}
      <Campo type="number" min="0" id={id} value={v ?? ''} disabled={!!dis} />
    </label>
  );
  mostrar(
    <>
      <div className="dh">
        <h2>{x ? (x.st === 'ideia' ? 'Pauta' : 'Conteúdo') : d.st === 'ideia' ? 'Nova pauta' : 'Novo conteúdo'}</h2>
        <button className="btn" data-act="close" aria-label="Fechar">
          ✕
        </button>
      </div>
      <div
        className="db"
        style={{
          display: 'grid',
          gap: '12px',
        }}
      >
        {x && !arts.length ? (
          <Vivo>
            {() => {
              const th = thumbOf(x);
              return th ? <img src={th} alt="" style={{ width: '120px', borderRadius: '12px' }} /> : null;
            }}
          </Vivo>
        ) : null}
        <label className="f">
          Título / tema
          <Campo id="s_t" value={d.t} />
        </label>
        <div
          className="grid2"
          style={{
            gap: '12px',
          }}
        >
          <label className="f">
            Empresa<Select id="s_co">{coOpts(d.co, 'Selecione')}</Select>
          </label>
          <label className="f">
            Etapa<Select id="s_st">{opts(SST, d.st)}</Select>
          </label>
          <label className="f">
            Área / pilar
            <Select id="s_pil">
              <option value="">—</option>
              {PIL.map((p, i) => (
                <option key={chave(p, i)} selected={p === d.pil}>
                  {p}
                </option>
              ))}
            </Select>
          </label>
          <label className="f">
            Formato
            <Select id="s_fo">
              <option value="">—</option>
              {FMTS.map((f, i) => (
                <option key={chave(f, i)} selected={f === d.fo}>
                  {f}
                </option>
              ))}
            </Select>
          </label>
          <label className="f">
            Responsável<Select id="s_resp">{respOpts(d.resp)}</Select>
          </label>
          <label className="f">
            Data planejada
            <Campo type="date" id="s_plan" value={d.plan || ''} />
          </label>
          <label className="f">
            Programado para (dia)
            <Campo type="date" id="s_sd" value={(d.sched || '').slice(0, 10)} />
          </label>
          <label className="f">
            Hora
            <Campo type="time" id="s_sh" value={(d.sched || '').slice(11, 16)} />
          </label>
          <label className="f">
            Data de publicação
            <Campo type="date" id="s_pub" value={d.pub || ''} />
          </label>
          <label className="f">
            Link da postagem
            <Campo id="s_link" value={d.link || ''} />
          </label>
        </div>
        <label className="f">
          Demanda vinculada
          <Select id="s_task">
            <option value="">Nenhuma</option>
            {tasks.map((t, i) => (
              <option key={chave(t, i)} value={t.id} selected={t.id === d.task}>
                {(t.code ? t.code + ' · ' : '') + t.title.slice(0, 70)}
              </option>
            ))}
          </Select>
        </label>
        <div>
          <span
            className="meta"
            style={{
              display: 'block',
              marginBottom: '4px',
            }}
          >
            Redes
          </span>
          {nets}
        </div>
        <label className="f">
          Roteiro
          <Area
            id="s_rot"
            style={{
              minHeight: '110px',
            }}
            value={d.rot || ''}
          />
        </label>
        <label className="f">
          Legenda
          <Area
            id="s_leg"
            style={{
              minHeight: '110px',
            }}
            value={d.leg || ''}
          />
        </label>
        <div>
          <span
            className="meta"
            style={{
              display: 'block',
              marginBottom: '6px',
            }}
          >
            Artes / pranchas ({arts.length})
          </span>
          {arts.length ? (
            <div className="brd sm">
              {arts.map((r, i) => (
                <span key={chave(r, i)} className="artw">
                  <Vivo>
                    {() => (
                      <a href={artUrl(r)} target="_blank" rel="noopener">
                        <span className="bn">{i + 1}</span>
                        {isImg(r) ? (
                          <img src={artUrl(r)} alt={`Prancha ${i + 1}`} />
                        ) : (
                          <span className="bf">{(r.name || 'arquivo').slice(0, 20)}</span>
                        )}
                      </a>
                    )}
                  </Vivo>
                  <button
                    className="artx"
                    data-act="sartdel"
                    data-id={x.id}
                    data-i={i}
                    aria-label={`Tirar a prancha ${i + 1} deste conteúdo`}
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          ) : null}
          {x ? (
            (<label
                className="btn"
                style={{
                  display: 'inline-flex',
                  marginTop: '6px',
                }}
              >
                {S.upBusy ? 'Enviando…' : 'Enviar artes'}
                <input
                  type="file"
                  id="s_up"
                  multiple
                  accept="image/*,video/*,application/pdf"
                  style={{
                    display: 'none',
                  }}
                />
              </label>)
          ) : (
            <p className="meta">Salve o conteúdo para anexar as artes.</p>
          )}
        </div>
        <div
          className="grid2"
          style={{
            gap: '12px',
          }}
        >
          {num('s_views', 'Visualizações', d.views)}
          {num('s_reach', 'Alcance', d.reach)}
          {num('s_likes', 'Curtidas', d.likes, meta)}
          {num('s_comments', 'Comentários', d.comments, meta)}
          {num('s_shares', 'Compartilhamentos', d.shares)}
          {num('s_saves', 'Salvos', d.saves)}
        </div>
        {meta ? (
          <p
            className="meta"
            style={{
              margin: '-6px 0 0',
            }}
          >
            Curtidas e comentários vêm do Instagram e são atualizados sozinhos.
          </p>
        ) : null}
        {d.caption ? (
          <div>
            <span
              className="meta"
              style={{
                display: 'block',
                marginBottom: '4px',
              }}
            >
              Legenda publicada no Instagram
            </span>
            <p className="txt">{d.caption}</p>
          </div>
        ) : null}
        <label className="f">
          Observações
          <Area
            id="s_notes"
            style={{
              minHeight: '80px',
            }}
            value={d.notes || ''}
          />
        </label>
        {x && (x.comms || []).length ? (
          <div>
            <span
              className="meta"
              style={{
                display: 'block',
                marginBottom: '4px',
              }}
            >
              Ajustes ({(x.comms || []).filter((c) => !c.done).length} em aberto) · edite em Aprovação
            </span>
            {x.comms.map((c, i) => (
              <p
                key={chave(c, i)}
                className="meta"
                style={{
                  margin: '0 0 3px',
                }}
              >
                {c.done ? '✓' : '•'} {c.scope || 'Geral'}
                {c.n ? ' · prancha ' + c.n : ''}: {c.text}
              </p>
            ))}
          </div>
        ) : null}
        {x && (x.hist || []).length ? (
          <div>
            <span
              className="meta"
              style={{
                display: 'block',
                marginBottom: '4px',
              }}
            >
              Histórico
            </span>
            {x.hist
              .slice(-6)
              .reverse()
              .map((h, i) => (
                <p
                  key={chave(h, i)}
                  className="meta"
                  style={{
                    margin: '0 0 3px',
                  }}
                >
                  {h.at ? dmy(diaDe(h.at)) : ''} · {h.by || ''} {h.a}
                </p>
              ))}
          </div>
        ) : null}
      </div>
      <div className="df">
        <button className="btn pri" data-act="ssave" data-id={x?.id || ''}>
          Salvar
        </button>
        {x ? (
          <button className="btn dng" data-act="sdel" data-id={x.id}>
            Excluir
          </button>
        ) : null}
        {x?.task ? (
          <button className="btn" data-act="open" data-id={x.task}>
            Abrir demanda
          </button>
        ) : x ? (
          <button className="btn" data-act="s2task" data-id={x.id}>
            Criar demanda
          </button>
        ) : null}
        {x?.link && /^https:\/\//.test(x.link) ? (
          <a className="btn" href={x.link} target="_blank" rel="noopener">
            Abrir no Instagram
          </a>
        ) : null}
        {x?.nUrl ? (
          <a
            className="btn"
            href={x.nUrl.startsWith('http') ? x.nUrl : 'https://app.notion.com/p/' + x.nUrl}
            target="_blank"
            rel="noopener"
          >
            Abrir no Notion
          </a>
        ) : null}
      </div>
    </>,
  );

  if (!x) setTimeout(() => $('s_t')?.focus(), 50);
}
