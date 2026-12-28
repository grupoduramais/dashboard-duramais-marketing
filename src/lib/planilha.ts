import { MLAB } from './constantes';

/** Lê um valor escrito como na planilha: "R$ 1.234.567,89", "1234567.89", "-" ou vazio. */
export function lerValor(s: string): number | null {
  const t = s.replace(/R\$|\s|\u00a0/g, '');
  if (!t || /^[-–—]$/.test(t)) return null;
  /* ponto seguido de exatamente três dígitos separa milhar, como em 1.234 */
  const n = t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : /^-?\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t;
  if (!/^-?\d+(\.\d+)?$/.test(n)) throw new Error(`"${s.trim()}" não é um valor`);
  return Number(n);
}
/** "out/26", "10/2026" ou "2026-10" viram "Out/26". */
export function lerMes(s: string): string {
  const t = s.trim().toLowerCase();
  let m = t.match(/^([a-zç]{3})[a-zç]*\.?[\s/-]+(?:\d{2})?(\d{2})$/);
  if (m) {
    const i = MLAB.findIndex((x) => x.toLowerCase() === m![1]);
    if (i >= 0) return MLAB[i] + '/' + m[2];
  }
  m = t.match(/^(\d{1,2})[/-](?:\d{2})?(\d{2})$/);
  const a = t.match(/^\d{2}(\d{2})-(\d{1,2})$/);
  const mes = a ? +a[2] : m ? +m[1] : 0;
  if (mes >= 1 && mes <= 12) return MLAB[mes - 1] + '/' + (a ? a[1] : m![2]);
  throw new Error(`"${s.trim()}" não é um mês (use, por exemplo, Out/26)`);
}
const ordem = (m: string) => +m.slice(4) * 12 + MLAB.indexOf(m.slice(0, 3));

function tabela(txt: string) {
  const L = txt.split(/\r?\n/).filter((l) => l.trim()).map((l) => l.split(/\t|;/).map((c) => c.trim()));
  if (L.length < 2 || L[0].length < 2) throw new Error('cole a tabela com a linha de títulos e ao menos uma linha de valores');
  const larg = L[0].length;
  const torta = L.findIndex((l) => l.length > larg);
  if (torta >= 0) throw new Error(`a linha ${torta + 1} tem mais colunas que os títulos`);
  return L.map((l) => [...l, ...Array(larg - l.length).fill('')]);
}
const eTotal = (s: string) => /^total/i.test(s);
const eConpel = (s: string) => /^conpel/i.test(s);

/** Meses nas linhas e empresas nas colunas. A coluna Total e a Conpel ficam de fora, e só os 12 últimos meses entram. */
export function lerMensal(txt: string) {
  const [cab, ...linhas] = tabela(txt);
  const cols = cab.map((n, i) => ({ n, i })).slice(1).filter((c) => c.n && !eTotal(c.n) && !eConpel(c.n));
  if (!cols.length) throw new Error('nenhuma empresa nos títulos');
  const L = linhas
    .filter((l) => !eTotal(l[0]))
    .map((l) => ({ m: lerMes(l[0]), v: cols.map((c) => lerValor(l[c.i])) }))
    .sort((a, b) => ordem(a.m) - ordem(b.m))
    .slice(-12);
  if (new Set(L.map((l) => l.m)).size < L.length) throw new Error('há meses repetidos');
  /* linhas em lista de listas não cabem em tipos simples de coluna: vão no mesmo registro */
  return { months: L.map((l) => l.m), cols: cols.map((c) => c.n), rows: L.map((l) => l.v) };
}
/** Empresas nas linhas e anos nas colunas. */
export function lerAnual(txt: string) {
  const [cab, ...linhas] = tabela(txt);
  const anos = cab.map((n, i) => ({ n, i })).slice(1).filter((c) => /^\d{4}$/.test(c.n)).sort((a, b) => +a.n - +b.n);
  if (!anos.length) throw new Error('nenhum ano nos títulos');
  const rows = linhas.filter((l) => l[0] && !eTotal(l[0])).map((l) => ({ co: l[0], v: anos.map((a) => lerValor(l[a.i])) }));
  return { years: anos.map((a) => +a.n), rows };
}
