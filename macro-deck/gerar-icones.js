#!/usr/bin/env node
/**
 * Gera os ícones dos botões do Macro Deck (câmeras, projeção e lower thirds).
 *
 *   node macro-deck/gerar-icones.js
 *
 * Saída (512×512):
 *   macro-deck/icones/svg/<variante>/*.svg   — fonte vetorial
 *   macro-deck/icones/png/<variante>/*.png   — para importar no Macro Deck
 *
 * Variantes:
 *   com-texto  — ícone + nome (use com o rótulo do botão vazio)
 *   sem-texto  — só o ícone, maior (use com o rótulo do próprio Macro Deck)
 *   ao-vivo    — com-texto + moldura vermelha "AO VIVO"/"NO AR" (estado ativo do botão)
 *
 * O PNG é renderizado pelo Microsoft Edge (ou Chrome) em modo headless; nada precisa ser instalado.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const SIZE = 512;
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'icones');

/* ---------------------------------------------------------------- Paleta */
// Cada função tem a sua cor (para o operador decorar); as cores se repetem entre os grupos,
// e a etiqueta do canto (CAM / TELA / LT) diz de que grupo é o botão.
const C = {
  azul: '#3b82f6',
  turquesa: '#14b8a6',
  verde: '#22c55e',
  amarelo: '#eab308',
  laranja: '#f97316',
  rosa: '#ec4899',
  violeta: '#a78bfa',
  ouro: '#fbbf24',
  ceu: '#38bdf8',
  esmeralda: '#34d399',
  prata: '#e2e8f0',
  youtube: '#ff3040',
  instagram: '#e1306c',
};

/* ---------------------------------------------------- Glifos (grade 24×24)
 * Desenhados em traço (stroke = currentColor) com detalhes em "accent".
 * {A} = cor de destaque do botão.
 */
