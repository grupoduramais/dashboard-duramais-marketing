import { Fragment } from 'react';
import { today, dmy } from '@/lib/util';
import { coName, sQ } from '@/lib/seletores';
import { coOpts } from '@/ui/partes';
import { S } from '@/lib/estado';
import { chave, Select, Area, Campo } from '@/ui/campos';

export function Captacao() {
  const t = today(),
    sh = S.shoots.filter((x) => !S.sco || x.co === S.sco),
    up = sQ(sh.filter((x) => x.st !== 'gravada')).sort((a, b) => ((a.d || '9') < (b.d || '9') ? -1 : 1)),
    done = sh
      .filter((x) => x.st === 'gravada')
      .sort((a, b) => ((b.d || '') < (a.d || '') ? -1 : 1))
      .slice(0, 12);
  const cand = S.social.filter((x) => ['ideia', 'prod', 'rev'].includes(x.st) && (!S.sco || x.co === S.sco));
  const card = (x) => (
    <div className={`ovc cap ${x.d && x.d < t && x.st !== 'gravada' ? 'late' : ''}`}>
      <div className="capd">
        <b>{x.d ? dmy(x.d) : '—'}</b>
        <span>{x.h || ''}</span>
      </div>
      <div
        style={{
          flex: '1',
          minWidth: '200px',
        }}
      >
        <b
          style={{
            fontSize: '16px',
          }}
        >
          {x.tema || 'Gravação'}
        </b>
        <span
          className="meta"
          style={{
            display: 'block',
          }}
        >
          {x.pessoa || ''}
          {x.local ? ' · ' + x.local : ''}
          {x.co ? ' · ' + coName(x.co) : ''}
        </span>
        {x.part ? (
          <span
            className="meta"
            style={{
              display: 'block',
            }}
          >
            Participantes: {x.part}
          </span>
        ) : null}
        {(x.links || []).length ? (
          <div className="chips2">
            {x.links.map((id, i) => {
              const s = S.social.find((y) => y.id === id);
              return s ? (
                <button key={chave(id, i)} data-act="sopen" data-id={id}>
                  {s.t.slice(0, 40)}
                </button>
              ) : null;
            })}
          </div>
        ) : null}
      </div>
      <div className="pab">
        <button className="btn" data-act="shopen" data-id={x.id}>
          Abrir
        </button>
        {x.st !== 'gravada' ? (
          <button className="btn grn" data-act="shdone" data-id={x.id}>
            Marcar como gravada
          </button>
        ) : (
          <span className="meta">gravada</span>
        )}
      </div>
    </div>
  );
  return (
    <>
      <div
        className="ovc"
        style={{
          marginBottom: '14px',
        }}
      >
        <div className="ovh">
          <span>Agendar gravação.</span>
        </div>
        <div className="qadd">
          <Campo id="cp_p" placeholder="Pessoa a gravar" />
          <Campo type="date" id="cp_d" aria-label="Data" />
          <Campo type="time" id="cp_h" aria-label="Hora" />
          <Campo id="cp_l" placeholder="Local" />
          <Select id="cp_co">{coOpts(S.sco || '', 'Empresa')}</Select>
          <Campo id="cp_t" placeholder="Tema" />
          <Campo
            id="cp_part"
            placeholder="Participantes"
            style={{
              gridColumn: 'span 2',
            }}
          />
          <Area
            id="cp_r"
            placeholder="Roteiro"
            style={{
              gridColumn: '1/-1',
              minHeight: '70px',
            }}
            value=""
          />
          <Select
            id="cp_c"
            multiple
            size={3}
            aria-label="Conteúdos vinculados"
            style={{
              gridColumn: '1/-1',
            }}
          >
            {cand.map((s, i) => (
              <option key={chave(s, i)} value={s.id}>
                {coName(s.co) + ' · ' + s.t.slice(0, 70)}
              </option>
            ))}
          </Select>
          <button className="btn pri" data-act="cpadd">
            Agendar gravação
          </button>
        </div>
        <p className="empty">
          Segure Ctrl (ou Cmd) para vincular mais de um conteúdo. O sistema não envia convite a ninguém: avise as
          pessoas pelo canal de costume.
        </p>
      </div>
      <p className="sec">Próximas gravações ({up.length})</p>
      {up.length ? (
        up.map((x, i) => <Fragment key={chave(x, i)}>{card(x)}</Fragment>)
      ) : (
        <p className="none">Nenhuma gravação agendada.</p>
      )}
      {done.length ? (
        <>
          <p className="sec">Gravadas recentemente</p>
          {done.map((x, i) => (
            <Fragment key={chave(x, i)}>{card(x)}</Fragment>
          ))}
        </>
      ) : null}
    </>
  );
}
