import { ST, PR } from '@/lib/constantes';
import { $, ago } from '@/lib/util';
import { opts, coOpts, pOpts } from '@/ui/partes';
import { S, mostrar, render, toast, useEstado } from '@/lib/estado';
import { chave, ou, Select, Area, Campo, Check } from '@/ui/campos';
import { historicoDe } from '@/lib/banco';
import { chText } from '@/lib/seletores';
import type { Registrado } from '@/lib/tipos';

export function openTask(id) {
  const t = id ? S.tasks.find((x) => x.id === id) : null;
  if (id && !t) {
    toast('Demanda não encontrada');
    return;
  }
  S.open = id || 'new';
  S.draft = t
    ? JSON.parse(JSON.stringify(t))
    : {
        title: '',
        description: '',
        companyId: S.f.co || null,
        assigneeId: null,
        requester: '',
        category: '',
        project: '',
        start: null,
        due: null,
        priority: 'media',
        status: 'inbox',
        needsApproval: false,
        notes: '',
        links: '',
        effort: null,
        spent: null,
        checklist: [],
        comments: [],
      };
  S.hist = null;
  renderDrawer();

  if (t) void lerHistorico(t.id);
  setTimeout(() => $('d_title')?.focus(), 50);
}

/** Busca no banco o histórico da demanda aberta. */
export async function lerHistorico(id: string) {
  let h: Registrado[] = [];
  try {
    h = await historicoDe(id);
  } catch {
    /* sem histórico agora: a lista mostra que não há registros */
  }
  if (S.open === id) {
    S.hist = h;
    render();
  }
}
function HistoricoDaDemanda() {
  useEstado();
  if (!S.hist) return <p className="none">Carregando…</p>;
  if (!S.hist.length) return <p className="none">Sem histórico.</p>;
  return S.hist.map((l) => (
    <div className="log" key={l.id}>
      <b>{l.by}</b> {l.action}
      <span className="meta">
        {ago(l.at)}
        {l.changes ? ' · ' + chText(l.changes) : ''}
      </span>
    </div>
  ));
}

export function readForm() {
  const D = S.draft,
    g = (id) => $(id)?.value;
  Object.assign(D, {
    title: g('d_title').trim(),
    description: g('d_desc'),
    companyId: g('d_co') || null,
    assigneeId: g('d_who') || null,
    requester: g('d_req'),
    category: g('d_cat'),
    project: g('d_proj'),
    start: g('d_start') || null,
    due: g('d_due') || null,
    priority: g('d_pr'),
    status: g('d_st'),
    needsApproval: $('d_ap').checked,
    notes: g('d_notes'),
    links: g('d_links'),
    effort: g('d_eff') ? Number(g('d_eff')) : null,
    spent: g('d_spent') ? Number(g('d_spent')) : null,
  });
}

