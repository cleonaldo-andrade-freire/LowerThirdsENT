// node lote.mjs ensaio|gravar P01 P02 … — vários roteiros, ensaio 6 por vez, gravação 2 (com mais, a imagem perde fluidez); sem códigos, faz todos
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const AQUI = fileURLToPath(new URL('.', import.meta.url));
const [modo = 'ensaio', ...pedidos] = process.argv.slice(2);
const fila = pedidos.length ? pedidos : readdirSync(`${AQUI}/roteiros`).map((f) => f.replace('.mjs', ''));
const ruins = [];
const um = (c) => new Promise((ok) => {
  let s = ''; const f = spawn(process.execPath, ['gravar.mjs', c, modo], { cwd: AQUI });
  f.stdout.on('data', (d) => (s += d)); f.stderr.on('data', (d) => (s += d));
  f.on('close', (cod) => { const bom = !cod && /problemas: \[\]/.test(s); if (!bom) ruins.push(c); console.log(bom ? 'ok  ' : 'ERRO', c, bom ? (s.match(/duracao: ([\d.]+)/)?.[1] ?? '') : s.slice(0, 900)); ok(); });
});
await Promise.all(Array.from({ length: modo === 'ensaio' ? 6 : 2 }).map(async () => { while (fila.length) await um(fila.shift()); }));
console.log(ruins.length ? `com erro: ${ruins.join(' ')}` : 'tudo certo');
process.exit(ruins.length ? 1 : 0);
