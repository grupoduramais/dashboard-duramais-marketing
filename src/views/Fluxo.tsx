import { S } from '@/lib/estado';
import { chave } from '@/ui/campos';

export const P = <span className="prop">proposta</span>;

export const STEPS = [
  {
    t: 'Solicitação',
    w: 'Solicitante',
    s: 'SOLICITAÇÕES',
    os: 'Caixa de entrada',
    d: 'Abre a demanda no Notion pelo Modelo Padrão de briefing.',
    in: 'Necessidade de comunicação, venda, evento ou campanha.',
    f: [
      'Criar o card no Notion pelo Modelo Padrão',
      'Preencher as 8 seções do briefing',
      'Informar empresa, responsável e prazo',
    ],
    out: 'Card em SOLICITAÇÕES.',
    x: <>Antecedência: 5 dias úteis para demanda média, 15 para campanha ou evento.{P}</>,
  },
  {
    t: 'Triagem',
    w: 'Gestor de Marketing',
    s: 'PLANEJAMENTO',
    os: 'Em planejamento',
    d: 'Avalia estratégia, impacto, urgência e capacidade. Define prioridade e prazo.',
    in: 'Card em SOLICITAÇÕES.',
    f: [
      'Conferir o briefing; incompleto volta ao solicitante',
      'Classificar: simples, média, campanha ou urgente',
      'Priorizar por estratégia, impacto, urgência e capacidade',
      'Marcar se exige Diretoria',
    ],
    out: 'Card em PLANEJAMENTO, com prioridade e SLA.',
    x: <>Triagem em até 1 dia útil.{P}</>,
  },
  {
    t: 'Planejamento',
    w: 'Gestor de Marketing',
    s: 'PARA EXECUÇÃO',
    os: 'A fazer',
    d: 'Define responsável, prazo e aprovador. Distribui na reunião de segunda.',
    in: 'Demanda classificada e priorizada.',
    f: [
      'Definir responsável, prazo e aprovador',
      'Encaixar no calendário editorial e no plano de mídia',
      'Distribuir na reunião de segunda; urgente, na hora',
      'Fechar o planejamento de redes do mês seguinte até o dia 15',
    ],
    out: 'Card em PARA EXECUÇÃO, com dono e data.',
    x: '',
  },
  {
    t: 'Produção',
    w: 'Analista e Designer',
    s: 'EM EXECUÇÃO',
    os: 'Em andamento',
    d: 'Cria textos, peças, vídeos e mídia. Faz revisão interna antes de enviar.',
    in: 'Card em PARA EXECUÇÃO; ao iniciar, mover para EM EXECUÇÃO.',
    f: [
      'Analista: texto, legenda, roteiro e mídia',
      'Designer: peças, vídeo e adaptações',
      'Respeitar identidade e tom de voz da empresa',
      <>Revisão cruzada com o checklist de qualidade{P}</>,
    ],
    out: 'Material em AGUARDANDO APROVAÇÃO, com link no card.',
    x: 'Prazo: simples 1 a 2 dias úteis · média 3 a 5 · campanha no cronograma.',
  },
  {
    t: 'Aprovação',
    w: 'Gestor, Diretoria ou terceiro',
    s: 'AGUARD. APROVAÇÃO / EM ALTERAÇÃO',
    os: 'Aguardando aprovação / Em revisão',
    d: 'Aprovação em até 24 h. Ajustes vão em comentário e voltam à produção.',
    in: 'Material em AGUARDANDO APROVAÇÃO.',
    f: [
      'Gestor ou terceiro aprova em até 24 h',
      'Ajustes descritos em comentário; status EM ALTERAÇÃO',
      'Tema estratégico ou sensível segue para a Diretoria',
      <>Após 2 rodadas de ajuste, alinhar em conversa{P}</>,
    ],
    out: 'Card em APROVADO - PUBLICAR/ENTREGAR, com aprovação registrada.',
    x: 'Regra: nada é publicado sem a aprovação correspondente.',
  },
  {
    t: 'Publicação',
    w: 'Responsável do calendário',
    s: 'APROVADO - PUBLICAR/ENTREGAR → [EMPRESA] - CONCLUÍDO',
    os: 'Concluída',
    d: 'Publica conforme o plano de mídia, arquiva e move para [EMPRESA] - CONCLUÍDO.',
    in: 'Card em APROVADO - PUBLICAR/ENTREGAR.',
    f: [
      'Publicar ou entregar conforme o plano de mídia',
      'Não alterar após aprovação sem justificativa',
      <>Arquivar a versão final no Drive no padrão EMPRESA_PEÇA_AAAAMMDD{P}</>,
    ],
    out: 'Link no card e status [EMPRESA] - CONCLUÍDO.',
    x: 'Quem publica: gestor ou membro da equipe que ele indicar.',
  },
  {
    t: 'Monitoramento',
    w: 'Analista de Marketing',
    s: 'Indicadores operacionais',
    os: '—',
    d: 'Acompanha alcance, engajamento, audiência, cliques, leads e mídia paga.',
    in: 'Peça publicada ou ação executada.',
    f: [
      'Registrar alcance, engajamento e audiência',
      'Registrar cliques, leads e investimento de mídia',
      <>Leituras em 48 h e em 7 dias{P}</>,
      'Avisar o gestor sobre desvios relevantes',
    ],
    out: 'Indicadores registrados por peça e campanha.',
    x: '',
  },
  {
    t: 'Mensuração',
    w: 'Gestor de Marketing',
    s: 'Ciclo de melhoria contínua',
    os: '—',
    d: 'Relatório mensal à Diretoria. Os aprendizados voltam para a triagem.',
    in: 'Indicadores do mês.',
    f: [
      'Comparar resultado com o objetivo de cada ação',
      'Consolidar o relatório mensal com sugestões de melhoria',
      'Apresentar resultados relevantes à Diretoria',
      'Levar os aprendizados para a próxima triagem',
    ],
    out: 'Relatório mensal e ajustes de estratégia.',
    x: <>Relatório até o 5º dia útil do mês seguinte.{P}</>,
  },
];

