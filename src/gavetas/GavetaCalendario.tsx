import { CST, MES } from '@/lib/constantes';
import { dmy } from '@/lib/util';
import { coName, equipeCal } from '@/lib/seletores';
import { S, mostrar } from '@/lib/estado';
import { Area, Campo, Check, chave, Select } from '@/ui/campos';

export function openCal(id) {
  const c = S.cal.find((x) => x.id === id);
  if (!c) return;
  S.open = 'cal:' + id;
  S.draft = null;
  const row = (l, v) =>
    v ? (
      <p
        style={{
          margin: '0 0 10px',
        }}
      >
        <span
          className="meta"
          style={{
            display: 'block',
          }}
        >
          {l}
        </span>
        {v}
      </p>
    ) : null;
  mostrar(
    <>
      <div className="dh">
        <h2>{c.t}</h2>
        <button className="btn" data-act="close" aria-label="Fechar">
          ✕
        </button>
      </div>
      <div className="db">
        {row(
          'Período',
          c.s ? dmy(c.s) + (c.e && c.e !== c.s ? ' a ' + dmy(c.e) : '') + '/2027' : 'Data a definir · ' + MES[c.m - 1],
        )}
        {row('Fase', c.ph)}
        {row('Empresas', (c.co || []).map(coName).join(', '))}
        {row('Tipo', (c.ty || []).join(', '))}
        {row('Campanha corporativa', c.cc)}
        {row('Canais', (c.ch || []).join(', '))}
        {row('Formato', c.fo)}
        {row('Público', c.pu)}
        {row('Indicador', c.kpi)}
        {row('Equipe', (c.tm || []).map((k) => equipeCal()[k] || k).join(', '))}
        {row('Aprovação da Diretoria', c.ap ? 'Sim' : 'Não')}
        {row('Descrição', c.d)}
        <label className="f">
          Status
          <Select id="c_st">
            {CST.map((s, i) => (
              <option key={chave(s, i)} selected={s === (c.st || CST[0])}>
                {s}
              </option>
            ))}
          </Select>
        </label>
      </div>
      <div className="df">
        <button className="btn pri" data-act="calsave" data-id={c.id}>
          Salvar status
        </button>
        {c.task ? (
          <button className="btn" data-act="open" data-id={c.task}>
            Abrir demanda
          </button>
        ) : (
          <button className="btn grn" data-act="cal2task" data-id={c.id}>
            Criar demanda a partir desta ação
          </button>
        )}
        {c.notionUrl ? (
          <a className="btn" href={c.notionUrl} target="_blank" rel="noopener">
            Abrir no Notion
          </a>
        ) : null}
      </div>
    </>,
  );
}

/** Formulário de uma nova ação do plano anual. */
export function openCalNova() {
  S.open = 'cal:new';
  S.draft = null;
  mostrar(
    <>
      <div className="dh">
        <h2>Nova ação</h2>
        <button className="btn" data-act="close" aria-label="Fechar">
          ✕
        </button>
      </div>
      <div className="db">
        <div className="fg">
          <label className="f w">
            Ação
            <Campo id="cn_t" />
          </label>
          <label className="f">
            Início
            <Campo id="cn_s" type="date" min="2027-01-01" max="2027-12-31" />
          </label>
          <label className="f">
            Fim
            <Campo id="cn_e" type="date" min="2027-01-01" max="2027-12-31" />
          </label>
          <label className="f">
            Mês, se a data não estiver definida
            <Select id="cn_m">
              {MES.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </Select>
          </label>
          <label className="f">
            Tipo
            <Campo id="cn_ty" placeholder="Ex.: Evento, Campanha" />
          </label>
          <div className="w">
            <span className="meta">Empresas</span>
            <div className="chips2">
              {S.companies
                .filter((c) => c.active !== false)
                .map((c) => (
                  <label className="ckl" key={c.id} style={{ marginRight: '10px' }}>
                    <Check className="cn_co" value={c.id} /> {c.name}
                  </label>
                ))}
            </div>
          </div>
          <label className="f w">
            Descrição
            <Area id="cn_d" />
          </label>
          <label className="ckl w">
            <Check id="cn_ap" /> Precisa de aprovação da Diretoria
          </label>
        </div>
      </div>
      <div className="df">
        <button className="btn pri" data-act="calcria">
          Criar ação
        </button>
      </div>
    </>,
  );
}
