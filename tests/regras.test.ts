import { describe, expect, it } from 'vitest';
import { idDe, mudou, novaLinha, resumo, titulo, type Midia } from '../supabase/functions/_shared/instagram';
import {
  empresa, etapaConteudo, lerConteudo, lerDemanda, mudancaDemanda, prioridade, statusDemanda,
} from '../supabase/functions/_shared/notion';
import { lerAnual, lerMensal, lerMes, lerValor } from '../src/lib/planilha';
import { S } from '../src/lib/estado';
import { matches, sDate, stats, strong } from '../src/lib/seletores';
import { dmy, addD, diaDe, igTitle, today } from '../src/lib/util';
import { paraCampo, paraColuna, paraLinha } from '../src/lib/banco';

const post: Midia = {
  id: '1', caption: '\n Primeira linha \nresto', like_count: 10, comments_count: 2, media_type: 'CAROUSEL_ALBUM',
  media_product_type: 'FEED', permalink: 'https://instagram.com/p/1', timestamp: '2026-12-28T01:30:00+0000',
};
describe('Instagram', () => {
  it('guarda o dia de Fortaleza, não o dia em UTC', () => {
    expect(novaLinha(post, 'conpel')).toMatchObject({ id: 'ig1', pub: '2026-12-27', fo: 'Carrossel', t: 'Primeira linha', eng: 12, src: 'meta' });
    expect(idDe(post)).toBe('ig1');
  });
  it('não transforma curtida escondida em zero', () => {
    const { like_count: _, ...semCurtida } = post;
    expect(novaLinha(semCurtida, 'conpel')!.likes).toBeNull();
    expect(resumo([post, semCurtida]).avg_eng).toBe(12);
    expect(resumo([]).avg_eng).toBeNull();
  });
  it('só aponta mudança quando algo mudou', () => {
    const antes = novaLinha(post, 'conpel');
    expect(mudou(antes, post)).toBeNull();
    expect(mudou(antes, { ...post, like_count: 20 })).toEqual({ likes: 20, eng: 22 });
  });
  it('dá título a legendas vazias ou longas, igual à tela', () => {
    expect(titulo('')).toBe('Postagem sem legenda');
    expect(titulo('a'.repeat(200)).length).toBeLessThanOrEqual(90);
    for (const l of ['', 'Olá\nmundo', 'a'.repeat(200)]) expect(titulo(l)).toBe(igTitle(l));
  });
});

const cad = {
  empresas: [{ id: 'conpel', name: 'Conpel' }, { id: 'recicla', name: 'DuraMais Recicla' }, { id: 'stamp', name: 'Stamp' }, { id: 'shop', name: 'DuraMaisShop' }],
  pessoas: [{ id: 'julio', name: 'Júlio' }, { id: 'eduarda', name: 'Eduarda' }],
};
const pagina = (status: string, prazo: string | null) => ({
  id: '00000001-0000-0000-0000-0000000abcde', url: 'https://notion.so/x', created_time: '2026-12-01T10:00:00Z', last_edited_time: '2026-12-20T10:00:00Z',
  properties: {
    Demanda: { title: [{ plain_text: 'Folder' }] }, Empresa: { multi_select: [{ name: 'Conpel SP' }] }, Prazo: { date: prazo && { start: prazo } },
    Prioridade: { select: { name: '⭐⭐⭐⭐⭐' } }, 'Responsável': { multi_select: [{ name: 'Júlio' }, { name: 'Eduarda' }] }, Status: { status: { name: status } },
  },
});
describe('Notion', () => {
  it('traduz os status combinados', () => {
    const mapa = {
      'SOLICITAÇÕES': 'inbox', PLANEJAMENTO: 'plan', 'PARA EXECUÇÃO': 'todo', 'EM EXECUÇÃO': 'doing', 'APROVADO - PUBLICAR/ENTREGAR': 'doing',
      'AGUARDANDO TERCEIROS': 'waiting', 'EM ALTERAÇÃO': 'review', 'AGUARDANDO APROVAÇÃO': 'approval', 'CONCLUÍDO': 'done', 'CONCLUÍDO JANEIRO': 'done',
    };
    for (const [de, para] of Object.entries(mapa)) expect(statusDemanda(de), de).toBe(para);
    expect(etapaConteudo('Aprovado para publicação')).toBe('aprov');
  });
  it('acha a empresa e a prioridade', () => {
    expect([empresa('Conpel SP', cad.empresas), empresa('Recicla', cad.empresas), empresa('DuraMaisShop', cad.empresas), empresa('Outra', cad.empresas)])
      .toEqual(['conpel', 'recicla', 'shop', null]);
    expect([prioridade('⭐⭐⭐⭐⭐'), prioridade('⭐⭐⭐'), prioridade('')]).toEqual(['critica', 'media', 'media']);
  });
  it('não desfaz o que a equipe mudou no sistema', () => {
    const antes: any = { ...lerDemanda(pagina('EM EXECUÇÃO', '2027-01-05'), cad), status: 'review', title: 'Título ajustado' };
    expect(antes).toMatchObject({ code: 'NT-ABCDE', company_id: 'conpel', assignee_id: 'julio', priority: 'critica' });
    expect(antes.notes).toContain('Responsáveis no Notion: Júlio, Eduarda');
    expect(antes.notes).toContain('Conpel SP');
    expect(mudancaDemanda(antes, lerDemanda(pagina('EM EXECUÇÃO', '2027-01-05'), cad))).toBeNull();
    expect(mudancaDemanda(antes, lerDemanda(pagina('EM EXECUÇÃO', '2027-01-09'), cad))).toEqual({ n_due: '2027-01-09', due: '2027-01-09' });
    expect(mudancaDemanda(antes, lerDemanda(pagina('CONCLUÍDO', '2027-01-05'), cad))).toMatchObject({ status: 'done' });
  });
  it('converte a hora agendada para Fortaleza', () => {
    const pg = { id: 'a', properties: { Status: { status: { name: 'Agendado' } }, 'Data de publicação': { date: { start: '2027-01-03T21:00:00.000Z' } } } };
    expect(lerConteudo(pg, cad)).toMatchObject({ st: 'agend', sched: '2027-01-03T18:00', plan: '2027-01-03' });
  });
});

