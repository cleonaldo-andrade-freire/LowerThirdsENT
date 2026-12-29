import { aviso, editar, noAr, take } from '../comum.mjs';
export default {
  codigo: 'C03', titulo: 'Escolher o modelo', linhaAbertura: 'Vinte e três visuais, um para cada momento.', manual: 'Modelos',
  abertura: 'Neste vídeo, você vai trocar o visual da tarja, e pôr um versículo na tela.',
  fechamento: 'Pronto! Você já sabe trocar o visual, e mostrar um versículo.',
  resultado: 'O visual mudou, e o versículo está pronto na lista.',
  palco: 'edicao',
  cenas: [
    { fala: 'Clique no lápis da tarja que você quer mudar.', acao: async ({ g, d }) => { await g.espera(500); await g.tocar(editar(d, 1)); } },
    { fala: 'No campo Modelo, escolha outro. A prévia já mostra a entrada dele.', acao: async ({ g, d }) => { await g.escolher(d.locator('#template'), 'worship'); await g.espera(1500); } },
    { fala: 'Eles estão separados por uso: igreja, redes sociais, corporativo e jornalismo.', acao: async ({ g, d }) => { for (const m of ['elegant', 'gradient', 'clean', 'news']) { await d.locator('#template').selectOption(m); await g.espera(1250); } } },
    { fala: 'Gostou? Clique em Salvar.', acao: async ({ g, d }) => { await d.locator('#template').selectOption('elegant'); await g.espera(500); await g.tocar(d.locator('#btnSave')); await aviso(d, 'salvo'); } },
    { fala: 'Para um versículo, crie uma tarja nova, com o modelo Versículo.', acao: async ({ g, d }) => { await g.tocar(d.locator('#fab')); await g.escolher(d.locator('#template'), 'verse'); } },
    { fala: 'O texto vai no campo do nome, e a referência, no campo da função.', acao: async ({ g, d }) => { await g.digitar(d.locator('#name'), 'O Senhor é o meu pastor; nada me faltará.', 45); await g.digitar(d.locator('#role'), 'Salmos 23:1', 65); } },
    { fala: 'Salve, e clique em TAKE na hora da leitura.', acao: async (c) => { await c.g.tocar(c.d.locator('#btnSave')); await aviso(c.d, 'salvo'); await c.g.espera(300); await c.g.tocar(take(c.d, 7)); await noAr(c); await c.g.espera(2300); } },
  ],
};
