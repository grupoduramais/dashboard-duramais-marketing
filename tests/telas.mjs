/* Percorre o sistema no navegador como uma pessoa faria: abre cada tela, grava, altera e exclui.
   Uso: npm run build && npm run preview (em outro terminal) e depois npm run e2e.
   Precisa do Playwright no computador (npm i --no-save playwright && npx playwright install chromium).
   Para testar com login, use APP_URL, APP_EMAIL e APP_SENHA de um banco de TESTE: o roteiro cria registros. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { AGORA, EXEMPLO } from './exemplo.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const URL_APP = process.env.APP_URL || 'http://localhost:4173/';
const { APP_EMAIL, APP_SENHA } = process.env;
const navegador = await chromium.launch();
const erros = [];

async function abrir(largura, dados) {
  const c = await navegador.newContext({ viewport: { width: largura, height: 900 }, locale: 'pt-BR', timezoneId: 'America/Fortaleza', reducedMotion: 'reduce' });
  const p = await c.newPage();
  p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => erros.push(e.message));
  p.on('console', (m) => m.type() === 'error' && !/WebSocket/.test(m.text()) && erros.push(m.text()));
  if (dados) {
    await p.clock.setFixedTime(new Date(AGORA));
    await p.addInitScript((d) => localStorage.setItem('dmos-local', JSON.stringify(d)), dados);
  }
  await p.goto(URL_APP);
  if (APP_EMAIL) {
    await p.fill('[name=email]', APP_EMAIL);
    await p.fill('[name=senha]', APP_SENHA);
    await p.click('button[value=senha]');
  }
  await p.waitForSelector('#main');
  return p;
}
const ir = (p, v) => p.evaluate((x) => document.querySelector(`[data-act=nav][data-v=${x}]`).click(), v);
const aba = (p, t) => p.click(`[data-act=stab][data-t=${t}]`);
const dia = (n = 0) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza' }).format(new Date(Date.now() + n * 864e5));

/* 1. toda tela abre, sem erro e sem passar da largura, em cinco larguras */
if (!APP_EMAIL) {
  for (const largura of [1440, 1150, 760, 640, 390]) {
    const p = await abrir(largura, EXEMPLO);
    const vistas = await p.$$eval('[data-act=nav]', (a) => [...new Set(a.map((x) => x.dataset.v))]);
    assert(vistas.length >= 13, 'faltam telas no menu');
    const conferir = async (nome) => {
      const sobra = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (sobra > 1) erros.push(`${nome} passa ${sobra}px da largura ${largura}`);
      if (!(await p.innerText('#main')).trim()) erros.push(`${nome} abriu vazia`);
    };
    for (const v of vistas) {
      await ir(p, v);
      await conferir(v);
      for (const act of ['stab', 'mtab', 'rtab', 'htab', 'mode']) {
        const n = await p.locator(`#main [data-act=${act}]`).count();
        for (let i = 0; i < n; i++) {
          await p.locator(`#main [data-act=${act}]`).nth(i).evaluate((e) => e.click());
          await conferir(`${v} ${act} ${i + 1}`);
        }
      }
    }
    await p.context().close();
  }
  console.log('telas: ok');
}

/* 2. gravações, do cadastro à exclusão */
const p = await abrir(1440);
async function grava(aviso, fazer) {
  await p.waitForTimeout(50);
  await fazer();
  await p.waitForFunction((a) => document.querySelector('.toast').style.display !== 'none' && document.querySelector('.toast').textContent.includes(a), aviso, { timeout: 8000 })
    .catch(async () => { throw new Error(`esperava "${aviso}", apareceu "${await p.textContent('.toast')}"`); });
  await p.evaluate(() => { document.querySelector('.toast').textContent = ''; }).catch(() => {});
}
async function exclui(seletor, aviso = 'xclu') {
  const b = p.locator(seletor).first();
  await b.click();
  assert.match(await b.innerText(), /Clique de novo/, 'a exclusão deveria pedir o segundo clique');
  await grava(aviso, () => b.click());
}
const tem = (t) =>
  p.waitForFunction((x) => document.querySelector('#main').textContent.includes(x) || [...document.querySelectorAll('#main input, #main textarea')].some((i) => i.value.includes(x)), t)
    .catch(() => { throw new Error(`não apareceu "${t}"`); });
const M = 'teste ' + Date.now().toString(36);

await ir(p, 'tasks');
await p.locator('[data-act=new]:visible').first().click();
await p.fill('#d_title', 'Demanda ' + M);
await p.selectOption('#d_co', 'conpel');
await p.fill('#d_due', dia(2));
await p.fill('#ckNew', 'Passo um');
await p.click('[data-act=ckadd]');
await grava('Demanda criada', () => p.click('[data-act=save]'));
await tem('Demanda ' + M);
await p.locator('#main [data-act=open]', { hasText: 'Demanda ' + M }).first().click();
await p.fill('#cmNew', 'Comentário ' + M);
await p.click('[data-act=comment]');
await p.waitForSelector('.cm');
await p.selectOption('#d_st', 'doing');
await p.fill('#d_due', '');
await grava('Alterações salvas', () => p.click('[data-act=save]'));
await p.reload();
await p.waitForSelector('#main');
await ir(p, 'history');
await p.click('[data-act=htab][data-t=log]');
await tem('Demanda ' + M);