const GLYPHS = {
  dslr: (A) => `
    <rect x="2" y="7.6" width="20" height="12.6" rx="2.4"/>
    <path d="M7.4 7.6 9.1 4.8h5.8l1.7 2.8"/>
    <circle cx="12" cy="13.9" r="4.4"/>
    <circle cx="12" cy="13.9" r="1.9" fill="${A}" stroke="none"/>
    <circle cx="18.6" cy="10.6" r=".9" fill="${A}" stroke="none"/>
    <path d="M3.8 5.6h2.4"/>`,

  iphone: (A) => `
    <rect x="7.2" y="1.6" width="9.6" height="16.2" rx="2.4"/>
    <rect x="8.7" y="3.1" width="4.6" height="4.6" rx="1.3" stroke-width="1.2"/>
    <circle cx="10.1" cy="4.5" r=".8" fill="${A}" stroke="none"/>
    <circle cx="10.1" cy="6.3" r=".8" fill="${A}" stroke="none"/>
    <circle cx="11.9" cy="5.4" r=".8" fill="${A}" stroke="none"/>
    <path d="M12 17.8v2.4M12 20.2 8.4 22.6M12 20.2l3.6 2.4"/>`,

  gimbal: (A) => `
    <rect x="4.2" y="2.6" width="11.4" height="6.8" rx="1.5"/>
    <circle cx="9.9" cy="6" r="1.9" fill="${A}" stroke="none"/>
    <path d="M15.6 6h2.2"/>
    <circle cx="19.1" cy="6" r="1.3"/>
    <path d="M19.1 7.3v3.9h-5.6"/>
    <circle cx="12" cy="11.2" r="1.5"/>
    <rect x="10.1" y="12.7" width="3.8" height="9.6" rx="1.7"/>
    <circle cx="12" cy="15.8" r=".8" fill="${A}" stroke="none"/>`,

  ptz: (A) => `
    <path d="M4.6 4.6C8.6 1.9 15.4 1.9 19.4 4.6"/>
    <path d="M4.6 4.6 5 2.6M4.6 4.6l2 .3M19.4 4.6 19 2.6M19.4 4.6l-2 .3"/>
    <rect x="7.6" y="7" width="8.8" height="8.8" rx="2.6"/>
    <circle cx="12" cy="11.4" r="2.4" fill="${A}" stroke="none"/>
    <path d="M6.2 9.2v8.3M17.8 9.2v8.3M6.2 17.5h11.6"/>
    <rect x="5" y="19.6" width="14" height="2.6" rx="1.1"/>
    <path d="M12 17.5v2.1"/>`,

  projecao: (A) => `
    <rect x="2.4" y="2.8" width="19.2" height="13" rx="1.4"/>
    <path d="M6.4 7.2h11.2M7.8 10.1h8.4M9.4 13h5.2" stroke="${A}"/>
    <path d="M12 15.8v4.2M12 20 8 22.2M12 20l4 2.2"/>`,

  qrcode: (A) => `
    <rect x="3" y="3" width="6.4" height="6.4" rx="1.2"/>
    <rect x="14.6" y="3" width="6.4" height="6.4" rx="1.2"/>
    <rect x="3" y="14.6" width="6.4" height="6.4" rx="1.2"/>
    <g stroke="none" fill="${A}">
      <rect x="5.1" y="5.1" width="2.2" height="2.2" rx=".4"/>
      <rect x="16.7" y="5.1" width="2.2" height="2.2" rx=".4"/>
      <rect x="5.1" y="16.7" width="2.2" height="2.2" rx=".4"/>
    </g>
    <g stroke="none" fill="#fff">
      <rect x="11" y="3" width="2" height="2" rx=".3"/><rect x="11" y="7.2" width="2" height="2" rx=".3"/>
      <rect x="3" y="11" width="2" height="2" rx=".3"/><rect x="7.2" y="11" width="2" height="2" rx=".3"/>
      <rect x="11" y="11" width="2" height="2" rx=".3"/><rect x="15" y="11" width="2" height="2" rx=".3"/>
      <rect x="19" y="11" width="2" height="2" rx=".3"/><rect x="11" y="15" width="2" height="2" rx=".3"/>
      <rect x="15" y="15" width="2" height="2" rx=".3"/><rect x="19" y="15" width="2" height="2" rx=".3"/>
      <rect x="11" y="19" width="2" height="2" rx=".3"/><rect x="15" y="19" width="2" height="2" rx=".3"/>
    </g>
    <rect x="19" y="19" width="2" height="2" rx=".3" stroke="none" fill="${A}"/>`,

  louvor: (A) => `
    <rect x="8.6" y="1.8" width="6.8" height="11.4" rx="3.4"/>
    <path d="M8.6 5.6h2.2M8.6 8.4h2.2M13.2 5.6h2.2M13.2 8.4h2.2" stroke="${A}"/>
    <path d="M5.4 10.6a6.6 6.6 0 0 0 13.2 0"/>
    <path d="M12 17.2v3.4M8.4 21.6h7.2"/>`,

  orador: (A) => `
    <circle cx="12" cy="4.6" r="2.7"/>
    <path d="M6.6 12.2a5.4 5.4 0 0 1 10.8 0"/>
    <path d="M3.6 12.2h16.8l-1.6 2.8H5.2Z"/>
    <path d="M6.6 15 7.8 22.2h8.4L17.4 15"/>
    <path d="M12 16.6v4M10.3 18h3.4" stroke="${A}"/>`,

  mensagem: (A) => `
    <path d="M12 6.4C9.8 4.8 6.4 4.4 2.6 5v14.2c3.8-.6 7.2-.2 9.4 1.4 2.2-1.6 5.6-2 9.4-1.4V5c-3.8-.6-7.2-.2-9.4 1.4Z"/>
    <path d="M12 6.4v14.2"/>
    <path d="M5.3 9h4.2M5.3 11.8h4.2M5.3 14.6h2.8M14.5 9h4.2M14.5 11.8h4.2M14.5 14.6h2.8" stroke="${A}"/>`,

  youtube: () => `
    <rect x="1.6" y="4.6" width="20.8" height="14.8" rx="4.4" fill="${C.youtube}" stroke="none"/>
    <path d="M9.8 8.6 15.6 12l-5.8 3.4Z" fill="#fff" stroke="none"/>`,

  instagram: () => `
    <defs>
      <linearGradient id="ig" x1="3" y1="21" x2="21" y2="3" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#feda75"/><stop offset=".3" stop-color="#fa7e1e"/>
        <stop offset=".55" stop-color="#d62976"/><stop offset=".8" stop-color="#962fbf"/><stop offset="1" stop-color="#4f5bd5"/>
      </linearGradient>
    </defs>
    <g stroke="url(#ig)">
      <rect x="3" y="3" width="18" height="18" rx="5.4"/>
      <circle cx="12" cy="12" r="4.3"/>
    </g>
    <circle cx="17.2" cy="6.8" r="1.2" fill="#d62976" stroke="none"/>`,

  livre: (A) => `
    <path d="M12 2.4v6.8M8.6 5.8h6.8" stroke="${A}"/>
    <rect x="2" y="12.4" width="20" height="8" rx="1.8"/>
    <circle cx="6.4" cy="16.4" r="2" fill="${A}" stroke="none"/>
    <path d="M10.2 15h8.6M10.2 17.8h5.4"/>`,
};

