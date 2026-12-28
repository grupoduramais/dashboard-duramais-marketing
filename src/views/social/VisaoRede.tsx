import { PERS } from '@/lib/constantes';
import { today, addD, dmy, nfmt, dayDiff, pct } from '@/lib/util';
import { coName, lastPost, inter, sumF, fAt2, sPer, sScope, pubsIn, folScope } from '@/lib/seletores';
import { mCard, chartBox } from '@/ui/partes';
import { S } from '@/lib/estado';
import { chave, type CSS, Select, Campo } from '@/ui/campos';

export function scopeBar() {
  const P = sPer(),
    igp = S.profiles.filter((p) => p.active !== false && (!S.sco || p.co === S.sco));
  return (
    <div className="sbar">
      <Select id="sprof" aria-label="Perfil">
        <option value="">{S.sco ? 'Todos os perfis de ' + coName(S.sco) : 'Todos os perfis do Grupo'}</option>
        {igp.map((p, i) => (
          <option key={chave(p, i)} value={p.id} selected={p.id === S.sprof}>
            {(p.handle || coName(p.co)) + ' · ' + p.net}
          </option>
        ))}
      </Select>
      <div className="pchips">
        {PERS.map(([k, l], i) => (
          <button key={i} className={(S.sper || '30') === k ? 'on' : ''} data-act="sper" data-k={k}>
            {l}
          </button>
        ))}
      </div>
      {(S.sper || '30') === 'custom' ? (
        <span className="sdates">
          <Campo type="date" id="sfrom" value={P.a} aria-label="De" /> a{' '}
          <Campo type="date" id="sto" value={P.b} aria-label="Até" />
        </span>
      ) : null}
      <span className="meta">
        {dmy(P.a)}/{P.a.slice(2, 4)} a {dmy(P.b)}/{P.b.slice(2, 4)} · comparado com {dmy(P.pa)} a {dmy(P.pb)}
      </span>
    </div>
  );
}

