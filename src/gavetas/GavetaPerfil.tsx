import { dmy } from '@/lib/util';
import { coName } from '@/lib/seletores';
import { S, mostrar } from '@/lib/estado';
import { Area, Campo, Check } from '@/ui/campos';

export function openProf(id) {
  const p = S.profiles.find((y) => y.id === id);
  if (!p) return;
  S.open = 'p:' + id;
  S.draft = null;
  mostrar(
    <>
      <div className="dh">
        <h2>
          {coName(p.co)} · {p.net}
        </h2>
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
        <label className="f">
          Perfil (@)
          <Campo id="p_h" value={p.handle || ''} />
        </label>
        <label className="f">
          Link
          <Campo id="p_u" value={p.url || ''} />
        </label>
        <label className="f">
          ID do Instagram (liga a leitura automática das postagens)
          <Campo id="p_ig" value={p.igId || ''} placeholder="Só números" />
        </label>
        <label className="f">
          Seguidores
          <Campo type="number" min="0" id="p_f" value={p.followers ?? ''} />
        </label>
        <label className="f">
          Meta: postar a cada (dias)
          <Campo type="number" min="1" id="p_q" value={p.freq || 3} />
        </label>
        <label className="f">
          Última postagem (manual)
          <Campo type="date" id="p_l" value={p.last || ''} />
        </label>
        <label className="meta">
          <Check type="checkbox" id="p_a" checked={!(p.active === false)} /> Perfil ativo
        </label>
        <p
          className="sec"
          style={{
            margin: '6px 0 0',
          }}
        >
          Dados do Instagram Insights (opcional, lançamento manual)
        </p>
        <label className="f">
          Horário ativo do público
          <Campo id="p_act" placeholder="Ex.: dias úteis, pico às 19h e 21h" value={p.activeHours || ''} />
        </label>
        <label className="f">
          Faixa etária (uma por linha, “rótulo: %”)
          <Area id="p_age" placeholder="25-34: 38" value={p.demo?.age || ''} />
        </label>
        <label className="f">
          Gênero
          <Area id="p_gen" placeholder="Mulheres: 54" value={p.demo?.gender || ''} />
        </label>
        <label className="f">
          Cidades
          <Area id="p_city" placeholder="João Pessoa: 41" value={p.demo?.city || ''} />
        </label>
        {p.demoAt ? (
          <p className="meta">
            Lançado em {dmy(p.demoAt)}/{p.demoAt.slice(2, 4)}
          </p>
        ) : null}
      </div>
      <div className="df">
        <button className="btn pri" data-act="psave" data-id={p.id}>
          Salvar
        </button>
        <button className="btn dng" data-act="pdel" data-id={p.id}>
          Excluir perfil
        </button>
      </div>
    </>,
  );
}
