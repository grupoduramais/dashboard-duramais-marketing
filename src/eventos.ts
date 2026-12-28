import { A } from '@/acoes';
import { ST } from '@/lib/constantes';
import { S, closeTask, keep, render, toast } from '@/lib/estado';
import { db } from '@/lib/banco';
import { enviarArte } from '@/lib/arquivos';
import { linkPair, moveS, safe, saveNote, spUpd, updateTask } from '@/lib/registros';
import { hAdd } from '@/lib/seletores';
import { nowISO, numOr } from '@/lib/util';
import { openSocial } from '@/gavetas/GavetaConteudo';
import { readForm } from '@/gavetas/GavetaDemanda';

/* As telas só descrevem o que cada elemento faz, com atributos data-*.
   Aqui fica a escuta única da página, que liga esses atributos às ações. */
const alvo = (ev: Event) => ev.target as any;
const troca = (a: any[] | undefined, i: number, novo: object) => (a || []).map((x, j) => (j === i ? { ...x, ...novo } : x));
const sp = () => S.projects.find((x) => x.id === 'conpelsp');

function clique(ev: MouseEvent) {
  const e = alvo(ev).closest?.('[data-act]');
  if (!e) return;
  if (e.dataset.act === 'open' && alvo(ev).closest('[data-act="done"]')) return;
  A[e.dataset.act]?.(e, ev);
}

async function anexar(e: HTMLInputElement) {
  const id = (S.open || '').slice(2), x = S.social.find((y) => y.id === id);
  const arquivos = [...(e.files || [])];
  if (!x || !arquivos.length) return;
  S.upBusy = true;
  openSocial(id);
  const novas = [];
  for (const f of arquivos) {
    try {
      novas.push(await enviarArte(f));
    } catch (er: any) {
      toast('Não foi possível enviar ' + f.name + ': ' + (er?.message || 'erro'));
    }
  }
  S.upBusy = false;
  if (novas.length) {
    const cur = S.social.find((y) => y.id === id) || x, s = novas.length > 1 ? 's' : '';
    await safe(
      () =>
        db.collection('social').doc(id).update({
          arts: [...(cur.arts || []), ...novas],
          hist: hAdd(cur, `anexou ${novas.length} arte${s}`),
          updatedAt: nowISO(),
        }),
      `${novas.length} arte${s} anexada${s}`,
    );
  }
  if (S.open === 's:' + id) openSocial(id);
}

async function mudanca(ev: Event) {
  const e = alvo(ev), d = e.dataset;
  if (d.flt) {
    S.f[d.flt] = e.type === 'checkbox' ? e.checked : e.value;
    return render();
  }
  if (e.id === 'ovprof' || e.id === 'sprof') {
    S[e.id] = e.value;
    return render();
  }
  if (e.id === 'fprof') {
    S.fprof = e.value;
    S.fpv = null;
    return render();
  }
  if ((e.id === 'sfrom' || e.id === 'sto' || e.id === 'rym') && e.value) {
    S[e.id] = e.value;
    return render();
  }
  if (e.id === 'ndate' && e.value) {
    saveNote(true);
    S.nd = e.value;
    return render();
  }
  if (e.id === 's_up') return anexar(e);
  if (d.mact) {
    const [id, i] = d.mact.split('|'), m = S.meetings.find((y) => y.id === id);
    if (m)
      await safe(
        () => db.collection('meetings').doc(id).update({ acts: troca(m.acts, +i, { done: e.checked }) }),
        e.checked ? 'Encaminhamento concluído' : 'Encaminhamento reaberto',
      );
    return;
  }
  if (d.mx) {
    const [id, f] = d.mx.split('|');
    if (S.social.some((y) => y.id === id))
      await safe(
        () => db.collection('social').doc(id).update({ [f]: numOr(e.value), updatedAt: nowISO() }),
        'Métrica lançada',
      );
    return;
  }
  if (d.cres) {
    const [id, i] = d.cres.split('|'), x = S.social.find((y) => y.id === id);
    if (x)
      await safe(
        () =>
          db.collection('social').doc(id).update({ comms: troca(x.comms, +i, { done: e.checked }), updatedAt: nowISO() }),
        e.checked ? 'Ajuste resolvido' : 'Ajuste reaberto',
      );
    return;
  }
  if (e.id === 'sp_st') return spUpd({ status: e.value }, 'Situação atualizada');
  if (d.sptl != null) return spUpd({ tl: troca(sp()?.tl, +d.sptl, { ok: e.checked }) }, '');
  if (d.spac != null) return spUpd({ ac: troca(sp()?.ac, +d.spac, { ok: e.checked }) }, '');
  if (d.spdst != null) return spUpd({ dec: troca(sp()?.dec, +d.spdst, { st: e.value }) }, 'Decisão atualizada');
  if (d.spdec != null) return spUpd({ dec: troca(sp()?.dec, +d.spdec, { r: e.value }) }, 'Resposta salva');
  if (e.id === 'sp_notes') return spUpd({ notes: e.value }, 'Anotações salvas');
  if (e.id === 'sp_notion') return spUpd({ notion: e.value.trim() }, 'Link salvo');
  if (d.plink && e.value) {
    await safe(() => linkPair(e.value, d.plink, false), 'Ligado ao planejamento');
    return;
  }
  if (d.cf) {
    S.cf = { ...(S.cf || {}), [d.cf]: e.type === 'checkbox' ? e.checked : e.value };
    return render();
  }
  if (d.hf) {
    S.hc = e.value;
    return render();
  }
  if (d.inl) {
    await safe(() => updateTask(d.id, { [d.inl]: e.value || null }, S.eu, undefined), 'Salvo');
    return;
  }
  if (d.ck != null) {
    readForm();
    S.draft.checklist[+d.ck].d = e.checked;
    return;
  }
  if (d.ren && e.value.trim()) {
    await safe(() => db.collection(d.ren).doc(d.id).update({ name: e.value.trim() }), 'Nome atualizado');
    return;
  }
  if (d.role) await safe(() => db.collection('people').doc(d.role).update({ role: e.value.trim() }), 'Função atualizada');
}

