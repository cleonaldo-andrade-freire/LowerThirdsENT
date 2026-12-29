# Vídeos e manual do Lower Thirds ENT

São 12 microvídeos, um por tarefa, com voz e legenda, e um manual com os mesmos capítulos.

- **No sistema:** botão **?** do painel, ou `http://localhost:3000/ajuda/`. Funciona sem internet.
- **Na internet:** https://cleonaldo-andrade-freire.github.io/LowerThirdsENT/

| Onde | O que tem |
|---|---|
| `public/ajuda/` | Página dos vídeos, manual, `.mp4` e capas: é o que o painel abre e o que vai para a internet |
| `treinamento/videos/` | Gravação: roteiros, motor e a cópia isolada do app |
| `treinamento/videos/lista.json` | Título, assunto, resumo e capítulo do manual de cada vídeo |

## Regravar um vídeo

Quando uma tela mudar, dentro de `treinamento/videos`:

1. `npm install` e `npx playwright install chromium` (só na primeira vez)
2. `node lote.mjs ensaio C02` confere o roteiro, sem voz nem vídeo, e `node folha.mjs C02` junta as fotos em uma folha
3. `node vozes.mjs` gera as narrações novas
4. `node lote.mjs gravar C02` grava em `public/ajuda/videos/C02.mp4`
5. `node conferir.mjs C02` confere se a imagem acompanha a voz
6. `node preparar.mjs` faz as capas, acerta as durações e atualiza as imagens do manual com o último ensaio
7. Faça o commit e rode `node publicar.mjs` para atualizar a página na internet

`node modelos.mjs` refaz a galeria de modelos do manual. `node figuras.mjs` redesenha as pessoas fictícias.

A gravação usa uma cópia do app em outra porta, com dados inventados: não mexe no `presets.json`, nas fotos, no serviço da porta 3000 nem no OBS. Só o texto da narração sai do computador, para o serviço de voz da Microsoft (acesso não oficial, pelo `msedge-tts`).
