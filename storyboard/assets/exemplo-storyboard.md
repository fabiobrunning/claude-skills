# Loja de drywall: a sala se monta

> A sala se monta sozinha, limpa, e depois o mapa mostra o caminho até a loja.

| | |
|---|---|
| Duração | 15s |
| Formato | 9:16 |
| Resultado final | Realista (take 1) · Motion graphics (take 2) |
| Onde passa | painel de LED na rodovia |
| Quem executa | IA de vídeo + edição |

**Visual do vídeo:** Sala vazia, placas brancas foscas com juntas finas, piso cinza liso. Luz suave de janela vinda da esquerda, fim de manhã, sombras leves. Câmera fixa, lente 24 mm, na altura dos olhos. No mapa: fundo preto, seta laranja grossa, letras brancas.

**Som:** funciona sem som. Se houver, encaixes secos e uma batida na chegada.

**A confirmar:** nada

---

## Take 1 · A sala se monta · 0s–10s

As placas são a única coisa que se move. A câmera não muda.

| # | Tempo | O que se vê | Câmera | Texto / som | Passa para |
|---|---|---|---|---|---|
| 01 | 0s–1,5s | A primeira placa entra em pé e encaixa no fundo, à esquerda | Geral · altura dos olhos · fixa | toque seco | contínuo |
| 02 | 1,5s–3,5s | As placas fecham a parede do fundo até a quina | Geral · mesma diagonal · fixa | encaixes no ritmo | contínuo |
| 03 | 3,5s–5s | A parede da direita avança e forma o L | Geral · mesma diagonal · fixa | batida | contínuo |
| 04 | 5s–7,5s | O forro fecha, do fundo para a frente | Geral · mesma diagonal · fixa | encaixes e pausa | contínuo |
| 05 | 7,5s–10s | A sala pronta, parada | Geral · mesma diagonal · fixa | "TUDO PARA UMA / OBRA LIMPA" | corte seco |

## Take 2 · Como chegar · 10s–15s

Um mapa fixo, sem escala. Só a seta se move. As distâncias ficam visíveis o tempo todo.

| # | Tempo | O que se vê | Câmera | Texto / som | Passa para |
|---|---|---|---|---|---|
| 06 | 10s–12,5s | A seta sobe pela pista da direita até o viaduto | Vista de cima · fixa | "600 m ↑" · "RETORNO NO VIADUTO" | contínuo |
| 07 | 12,5s–15s | A seta faz o retorno e desce pela marginal até a loja | Vista de cima · fixa | "1 km ↓" · "MARGINAL OPOSTA" | corte para o 01 (loop) |

---

## Prompts para IA

**Bloco de estilo do take 1**, que vai no fim de cada prompt de 01 a 05:
`Photorealistic architectural commercial, locked 24 mm lens at eye level, soft late-morning daylight from a window on the left, gentle natural shadows, matte white gypsum boards with thin straight seams, smooth grey floor, accurate weight and contact shadows, clean natural color grade. No people, tools, dust, text or logos.`

**Bloco de estilo do take 2**, que vai no fim de 06 e 07:
`Minimalist flat motion graphics for an outdoor LED display, solid black background, thick rounded orange arrow, simple white road lines, smooth ease-in-out motion, locked overhead view, high contrast. No cars, letters, numbers or logos.`

**01** · 1,5s · 1.5 seconds, vertical 9:16. Inside an empty room, an upright white drywall board slides a few centimeters into place against the left side of the back wall, and a second identical board starts to follow. Fixed camera looking diagonally toward the future back-right corner, ceiling still open.

**02** · 2s · 2 seconds, vertical 9:16. Upright drywall boards click flush together one after another, from left to right, until the whole back wall is closed up to the ceiling line. Fixed camera aimed at the back-right corner; the right side and the ceiling are still open.

**03** · 1,5s · 1.5 seconds, vertical 9:16. New drywall boards arrive at a right angle to the finished back wall and snap into place from the corner toward the camera, forming a crisp L-shaped corner at full height. Fixed camera, front and ceiling still open.

**04** · 2,5s · 2.5 seconds, vertical 9:16. Both walls stay still while flat drywall boards rise into the ceiling plane row by row, from the far wall toward the camera, closing the nearest gap last. Fixed eye-level camera; the ceiling seams lead the eye to the top of the frame.

**05** · 2,5s · 2.5 seconds, vertical 9:16. A finished empty room with two white drywall walls and a closed ceiling, completely still. The smooth grey floor fills the lower third, left clear for text added in editing. Fixed eye-level camera on the back-right corner, soft side light revealing fine seams.

**06** · 2,5s · 2.5 seconds, vertical 9:16. Static overhead diagram of two parallel roads and a horizontal overpass near the top. A thick orange arrow rises along the right road and begins turning left across the overpass. The full U-shaped route stays visible, including the left return road.

**07** · 2,5s · 2.5 seconds, vertical 9:16. On the same static overhead diagram, the orange arrow completes the left U-turn, runs down the opposite frontage road on the left and stops at a simple round destination marker at the bottom left. Hold still for the final second.

---

## Como gerar

1. Gere um clipe para cada prompt e junte o bloco de estilo do take no fim.
2. Take 1: gere primeiro a imagem da sala vazia, com essa câmera e essa luz, e use-a como imagem de partida em todos os quadros. Assim a quina e a luz não mudam.
3. Take 2: o mapa sai melhor animado no editor. Use os prompts como referência de movimento.
4. Coloque textos e logo na edição. O logo fica fixo no alto durante os 15 segundos.