await ir(p, 'social');
await aba(p, 'pautas');
await p.fill('#pa_t', 'Pauta ' + M);
await grava('Pauta salva', () => p.click('[data-act=paadd]'));
await tem('Pauta ' + M);
await p.locator('#main [data-act=sopen]:visible').first().click();
await p.selectOption('#s_co', 'conpel');
await p.selectOption('#s_st', 'aprov');
await p.fill('#s_leg', 'Legenda ' + M);
await grava('Conteúdo salvo', () => p.click('[data-act=ssave]'));
await aba(p, 'prog');
const cartao = p.locator('[data-act=sprog]').first();
const id = await cartao.getAttribute('data-id');
await p.fill(`[id="pd_${id}"]`, dia(3));
await p.fill(`[id="ph_${id}"]`, '09:30');
await grava('Programado para', () => cartao.click());
await aba(p, 'perfis');
await p.selectOption('#qp_co', 'recicla');
await p.fill('#qp_h', '@' + M.replace(' ', ''));
await p.fill('#qp_f', '1200');
await grava('Perfil adicionado', () => p.click('[data-act=qprof]'));
await p.locator('[data-act=popen]').first().click();
await grava('Perfil salvo', () => p.click('[data-act=psave]'));
await p.locator('[data-act=popen]').first().click();
await exclui('[data-act=pdel]');
await aba(p, 'insights');
await p.fill('#qn_t', 'Novidade ' + M);
await grava('Registrado', () => p.click('[data-act=qnews]'));
await exclui('[data-act=sndel]');
await aba(p, 'capt');
await p.fill('#cp_t', 'Gravação ' + M);
await p.fill('#cp_d', dia(5));
await grava('Gravação agendada', () => p.click('[data-act=cpadd]'));
await p.locator('[data-act=shopen]').first().click();
await grava('Gravação salva', () => p.click('[data-act=shsave]'));
await p.locator('[data-act=shopen]').first().click();
await exclui('[data-act=shdel]');
await aba(p, 'bench');
await p.selectOption('#bc_co', 'embalagens');
await p.fill('#bc_n', 'Concorrente ' + M);
await p.fill('#bc_e', '1.5');
await grava('Concorrente adicionado', () => p.click('[data-act=bcadd]'));
await p.locator('[data-act=bcopen]').first().click();
await p.fill('#bp_t', 'Post do concorrente');
await grava('Post registrado', () => p.click('[data-act=bpadd]'));
await p.waitForTimeout(500);
await grava('Concorrente salvo', () => p.click('[data-act=bcsave]'));
await p.locator('[data-act=bcopen]').first().click();
await exclui('[data-act=bcdel]');

await ir(p, 'meet');
await p.locator('[data-act=mnew]').first().click();
await p.fill('#m_t', 'Reunião ' + M);
await p.fill('#m_d', dia(1));
await p.fill('#m_na', 'Encaminhar ata');
await grava('Reunião salva', () => p.click('[data-act=msave]'));
await p.locator('#main [data-act=mopen]').first().click();
await exclui('[data-act=mdel]');

await ir(p, 'notes');
await p.fill('#nt', 'Anotação ' + M);
await p.waitForFunction(() => /Salvo às/.test(document.querySelector('#ntSt').textContent));

await ir(p, 'conpelsp');
if (await p.locator('[data-act=spcriar]').count()) await grava('Painel criado', () => p.click('[data-act=spcriar]'));
await p.fill('#sp_ac_b', 'Ação ' + M);
await grava('Adicionado', () => p.click('[data-act=spmais][data-k=ac]'));
await p.fill('#cl_t', 'Matéria ' + M);
await grava('Matéria registrada', () => p.click('[data-act=spclip]'));
await exclui('[data-act=spclipdel]');

await ir(p, 'cal');
await p.locator('[data-act=calnova]').first().click();
await p.fill('#cn_t', 'Campanha ' + M);
await p.fill('#cn_s', '2027-05-10');
await p.locator('.cn_co').first().check();
await grava('Ação criada', () => p.click('[data-act=calcria]'));
await p.locator('#main [data-act=cal]', { hasText: 'Campanha ' + M }).first().click();
await grava('Demanda criada', () => p.click('[data-act=cal2task]'));
await p.locator('[data-act=close]').first().click();

await ir(p, 'reports');
await p.locator('[data-act=kopen]').first().click();
await p.fill('#kv_m', '10');
await grava('Indicador salvo', () => p.click('[data-act=ksave]'));

await ir(p, 'rev');
await p.locator('[data-act=fated]').first().click();
await p.fill('#ft_m12', 'Mês\tEmpresa A\tEmpresa B\tTotal\nOut/26\t1.000,50\t-\t1.000,50\nNov/26\t2.000,00\t500,00\t2.500,00');
await grava('Faturamento salvo', () => p.click('[data-act=fatsave]'));

await ir(p, 'companies');
await p.fill('#newCo', 'Empresa ' + M);
await grava('Empresa adicionada', () => p.click('[data-act=addCo]'));
await ir(p, 'team');
await p.fill('#newP', 'Pessoa ' + M);
await grava('Pessoa adicionada', () => p.click('[data-act=addP]'));

/* o que foi gravado continua lá depois de recarregar */
await p.reload();
await p.waitForSelector('#main');
for (const [v, t] of [['team', 'Pessoa '], ['companies', 'Empresa '], ['cal', 'Campanha '], ['conpelsp', 'Ação ']]) {
  await ir(p, v);
  await tem(t + M);
}
await ir(p, 'notes');
assert.equal(await p.inputValue('#nt'), 'Anotação ' + M);
await ir(p, 'tasks');
await p.locator('#main [data-act=open]', { hasText: 'Demanda ' + M }).first().click();
assert.equal(await p.inputValue('#d_st'), 'doing');
await exclui('[data-act=del]');
console.log('gravações: ok');

await navegador.close();
assert.deepEqual(erros, [], 'erros no navegador');
