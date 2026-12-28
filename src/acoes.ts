import { CST, FL, SST, KPIS } from '@/lib/constantes';
import { $, today, addD, nowISO, dmy, numOr, ymAdd, arm, copyTxt, TZ } from '@/lib/util';
import { coName, hAdd, relText, mText, noteDay } from '@/lib/seletores';
import { kKey, repText } from '@/lib/indicadores';
import { createTask, updateTask, safe, linkPair, moveS, spUpd, saveNote } from '@/lib/registros';
import { lerHistorico, openTask, readForm, renderDrawer } from '@/gavetas/GavetaDemanda';
import { openSocial } from '@/gavetas/GavetaConteudo';
import { openShoot } from '@/gavetas/GavetaCaptacao';
import { openComp } from '@/gavetas/GavetaConcorrente';
import { openProf } from '@/gavetas/GavetaPerfil';
import { openFeed, renderFeed } from '@/gavetas/GavetaFeed';
import { openKpi } from '@/gavetas/GavetaIndicador';
import { openMeet } from '@/gavetas/GavetaReuniao';
import { openFat, PLANO } from '@/gavetas/GavetaFaturamento';
import { lerAnual, lerMensal, lerValor } from '@/lib/planilha';
import { openCal, openCalNova } from '@/gavetas/GavetaCalendario';
import type { Conteudo, Perfil } from '@/lib/tipos';
import { S, keep, render, toast, ask, closeTask } from '@/lib/estado';
import { db } from '@/lib/banco';
import { baixarArte } from '@/lib/arquivos';
import { igAuto, igSync } from '@/lib/instagram';
import { send } from '@/lib/assistente';

