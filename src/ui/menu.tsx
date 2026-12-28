import type { ReactNode } from 'react';

export interface ItemMenu {
  v: string;
  nome: string;
  icone: ReactNode;
}
/** Grupos e itens do menu lateral, na ordem em que aparecem. */
export const MENU: { grupo: string; itens: ItemMenu[] }[] = [
  {
    grupo: 'Gestão',
    itens: [
      { v: 'overview', nome: 'Visão geral', icone: <><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></> },
      { v: 'today', nome: 'Meu dia', icone: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></> },
      { v: 'notes', nome: 'Anotações', icone: <><path d="M5 3h11l3 3v15H5z"/><path d="M8 9h8M8 13h8M8 17h5"/></> },
      { v: 'tasks', nome: 'Demandas', icone: <><path d="M9 6h11M9 12h11M9 18h11"/><path d="m3 6 1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/></> },
      { v: 'meet', nome: 'Reuniões', icone: <><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/><circle cx="9" cy="15" r="1.6"/><circle cx="15" cy="15" r="1.6"/></> },
    ],
  },
  {
    grupo: 'Marketing',
    itens: [
      { v: 'social', nome: 'Redes sociais', icone: <><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></> },
      { v: 'conpelsp', nome: 'Conpel São Paulo', icone: <><path d="M3 21h18M5 21V9l5-3v15M10 21V4l9 4v13"/></> },
      { v: 'cal', nome: 'Calendário 2027', icone: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></> },
    ],
  },
  {
    grupo: 'Indicadores',
    itens: [
      { v: 'reports', nome: 'Relatórios', icone: <><path d="M4 4h16v16H4z"/><path d="M8 16v-4M12 16V8M16 16v-6"/></> },
      { v: 'rev', nome: 'Faturamento', icone: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></> },
    ],
  },
  {
    grupo: 'Organização',
    itens: [
      { v: 'flow', nome: 'Fluxo', icone: <><rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/><path d="M9 6h4a2 2 0 0 1 2 2v7"/><path d="m12 12 3 3 3-3"/></> },
      { v: 'companies', nome: 'Empresas', icone: <><path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1M9 17h1M14 17h1"/></> },
      { v: 'team', nome: 'Equipe', icone: <><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14c2.3.2 3.9 1.8 4.5 4.5"/></> },
    ],
  },
  {
    grupo: 'Inteligência',
    itens: [
      { v: 'chat', nome: 'Assistente', icone: <><path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/></> },
    ],
  },
  {
    grupo: 'Administração',
    itens: [
      { v: 'history', nome: 'Histórico', icone: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></> },
    ],
  },
];
