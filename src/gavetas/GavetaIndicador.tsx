import { REFS, KPIS } from '@/lib/constantes';
import { today, ymLab, ymAdd } from '@/lib/util';
import { coName } from '@/lib/seletores';
import { kKey, kVal, kMeta, kFmt } from '@/lib/indicadores';
import { S, mostrar } from '@/lib/estado';
import { chave, Area, Campo } from '@/ui/campos';

export function openKpi(id) {
  const k = KPIS.find((x) => x.id === id);
  if (!k) return;
  S.open = 'k:' + id;
  S.draft = null;
  const ym = S.rym || today().slice(0, 7),
    co = S.rco || '';
  const hist = [...Array(6)]
    .map((_, i) => ymAdd(ym, i - 5))
    .map((m) => ({
      m,
      v: kVal(k, m, co),
    }));
  const mx = Math.max(...hist.map((h) => Math.abs(h.v || 0)), 1);
  const cur = S.kpiv.find((x) => x.id === kKey(k.id, ym, co));
  mostrar(
    <>
      <div className="dh">
        <h2>{k.n}</h2>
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
        <p
          style={{
            margin: '0',
          }}
        >
          {k.d}
        </p>
        <p
          style={{
            margin: '0',
          }}
        >
          <span
            className="meta"
            style={{
              display: 'block',
            }}
          >
            Fórmula
          </span>
          {k.f}
        </p>
        <p
          style={{
            margin: '0',
          }}
        >
          <span
            className="meta"
            style={{
              display: 'block',
            }}
          >
            Referência
          </span>
          {REFS[k.a] || k.a}
        </p>
        <p
          style={{
            margin: '0',
          }}
        >
          <span
            className="meta"
            style={{
              display: 'block',
            }}
          >
            Escopo
          </span>
          {co ? coName(co) : 'Grupo (todas as empresas)'} · {ymLab(ym)} ·{' '}
          {k.auto ? 'calculado automaticamente pelo sistema' : 'preenchimento manual'}
        </p>
        <div>
          <span
            className="meta"
            style={{
              display: 'block',
              marginBottom: '6px',
            }}
          >
            Últimos 6 meses
          </span>
          {hist.map((h, i) => (
            <div
              key={chave(h, i)}
              style={{
                display: 'grid',
                gridTemplateColumns: '56px 1fr 110px',
                gap: '8px',
                alignItems: 'center',
                fontSize: '13px',
                marginBottom: '4px',
              }}
            >
              <span>{ymLab(h.m)}</span>
              <span
                style={{
                  background: 'var(--soft)',
                  borderRadius: '4px',
                  height: '12px',
                  overflow: 'hidden',
                }}
              >
                <span
                  style={{
                    display: 'block',
                    height: '100%',
                    width: `${h.v == null ? 0 : Math.max(2, (Math.abs(h.v) / mx) * 100)}%`,
                    background: 'var(--navy)',
                  }}
                />
              </span>
              <span
                className="num"
                style={{
                  textAlign: 'right',
                }}
              >
                {kFmt(h.v, k.u)}
              </span>
            </div>
          ))}
        </div>
        {k.auto ? null : (
          <>
            <label className="f">
              Valor de {ymLab(ym)}
              <Campo type="number" step="any" id="kv_v" value={cur?.v ?? ''} />
            </label>
            <label className="f">
              Observação / fonte do dado
              <Area id="kv_o" value={cur?.obs || ''} />
            </label>
          </>
        )}
        <label className="f">
          Meta ({k.dir === 'down' ? 'quanto menor, melhor' : 'quanto maior, melhor'})
          <Campo type="number" step="any" id="kv_m" value={kMeta(k, co) ?? ''} />
        </label>
      </div>
      <div className="df">
        <button className="btn pri" data-act="ksave" data-id={k.id}>
          Salvar
        </button>
      </div>
    </>,
  );
}
