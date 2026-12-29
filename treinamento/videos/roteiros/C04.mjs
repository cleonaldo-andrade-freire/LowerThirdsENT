import { alca, aviso, card, editar } from '../comum.mjs';
export default {
  codigo: 'C04', titulo: 'Posição e tamanho', linhaAbertura: 'Arraste a tarja para onde ela deve ficar.', manual: 'Posição e tamanho',
  abertura: 'Neste vídeo, você vai mudar o lugar e o tamanho da tarja, arrastando com o mouse.',
  fechamento: 'Pronto! Na próxima vez que entrar no ar, a tarja já aparece no lugar novo.',
  resultado: 'A tarja está no lugar e no tamanho que você escolheu.',
  palco: 'edicao',
  cenas: [
    { fala: 'Clique no lápis da tarja.', acao: async ({ g, d }) => { await g.espera(300); await g.tocar(editar(d, 2)); } },
    { fala: 'Na prévia, segure a tarja com o mouse, e arraste.', acao: async ({ g, d }) => { await g.espera(500); await g.arrastar(card(d), 190, -90, 1500); } },
    { fala: 'Para mudar o tamanho, puxe a bolinha azul, no canto dela.', acao: async ({ g, d }) => { await g.espera(600); await g.arrastar(alca(d), 90, -30, 1300); } },
    { fala: 'Os números, embaixo, acompanham. Se quiser voltar ao começo, clique em Padrão.', acao: async ({ g, d }) => { await g.destacar(d.locator('.geo'), 2300); await g.tocar(d.locator('#geoReset')); } },
    { fala: 'Para ajustar com mais precisão, clique em Tamanho real.', acao: async ({ g, d }) => { await g.espera(600); await g.tocar(d.locator('#pvStudio')); await d.locator('#pvZoom').selectOption('fit'); await g.palco('largo'); } },
    { fala: 'As linhas tracejadas são a área segura. Dentro delas, nenhuma TV corta a tarja.', acao: async ({ g, d }) => { await g.destacar(d.locator('.g-action'), 3000); } },
    { fala: 'Com o Ímã ligado, a tarja encaixa nessas linhas sozinha.', acao: async ({ g, d }) => { await g.destacar(d.locator('#pvSnapChk'), 900, true); await g.arrastar(card(d), -10, 28, 1300); } },
    { fala: 'Em Fundo, dá para simular com uma imagem do culto, ou com a câmera.', acao: async ({ g, d }) => { await g.destacar(d.locator('#pvBg'), 2400, true); } },
    { fala: 'Dentro do OBS o espaço é pequeno. O botão Janela abre esta mesma edição no navegador.', acao: async ({ g, d }) => { await g.espera(1300); await g.destacar(d.locator('#pvPopout'), 2400, true); } },
    { fala: 'No fim, clique em Salvar.', acao: async ({ g, d }) => { await g.tocar(d.locator('#btnSave')); await aviso(d, 'salvo'); await g.palco('edicao'); } },
  ],
};
