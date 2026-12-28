import { coName } from '@/lib/seletores';
import { coOpts } from '@/ui/partes';
import { S, mostrar } from '@/lib/estado';
import { ou, chave, Select, Area, Campo, Check } from '@/ui/campos';

export function openShoot(id) {
  const x = S.shoots.find((y) => y.id === id);
  if (!x) return;
  S.open = 'sh:' + id;
  S.draft = null;
  const cand = S.social.filter(
    (s) => ['ideia', 'prod', 'rev', 'aprov'].includes(s.st) || (x.links || []).includes(s.id),
  );
  mostrar(
    <>
      <div className="dh">
        <h2>Gravação</h2>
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
          Tema
          <Campo id="sh_t" value={x.tema || ''} />
        </label>
        <div
          className="grid2"
          style={{
            gap: '12px',
          }}
        >
          <label className="f">
            Pessoa
            <Campo id="sh_p" value={x.pessoa || ''} />
          </label>
          <label className="f">
            Empresa<Select id="sh_co">{coOpts(x.co || '', '—')}</Select>
          </label>
          <label className="f">
            Data
            <Campo type="date" id="sh_d" value={x.d || ''} />
          </label>
          <label className="f">
            Hora
            <Campo type="time" id="sh_h" value={x.h || ''} />
          </label>
          <label className="f">
            Local
            <Campo id="sh_l" value={x.local || ''} />
          </label>
          <label className="f">
            Situação
            <Select id="sh_st">
              <option value="agendada" selected={x.st !== 'gravada'}>
                Agendada
              </option>
              <option value="gravada" selected={x.st === 'gravada'}>
                Gravada
              </option>
            </Select>
          </label>
        </div>
        <label className="f">
          Participantes
          <Campo id="sh_part" value={x.part || ''} />
        </label>
        <label className="f">
          Roteiro
          <Area
            id="sh_r"
            style={{
              minHeight: '120px',
            }}
            value={x.rot || ''}
          />
        </label>
        <div>
          <span
            className="meta"
            style={{
              display: 'block',
              marginBottom: '4px',
            }}
          >
            Conteúdos vinculados
          </span>
          <div
            style={{
              maxHeight: '200px',
              overflow: 'auto',
              display: 'grid',
              gap: '4px',
            }}
          >
            {ou(cand.map((s, i) => (
              <label key={chave(s, i)} className="meta">
                <Check type="checkbox" className="sh_c" value={s.id} checked={!!(x.links || []).includes(s.id)} />{' '}
                {coName(s.co) + ' · ' + s.t.slice(0, 70)}
              </label>
            ))) || <span className="meta">Nenhum conteúdo em aberto.</span>}
          </div>
        </div>
        <p className="meta">O sistema não envia convite. Avise as pessoas pelo canal de costume.</p>
      </div>
      <div className="df">
        <button className="btn pri" data-act="shsave" data-id={x.id}>
          Salvar
        </button>
        <button className="btn dng" data-act="shdel" data-id={x.id}>
          Excluir
        </button>
      </div>
    </>,
  );
}
