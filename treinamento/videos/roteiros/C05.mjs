import { aviso, linha, PESSOAS } from '../comum.mjs';
export default {
  codigo: 'C05', titulo: 'Organizar a lista', linhaAbertura: 'Mudar a ordem, trocar dois de lugar e excluir.', manual: 'Organizar a lista',
  abertura: 'Neste vídeo, você vai mudar a ordem da lista, e excluir o que não usa mais.',
  fechamento: 'Pronto! A lista está do jeito que você precisa.',
  resultado: 'A lista está na ordem certa e sem sobras.',
  presets: [...PESSOAS, { ...PESSOAS[5], id: 'treino-007', name: 'Visitante de maio', role: 'Convidado', photo: '' }],
  cenas: [
    { fala: 'O número importa: é ele que os atalhos e o Macro Deck usam. O botão do slot 1 sempre chama quem está na primeira linha.', acao: async ({ g, d }) => { await g.espera(1500); await g.destacar(linha(d, 1).locator('.slot'), 2600, true); } },
    { fala: 'Para mudar a ordem, segure nos pontinhos, e arraste a linha.', acao: async ({ g, d }) => { await g.espera(500); await g.arrastar(linha(d, 6).locator('.grip'), 0, -130, 1700); await aviso(d, 'Ordem'); } },
    { fala: 'Para trocar só dois de lugar, clique no número de um.', acao: async ({ g, d }) => { await g.espera(900); await g.tocar(linha(d, 1).locator('.slot')); } },
    { fala: 'E depois, no número do outro. Os dois trocam, e o resto fica como estava.', acao: async ({ g, d }) => { await g.espera(500); await g.tocar(linha(d, 2).locator('.slot')); await aviso(d, 'permutados'); } },
    { fala: 'Para excluir, clique no xis. Ele pede para confirmar: clique de novo.', acao: async ({ g, d }) => { const x = linha(d, 7).locator('.btn-del'); await g.espera(500); await g.tocar(x); await g.espera(500); await g.clicar(); await aviso(d, 'excluído'); } },
    { fala: 'Se você clicou sem querer, é só esperar. Em poucos segundos, o botão volta ao normal.', acao: async ({ g, d }) => { await g.tocar(linha(d, 6).locator('.btn-del')); await g.espera(3000); } },
  ],
};
