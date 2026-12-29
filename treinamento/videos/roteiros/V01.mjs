import { acender, linha, noAr, take, tecla } from '../comum.mjs';
const T = `<div style="position:absolute;inset:0;background:#17181d;border-radius:14px;padding:44px;font-size:29px"><div style="display:grid;grid-template-columns:auto 1fr;gap:26px 34px;align-items:center">
<div>${tecla('Alt')} ${tecla('1')}</div><div>põe no ar o slot 1 (vale de 1 a 9)</div>
<div>${tecla('Ctrl')} ${tecla('Shift')} ${tecla('H')}</div><div>tira do ar</div>
<div>${tecla('Alt')} ${tecla('N')}</div><div>cria uma tarja</div>
<div>${tecla('Alt')} ${tecla('C')}</div><div>prepara o culto (slots 1 a 6)</div></div></div>`;
const so = async (p, ts, fazer) => { await acender(p, true, ...ts); await fazer(); await p.waitForTimeout(500); await acender(p, false, ...ts); };
export default {
  codigo: 'V01', titulo: 'Durante o culto', linhaAbertura: 'A sequência de um culto e os atalhos do teclado.', manual: 'Durante o culto',
  abertura: 'Neste vídeo, você vai ver a sequência de um culto, e os atalhos que deixam tudo mais rápido.',
  fechamento: 'Pronto! Antes do culto, faça um teste com cada tarja. Depois, é só acompanhar.',
  resultado: 'Você sabe quando chamar cada tarja, pelo mouse e pelo teclado.',
  cenas: [
    { fala: 'Quando o louvor começar, clique em TAKE no slot 1. Em poucos segundos, a tarja sai sozinha.', acao: async (c) => { await c.g.espera(900); await c.g.tocar(take(c.d, 1)); await noAr(c); await c.g.espera(1200); await noAr(c, false); } },
    { fala: 'Quando o orador começar a falar, chame o slot 2.', acao: async (c) => { await c.g.espera(900); await c.g.tocar(take(c.d, 2)); await noAr(c); await c.g.espera(2200); } },
    { fala: 'Depois, o título da mensagem. Não precisa esperar a outra sair: a troca é automática.', acao: async (c) => { await c.g.espera(700); await c.g.tocar(take(c.d, 3)); await c.g.espera(3000); } },
    { fala: 'E no fim, o convite para o canal e para o Instagram.', acao: async (c) => { await c.g.tocar(take(c.d, 4)); await c.g.espera(2600); await c.g.tocar(take(c.d, 5)); await c.g.espera(2600); } },
    { fala: 'Com o painel selecionado, o teclado é mais rápido. Alt e o número do slot põem no ar.', acao: async (c) => { await c.g.espera(600); await c.d.locator('#btnHide').click(); await c.g.palco('esquema', T); await c.g.irPara(linha(c.d, 6).locator('.info')); await so(c.p, ['Alt', '1'], () => c.d.locator('body').press('Alt+1')); await noAr(c); }, pausa: 5500 },
    { fala: 'E Ctrl, Shift e H tiram do ar.', acao: async (c) => { await so(c.p, ['Ctrl', 'Shift', 'H'], () => c.d.locator('body').press('Control+Shift+H')); await noAr(c, false); await c.g.espera(900); } },
    { fala: 'Para usar teclas com o OBS em outra tela, veja o vídeo Teclas de atalho no OBS.', acao: async (c) => { await c.g.espera(1500); } },
  ],
};
