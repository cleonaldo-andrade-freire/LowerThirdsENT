// node gravar.mjs D02 [ensaio]  — ensaio: sem voz nem vídeo, só uma foto por cena
import { gravar } from './motor.mjs';
import { fileURLToPath } from 'node:url';
const [codigo, modo = 'gravar'] = process.argv.slice(2);
const { default: roteiro } = await import(`./roteiros/${codigo}.mjs`);
console.log(await gravar(roteiro, { modo, pastaSaida: fileURLToPath(new URL(modo === 'ensaio' ? './saida-ensaio' : './saida', import.meta.url)) }));
process.exit(0);
