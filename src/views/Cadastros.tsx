import { live, isOpen, stats } from '@/lib/seletores';
import { S } from '@/lib/estado';
import { ou, chave, Campo } from '@/ui/campos';

export function Empresas() {
  const O = live().filter(isOpen);
  return (
    <>
      <div className="top">
        <h1>Empresas</h1>
      </div>
      <div className="list">
        {ou(S.companies.map((c, i) => (
          <div key={chave(c, i)} className="ed">
            <Campo type="text" value={c.name} data-ren="companies" data-id={c.id} aria-label="Nome" />
            <span className="meta">{O.filter((t) => t.companyId === c.id).length} abertas</span>
            <button className="btn" data-act="toggle" data-col="companies" data-id={c.id}>
              {c.active === false ? 'Ativar' : 'Desativar'}
            </button>
          </div>
        ))) || <p className="none">Nenhuma empresa cadastrada.</p>}
        <div className="ed">
          <Campo type="text" id="newCo" placeholder="Nova empresa ou unidade" aria-label="Nova empresa" />
          <button className="btn pri" data-act="addCo">
            Adicionar
          </button>
        </div>
      </div>
    </>
  );
}

export function Equipe() {
  const s = stats(),
    O = s.O,
    d = s.d;
  return (
    <>
      <div className="top">
        <h1>Equipe</h1>
      </div>
      <div className="list">
        {ou(S.people
          .filter((p) => !p.removed)
          .map((p, i) => {
            const m = O.filter((t) => t.assigneeId === p.id);
            return (
              <div key={chave(p, i)} className="ed">
                <Campo
                  type="text"
                  value={p.name}
                  data-ren="people"
                  data-id={p.id}
                  aria-label="Nome"
                  style={{
                    maxWidth: '220px',
                  }}
                />
                <Campo type="text" value={p.role || ''} data-role={p.id} placeholder="Função" aria-label="Função" />
                <span className="meta">
                  {m.length} abertas · {m.filter((t) => t.due && t.due < d).length} atrasadas ·{' '}
                  {live().filter((t) => t.assigneeId === p.id && t.status === 'done').length} concluídas
                </span>
                <button className="btn" data-act="toggle" data-col="people" data-id={p.id}>
                  {p.active === false ? 'Ativar' : 'Desativar'}
                </button>
              </div>
            );
          })) || <p className="none">Ninguém cadastrado.</p>}
        <div className="ed">
          <Campo type="text" id="newP" placeholder="Nome" aria-label="Nome" />
          <Campo type="text" id="newR" placeholder="Função" aria-label="Função" />
          <button className="btn pri" data-act="addP">
            Adicionar
          </button>
        </div>
      </div>
      <p
        className="meta"
        style={{
          marginTop: '10px',
        }}
      >
        Volume de demandas por pessoa ajuda a distribuir trabalho; não serve, sozinho, como medida de desempenho.
      </p>
    </>
  );
}
