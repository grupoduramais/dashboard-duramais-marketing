import { MLAB } from '@/lib/constantes';
import { toast } from '@/lib/estado';

/** Fuso de todas as datas e horas do sistema. */
export const TZ = 'America/Fortaleza';

/** Elemento da página pelo id. Os campos são lidos no momento de salvar. */
export const $ = (id: string): any => document.getElementById(id);

export const norm = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();

export const today = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
  }).format(new Date());

/** Dia de Fortaleza em que um registro foi feito: às 22h de lá, o relógio em UTC já virou o dia. */
export const diaDe = (iso) =>
  !iso || iso.length <= 10 ? iso || '' : new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(iso));

export const wday = () =>
  new Intl.DateTimeFormat('pt-BR', {
    timeZone: TZ,
    weekday: 'long',
  }).format(new Date());

export const addD = (s, n) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};

export const nowISO = () => new Date().toISOString();

export const dmy = (s) => (s ? s.slice(8, 10) + '/' + s.slice(5, 7) : '');

export const ago = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleString('pt-BR', {
    timeZone: TZ,
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const hourTZ = () =>
  +new Intl.DateTimeFormat('pt-BR', {
    timeZone: TZ,
    hour: '2-digit',
    hour12: false,
  }).format(new Date());

export const greet = () => {
  const h = hourTZ();
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
};

export const nfmt = (v) => (v == null ? '—' : Math.round(v).toLocaleString('pt-BR'));

export const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

export const pct = (v) =>
  v == null
    ? '—'
    : v.toLocaleString('pt-BR', {
        maximumFractionDigits: 1,
      }) + '%';

export const numOr = (v) => (v === '' || v == null ? null : Number(v));

export const ymLab = (ym) => MLAB[+ym.slice(5, 7) - 1] + '/' + ym.slice(2, 4);

export const ymAdd = (ym, d) => {
  const t = new Date(+ym.slice(0, 4), +ym.slice(5, 7) - 1 + d, 1);
  return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0');
};

export const mLines = (s) =>
  String(s || '')
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean);

export function fmtDay(d) {
  const [y, m, dd] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, dd, 12)).toLocaleDateString('pt-BR', {
    timeZone: 'UTC',
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

export const brl = (v) =>
  v == null
    ? '—'
    : v.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        maximumFractionDigits: 0,
      });

export const mi = (v) =>
  v == null
    ? '—'
    : v >= 1e9
      ? 'R$ ' +
        (v / 1e9).toLocaleString('pt-BR', {
          maximumFractionDigits: 2,
        }) +
        ' bi'
      : 'R$ ' +
        (v / 1e6).toLocaleString('pt-BR', {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        }) +
        ' mi';

export const sum = (a) => a.reduce((s, x) => s + (x || 0), 0);

export const arm = (e) => {
  if (e.dataset.armed) return true;
  e.dataset.armed = '1';
  const antes = e.textContent;
  e.textContent = 'Clique de novo para confirmar';
  setTimeout(() => {
    if (e.isConnected) {
      delete e.dataset.armed;
      e.textContent = antes;
    }
  }, 4000);
  return false;
};

export const igDate = (s) => {
  const t = Date.parse(String(s || '').replace(/([+-]\d\d)(\d\d)$/, '$1:$2'));
  return isNaN(t)
    ? null
    : new Intl.DateTimeFormat('en-CA', {
        timeZone: TZ,
      }).format(new Date(t));
};

export const igTitle = (c) => {
  const l =
    String(c || '')
      .split('\n')
      .map((x) => x.trim())
      .find(Boolean) || 'Postagem sem legenda';
  return l.length > 90 ? l.slice(0, 87) + '…' : l;
};

export async function copyTxt(t, ok = '') {
  try {
    await navigator.clipboard.writeText(t);
    toast(ok || 'Copiado');
  } catch (e) {
    try {
      const a = document.createElement('textarea');
      a.value = t;
      a.style.position = 'fixed';
      a.style.opacity = '0';
      document.body.appendChild(a);
      a.select();
      const r = document.execCommand('copy');
      a.remove();
      toast(r ? ok || 'Copiado' : 'Não foi possível copiar neste navegador');
    } catch (e2) {
      toast('Não foi possível copiar neste navegador');
    }
  }
}