export function VisaoRede() {
  const t = today(),
    sc = sScope(),
    P = sPer(),
    cur = pubsIn(P.a, P.b, sc),
    prev = pubsIn(P.pa, P.pb, sc);
  const fp = folScope(sc).filter((p) => p.followers != null || (p.fhist || []).length);
  const fsum = (d) =>
    fp.length && fp.every((p) => fAt2(p, d) != null) ? fp.reduce((s, p) => s + fAt2(p, d), 0) : null;
  const fCur =
      fsum(P.b) ??
      (P.b === t && fp.length && fp.every((p) => p.followers != null)
        ? fp.reduce((s, p) => s + (+p.followers || 0), 0)
        : null),
    fPrev = fsum(P.pb);
  const sm = (a, f) => a.reduce((s, x) => s + (+x[f] || 0), 0);
  const it = [cur.reduce((s, x) => s + inter(x), 0), prev.reduce((s, x) => s + inter(x), 0)];
  const R = [sumF(cur, 'reach'), sumF(prev, 'reach')],
    V = [sumF(cur, 'views'), sumF(prev, 'views')],
    SH = [sumF(cur, 'shares'), sumF(prev, 'shares')],
    SV = [sumF(cur, 'saves'), sumF(prev, 'saves')];
  const eng = (a) => {
    const wr = a.filter((x) => +x.reach > 0);
    if (wr.length)
      return {
        v: (wr.reduce((s, x) => s + inter(x), 0) / wr.reduce((s, x) => s + +x.reach, 0)) * 100,
        b: 'alcance',
      };
    return null;
  };
  const E = [eng(cur), eng(prev)],
    eFol = fCur && cur.length ? (it[0] / cur.length / fCur) * 100 : null,
    eFolP = fPrev && prev.length ? (it[1] / prev.length / fPrev) * 100 : null;
  const man = (x) => (x ? `lançado em ${x.n} post${x.n > 1 ? 's' : ''}` : 'sem dado: lance por post');
  const cards = [
    mCard('Seguidores', fCur, fPrev, fp.length ? 'lançado em Perfis' : 'sem dado: lance em Perfis'),
    mCard('Alcance', R[0]?.v ?? null, R[1]?.v ?? null, man(R[0])),
    mCard('Visualizações', V[0]?.v ?? null, V[1]?.v ?? null, man(V[0])),
    mCard('Interações', cur.length ? it[0] : null, prev.length ? it[1] : null, 'Instagram + lançamentos'),
    E[0]
      ? mCard('Engajamento', E[0].v, E[1]?.v ?? null, 'interações ÷ alcance', pct)
      : mCard(
          'Engajamento',
          eFol,
          eFolP,
          eFol != null ? 'média por post ÷ seguidores' : 'sem alcance nem seguidores',
          pct,
        ),
    mCard('Publicações', cur.length, prev.length, 'Instagram + registros'),
    mCard('Curtidas', cur.length ? sm(cur, 'likes') : null, prev.length ? sm(prev, 'likes') : null, 'Instagram'),
    mCard(
      'Comentários',
      cur.length ? sm(cur, 'comments') : null,
      prev.length ? sm(prev, 'comments') : null,
      'Instagram',
    ),
    mCard('Compartilhamentos', SH[0]?.v ?? null, SH[1]?.v ?? null, man(SH[0])),
    mCard('Salvos', SV[0]?.v ?? null, SV[1]?.v ?? null, man(SV[0])),
  ];
  const days = [...Array(Math.min(P.n, 120))].map((_, i) => addD(P.a, i)),
    byD = (f) =>
      days.map((d) => cur.filter((x) => x.pub === d).reduce((s, x) => s + (f === 'i' ? inter(x) : +x[f] || 0), 0));
  const sv = byD('views'),
    sr = byD('reach'),
    si = byD('i'),
    nf = days.map((d) => {
      let s = 0;
      for (const p of fp) {
        const a = fAt2(p, d),
          b = fAt2(p, addD(d, -1));
        if (a != null && b != null) s += a - b;
      }
      return s;
    });
  const pr = S.profiles
    .filter((p) => p.active !== false && (!S.sco || p.co === S.sco))
    .map((p) => {
      const l = lastPost(p);
      return {
        ...p,
        l,
        d: l ? dayDiff(l, t) : null,
      };
    })
    .sort((a, b) => (b.d ?? 999) - (a.d ?? 999));
  return (
    <>
      {scopeBar()}
      <div className="mgrid">{cards}</div>
      <p
        className="meta"
        style={{
          margin: '8px 0 16px',
        }}
      >
        Curtidas, comentários e publicações vêm do Instagram pela leitura automática. Seguidores, alcance, visualizações,
        compartilhamentos e salvos não vêm nessa leitura: valem só os números lançados (em Perfis ou em cada
        post, na aba Mais vistos). Nenhum número é estimado.
      </p>
      <div className="cgrid">
        {chartBox(
          'Visualizações por dia.',
          sv,
          days,
          sv.reduce((a, b) => a + b, 0),
          'Soma das visualizações lançadas, pela data de publicação do post.',
        )}
        {chartBox(
          'Contas alcançadas por dia.',
          sr,
          days,
          sr.reduce((a, b) => a + b, 0),
          'Soma do alcance lançado, pela data de publicação do post.',
        )}
        {chartBox(
          'Interações por dia.',
          si,
          days,
          si.reduce((a, b) => a + b, 0),
          'Curtidas e comentários do Instagram, mais compartilhamentos e salvos lançados.',
        )}
        {chartBox(
          'Novos seguidores por dia.',
          nf,
          days,
          nf.reduce((a, b) => a + b, 0),
          'Diferença entre registros de seguidores lançados em Perfis.',
        )}
      </div>
      <p className="sec">Dias sem postar</p>
      {pr.length ? (
        <div className="pgrid">
          {pr.map((p, i) => {
            const lim = p.freq || 3,
              c =
                p.d == null
                  ? 'var(--mute)'
                  : p.d <= lim
                    ? 'var(--green)'
                    : p.d <= lim * 2
                      ? 'var(--orange)'
                      : 'var(--red)';
            return (
              <div
                key={chave(p, i)}
                className="prof"
                style={
                  {
                    '--sc': c,
                  } as CSS
                }
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <b>{coName(p.co)}</b>
                  <span className="meta">{p.net}</span>
                </div>
                <div className="h">
                  {p.url && /^https:\/\//.test(p.url) ? (
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener"
                      style={{
                        color: 'var(--navy)',
                      }}
                    >
                      {p.handle || 'abrir perfil'}
                    </a>
                  ) : (
                    p.handle || '@ a definir'
                  )}
                  {p.followers ? ' · ' + nfmt(p.followers) + ' seguidores' : ''}
                </div>
                <div className="d">{p.d == null ? '—' : p.d}</div>
                <div className="h">
                  {p.d == null
                    ? 'Sem postagem registrada'
                    : p.d === 0
                      ? 'Postou hoje'
                      : (p.d === 1 ? 'dia' : 'dias') + ' sem postar · última em ' + dmy(p.l)}{' '}
                  · meta: a cada {lim} dia{lim > 1 ? 's' : ''}
                  {p.avgEng != null ? (
                    <>
                      <br />
                      Média de {nfmt(p.avgEng)} interações por post (últimos {p.recent})
                    </>
                  ) : null}
                  {p.igId ? null : (
                    <>
                      <br />
                      Sem ligação com o Meta
                    </>
                  )}
                </div>
                <div className="acts">
                  <button className="btn" data-act="feedp" data-c={p.co}>
                    Ver feed
                  </button>
                  <button className="btn" data-act="spostei" data-id={p.id}>
                    Postei hoje
                  </button>
                  <button className="btn" data-act="popen" data-id={p.id}>
                    Editar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="none">Nenhum perfil cadastrado. Cadastre em Perfis.</p>
      )}
    </>
  );
}
