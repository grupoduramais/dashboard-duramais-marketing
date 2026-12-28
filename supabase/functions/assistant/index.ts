import Anthropic from 'npm:@anthropic-ai/sdk@1';
import { betaTool } from 'npm:@anthropic-ai/sdk@1/helpers/beta/json-schema';
import { atender, Aviso, ok, segredo } from '../_shared/comum.ts';
import { instrucoes, prepararFerramentas } from '../_shared/demandas.ts';

export default {
  fetch: atender({ agendada: false }, async ({ pessoa, nome, corpo }) => {
    const sb = pessoa!, texto = String(corpo.texto || '').trim();
    if (!texto) throw new Aviso('escreva uma mensagem');
    if (texto.length > 8000) throw new Aviso('a mensagem ficou longa demais; divida em partes');
    const client = new Anthropic({ apiKey: segredo('ANTHROPIC_API_KEY'), timeout: 60_000, maxRetries: 1 });

    const antes = (ok(await sb.from('messages').select('role,text,actions').order('at', { ascending: false }).limit(10)) as any[]).reverse();
    ok(await sb.from('messages').insert({ role: 'user', text: texto, at: new Date().toISOString() }));
    const conversa = antes
      .map((m) => {
        const feito = (m.actions || []).filter((a: any) => a.ok).map((a: any) => a.label).join('; ');
        return (m.role === 'user' ? 'Usuário: ' : 'Assistente: ') + m.text + (feito ? `\n[ações confirmadas pelo banco: ${feito}]` : '');
      })
      .join('\n');

    const f = await prepararFerramentas(sb);
    let resposta = '';
    try {
      const r = await client.beta.messages.toolRunner({
        model: Deno.env.get('ASSISTENTE_MODELO') || 'claude-opus-5-6',
        max_tokens: 16000,
        max_iterations: 12,
        output_config: { effort: 'medium' },
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        system: instrucoes(f.empresas, f.pessoas, nome),
        tools: f.definicoes.map(({ name, description, properties, required }) =>
          betaTool({
            name,
            description,
            inputSchema: { type: 'object', properties, required: required || [], additionalProperties: false } as const,
            run: (i: unknown) => f.rodar(name, i),
          }),
        ),
        messages: [{ role: 'user', content: `## Conversa recente\n${conversa || '(início)'}\n\n## Nova mensagem do usuário\n${texto}` }],
      });
      resposta = r.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('\n').trim();
      if (r.stop_reason === 'refusal') resposta = 'Não posso ajudar com esse pedido.';
      else if (r.stop_reason === 'tool_use') resposta = 'O pedido precisou de passos demais e parei no meio. Confira abaixo o que já foi feito e peça o restante.';
      else if (r.stop_reason === 'max_tokens') resposta += '\n\n(A resposta ficou longa e foi cortada.)';
    } catch (e) {
      console.error(e);
      resposta =
        e instanceof Anthropic.RateLimitError ? 'O assistente atingiu o limite de uso por agora. Tente de novo em alguns minutos.'
        : e instanceof Anthropic.AuthenticationError ? 'A chave do assistente não foi aceita. Confira ANTHROPIC_API_KEY nos segredos do servidor.'
        : 'Não consegui concluir agora. Tente de novo em instantes.';
    }
    ok(await sb.from('messages').insert({ role: 'assistant', text: resposta || '(sem resposta)', actions: f.acoes, at: new Date().toISOString() }));
    return { ok: true };
  }),
};