/* --------------------------------------------------------------- Botões */
const BUTTONS = [
  // Câmeras / projeção
  // Grupo geral: câmeras + projeção
  { file: '01-cam-principal-dslr', glyph: 'dslr', accent: C.azul, tag: 'CAM', label: 'PRINCIPAL', sub: 'DSLR · FIXA', live: 'AO VIVO' },
  { file: '02-cam-palco-iphone', glyph: 'iphone', accent: C.turquesa, tag: 'CAM', label: 'PALCO', sub: 'iPHONE', live: 'AO VIVO' },
  { file: '03-cam-gimbal-1', glyph: 'gimbal', accent: C.verde, tag: 'CAM', label: 'GIMBAL 1', sub: 'CÂMERA MÓVEL', badge: '1', live: 'AO VIVO' },
  { file: '04-cam-gimbal-2', glyph: 'gimbal', accent: C.amarelo, tag: 'CAM', label: 'GIMBAL 2', sub: 'CÂMERA MÓVEL', badge: '2', live: 'AO VIVO' },
  { file: '05-cam-gimbal-3', glyph: 'gimbal', accent: C.laranja, tag: 'CAM', label: 'GIMBAL 3', sub: 'CÂMERA MÓVEL', badge: '3', live: 'AO VIVO' },
  { file: '06-cam-ptz', glyph: 'ptz', accent: C.rosa, tag: 'CAM', label: 'PTZ', sub: 'ROBÓTICA', live: 'AO VIVO' },
  { file: '07-projecao-holyrics', glyph: 'projecao', accent: C.violeta, tag: 'TELA', label: 'PROJEÇÃO', sub: 'HOLYRICS', live: 'AO VIVO' },
  { file: '08-ofertas-qrcode', glyph: 'qrcode', accent: C.prata, tag: 'TELA', label: 'OFERTAS', sub: 'DÍZIMOS · QR CODE', live: 'AO VIVO' },
  // Grupo lower thirds (slots 1–6 do "Configurar culto")
  { file: '11-lt-ministro-louvor', glyph: 'louvor', accent: C.ouro, tag: 'LT', label: 'LOUVOR', sub: 'MINISTRO', badge: '1', live: 'NO AR' },
  { file: '12-lt-orador', glyph: 'orador', accent: C.ceu, tag: 'LT', label: 'ORADOR', sub: 'PREGADOR', badge: '2', live: 'NO AR' },
  { file: '13-lt-mensagem', glyph: 'mensagem', accent: C.esmeralda, tag: 'LT', label: 'MENSAGEM', sub: 'TÍTULO', badge: '3', live: 'NO AR' },
  { file: '14-lt-youtube', glyph: 'youtube', accent: C.youtube, tag: 'LT', label: 'YOUTUBE', sub: 'INSCREVA-SE', badge: '4', live: 'NO AR' },
  { file: '15-lt-instagram', glyph: 'instagram', accent: C.instagram, tag: 'LT', label: 'INSTAGRAM', sub: 'SIGA', badge: '5', live: 'NO AR' },
  { file: '16-lt-livre', glyph: 'livre', accent: C.violeta, tag: 'LT', label: 'LIVRE', sub: 'LOWER THIRD', badge: '6', live: 'NO AR' },];

/* -------------------------------------------------------------- Montagem */
const FONT = "'Segoe UI', 'Segoe UI Variable Display', Arial, sans-serif";
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Ajusta o texto à largura máxima (estimativa conservadora por caractere). */
function fitText(text, fontSize, maxWidth, ratio = 0.66) {
  const est = text.length * fontSize * ratio;
  return est > maxWidth ? ` textLength="${maxWidth}" lengthAdjust="spacingAndGlyphs"` : '';
}

function glyph(b, cx, cy, size) {
  const k = size / 24;
  return `<g transform="translate(${cx - size / 2} ${cy - size / 2}) scale(${k})"
      fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    ${GLYPHS[b.glyph](b.accent)}
  </g>`;
}

