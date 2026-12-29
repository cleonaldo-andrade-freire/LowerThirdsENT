// node modelos.mjs — fotografa os 23 modelos no overlay real e monta a galeria do manual (entre as marcas MODELOS).
import { chromium } from 'playwright';
import ffmpeg from 'ffmpeg-static';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { subirApp } from './app.mjs';

const AQUI = fileURLToPath(new URL('.', import.meta.url)), ajuda = join(AQUI, '../../public/ajuda'), tmp = join(AQUI, 'saida-ensaio/modelos');
mkdirSync(tmp, { recursive: true }); mkdirSync(join(ajuda, 'img/modelos'), { recursive: true });
const p1 = { name: 'Helena Duarte', role: 'Testemunho', photo: '/uploads/helena.png' };
const especial = {
  verse: { name: 'O Senhor é o meu pastor; nada me faltará.', role: 'Salmos 23:1', scale: 0.8 },
  subscribe: { name: 'Igreja Exemplo', role: 'Inscreva-se no canal', photo: '/uploads/logo.png' },
  instagram: { name: '@igrejaexemplo', role: 'Siga no Instagram', photo: '/uploads/logo.png' },
};
const app = await subirApp('modelos'), n = await chromium.launch();
const p = await n.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto(`${app.url}/dock.html`);
// nomes e grupos vêm do próprio painel
const grupos = await p.locator('#template optgroup').evaluateAll((gs) => gs.map((g) => [g.label, [...g.querySelectorAll('option')].map((o) => [o.value, o.textContent])]));
await p.goto(`${app.url}/overlay.html`);
await p.addStyleTag({ content: 'html{background:#2b3150 url(/palco/figuras/culto.png) 0 0/1920px 1080px!important}' });
let html = '';
for (const [grupo, itens] of grupos) {
  html += `\n  <h3>${grupo}</h3>\n  <ul class="modelos">`;
  for (const [id, nome] of itens) {
    await app.api('/api/take', { ...p1, scale: 1, ...especial[id], template: id, autoHide: 0, x: 90, y: 90 });
    await p.waitForTimeout(2300);
    const png = join(tmp, `${id}.png`);
    await p.screenshot({ path: png, clip: { x: 0, y: 720, width: 900, height: 360 } });
    const r = spawnSync(ffmpeg, ['-loglevel', 'error', '-y', '-i', png, '-vf', 'scale=600:-1', '-q:v', '4', '-update', '1', join(ajuda, 'img/modelos', `${id}.jpg`)], { encoding: 'utf8' });
    if (r.status !== 0) throw new Error(r.stderr);
    html += `\n    <li><img src="img/modelos/${id}.jpg" width="600" height="240" alt="" loading="lazy">${nome}</li>`;
  }
  html += '\n  </ul>';
}
await n.close(); await app.desligar();
const manual = join(ajuda, 'manual.html');
writeFileSync(manual, readFileSync(manual, 'utf8').replace(/<!--MODELOS-->(?:[\s\S]*<!--\/MODELOS-->)?/, () => `<!--MODELOS-->${html}\n  <!--/MODELOS-->`));
console.log('galeria pronta');
process.exit(0);
