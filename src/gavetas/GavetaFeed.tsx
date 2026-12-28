import { COC, FIC } from '@/lib/constantes';
import { today, dmy } from '@/lib/util';
import { thumbPost, coName } from '@/lib/seletores';
import { S, mostrar } from '@/lib/estado';
import { chave, Vivo, type CSS } from '@/ui/campos';

export function openFeed() {
  S.open = 'feed';
  S.draft = null;
  if (!S.fm) S.fm = today().slice(0, 7);
  if (S.fco == null) S.fco = S.sco || '';
  renderFeed();
}

export function renderFeed() {
  const ym = S.fm,
    [y, m] = ym.split('-').map(Number),
    mes = new Date(y, m - 1, 15).toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric',
    });
  const posts = S.social
    .filter((x) => x.src === 'meta' && (x.pub || '').startsWith(ym) && (!S.fco || x.co === S.fco))
    .sort((a, b) =>
      (b.pub || '') < (a.pub || '') ? -1 : b.pub === a.pub ? ((b.createdAt || '') < (a.createdAt || '') ? -1 : 1) : 1,
    );
  const prof = S.fco ? S.profiles.find((p) => p.co === S.fco && p.net === 'Instagram') : null;
  const cos = [...new Set(S.profiles.filter((p) => p.igId).map((p) => p.co))];
  const lk = posts.reduce((s, x) => s + (x.likes || 0), 0),
    cm = posts.reduce((s, x) => s + (x.comments || 0), 0);
  const best = posts.slice().sort((a, b) => (b.eng || 0) - (a.eng || 0))[0];
  mostrar(
    <>
      <div className="dh">
        <h2>Feed do Instagram · {mes}</h2>
        <button className="btn" data-act="fmon" data-d="-1" aria-label="Mês anterior">
          ‹
        </button>
        <button className="btn" data-act="fmon" data-d="1" aria-label="Próximo mês">
          ›
        </button>
        <button className="btn" data-act="close" aria-label="Fechar">
          ✕
        </button>
      </div>
      <div className="db">
        <div className="cochips">
          <button className={S.fco ? '' : 'on'} data-act="fco" data-c="">
            Todos os perfis
          </button>
          {cos.map((c, i) => (
            <button key={chave(c, i)} className={S.fco === c ? 'on' : ''} data-act="fco" data-c={c}>
              {coName(c)}
            </button>
          ))}
        </div>
        <div
          className="fhead"
          style={
            {
              '--fc': COC[S.fco] || '#2a397b',
            } as CSS
          }
        >
          <span className="av">
            {S.fco
              ? coName(S.fco)
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
              : 'GD'}
          </span>
          <div>
            <b>{prof?.handle || 'Todos os perfis do Grupo'}</b>
            {prof && String(prof.url || '').startsWith('https://') ? (
              <>
              {' '}
              <a
                href={prof.url}
                target="_blank"
                rel="noopener"
                className="btn"
                style={{
                  minHeight: '30px',
                  padding: '3px 10px',
                  fontSize: '12px',
                  marginLeft: '6px',
                }}
              >
                Abrir feed no Instagram
              </a>
              </>
            ) : null}
            <div className="fnums">
              <span>
                <b>{posts.length}</b>publicações
              </span>
              <span>
                <b>{lk.toLocaleString('pt-BR')}</b>curtidas
              </span>
              <span>
                <b>{cm.toLocaleString('pt-BR')}</b>comentários
              </span>
            </div>
          </div>
        </div>
        {best ? (
          <p
            className="meta"
            style={{
              margin: '0 0 10px',
            }}
          >
            Destaque do mês: <b>{best.t}</b> ({coName(best.co)}, {dmy(best.pub)}) com {best.eng || 0} interações.
          </p>
        ) : null}
        {posts.length ? (
          <div className="fgrid">
            {posts.map((x, i) => (
              <Vivo key={chave(x, i)}>
                {() => {
                  const ph = thumbPost(x);
                  return (
                    <a
                      className={`ftile${ph ? ' ph' : ''}`}
                      style={
                        {
                          '--fc': COC[x.co] || '#2a397b',
                        } as CSS
                      }
                      href={x.link || '#'}
                      target="_blank"
                      rel="noopener"
                      title={x.caption || x.t}
                    >
                      {ph ? <img src={ph} alt={x.t} loading="lazy" /> : null}
                      <span className="ty">{FIC[x.fo] || ''}</span>
                      {ph ? null : <span className="cap">{(x.caption || x.t).slice(0, 180)}</span>}
                      <span className="st">
                        <span>
                          {dmy(x.pub)}
                          {S.fco ? '' : ' · ' + coName(x.co).replace('DuraMais ', '')}
                        </span>
                        <span>
                          ♥ {x.likes ?? '—'} · 💬 {x.comments ?? '—'}
                        </span>
                      </span>
                    </a>
                  );
                }}
              </Vivo>
            ))}
          </div>
        ) : (
          <p className="none">Nenhuma postagem do Instagram registrada neste mês para este filtro.</p>
        )}
        <p
          className="src"
          style={{
            marginTop: '12px',
          }}
        >
          Cada quadro abre a postagem no Instagram. As imagens são miniaturas guardadas no sistema e atualizadas pela
          sincronização diária; postagens novas aparecem com a legenda até a miniatura ser baixada.
        </p>
      </div>
    </>,
  );
}
