import { Fragment } from 'react';
import { FMTS, PIL } from '@/lib/constantes';
import { dmy } from '@/lib/util';
import { sF, sQ } from '@/lib/seletores';
import { coOpts } from '@/ui/partes';
import { S } from '@/lib/estado';
import { chave, Select, Area, Campo } from '@/ui/campos';

export function BancoPautas() {
  const items = sQ(sF().filter((x) => x.st === 'ideia')),
    cos = S.companies.filter((c) => c.active !== false);
  const groups = [...cos.map((c) => [c.id, c.name]), ['', 'Sem empresa']]
    .map(([k, n]) => [k, n, items.filter((x) => (x.co || '') === k)])
    .filter((g) => g[2].length);
  const op = S.pacc || {},
    forceOpen = !!(S.sq || '').trim() || groups.length === 1;
  const item = (x) => (
    <div className="pa">
      <div
        style={{
          flex: '1',
          minWidth: '200px',
        }}
      >
        <b>{x.t}</b>
        <span
          className="meta"
          style={{
            display: 'block',
          }}
        >
          {[x.fo, x.plan ? 'para ' + dmy(x.plan) : '', x.task ? 'ligada a demanda' : '']
            .filter(Boolean)
            .join(' · ') || 'sem formato definido'}
        </span>
        {x.rot ? (
          <span className="rot">
            {x.rot.slice(0, 160)}
            {x.rot.length > 160 ? '…' : ''}
          </span>
        ) : null}
      </div>
      <div className="pab">
        <button className="btn" data-act="sopen" data-id={x.id}>
          Abrir pauta
        </button>
        <button className="btn pri" data-act="sprod" data-id={x.id}>
          Produzir →
        </button>
      </div>
    </div>
  );
  return (
    <>
      <div
        className="ovc"
        style={{
          marginBottom: '14px',
        }}
      >
        <div className="ovh">
          <span>Nova ideia.</span>
        </div>
        <div className="qadd">
          <Campo
            id="pa_t"
            placeholder="Tema da pauta"
            style={{
              gridColumn: 'span 2',
            }}
          />
          <Select id="pa_co">{coOpts(S.sco || '', 'Empresa / frente')}</Select>
          <Select id="pa_pil">
            <option value="">Área / pilar</option>
            {PIL.map((p, i) => (
              <option key={chave(p, i)}>{p}</option>
            ))}
          </Select>
          <Select id="pa_fo">
            <option value="">Formato</option>
            {FMTS.map((f, i) => (
              <option key={chave(f, i)}>{f}</option>
            ))}
          </Select>
          <Campo type="date" id="pa_plan" aria-label="Data desejada (opcional)" />
          <Area
            id="pa_rot"
            placeholder="Roteiro ou ângulo da pauta (opcional)"
            style={{
              gridColumn: '1/-1',
              minHeight: '70px',
            }}
            value=""
          />
          <button className="btn pri" data-act="paadd">
            Salvar no banco
          </button>
        </div>
      </div>
      <p
        className="meta"
        style={{
          margin: '0 0 10px',
        }}
      >
        {items.length} pauta{items.length !== 1 ? 's' : ''}
        {S.sq ? ' encontradas para “' + S.sq + '”' : ' no banco'}. Use a busca no topo para filtrar por tema, roteiro ou
        empresa.
      </p>
      {groups.length ? (
        groups.map(([k, n, a], i) => {
          const o = forceOpen || op[k || '_'];
          const byP = {};
          a.forEach((x) => {
            (byP[x.pil || 'Sem área definida'] = byP[x.pil || 'Sem área definida'] || []).push(x);
          });
          return (
            <div key={i} className={`acc ${o ? 'open' : ''}`}>
              <button className="acch" data-act="pacc" data-k={k || '_'} aria-expanded={o ? 'true' : 'false'}>
                <span>{n}</span>
                <span className="cnt">{a.length}</span>
                <span className="chev">{o ? '−' : '+'}</span>
              </button>
              {o ? (
                <div className="accb">
                  {Object.entries<any[]>(byP).map(([p, l], i) => (
                    <Fragment key={i}>
                      <p
                        className="sec"
                        style={{
                          margin: '10px 0 6px',
                        }}
                      >
                        {p} · {l.length}
                      </p>
                      {l.map((x, i) => (
                        <Fragment key={chave(x, i)}>{item(x)}</Fragment>
                      ))}
                    </Fragment>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })
      ) : (
        <p className="none">Nenhuma pauta no banco.</p>
      )}
    </>
  );
}
