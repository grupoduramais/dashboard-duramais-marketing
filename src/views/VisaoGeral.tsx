import { SST, COC } from '@/lib/constantes';
import { today, wday, addD, dmy, greet, nfmt, ymLab } from '@/lib/util';
import { thumbPost, live, isOpen, coName, pName, sortT, stats, sDate, thumbOf } from '@/lib/seletores';
import { rows, bars, lineSVG } from '@/ui/partes';
import { S } from '@/lib/estado';
import { chave, ou, type CSS, Select, Campo } from '@/ui/campos';

/** Quem está usando; no modo local, o gestor cadastrado em Equipe. */
const quem = () => (S.eu !== 'Você' ? S.eu : S.people.find((p) => p.manager)?.name || 'tudo certo');

export function VisaoGeral() {
  const s = stats(),
    t = today(),
    per = S.ovp || 7,
    from = addD(t, -(per - 1)),
    pfrom = addD(from, -per),
    pto = addD(from, -1);
  const ig = S.social.filter((x) => x.src === 'meta');
  const pubToday = S.social.filter((x) => x.pub === t && (x.src === 'meta' || !x.matchedTo)).length,
    planToday = S.social.filter((x) => x.src !== 'meta' && x.plan === t && x.st !== 'pub').length;
  const sub = [
    s.today.length ? `${s.today.length} vence${s.today.length > 1 ? 'm' : ''} hoje` : 'nada vence hoje',
    s.late.length ? `${s.late.length} atrasada${s.late.length > 1 ? 's' : ''}` : 'nenhuma atrasada',
    `${s.appr.length} aguardando aprovação`,
    pubToday || planToday
      ? `${pubToday} publicação${pubToday !== 1 ? 'ões' : ''} e ${planToday} conteúdo${planToday !== 1 ? 's' : ''} programado${planToday !== 1 ? 's' : ''} para hoje`
      : '',
  ]
    .filter(Boolean)
    .join(' · ');
  /* seguidores */
  const profs = S.profiles.filter((p) => p.igId && p.active !== false),
    sp = S.ovprof || '',
    sel = sp ? profs.filter((p) => p.id === sp) : profs;
  const withF = sel.filter((p) => p.followers);
  const fNow = withF.reduce((a, p) => a + (+p.followers || 0), 0);
  const fAt = (p, d) => {
    const h = (p.fhist || []).filter((x) => x.d <= d).sort((a, b) => (a.d < b.d ? -1 : 1));
    return h.length ? h[h.length - 1].v : null;
  };
  const fStart =
    withF.length && withF.every((p) => fAt(p, from) != null) ? withF.reduce((a, p) => a + fAt(p, from), 0) : null;
  const days = [...Array(per)].map((_, i) => addD(from, i));
  const fBars = days.map((d) => {
    const vs = withF.map((p) => fAt(p, d));
    return vs.every((v) => v != null) && vs.length ? vs.reduce((a, b) => a + b, 0) : null;
  });
  const fHas = fBars.filter((v) => v != null).length > 1,
    fMin = Math.min(...fBars.filter((v) => v != null)),
    fMax = Math.max(...fBars.filter((v) => v != null));
  const chips = (
    <div className="pchips">
      {[7, 14, 30].map((n, i) => (
        <button key={chave(n, i)} className={per === n ? 'on' : ''} data-act="ovp" data-n={n}>
          {n} dias
        </button>
      ))}
    </div>
  );
  const cardF = (
    <div className="ovc dark">
      <div className="ovh">
        <span>Seguidores.</span>
        <Select id="ovprof" aria-label="Perfil">
          <option value="">Todos os perfis</option>
          {profs.map((p, i) => (
            <option key={chave(p, i)} value={p.id} selected={p.id === sp}>
              {p.handle || coName(p.co)}
            </option>
          ))}
        </Select>
      </div>
      {chips}
      {withF.length ? (
        <>
          <div className="big">{nfmt(fNow)}</div>
          <div className="var">
            {fStart != null
              ? `${fNow >= fStart ? '▲' : '▼'} ${nfmt(Math.abs(fNow - fStart))} em ${per} dias`
              : 'Sem histórico para comparar ainda'}
            {withF.length < sel.length ? ` · ${sel.length - withF.length} perfil(is) sem número` : ''}
          </div>
          {fHas ? (
            <div className="fbars">
              {fBars.map((v, i) => (
                <i
                  key={chave(v, i)}
                  title={`${dmy(days[i])}: ${nfmt(v)}`}
                  style={{
                    height: `${v == null ? 2 : Math.max(6, ((v - fMin) / Math.max(1, fMax - fMin)) * 100)}%`,
                  }}
                />
              ))}
            </div>
          ) : (
            <p className="empty">O gráfico aparece quando houver dois ou mais registros de seguidores no período.</p>
          )}
        </>
      ) : (
        <>
          <div className="big">—</div>
          <p className="empty">
            A leitura do Instagram não traz seguidores. Lance o número em Perfis; a cada atualização o sistema guarda o
            histórico e monta o gráfico.
          </p>
          <button className="btn lt" data-act="ovgo" data-v="social" data-t="perfis">
            Lançar seguidores
          </button>
        </>
      )}
    </div>
  );
  /* alcance / interações */
  const inR = (x, a, b) => x.pub && x.pub >= a && x.pub <= b && (!sp || x.co === profs.find((p) => p.id === sp)?.co);
  const P = ig.filter((x) => inR(x, from, t)),
    PP = ig.filter((x) => inR(x, pfrom, pto));
  const inter = P.reduce((a, x) => a + (x.eng || 0), 0),
    interP = PP.reduce((a, x) => a + (x.eng || 0), 0);
  const reachList = S.social.filter((x) => x.reach != null && inR(x, from, t)),
    reach = reachList.length ? reachList.reduce((a, x) => a + (+x.reach || 0), 0) : null;
  const serie = days.map((d) => P.filter((x) => x.pub === d).reduce((a, x) => a + (x.eng || 0), 0)),
    serieP = days.map((d, i) => PP.filter((x) => x.pub === addD(pfrom, i)).reduce((a, x) => a + (x.eng || 0), 0));
  const dv = interP ? (inter / interP - 1) * 100 : null;
  const cardA = (
    <div className="ovc blue">
      <div className="ovh">
        <span>Alcance.</span>
        <span className="meta">{sp ? profs.find((p) => p.id === sp)?.handle || '' : 'Todos os perfis'}</span>
      </div>
      {chips}
      <div className="tri">
        <div>
          <b>{reach == null ? '—' : nfmt(reach)}</b>
          <span>Contas alcançadas</span>
        </div>
        <div>
          <b>{nfmt(inter)}</b>
          <span>Interações</span>
        </div>
        <div>
          <b>
            {(() => {
              const vl = S.social.filter((x) => x.views != null && inR(x, from, t));
              return vl.length ? nfmt(vl.reduce((a, x) => a + (+x.views || 0), 0)) : '—';
            })()}
          </b>
          <span>Visualizações</span>
        </div>
      </div>
      {P.length ? (
        <>
          {lineSVG(serie, S.ovcmp ? serieP : null)}
          <div className="axis">
            <span>{dmy(from)}</span>
            <span>{S.ovcmp ? 'tracejado: período anterior' : ''}</span>
            <span>{dmy(t)}</span>
          </div>
        </>
      ) : (
        <p className="empty">Nenhuma postagem no período.</p>
      )}
      <div className="ovf">
        <span className="meta">
          {dv != null
            ? `${dv >= 0 ? '▲' : '▼'} ${Math.abs(dv).toLocaleString('pt-BR', {
                maximumFractionDigits: 0,
              })}% interações vs ${per} dias anteriores`
            : ''}
        </span>
        <button className="btn lt" data-act="ovcmp">
          {S.ovcmp ? 'Ocultar comparação' : 'Comparar outras datas'}
        </button>
      </div>
      <p
        className="empty"
        style={{
          marginTop: '6px',
        }}
      >
        Interações vêm do Instagram. Alcance e visualizações dependem do Instagram Insights, que a leitura automática não traz:
        valem os números lançados por post em Redes sociais → Mais vistos.
      </p>
    </div>
  );
  /* para fazer hoje + calendário */
  const todoC = [
    ...S.meetings
      .filter((x) => x.st === 'agendada' && x.d === t)
      .sort((a, b) => ((a.h || '') < (b.h || '') ? -1 : 1))
      .map((x) => ({
        k: 'm',
        id: x.id,
        b: x.t,
        m: 'Reunião hoje' + (x.h ? ' às ' + x.h : '') + (x.ty ? ' · ' + x.ty : ''),
      })),
    ...S.shoots
      .filter((x) => x.st !== 'gravada' && x.d === t)
      .map((x) => ({
        k: 'sh',
        id: x.id,
        b: x.tema || 'Gravação',
        m: 'Gravação hoje' + (x.h ? ' às ' + x.h : '') + (x.pessoa ? ' · ' + x.pessoa : ''),
      })),
    ...S.social
      .filter((x) => x.st === 'agend' && (x.sched || '').slice(0, 10) === t)
      .map((x) => ({
        k: 's',
        id: x.id,
        b: x.t,
        m: 'Publicar hoje às ' + x.sched.slice(11, 16) + ' · ' + coName(x.co),
      })),
    ...S.social
      .filter((x) => x.st === 'rev')
      .map((x) => ({
        k: 's',
        id: x.id,
        b: x.t,
        m: 'Conteúdo para aprovar · ' + coName(x.co),
      })),
    ...S.social
      .filter((x) => x.st === 'aprov')
      .map((x) => ({
        k: 's',
        id: x.id,
        b: x.t,
        m: 'Aprovado, falta programar · ' + coName(x.co),
      })),
  ].slice(0, 4);
  const todo = sortT([
    ...new Set([...s.late, ...s.today, ...s.appr, ...s.urgent.filter((x) => x.due && x.due <= addD(t, 2))]),
  ]).slice(0, Math.max(2, 6 - todoC.length));
  const ym = S.ovm || t.slice(0, 7),
    [Y, M] = ym.split('-').map(Number),
    first = new Date(Y, M - 1, 1).getDay(),
    nd = new Date(Y, M, 0).getDate();
  const ev = {};
  const addEv = (d, k) => {
    if (d && d.startsWith(ym)) {
      (ev[d] = ev[d] || new Set()).add(k);
    }
  };
  live()
    .filter(isOpen)
    .forEach((x) => addEv(x.due, 'd'));
  S.social.forEach((x) => {
    if (x.src === 'meta' || !x.matchedTo) addEv(x.pub, 'p');
    if (x.src !== 'meta' && x.st !== 'pub' && x.st !== 'espera') addEv(sDate(x), 'c');
  });
  S.shoots.forEach((x) => {
    if (x.st !== 'gravada') addEv(x.d, 'c');
  });
  S.meetings.forEach((x) => {
    if (x.st === 'agendada') addEv(x.d, 'r');
  });
  S.cal.forEach((c) => addEv(c.s, 'a'));
  const dsel = S.ovday;
  const dayItems = dsel
    ? [
        ...live()
          .filter((x) => isOpen(x) && x.due === dsel)
          .map((x, i) => (
            <div
              key={chave(x, i)}
              className="log"
              data-act="open"
              data-id={x.id}
              style={{
                cursor: 'pointer',
              }}
            >
              <b>{x.title}</b>
              <span className="meta">Demanda · {coName(x.companyId) || ''}</span>
            </div>
          )),
        ...S.social
          .filter(
            (x) =>
              (x.pub === dsel && (x.src === 'meta' || !x.matchedTo)) ||
              (x.src !== 'meta' && x.st !== 'pub' && x.st !== 'espera' && sDate(x) === dsel),
          )
          .map((x, i) => (
            <div
              key={chave(x, i)}
              className="log"
              data-act="sopen"
              data-id={x.id}
              style={{
                cursor: 'pointer',
              }}
            >
              <b>{x.t}</b>
              <span className="meta">
                {x.pub === dsel
                  ? 'Publicado'
                  : SST[x.st] + (x.sched && x.st === 'agend' ? ' ' + x.sched.slice(11, 16) : '')}{' '}
                · {coName(x.co) || ''}
              </span>
            </div>
          )),
        ...S.meetings
          .filter((x) => x.d === dsel && x.st !== 'cancelada')
          .map((x, i) => (
            <div
              key={chave(x, i)}
              className="log"
              data-act="mopen"
              data-id={x.id}
              style={{
                cursor: 'pointer',
              }}
            >
              <b>{x.t}</b>
              <span className="meta">Reunião{x.h ? ' às ' + x.h : ''}</span>
            </div>
          )),
        ...S.shoots
          .filter((x) => x.d === dsel)
          .map((x, i) => (
            <div
              key={chave(x, i)}
              className="log"
              data-act="shopen"
              data-id={x.id}
              style={{
                cursor: 'pointer',
              }}
            >
              <b>{x.tema || 'Gravação'}</b>
              <span className="meta">Gravação{x.h ? ' às ' + x.h : ''}</span>
            </div>
          )),
        ...S.cal
          .filter((c) => c.s === dsel)
          .map((c, i) => (
            <div
              key={chave(c, i)}
              className="log"
              data-act="cal"
              data-id={c.id}
              style={{
                cursor: 'pointer',
              }}
            >
              <b>{c.t}</b>
              <span className="meta">Calendário 2027</span>
            </div>
          )),
      ]
    : [];
  const cal = (
    <div className="ovc">
      <div className="ovh">
        <span>
          {new Date(Y, M - 1, 15).toLocaleDateString('pt-BR', {
            month: 'long',
            year: 'numeric',
          })}
          .
        </span>
        <span>
          <button className="ic" data-act="ovm" data-d="-1" aria-label="Mês anterior">
            ‹
          </button>
          <button className="ic" data-act="ovm" data-d="1" aria-label="Próximo mês">
            ›
          </button>
        </span>
      </div>
      <div className="mcal">
        {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
          <span key={chave(d, i)} className="wd">
            {d}
          </span>
        ))}
        {[...Array(first)].map((_, i) => (
          <span key={i} />
        ))}
        {[...Array(nd)].map((_, i) => {
          const d = ym + '-' + String(i + 1).padStart(2, '0'),
            e = ev[d];
          return (
            <button
              key={i}
              className={`${d === t ? 'hoje' : ''} ${d === dsel ? 'sel' : ''}`}
              data-act="ovday"
              data-d={d}
            >
              {i + 1}
              {e ? (
                <span className="dots">
                  {[...e].map((k, i) => (
                    <i key={chave(k, i)} className={`dk${k}`} />
                  ))}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      <div className="legend">
        <span>
          <i className="dkd" />
          prazo
        </span>
        <span>
          <i className="dkc" />
          programado
        </span>
        <span>
          <i className="dkp" />
          publicado
        </span>
        <span>
          <i className="dka" />
          calendário
        </span>
        <span>
          <i className="dkr" />
          reunião
        </span>
      </div>
      {dsel ? (
        <div
          style={{
            marginTop: '8px',
          }}
        >
          <p
            className="meta"
            style={{
              margin: '0 0 4px',
            }}
          >
            {dmy(dsel)}
          </p>
          {ou(dayItems) || <p className="empty">Nada neste dia.</p>}
        </div>
      ) : null}
      <button
        className="btn pri"
        data-act="ovpauta"
        style={{
          marginTop: '10px',
          width: '100%',
        }}
      >
        + Nova pauta{dsel ? ' em ' + dmy(dsel) : ''}
      </button>
    </div>
  );
  const cardT = (
    <div className="ovc">
      <div className="ovh">
        <span>Para fazer hoje.</span>
        <span className="meta">{todo.length + todoC.length}</span>
      </div>
      {todoC.map((x, i) => (
        <div key={chave(x, i)} className="todo">
          <div>
            <b>{x.b}</b>
            <span className="meta">{x.m}</span>
          </div>
          <button className="lk" data-act={x.k === 'sh' ? 'shopen' : x.k === 'm' ? 'mopen' : 'sopen'} data-id={x.id}>
            Abrir →
          </button>
        </div>
      ))}
      {todo.length || todoC.length ? (
        todo.map((x, i) => (
          <div key={chave(x, i)} className="todo">
            <div>
              <b>{x.title}</b>
              <span className="meta">
                {coName(x.companyId) || ''}
                {x.due
                  ? ' · ' +
                    (x.due < t ? 'atrasada desde ' + dmy(x.due) : x.due === t ? 'vence hoje' : 'até ' + dmy(x.due))
                  : ''}
                {x.status === 'approval' || x.needsApproval ? ' · aprovação' : ''}
              </span>
            </div>
            <button className="lk" data-act="open" data-id={x.id}>
              Abrir →
            </button>
          </div>
        ))
      ) : (
        <p className="empty">Nada urgente para hoje.</p>
      )}
    </div>
  );
  /* fluxo do mês */
  const mo = t.slice(0, 7),
    inMo = (x) => sDate(x).startsWith(mo) || (x.plan || '').startsWith(mo) || (x.pub || '').startsWith(mo);
  const C = S.social.filter((x) => x.src !== 'meta' && inMo(x)),
    pubM = ig.filter((x) => (x.pub || '').startsWith(mo)).length;
  const stg: [string, number][] = [
    ['Pautas', C.filter((x) => x.st === 'ideia').length],
    ['Em produção', C.filter((x) => x.st === 'prod').length],
    ['Em aprovação', C.filter((x) => x.st === 'rev').length],
    ['Aprovados', C.filter((x) => x.st === 'aprov').length],
    ['Programados', C.filter((x) => x.st === 'agend').length],
    ['Publicados', pubM],
  ];
  const smx = Math.max(1, ...stg.map((x) => x[1]));
  const cardFlow = (
    <div className="ovc">
      <div className="ovh">
        <span>Fluxo do mês.</span>
        <button className="lk" data-act="ovgo" data-v="social" data-t="prod">
          Abrir produção →
        </button>
      </div>
      <div className="pipe">
        {stg.map(([l, v], i) => (
          <div key={i}>
            <b>{v}</b>
            <span>{l}</span>
            <i
              style={{
                width: `${Math.max(4, (v / smx) * 100)}%`,
                opacity: 0.45 + i * 0.13,
              }}
            />
          </div>
        ))}
      </div>
      <p
        className="empty"
        style={{
          marginTop: '8px',
        }}
      >
        Etapas do quadro de Produção em Redes sociais, para conteúdos com data neste mês. Publicados conta as postagens
        reais do Instagram.
      </p>
    </div>
  );
  /* mês no feed */
  const fm = S.ovfm || mo,
    fP = ig.filter((x) => (x.pub || '').startsWith(fm)).sort((a, b) => ((b.pub || '') < (a.pub || '') ? -1 : 1)),
    fF = S.social
      .filter(
        (x) =>
          x.src !== 'meta' && !['pub', 'espera', 'ideia'].includes(x.st) && sDate(x).startsWith(fm) && sDate(x) >= t,
      )
      .sort((a, b) => (sDate(a) < sDate(b) ? -1 : 1));
  const cardFeed = (
    <div className="ovc">
      <div className="ovh">
        <span>Mês no feed.</span>
        <span>
          <button className="ic" data-act="ovfm" data-d="-1" aria-label="Mês anterior">
            ‹
          </button>
          <span
            className="meta"
            style={{
              margin: '0 6px',
            }}
          >
            {ymLab(fm)}
          </span>
          <button className="ic" data-act="ovfm" data-d="1" aria-label="Próximo mês">
            ›
          </button>
        </span>
      </div>
      <div className="pchips">
        <span className="tag au">{fP.length} publicados</span>
        <span className="tag ma">{fF.length} futuros</span>
        <button
          className="lk"
          data-act="feed"
          style={{
            marginLeft: 'auto',
          }}
        >
          Ver feed completo →
        </button>
      </div>
      {fP.length || fF.length ? (
        <div className="mfeed">
          {fP.slice(0, 12).map((x, i) => {
            return (
              <a
                key={chave(x, i)}
                href={x.link || '#'}
                target="_blank"
                rel="noopener"
                title={x.t}
                style={
                  {
                    '--fc': COC[x.co] || '#2a397b',
                  } as CSS
                }
              >
                {thumbPost(x) ? (
                  <img src={thumbPost(x)} alt={x.t} loading="lazy" />
                ) : (
                  <span>{x.t.slice(0, 40)}</span>
                )}
                <em>{dmy(x.pub)}</em>
              </a>
            );
          })}
          {fF.slice(0, 6).map((x, i) => (
            <button key={chave(x, i)} className="fut" data-act="sopen" data-id={x.id} title={x.t}>
              {thumbOf(x) ? <img src={thumbOf(x)} alt={x.t} loading="lazy" /> : <span>{x.t.slice(0, 46)}</span>}
              <em>{dmy(sDate(x))}</em>
            </button>
          ))}
        </div>
      ) : (
        <p className="empty">Nenhuma publicação nem conteúdo programado neste mês.</p>
      )}
    </div>
  );
  /* operação */
  const byCo = {},
    byP = {};
  s.O.forEach((x) => {
    const c = coName(x.companyId) || 'Sem empresa';
    byCo[c] = (byCo[c] || 0) + 1;
    const p = pName(x.assigneeId) || 'A definir';
    byP[p] = (byP[p] || 0) + 1;
  });
  const k = (n, l, f, c = '') => (
    <button className={`kpi ${c || ''}`} data-act="kpi" data-k={f}>
      <b>{n}</b>
      <span>{l}</span>
    </button>
  );
  return (
    <div className="ovw">
      <div className="ovtop">
        <div>
          <p className="crumb">
            Gestão · Visão geral · {wday()}, {dmy(t)}
          </p>
          <h1>{greet()}, {quem()}.</h1>
          <p className="ovsub">{sub}.</p>
        </div>
        <div className="ovact">
          <Campo type="search" id="ovq" className="spill" placeholder="Buscar demanda, conteúdo…" aria-label="Buscar" />
          <button className="btn mob" data-act="chat">
            Assistente
          </button>
          <button className="btn" data-act="snew" data-st="ideia">
            + Novo conteúdo
          </button>
          <button className="btn pri" data-act="new">
            + Nova demanda
          </button>
        </div>
      </div>
      <div className="ovrow">
        {cardF}
        {cardA}
        <div className="ovcol">
          {cardT}
          {cal}
        </div>
      </div>
      <div className="ovrow2">
        {cardFlow}
        {cardFeed}
      </div>
      <p
        className="crumb"
        style={{
          margin: '26px 0 8px',
        }}
      >
        Operação.
      </p>
      <div className="kpis k4">
        {k(s.today.length, 'Vencem hoje', 'today')}
        {k(s.late.length, 'Atrasadas', 'late', s.late.length ? 'alert' : '')}
        {k(s.appr.length, 'Aguardando aprovação', 'approval')}
        {k(s.O.length, 'Abertas', 'open')}
      </div>
      <div className="minis">
        {[
          [s.week.length, 'Próximos 7 dias', 'week'],
          [s.urgent.length, 'Críticas e altas', 'urgent'],
          [s.wait.length, 'Aguardando terceiros', 'waiting'],
          [s.plan.length, 'Pendentes de planejar', 'plan'],
          [s.stale.length, 'Paradas há 5+ dias', 'stale'],
        ].map(([n, l, f], i) => (
          <button key={i} data-act="kpi" data-k={f}>
            <b>{n}</b> {l}
          </button>
        ))}
      </div>
      <div className="ovrow3">
        <div className="ovc">
          <div className="ovh">
            <span>Precisa de atenção.</span>
          </div>
          {rows(
            sortT([...s.late, ...s.today.filter((x) => !s.late.includes(x))]).slice(0, 6),
            'Nada atrasado nem vencendo hoje.',
          )}
        </div>
        <div className="ovc">
          <div className="ovh">
            <span>Demandas abertas por empresa.</span>
          </div>
          {bars(byCo)}
        </div>
        <div className="ovc">
          <div className="ovh">
            <span>Carga por responsável.</span>
          </div>
          {bars(byP, 'g')}
          <p
            className="empty"
            style={{
              marginTop: '8px',
            }}
          >
            Quantidade de demandas abertas. Não é medida de desempenho.
          </p>
        </div>
      </div>
    </div>
  );
}
