#!/usr/bin/env node
/**
 * Monta o deck do culto no Macro Deck 3 (perfil padrão, pasta Home), pensado para tablet na horizontal:
 *
 *   linha 1: PRINCIPAL · PALCO · GIMBAL 1 · GIMBAL 2 · GIMBAL 3 · PTZ · PROJEÇÃO   (troca de cena no OBS)
 *   linha 2: (vazia — separa os grupos)
 *   linha 3: LOUVOR · ORADOR · MENSAGEM · YOUTUBE · INSTAGRAM · LIVRE   (lower thirds; somem sozinhos pelo auto-hide)
 *            · OFERTAS   (cena do OBS com o QR code de dízimos e ofertas)
 *
 * Todos os botões fazem POST no servidor Lower Thirds (http://localhost:3000),
 * ex.: slot 1 → http://localhost:3000/api/take/slot/1 … slot 6 → /api/take/slot/6.
 *
 * Antes:
 *   1. Importe no Macro Deck os PNG de macro-deck/icones/png/com-texto (Ícones → importar).
 *   2. FECHE o Macro Deck (bandeja → Sair): ele regrava o perfil ao sair.
 * Depois rode:  node macro-deck/criar-deck.js   e abra o Macro Deck de novo.
 *
 * Os widgets que já estão na pasta Home são substituídos; o perfil anterior fica em <id>.json.antes-deck-culto.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MD = path.join(process.env.APPDATA || '', 'MacroDeck', 'data');
const SERVER = process.env.LT_SERVER || 'http://localhost:3000';

const COLUMNS = 7;
const ROWS = 3;
const BACKGROUND = '#0b0d13';

const scene = (name) => ({ path: '/api/obs/scene', query: { name } });
const BUTTONS = [
  // Linha 1 — cenas do OBS (o nome tem que ser igual ao da cena no OBS)
  { x: 0, y: 0, icon: '01-cam-principal-dslr', ...scene('Câmera Fixa') },
  { x: 1, y: 0, icon: '02-cam-palco-iphone', ...scene('Câmera Palco') },
  { x: 2, y: 0, icon: '03-cam-gimbal-1', ...scene('Gimbal 1') },
  { x: 3, y: 0, icon: '04-cam-gimbal-2', ...scene('Gimbal 2') },
  { x: 4, y: 0, icon: '05-cam-gimbal-3', ...scene('Gimbal 3') },
  { x: 5, y: 0, icon: '06-cam-ptz', ...scene('PTZ') },
  { x: 6, y: 0, icon: '07-projecao-holyrics', ...scene('Projeção Holyrics') },
  // Linha 3 — lower thirds (slots 1–6 do "Configurar culto")
  { x: 0, y: 2, icon: '11-lt-ministro-louvor', path: '/api/take/slot/1' },
  { x: 1, y: 2, icon: '12-lt-orador', path: '/api/take/slot/2' },
  { x: 2, y: 2, icon: '13-lt-mensagem', path: '/api/take/slot/3' },
  { x: 3, y: 2, icon: '14-lt-youtube', path: '/api/take/slot/4' },
  { x: 4, y: 2, icon: '15-lt-instagram', path: '/api/take/slot/5' },
  { x: 5, y: 2, icon: '16-lt-livre', path: '/api/take/slot/6' },
  // Último botão da linha 3 — cena do QR code de ofertas e dízimos
  { x: 6, y: 2, icon: '08-ofertas-qrcode', ...scene('Ofertas e Dízimos') },
];

function fail(message) {
  console.error(`\n[erro] ${message}\n`);
  process.exit(1);
}

/** id do ícone importado, pelo nome do arquivo (procura em todos os pacotes de ícones). */
function loadIconIds() {
  const dir = path.join(MD, 'icons', 'packs');
  const ids = new Map();
  for (const pack of fs.readdirSync(dir)) {
    const file = path.join(dir, pack, 'pack.json');
    if (!fs.existsSync(file)) continue;
    for (const icon of JSON.parse(fs.readFileSync(file, 'utf8')).icons || []) {
      const base = path.parse(icon.originalFileName || icon.name || '').name;
      if (icon.state === 'Ready' && base) ids.set(base, icon.id);
    }
  }
  return ids;
}

function httpAction(template, button) {
  const action = structuredClone(template.action);
  action.id = crypto.randomUUID();
  const values = {
    method: 'POST',
    url: SERVER + button.path,
    query: button.query || {},
    bodyType: 'none',
    timeout: 3000,          // operação ao vivo: falha rápido em vez de travar 30 s
  };
  for (const p of action.parameters) if (p.name in values) p.value = values[p.name];
  return action;
}

function widget(template, button, iconId) {
  const flows = [{ ...template.trigger, children: [httpAction(template, button)] }];
  const data = {
    label: '',
    flows: JSON.stringify(flows),
    ...template.buttonDefaults,
    icon: { type: 'icon-pack', reference: iconId },
  };
  return {
    id: crypto.randomUUID(),
    type: 'ActionButton',
    positionX: button.x,
    positionY: button.y,
    width: 1,
    height: 1,
    data: JSON.stringify(data),
    isPinned: false,
  };
}

function main() {
  const template = JSON.parse(fs.readFileSync(path.join(HERE, 'http-action-template.json'), 'utf8'));
  const profilesDir = path.join(MD, 'profiles');
  const profileFile = fs.readdirSync(profilesDir)
    .filter((f) => /^[0-9a-f-]{36}\.json$/i.test(f))   // só "<id>.json" (ignora backups)
    .map((f) => path.join(profilesDir, f))
    .find((f) => JSON.parse(fs.readFileSync(f, 'utf8')).folders?.some((d) => d.isDefault));
  if (!profileFile) fail(`Nenhum perfil encontrado em ${profilesDir}.`);

  const iconIds = loadIconIds();
  const missing = BUTTONS.filter((b) => !iconIds.has(b.icon)).map((b) => `${b.icon}.png`);
  if (missing.length) fail(`Importe no Macro Deck estes ícones (macro-deck/icones/png/com-texto):\n  ${missing.join('\n  ')}`);

  const profile = JSON.parse(fs.readFileSync(profileFile, 'utf8'));
  const home = profile.folders.find((f) => f.isDefault) || profile.folders[0];
  fs.copyFileSync(profileFile, `${profileFile}.antes-deck-culto`);

  profile.defaultColumns = COLUMNS;
  profile.defaultRows = ROWS;
  profile.defaultBackgroundColor = BACKGROUND;
  home.backgroundColor = BACKGROUND;
  home.widgets = BUTTONS.map((b) => widget(template, b, iconIds.get(b.icon)));

  fs.writeFileSync(profileFile, JSON.stringify(profile, null, 2));
  console.log(`Deck criado: ${home.widgets.length} botões em "${profile.name}" → ${home.name} (${COLUMNS}×${ROWS}).`);
}

main();
