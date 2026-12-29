// node figuras.mjs — desenha as imagens fictícias dos vídeos (retratos, logo e fundo do culto)
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const PASTA = fileURLToPath(new URL('./figuras', import.meta.url));
mkdirSync(PASTA, { recursive: true });
const n = await chromium.launch();
const foto = async (nome, w, h, svg) => {
  const p = await n.newPage({ viewport: { width: w, height: h } });
  await p.setContent(`<body style="margin:0">${svg}`);
  await p.screenshot({ path: `${PASTA}/${nome}.png` });
};

/** Retrato: fundo, pele, cabelo (atrás/frente), roupa e extras. */
const retrato = ({ fundo, pele, sombra, roupa, atras = '', frente, extra = '' }) => `<svg viewBox="0 0 400 400" width="400" height="400">
<rect width="400" height="400" fill="${fundo}"/>${atras}
<path d="M50 400c0-72 62-106 150-106s150 34 150 106z" fill="${roupa}"/>
<path d="M165 235h70v62q-35 32-70 0z" fill="${sombra}"/>
<ellipse cx="200" cy="185" rx="70" ry="82" fill="${pele}"/>
<ellipse cx="129" cy="190" rx="12" ry="18" fill="${pele}"/><ellipse cx="271" cy="190" rx="12" ry="18" fill="${pele}"/>
${frente}
<circle cx="174" cy="188" r="7" fill="#1e1512"/><circle cx="226" cy="188" r="7" fill="#1e1512"/>
<path d="M160 168q14-9 28-1M212 167q14-8 28 1" stroke="#2a1a14" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M200 192q-8 20 3 23" stroke="${sombra}" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M174 230q26 22 52 0" stroke="#8a3a35" stroke-width="7" fill="none" stroke-linecap="round"/>${extra}</svg>`;

const terno = (gravata) => `<path d="M165 296l35 46 35-46 14 8-49 96-49-96z" fill="#fff"/><path d="M191 338h18l8 62h-34z" fill="${gravata}"/>`;
await foto('rafael', 400, 400, retrato({ fundo: '#2d5f8a', pele: '#c98f68', sombra: '#ab7350', roupa: '#222a38',
  frente: '<path d="M126 180c-6-70 34-100 78-100s78 30 70 100c-8-28-18-42-34-50-30 12-66 12-88 2-14 10-22 26-26 48z" fill="#251a16"/><path d="M136 205c6 50 34 66 64 66s58-16 64-66c-10 22-24 14-64 14s-54 8-64-14z" fill="#251a16"/>',
  extra: '<path d="M172 232q28 14 56 0" stroke="#d98a80" stroke-width="7" fill="none" stroke-linecap="round"/>' }));
await foto('marcos', 400, 400, retrato({ fundo: '#7a5a34', pele: '#8a5a3c', sombra: '#6f4630', roupa: '#1d2433',
  frente: '<path d="M128 172c-4-62 32-88 72-88s76 26 72 88c-10-30-24-44-72-44s-62 14-72 44z" fill="#4b4b4f"/>',
  extra: `${terno('#a02733')}<g fill="none" stroke="#15161a" stroke-width="6"><rect x="150" y="172" width="44" height="34" rx="10"/><rect x="206" y="172" width="44" height="34" rx="10"/><path d="M194 184h12"/></g>` }));
await foto('helena', 400, 400, retrato({ fundo: '#2f7466', pele: '#e0ac86', sombra: '#c48c66', roupa: '#e9e2d3',
  atras: '<path d="M108 330V180c0-70 44-104 92-104s92 34 92 104v150z" fill="#6b3a22"/>',
  frente: '<path d="M126 190c-4-70 34-102 76-102 46 0 80 32 72 102-22-12-46-34-58-56-18 30-52 48-90 56z" fill="#6b3a22"/>' }));
await foto('lucas', 400, 400, retrato({ fundo: '#8a4b2d', pele: '#e7bb98', sombra: '#cf9b77', roupa: '#3a5a40',
  frente: '<path d="M126 176c-10-62 26-100 82-98 50 2 76 40 66 98-6-20-16-34-30-42-40 6-70-2-92-14-10 12-20 32-26 56z" fill="#a8672c"/>' }));
