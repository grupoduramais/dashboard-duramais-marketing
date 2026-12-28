import { ST, PR, SC } from '@/lib/constantes';
import { coName, pName, filtered } from '@/lib/seletores';
import { due, pill, rows, opts, coOpts, pOpts } from '@/ui/partes';
import { S } from '@/lib/estado';
import { ou, chave, type CSS, Select, Campo, Check } from '@/ui/campos';

export function Demandas() {
  const f = S.f,
    a = filtered();
  const bar = (
    <div className="bar2">
      <Campo type="search" id="fq" placeholder="Buscar por título ou código" value={f.q} aria-label="Buscar" />
      <Select data-flt="co" aria-label="Empresa">
        {coOpts(f.co, 'Todas as empresas')}
      </Select>
      <Select data-flt="who" aria-label="Responsável">
        <option value="">Todos os responsáveis</option>
        <option value="none" selected={f.who === 'none'}>
          A definir
        </option>
        {pOpts(f.who)}
      </Select>
      <Select data-flt="st" aria-label="Status">
        {opts(ST, f.st, 'Todos os status')}
      </Select>
      <Select data-flt="pr" aria-label="Prioridade">
        {opts(PR, f.pr, 'Todas as prioridades')}
      </Select>
      <label className="meta">
        <Check type="checkbox" data-flt="done" checked={!!f.done} /> Mostrar concluídas
      </label>
    </div>
  );
  let body;
  if (S.mode === 'table')
    body = (
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Demanda</th>
              <th>Empresa</th>
              <th>Responsável</th>
              <th>Prazo</th>
              <th>Prioridade</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {ou(a.map((t, i) => (
              <tr key={chave(t, i)}>
                <td className="meta">{t.code}</td>
                <td className="t" data-act="open" data-id={t.id}>
                  {t.title}
                </td>
                <td>
                  <Select className="cell" data-inl="companyId" data-id={t.id}>
                    {coOpts(t.companyId, '—')}
                  </Select>
                </td>
                <td>
                  <Select className="cell" data-inl="assigneeId" data-id={t.id}>
                    {pOpts(t.assigneeId, 'A definir')}
                  </Select>
                </td>
                <td>
                  <Campo type="date" className="cell" data-inl="due" data-id={t.id} value={t.due || ''} />
                </td>
                <td>
                  <Select className="cell" data-inl="priority" data-id={t.id}>
                    {opts(PR, t.priority)}
                  </Select>
                </td>
                <td>
                  <Select className="cell" data-inl="status" data-id={t.id}>
                    {opts(ST, t.status)}
                  </Select>
                </td>
              </tr>
            ))) || (
              <tr>
                <td colSpan={7} className="none">
                  Nenhuma demanda com esses filtros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  else if (S.mode === 'kanban') {
    const cols = Object.keys(ST).filter((k) => f.done || (k !== 'done' && k !== 'canceled'));
    const ini = (id) => {
      const n = pName(id);
      return n
        ? n
            .split(/\s+/)
            .slice(0, 2)
            .map((w) => w[0])
            .join('')
            .toUpperCase()
        : '';
    };
    body = (
      <div className="board">
        {cols.map((k, ix) => {
          const c = a.filter((t) => t.status === k);
          return (
            <div
              key={chave(k, ix)}
              className="col"
              data-col={k}
              style={
                {
                  '--cc': SC[k] || '#8a8fa3',
                } as CSS
              }
            >
              <h3>
                <span className="sp">{ST[k]}</span>
                <span className="mute">{c.length}</span>
              </h3>
              <div className="cards">
                {c.map((t, ix) => {
                  const ck = t.checklist || [],
                    dn = ck.filter((x) => x.d).length,
                    i = ini(t.assigneeId);
                  return (
                    <div key={chave(t, ix)} className="kc" draggable data-drag={t.id} data-act="open" data-id={t.id}>
                      <div className="tg">
                        <span className="co">{coName(t.companyId) || 'Sem empresa'}</span>
                        <span className="cd">{t.code || ''}</span>
                      </div>
                      <b>{t.title}</b>
                      <div className="ft">
                        {pill(t)}
                        {due(t)}
                        {ck.length ? (
                          <span className="ck">
                            ☑ {dn}/{ck.length}
                          </span>
                        ) : null}
                        <span
                          style={{
                            marginLeft: 'auto',
                          }}
                          className={`av${i ? '' : ' none'}`}
                          title={pName(t.assigneeId) || 'A definir'}
                        >
                          {i || '?'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <button className="addc" data-act="newin" data-st={k}>
                + Nova demanda
              </button>
            </div>
          );
        })}
      </div>
    );
  } else body = <div className="list">{rows(a, 'Nenhuma demanda com esses filtros.')}</div>;
  return (
    <>
      <div className="top">
        <h1>Demandas</h1>
        <div
          style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
          }}
        >
          <div className="seg" role="tablist">
            {[
              ['list', 'Lista'],
              ['table', 'Tabela'],
              ['kanban', 'Kanban'],
            ].map(([k, l], i) => (
              <button key={i} className={S.mode === k ? 'on' : ''} data-act="mode" data-m={k}>
                {l}
              </button>
            ))}
          </div>
          {S.mode === 'kanban' ? (
            <button className="btn" data-act="wide">
              {S.wide ? 'Sair do modo ampliado' : 'Ampliar quadro'}
            </button>
          ) : null}
          <button className="btn pri" data-act="new">
            Nova demanda
          </button>
        </div>
      </div>
      {bar}
      <p
        className="meta"
        style={{
          margin: '-6px 0 10px',
        }}
      >
        {a.length} demanda{a.length === 1 ? '' : 's'}
      </p>
      {body}
    </>
  );
}
