import { noAr } from '../comum.mjs';
const B = ['01-cam-principal-dslr', '02-cam-palco-iphone', '03-cam-gimbal-1', '04-cam-gimbal-2', '05-cam-gimbal-3', '06-cam-ptz', '07-projecao-holyrics', ...Array(7).fill(null), '11-lt-ministro-louvor', '12-lt-orador', '13-lt-mensagem', '14-lt-youtube', '15-lt-instagram', '16-lt-livre', '08-ofertas-qrcode'];
const DECK = `<div style="position:absolute;inset:0;background:#0b0d13;border:18px solid #23252e;border-radius:34px;padding:26px;display:grid;grid-template-columns:repeat(7,1fr);grid-template-rows:repeat(3,1fr);gap:14px;align-items:center">${B.map((b, i) => (b ? `<img id="b${i}" src="/palco/icones/${b}.png" style="width:100%;border-radius:14px;display:block">` : '<i></i>')).join('')}</div>`;
const apertar = async (c, i, slot) => { await c.g.tocar(c.e.locator(`#b${i}`), 250); await c.app.api(`/api/take/slot/${slot}`); };
export default {
  codigo: 'V03', titulo: 'Botões no tablet', linhaAbertura: 'O Macro Deck chama as tarjas e troca as cenas do OBS.', manual: 'Botões no Macro Deck',
  abertura: 'Neste vídeo, você vai conhecer os botões do Macro Deck, que controlam as tarjas e as câmeras pelo tablet.',
  fechamento: 'Pronto! Com um toque no tablet, você troca de câmera e chama as tarjas.',
  resultado: 'O tablet chama as tarjas e troca as cenas do OBS.',
  palco: 'esquema', esquema: DECK,
  cenas: [
    { fala: 'Na linha de baixo ficam as tarjas, na mesma ordem dos slots do culto: louvor, orador, mensagem, YouTube, Instagram e livre.', acao: async ({ g, e }) => { await g.espera(2000); for (let i = 14; i < 20; i++) await g.destacar(e.locator(`#b${i}`), 480); } },
    { fala: 'Toque em um botão: a linha acende no painel, e a tarja entra no ar.', acao: async (c) => { await c.g.espera(400); await apertar(c, 14, 1); await noAr(c); await c.g.espera(900); await c.g.palco('duplo'); await c.g.espera(1300); } },
    { fala: 'Ela sai sozinha, no tempo que você escolheu no painel.', acao: async (c) => { await noAr(c, false); await c.g.espera(500); } },
    { fala: 'Na linha de cima ficam as cenas do OBS: cada câmera, e a projeção.', acao: async ({ g, e }) => { await g.palco('esquema'); for (let i = 0; i < 7; i++) await g.destacar(e.locator(`#b${i}`), 330); } },
    { fala: 'O último botão mostra a cena com o QR Code das ofertas.', acao: async ({ g, e }) => { await g.destacar(e.locator('#b20'), 2000, true); } },
    { fala: 'Para os botões de cena funcionarem, o nome da cena no OBS precisa ser igual ao do botão. E o servidor WebSocket do OBS precisa estar ligado.', acao: async ({ g }) => { await g.espera(3000); } },
    { fala: 'A montagem dos botões está no manual, passo a passo. Você só faz uma vez.', acao: async ({ g, d }) => { await g.destacar(d.locator('#btnHelp'), 2400, true); } },
  ],
};
