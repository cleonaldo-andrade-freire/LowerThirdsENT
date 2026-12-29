import { linha, noAr, PESSOAS, take } from '../comum.mjs';
export default {
  codigo: 'P03', titulo: 'Conhecer o painel', linhaAbertura: 'Pôr no ar, trocar e tirar.', manual: 'Conhecer o painel',
  abertura: 'Neste vídeo, você vai conhecer o painel, e pôr a primeira tarja no ar.',
  fechamento: 'Pronto! TAKE põe no ar, HIDE tira. É isso que você vai usar o culto inteiro.',
  resultado: 'TAKE põe no ar. HIDE tira do ar.',
  presets: PESSOAS.map((p, i) => (i === 1 ? { ...p, autoHide: 0 } : p)),
  cenas: [
    { fala: 'Cada linha do painel é uma tarja pronta, com foto, nome e função. O número é o slot dela.', acao: async ({ g, d }) => { await g.destacar(linha(d, 1), 2400, true); await g.destacar(linha(d, 1).locator('.slot'), 1700, true); } },
    { fala: 'Para pôr no ar, clique em TAKE, o botão verde.', acao: async (c) => { await c.g.espera(900); await c.g.tocar(take(c.d, 1)); await noAr(c); await c.g.espera(1200); } },
    { fala: 'No alto, ON AIR mostra que tem tarja no ar, e quantos segundos faltam para ela sair sozinha.', acao: async ({ g, d }) => { await g.destacar(d.locator('#air'), 2400, true); } },
    { fala: 'O relógio na linha é esse tempo. Quem não tem relógio fica no ar até você tirar.', acao: async (c) => { await noAr(c, false); await c.g.destacar(linha(c.d, 1).locator('.r'), 1500, true); await c.g.destacar(linha(c.d, 2).locator('.r'), 1500, true); } },
    { fala: 'Veja: clico em TAKE no orador, e ele fica.', acao: async (c) => { await c.g.tocar(take(c.d, 2)); await noAr(c); await c.g.espera(1300); } },
    { fala: 'Para trocar, clique no TAKE de outra linha. A primeira sai e a segunda entra.', acao: async (c) => { await c.g.espera(900); await c.g.tocar(take(c.d, 6)); await c.g.espera(2200); } },
    { fala: 'E para tirar do ar na hora, clique em HIDE, o botão vermelho.', acao: async (c) => { await c.g.espera(1500); await c.g.tocar(c.d.locator('#btnHide')); await noAr(c, false); await c.g.espera(1200); } },
    { fala: 'No ponto de interrogação ficam estes vídeos e o manual.', acao: async ({ g, d }) => { await g.destacar(d.locator('#btnHelp'), 2000, true); } },
  ],
};
