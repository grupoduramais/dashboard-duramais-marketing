# DuraMais Marketing OS

Sistema de gestão do marketing do Grupo DuraMais: demandas, reuniões, redes sociais, calendário, relatórios e faturamento.

Feito em Vite, React, TypeScript e Tailwind, com Supabase (banco, login, atualização em tempo real e arquivos). As ligações com Instagram, Notion e o Assistente rodam em Edge Functions: os acessos ficam no servidor e nunca chegam ao navegador.

**Este repositório é público.** Não coloque aqui senhas, tokens, e-mails, números de faturamento nem textos internos. Eles ficam no banco e nos segredos do Supabase.

## Como instalar

O app já está ligado ao projeto do Supabase indicado em [`.env`](.env). Com os dois valores vazios, ele abre em modo local e guarda os dados só naquele navegador. Para ligar a outro projeto:

1. **Crie o projeto** em [supabase.com/dashboard](https://supabase.com/dashboard), na região São Paulo.
2. **Crie as tabelas.** No SQL Editor, rode o arquivo [`supabase/migrations/20261228120000_inicial.sql`](supabase/migrations/20261228120000_inicial.sql).
3. **Feche o cadastro aberto.** Na configuração de Authentication, desligue a opção que permite novos cadastros. Mesmo com ela ligada, quem não está na equipe não lê nada.
4. **Crie o usuário** em Authentication > Users e ligue o e-mail à pessoa no SQL Editor: `update public.people set email = 'e-mail da pessoa' where id = 'julio';`. Repita para cada pessoa da equipe.
5. **Ligue o app ao banco.** Troque `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` no arquivo [`.env`](.env). Nunca coloque ali a chave secreta. As duas são públicas por natureza: quem protege os dados são as regras de acesso do banco.
6. **Ajuste os endereços de login.** Em Authentication > URL Configuration, informe o endereço do site, para que os links por e-mail voltem para ele.
7. **Publique as funções:** `npx supabase functions deploy --project-ref CODIGO-DO-PROJETO`.
8. **Cadastre os segredos** das funções (tabela abaixo).
9. **Ligue as leituras diárias** com [`supabase/agendamento.sql`](supabase/agendamento.sql), depois de trocar os dois valores do começo do arquivo.

### Segredos das funções

| Nome | Para quê |
| --- | --- |
| `META_ACCESS_TOKEN` | Ler as postagens do Instagram. Use um token de usuário do sistema do Meta Business, com `instagram_basic`, `pages_read_engagement` e `business_management` |
| `NOTION_TOKEN` | Ler o Notion. Crie uma integração só de leitura e compartilhe as bases com ela |
| `NOTION_BASE_DEMANDAS` | Código da fonte de dados das demandas |
| `NOTION_BASE_CONTEUDO` | Código da fonte de dados do calendário de conteúdo (opcional) |
| `ANTHROPIC_API_KEY` | Fazer o Assistente responder |
| `CHAVE_AGENDAMENTO` | Senha longa, inventada por você, usada só pelas leituras diárias |

Cada integração é independente: sem o segredo dela, só ela fica desligada, com um aviso na tela.

## O que cada integração faz

- **Instagram:** lê as 25 últimas postagens de cada perfil que tenha o ID do Instagram preenchido em Redes sociais > Perfis. Roda ao abrir o sistema, a cada 3 minutos com ele aberto e todo dia às 7h54.
- **Notion:** traz demandas e conteúdos todo dia às 7h50. Só lê, nunca altera o Notion. O que a equipe ajustou aqui só muda se o mesmo campo mudar lá.
- **Assistente:** consulta, cria e altera demandas com as permissões de quem está logado. Não exclui nada.

O sistema não publica em rede social.

## Desenvolvimento

```sh
npm install
npm run dev        # abre em http://localhost:8080
npm test           # regras de cálculo, Instagram e Notion
npm run build

# percorrer as telas em modo local, sem tocar no banco
VITE_SUPABASE_URL= VITE_SUPABASE_PUBLISHABLE_KEY= npm run build
npm run preview    # em outro terminal, npm run e2e
```

As regras de acesso do banco têm teste próprio em `tests/banco` (rode `base.sql`, a migração e `regras.sql` num Postgres vazio).
