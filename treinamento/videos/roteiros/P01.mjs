import { janela } from '../comum.mjs';
const arq = (n, tipo, id = '') => `<div class="lin" ${id && `id="${id}"`}><span style="width:30px;height:36px;border-radius:4px;background:${tipo === 'Pasta de arquivos' ? '#e0b04a' : '#7f8aa8'}"></span><span style="flex:1">${n}</span><span style="color:#9095a8;font-size:21px">${tipo}</span></div>`;
const PASTA = janela('LowerThirdsENT', arq('macro-deck', 'Pasta de arquivos') + arq('public', 'Pasta de arquivos') + arq('iniciar.bat', 'Arquivo em lotes', 'ini') + arq('instalar-servico.bat', 'Arquivo em lotes', 'srv') + arq('obs-lowerthirds-hotkeys.lua', 'Script') + arq('README.md', 'Texto'), 'left:0;top:0;width:900px');
const CONSOLE = janela('Lower Thirds ENT', `<pre style="margin:0;font:25px/1.5 Consolas,monospace;color:#d7dbe8">  Lower Thirds ENT rodando
  ──────────────────────────────────────────────────
<span id="ends">  Overlay (Browser Source): http://localhost:3000/overlay.html
  Dock (Custom Dock)      : http://localhost:3000/dock.html</span>
  ──────────────────────────────────────────────────</pre>`, 'left:560px;top:330px;width:1130px');
export default {
  codigo: 'P01', titulo: 'Ligar o sistema', linhaAbertura: 'Do primeiro clique à bolinha verde no painel.', manual: 'Ligar o sistema',
  abertura: 'Neste vídeo, você vai ligar o Lower Thirds no computador da transmissão.',
  fechamento: 'Pronto! O sistema está ligado, e o painel já pode ser usado.',
  resultado: 'O sistema está ligado e o painel responde.',
  palco: 'cheio', esquema: PASTA,
  cenas: [
    { fala: 'Primeiro, instale o Node.js no computador, na versão LTS. Ele é gratuito, e fica em nodejs.org.', acao: async ({ g }) => { await g.espera(3000); } },
    { fala: 'Agora abra a pasta do sistema, e clique duas vezes em iniciar.bat.', acao: async ({ g, e }) => { await g.espera(1400); await g.tocar(e.locator('#ini')); await e.locator('#ini').evaluate((x) => x.classList.add('on')); } },
    { fala: 'Na primeira vez, ele baixa o que precisa e demora um pouco. Quando estes endereços aparecem, está ligado.', acao: async ({ g, e }) => { await g.espera(900); await g.esquema(PASTA + CONSOLE); await g.espera(2600); await g.destacar(e.locator('#ends'), 2000); } },
    { fala: 'Deixe esta janela aberta durante o culto. Se ela fechar, o sistema desliga.', acao: async ({ g, e }) => { await g.irPara(e.locator('.jan header').last()); } },
    { fala: 'Se preferir não depender dela, feche a janela e abra o instalar-servico.bat. Aceite o aviso de administrador.', acao: async ({ g, e }) => { await g.espera(2200); await g.esquema(PASTA); await g.tocar(e.locator('#srv')); await e.locator('#srv').evaluate((x) => x.classList.add('on')); } },
    { fala: 'A partir daí, o sistema liga sozinho junto com o Windows.', acao: async ({ g }) => { await g.espera(1500); } },
    { fala: 'Para abrir o painel, digite localhost:3000 no navegador.', acao: async ({ g }) => { await g.palco('duplo'); await g.espera(800); } },
    { fala: 'A bolinha verde, no alto, mostra que ele está conectado.', acao: async ({ g, d }) => { await g.destacar(d.locator('#conn'), 2400, true); } },
  ],
};
