// Atalhos e esquemas usados por vários roteiros.
export { figura, PESSOAS } from './app.mjs';
export const linha = (d, n) => d.locator('.preset').nth(n - 1);
export const take = (d, n) => linha(d, n).getByRole('button', { name: 'TAKE' });
export const editar = (d, n) => linha(d, n).getByRole('button', { name: `Editar slot #${n}` });
export const aviso = (d, texto) => d.locator('#toast.show', { hasText: texto }).waitFor();
export const card = (d) => d.frameLocator('#pvCanvas iframe').locator('.lt-card');
export const alca = (d) => d.frameLocator('#pvCanvas iframe').locator('.lt-handle');
/** Espera a tarja entrar (ou sair) na tela da transmissão. */
export const noAr = ({ p }, sim = true) => p.waitForFunction((s) => document.getElementById('programa').classList.contains('ar') === s, sim, { timeout: 15000 });

export const NOTA_OBS = '<div class="nota">Esquema. O visual do OBS pode mudar um pouco conforme a versão.</div>';
export const janela = (titulo, corpo, estilo) => `<div class="jan" style="${estilo}"><header><span>${titulo}</span><span>✕</span></header><div class="c">${corpo}</div></div>`;
export const tecla = (t) => `<span class="tec" data-t="${t}">${t}</span>`;
/** Acende (ou apaga) as teclas; se elas estão juntas numa linha do quadro, só as dessa linha. */
export const acender = (p, sim, ...ts) => p.evaluate(([s, l]) => {
  const linhas = [...new Set([...document.querySelectorAll('.tec')].map((e) => e.parentElement))];
  const alvo = linhas.find((d) => l.every((t) => [...d.children].some((e) => e.dataset.t === t))) ?? document;
  alvo.querySelectorAll('.tec').forEach((e) => { if (l.includes(e.dataset.t)) e.classList.toggle('on', s); });
}, [sim, ts]);
