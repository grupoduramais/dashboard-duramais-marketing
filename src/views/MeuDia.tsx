import { wday, dmy } from '@/lib/util';
import { sortT, stats } from '@/lib/seletores';
import { rows } from '@/ui/partes';

export function MeuDia() {
  const s = stats();
  const nod = sortT(s.urgent.filter((t) => !t.due));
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
            {wday()}, {dmy(s.d)}
          </p>
          <h1>Meu dia</h1>
        </div>
        <button className="btn pri" data-act="new">
          Nova demanda
        </button>
      </div>
      <div className="list">
        <p className="sec">Atrasadas</p>
        {rows(sortT(s.late), 'Nenhuma atrasada.')}
        <p className="sec">Vencem hoje</p>
        {rows(sortT(s.today), 'Nada vence hoje.')}
        <p className="sec">Críticas e altas sem prazo</p>
        {rows(nod, 'Nenhuma.')}
        <p className="sec">Pendentes de planejar</p>
        {rows(sortT(s.plan), 'Nada aguardando planejamento.')}
        <p className="sec">Cobrar de terceiros</p>
        {rows(sortT(s.wait), 'Nada aguardando terceiros.')}
        <p className="sec">Aguardando aprovação</p>
        {rows(sortT(s.appr), 'Nada aguardando aprovação.')}
        <p className="sec">Próximos 7 dias</p>
        {rows(sortT(s.week.filter((t) => t.due > s.d)), 'Nada nos próximos dias.')}
      </div>
    </>
  );
}
