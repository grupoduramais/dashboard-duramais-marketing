import { S, render, toast } from './estado';
import { modoLocal, recarregar, supabase } from './banco';
import { temInstagram } from './arquivos';
import { autoMatch } from './registros';
import { nowISO } from './util';

const CADA = 180_000;
let relogio: ReturnType<typeof setInterval> | undefined;

/** A leitura acontece no servidor (função instagram-sync), que guarda o acesso ao Meta. */
export async function igSync(automatico = false) {
  const aviso = (t: string) => {
    S.igMsg = t;
    render();
  };
  if (modoLocal) return aviso('A leitura do Instagram começa quando o sistema estiver ligado ao Supabase.');
  if (!temInstagram()) return aviso('Nenhum perfil tem o ID do Instagram. Preencha em Perfis para ligar a leitura.');
  if (S.igBusy) return;
  S.igBusy = true;
  if (!automatico) aviso('Lendo o Instagram…');
  try {
    const { data, error } = await supabase!.functions.invoke('instagram-sync', { body: { automatico } });
    if (error) throw new Error((await lerErro(error)) || error.message);
    const { lidos, novas, erros } = data as { lidos: number; novas: number; erros: string[] };
    const s = (n: number) => (n > 1 ? 's' : '');
    S.igLive = nowISO();
    if (novas) {
      toast(`${novas} postagem${s(novas)} nova${s(novas)} no Instagram`);
      await recarregar('social', 'profiles');
    }
    if (!automatico || erros.length || novas)
      S.igMsg =
        (lidos ? `Instagram lido: ${lidos} perfil${lidos > 1 ? 's' : ''}${novas ? `, ${novas} postagem${s(novas)} nova${s(novas)}` : ''}.` : '') +
        (erros.length ? ' Não foi possível ler ' + erros.join(' · ') : '');
    setTimeout(() => void autoMatch(), 1500);
  } catch (e: any) {
    S.igMsg = 'Não foi possível ler o Instagram agora: ' + (e?.message || 'erro');
  }
  S.igBusy = false;
  render();
}
/** Mensagem devolvida pela função, quando ela responde com erro. */
export async function lerErro(e: any): Promise<string> {
  try {
    return (await e.context.json()).erro || '';
  } catch {
    return '';
  }
}
/** Lê ao abrir o app e a cada 3 minutos enquanto ele estiver aberto na tela. */
export function igAuto() {
  if (relogio || modoLocal || !temInstagram()) return;
  S.igWatching = true;
  void igSync(true);
  relogio = setInterval(() => {
    if (!document.hidden) void igSync(true);
  }, CADA);
}
export function igParar() {
  clearInterval(relogio);
  relogio = undefined;
  S.igWatching = false;
}
