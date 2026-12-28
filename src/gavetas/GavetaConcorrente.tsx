import { NETS, FMTS } from '@/lib/constantes';
import { today, dmy, nfmt } from '@/lib/util';
import { coOpts } from '@/ui/partes';
import { S, mostrar } from '@/lib/estado';
import { ou, chave, Select, Area, Campo } from '@/ui/campos';

export function openComp(id) {
  const c = S.comps.find((y) => y.id === id);
  if (!c) return;
  S.open = 'bc:' + id;
  S.draft = null;
  mostrar(
    <>
      <div className="dh">
        <h2>{c.n}</h2>
        <button className="btn" data-act="close" aria-label="Fechar">
          ✕
        </button>
      </div>
      <div
        className="db"
        style={{
          display: 'grid',
          gap: '12px',
        }}
      >
        <div
          className="grid2"
          style={{
            gap: '12px',
          }}
        >
          <label className="f">
            Nome
            <Campo id="bo_n" value={c.n || ''} />
          </label>
          <label className="f">
            @perfil
            <Campo id="bo_h" value={c.h || ''} />
          </label>
          <label className="f">
            Empresa do Grupo<Select id="bo_co">{coOpts(c.co || '', '—')}</Select>
          </label>
          <label className="f">
            Rede
            <Select id="bo_net">
              {NETS.map((n, i) => (
                <option key={chave(n, i)} selected={n === c.net}>
                  {n}
                </option>
              ))}
            </Select>
          </label>
          <label className="f">
            Seguidores
            <Campo type="number" min="0" id="bo_f" value={c.f ?? ''} />
          </label>
          <label className="f">
            Posts em 30 dias
            <Campo type="number" min="0" id="bo_p" value={c.p ?? ''} />
          </label>
          <label className="f">
            Média de interações
            <Campo type="number" min="0" id="bo_e" value={c.e ?? ''} />
          </label>
          <label className="f">
            Data do levantamento
            <Campo type="date" id="bo_d" value={c.d || ''} />
          </label>
        </div>
        <label className="f">
          Fonte
          <Campo id="bo_src" value={c.src || ''} />
        </label>
        <label className="f">
          Observações
          <Area id="bo_o" value={c.o || ''} />
        </label>
        <p
          className="sec"
          style={{
            margin: '4px 0 0',
          }}
        >
          Posts recentes
        </p>
        {ou((c.posts || []).map((p, i) => (
          <div key={chave(p, i)} className="ed">
            <span className="meta">{p.d ? dmy(p.d) : ''}</span>
            <span
              style={{
                flex: '1',
              }}
            >
              {p.t || ''}
              <span className="meta">
                {p.fo ? ' · ' + p.fo : ''}
                {p.i != null ? ' · ' + nfmt(p.i) + ' interações' : ''}
              </span>
            </span>
            <button className="btn dng" data-act="bpdel" data-id={c.id} data-i={i}>
              Excluir
            </button>
          </div>
        ))) || <p className="none">Nenhum post registrado.</p>}
        <div className="qadd">
          <Campo type="date" id="bp_d" value={today()} aria-label="Data" />
          <Campo
            id="bp_t"
            placeholder="Sobre o que foi o post"
            style={{
              gridColumn: 'span 2',
            }}
          />
          <Select id="bp_fo">
            <option value="">Formato</option>
            {FMTS.map((f, i) => (
              <option key={chave(f, i)}>{f}</option>
            ))}
          </Select>
          <Campo type="number" min="0" id="bp_i" placeholder="Interações" />
          <Campo id="bp_l" placeholder="Link (https://…)" />
          <button className="btn" data-act="bpadd" data-id={c.id}>
            Adicionar post
          </button>
        </div>
      </div>
      <div className="df">
        <button className="btn pri" data-act="bcsave" data-id={c.id}>
          Salvar
        </button>
        <button className="btn dng" data-act="bcdel" data-id={c.id}>
          Excluir concorrente
        </button>
      </div>
    </>,
  );
}
