// Capturas do app com dados fictícios. Com o app em `npm run dev` na raiz:
//   node site/scripts/capturas.mjs site/capturas
import { createRequire } from 'module';
const { chromium } = createRequire('/')('playwright');
const OUT = process.argv[2], URL = 'http://localhost:5173';
// Dados inteiramente fictícios, gerados por fórmula. Valores em centavos.
const C = [ // id, nome, tipo, base mensal 2026 (R$), limite/previsto anual 2026, variação por mês, fator dos anos anteriores
  ['salario','Salário','receita',5200,67600,[0]],
  ['freelas','Trabalhos extras','receita',0,4800,[600,0,850,400,0,1200,900,0,1100]],
  ['mercado','Mercado','despesa',880,11400,[-40,25,60,-15,30,-55,80,10,-20],1.06],
  ['contas','Luz, água e internet','despesa',345,3880,[45,30,15,-10,-20,-5,10,5,-15],1.1],
  ['lazer','Lazer','despesa',240,2400,[180,-60,20,40,-20,60,210,-30,45],0.92],
  ['moradia','Moradia','despesa',1450,17400,[0],1],
  ['transporte','Transporte','despesa',310,4200,[20,-15,35,0,-25,40,10,-10,5],1.12],
  ['saude','Saúde','despesa',220,3600,[0,60,0,-40,0,130,0,0,-30],0.95],
  ['educacao','Educação','despesa',190,2280,[0],1],
];
const anos = [2021,2022,2023,2024,2025,2026].map((ano) => {
  const f = 1 - (2026-ano)*0.055, n = ano===2026 ? 9 : 12;
  return { ano, linhas: C.map(([id,,,base,prev,v,g=1],k) => ({ categoriaId:id,
    previsto: Math.round(prev*f/10)*1000,
    realizado: Array.from({length:12},(_,m)=> m>=n?null: Math.round((base+v[m%v.length])*f*(ano===2026?1:g+(((m*7+k*3+ano)%9)-4)/100))*100 )})) };
});
const dados = { versao:1, alerta:0.8, categorias:C.map(([id,nome,tipo])=>({id,nome,tipo})), anos };
const b = await chromium.launch();
async function rodar(nome, viewport, mobile) {
  const ctx = await b.newContext({ viewport, deviceScaleFactor:2, isMobile:mobile, hasTouch:mobile, locale:'pt-BR', timezoneId:'America/Sao_Paulo', colorScheme:'light' });
  await ctx.addInitScript((d)=>localStorage.setItem('cofre_dados', d), JSON.stringify(dados));
  const p = await ctx.newPage();
  p.on('console', m => m.type()==='error' && console.log(nome,'console:',m.text()));
  p.on('pageerror', e => console.log(nome,'pageerror:',e.message));
  const ir = async (r) => { await p.goto(URL+r,{waitUntil:'load'}); await p.locator('.pagina:visible').first().waitFor(); await p.waitForTimeout(700); };
  const foto = async (n) => { await p.screenshot({path:`${OUT}/${nome}-${n}.png`}); };
  const rolar = async (sel) => { await p.locator(sel).last().scrollIntoViewIfNeeded(); await p.evaluate((s)=>{const e=[...document.querySelectorAll(s)].pop();e.scrollIntoView({block:'start'})},sel); await p.waitForTimeout(400); };
  await ir('/tabs/orcamento'); await foto('1-orcamento');
  await ir('/tabs/lancar'); for(let i=0;i<3;i++) await p.click('#btn-mes-anterior'); await p.evaluate(()=>document.activeElement?.blur()); await p.mouse.move(5,300); await p.locator('#mes-atual').tap?.().catch(()=>p.mouse.click(5,300)); await p.waitForTimeout(500); await foto('2-lancar');
  await ir('/tabs/saldo'); await foto('3-saldo');
  await ir('/tabs/comparar'); await foto('4-comparar');
  await rolar('.grafico'); await foto('5-comparar-despesas');
  await ir('/tabs/orcamento/planejar'); await foto('6-planejar');
  await ir('/tabs/orcamento/categoria/lazer'); await foto('7-categoria');
  await ir('/tabs/orcamento'); await p.click('.btn-ano'); await p.getByText('Novo ano',{exact:true}).last().click(); await p.locator('#input-ano').waitFor(); await p.waitForTimeout(700);
  await p.click('#seg-despesa-aumentar'); await p.locator('#input-pct-despesa').fill('5'); await p.locator('#input-pct-despesa').blur(); await p.locator('.saldo-previsto').scrollIntoViewIfNeeded(); await p.waitForTimeout(600); await foto('8-novo-ano');
  await ctx.close();
}
await Promise.all([rodar('celular',{width:390,height:844},true), rodar('desktop',{width:1440,height:900},false)]);
await b.close(); console.log('ok');
