import { S, render, toast } from './estado';
import { modoLocal, recarregar, supabase } from './banco';
import { lerErro } from './instagram';
import { nowISO } from './util';

/** Envia a mensagem para a função `assistant`, que consulta e altera as demandas em nome de quem está logado. */
export async function send(texto: string) {
  texto = texto.trim();
  if (!texto || S.busy) return;
  if (modoLocal) return toast('O Assistente funciona quando o sistema estiver ligado ao Supabase');
  S.busy = true;
  S.pending = [
    { role: 'user', text: texto, at: nowISO() },
    { role: 'assistant', text: '' },
  ];
  render();
  try {
    const { error } = await supabase!.functions.invoke('assistant', { body: { texto } });
    if (error) throw new Error((await lerErro(error)) || error.message);
    await recarregar('messages', 'tasks', 'logs');
    S.pending = null;
  } catch (e: any) {
    S.pending![1] = { role: 'assistant', text: 'Não consegui concluir: ' + (e?.message || 'erro'), at: nowISO() };
    /* a pergunta e o aviso ficam na tela; a próxima mensagem os substitui */
  }
  S.busy = false;
  render();
}
