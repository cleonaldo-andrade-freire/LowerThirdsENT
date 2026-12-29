import { aviso, figura, PESSOAS } from '../comum.mjs';
const cartao = (d, n) => d.locator('.setup-card').nth(n - 1);
const nome = (d, n) => cartao(d, n).locator('[data-k=name]');
export default {
  codigo: 'C01', titulo: 'Preparar o culto', linhaAbertura: 'Louvor, orador, mensagem e redes sociais, de uma vez.', manual: 'Preparar o culto',
  abertura: 'Neste vídeo, você vai preparar as tarjas do culto de hoje em uma tela só.',
  fechamento: 'Pronto! As tarjas do culto estão prontas, cada uma no seu número de sempre.',
  resultado: 'Os seis slots do culto estão prontos.',
  palco: 'edicao',
  presets: [...PESSOAS, { ...PESSOAS[1], id: 'treino-007', name: 'Paulo Nogueira', photo: '' }],
  cenas: [
    { fala: 'Clique em Slots 1 a 6, no alto da lista.', acao: async ({ g, d }) => { await g.espera(500); await g.tocar(d.locator('#btnSetup')); } },
    { fala: 'São seis cartões: ministro de louvor, orador, mensagem, YouTube, Instagram e um livre.', acao: async ({ g, d }) => { for (const n of [1, 2, 3, 4, 5, 6]) await g.destacar(cartao(d, n), 480); } },
    { fala: 'Vai cantar alguém que ainda não está na lista? Em Slot usado, escolha Novo cadastro. Quem estava ali continua salvo.', acao: async ({ g, d }) => { await g.espera(2600); await g.escolher(cartao(d, 1).locator('select'), ''); } },
    { fala: 'Escreva o nome. A função já vem preenchida.', acao: async ({ g, d }) => { await g.digitar(nome(d, 1), 'Lucas Ferraz', 90); await g.destacar(cartao(d, 1).locator('[data-k=role]'), 1000); } },
    { fala: 'Clique no quadro da foto, e escolha a imagem. Também dá para arrastar, ou colar com Ctrl+V.', acao: async ({ g, d }) => { await g.enviar(cartao(d, 1).locator('.drop'), figura('lucas')); } },
    { fala: 'O orador de hoje já está cadastrado? Então escolha o nome dele em Slot usado.', acao: async ({ g, d }) => { await g.espera(1500); await g.escolher(cartao(d, 2).locator('select'), 'treino-007'); } },
    { fala: 'No cartão da mensagem, escreva o título da pregação.', acao: async ({ g, d }) => { await g.trocar(nome(d, 3), 'Firmes na esperança', 80); } },
    { fala: 'O YouTube e o Instagram quase nunca mudam. Confira, e clique em Salvar slots.', acao: async ({ g, d }) => { await g.destacar(cartao(d, 4), 900); await g.destacar(cartao(d, 5), 900); await g.tocar(d.locator('#setupSave')); await aviso(d, 'salvos'); } },
    { fala: 'A lista já mostra o culto de hoje.', acao: async ({ g, d }) => { await g.espera(900); await g.destacar(d.locator('#list'), 1300); } },
  ],
};
