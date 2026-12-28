import { useLayoutEffect, useRef, type FormEvent, type KeyboardEvent } from 'react';
import type { Mensagem } from '@/lib/tipos';
import { S } from '@/lib/estado';
import { send } from '@/lib/assistente';
import { modoLocal } from '@/lib/banco';
import { ago } from '@/lib/util';

const SUGESTOES = [
  'O que tenho para fazer hoje?',
  'Quais demandas estão atrasadas?',
  'O que está aguardando aprovação?',
  'Resumo das entregas da semana',
];
/** Mostra em negrito os trechos entre dois asteriscos. */
const negrito = (s: string) => s.split(/\*\*(.+?)\*\*/g).map((p, i) => (i % 2 ? <b key={i}>{p}</b> : p));

function Fala({ m }: { m: Mensagem }) {
  return (
    <div className={'m ' + (m.role === 'user' ? 'u' : 'a')}>
      {m.role === 'user' ? m.text : negrito(m.text || 'Pensando…')}
      {m.actions?.length ? (
        <div className="acts">
          {m.actions.map((a, i) => (
            <button
              key={i}
              className={'chip ' + (a.ok ? '' : 'err')}
              data-act={a.ok && a.id ? 'open' : undefined}
              data-id={a.id}
            >
              {a.ok ? '✓' : '!'} {a.label}
            </button>
          ))}
        </div>
      ) : null}
      {m.at ? <time>{ago(m.at)}</time> : null}
    </div>
  );
}

export function Assistente() {
  const caixa = useRef<HTMLDivElement>(null), campo = useRef<HTMLTextAreaElement>(null);
  const lista = [...S.msgs, ...(S.pending || [])];
  const ultima = lista.at(-1);
  useLayoutEffect(() => {
    const c = caixa.current;
    if (c) c.scrollTop = c.scrollHeight;
  }, [lista.length, ultima?.text, S.chat]);

  const enviar = (ev?: FormEvent) => {
    ev?.preventDefault();
    const q = campo.current!;
    if (S.busy || !q.value.trim() || modoLocal) return;
    const v = q.value;
    q.value = '';
    void send(v);
  };
  const tecla = (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' && !ev.shiftKey && !ev.nativeEvent.isComposing) {
      ev.preventDefault();
      enviar();
    }
  };
  return (
    <aside className="chat" aria-label="Assistente" inert={!S.chat}>
      <header>
        <span className="mark">IA</span>
        <div>
          <h2>Assistente executivo</h2>
          <p className="mute">Cria, consulta e atualiza demandas no banco</p>
        </div>
        <button className="btn ml-auto" data-act="chat" aria-label="Fechar">
          ✕
        </button>
      </header>
      <div className="msgs" ref={caixa} aria-live="polite">
        {lista.length ? (
          lista.map((m, i) => <Fala key={m.id || 'nova' + i} m={m} />)
        ) : (
          <p className="empty">
            {modoLocal
              ? 'O Assistente precisa do banco de dados para registrar e consultar demandas. Ele funciona quando o sistema estiver ligado ao Supabase.'
              : S.got.msgs
                ? 'Escreva suas demandas em linguagem natural. Ex.: “Hoje preciso revisar o material da Conpel e finalizar a apresentação do planejamento até sexta.”'
                : 'Carregando conversa…'}
          </p>
        )}
      </div>
      <div className="sug">
        {SUGESTOES.map((s) => (
          <button key={s} data-act="ask">
            {s}
          </button>
        ))}
      </div>
      <form className="compose" onSubmit={enviar}>
        <textarea
          ref={campo}
          rows={1}
          placeholder="Ex.: Revisar a campanha institucional da Conpel até sexta"
          aria-label="Mensagem"
          onKeyDown={tecla}
        />
        <button className="btn pri" disabled={S.busy || modoLocal}>
          Enviar
        </button>
      </form>
    </aside>
  );
}