type Acao = (e: any, ev: any) => unknown;
/** O que cada data-act das telas faz. */
type ListaSP = 'facts' | 'mk' | 'tl' | 'dec' | 'ac';
export const A: Record<string, Acao> = {
  spcriar: () =>
    safe(
      () =>
        db.collection('projects').doc('conpelsp').set({
          status: 'Em análise', facts: [], tl: [], dec: [], ac: [], mk: [], clip: [], notes: '', notion: '', texts: {},
        }),
      'Painel criado',
    ),
  spmais: async (e) => {
    const k = e.dataset.k as ListaSP, b = $(`sp_${k}_b`), a = $(`sp_${k}_a`), txt = b.value.trim(), x = a?.value.trim() || '';
    if (!txt) return toast('Escreva o texto antes de adicionar');
    const novo = {
      facts: [x, txt],
      mk: [x, txt],
      tl: { d: x, t: txt, ok: false },
      dec: { q: txt, r: '', st: 'em aberto' },
      ac: { t: txt, ok: false, resp: $('sp_ac_r')?.value || null, due: x || null },
    }[k];
    const p = S.projects.find((y) => y.id === 'conpelsp');
    await spUpd({ [k]: [...((p?.[k] as any[]) || []), novo] }, 'Adicionado');
    b.value = '';
    if (a) a.value = '';
  },
  sptirar: async (e) => {
    if (!arm(e)) return;
    const k = e.dataset.k as ListaSP, p = S.projects.find((y) => y.id === 'conpelsp');
    await spUpd({ [k]: ((p?.[k] as any[]) || []).filter((_, i) => i !== +e.dataset.i) }, 'Excluído');
  },
  calnova: () => openCalNova(),
  calcria: async () => {
    const t = $('cn_t').value.trim(), s = $('cn_s').value, fim = $('cn_e').value;
    if (!t) return toast('Informe o nome da ação');
    if (s && fim && fim < s) return toast('O fim não pode ser antes do início');
    const m = s ? +s.slice(5, 7) : +$('cn_m').value;
    const r = await safe(async () => {
      await db.collection('calendar').add({
        t, m, s: s || null, e: fim || null,
        co: [...document.querySelectorAll<HTMLInputElement>('.cn_co:checked')].map((i) => i.value),
        ty: $('cn_ty').value.split(',').map((x: string) => x.trim()).filter(Boolean),
        ph: m <= 4 ? 'Consolidar' : m <= 8 ? 'Novo ciclo' : 'Colher',
        d: $('cn_d').value.trim(), ap: $('cn_ap').checked, st: CST[0], ch: [], tm: [], cc: '', fo: '', pu: '', kpi: '',
      });
      return true;
    }, 'Ação criada');
    if (r) closeTask();
  },
  fated: () => openFat(),
  fatsave: async () => {
    const src = (k: string) => ({ source: $(`ft_${k}_src`).value.trim(), url: $(`ft_${k}_url`).value.trim() });
    const w: [string, object][] = [];
    try {
      if ($('ft_m12').value.trim()) w.push(['m12', { ...lerMensal($('ft_m12').value), ...src('m12') }]);
      if ($('ft_annual').value.trim()) w.push(['annual', { ...lerAnual($('ft_annual').value), ...src('annual') }]);
      const plano = Object.fromEntries(PLANO.map(([k]) => [k, lerValor($('ft_' + k).value)]));
      const sousa2027Goal = $('ft_sousa2027Goal').value.trim();
      if (sousa2027Goal || Object.values(plano).some((v) => v != null) || S.rev.some((x) => x.id === 'plan'))
        w.push(['plan', { ...plano, sousa2027Goal, ...src('plan') }]);
    } catch (er: any) {
      return toast('Não foi salvo: ' + er.message);
    }
    const r = await safe(async () => {
      for (const [id, d] of w) {
        const { createdAt, updatedAt, ...antes } = S.rev.find((x) => x.id === id) || {};
        await db.collection('revenue').doc(id).set({ ...antes, ...d });
      }
      return true;
    }, 'Faturamento salvo');
    if (r) closeTask();
  },
  nav: (e) => {
    S.view = e.dataset.v;
    keep();
    closeTask();
    S.chat = false;
    render();
    $('main').scrollTop = 0;
    if (S.view === 'social') igAuto();
  },
  chat: () => {
    S.chat = !S.chat;
    render();
  },
  open: (e, ev) => {
    ev.preventDefault();
    openTask(e.dataset.id);
  },
  rmon: (e) => {
    S.rym = ymAdd(S.rym || today().slice(0, 7), Number(e.dataset.d));
    render();
  },
  rco: (e) => {
    S.rco = e.dataset.c;
    render();
  },
  rg: (e) => {
    S.rg = e.dataset.g;
    render();
  },
  kopen: (e) => openKpi(e.dataset.id),
  ksave: async (e) => {
    const k = KPIS.find((x) => x.id === e.dataset.id);
    if (!k) return;
    const ym = S.rym || today().slice(0, 7),
      co = S.rco || '';
    const w = [];
    if (!k.auto) {
      const v = $('kv_v').value;
      w.push(
        db
          .collection('kpiv')
          .doc(kKey(k.id, ym, co))
          .set({
            v: v === '' ? null : Number(v),
            obs: $('kv_o').value,
            at: nowISO(),
          }),
      );
    }
    const m = $('kv_m').value;
    w.push(
      db
        .collection('kpim')
        .doc(k.id + '__' + (co || 'all'))
        .set({
          meta: m === '' ? null : Number(m),
          at: nowISO(),
        }),
    );
    const r = await safe(() => Promise.all(w), 'Indicador salvo');
    if (r !== null) closeTask();
  },
  rcopy: async () => {
    try {
      await navigator.clipboard.writeText(repText());
      toast('Resumo copiado');
    } catch (e) {
      toast('Não foi possível copiar neste navegador');
    }
  },
  spclip: async () => {
    const p = S.projects.find((x) => x.id === 'conpelsp');
    if (!p) return;
    const t = $('cl_t').value.trim();
    if (!t) {
      toast('Informe o título da matéria');
      return;
    }
    await spUpd(
      {
        clip: [
          ...(p.clip || []),
          {
            d: $('cl_d').value,
            v: $('cl_v').value.trim(),
            t,
            u: $('cl_u').value.trim(),
            tom: $('cl_tom').value,
            tipo: '',
          },
        ],
      },
      'Matéria registrada',
    );
  },
  spclipdel: async (e) => {
    if (!arm(e)) return;
    const p = S.projects.find((x) => x.id === 'conpelsp');
    const c = [...(p.clip || [])];
    c.splice(+e.dataset.i, 1);
    await spUpd(
      {
        clip: c,
      },
      'Matéria excluída',
    );
  },
  spnew: () => {
    openTask(null);
    S.draft.companyId = 'conpel';
    S.draft.title = '[Conpel SP] ';
    renderDrawer();
  },
  ovp: (e) => {
    S.ovp = +e.dataset.n;
    render();
  },
  ovcmp: () => {
    S.ovcmp = !S.ovcmp;
    render();
  },
  ovm: (e) => {
    S.ovm = ymAdd(S.ovm || today().slice(0, 7), +e.dataset.d);
    S.ovday = null;
    render();
  },
  ovfm: (e) => {
    S.ovfm = ymAdd(S.ovfm || today().slice(0, 7), +e.dataset.d);
    render();
  },
  ovday: (e) => {
    S.ovday = S.ovday === e.dataset.d ? null : e.dataset.d;
    render();
  },
  ovpauta: () =>
    openSocial(null, {
      st: 'ideia',
      plan: S.ovday || '',
    }),
  ovgo: (e) => {
    S.view = e.dataset.v;
    if (e.dataset.t) S.stab = e.dataset.t;
    keep();
    render();
    $('main').scrollTop = 0;
  },
  igsync: () => igSync(),
  feed: () => openFeed(),
  feedp: (e) => {
    S.fco = e.dataset.c;
    openFeed();
  },
  fco: (e) => {
    S.fco = e.dataset.c;
    renderFeed();
  },
  fmon: (e) => {
    const [y, m] = S.fm.split('-').map(Number),
      d = new Date(y, m - 1 + Number(e.dataset.d), 1);
    S.fm = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    renderFeed();
  },
  mlink: async (e) => {
    await safe(() => linkPair(e.dataset.a, e.dataset.b, false), 'Ligado ao planejamento');
  },
  mrej: async (e) => {
    const pl = S.social.find((x) => x.id === e.dataset.a);
    if (!pl) return;
    await safe(
      () =>
        db
          .collection('social')
          .doc(pl.id)
          .update({
            rej: [...(pl.rej || []), e.dataset.b],
          }),
      'Sugestão descartada',
    );
  },
  munlink: async (e) => {
    const pl = S.social.find((x) => x.id === e.dataset.id);
    if (!pl) return;
    const po = pl.igId;
    await safe(async () => {
      await db
        .collection('social')
        .doc(pl.id)
        .update({
          st: 'rev',
          igId: null,
          matchedAuto: false,
          rej: [...(pl.rej || []), po],
        });
      if (S.social.find((x) => x.id === po))
        await db.collection('social').doc(po).update({
          matchedTo: null,
        });
    }, 'Ligação desfeita');
  },
  stab: (e) => {
    S.stab = e.dataset.t;
    render();
  },
  sco: (e) => {
    S.sco = e.dataset.c;
    render();
  },
  snew: (e) =>
    openSocial(null, {
      st: e.dataset.st || 'ideia',
      ...(e.dataset.co
        ? {
            co: e.dataset.co,
          }
        : {}),
      ...(e.dataset.net
        ? {
            net: [e.dataset.net],
          }
        : {}),
      ...(e.dataset.st === 'pub'
        ? {
            pub: today(),
          }
        : {}),
    }),
  sopen: (e) => openSocial(e.dataset.id),
  popen: (e) => openProf(e.dataset.id),
  ssave: async (e) => {
    const v = (k) => $(k).value.trim(),
      t = v('s_t');
    if (!t) {
      toast('Dê um título ao conteúdo');
      return;
    }
    const id = e.dataset.id,
      x = id ? S.social.find((y) => y.id === id) : null;
    const st = $('s_st').value;
    let pub = v('s_pub');
    if (st === 'pub' && !pub) pub = today();
    const sd = v('s_sd'),
      sh = v('s_sh');
    const d: Partial<Conteudo> = {
      t,
      co: $('s_co').value || null,
      st,
      pil: $('s_pil').value || null,
      resp: $('s_resp').value || null,
      fo: $('s_fo').value,
      plan: v('s_plan') || null,
      sched: sd ? sd + 'T' + (sh || '09:00') : null,
      pub: pub || null,
      link: v('s_link'),
      task: $('s_task').value || null,
      net: [...document.querySelectorAll<HTMLInputElement>('.s_net:checked')].map((i) => i.value),
      rot: $('s_rot').value,
      leg: $('s_leg').value,
      views: numOr(v('s_views')),
      reach: numOr(v('s_reach')),
      shares: numOr(v('s_shares')),
      saves: numOr(v('s_saves')),
      notes: $('s_notes').value,
      updatedAt: nowISO(),
    };
    if (!(x && x.src === 'meta')) {
      d.likes = numOr(v('s_likes'));
      d.comments = numOr(v('s_comments'));
    }
    if (!x || x.st !== st)
      d.hist = hAdd(x || {}, x ? (st === 'aprov' ? 'aprovou' : 'moveu para ' + SST[st]) : 'criou como ' + SST[st]);
    const r = await safe(
      () =>
        id
          ? db.collection('social').doc(id).update(d)
          : db
              .collection('social')
              .doc()
              .set({
                ...d,
                createdAt: nowISO(),
              }),
      'Conteúdo salvo',
    );
    if (r !== null) closeTask();
  },
  sdel: async (e) => {
    if (!arm(e)) return;
    await safe(() => db.collection('social').doc(e.dataset.id).delete(), 'Excluído');
    closeTask();
  },
  smove: async (e) => {
    const x = S.social.find((y) => y.id === e.dataset.id);
    if (x) await moveS(x, e.dataset.st);
  },
  s2task: async (e) => {
    const x = S.social.find((y) => y.id === e.dataset.id);
    if (!x) return;
    const r = await createTask(
      {
        title: x.t,
        companyId: x.co || null,
        status: 'plan',
        category: 'Redes sociais',
        description: x.notes || '',
      },
      S.eu,
    );
    if (r) {
      await safe(() =>
        db.collection('social').doc(x.id).update({
          task: r.id,
        }),
      );
      toast('Demanda criada em planejamento');
    }
  },
  qidea: async () => {
    const t = $('qi_t').value.trim();
    if (!t) return;
    await safe(
      () =>
        db
          .collection('social')
          .doc()
          .set({
            t,
            co: $('qi_co').value || null,
            fo: $('qi_fo').value,
            st: 'ideia',
            net: ['Instagram'],
            createdAt: nowISO(),
            updatedAt: nowISO(),
          }),
      'Ideia salva',
    );
  },
  qnews: async () => {
    const t = $('qn_t').value.trim();
    if (!t) return;
    await safe(
      () =>
        db
          .collection('snews')
          .doc()
          .set({
            kind: $('qn_k').value,
            co: $('qn_co').value || null,
            text: t,
            link: $('qn_l').value.trim(),
            at: nowISO(),
          }),
      'Registrado',
    );
  },
  snnew: () => {
    S.stab = 'insights';
    render();
    setTimeout(() => $('qn_t')?.focus(), 50);
  },
  sndel: async (e) => {
    if (!arm(e)) return;
    await safe(() => db.collection('snews').doc(e.dataset.id).delete(), 'Excluído');
  },
  qprof: async () => {
    const co = $('qp_co').value;
    if (!co) {
      toast('Escolha a empresa');
      return;
    }
    const nf = numOr($('qp_f').value);
    await safe(
      () =>
        db
          .collection('profiles')
          .doc()
          .set({
            fhist:
              nf != null
                ? [
                    {
                      d: today(),
                      v: nf,
                    },
                  ]
                : [],
            co,
            net: $('qp_n').value,
            handle: $('qp_h').value.trim(),
            url: $('qp_u').value.trim(),
            followers: nf,
            freq: numOr($('qp_q').value) || 3,
            active: true,
          }),
      'Perfil adicionado',
    );
  },
  psave: async (e) => {
    const pr: Partial<Perfil> = S.profiles.find((x) => x.id === e.dataset.id) || {},
      nf = numOr($('p_f').value),
      fh = (pr.fhist || []).filter((x) => x.d !== today());
    if (nf != null)
      fh.push({
        d: today(),
        v: nf,
      });
    const r = await safe(
      () =>
        db
          .collection('profiles')
          .doc(e.dataset.id)
          .update({
            fhist: fh.slice(-400),
            handle: $('p_h').value.trim(),
            igId: $('p_ig').value.trim() || null,
            url: $('p_u').value.trim(),
            followers: nf,
            freq: numOr($('p_q').value) || 3,
            last: $('p_l').value || null,
            active: $('p_a').checked,
            ...(() => {
              const n = {
                activeHours: $('p_act').value.trim(),
                demo: {
                  age: $('p_age').value.trim(),
                  gender: $('p_gen').value.trim(),
                  city: $('p_city').value.trim(),
                },
              };
              const old = JSON.stringify([pr.activeHours || '', pr.demo || {}]),
                nw = JSON.stringify([n.activeHours, n.demo]);
              return old !== nw
                ? {
                    ...n,
                    demoAt: today(),
                  }
                : {};
            })(),
          }),
      'Perfil salvo',
    );
    if (r !== null) closeTask();
  },
  pdel: async (e) => {
    if (!arm(e)) return;
    await safe(() => db.collection('profiles').doc(e.dataset.id).delete(), 'Perfil excluído');
    closeTask();
  },
  spostei: async (e) => {
    await safe(
      () =>
        db.collection('profiles').doc(e.dataset.id).update({
          last: today(),
        }),
      'Contador zerado',
    );
  },
  new: () => openTask(null),
  newin: (e) => {
    openTask(null);
    S.draft.status = e.dataset.st;
    renderDrawer();
  },
  wide: () => {
    S.wide = !S.wide;
    keep();
    render();
  },
  close: closeTask,
  mode: (e) => {
    S.mode = e.dataset.m;
    keep();
    render();
  },
  kpi: (e) => {
    const k = e.dataset.k;
    S.view = k === 'today' || k === 'late' ? 'today' : 'tasks';
    if (S.view === 'tasks')
      S.f = {
        co: '',
        who: '',
        st: k === 'approval' || k === 'waiting' || k === 'plan' ? k : '',
        pr: k === 'urgent' ? 'critica' : '',
        q: '',
        done: false,
      };
    keep();
    render();
    $('main').scrollTop = 0;
  },
  done: async (e, ev) => {
    ev.stopPropagation();
    const t = S.tasks.find((x) => x.id === e.dataset.id);
    if (!t) return;
    const st = t.status === 'done' ? 'todo' : 'done';
    await safe(
      () =>
        updateTask(
          t.id,
          {
            status: st,
          },
          S.eu,
          st === 'done' ? 'concluiu' : 'reabriu',
        ),
      st === 'done' ? 'Concluída' : 'Reaberta',
    );
  },
  save: async () => {
    readForm();
    const D = S.draft;
    if (!D.title) {
      toast('Dê um título à demanda');
      $('d_title').focus();
      return;
    }
    if (S.open === 'new') {
      const r = await safe(
        () =>
          createTask(
            {
              ...D,
            },
            S.eu,
          ),
        'Demanda criada',
      );
      if (r) closeTask();
    } else {
      const t = S.tasks.find((x) => x.id === S.open);
      const p = {};
      for (const k of Object.keys(D)) if (k in FL && !['comments', 'deleted', 'archived'].includes(k)) p[k] = D[k];
      const r = await safe(() => updateTask(t.id, p, S.eu), 'Alterações salvas');
      if (r !== null) closeTask();
    }
  },
  dup: async () => {
    const t = S.tasks.find((x) => x.id === S.open);
    if (!t) return;
    const { id, code, createdAt, updatedAt, doneAt, comments, ...rest } = t;
    const r = await safe(
      () =>
        createTask(
          {
            ...rest,
            title: t.title + ' (cópia)',
            status: 'todo',
            comments: [],
          },
          S.eu,
        ),
      'Demanda duplicada',
    );
    if (r) openTask(r.id);
  },
  arch: async () => {
    if (!(await ask('Arquivar esta demanda? Ela sai das listas, mas continua no banco.'))) return;
    await safe(
      () =>
        updateTask(
          S.open,
          {
            archived: true,
          },
          S.eu,
          'arquivou',
        ),
      'Arquivada',
    );
    closeTask();
  },
  del: async (e) => {
    if (!arm(e)) return;
    await safe(
      () =>
        updateTask(
          S.open,
          {
            deleted: true,
          },
          S.eu,
          'excluiu',
        ),
      'Excluída',
    );
    closeTask();
  },
  ckadd: () => {
    readForm();
    const v = $('ckNew').value.trim();
    if (!v) return;
    S.draft.checklist = [
      ...(S.draft.checklist || []),
      {
        t: v,
        d: false,
      },
    ];
    renderDrawer();
    $('ckNew').focus();
  },
  ckdel: (e) => {
    readForm();
    S.draft.checklist.splice(+e.dataset.i, 1);
    renderDrawer();
  },
  comment: async () => {
    const v = $('cmNew').value.trim();
    if (!v) return;
    const t = S.tasks.find((x) => x.id === S.open);
    readForm();
    await safe(() =>
      updateTask(
        t.id,
        {
          comments: [
            ...(t.comments || []),
            {
              text: v,
              by: S.eu,
              at: nowISO(),
            },
          ],
        },
        S.eu,
        'comentou',
      ),
    );
    renderDrawer();
    void lerHistorico(t.id);
  },
  toggle: async (e) => {
    const c = S[e.dataset.col].find((x) => x.id === e.dataset.id);
    await safe(() =>
      db
        .collection(e.dataset.col)
        .doc(c.id)
        .update({
          active: c.active === false,
        }),
    );
  },
  addCo: async () => {
    const v = $('newCo').value.trim();
    if (!v) return;
    await safe(
      () =>
        db
          .collection('companies')
          .doc()
          .set({
            name: v,
            active: true,
            order: S.companies.length + 1,
          }),
      'Empresa adicionada',
    );
  },
  addP: async () => {
    const v = $('newP').value.trim();
    if (!v) return;
    await safe(
      () =>
        db
          .collection('people')
          .doc()
          .set({
            name: v,
            role: $('newR').value.trim(),
            active: true,
            order: S.people.length + 1,
          }),
      'Pessoa adicionada',
    );
  },
  ask: (e) => send(e.textContent),
  sper: (e) => {
    S.sper = e.dataset.k;
    render();
  },
  srank: (e) => {
    S.srank = e.dataset.k;
    render();
  },
  medit: () => {
    S.medit = !S.medit;
    render();
  },
  pmode: (e) => {
    S.pmode = e.dataset.k;
    render();
  },
  btab: (e) => {
    S.btab = e.dataset.k;
    render();
  },
  pacc: (e) => {
    S.pacc = {
      ...(S.pacc || {}),
      [e.dataset.k]: !(S.pacc || {})[e.dataset.k],
    };
    render();
  },
  rpm: (e) => {
    const ym = S.rpm || today().slice(0, 7),
      [y, m] = ym.split('-').map(Number);
    S.rpm = new Date(Date.UTC(y, m - 1 + +e.dataset.d, 1)).toISOString().slice(0, 7);
    render();
  },
  relcopy: (e) => copyTxt(relText(e.dataset.c, S.rpm || today().slice(0, 7)), 'Relatório copiado'),
  paadd: async () => {
    const t = $('pa_t').value.trim();
    if (!t) {
      toast('Escreva o tema da pauta');
      return;
    }
    const r = await safe(
      () =>
        db
          .collection('social')
          .doc()
          .set({
            t,
            co: $('pa_co').value || null,
            pil: $('pa_pil').value || null,
            fo: $('pa_fo').value,
            plan: $('pa_plan').value || null,
            rot: $('pa_rot').value.trim(),
            st: 'ideia',
            net: ['Instagram'],
            hist: [
              {
                at: nowISO(),
                by: S.eu,
                a: 'criou a pauta',
              },
            ],
            createdAt: nowISO(),
            updatedAt: nowISO(),
          }),
      'Pauta salva no banco',
    );
    if (r !== null) {
      ['pa_t', 'pa_rot', 'pa_plan'].forEach((k) => {
        if ($(k)) $(k).value = '';
      });
    }
  },
  sprod: async (e) => {
    const x = S.social.find((y) => y.id === e.dataset.id);
    if (x)
      await moveS(
        x,
        'prod',
        {
          _h: 'mandou para produção',
        },
        'Enviado para produção',
      );
  },
  snext: async (e) => {
    const x = S.social.find((y) => y.id === e.dataset.id);
    if (!x) return;
    const nx = {
      ideia: 'prod',
      prod: 'rev',
      rev: 'aprov',
      aprov: 'agend',
      agend: 'pub',
      espera: 'prod',
    }[x.st];
    if (!nx) return;
    if (nx === 'agend') {
      S.stab = 'prog';
      render();
      toast('Defina dia e hora para programar');
      return;
    }
    await moveS(
      x,
      nx,
      nx === 'aprov'
        ? {
            _h: 'aprovou',
          }
        : null,
    );
  },
  cadd: async (e) => {
    const x = S.social.find((y) => y.id === e.dataset.id);
    if (!x) return;
    const id = x.id,
      tx = $('ct_' + id)?.value.trim();
    if (!tx) {
      toast('Descreva o ajuste');
      return;
    }
    const c = {
      scope: $('cs_' + id).value,
      n: $('cn_' + id)?.value ? +$('cn_' + id).value : null,
      text: tx,
      by: S.eu,
      at: nowISO(),
      done: false,
    };
    await safe(
      () =>
        db
          .collection('social')
          .doc(id)
          .update({
            comms: [...(x.comms || []), c],
            hist: hAdd(x, 'pediu ajuste em ' + c.scope.toLowerCase()),
            updatedAt: nowISO(),
          }),
      'Ajuste registrado',
    );
  },
  sappr: async (e) => {
    const x = S.social.find((y) => y.id === e.dataset.id);
    if (x)
      await moveS(
        x,
        'aprov',
        {
          _h: 'aprovou',
        },
        'Aprovado: siga em Programar posts',
      );
  },
  srepr: async (e) => {
    const x = S.social.find((y) => y.id === e.dataset.id);
    if (!x) return;
    const tx = $('ct_' + x.id)?.value.trim(),
      cm = [...(x.comms || [])];
    if (tx)
      cm.push({
        scope: $('cs_' + x.id).value,
        n: $('cn_' + x.id)?.value ? +$('cn_' + x.id).value : null,
        text: tx,
        by: S.eu,
        at: nowISO(),
        done: false,
      });
    if (!cm.some((c) => !c.done)) {
      toast('Escreva o ajuste antes de reprovar');
      $('ct_' + x.id)?.focus();
      return;
    }
    await moveS(
      x,
      'prod',
      {
        comms: cm,
        _h: 'reprovou e devolveu para produção',
      },
      'Devolvido para produção',
    );
  },
  sprog: async (e) => {
    const x = S.social.find((y) => y.id === e.dataset.id);
    if (!x) return;
    const d = $('pd_' + x.id).value,
      h = $('ph_' + x.id).value;
    if (!d || !h) {
      toast('Escolha o dia e a hora');
      return;
    }
    await moveS(
      x,
      'agend',
      {
        sched: d + 'T' + h,
        plan: x.plan || d,
        _h: 'programou para ' + dmy(d) + ' às ' + h,
      },
      'Programado para ' + dmy(d) + ' às ' + h,
    );
  },
  sigs: async (e) => {
    const x = S.social.find((y) => y.id === e.dataset.id);
    if (!x) return;
    await safe(
      () =>
        db
          .collection('social')
          .doc(x.id)
          .update({
            igSched: !x.igSched,
            hist: hAdd(x, x.igSched ? 'desmarcou o agendamento no Instagram' : 'marcou como agendado no Instagram'),
            updatedAt: nowISO(),
          }),
      x.igSched ? 'Desmarcado' : 'Marcado como agendado no Instagram',
    );
  },
  sdl: async (e) => {
    const x = S.social.find((y) => y.id === e.dataset.id),
      a = x && (x.arts || [])[+e.dataset.i];
    if (a) await safe(() => baixarArte(a, 'arte-' + (+e.dataset.i + 1)), 'Arte salva');
  },
  scopy: (e) => {
    const x = S.social.find((y) => y.id === e.dataset.id);
    if (x && x.leg) copyTxt(x.leg, 'Legenda copiada');
  },
  sartdel: async (e) => {
    const x = S.social.find((y) => y.id === e.dataset.id);
    if (!x || !arm(e)) return;
    const a = (x.arts || []).filter((_, i) => i !== +e.dataset.i);
    await safe(
      () =>
        db.collection('social').doc(x.id).update({
          arts: a,
          updatedAt: nowISO(),
        }),
      'Prancha retirada deste conteúdo',
    );
    openSocial(x.id);
  },
  fsave: async (e) => {
    const co = e.dataset.c,
      t = today(),
      ids = [...document.querySelectorAll<HTMLInputElement>('.fgrid3 [data-id]')].map((b) => b.dataset.id);
    if (!ids.length) return;
    await safe(
      () =>
        db
          .collection('feedprev')
          .doc()
          .set({
            co,
            ids,
            name:
              'Prévia de ' +
              dmy(t) +
              '/' +
              t.slice(2, 4) +
              ' ' +
              new Date().toLocaleTimeString('pt-BR', {
                timeZone: TZ,
                hour: '2-digit',
                minute: '2-digit',
              }),
            at: nowISO(),
          }),
      'Prévia guardada',
    );
  },
  fpv: (e) => {
    S.fpv = e.dataset.id || null;
    render();
  },
  fdel: async (e) => {
    if (!arm(e)) return;
    if (S.fpv === e.dataset.id) S.fpv = null;
    await safe(() => db.collection('feedprev').doc(e.dataset.id).delete(), 'Prévia excluída');
  },
  cpadd: async () => {
    const tema = $('cp_t').value.trim(),
      d = $('cp_d').value;
    if (!tema || !d) {
      toast('Informe ao menos o tema e a data');
      return;
    }
    const links = [...$('cp_c').selectedOptions].map((o) => o.value);
    await safe(
      () =>
        db
          .collection('shoots')
          .doc()
          .set({
            tema,
            d,
            h: $('cp_h').value,
            pessoa: $('cp_p').value.trim(),
            local: $('cp_l').value.trim(),
            co: $('cp_co').value || null,
            part: $('cp_part').value.trim(),
            rot: $('cp_r').value.trim(),
            links,
            st: 'agendada',
            createdAt: nowISO(),
          }),
      'Gravação agendada',
    );
  },
  shopen: (e) => openShoot(e.dataset.id),
  shdone: async (e) => {
    await safe(
      () =>
        db.collection('shoots').doc(e.dataset.id).update({
          st: 'gravada',
          doneAt: nowISO(),
        }),
      'Marcada como gravada',
    );
  },
  shsave: async (e) => {
    const r = await safe(
      () =>
        db
          .collection('shoots')
          .doc(e.dataset.id)
          .update({
            tema: $('sh_t').value.trim(),
            pessoa: $('sh_p').value.trim(),
            co: $('sh_co').value || null,
            d: $('sh_d').value || null,
            h: $('sh_h').value,
            local: $('sh_l').value.trim(),
            st: $('sh_st').value,
            part: $('sh_part').value.trim(),
            rot: $('sh_r').value,
            links: [...document.querySelectorAll<HTMLInputElement>('.sh_c:checked')].map((i) => i.value),
          }),
      'Gravação salva',
    );
    if (r !== null) closeTask();
  },
  shdel: async (e) => {
    if (!arm(e)) return;
    await safe(() => db.collection('shoots').doc(e.dataset.id).delete(), 'Gravação excluída');
    closeTask();
  },
  bcadd: async () => {
    const n = $('bc_n').value.trim(),
      co = $('bc_co').value;
    if (!n || !co) {
      toast('Informe a empresa do Grupo e o nome do concorrente');
      return;
    }
    await safe(
      () =>
        db
          .collection('comps')
          .doc()
          .set({
            co,
            n,
            h: $('bc_h').value.trim(),
            net: $('bc_net').value,
            f: numOr($('bc_f').value),
            p: numOr($('bc_p').value),
            e: numOr($('bc_e').value),
            d: $('bc_d').value || today(),
            src: $('bc_src').value.trim() || 'Levantamento manual',
            posts: [],
            createdAt: nowISO(),
          }),
      'Concorrente adicionado',
    );
  },
  bcopen: (e) => openComp(e.dataset.id),
  bcsave: async (e) => {
    const r = await safe(
      () =>
        db
          .collection('comps')
          .doc(e.dataset.id)
          .update({
            n: $('bo_n').value.trim(),
            h: $('bo_h').value.trim(),
            co: $('bo_co').value || null,
            net: $('bo_net').value,
            f: numOr($('bo_f').value),
            p: numOr($('bo_p').value),
            e: numOr($('bo_e').value),
            d: $('bo_d').value || null,
            src: $('bo_src').value.trim(),
            o: $('bo_o').value,
          }),
      'Concorrente salvo',
    );
    if (r !== null) closeTask();
  },
  bcdel: async (e) => {
    if (!arm(e)) return;
    await safe(() => db.collection('comps').doc(e.dataset.id).delete(), 'Concorrente excluído');
    closeTask();
  },
  bpadd: async (e) => {
    const c = S.comps.find((y) => y.id === e.dataset.id);
    if (!c) return;
    const t = $('bp_t').value.trim();
    if (!t) {
      toast('Descreva o post');
      return;
    }
    const l = $('bp_l').value.trim();
    await safe(
      () =>
        db
          .collection('comps')
          .doc(c.id)
          .update({
            posts: [
              ...(c.posts || []),
              {
                d: $('bp_d').value || null,
                t,
                fo: $('bp_fo').value,
                i: numOr($('bp_i').value),
                link: /^https:\/\//.test(l) ? l : '',
              },
            ],
          }),
      'Post registrado',
    );
    setTimeout(() => openComp(c.id), 300);
  },
  bpdel: async (e) => {
    const c = S.comps.find((y) => y.id === e.dataset.id);
    if (!c || !arm(e)) return;
    await safe(
      () =>
        db
          .collection('comps')
          .doc(c.id)
          .update({
            posts: (c.posts || []).filter((_, i) => i !== +e.dataset.i),
          }),
      'Post excluído',
    );
    setTimeout(() => openComp(c.id), 300);
  },
  t2open: (e) => {
    const x = S.social.find((y) => y.task === e.dataset.id);
    if (x) {
      closeTask();
      openSocial(x.id);
    }
  },
  t2s: (e) => {
    closeTask();
    const t = S.tasks.find((x) => x.id === e.dataset.id);
    if (!t) return;
    openSocial(null, {
      t: t.title,
      co: t.companyId || '',
      task: t.id,
      st: 'prod',
      resp: t.assigneeId || '',
      plan: t.due || '',
    });
  },
  mtab: (e) => {
    S.mtab = e.dataset.t;
    render();
  },
  mco: (e) => {
    S.mco = e.dataset.c || '';
    render();
  },
  mnew: () => openMeet(null),
  mopen: (e) => openMeet(e.dataset.id),
  mdone: (e) => {
    openMeet(e.dataset.id);
    if ($('m_st')) $('m_st').value = 'realizada';
    setTimeout(() => $('m_ata')?.focus(), 60);
  },
  msave: async (e) => {
    const v = (k) => $(k).value.trim(),
      t = v('m_t');
    if (!t) {
      toast('Dê um assunto à reunião');
      return;
    }
    const id = e.dataset.id,
      x = id ? S.meetings.find((y) => y.id === id) : null;
    const acts = (x?.acts || [])
      .map((a, i) => {
        const q = (c) => document.querySelector<HTMLInputElement>(`.${c}[data-i="${i}"]`);
        return {
          ...a,
          t: (q('m_at')?.value || a.t).trim(),
          resp: q('m_ar')?.value || null,
          due: q('m_au')?.value || null,
          done: !!q('m_ad')?.checked,
        };
      })
      .filter((a) => a.t);
    if (v('m_na'))
      acts.push({
        t: v('m_na'),
        resp: $('m_nr').value || null,
        due: $('m_nu').value || null,
        done: false,
      });
    const d = {
      t,
      d: v('m_d') || null,
      h: v('m_h'),
      ty: $('m_ty').value,
      co: $('m_co').value || null,
      st: $('m_st').value,
      loc: v('m_loc'),
      part: v('m_part'),
      pauta: $('m_pauta').value,
      ata: $('m_ata').value,
      dec: $('m_dec').value,
      acts,
      updatedAt: nowISO(),
    };
    const r = await safe(
      () =>
        id
          ? db.collection('meetings').doc(id).update(d)
          : db
              .collection('meetings')
              .doc()
              .set({
                ...d,
                createdAt: nowISO(),
              }),
      'Reunião salva',
    );
    if (r !== null) closeTask();
  },
  mdel: async (e) => {
    if (!arm(e)) return;
    await safe(() => db.collection('meetings').doc(e.dataset.id).delete(), 'Reunião excluída');
    closeTask();
  },
  mdup: (e) => {
    const m = S.meetings.find((y) => y.id === e.dataset.id);
    if (!m) return;
    closeTask();
    openMeet(null, {
      t: m.t,
      ty: m.ty,
      co: m.co || '',
      part: m.part || '',
      loc: m.loc || '',
      h: m.h || '',
      d: m.d ? addD(m.d, 7) : today(),
      pauta: (m.acts || [])
        .filter((a) => !a.done)
        .map((a) => 'Retomar: ' + a.t)
        .join('\n'),
    });
  },
  mcopy: (e) => {
    const m = S.meetings.find((y) => y.id === e.dataset.id);
    if (m) copyTxt(mText(m), 'Ata copiada');
  },
  m2task: async (e) => {
    const m = S.meetings.find((y) => y.id === e.dataset.id),
      i = +e.dataset.i,
      a = m && (m.acts || [])[i];
    if (!a) return;
    const r = await createTask(
      {
        title: a.t,
        companyId: m.co || null,
        assigneeId: a.resp || null,
        due: a.due || null,
        status: 'todo',
        category: 'Reunião',
        description: `Encaminhamento da reunião "${m.t}"${m.d ? ' de ' + dmy(m.d) : ''}.`,
      },
      S.eu,
    );
    if (r) {
      const acts = (m.acts || []).map((x, j) =>
        j === i
          ? {
              ...x,
              task: r.id,
            }
          : x,
      );
      await safe(
        () =>
          db.collection('meetings').doc(m.id).update({
            acts,
          }),
        'Demanda criada: ' + r.code,
      );
    }
  },
  htab: (e) => {
    S.htab = e.dataset.t;
    render();
  },
  rtab: (e) => {
    S.rtab = e.dataset.t;
    render();
  },
  nday: (e) => {
    saveNote(true);
    const k = +e.dataset.d;
    S.nd = k === 0 ? today() : addD(noteDay(), k);
    render();
  },
  nopen: (e) => {
    saveNote(true);
    S.nd = e.dataset.d;
    render();
    $('main').scrollTop = 0;
  },
  cal: (e) => openCal(e.dataset.id),
  calph: (e) => {
    S.cf = {
      ...(S.cf || {}),
      ph: (S.cf || {}).ph === e.dataset.p ? '' : e.dataset.p,
    };
    render();
  },
  calap: () => {
    S.cf = {
      ...(S.cf || {}),
      ap: !(S.cf || {}).ap,
    };
    render();
  },
  calsave: async (e) => {
    const v = $('c_st').value;
    await safe(
      () =>
        db.collection('calendar').doc(e.dataset.id).update({
          st: v,
        }),
      'Status salvo',
    );
    closeTask();
  },
  cal2task: async (e) => {
    const c = S.cal.find((x) => x.id === e.dataset.id);
    if (!c) return;
    const r = await safe(
      () =>
        createTask(
          {
            title: c.t,
            description: [
              c.d,
              c.fo ? 'Formato: ' + c.fo : '',
              c.pu ? 'Público: ' + c.pu : '',
              c.kpi ? 'Indicador: ' + c.kpi : '',
            ]
              .filter(Boolean)
              .join('\n'),
            companyId: (c.co || [])[0] || null,
            due: c.s || null,
            status: 'plan',
            category: (c.ty || []).join(', '),
            project: c.cc || 'Calendário 2027',
            needsApproval: !!c.ap,
            notes: 'Origem: Calendário 2027 · Empresas: ' + (c.co || []).map(coName).join(', '),
          },
          S.eu,
        ),
      'Demanda criada em Em planejamento',
    );
    if (r) {
      await safe(() =>
        db.collection('calendar').doc(c.id).update({
          task: r.id,
        }),
      );
      openTask(r.id);
    }
  },
};
