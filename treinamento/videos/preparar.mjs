// Depois de gravar: faz a capa de cada vídeo, escreve a duração real em lista.json, atualiza a lista do portal (public/ajuda/index.html)
// e copia para o manual as telas do último ensaio. Não envia nada.
// Uso: node preparar.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ffmpeg from 'ffmpeg-static';

const AQUI = fileURLToPath(new URL('.', import.meta.url));
const ajuda = join(AQUI, '../../public/ajuda');
const lista = join(AQUI, 'lista.json');
const portal = join(ajuda, 'index.html');
for (const d of ['capas', 'img']) mkdirSync(join(ajuda, d), { recursive: true });
const rodar = (...a) => { const r = spawnSync(ffmpeg, ['-loglevel', 'error', '-y', ...a], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(r.stderr); };

// segundo que melhor resume cada vídeo (sem isto, o do meio)
const QUADRO = {};
let texto = readFileSync(lista, 'utf8');
const faltam = [];
for (const { cod } of JSON.parse(texto).videos) {
  const video = join(ajuda, 'videos', `${cod}.mp4`);
  if (!existsSync(video)) { faltam.push(cod); continue; }
  const info = spawnSync(ffmpeg, ['-i', video], { encoding: 'utf8' }).stderr.match(/Duration: (\d+):(\d+):([\d.]+)/);
  if (!info) throw new Error(`${cod}: vídeo ilegível`);
  const total = info[1] * 3600 + info[2] * 60 + Number(info[3]);
  rodar('-ss', String(QUADRO[cod] ?? total / 2), '-i', video, '-frames:v', '1', '-vf', 'crop=1800:1012:60:100,scale=800:-2', '-q:v', '4', '-update', '1', join(ajuda, 'capas', `${cod}.jpg`));
  const seg = Math.floor(total); // como o player mostra
  const dur = `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}`;
  texto = texto.replace(new RegExp(`("cod":"${cod}".*?"dur":")[^"]*`), `$1${dur}`);
  console.log(cod, dur);
}
writeFileSync(lista, texto);
const html = readFileSync(portal, 'utf8');
writeFileSync(portal, html.replace(/(<script type="application\/json" id="dados">)[\s\S]*?(<\/script>)/, (_, a, b) => `${a}${JSON.stringify(JSON.parse(texto))}${b}`));

// telas do manual: [arquivo, vídeo, cena do ensaio, recorte]
const PAINEL = '590:910:1270:110', LARGO = '890:910:970:110', TUDO = '1800:914:60:106';
for (const [nome, cod, cena, corte] of [
  ['painel', 'P03', 2, TUDO], ['culto', 'C01', 7, LARGO], ['criar', 'C02', 5, LARGO], ['posicao', 'C04', 7, '1800:776:60:110'], ['tablet', 'V03', 1, '1160:652:60:110'],
]) {
  const foto = join(AQUI, 'saida-ensaio', cod, `cena-${String(cena).padStart(2, '0')}.png`);
  if (existsSync(foto)) rodar('-i', foto, '-vf', `crop=${corte}`, '-q:v', '3', '-update', '1', join(ajuda, 'img', `${nome}.jpg`));
}
console.log(faltam.length ? `FALTAM: ${faltam.join(' ')}` : 'todos os vídeos prontos');