function svg(b, variant) {
  const withText = variant !== 'sem-texto';
  const live = variant === 'ao-vivo';
  const A = b.accent;
  const cy = withText ? 200 : 246;
  const gSize = withText ? 228 : 300;

  const parts = [];
  parts.push(`<defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1c2030"/><stop offset="1" stop-color="#0b0d13"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="${(cy / SIZE) * 100}%" r="48%">
      <stop offset="0" stop-color="${live ? '#ff2a2a' : A}" stop-opacity="${live ? '.34' : '.42'}"/>
      <stop offset="1" stop-color="${live ? '#ff2a2a' : A}" stop-opacity="0"/>
    </radialGradient>
  </defs>`);
  parts.push(`<rect width="${SIZE}" height="${SIZE}" fill="url(#bg)"/>`);
  parts.push(`<rect width="${SIZE}" height="${SIZE}" fill="url(#glow)"/>`);

  // Base de luz sob o ícone
  parts.push(`<ellipse cx="256" cy="${cy + gSize / 2 + 14}" rx="${gSize * 0.42}" ry="10" fill="#000" opacity=".35"/>`);
  parts.push(glyph(b, 256, cy, gSize));

  if (withText) {
    parts.push(`<text x="256" y="408" text-anchor="middle" font-family="${FONT}" font-size="72" font-weight="800"
      letter-spacing="1" fill="#fff"${fitText(b.label, 72, live ? 410 : 452)}>${esc(b.label)}</text>`);
    parts.push(`<text x="256" y="460" text-anchor="middle" font-family="${FONT}" font-size="32" font-weight="600"
      letter-spacing="5" fill="${A}"${fitText(b.sub, 32, 440, 0.78)}>${esc(b.sub)}</text>`);
  }

  if (b.badge) {
    parts.push(`<circle cx="440" cy="72" r="44" fill="${A}"/>`);
    parts.push(`<text x="440" y="90" text-anchor="middle" font-family="${FONT}" font-size="52" font-weight="800" fill="#0b0d13">${esc(b.badge)}</text>`);
  }

  if (live) {
    parts.push(`<rect x="10" y="10" width="${SIZE - 20}" height="${SIZE - 20}" rx="26" fill="none" stroke="#ff2a2a" stroke-width="20"/>`);
    const w = b.live.length * 22 + 74;
    parts.push(`<rect x="34" y="34" width="${w}" height="56" rx="28" fill="#ff2a2a"/>`);
    parts.push(`<circle cx="64" cy="62" r="9" fill="#fff"/>`);
    parts.push(`<text x="84" y="73" font-family="${FONT}" font-size="30" font-weight="800" letter-spacing="2" fill="#fff">${esc(b.live)}</text>`);
  } else {
    // Moldura e faixa na cor da função + etiqueta do grupo
    parts.push(`<rect x="3" y="3" width="${SIZE - 6}" height="${SIZE - 6}" fill="none" stroke="${A}" stroke-opacity=".55" stroke-width="6"/>`);
    parts.push(`<rect x="0" y="0" width="${SIZE}" height="18" fill="${A}"/>`);
    if (b.tag) {
      const w = b.tag.length * 21 + 36;
      parts.push(`<rect x="30" y="40" width="${w}" height="46" rx="10" fill="none" stroke="${A}" stroke-width="4"/>`);
      parts.push(`<text x="${30 + w / 2}" y="73" text-anchor="middle" font-family="${FONT}" font-size="28" font-weight="800" letter-spacing="2" fill="${A}">${esc(b.tag)}</text>`);
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">\n${parts.join('\n')}\n</svg>\n`;
}

/* ------------------------------------------------------------ Renderização */
function findBrowser() {
  const pf = process.env['ProgramFiles'] || 'C:\\Program Files';
  const pf86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
  const candidates = [
    path.join(pf86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    path.join(pf, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    path.join(pf, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    path.join(pf86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
  ];
  return candidates.find((p) => fs.existsSync(p));
}

function render(browser, svgFile, pngFile, profileDir) {
  execFileSync(browser, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${profileDir}`, '--force-device-scale-factor=1',
    `--window-size=${SIZE},${SIZE}`, '--default-background-color=00000000',
    `--screenshot=${pngFile}`, 'file:///' + svgFile.replace(/\\/g, '/'),
  ], { stdio: 'ignore', timeout: 60_000 });
}

function main() {
  const variants = ['com-texto', 'sem-texto', 'ao-vivo'];
  const browser = findBrowser();
  if (!browser) console.warn('Edge/Chrome não encontrado: só os SVGs serão gerados.');
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'md-icons-'));

  try {
    for (const variant of variants) {
      const svgDir = path.join(OUT, 'svg', variant);
      const pngDir = path.join(OUT, 'png', variant);
      fs.mkdirSync(svgDir, { recursive: true });
      fs.mkdirSync(pngDir, { recursive: true });
      for (const b of BUTTONS) {
        const svgFile = path.join(svgDir, `${b.file}.svg`);
        fs.writeFileSync(svgFile, svg(b, variant));
        if (browser) render(browser, svgFile, path.join(pngDir, `${b.file}.png`), profileDir);
        process.stdout.write('.');
      }
    }
  } finally {
    fs.rmSync(profileDir, { recursive: true, force: true });
  }
  console.log(`\n${BUTTONS.length * variants.length} ícones em ${OUT}`);
}

main();
