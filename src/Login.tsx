import { useState, type FormEvent, type ReactNode } from 'react';
import { supabase } from '@/lib/banco';

export function Moldura({ children }: { children: ReactNode }) {
  return (
    <div className="grid h-dvh place-items-center overflow-y-auto p-4" style={{ background: 'var(--side)' }}>
      <div className="card grid w-full max-w-[400px] gap-3" style={{ padding: '28px' }}>
        <img src="/img/logo-gdm-simbolo.png" alt="Grupo DuraMais" width="36" height="36" />
        {children}
      </div>
    </div>
  );
}

const MOTIVO: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha incorretos.',
  email_not_confirmed: 'Confirme o e-mail pelo link que você recebeu e tente de novo.',
  over_email_send_rate_limit: 'Muitos pedidos em pouco tempo. Espere alguns minutos.',
  over_request_rate_limit: 'Muitas tentativas em pouco tempo. Espere alguns minutos.',
  weak_password: 'Escolha uma senha mais longa.',
  same_password: 'A nova senha precisa ser diferente da atual.',
};
const motivo = (e: any) => MOTIVO[e?.code] || 'Não foi possível concluir agora. Verifique a conexão e tente de novo.';

export function Login() {
  const [aviso, setAviso] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function enviar(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const modo = ((ev.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value || 'senha';
    const f = new FormData(ev.currentTarget);
    const email = String(f.get('email')).trim(), password = String(f.get('senha'));
    if (modo === 'senha' && !password) return setAviso('Digite a senha ou peça o link por e-mail.');
    setOcupado(true);
    setAviso('');
    const volta = location.origin;
    const auth = supabase!.auth;
    const { error } =
      modo === 'senha'
        ? await auth.signInWithPassword({ email, password })
        : modo === 'link'
          ? await auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: volta } })
          : await auth.resetPasswordForEmail(email, { redirectTo: volta });
    setOcupado(false);
    /* fora da senha, a resposta é a mesma com ou sem cadastro, para não revelar quem tem acesso */
    if (error && (modo === 'senha' || /rate_limit/.test(error.code || ''))) setAviso(motivo(error));
    else if (modo !== 'senha') setAviso('Se este e-mail tiver acesso, o link chega em instantes.');
  }

  return (
    <Moldura>
      <h1 className="text-marinho" style={{ fontSize: '24px' }}>
        DuraMais Marketing OS
      </h1>
      <form className="grid gap-3" onSubmit={enviar}>
        <label className="f">
          E-mail
          <input name="email" type="email" autoComplete="username" required autoFocus />
        </label>
        <label className="f">
          Senha
          <input name="senha" type="password" autoComplete="current-password" />
        </label>
        <p className="meta" role="status" style={{ margin: 0 }}>
          {aviso}
        </p>
        <button className="btn pri" value="senha" disabled={ocupado}>
          Entrar
        </button>
        <button className="btn" value="link" disabled={ocupado}>
          Receber link de acesso por e-mail
        </button>
        <button className="lk" value="redefinir" disabled={ocupado}>
          Esqueci a senha
        </button>
      </form>
    </Moldura>
  );
}

export function NovaSenha({ pronto }: { pronto: () => void }) {
  const [aviso, setAviso] = useState('');
  async function salvar(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const password = String(new FormData(ev.currentTarget).get('senha'));
    const { error } = await supabase!.auth.updateUser({ password });
    if (error) setAviso(motivo(error));
    else pronto();
  }
  return (
    <Moldura>
      <h1 style={{ fontSize: '24px' }}>Criar nova senha</h1>
      <form className="grid gap-3" onSubmit={salvar}>
        <label className="f">
          Nova senha
          <input name="senha" type="password" autoComplete="new-password" minLength={8} required autoFocus />
        </label>
        <p className="meta" role="status" style={{ margin: 0 }}>
          {aviso}
        </p>
        <button className="btn pri">Salvar senha</button>
      </form>
    </Moldura>
  );
}