await foto('logo', 400, 400, `<svg viewBox="0 0 400 400" width="400" height="400"><rect width="400" height="400" fill="#14324f"/><path d="M200 70l118 106v154H82V176z" fill="none" stroke="#f4c95d" stroke-width="18" stroke-linejoin="round"/><path d="M200 150v130M156 196h88" stroke="#fff" stroke-width="20" stroke-linecap="round"/></svg>`);

// Fundo do culto (o que a câmera mostraria): palco com luzes e uma pessoa ao púlpito.
const raio = (x, x2, cor, o) => `<path d="M${x} 0h40L${x2 + 330} 860H${x2}z" fill="${cor}" opacity="${o}"/>`;
const cabecas = Array.from({ length: 26 }, (_, i) => { const x = i * 78 - 10, y = 1012 + ((i * 37) % 40); return `<circle cx="${x}" cy="${y}" r="34"/><path d="M${x - 62} 1090q62-76 124 0z"/>`; }).join('');
await foto('culto', 1920, 1080, `<svg viewBox="0 0 1920 1080" width="1920" height="1080"><defs>
<linearGradient id="a" x2="0" y2="1"><stop stop-color="#1b2340"/><stop offset=".72" stop-color="#3b3360"/><stop offset="1" stop-color="#181526"/></linearGradient>
<radialGradient id="b" cx=".62" cy=".42" r=".5"><stop stop-color="#ffd9a0" stop-opacity=".6"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient>
<linearGradient id="r" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="m"><rect width="1920" height="860" fill="url(#r)"/></mask><filter id="d"><feGaussianBlur stdDeviation="9"/></filter></defs>
<rect width="1920" height="1080" fill="url(#a)"/>
<g fill="#0f1220" opacity=".55">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${i * 250 - 20}" y="150" width="180" height="640" rx="6"/>`).join('')}</g>
<rect width="1920" height="1080" fill="url(#b)"/>
<g mask="url(#m)" filter="url(#d)">${raio(260, 40, '#7aa7ff', 0.4)}${raio(640, 560, '#c79bff', 0.34)}${raio(1180, 1000, '#ffd28a', 0.42)}${raio(1620, 1500, '#7aa7ff', 0.36)}</g>
<rect y="58" width="1920" height="16" fill="#0a0c14"/><rect y="96" width="1920" height="8" fill="#0a0c14"/>${[260, 640, 1180, 1620].map((x) => `<path d="M${x - 16} 84h72l-12 58h-48z" fill="#0a0c14"/>`).join('')}
<path d="M0 850h1920v230H0z" fill="#120f1d"/><path d="M0 850h1920" stroke="#7a6a9c" stroke-width="4"/>
<path d="M1040 560c0-60 50-92 120-92s120 32 120 92v290h-240z" fill="#232a3b"/><path d="M1132 470l28 50 28-50 10 6-38 90-38-90z" fill="#fff"/><path d="M1153 520h14l8 90h-30z" fill="#a02733"/>
<rect x="1138" y="420" width="44" height="62" rx="16" fill="#7a4c33"/><ellipse cx="1160" cy="374" rx="52" ry="64" fill="#8a5a3c"/><path d="M1107 366c-4-52 24-72 53-72s57 20 53 72c-8-26-18-36-53-36s-45 10-53 36z" fill="#4b4b4f"/>
<path d="M1046 590l-70 92 74 20 40-60z" fill="#232a3b"/><circle cx="982" cy="690" r="22" fill="#8a5a3c"/><path d="M1274 590l64 100-74 16-34-60z" fill="#232a3b"/><circle cx="1330" cy="694" r="22" fill="#8a5a3c"/>
<path d="M960 700h400l-26 170H986z" fill="#4c3524"/><path d="M944 682h432v26H944z" fill="#6b4a31"/><path d="M1160 742v80M1130 770h60" stroke="#d9b36a" stroke-width="10"/>
<g fill="#08070d">${cabecas}</g></svg>`);
await n.close();
