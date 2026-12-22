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

As placas são a única coisa que se move e a câmera não muda. O take começa com a sala vazia e termina com a sala pronta e a frase na tela.

| # | Tempo | O que se vê | Câmera | Texto / som | Passa para |
|---|---|---|---|---|---|
| 01 | 0s–1,5s | A primeira placa entra em pé e encaixa no fundo, à esquerda | Geral · altura dos olhos · fixa | toque seco | contínuo |
| 02 | 1,5s–3,5s | As placas fecham a parede do fundo até a quina | Geral · mesma diagonal · fixa | encaixes no ritmo | contínuo |
| 03 | 3,5s–5s | A parede da direita avança e forma o L | Geral · mesma diagonal · fixa | batida | contínuo |
| 04 | 5s–7,5s | O forro fecha, do fundo para a frente | Geral · mesma diagonal · fixa | encaixes e pausa | contínuo |
| 05 | 7,5s–10s | A sala pronta, parada | Geral · mesma diagonal · fixa | "TUDO PARA UMA / OBRA LIMPA" | corte seco para o take 2 |

**Prompt do take (IA)** · 10s · 9:16

```
Photorealistic architectural commercial, vertical 9:16, one continuous locked shot with a 24 mm lens at eye level, inside an empty room looking diagonally at the back-right corner. Soft late-morning daylight from a window on the left, gentle natural shadows, matte white gypsum boards with thin straight seams, smooth grey floor, accurate weight and contact shadows. The camera never moves.
[0s–1.5s] An upright white drywall board slides a few centimeters into place on the left of the back wall; a second board starts to follow.
[1.5s–3.5s] Boards click flush one after another, left to right, until the back wall is closed up to the ceiling line.
[3.5s–5s] New boards arrive at a right angle and snap in from the corner toward the camera, forming a crisp L-shaped corner.
[5s–7.5s] Both walls stay still while flat boards rise into the ceiling plane row by row, from the far wall toward the camera.
[7.5s–10s] The finished room holds completely still; the grey floor in the lower third stays clear for text added in editing.
No people, no tools, no dust, no text, no logos.
```

---

## Take 2 · Como chegar · 10s–15s

Um mapa fixo, sem escala, e só a seta se move. As distâncias ficam visíveis o tempo todo. O take termina com a seta parada no destino, pronto para voltar ao take 1 no painel.

| # | Tempo | O que se vê | Câmera | Texto / som | Passa para |
|---|---|---|---|---|---|
| 06 | 10s–12,5s | A seta sobe pela pista da direita até o viaduto | Vista de cima · fixa | "600 m ↑" · "RETORNO NO VIADUTO" | contínuo |
| 07 | 12,5s–15s | A seta faz o retorno e desce pela marginal até a loja | Vista de cima · fixa | "1 km ↓" · "MARGINAL OPOSTA" | corte para o take 1 (loop) |

**Prompt do take (IA)** · 5s · 9:16

```
Minimalist flat motion graphics for an outdoor LED display, vertical 9:16, locked overhead view of a simple diagram: two broad parallel roads and a horizontal overpass near the top, on a solid black background. Thick rounded orange arrow, simple white road lines, smooth ease-in-out motion, high contrast. The whole U-shaped route stays visible the entire time.
[0s–2.5s] The orange arrow rises along the right road and begins turning left across the overpass.
[2.5s–5s] The arrow completes the U-turn, runs down the left frontage road and stops at a round destination marker at the bottom left, then holds still for the last second.
No cars, no camera motion, no letters, no numbers, no logos.
```

---

## Como usar

- **Com IA de vídeo:** cada take é um clipe gerado sozinho. Envie a imagem do take (`takes/take-NN.png`), como referência de composição, junto com o prompt do take. Se a ferramenta gera menos tempo que o take, gere uma batida por vez, usando o último frame como imagem de partida da batida seguinte.
- **Take 2:** o mapa sai melhor animado no editor. Use o prompt como referência de movimento.
- **Textos e logo** entram na edição. O logo fica fixo no alto durante os 15 segundos.
