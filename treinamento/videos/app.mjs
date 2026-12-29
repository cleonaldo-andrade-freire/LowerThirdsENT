// Sobe uma cópia isolada do app (outra pasta, outra porta) com pessoas fictícias.
// O presets.json, as fotos e o servidor da porta 3000 não são tocados.
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = fileURLToPath(new URL('.', import.meta.url));
const RAIZ = join(AQUI, '../..');
export const figura = (n) => join(AQUI, 'figuras', `${n}.png`);

const base = { x: 110, y: 70, scale: 1 };
const foto = (n) => `/uploads/${n}.png`;
export const PESSOAS = [
  { name: 'Rafael Monteiro', role: 'Ministro de Louvor', photo: foto('rafael'), template: 'spotlight', autoHide: 6 },
  { name: 'Marcos Teixeira', role: 'Orador', photo: foto('marcos'), template: 'spotlight', autoHide: 6 },
  { name: 'A casa sobre a rocha', role: 'Mensagem', photo: '', template: 'modern', autoHide: 6 },
  { name: 'Igreja Exemplo', role: 'Inscreva-se no canal', photo: foto('logo'), template: 'subscribe', autoHide: 8 },
  { name: '@igrejaexemplo', role: 'Siga no Instagram', photo: foto('logo'), template: 'instagram', autoHide: 8 },
  { name: 'Helena Duarte', role: 'Testemunho', photo: foto('helena'), template: 'worship', autoHide: 0 },
].map((p, i) => ({ id: `treino-${String(i + 1).padStart(3, '0')}`, ...base, ...p }));

const portaLivre = () => new Promise((ok, erro) => {
  const s = createServer().once('error', erro);
  s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => ok(port)); });
});

export async function subirApp(codigo, presets = PESSOAS) {
  const pasta = join(AQUI, 'saida', 'apps', codigo);
  rmSync(pasta, { recursive: true, force: true });
  mkdirSync(join(pasta, 'uploads'), { recursive: true });
  for (const f of ['server.js', 'obs-bridge.js', 'package.json']) cpSync(join(RAIZ, f), join(pasta, f));
  for (const f of ['dock.html', 'overlay.html']) cpSync(join(RAIZ, 'public', f), join(pasta, 'public', f));
  for (const n of ['rafael', 'marcos', 'helena', 'lucas', 'logo']) cpSync(figura(n), join(pasta, 'uploads', `${n}.png`));
  // o palco da gravação é servido pelo próprio app, para poder falar com o WebSocket dele
  cpSync(join(AQUI, 'palco.html'), join(pasta, 'public', 'palco.html'));
  cpSync(join(RAIZ, 'public', 'ajuda', 'fontes'), join(pasta, 'public', 'palco', 'fontes'), { recursive: true });
  cpSync(join(AQUI, 'figuras'), join(pasta, 'public', 'palco', 'figuras'), { recursive: true });
  cpSync(join(RAIZ, 'macro-deck', 'icones', 'png', 'com-texto'), join(pasta, 'public', 'palco', 'icones'), { recursive: true });
  // endereço sem ninguém ouvindo: a gravação nunca troca cena num OBS de verdade
  writeFileSync(join(pasta, 'obs-config.json'), '{"url":"ws://127.0.0.1:9","password":""}');
  writeFileSync(join(pasta, 'presets.json'), JSON.stringify(presets, null, 2));

  const porta = await portaLivre();
  const url = `http://127.0.0.1:${porta}`;
  let processo = null;
  const ligar = async () => {
    processo = spawn(process.execPath, ['server.js'], { cwd: pasta, env: { ...process.env, PORT: String(porta), HOST: '127.0.0.1' }, stdio: 'ignore' });
    for (let i = 0; i < 80; i++) {
      if (await fetch(`${url}/api/state`).then((r) => r.ok, () => false)) return;
      await new Promise((r) => setTimeout(r, 100));
    }
    throw new Error('o app não subiu');
  };
  const desligar = () => new Promise((ok) => {
    if (!processo || processo.exitCode !== null) return ok();
    processo.once('exit', ok);
    processo.kill();
    processo = null;
  });
  await ligar();
  const api = async (caminho, corpo) => {
    const r = await fetch(url + caminho, { method: 'POST', headers: { 'Content-Type': 'application/json', Connection: 'close' }, body: JSON.stringify(corpo ?? {}) });
    if (!r.ok) throw new Error(`${caminho}: ${await r.text()}`);
    return r.json();
  };
  return { url, api, ligar, desligar };
}