describe('planilha de faturamento', () => {
  it('lê valores e meses como escritos no Brasil', () => {
    expect(['R$ 1.234.567,89', '1.234', '1234.5', '-', ''].map(lerValor)).toEqual([1234567.89, 1234, 1234.5, null, null]);
    expect(['out/26', '10/2026', '2026-10', 'Outubro/2026'].map(lerMes)).toEqual(['Out/26', 'Out/26', 'Out/26', 'Out/26']);
    expect(() => lerValor('abc')).toThrow();
    expect(() => lerMes('13/2026')).toThrow();
  });
  it('ignora totais, ordena os meses e recusa meses repetidos', () => {
    expect(lerMensal('Mês\tA\tTotal\nNov/26\t2\t2\nOut/26\t-\t0\nTotal\t2\t2')).toEqual({ months: ['Out/26', 'Nov/26'], cols: ['A'], rows: [[null], [2]] });
    expect(() => lerMensal('Mês\tA\nOut/26\t1\nOut/26\t2')).toThrow('repetidos');
    expect(lerAnual('Empresa\t2026\t2025\nA\t2\t1')).toEqual({ years: [2025, 2026], rows: [{ co: 'A', v: [1, 2] }] });
  });
});

describe('regras das telas', () => {
  it('liga o conteúdo planejado à postagem certa', () => {
    const base = { co: 'conpel', rej: [] };
    S.social = [
      { ...base, id: 'pl', t: 'Bastidores da fábrica nova', st: 'agend', fo: 'Reels', plan: '2027-03-10' },
      { ...base, id: 'ig1', src: 'meta', st: 'pub', fo: 'Reels', pub: '2027-03-11', t: 'x', caption: 'Conheça os bastidores da nossa fábrica nova' },
      { ...base, id: 'ig2', src: 'meta', st: 'pub', fo: 'Post', pub: '2027-03-10', t: 'x', caption: 'Outro assunto qualquer' },
    ] as any;
    const m = matches();
    expect(m.map((x: any) => [x.pl.id, x.po.id])).toEqual([['pl', 'ig1']]);
    expect(strong(m[0])).toBe(true);
    S.social[0].co = 'recicla';
    expect(matches()).toEqual([]);
    expect(sDate({ st: 'agend', sched: '2027-03-12T09:30', plan: '2027-03-10' } as any)).toBe('2027-03-12');
  });
  it('demanda em planejamento não conta como atrasada', () => {
    const t = (id: string, status: string) => ({ id, status, due: addD(today(), -3), priority: 'media', title: id });
    S.tasks = [t('a', 'plan'), t('b', 'todo'), t('c', 'done')] as any;
    expect([stats().late, stats().plan].map((a: any[]) => a.map((x) => x.id))).toEqual([['b'], ['a']]);
  });
  it('converte nomes de campo e datas', () => {
    expect(dmy('2027-03-09')).toBe('09/03');
    expect([diaDe('2027-03-10T01:00:00Z'), diaDe('2027-03-10'), diaDe(null)]).toEqual(['2027-03-09', '2027-03-10', '']);
    expect(paraCampo(paraColuna('needsApproval'))).toBe('needsApproval');
    expect(paraLinha('calendar', { d: '', s: '' })).toEqual({ d: '', s: null });
    expect(paraLinha('shoots', { d: '' })).toEqual({ d: null });
  });
});
