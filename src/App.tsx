import { useEffect, useLayoutEffect, type ComponentType } from 'react';
import { S, closeTask, render, useEstado } from '@/lib/estado';
import { modoLocal, supabase } from '@/lib/banco';
import { igAuto } from '@/lib/instagram';
import { noteMeta } from '@/lib/registros';
import { stats } from '@/lib/seletores';
import { ligarEventos } from '@/eventos';
import { Assistente } from '@/ui/Assistente';
import { MENU } from '@/ui/menu';
import { Anotacoes } from '@/views/Anotacoes';
import { Empresas, Equipe } from '@/views/Cadastros';
import { Calendario } from '@/views/Calendario';
import { ConpelSP } from '@/views/ConpelSP';
import { Demandas } from '@/views/Demandas';
import { Faturamento } from '@/views/Faturamento';
import { Fluxo } from '@/views/Fluxo';
import { Historico } from '@/views/Historico';
import { MeuDia } from '@/views/MeuDia';
import { Relatorios } from '@/views/Relatorios';
import { Reunioes } from '@/views/Reunioes';
import { VisaoGeral } from '@/views/VisaoGeral';
import { RedesSociais } from '@/views/social/RedesSociais';

const TELAS: Record<string, ComponentType> = {
  overview: VisaoGeral,
  today: MeuDia,
  notes: Anotacoes,
  tasks: Demandas,
  meet: Reunioes,
  social: RedesSociais,
  conpelsp: ConpelSP,
  cal: Calendario,
  reports: Relatorios,
  rev: Faturamento,
  flow: Fluxo,
  companies: Empresas,
  team: Equipe,
  history: Historico,
};

function Menu() {
  const s = stats(), hoje = s.late.length + s.today.length;
  return (
    <nav className="side" aria-label="Menu principal">
      <div className="brand">
        <img className="logo" src="/img/logo-gdm.png" alt="Grupo DuraMais" width="190" height="43" />
        <img className="logo-s" src="/img/logo-gdm-simbolo.png" alt="Grupo DuraMais" width="28" height="28" />
        <small>Marketing OS</small>
      </div>
      {MENU.map((g) => (
        <div className="contents" key={g.grupo}>
          <div className="grp">{g.grupo}</div>
          {g.itens.map((i) => (
            <button
              key={i.v}
              className={'nav' + (S.view === i.v ? ' on' : '')}
              data-act={i.v === 'chat' ? 'chat' : 'nav'}
              data-v={i.v === 'chat' ? undefined : i.v}
              aria-current={S.view === i.v ? 'page' : undefined}
              aria-expanded={i.v === 'chat' ? S.chat : undefined}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                {i.icone}
              </svg>
              <span className="lbl">{i.nome}</span>
              {i.v === 'today' ? <span className="n">{hoje || ''}</span> : null}
            </button>
          ))}
        </div>
      ))}
      <div className="grp">Próximas fases</div>
      <div className="soon">Projetos · Calendário editorial · Aprovações · Documentos · Relatórios · Automações</div>
      <div className="conn">
        <i className={'dot ' + S.conn.st} />
        <span>{S.conn.txt}</span>
        {supabase ? (
          <button className="ml-auto cursor-pointer border-0 bg-transparent underline" onClick={() => void supabase!.auth.signOut()}>
            Sair
          </button>
        ) : null}
      </div>
    </nav>
  );
}

function Confirmacao() {
  const p = S.pergunta;
  return (
    <div className={'cf' + (p ? ' on' : '')} role="alertdialog" aria-modal="true" aria-label={p?.msg}>
      {p ? (
        <div>
          <p>{p.msg}</p>
          <button className="btn dng" onClick={() => p.responder(true)} autoFocus>
            Confirmar
          </button>{' '}
          <button className="btn" onClick={() => p.responder(false)}>
            Cancelar
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function App() {
  useEstado();
  const Tela = TELAS[S.view] || VisaoGeral;

  useEffect(ligarEventos, []);
  useEffect(() => {
    /* a virada do dia e os "há pouco" se atualizam sozinhos */
    const h = setInterval(() => {
      if (!S.open && S.view !== 'tasks') render();
    }, 60_000);
    return () => clearInterval(h);
  }, []);
  const perfis = S.got.profiles && S.profiles.some((p) => p.igId);
  useEffect(() => {
    if (perfis) igAuto();
  }, [perfis]);
  useLayoutEffect(() => {
    const c = document.body.classList;
    c.toggle('ovbg', ['overview', 'social', 'meet'].includes(S.view));
    c.toggle('wide', !!S.wide && S.view === 'tasks' && S.mode === 'kanban');
    c.toggle('chat-open', S.chat);
    if (S.view === 'notes') noteMeta();
  });
  /* em telas pequenas, a aba aberta fica sempre à vista */
  useLayoutEffect(() => {
    const on = document.querySelector<HTMLElement>('.sw .stabs .on'), p = on?.parentElement;
    if (p && p.scrollWidth > p.clientWidth) p.scrollLeft = Math.max(0, on!.offsetLeft - p.offsetLeft - 24);
  }, [S.view, S.stab]);

  return (
    <>
      <div className="app">
        <Menu />
        <main className="main" id="main">
          {modoLocal ? (
            <div className="banner">
              Modo local: o que você registrar fica só neste navegador. Para guardar no banco e usar em equipe, ligue o
              sistema ao Supabase.
            </div>
          ) : null}
          <Tela key={S.view} />
        </main>
        <Assistente />
      </div>
      <div className={'ov' + (S.open ? ' on' : '')} onClick={closeTask} />
      <section className={'drawer' + (S.open ? ' on' : '')} aria-label="Detalhe" inert={!S.open} key="gaveta">
        <div className="contents" key={S.gavetaN}>
          {S.gaveta}
        </div>
      </section>
      <div className="toast" role="status" style={{ display: S.aviso ? 'block' : 'none' }}>
        {S.aviso}
      </div>
      <Confirmacao />
    </>
  );
}
