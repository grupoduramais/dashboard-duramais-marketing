import { norm, ago } from '@/lib/util';
import { live, coName, chText } from '@/lib/seletores';
import { rows, bars, coOpts } from '@/ui/partes';
import { S } from '@/lib/estado';
import { ou, chave, Select, Campo } from '@/ui/campos';

export function Historico() {
  const hc = S.hc || '',
    q = norm(S.hq || '');
  const done = live()
    .filter(
      (t) =>
        (t.status === 'done' || t.status === 'canceled') &&
        (!hc || t.companyId === hc) &&
        (!q || norm(t.title + ' ' + t.code).includes(q)),
    )
    .sort((a, b) => ((b.doneAt || b.due || b.createdAt || '') > (a.doneAt || a.due || a.createdAt || '') ? 1 : -1));
  const byCo = {};
  done.forEach((t) => {
    const c = coName(t.companyId) || 'Sem empresa';
    byCo[c] = (byCo[c] || 0) + 1;
  });
  const tab = S.htab || 'done';
  return (
    <>
      <div className="top">
        <h1>Histórico</h1>
        <div className="seg">
          {[
            ['done', 'Demandas concluídas'],
            ['log', 'Alterações'],
          ].map(([k, l], i) => (
            <button key={i} className={tab === k ? 'on' : ''} data-act="htab" data-t={k}>
              {l}
            </button>
          ))}
        </div>
      </div>
      {tab === 'log' ? (
        <div className="list">
          {ou(S.logs.map((l, i) => (
            <div key={chave(l, i)} className="log">
              <b>{l.by}</b> {l.action}{' '}
              <a href="#" data-act="open" data-id={l.taskId}>
                {l.code} · {l.title}
              </a>
              <span className="meta">
                {ago(l.at)}
                {l.changes ? ' · ' + chText(l.changes) : ''}
              </span>
            </div>
          ))) || <p className="none">Sem alterações registradas.</p>}
        </div>
      ) : (
        <>
          <div className="bar2">
            <Campo
              type="search"
              id="hq"
              placeholder="Buscar no histórico"
              value={S.hq || ''}
              aria-label="Buscar no histórico"
            />
            <Select data-hf="1" aria-label="Empresa">
              {coOpts(hc, 'Todas as empresas')}
            </Select>
          </div>
          <div
            className="grid2"
            style={{
              marginBottom: '16px',
            }}
          >
            <div className="card">
              <h2>{done.length} demandas concluídas ou canceladas</h2>
              {bars(byCo, 'g')}
              <p
                className="meta"
                style={{
                  margin: '10px 0 0',
                }}
              >
                Inclui as demandas concluídas que vieram do Notion.
              </p>
            </div>
          </div>
          <div className="list">{rows(done.slice(0, 300), 'Nada no histórico.')}</div>
          {done.length > 300 ? (
            <p className="meta">Mostrando 300. Use a busca ou o filtro para achar as demais.</p>
          ) : null}
        </>
      )}
    </>
  );
}
