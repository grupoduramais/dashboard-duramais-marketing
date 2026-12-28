import { Fragment } from 'react';
import { MES, SST, COC } from '@/lib/constantes';
import { today, dmy, nfmt } from '@/lib/util';
import { coName, sDate, thumbOf, tsOf } from '@/lib/seletores';
import { bars } from '@/ui/partes';
import { S } from '@/lib/estado';
import { chave, ou, type CSS, Select } from '@/ui/campos';

export function PreviaFeed() {
  const t = today(),
    igp = S.profiles.filter((p) => p.active !== false && p.net === 'Instagram' && (!S.sco || p.co === S.sco));
  if (!igp.length) return <p className="none">Nenhum perfil de Instagram cadastrado para esta empresa.</p>;
  const p = igp.find((x) => x.id === S.fprof) || igp[0],
    co = p.co,
    ym = t.slice(0, 7);
  const fut = S.social
    .filter(
      (x) =>
        x.co === co &&
        !x.matchedTo &&
        ['prod', 'rev', 'aprov', 'agend'].includes(x.st) &&
        (x.net || ['Instagram']).includes('Instagram') &&
        x.fo !== 'Stories' &&
        sDate(x) &&
        sDate(x) >= t,
    )
    .sort((a, b) => (sDate(a) < sDate(b) ? 1 : -1));
  const pub = S.social
    .filter(
      (x) =>
        x.co === co &&
        x.st === 'pub' &&
        !x.matchedTo &&
        x.pub &&
        (x.net || ['Instagram']).includes('Instagram') &&
        x.fo !== 'Stories',
    )
    .sort((a, b) => (b.pub + (tsOf(b) || '') < a.pub + (tsOf(a) || '') ? -1 : 1));
  const sv = S.feedprev.find((f) => f.id === S.fpv && f.co === co),
    ids = sv ? sv.ids : null;
  const tile = (x, f) => {
    const th = thumbOf(x);
    return (
      <button
        className={`ft2 ${f ? 'fu' : ''}`}
        data-act="sopen"
        data-id={x.id}
        style={
          {
            '--fc': COC[x.co] || '#2a397b',
          } as CSS
        }
        title={x.t}
      >
        {th ? <img src={th} alt={x.t} loading="lazy" /> : <span>{x.t.slice(0, 60)}</span>}
        <em>
          {f ? SST[x.st] + ' · ' : ''}
          {dmy(sDate(x))}
        </em>
      </button>
    );
  };
  const grid = ids ? (
    ids
      .map((id) => S.social.find((x) => x.id === id))
      .filter(Boolean)
      .map((x, i) => <Fragment key={chave(x, i)}>{tile(x, x.st !== 'pub')}</Fragment>)
  ) : (
    <>
      {fut.map((x, i) => (
        <Fragment key={chave(x, i)}>{tile(x, true)}</Fragment>
      ))}
      {pub.slice(0, 30).map((x, i) => (
        <Fragment key={chave(x, i)}>{tile(x, false)}</Fragment>
      ))}
    </>
  );
  const pubM = pub.filter((x) => x.pub.startsWith(ym)).length,
    futM = fut.filter((x) => sDate(x).startsWith(ym)).length,
    prodN = S.social.filter((x) => x.co === co && ['prod', 'rev'].includes(x.st)).length,
    meta = Math.round(new Date(+ym.slice(0, 4), +ym.slice(5, 7), 0).getDate() / (p.freq || 3));
  const mon = S.social.filter(
    (x) => x.co === co && !x.matchedTo && (sDate(x) || '').startsWith(ym) && x.st !== 'espera',
  );
  const pc = {},
    fc = {};
  mon.forEach((x) => {
    const k = x.pil || 'Sem área definida';
    pc[k] = (pc[k] || 0) + 1;
    const f = x.fo || 'Sem formato';
    fc[f] = (fc[f] || 0) + 1;
  });
  const saved = S.feedprev.filter((f) => f.co === co).sort((a, b) => (a.at < b.at ? 1 : -1));
  return (
    <>
      <div className="sbar">
        <Select id="fprof" aria-label="Perfil">
          {igp.map((x, i) => (
            <option key={chave(x, i)} value={x.id} selected={x.id === p.id}>
              {x.handle || coName(x.co)}
            </option>
          ))}
        </Select>
        {sv ? (
          <>
            <span className="meta">Mostrando a prévia guardada “{sv.name}”</span>
            <button className="btn" data-act="fpv" data-id="">
              Voltar ao feed atual
            </button>
          </>
        ) : (
          <button className="btn" data-act="fsave" data-c={co}>
            Guardar esta prévia
          </button>
        )}
      </div>
      <div className="fwrap">
        <div>
          <div className="fhead">
            <b>{p.handle || coName(co)}</b>
            <span className="meta">
              {p.followers ? nfmt(p.followers) + ' seguidores · ' : ''}
              {fut.length} futuro{fut.length !== 1 ? 's' : ''} · {pub.length} publicado{pub.length !== 1 ? 's' : ''}
            </span>
          </div>
          <div className="fgrid3">{ou(grid) || <p className="none">Nada para mostrar.</p>}</div>
          <p className="src">
            Ordem do feed: os conteúdos futuros (tracejados) ficam no topo, do mais distante para o mais próximo,
            seguidos do que já está publicado. Stories ficam fora da grade.
          </p>
        </div>
        <div
          style={{
            display: 'grid',
            gap: '14px',
            alignContent: 'start',
          }}
        >
          <div className="ovc">
            <div className="ovh">
              <span>{MES[+ym.slice(5, 7) - 1]}.</span>
            </div>
            <div className="tri">
              <div>
                <b>{pubM}</b>
                <span>Publicados</span>
              </div>
              <div>
                <b>{futM}</b>
                <span>Ainda programados</span>
              </div>
              <div>
                <b>{prodN}</b>
                <span>Em produção</span>
              </div>
            </div>
            <p className="empty">
              Meta de frequência: cerca de {meta} posts no mês (um a cada {p.freq || 3} dias).
            </p>
          </div>
          <div className="ovc">
            <div className="ovh">
              <span>Linha editorial do mês.</span>
            </div>
            {mon.length ? (
              <>
                <p className="meta">Por área / pilar</p>
                {bars(pc)}
                <p
                  className="meta"
                  style={{
                    marginTop: '8px',
                  }}
                >
                  Por formato
                </p>
                {bars(fc)}
              </>
            ) : (
              <p className="empty">Nenhum conteúdo com data neste mês.</p>
            )}
          </div>
          <div className="ovc">
            <div className="ovh">
              <span>Prévias guardadas.</span>
            </div>
            {saved.length ? (
              saved.map((f, i) => (
                <div key={chave(f, i)} className="ed">
                  <span
                    style={{
                      flex: '1',
                    }}
                  >
                    {f.name}
                    <br />
                    <span className="meta">{f.ids.length} itens</span>
                  </span>
                  <button className="btn" data-act="fpv" data-id={f.id}>
                    Ver
                  </button>
                  <button className="btn dng" data-act="fdel" data-id={f.id}>
                    Excluir
                  </button>
                </div>
              ))
            ) : (
              <p className="empty">Guarde uma prévia para comparar o feed planejado com o que foi ao ar.</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
