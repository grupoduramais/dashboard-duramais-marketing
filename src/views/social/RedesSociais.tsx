import { STABS, STLEG } from '@/lib/constantes';
import { today, dmy, TZ } from '@/lib/util';
import { coName, sF } from '@/lib/seletores';
import { VisaoRede } from '@/views/social/VisaoRede';
import { MaisVistos } from '@/views/social/MaisVistos';
import { BancoPautas } from '@/views/social/BancoPautas';
import { Producao } from '@/views/social/Producao';
import { Aprovacao } from '@/views/social/Aprovacao';
import { Programar } from '@/views/social/Programar';
import { PreviaFeed } from '@/views/social/PreviaFeed';
import { Captacao } from '@/views/social/Captacao';
import { Benchmarking } from '@/views/social/Benchmarking';
import { PlanejadoPublicado } from '@/views/social/PlanejadoPublicado';
import { Perfis, Insights } from '@/views/social/PerfisInsights';
import { S } from '@/lib/estado';
import { chave, Campo } from '@/ui/campos';

export function RedesSociais() {
  if (STLEG[S.stab]) S.stab = STLEG[S.stab];
  if (!STABS.some(([k]) => k === S.stab)) S.stab = 'visao';
  const t = today(),
    cos = S.companies.filter((c) => c.active !== false),
    al = sF();
  const nRev = al.filter((x) => x.st === 'rev').length,
    nAp = al.filter((x) => x.st === 'aprov').length,
    nSh = S.shoots.filter((x) => x.st !== 'gravada' && x.d === t && (!S.sco || x.co === S.sco)).length;
  const sub = [
    `${al.filter((x) => x.st === 'ideia').length} pautas no banco`,
    `${al.filter((x) => x.st === 'prod').length} em produção`,
    nRev ? `${nRev} aguardando aprovação` : 'nada aguardando aprovação',
    nAp ? `${nAp} para programar` : '',
    nSh ? `${nSh} gravação${nSh > 1 ? 'ões' : ''} hoje` : '',
  ]
    .filter(Boolean)
    .join(' · ');
  const badge = {
    aprov: nRev,
    prog: nAp,
  };
  const ls = S.profiles
    .map((p) => p.lastSync)
    .filter(Boolean)
    .sort()
    .pop();
  const head = (
    <>
      <div className="ovtop">
        <div>
          <p className="crumb">Marketing OS · Redes sociais{S.sco ? ' · ' + coName(S.sco) : ''}</p>
          <h1>Redes sociais.</h1>
          <p className="ovsub">{sub}</p>
        </div>
        <div className="ovact">
          <Campo
            type="search"
            id="sq"
            className="spill"
            placeholder="Buscar pauta, legenda, roteiro…"
            aria-label="Buscar conteúdos"
            value={S.sq || ''}
          />
          <button className="btn" data-act="igsync" disabled={!!S.igBusy}>
            {S.igBusy ? 'Lendo o Instagram…' : 'Sincronizar Instagram'}
          </button>
          <button className="btn" data-act="snew" data-st="ideia">
            + Nova pauta
          </button>
          <button className="btn pri" data-act="snew" data-st="prod">
            + Novo conteúdo
          </button>
        </div>
      </div>
      <div className="cochips">
        <button className={S.sco ? '' : 'on'} data-act="sco" data-c="">
          Todas
        </button>
        {cos.map((c, i) => (
          <button key={chave(c, i)} className={S.sco === c.id ? 'on' : ''} data-act="sco" data-c={c.id}>
            {c.name}
          </button>
        ))}
      </div>
      {S.igMsg || ls ? (
        <p
          className="meta"
          style={{
            margin: '-6px 0 12px',
          }}
        >
          {S.igMsg || ''}
          {ls
            ? ` Última leitura do Instagram: ${dmy(ls.slice(0, 10))} às ${new Date(ls).toLocaleTimeString('pt-BR', {
                timeZone: TZ,
                hour: '2-digit',
                minute: '2-digit',
              })}.`
            : ''}
        </p>
      ) : null}
      <div className="stabs wrap" role="tablist">
        {STABS.map(([k, l], i) => (
          <button
            key={i}
            role="tab"
            aria-selected={S.stab === k}
            className={S.stab === k ? 'on' : ''}
            data-act="stab"
            data-t={k}
          >
            {l}
            {badge[k] ? <>{' '}<span className="bdg">{badge[k]}</span></> : null}
          </button>
        ))}
      </div>
    </>
  );
  const f = {
    visao: VisaoRede,
    top: MaisVistos,
    pautas: BancoPautas,
    prod: Producao,
    aprov: Aprovacao,
    prog: Programar,
    feed: PreviaFeed,
    capt: Captacao,
    bench: Benchmarking,
    comp: PlanejadoPublicado,
    perfis: Perfis,
    insights: Insights,
  }[S.stab];
  return (
    <div className="ovw sw">
      {head}
      {f()}
    </div>
  );
}