let espera: ReturnType<typeof setTimeout>;
const depois = () => {
  clearTimeout(espera);
  espera = setTimeout(render, 220);
};
function digitando(ev: Event) {
  const e = alvo(ev);
  if (e.id === 'nt') return saveNote(false);
  if (e.id === 'fq') S.f.q = e.value;
  else if (['mq', 'sq', 'hq', 'nq'].includes(e.id)) S[e.id] = e.value;
  else return;
  depois();
}

const NO_ENTER: Record<string, string> = { qi_t: 'qidea', ckNew: 'ckadd', cmNew: 'comment', newCo: 'addCo', newP: 'addP' };
function tecla(ev: KeyboardEvent) {
  const e = alvo(ev);
  if (ev.key === 'Escape') {
    if (S.pergunta) return S.pergunta.responder(false);
    if (S.open) return closeTask();
    if (S.chat) {
      S.chat = false;
      return render();
    }
    if (S.wide) {
      S.wide = false;
      keep();
      render();
    }
    return;
  }
  if (ev.key !== 'Enter' || ev.isComposing) return;
  if (e.id === 'ovq') {
    ev.preventDefault();
    S.f = { co: '', who: '', st: '', pr: '', q: e.value.trim(), done: true };
    S.view = 'tasks';
    keep();
    render();
  } else if (NO_ENTER[e.id]) {
    ev.preventDefault();
    A[NO_ENTER[e.id]](e, ev);
  }
}

const coluna = (ev: Event) => alvo(ev).closest?.('.col') as HTMLElement | null;
function pegar(ev: DragEvent) {
  const k = alvo(ev).closest?.('[data-drag]');
  if (k) ev.dataTransfer!.setData('text/plain', k.dataset.drag);
}
function sobre(ev: DragEvent) {
  const c = coluna(ev);
  if (!c) return;
  ev.preventDefault();
  c.classList.add('over');
}
function saiu(ev: DragEvent) {
  const c = coluna(ev);
  if (c && !c.contains(ev.relatedTarget as Node)) c.classList.remove('over');
}
async function soltar(ev: DragEvent) {
  const c = coluna(ev);
  if (!c) return;
  ev.preventDefault();
  c.classList.remove('over');
  const id = ev.dataTransfer!.getData('text/plain'), para = c.dataset.scol;
  if (para) {
    const x = id.startsWith('s:') && S.social.find((y) => y.id === id.slice(2));
    if (x && x.st !== para && !(para === 'aprov' && x.st === 'agend'))
      await moveS(x, para, para === 'aprov' ? { _h: 'aprovou' } : null, '');
    return;
  }
  const t = S.tasks.find((x) => x.id === id), st = c.dataset.col!;
  if (t && t.status !== st)
    await safe(() => updateTask(id, { status: st }, S.eu, st === 'done' ? 'concluiu' : 'moveu'), 'Movida para ' + ST[st]);
}
const saiuDoCampo = (ev: FocusEvent) => {
  if (alvo(ev).id === 'nt') saveNote(true);
};
const fechando = () => saveNote(true);

export function ligarEventos() {
  const c = new AbortController(), o = { signal: c.signal }, d = document;
  d.addEventListener('click', clique, o);
  d.addEventListener('change', mudanca, o);
  d.addEventListener('input', digitando, o);
  d.addEventListener('keydown', tecla, o);
  d.addEventListener('focusout', saiuDoCampo, o);
  d.addEventListener('dragstart', pegar, o);
  d.addEventListener('dragover', sobre, o);
  d.addEventListener('dragleave', saiu, o);
  d.addEventListener('drop', soltar, o);
  window.addEventListener('pagehide', fechando, o);
  return () => c.abort();
}
