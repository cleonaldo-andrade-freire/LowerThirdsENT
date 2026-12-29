import { figura, noAr } from '../comum.mjs';
export default {
  codigo: 'C02', titulo: 'Criar uma tarja', linhaAbertura: 'Nome, função, foto e o tempo na tela.', manual: 'Criar e editar uma tarja',
  abertura: 'Neste vídeo, você vai criar uma tarja nova, e já pôr no ar.',
  fechamento: 'Pronto! A tarja foi ao ar, e ficou salva na lista para usar de novo.',
  resultado: 'A tarja foi criada, salva na lista e posta no ar.',
  palco: 'edicao',
  cenas: [
    { fala: 'Clique no botão azul com o mais, no canto de baixo do painel.', acao: async ({ g, d }) => { await g.espera(800); await g.tocar(d.locator('#fab')); } },
    { fala: 'Escreva o nome, e depois a função.', acao: async ({ g, d }) => { await g.digitar(d.locator('#name'), 'Lucas Ferraz', 75); await g.digitar(d.locator('#role'), 'Líder dos jovens', 70); } },
    { fala: 'A prévia, em cima, mostra como vai ficar. Nada disso foi para o ar ainda.', acao: async ({ g, d }) => { await g.destacar(d.locator('#pvBox'), 2600); } },
    { fala: 'Clique no quadro da foto, e escolha a imagem. Sem foto, aparecem as iniciais do nome.', acao: async ({ g, d }) => { await g.enviar(d.locator('#drop'), figura('lucas')); await g.espera(600); } },
    { fala: 'Em Auto-Hide, diga em quantos segundos ela sai sozinha. Com zero, ela fica até você tirar.', acao: async ({ g, d }) => { await g.espera(500); await g.trocar(d.locator('#autoHide'), '8', 200); } },
    { fala: 'Clique em Salvar para guardar na lista. Ou em Salvar e TAKE, para guardar e já pôr no ar.', acao: async (c) => { await c.g.destacar(c.d.locator('#btnSave'), 1300, true); await c.g.espera(700); await c.g.tocar(c.d.locator('#btnSaveTake')); await noAr(c); }, pausa: 7000 },
  ],
};
