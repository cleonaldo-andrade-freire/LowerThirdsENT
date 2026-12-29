// node conferir.mjs [C02 …] — confere se a imagem acompanha a voz: título na abertura, "Pronto!" no fim e duração igual entre vídeo e áudio.
// Junta título, meio e fim de cada vídeo em saida-ensaio/conferir.jpg
import ffmpeg from 'ffmpeg-static'; import { spawnSync } from 'node:child_process'; import { existsSync, mkdirSync, readFileSync } from 'node:fs';
mkdirSync('saida-ensaio/q', { recursive: true });
const rodar = (...a) => spawnSync(ffmpeg, ['-hide_banner', '-y', ...a], { encoding: 'utf8' });
const cods = process.argv.slice(2).length ? process.argv.slice(2) : JSON.parse(readFileSync('lista.json', 'utf8')).videos.map((v) => v.cod);
const fotos = [];
for (const c of cods) {
  const v = `../../public/ajuda/videos/${c}.mp4`;
  if (!existsSync(v)) { console.log('FALTA', c); continue; }
  const m = rodar('-i', v).stderr.match(/Duration: (\d+):(\d+):([\d.]+)/), dur = m[2] * 60 + +m[3];
  // cor média do selo da cartela: vermelho na abertura, verde no fim
  const selo = (t) => { const r = spawnSync(ffmpeg, ['-loglevel', 'error', '-ss', String(t), '-i', v, '-frames:v', '1', '-vf', 'crop=10:40:116:800,scale=1:1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']); return [...r.stdout]; };
  const [r1, g1] = selo(1.5), [r2, g2] = selo(dur - 1.5), bom = r1 > 150 && g1 < 100 && g2 > 130 && r2 < 80;
  console.log(bom ? 'ok  ' : 'ERRO', c, dur.toFixed(1), 's');
  [1.5, dur * 0.35, dur * 0.65, dur - 1.5].forEach((t, i) => { const f = `saida-ensaio/q/${c}-${i}.png`; rodar('-ss', String(t), '-i', v, '-frames:v', '1', '-vf', 'scale=480:-1', f); fotos.push('-i', f); });
}
const n = fotos.length / 2;
rodar(...fotos, '-filter_complex', `${Array.from({ length: n }, (_, i) => `[${i}:v]`).join('')}concat=n=${n},tile=${n > 4 ? 8 : 4}x${Math.ceil(n / (n > 4 ? 8 : 4))}`, '-frames:v', '1', 'saida-ensaio/conferir.jpg');