export function Fluxo() {
  const manual = String(S.projects.find((p) => p.id === 'manual')?.notion || '');
  const raci = [
    ['Solicitante', 'R', 'C', 'I', 'C', 'I', 'I', '–', 'I'],
    ['Gestor', 'A', 'R/A', 'R/A', 'A', 'R/A', 'A', 'A', 'R/A'],
    ['Analista', 'I', 'I', 'C', 'R', 'C', 'R', 'R', 'C'],
    ['Designer', 'I', 'I', 'C', 'R', 'C', 'C', '–', '–'],
    ['Diretoria', '–', '–', '–', '–', 'A*', '–', '–', 'I'],
  ];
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
            Manual FLUXO E PROCESSOS MARKETING - GDM
            {manual ? (
              <>
                {' · '}
                <a href={manual} target="_blank" rel="noopener" style={{ color: 'var(--navy)' }}>
                  abrir no Canva
                </a>
              </>
            ) : null}
          </p>
          <h1>Toda demanda percorre 8 etapas, do pedido ao relatório</h1>
        </div>
      </div>
      <p
        style={{
          maxWidth: '820px',
          margin: '-6px 0 16px',
        }}
      >
        O Marketing parte das necessidades do mercado e dos objetivos do negócio para definir estratégias,
        posicionamento e ações. A comunicação é consequência da estratégia, e não o ponto de partida.
      </p>
      <div className="steps">
        {STEPS.map((s, i) => (
          <div key={chave(s, i)} className="step">
            <span className="n">{i + 1}</span>
            <b>{s.t}</b>
            <div className="who">{s.w.toUpperCase()}</div>
            <p>{s.d}</p>
            <div className="st">
              Notion: {s.s}
              <br />
              Marketing OS: {s.os}
            </div>
            <details>
              <summary>Detalhar etapa</summary>
              <dl>
                <dt>Entrada</dt>
                <dd>{s.in}</dd>
                <dt>O que fazer</dt>
                <dd>
                  <ul>
                    {s.f.map((x, i) => (
                      <li key={chave(x, i)}>{x}</li>
                    ))}
                  </ul>
                </dd>
                <dt>Saída</dt>
                <dd>{s.out}</dd>
                {s.x ? (
                  <>
                    <dt>Prazo e regra</dt>
                    <dd>{s.x}</dd>
                  </>
                ) : null}
              </dl>
            </details>
          </div>
        ))}
      </div>
      <div className="rule">
        <b>Regra do fluxo:</b> pedido enviado direto à designer ou à analista não fura a fila. Registre a demanda e
        avise o gestor. Urgência é exceção.
      </div>
      <div className="grid2">
        <div className="card">
          <h2>Prazos de atendimento (SLA)</h2>
          <table>
            <tbody>
              {[
                ['Demanda simples', '1 a 2 dias úteis', 'Post de rotina, story, ajuste pontual de arte'],
                ['Demanda média', '3 a 5 dias úteis', 'Carrossel, peça de campanha, apresentação curta'],
                ['Campanha ou projeto', 'Conforme o planejamento', 'Lançamento, evento, campanha integrada'],
                ['Urgente', 'Exceção', 'Avaliada pelo gestor; não é padrão operacional'],
              ].map((r, i) => (
                <tr key={chave(r, i)}>
                  <td>
                    <b>{r[0]}</b>
                    <br />
                    <span className="meta">{r[2]}</span>
                  </td>
                  <td className="num">{r[1]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="src">
            Os prazos contam a partir do briefing completo, com insumos disponíveis e prioridade validada.
          </p>
        </div>
        <div className="card">
          <h2>Fluxo de aprovação</h2>
          <div className="chain">
            <span>Equipe produz</span>
            <i>→</i>
            <span>Revisão interna</span>
            <i>→</i>
            <span>Gestor aprova (até 24 h)</span>
            <i>→</i>
            <span>Diretoria aprova, quando aplicável</span>
            <i>→</i>
            <span>Liberado para publicação</span>
          </div>
          <p className="sec">Aprovação do Gestor de Marketing</p>
          <ul className="clean">
            <li>Conteúdo recorrente e redes sociais</li>
            <li>Materiais comerciais rotineiros</li>
            <li>Comunicação operacional</li>
            <li>Desdobramentos de campanhas já aprovadas</li>
          </ul>
          <p className="sec">Aprovação da Diretoria</p>
          <ul className="clean">
            <li>Campanhas institucionais relevantes</li>
            <li>Mudanças de marca ou posicionamento</li>
            <li>Investimentos relevantes e grandes eventos</li>
            <li>Comunicação de crise e temas sensíveis</li>
            <li>Ações que envolvem a imagem da Diretoria</li>
          </ul>
          <p className="src">
            Aprove ou peça ajuste mudando o status e descreva os ajustes em comentário. Na dúvida sobre a alçada, o
            gestor decide antes de escalar.
          </p>
        </div>
      </div>
      <div
        className="card"
        style={{
          marginTop: '16px',
        }}
      >
        <h2>Matriz RACI {P}</h2>
        <div className="scroll">
          <table className="raci">
            <thead>
              <tr>
                <th>Papel</th>
                {STEPS.map((s, i) => (
                  <th key={chave(s, i)}>
                    {i + 1} {s.t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {raci.map((r, i) => (
                <tr key={chave(r, i)}>
                  {r.map((c, i) => (
                    <td key={chave(c, i)}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="src">
          R executa · A responde e aprova · C é consultado · I é informado. A* só em campanhas institucionais, mudança
          de marca, investimentos relevantes, grandes eventos, crise e temas sensíveis.
        </p>
      </div>
      <div
        className="grid2"
        style={{
          marginTop: '16px',
        }}
      >
        <div className="card">
          <h2>Fluxo de Endomarketing</h2>
          <div className="chain">
            <span>Gente &amp; Gestão identifica a necessidade</span>
            <i>→</i>
            <span>Marketing + G&amp;G constroem conceito e estratégia</span>
            <i>→</i>
            <span>Marketing desenvolve comunicação e materiais</span>
            <i>→</i>
            <span>G&amp;G valida conteúdos sobre pessoas</span>
            <i>→</i>
            <span>Execução</span>
            <i>→</i>
            <span>Acompanhamento e feedback</span>
          </div>
          <ul className="clean">
            <li>
              <b>Analista:</b> planejamento das campanhas internas, comunicação, organização e acompanhamento.
            </li>
            <li>
              <b>Designer:</b> criação visual e materiais de comunicação.
            </li>
            <li>
              <b>Gestor de Marketing:</b> direcionamento, priorização e aprovação.
            </li>
            <li>
              <b>Gente &amp; Gestão:</b> conteúdo sobre pessoas, cultura, clima, políticas internas e validação técnica.
            </li>
          </ul>
        </div>
        <div className="card">
          <h2>Governança do Marketing</h2>
          <ol className="clean">
            <li>
              <b>Centralização:</b> toda solicitação entra pelo fluxo oficial.
            </li>
            <li>
              <b>Priorização:</b> por estratégia, impacto, urgência e capacidade da equipe.
            </li>
            <li>
              <b>Responsabilidade definida:</b> cada atividade tem responsável, prazo e aprovador.
            </li>
            <li>
              <b>Rastreabilidade:</b> briefings, alterações, aprovações e entregas ficam registrados.
            </li>
            <li>
              <b>Aprovação:</b> nada institucional ou comercial é publicado sem aprovação.
            </li>
            <li>
              <b>Mensuração:</b> campanhas e ações relevantes têm indicadores e acompanhamento.
            </li>
          </ol>
        </div>
      </div>
      <div
        className="grid2"
        style={{
          marginTop: '16px',
        }}
      >
        <div className="card">
          <h2>Checklist antes de enviar para aprovação {P}</h2>
          <ul className="clean">
            {[
              'Atende ao objetivo do briefing',
              'Marca e cores da empresa certa',
              'Tom de voz da empresa',
              'Narrativa alinhada a Austeridade, Foco e Execução',
              'Texto revisado por outra pessoa',
              'Dados, preços e contatos conferidos',
              'CTA claro quando for comercial',
              'Formato e tamanho do canal',
            ].map((x, i) => (
              <li key={chave(x, i)}>{x}</li>
            ))}
          </ul>
          <p className="sec">Quando uma demanda é urgente {P}</p>
          <p
            style={{
              margin: '0',
              fontSize: '14px',
            }}
          >
            Só em crise de imagem, pedido da Diretoria com data fixa ou oportunidade comercial que se perde se esperar.
            O gestor confirma a urgência e define o que sai da fila para abrir espaço.
          </p>
        </div>
        <div className="card">
          <h2>Indicadores do processo {P}</h2>
          <table>
            <tbody>
              {[
                ['Cumprimento do SLA', 'Entregas no prazo ÷ total entregue no mês', 'A definir'],
                ['Tempo médio de ciclo', 'Dias da solicitação ao concluído, por tipo', 'A definir'],
                ['Taxa de retrabalho', 'Demandas que passaram por alteração', 'A definir'],
                ['Peso das urgências', 'Demandas urgentes ÷ total do mês', 'A definir'],
                ['Demandas fora do fluxo', 'Pedidos que chegaram sem registro', 'Zero'],
              ].map((r, i) => (
                <tr key={chave(r, i)}>
                  <td>
                    <b>{r[0]}</b>
                    <br />
                    <span className="meta">{r[1]}</span>
                  </td>
                  <td className="num">Meta: {r[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div
        className="grid2"
        style={{
          marginTop: '16px',
        }}
      >
        <div className="card">
          <h2>Rotina e reuniões</h2>
          <ul className="clean">
            <li>
              Reunião semanal da equipe para distribuir tarefas, atualizar status, idealizar projetos e resolver
              problemas.
            </li>
            <li>Planejamento de redes do mês seguinte fechado até o dia 15.</li>
            <li>Validações registradas no sistema em até 24 horas.</li>
            <li>
              Relatório mensal com métricas, resultados por canal, alcance, engajamento, conversões e sugestões de
              melhoria.
            </li>
            <li>Comunicação centralizada nos canais oficiais.</li>
          </ul>
        </div>
        <div className="card">
          <h2>Padrões e boas práticas</h2>
          <ul className="clean">
            {[
              'Nenhuma demanda existe só em conversa de WhatsApp',
              'Toda alteração relevante é registrada',
              'Usar sempre a versão atualizada dos arquivos',
              'Respeitar identidade visual e tom de voz de cada empresa',
              'Briefing completo antes de iniciar a criação',
              'Materiais aprovados são arquivados',
              'Evitar alterações após aprovação, salvo necessidade justificada',
              'Dados estratégicos e materiais internos respeitam confidencialidade',
              'Urgência é exceção, não padrão operacional',
            ].map((x, i) => (
              <li key={chave(x, i)}>{x}</li>
            ))}
          </ul>
        </div>
      </div>
      <p
        className="src"
        style={{
          marginTop: '14px',
        }}
      >
        Itens marcados como <span className="prop">proposta</span> ainda não foram oficializados no manual. O manual
        prevê Analista de Marketing e Designer; a equipe atual é Júlio e Maria Eduarda.
      </p>
    </>
  );
}
