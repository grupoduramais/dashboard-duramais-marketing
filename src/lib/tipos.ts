/* Tipos das tabelas, com os mesmos nomes de campo usados nas telas.
   No banco os nomes ficam em snake_case; a conversão é feita em lib/banco.ts. */
export interface Registro {
  id: string;
  createdAt?: string;
  updatedAt?: string;
}
export interface ItemChecklist {
  t: string;
  d: boolean;
}
export interface Comentario {
  text: string;
  by: string;
  at: string;
}
export interface Tarefa extends Registro {
  code: string;
  title: string;
  description?: string;
  companyId?: string | null;
  assigneeId?: string | null;
  requester?: string;
  category?: string;
  project?: string;
  start?: string | null;
  due?: string | null;
  priority: string;
  status: string;
  needsApproval?: boolean;
  notes?: string;
  links?: string;
  effort?: number | null;
  spent?: number | null;
  checklist?: ItemChecklist[];
  comments?: Comentario[];
  source?: string;
  notionUrl?: string | null;
  nStatus?: string | null;
  nDue?: string | null;
  nTitle?: string | null;
  doneAt?: string | null;
  archived?: boolean;
  deleted?: boolean;
}
export interface Empresa extends Registro {
  name: string;
  order?: number;
  active?: boolean;
}
export interface Pessoa extends Registro {
  name: string;
  role?: string;
  email?: string | null;
  manager?: boolean;
  order?: number;
  active?: boolean;
  removed?: boolean;
}
export interface Registrado extends Registro {
  at: string;
  by: string;
  action: string;
  changes?: Record<string, [any, any]> | null;
  code?: string;
  taskId?: string;
  title?: string;
}
export interface Mensagem extends Partial<Registro> {
  role: 'user' | 'assistant';
  text: string;
  actions?: { ok: boolean; id?: string; label: string }[];
  at?: string;
}
export interface Nota extends Registro {
  text: string;
}
export interface AcaoCalendario extends Registro {
  t: string;
  s?: string | null;
  e?: string | null;
  m: number;
  co?: string[];
  ty?: string[];
  ch?: string[];
  tm?: string[];
  ph?: string;
  ap?: boolean;
  cc?: string;
  fo?: string;
  pu?: string;
  kpi?: string;
  d?: string;
  st?: string;
  task?: string | null;
  notionUrl?: string | null;
}
export interface Receita extends Registro {
  [campo: string]: any;
}
export interface ValorIndicador extends Registro {
  v?: number | string | null;
  obs?: string;
  at?: string;
}
export interface MetaIndicador extends Registro {
  meta?: number | string | null;
  at?: string;
}
export interface Projeto extends Registro {
  status?: string;
  facts?: [string, string][];
  tl?: { d?: string; t: string; ok?: boolean }[];
  dec?: { q: string; r?: string; st?: string }[];
  ac?: { t: string; ok?: boolean; resp?: string | null; due?: string | null }[];
  mk?: [string, string][];
  clip?: { d?: string; v?: string; t: string; u?: string; tom?: string; tipo?: string }[];
  notes?: string;
  notion?: string;
  texts?: { sub?: string; origem?: string; tom?: string; situacoes?: string[]; equipe?: Record<string, string> };
}
export interface Arte {
  id: string;
  name: string;
  type?: string;
}
export interface Ajuste {
  scope: string;
  n?: number | null;
  text: string;
  by: string;
  at: string;
  done: boolean;
}
export interface Conteudo extends Registro {
  t: string;
  co?: string | null;
  st: string;
  fo?: string;
  pil?: string | null;
  resp?: string | null;
  plan?: string | null;
  sched?: string | null;
  pub?: string | null;
  ts?: string | null;
  net?: string[];
  rot?: string;
  leg?: string;
  notes?: string;
  arts?: Arte[];
  comms?: Ajuste[];
  hist?: { at: string; by: string; a: string }[];
  task?: string | null;
  views?: number | null;
  reach?: number | null;
  likes?: number | null;
  comments?: number | null;
  shares?: number | null;
  saves?: number | null;
  eng?: number | null;
  link?: string;
  caption?: string;
  src?: string | null;
  igId?: string | null;
  igSched?: boolean;
  matchedTo?: string | null;
  matchedAuto?: boolean;
  rej?: string[];
  thumb?: string | null;
  nUrl?: string | null;
  nSt?: string | null;
}
export interface Perfil extends Registro {
  co: string;
  net: string;
  handle?: string;
  url?: string;
  igId?: string | null;
  followers?: number | null;
  fhist?: { d: string; v: number }[];
  freq?: number;
  last?: string | null;
  active?: boolean;
  activeHours?: string;
  demo?: { age?: string; gender?: string; city?: string };
  demoAt?: string | null;
  lastSync?: string | null;
  recent?: number | null;
  avgEng?: number | null;
}
export interface Novidade extends Registro {
  kind: string;
  co?: string | null;
  text: string;
  link?: string;
  at: string;
}
export interface Gravacao extends Registro {
  tema?: string;
  pessoa?: string;
  co?: string | null;
  d?: string | null;
  h?: string;
  local?: string;
  part?: string;
  rot?: string;
  links?: string[];
  st?: string;
  doneAt?: string | null;
}
export interface Encaminhamento {
  t: string;
  resp?: string | null;
  respTxt?: string;
  due?: string | null;
  done?: boolean;
  task?: string | null;
}
export interface Reuniao extends Registro {
  t: string;
  d?: string | null;
  h?: string;
  ty?: string;
  co?: string | null;
  part?: string;
  loc?: string;
  pauta?: string;
  ata?: string;
  dec?: string;
  acts?: Encaminhamento[];
  st: string;
}
export interface Concorrente extends Registro {
  co?: string | null;
  n: string;
  h?: string;
  net?: string;
  f?: number | null;
  p?: number | null;
  e?: number | null;
  d?: string | null;
  src?: string;
  o?: string;
  posts?: { d?: string | null; t: string; fo?: string; i?: number | null; link?: string }[];
}
export interface Previa extends Registro {
  co: string;
  ids: string[];
  name: string;
  at: string;
}