export function renderDrawer() {
  const D = S.draft,
    isNew = S.open === 'new',
    t = isNew ? null : S.tasks.find((x) => x.id === S.open);
  const nu =
    t?.notionUrl && /^https:\/\//.test(t.notionUrl) ? (
      <a className="btn" href={t.notionUrl} target="_blank" rel="noopener">
        Abrir no Notion
      </a>
    ) : null;
  mostrar(
    <>
      <div className="dh">
        <h2>{isNew ? 'Nova demanda' : t?.code || ''}</h2>
        {nu}
        <button className="btn" data-act="close" aria-label="Fechar">
          ✕
        </button>
      </div>
      <div className="db">
        <div className="fg">
          <label className="f w">
            Título
            <Campo id="d_title" value={D.title} required />
          </label>
          <label className="f w">
            Descrição
            <Area id="d_desc" value={D.description} />
          </label>
          <label className="f">
            Empresa<Select id="d_co">{coOpts(D.companyId, 'A definir')}</Select>
          </label>
          <label className="f">
            Responsável<Select id="d_who">{pOpts(D.assigneeId, 'A definir')}</Select>
          </label>
          <label className="f">
            Status<Select id="d_st">{opts(ST, D.status)}</Select>
          </label>
          <label className="f">
            Prioridade<Select id="d_pr">{opts(PR, D.priority)}</Select>
          </label>
          <label className="f">
            Início
            <Campo type="date" id="d_start" value={D.start || ''} />
          </label>
          <label className="f">
            Prazo
            <Campo type="date" id="d_due" value={D.due || ''} />
          </label>
          <label className="f">
            Solicitante
            <Campo id="d_req" value={D.requester} />
          </label>
          <label className="f">
            Categoria
            <Campo id="d_cat" value={D.category} placeholder="Ex.: Endomarketing, Redes, Evento" />
          </label>
          <label className="f">
            Projeto relacionado
            <Campo id="d_proj" value={D.project} />
          </label>
          <label
            className="f"
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: '8px',
              marginTop: '22px',
            }}
          >
            <Check
              type="checkbox"
              id="d_ap"
              checked={!!D.needsApproval}
              style={{
                minHeight: '0',
                width: '18px',
                height: '18px',
              }}
            />{' '}
            Precisa de aprovação
          </label>
          <label className="f">
            Estimativa (horas)
            <Campo type="number" min="0" step="0.5" id="d_eff" value={D.effort ?? ''} />
          </label>
          <label className="f">
            Tempo gasto (horas)
            <Campo type="number" min="0" step="0.5" id="d_spent" value={D.spent ?? ''} />
          </label>
          <label className="f w">
            Links de referência
            <Area id="d_links" placeholder="Um link por linha" value={D.links} />
          </label>
          <label className="f w">
            Observações gerenciais
            <Area id="d_notes" value={D.notes} />
          </label>
        </div>
        <p className="sec">Checklist</p>
        <div id="dChk">
          {ou((D.checklist || []).map((c, i) => (
            <label key={chave(c, i)} className="ckl">
              <Check type="checkbox" data-ck={i} checked={!!c.d} /> <span>{c.t}</span>{' '}
              <button
                className="btn"
                data-act="ckdel"
                data-i={i}
                style={{
                  minHeight: '30px',
                  padding: '0 8px',
                  marginLeft: 'auto',
                }}
                aria-label="Remover"
              >
                ✕
              </button>
            </label>
          ))) || <p className="none">Sem itens.</p>}
        </div>
        <div className="addl">
          <Campo id="ckNew" placeholder="Novo item" />
          <button className="btn" data-act="ckadd">
            Adicionar
          </button>
        </div>
        {isNew ? null : (
          <>
            <p className="sec">Comentários</p>
            {ou((t?.comments || []).map((c, i) => (
              <div key={chave(c, i)} className="cm">
                {c.text}
                <span
                  className="meta"
                  style={{
                    display: 'block',
                  }}
                >
                  {c.by} · {ago(c.at)}
                </span>
              </div>
            ))) || <p className="none">Sem comentários.</p>}
            <div className="addl">
              <Campo id="cmNew" placeholder="Escreva um comentário" />
              <button className="btn" data-act="comment">
                Comentar
              </button>
            </div>
            <p className="sec">Histórico</p>
            <HistoricoDaDemanda />
          </>
        )}
      </div>
      <div className="df">
        <button className="btn pri" data-act="save">
          {isNew ? 'Criar demanda' : 'Salvar alterações'}
        </button>
        {isNew ? null : (
          <>
            {S.social.some((x) => x.task === S.draft.id) ? (
              <button className="btn" data-act="t2open" data-id={S.draft.id}>
                Ver conteúdo ligado
              </button>
            ) : (
              <button className="btn" data-act="t2s" data-id={S.draft.id}>
                Criar conteúdo
              </button>
            )}
            <button className="btn" data-act="dup">
              Duplicar
            </button>
            <button className="btn" data-act="arch">
              Arquivar
            </button>
            <button className="btn dng" data-act="del">
              Excluir
            </button>
          </>
        )}
      </div>
    </>,
  );
}
