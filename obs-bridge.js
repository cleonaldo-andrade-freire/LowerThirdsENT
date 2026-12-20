/**
 * Ponte com o OBS Studio via obs-websocket v5 (embutido no OBS 28+).
 * Usada para trocar de cena a partir do Macro Deck: POST /api/obs/scene?name=Gimbal%201
 *
 * Configuração (a primeira encontrada vale):
 *   1. obs-config.json na pasta do projeto: { "url": "ws://127.0.0.1:4455", "password": "..." }
 *   2. variáveis de ambiente OBS_WS_URL e OBS_WS_PASSWORD
 *   3. a configuração do próprio OBS em %APPDATA%\obs-studio\plugin_config\obs-websocket\config.json
 *      (só funciona quando o servidor roda com o usuário do Windows, ex.: iniciar.bat)
 */
import { WebSocket } from 'ws';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const CONNECT_TIMEOUT_MS = 3000;
const REQUEST_TIMEOUT_MS = 4000;

export class ObsError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function readJson(file) {
  try { return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null; } catch { return null; }
}

function loadConfig(projectDir) {
  const local = readJson(path.join(projectDir, 'obs-config.json'));
  if (local) return { url: local.url || 'ws://127.0.0.1:4455', password: local.password || '' };
  if (process.env.OBS_WS_URL || process.env.OBS_WS_PASSWORD) {
    return { url: process.env.OBS_WS_URL || 'ws://127.0.0.1:4455', password: process.env.OBS_WS_PASSWORD || '' };
  }
  const appData = process.env.APPDATA;
  const obs = appData && readJson(path.join(appData, 'obs-studio', 'plugin_config', 'obs-websocket', 'config.json'));
  if (obs) {
    return { url: `ws://127.0.0.1:${obs.server_port || 4455}`, password: obs.auth_required ? obs.server_password || '' : '' };
  }
  return { url: 'ws://127.0.0.1:4455', password: '' };
}

const sha256b64 = (text) => crypto.createHash('sha256').update(text).digest('base64');

export function createObsBridge(projectDir) {
  let socket = null;
  let ready = null;          // Promise da conexão identificada
  const pending = new Map(); // requestId -> { resolve, reject, timer }

  function reset(reason) {
    for (const { reject, timer } of pending.values()) { clearTimeout(timer); reject(reason); }
    pending.clear();
    socket = null;
    ready = null;
  }

  function connect() {
    if (ready) return ready;
    const { url, password } = loadConfig(projectDir);
    ready = new Promise((resolve, reject) => {
      const ws = new WebSocket(url, 'obswebsocket.json');
      socket = ws;
      const fail = (err) => { clearTimeout(timer); try { ws.terminate(); } catch { /* já fechado */ } reset(err); reject(err); };
      const timer = setTimeout(() => fail(new ObsError(503,
        'OBS não respondeu. Abra o OBS e ative Ferramentas → Configurações do servidor WebSocket.')), CONNECT_TIMEOUT_MS);

      ws.on('error', (err) => fail(new ObsError(503, err.code === 'ECONNREFUSED'
        ? 'OBS fechado ou servidor WebSocket desligado (Ferramentas → Configurações do servidor WebSocket).'
        : `Falha ao conectar no OBS: ${err.message}`)));
      ws.on('close', (code) => {
        if (code === 4009) fail(new ObsError(401, 'Senha do WebSocket do OBS incorreta (veja obs-config.json).'));
        else reset(new ObsError(503, 'Conexão com o OBS encerrada.'));
      });
      ws.on('message', (raw) => {
        let msg;
        try { msg = JSON.parse(raw); } catch { return; }
        if (msg.op === 0) {               // Hello
          const auth = msg.d?.authentication;
          if (auth && !password) return fail(new ObsError(401, 'O OBS pede senha no WebSocket: informe-a em obs-config.json.'));
          const identify = { rpcVersion: 1, eventSubscriptions: 0 };
          if (auth) identify.authentication = sha256b64(sha256b64(password + auth.salt) + auth.challenge);
          ws.send(JSON.stringify({ op: 1, d: identify }));
        } else if (msg.op === 2) {        // Identified
          clearTimeout(timer);
          resolve();
        } else if (msg.op === 7) {        // RequestResponse
          const entry = pending.get(msg.d.requestId);
          if (!entry) return;
          pending.delete(msg.d.requestId);
          clearTimeout(entry.timer);
          const status = msg.d.requestStatus || {};
          if (status.result) entry.resolve(msg.d.responseData || {});
          else entry.reject(new ObsError(status.code === 600 ? 404 : 502, status.comment || `OBS recusou o pedido (código ${status.code}).`));
        }
      });
    });
    ready.catch(() => {});
    return ready;
  }

  async function request(requestType, requestData = {}) {
    await connect();
    const requestId = crypto.randomUUID();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { pending.delete(requestId); reject(new ObsError(504, 'OBS não respondeu ao pedido.')); }, REQUEST_TIMEOUT_MS);
      pending.set(requestId, { resolve, reject, timer });
      socket.send(JSON.stringify({ op: 6, d: { requestType, requestId, requestData } }));
    });
  }

  return {
    async listScenes() {
      const data = await request('GetSceneList');
      return {
        current: data.currentProgramSceneName,
        scenes: (data.scenes || []).slice().sort((a, b) => b.sceneIndex - a.sceneIndex).map((s) => s.sceneName),
      };
    },
    async setScene(name) {
      try {
        await request('SetCurrentProgramScene', { sceneName: name });
      } catch (err) {
        if (err.status === 404) throw new ObsError(404, `Cena "${name}" não existe no OBS.`);
        throw err;
      }
    },
    close() { try { socket?.close(); } catch { /* ignora */ } reset(new ObsError(503, 'Encerrado.')); },
  };
}
