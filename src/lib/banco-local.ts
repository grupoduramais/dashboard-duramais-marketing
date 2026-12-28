import type { Colecao, Destino, Doc } from './banco';

/* Modo local: mesmo comportamento do banco, guardado no navegador.
   Começa só com as empresas e a equipe; nenhum número de exemplo é criado. */
const CHAVE = 'dmos-local';
const EMPRESAS = [
  ['conpel', 'Conpel'], ['embalagens', 'DuraMais Embalagens'], ['recicla', 'DuraMais Recicla'],
  ['transportes', 'DuraMais Transportes'], ['grupo', 'Grupo DuraMais'], ['stamp', 'Stamp'],
  ['grafica', 'Gráfica DuraMais'], ['vinco', 'Vinco'], ['shop', 'DuraMaisShop'],
];
const inicial = (): Record<string, Doc[]> => ({
  companies: EMPRESAS.map(([id, name], i) => ({ id, name, order: i + 1, active: true })),
  people: [
    { id: 'julio', name: 'Júlio', role: 'Gestor de Marketing', manager: true, order: 1, active: true },
    { id: 'eduarda', name: 'Eduarda', role: '', order: 2, active: true },
  ],
});
export function criarLocal(): Destino {
  let tudo: Record<string, Doc[]> | undefined;
  const abrir = () => {
    if (!tudo) {
      try {
        tudo = JSON.parse(localStorage.getItem(CHAVE) || 'null') || inicial();
      } catch {
        tudo = inicial();
      }
    }
    return tudo!;
  };
  const por = (c: Colecao, id: string, d: Doc) => {
    const t = abrir(), antes = t[c] || [];
    t[c] = [...antes.filter((x) => x.id !== id), d];
    try {
      localStorage.setItem(CHAVE, JSON.stringify(t));
    } catch {
      t[c] = antes;
      throw new Error('não há mais espaço neste navegador');
    }
    return { ...d };
  };
  return {
    ler: async (c) => (abrir()[c] || []).map((x) => ({ ...x })),
    gravar: async (c, id, d) => por(c, id, { ...d, id }),
    alterar: async (c, id, d) => {
      const cur = (abrir()[c] || []).find((x) => x.id === id);
      if (!cur) throw new Error('registro não encontrado');
      return por(c, id, { ...cur, ...d, id });
    },
    apagar: async (c, id) => {
      const t = abrir();
      t[c] = (t[c] || []).filter((x) => x.id !== id);
      localStorage.setItem(CHAVE, JSON.stringify(t));
    },
  };
}
