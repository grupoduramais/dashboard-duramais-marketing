import { MTY, MST } from '@/lib/constantes';
import { $, today } from '@/lib/util';
import { opts, coOpts, respOpts } from '@/ui/partes';
import { S, mostrar } from '@/lib/estado';
import { chave, Select, Area, Campo, Check } from '@/ui/campos';

export function openMeet(id, pre = null) {
  const x = id ? S.meetings.find((y) => y.id === id) : null;
  if (id && !x) return;
  S.open = 'm:' + (id || 'new');
  S.draft = null;
  const d = x || {
    t: '',
    d: today(),
    h: '',
    ty: 'Equipe de marketing',
    co: S.mco || '',
    part: '',
    loc: '',
    pauta: '',
    ata: '',
    dec: '',
    acts: [],
    st: 'agendada',
    ...pre,
  };
  const acts = d.acts || [];
  mostrar(
    <>
      <div className="dh">
        <h2>{x ? 'Reunião' : 'Nova reunião'}</h2>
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
          Assunto
          <Campo id="m_t" value={d.t} />
        </label>
        <div
          className="grid2"
          style={{
            gap: '12px',
          }}
        >
          <label className="f">
            Data
            <Campo type="date" id="m_d" value={d.d || ''} />
          </label>
          <label className="f">
            Hora
            <Campo type="time" id="m_h" value={d.h || ''} />
          </label>
          <label className="f">
            Tipo
            <Select id="m_ty">
              {MTY.map((y, i) => (
                <option key={chave(y, i)} selected={y === d.ty}>
                  {y}
                </option>
              ))}
            </Select>
          </label>
          <label className="f">
            Empresa<Select id="m_co">{coOpts(d.co || '', 'Grupo / várias')}</Select>
          </label>
          <label className="f">
            Situação<Select id="m_st">{opts(MST, d.st)}</Select>
          </label>
          <label className="f">
            Local ou link
            <Campo id="m_loc" value={d.loc || ''} placeholder="Sala, endereço ou https://…" />
          </label>
        </div>
        <label className="f">
          Participantes
          <Campo id="m_part" value={d.part || ''} />
        </label>
        <label className="f">
          Pauta (um item por linha)
          <Area
            id="m_pauta"
            style={{
              minHeight: '100px',
            }}
            value={d.pauta || ''}
          />
        </label>
        <label className="f">
          Ata / anotações
          <Area
            id="m_ata"
            style={{
              minHeight: '140px',
            }}
            value={d.ata || ''}
          />
        </label>
        <label className="f">
          Decisões
          <Area
            id="m_dec"
            style={{
              minHeight: '80px',
            }}
            value={d.dec || ''}
          />
        </label>
        <div>
          <span
            className="meta"
            style={{
              display: 'block',
              marginBottom: '6px',
            }}
          >
            Encaminhamentos ({acts.filter((a) => !a.done).length} em aberto)
          </span>
          {acts.map((a, i) => (
            <div key={chave(a, i)} className="ed">
              <Check type="checkbox" className="m_ad" data-i={i} checked={!!a.done} aria-label="Concluído" />
              <Campo
                className="m_at"
                data-i={i}
                value={a.t}
                style={{
                  flex: '2',
                  minWidth: '140px',
                }}
              />
              <Select
                className="m_ar"
                data-i={i}
                style={{
                  flex: '1',
                  minWidth: '110px',
                }}
              >
                {respOpts(a.resp)}
              </Select>
              <Campo
                type="date"
                className="m_au"
                data-i={i}
                value={a.due || ''}
                style={{
                  flex: '1',
                  minWidth: '120px',
                }}
              />
              {a.task ? (
                <button className="btn" data-act="open" data-id={a.task}>
                  Demanda
                </button>
              ) : null}
            </div>
          ))}
          <div className="ed">
            <Campo
              id="m_na"
              placeholder="Novo encaminhamento"
              style={{
                flex: '2',
                minWidth: '140px',
              }}
            />
            <Select
              id="m_nr"
              style={{
                flex: '1',
                minWidth: '110px',
              }}
            >
              {respOpts('')}
            </Select>
            <Campo
              type="date"
              id="m_nu"
              style={{
                flex: '1',
                minWidth: '120px',
              }}
            />
          </div>
          <p className="meta">Preencha e salve. Na aba Encaminhamentos, cada item pode virar uma demanda no quadro.</p>
        </div>
      </div>
      <div className="df">
        <button className="btn pri" data-act="msave" data-id={x?.id || ''}>
          Salvar
        </button>
        {x ? (
          <>
            <button className="btn" data-act="mdup" data-id={x.id}>
              Agendar próxima
            </button>
            <button className="btn" data-act="mcopy" data-id={x.id}>
              Copiar ata
            </button>
            <button className="btn dng" data-act="mdel" data-id={x.id}>
              Excluir
            </button>
          </>
        ) : null}
      </div>
    </>,
  );

  if (!x) setTimeout(() => $('m_t')?.focus(), 50);
}
