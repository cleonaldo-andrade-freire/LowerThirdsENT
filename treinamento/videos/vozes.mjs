// node vozes.mjs — gera antes todas as narrações que faltam (a gravação só usa as prontas)
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { narrar } from './motor.mjs';
const falas = [];
for (const f of readdirSync(new URL('./roteiros', import.meta.url))) { const { default: r } = await import(`./roteiros/${f}`); falas.push(r.abertura, ...r.cenas.map((c) => c.fala), r.fechamento); }
const v = await narrar(falas, fileURLToPath(new URL('./saida', import.meta.url)));
console.log(`${v.length} falas, ${Math.round(v.reduce((s, x) => s + x.dur, 0))} s; mais curta ${Math.min(...v.map((x) => x.dur))} s`);
process.exit(0);
