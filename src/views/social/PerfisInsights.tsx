import { Fragment } from 'react';
import { NETS, SNK } from '@/lib/constantes';
import { nfmt } from '@/lib/util';
import { coName } from '@/lib/seletores';
import { coOpts, snItem } from '@/ui/partes';
import { S } from '@/lib/estado';
import { chave, ou, Select, Area, Campo } from '@/ui/campos';

export function Perfis() {
  return (
    <>
      <div className="qadd">
        <Select id="qp_co">{coOpts(S.sco || '', 'Empresa')}</Select>
        <Select id="qp_n">
          {NETS.map((n, i) => (
            <option key={chave(n, i)}>{n}</option>
          ))}
        </Select>
        <Campo id="qp_h" placeholder="@perfil" />
        <Campo id="qp_u" placeholder="Link do perfil" />
        <Campo id="qp_f" type="number" min="0" placeholder="Seguidores" />
        <Campo id="qp_q" type="number" min="1" placeholder="Postar a cada (dias)" />
        <button className="btn pri" data-act="qprof">
          Adicionar perfil
        </button>
      </div>
      <p className="meta">
        Atualize os seguidores sempre que olhar o Instagram: cada lançamento entra no histórico e alimenta os gráficos
        da Visão da rede e da Visão geral. Em Editar também dá para lançar horário ativo e público (idade, gênero,
        cidades) copiados do Instagram Insights.
      </p>
      <div className="list">
        {ou(S.profiles
          .filter((p) => !S.sco || p.co === S.sco)
          .sort((a, b) => (coName(a.co) + a.net < coName(b.co) + b.net ? -1 : 1))
          .map((p, i) => (
            <div key={chave(p, i)} className="ed">
              <div
                style={{
                  flex: '1',
                  minWidth: '200px',
                }}
              >
                <b
                  style={{
                    fontWeight: '500',
                  }}
                >
                  {coName(p.co)} · {p.net}
                </b>
                <span
                  className="meta"
                  style={{
                    display: 'block',
                  }}
                >
                  {p.handle || '@ a definir'}
                  {p.followers ? ' · ' + nfmt(p.followers) + ' seguidores' : ''}
                  {(p.fhist || []).length ? ' · ' + (p.fhist || []).length + ' registro(s) de seguidores' : ''} · meta a
                  cada {p.freq || 3} dias{p.active === false ? ' · inativo' : ''}
                </span>
              </div>
              <button className="btn" data-act="popen" data-id={p.id}>
                Editar
              </button>
            </div>
          ))) || <p className="none">Nenhum perfil.</p>}
      </div>
    </>
  );
}

export function Insights() {
  const ns = S.snews.filter((n) => !S.sco || n.co === S.sco);
  return (
    <>
      <div className="qadd">
        <Select id="qn_k">
          {Object.keys(SNK).map((k, i) => (
            <option key={chave(k, i)}>{k}</option>
          ))}
        </Select>
        <Select id="qn_co">{coOpts(S.sco || '', 'Grupo / geral')}</Select>
        <Campo id="qn_l" placeholder="Link (opcional)" />
        <Area
          id="qn_t"
          placeholder="O que você observou, aprendeu ou descobriu"
          style={{
            gridColumn: '1/-1',
          }}
          value=""
        />
        <button className="btn pri" data-act="qnews">
          Salvar
        </button>
      </div>
      {ou(ns.map((x, i) => <Fragment key={chave(x, i)}>{snItem(x)}</Fragment>)) || (
        <p className="none">Nada registrado ainda.</p>
      )}
    </>
  );
}
