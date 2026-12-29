// node folha.mjs P01 … — junta as fotos do ensaio numa folha só (saida-ensaio/folhas) para conferir
import ffmpeg from 'ffmpeg-static'; import { spawnSync } from 'node:child_process'; import { mkdirSync, readdirSync } from 'node:fs';
mkdirSync('saida-ensaio/folhas', { recursive: true });
for (const c of process.argv.slice(2)) {
  const n = readdirSync(`saida-ensaio/${c}`).filter((f) => /^cena-/.test(f)).length;
  const r = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', `saida-ensaio/${c}/cena-%02d.png`, '-vf', `scale=640:-1,tile=3x${Math.ceil(n / 3)}:padding=8`, '-frames:v', '1', `saida-ensaio/folhas/${c}.jpg`], { encoding: 'utf8' });
  console.log(c, n, r.stderr);
}

