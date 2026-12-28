import { norm, today, fmtDay } from '@/lib/util';
import { noteDay } from '@/lib/seletores';
import { S } from '@/lib/estado';
import { ou, chave, Area, Campo } from '@/ui/campos';

export function Anotacoes() {
  const d = noteDay(),
    n = S.notes.find((x) => x.id === d),
    q = norm(S.nq || '');
  const list = S.notes
    .filter((x) => (x.text || '').trim() && (!q || norm(x.text).includes(q)))
    .sort((a, b) => (a.id < b.id ? 1 : -1));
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
            Bloco de notas diário
          </p>
          <h1>Anotações</h1>
        </div>
      </div>
      <div className="nwrap">
        <div className="card npad">
          <div className="nhead">
            <button className="btn" data-act="nday" data-d="-1" aria-label="Dia anterior">
              ‹
            </button>
            <Campo type="date" id="ndate" value={d} aria-label="Data" />
            <button className="btn" data-act="nday" data-d="1" aria-label="Próximo dia">
              ›
            </button>
            {d !== today() ? (
              <button className="btn" data-act="nday" data-d="0">
                Hoje
              </button>
            ) : null}
          </div>
          <p className="nday">{fmtDay(d)}</p>
          <Area
            id="nt"
            placeholder="Escreva livremente: ideias, recados, o que ficou combinado em reuniões…"
            aria-label="Anotações do dia"
            value={n?.text || ''}
          />
          <p className="meta" id="ntSt" />
        </div>
        <div className="card">
          <h2>Dias anteriores</h2>
          <Campo
            type="search"
            id="nq"
            placeholder="Buscar nas anotações"
            value={S.nq || ''}
            aria-label="Buscar nas anotações"
            className="nsearch"
          />
          {ou(list.map((x, i) => (
            <button key={chave(x, i)} className={`nitem ${x.id === d ? 'on' : ''}`} data-act="nopen" data-d={x.id}>
              <b>{fmtDay(x.id)}</b>
              <span>{(x.text || '').trim().split('\n')[0].slice(0, 90)}</span>
            </button>
          ))) || <p className="none">Nenhuma anotação ainda.</p>}
        </div>
      </div>
    </>
  );
}
