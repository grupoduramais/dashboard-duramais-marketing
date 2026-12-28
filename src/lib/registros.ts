import { SST } from '@/lib/constantes';
import { $, today, nowISO, TZ } from '@/lib/util';
import { matches, strong, hAdd, noteDay } from '@/lib/seletores';
import { S, toast } from '@/lib/estado';
import { db } from '@/lib/banco';

export async function logAct(t, action, changes, by) {
  try {
    await db.collection('logs').add({
      taskId: t.id,
      code: t.code || '',
      title: t.title || '',
      action,
      changes: changes || null,
      by,
      at: nowISO(),
    });
  } catch (e) {}
}

export async function createTask(data, by) {
  const ref = db.collection('tasks').doc();
  const ts = nowISO();
  const t = {
    code: 'DM-' + Date.now().toString(36).slice(-5).toUpperCase(),
    title: '',
    description: '',
    companyId: null,
    assigneeId: null,
    requester: '',
    category: '',
    project: '',
    start: null,
    due: null,
    priority: 'media',
    status: 'inbox',
    needsApproval: false,
    notes: '',
    links: '',
    effort: null,
    spent: null,
    checklist: [],
    comments: [],
    createdAt: ts,
    updatedAt: ts,
    doneAt: null,
    archived: false,
    deleted: false,
    source: by === 'Assistente' ? 'chat' : 'manual',
    ...data,
  };
  if (t.status === 'done') t.doneAt = ts;
  await ref.set(t);
  await logAct(
    {
      id: ref.id,
      ...t,
    },
    'criou',
    null,
    by,
  );
  return {
    id: ref.id,
    ...t,
  };
}

export async function updateTask(id: string, patch: Record<string, any>, by: string, action = '') {
  const cur = S.tasks.find((t) => t.id === id);
  if (!cur)
    throw {
      message: 'Demanda não encontrada',
    };
  const ch: Record<string, [any, any]> = {};
  for (const k in patch)
    if (JSON.stringify(cur[k] ?? null) !== JSON.stringify(patch[k] ?? null)) ch[k] = [cur[k] ?? null, patch[k] ?? null];
  if (!Object.keys(ch).length) return false;
  const p: Record<string, any> = {
    ...patch,
    updatedAt: nowISO(),
  };
  if (ch.status) {
    p.doneAt = patch.status === 'done' ? nowISO() : null;
  }
  await db.collection('tasks').doc(id).update(p);
  const slim = {};
  for (const k in ch)
    if (!['checklist', 'comments', 'description', 'notes', 'links'].includes(k)) slim[k] = ch[k];
    else slim[k] = ['…', 'atualizado'];
  await logAct(cur, action || 'editou', slim, by);
  return true;
}

export async function safe<T>(fn: () => T | Promise<T>, ok = '') {
  try {
    const r = await fn();
    if (ok) toast(ok);
    return r;
  } catch (e) {
    toast('Não foi salvo: ' + (e?.message || e?.code || 'erro'));
    return null;
  }
}

export async function linkPair(plId, poId, auto) {
  const pl = S.social.find((x) => x.id === plId),
    po = S.social.find((x) => x.id === poId);
  if (!pl || !po) return;
  await db
    .collection('social')
    .doc(pl.id)
    .update({
      st: 'pub',
      pub: po.pub,
      link: po.link || '',
      likes: po.likes ?? null,
      comments: po.comments ?? null,
      eng: po.eng ?? null,
      igId: po.id,
      ts: po.ts || null,
      matchedAuto: !!auto,
      hist: hAdd(pl, auto ? 'ligado automaticamente à postagem do Instagram' : 'ligado à postagem do Instagram'),
      updatedAt: nowISO(),
    });
  await db.collection('social').doc(po.id).update({
    matchedTo: pl.id,
    updatedAt: nowISO(),
  });
}

export let amBusy = false;

export async function autoMatch() {
  if (amBusy || !db || !S.got.social) return;
  amBusy = true;
  let k = 0;
  try {
    for (const m of matches().filter(strong)) {
      await linkPair(m.pl.id, m.po.id, true);
      k++;
    }
  } catch (e) {}
  amBusy = false;
  if (k) {
    toast(`${k} postagem${k > 1 ? 's' : ''} ligada${k > 1 ? 's' : ''} ao planejamento`);
  }
}

export async function moveS(x, st, extra = null, msg = '') {
  const h = (extra && extra._h) || 'moveu para ' + SST[st];
  const u = {
    st,
    ...(extra || {}),
    hist: hAdd(x, h),
    updatedAt: nowISO(),
  };
  delete u._h;
  if (st === 'pub' && !x.pub && !u.pub) u.pub = today();
  return safe(() => db.collection('social').doc(x.id).update(u), msg || 'Movido para ' + SST[st]);
}

export async function spUpd(patch, msg = '') {
  await safe(
    () =>
      db
        .collection('projects')
        .doc('conpelsp')
        .update({
          ...patch,
          updatedAt: nowISO(),
        }),
    msg,
  );
}

export function noteMeta() {
  const e = $('ntSt');
  if (!e) return;
  const n = S.notes.find((x) => x.id === noteDay());
  e.textContent = S.nSaving
    ? 'Salvando…'
    : S.nErr
      ? 'Não foi salvo. Tente de novo.'
      : n?.updatedAt
        ? 'Salvo às ' +
          new Date(n.updatedAt).toLocaleTimeString('pt-BR', {
            timeZone: TZ,
            hour: '2-digit',
            minute: '2-digit',
          })
        : 'Salva sozinha enquanto você escreve';
}

export let nTimer = null,
  nChain = Promise.resolve();

export function saveNote(now) {
  clearTimeout(nTimer);
  const run = () => {
    const e = $('nt');
    if (!e || !db) return;
    const d = noteDay(),
      text = e.value,
      cur = S.notes.find((x) => x.id === d);
    if ((cur?.text || '') === text) return;
    S.nSaving = true;
    S.nErr = false;
    noteMeta();
    nChain = nChain
      .then(() =>
        db.collection('notes').doc(d).set({
          text,
          updatedAt: nowISO(),
        }),
      )
      .then(() => {
        S.nSaving = false;
        noteMeta();
      })
      .catch(() => {
        S.nSaving = false;
        S.nErr = true;
        noteMeta();
      });
  };
  if (now) run();
  else nTimer = setTimeout(run, 800);
}
