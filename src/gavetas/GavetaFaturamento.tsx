import { brl, sum } from '@/lib/util';
import { S, mostrar } from '@/lib/estado';
import { Area, Campo } from '@/ui/campos';

/** Metas e estimativas da aba Faturamento: campo no registro e nome na tela. */
export const PLANO: [string, string][] = [
  ['conpel2025', 'Conpel 2025'],
  ['conpel2026', 'Conpel 2026 (estimado)'],
  ['conpelGrowth', 'Crescimento da Conpel em 2026 (%)'],
  ['conpelAvg2025', 'Média mensal da Conpel em 2025'],
  ['conpelAvg2026', 'Média mensal da Conpel em 2026'],
  ['conpelMonthPlan', 'Conpel por mês: previsto'],
  ['conpelMonthReal', 'Conpel por mês: realizado'],
  ['group2026Plan', 'Grupo 2026: previsto'],
  ['group2026Est', 'Grupo 2026: estimado'],
  ['group2027Goal', 'Meta do grupo 2027'],
  ['invest2026', 'Investimento 2026'],
  ['invest2027', 'Teto de investimento 2027'],
];
const texto = (L: any[][]) => L.map((l) => l.map((v) => (typeof v === 'number' ? String(v).replace('.', ',') : (v ?? ''))).join('\t')).join('\n');

export function openFat() {
  const de = (id: string): any => S.rev.find((x) => x.id === id) || {};
  const M = de('m12'), A = de('annual'), P = de('plan');
  S.open = 'fat';
  S.draft = null;
  const fonte = (k: string, d: any) => (
    <div className="fg">
      <label className="f">
        Fonte
        <Campo id={k + '_src'} value={d.source || ''} placeholder="Ex.: planilha da Diretoria de out/26" />
      </label>
      <label className="f">
        Link da fonte
        <Campo id={k + '_url'} type="url" value={d.url || ''} placeholder="https://…" />
      </label>
    </div>
  );
  mostrar(
    <>
      <div className="dh">
        <h2>Atualizar faturamento</h2>
        <button className="btn" data-act="close" aria-label="Fechar">
          ✕
        </button>
      </div>
      <div className="db">
        <p className="meta" style={{ marginTop: 0 }}>
          Copie a tabela na planilha e cole aqui. A Conpel e as linhas de total ficam de fora da soma.
          {M.rows ? ` Hoje: ${M.months[0]} a ${M.months.at(-1)}, ${brl(sum(M.rows.map(sum)))}.` : ''}
        </p>
        <p className="sec">Mensal por empresa</p>
        <label className="f">
          Meses nas linhas, empresas nas colunas
          <Area
            id="ft_m12"
            rows={8}
            wrap="off"
            placeholder={'Mês\tStamp AM\tDuraMais Recicla'}
            value={M.rows ? texto([['Mês', ...M.cols], ...M.rows.map((r: any[], i: number) => [M.months[i], ...r])]) : ''}
          />
        </label>
        {fonte('ft_m12', M)}
        <p className="sec">Histórico anual</p>
        <label className="f">
          Empresas nas linhas, anos nas colunas
          <Area
            id="ft_annual"
            rows={6}
            wrap="off"
            placeholder={'Empresa\t2024\t2025'}
            value={A.rows ? texto([['Empresa', ...A.years.map(String)], ...A.rows.map((r: any) => [r.co, ...r.v])]) : ''}
          />
        </label>
        {fonte('ft_annual', A)}
        <p className="sec">Conpel e metas (em reais)</p>
        <div className="fg">
          {PLANO.map(([k, n]) => (
            <label className="f" key={k}>
              {n}
              <Campo id={'ft_' + k} inputMode="decimal" value={P[k] == null ? '' : P[k].toLocaleString('pt-BR')} />
            </label>
          ))}
          <label className="f">
            Meta DuraMais Sousa 2027
            <Campo id="ft_sousa2027Goal" value={P.sousa2027Goal || ''} />
          </label>
        </div>
        {fonte('ft_plan', P)}
      </div>
      <div className="df">
        <button className="btn pri" data-act="fatsave">
          Salvar
        </button>
      </div>
    </>,
  );
}
