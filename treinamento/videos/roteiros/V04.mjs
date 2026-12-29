import { editar, janela, noAr, NOTA_OBS, take } from '../comum.mjs';
const fontes = janela('Fontes', '<div class="lin on" id="lt"><span style="flex:1">Lower Thirds</span><span>👁</span></div><div class="lin"><span style="flex:1">Câmera</span><span>👁</span></div>', 'left:0;top:0;width:620px');
export default {
  codigo: 'V04', titulo: 'Quando algo não funciona', linhaAbertura: 'O que conferir, na ordem certa.', manual: 'Quando algo não funciona',
  abertura: 'Neste vídeo, você vai aprender a descobrir por que a tarja não aparece.',
  fechamento: 'Pronto! Na dúvida, siga esta ordem: bolinha, TAKE, e fonte no OBS.',
  resultado: 'Confira nesta ordem: bolinha, TAKE e fonte no OBS.',
  cenas: [
    { fala: 'Comece pela bolinha, no alto do painel. Vermelha quer dizer que o sistema está desligado.', acao: async ({ g, d, app }) => { await app.desligar(); await d.locator('#conn.bad').waitFor(); await g.espera(1300); await g.destacar(d.locator('#conn'), 2600, true); } },
    { fala: 'Abra o iniciar.bat, na pasta do sistema. O painel se conecta sozinho, e a bolinha fica verde.', acao: async ({ g, d, app }) => { await g.espera(1200); await app.ligar(); await d.locator('#conn.ok').waitFor({ timeout: 12000 }); await g.destacar(d.locator('#conn'), 1600, true); } },
    { fala: 'Agora clique em TAKE, e veja se aparece ON AIR.', acao: async (c) => { await c.g.espera(400); await c.g.tocar(take(c.d, 6)); await noAr(c); await c.g.destacar(c.d.locator('#air'), 1500, true); } },
    { fala: 'Está ON AIR, mas não aparece na transmissão? Então o problema está no OBS. Veja se a fonte está nesta cena, visível, e acima da câmera.', acao: async ({ g, e }) => { await g.espera(1800); await g.palco('esquema', fontes + NOTA_OBS); await g.espera(1800); await g.destacar(e.locator('#lt'), 2600, true); } },
    { fala: 'Se estiver tudo certo, abra as propriedades da fonte, e clique para atualizar a página.', acao: async ({ g, e }) => { await g.esquema(janela('Propriedades de Lower Thirds', '<div class="cam"><label>URL</label><div class="v">http://localhost:3000/overlay.html</div><label>Largura</label><div class="v">1920</div><label>Altura</label><div class="v">1080</div></div><div style="margin-top:30px"><span class="bot" id="atu">Atualizar a página</span></div>', 'left:0;top:0;width:1000px') + NOTA_OBS); await g.espera(1900); await g.tocar(e.locator('#atu')); } },
    { fala: 'A tarja some rápido demais? Clique no lápis, e aumente os segundos em Auto-Hide.', acao: async ({ g, d }) => { await g.palco('edicao'); await g.espera(500); await g.tocar(editar(d, 1)); await g.trocar(d.locator('#autoHide'), '12', 200); } },
    { fala: 'Salve, e teste de novo.', acao: async (c) => { await c.g.tocar(c.d.locator('#btnSave')); await c.g.espera(400); await c.g.tocar(take(c.d, 1)); await noAr(c); await c.g.espera(1500); } },
  ],
};
