# Lower Thirds ENT

Sistema local de Lower Thirds para OBS Studio (Overlay + Dock + API HTTP/WebSocket + Macro Deck).

## Rodar

```bash
npm install
npm start            # só nesta máquina (127.0.0.1:3000)
npm run start:lan    # libera o Dock/API para outros dispositivos da rede
npm run dev          # reinicia automaticamente ao editar o server.js
```

Porta diferente (PowerShell): `$env:PORT=3001; npm start`

### Serviço do Windows (iniciar automaticamente com o PC)

Para rodar em segundo plano sempre que o Windows ligar (sem precisar abrir o `iniciar.bat`):

- **Instalar / atualizar:** clique duas vezes em `instalar-servico.bat` (aceite o aviso de Administrador). Ele instala o [NSSM](https://nssm.io/) via `winget` caso ainda não exista, registra o serviço `LowerThirdsENT` na porta `3000` (`localhost`) e salva os logs em `logs/`.
- **Desinstalar:** execute `remover-servico.bat` como Administrador.

## OBS Studio

| Onde | URL | Configuração |
|---|---|---|
| Browser Source | `http://localhost:3000/overlay.html` | 1920 × 1080, "Shutdown source when not visible" **desmarcado** |
| Custom Browser Dock (Docks → Custom Browser Docks) | `http://localhost:3000/dock.html` | Nome: `Lower Thirds` |

Teste no navegador com fundo xadrez: `http://localhost:3000/overlay.html?preview=1`

## API (Macro Deck → plugin Web Request, método POST)

| Ação | URL |
|---|---|
| Exibir (dados atuais) | `POST /api/take` |
| Exibir com dados | `POST /api/take` + JSON `{"name":"...","role":"...","template":"news","autoHide":8}` ou `?name=...&role=...` |
| Ocultar | `POST /api/hide` |
| Alternar | `POST /api/toggle` |
| Slot N | `POST /api/take/slot/1`, `/2`, `/3`... |
| Listar presets | `GET /api/presets` |
| Substituir presets | `POST /api/presets` + array JSON |
| Novo preset | `POST /api/presets/add` + JSON |
| Editar preset | `PUT /api/presets/:id` + JSON |
| Excluir preset | `DELETE /api/presets/:id` |
| Permutar dois slots | `POST /api/slots/swap?a=1&b=3` (ou JSON `{"a":1,"b":3}`) |
| Alterar um slot (só os campos enviados) | `POST /api/slots/2?name=...&role=...` · `N = total+1` cria um slot novo |
| Configurar vários slots de uma vez | `POST /api/slots/setup` + `{"slots":[{"name":"...","role":"..."},{...},{...}]}` (item 1 → slot 1; `null` ignora; sem `role`, os slots 1–5 recebem "Ministro de Louvor", "Orador", "Mensagem", "Inscreva-se no canal" e "Siga no Instagram"; sem `template`, um preset novo nos slots 4 e 5 usa os modelos `subscribe` e `instagram`; `"id":"<id>"` põe um preset já cadastrado no slot, trocando de lugar com o atual; `"create":true` cadastra um novo e manda o atual para o fim) |
| Upload de foto | `POST /api/upload` + `{"image":"data:image/png;base64,..."}` |
| Estado atual | `GET /api/state` |

Em `/api/take`: enviando `name`, um participante novo é montado; sem `name`, apenas os campos enviados (ex.: `template`) alteram o que já está carregado.

Modelos: `modern`, `clean`, `elegant`, `minimal`, `news`, `breaking`, `podcast`, `gradient`, `soft`, `split`, `sports`, `cyber`, `frosted`, `classic`, `outline`, `inline`, `verse`, `ribbon`, `spotlight`, `stack`, `subscribe`, `worship`, `instagram`.
`autoHide` em segundos (0 = desligado).

Posição e tamanho (opcionais em `/api/take` e nos presets): `x` e `y` em pixels da tela 1920×1080, medidos do canto inferior esquerdo da tela até o canto inferior esquerdo do card (padrão `x=110`, `y=120`), e `scale` de `0.3` a `3` (padrão `1`). No Dock, ajuste arrastando o card na pré-visualização do modal.

## Dock

Lista de presets com **TAKE · Editar · Excluir** por slot, botão **+** para criar, **HIDE** e ON AIR no topo e pré-visualização colapsável.

**Estúdio (tamanho real):** no modal de editar/criar, clique em **⛶ Tamanho real** para ver a tela 1920×1080 em 100% (ou 75%, 50%, 33%, ajustar), com fundo de simulação (xadrez, preto, cinza, verde, imagem/print do culto ou câmera ao vivo), guias de área segura de TV e ímã (encaixe nas áreas seguras e grade de 10 px). Para usar em 100%, abra o Dock numa janela grande do navegador: `http://localhost:3000/dock.html`.

**Permutar slots:** clique no número **#N** de um slot e depois no número de outro — os dois trocam de lugar (`Esc` cancela).

**⚙ Slots 1–5:** configura o culto numa tela só — **#1 Ministro de Louvor**, **#2 Orador**, **#3 Mensagem** (título), **#4 YouTube** (nome do canal + logo, modelo "Inscreva-se") e **#5 Instagram** (@ do perfil + logo, modelo "Instagram"). Basta informar o nome (ou o título) e a foto; a função já vem preenchida. Em **Slot usado** dá para escolher alguém já cadastrado para aquela posição (quem estava lá troca de lugar com ele) ou **➕ Novo cadastro** (o atual continua salvo no fim da lista). Modelo, posição, tamanho e auto-hide de cada slot são mantidos; um slot que ainda não existe é criado com o estilo do último.

Atalhos: `Alt+C` abre "Slots 1–5" · `Alt+1..9` dispara o slot · `Ctrl+Shift+H` HIDE · `Alt+N` novo preset · `Ctrl+V` cola foto (abre "Novo preset" se o modal estiver fechado) · no modal: `Enter` salva, `Ctrl+Enter` salva e põe no ar, `Esc` fecha · arraste a linha para reordenar slots.
