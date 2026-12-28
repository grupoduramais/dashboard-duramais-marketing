import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { conectar, modoLocal, supabase } from '@/lib/banco';
import { igParar } from '@/lib/instagram';
import { S } from '@/lib/estado';
import { App } from '@/App';
import { Login, Moldura, NovaSenha } from '@/Login';

type Acesso = 'lendo' | 'liberado' | 'negado' | 'erro';

/** Decide o que mostrar: a tela de entrada, o aviso de acesso ou o sistema. */
export function Entrada() {
  const [sessao, setSessao] = useState<Session | null | undefined>(modoLocal ? null : undefined);
  const [recuperando, setRecuperando] = useState(false);
  const [acesso, setAcesso] = useState<Acesso>(modoLocal ? 'liberado' : 'lendo');
  const quem = sessao?.user.id;

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((ev, s) => {
      if (ev === 'PASSWORD_RECOVERY') setRecuperando(true);
      setSessao(s);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase || !quem) return;
    let vivo = true;
    setAcesso('lendo');
    void supabase.rpc('meu_acesso').then(({ data, error }) => {
      if (!vivo) return;
      if (error) return setAcesso('erro');
      if (!data) return setAcesso('negado');
      S.eu = data;
      setAcesso('liberado');
    });
    return () => {
      vivo = false;
    };
  }, [quem]);

  useEffect(() => {
    if (acesso !== 'liberado' || (!modoLocal && !quem)) return;
    let sair: (() => void) | undefined, vivo = true;
    void conectar().then((f) => (vivo ? (sair = f) : f()));
    return () => {
      vivo = false;
      sair?.();
      igParar();
    };
  }, [acesso, quem]);

  if (modoLocal) return <App />;
  if (sessao === undefined) return <Moldura>{<p className="mute">Carregando…</p>}</Moldura>;
  if (!sessao) return <Login />;
  if (recuperando) return <NovaSenha pronto={() => setRecuperando(false)} />;
  if (acesso === 'liberado') return <App />;
  if (acesso === 'lendo') return <Moldura>{<p className="mute">Conferindo o acesso…</p>}</Moldura>;
  return (
    <Moldura>
      <h1>{acesso === 'negado' ? 'Acesso não liberado' : 'Não foi possível conferir o acesso'}</h1>
      <p className="mute">
        {acesso === 'negado'
          ? `O e-mail ${sessao.user.email} ainda não está ligado a uma pessoa da equipe. Peça ao gestor para cadastrá-lo.`
          : 'Verifique a conexão e tente de novo.'}
      </p>
      {acesso === 'erro' ? (
        <button className="btn pri" onClick={() => location.reload()}>
          Tentar de novo
        </button>
      ) : null}
      <button className="btn" onClick={() => void supabase!.auth.signOut()}>
        Sair
      </button>
    </Moldura>
  );
}
