# Prompt da imagem de um take

Uma imagem por take. A folha imita um storyboard desenhado à mão: traço de lápis e nanquim, preto e branco, quadros lado a lado, cada um com etiquetas e legenda embaixo. A referência é o estilo das folhas de storyboard de agência.

## Por que o prompt é escrito assim

- **Em inglês, com os textos da imagem entre aspas e em português.** O modelo segue melhor as instruções de layout em inglês e copia literalmente o que está entre aspas.
- **Legendas curtas.** Cada palavra a mais na imagem é uma chance de erro de grafia. A legenda da imagem é um resumo; o detalhe está no .md.
- **Layout descrito antes do conteúdo.** Sem isso, o modelo muda o número de quadros ou a ordem.
- **Nada de dado não confirmado.** Um `[CONFIRMAR]` nunca entra na imagem.

## Modelo

Substitua o que está entre `< >`. Repita o bloco PANEL uma vez por quadro, em ordem.

```
A hand-drawn storyboard sheet, landscape, pencil and ink sketch style, black and white with light grey shading, clean white paper background, like a professional advertising agency storyboard. Architectural and cinematic drawings, confident lines, no color.

LAYOUT (follow exactly):
- At the top, a dark grey rounded header bar spanning the full width with white bold text: "<N>. <NOME DO TAKE EM MAIÚSCULAS> (<início>s - <fim>s)"
- Below it, exactly <Q> panels in a single row, left to right, equal size, each with a thin black rounded border.
- Each panel has, in its top-left corner, a small black tag with white text "<NN>" and right next to it a small white tag with a black border with the text "<início>s - <fim>s".
- Under each panel, a caption in small black sans-serif text, left aligned, with the label in bold.
- Do not add any other text, logos, watermarks or panels.

PANEL <NN> (tag "<NN>", time "<início>s - <fim>s"):
Drawing: <o que o desenho mostra, com enquadramento, ângulo e composição em inglês; ex.: "high aerial view of a coastal region map, a location pin in the center, the camera zooming in">
Overlay in the drawing: <seta de movimento, "180°" com seta curva, balão com texto curto entre aspas, ou "none">
Caption: "Cena: <resumo curto em português>" / "Mov.: <movimento em português>" <se houver transição relevante: / "Transição: <transição>">

PANEL <NN+1> ...

All Portuguese text must be spelled exactly as written between quotes, with correct accents.
```

## Takes longos (mais de 6 quadros)

Troque a linha do layout por:

```
- Below it, <Q> panels in two rows: <a> panels in the first row and <b> in the second, left to right, top to bottom, equal size.
```

Com mais de 10 quadros, divida o take em duas imagens (`take-03a`, `take-03b`), com a mesma faixa no topo e "(cont.)" na segunda.

## Formato da imagem

- Até 6 quadros: `--size 1536x1024`, o padrão.
- Duas linhas de quadros: também `1536x1024`. A folha é sempre horizontal, mesmo para vídeo 9:16. Nesse caso, desenhe quadros verticais e escreva no layout "each panel is a vertical 9:16 frame".

## Do take 2 em diante

Passe a imagem do take 1 com `--ref` e comece o prompt com:

```
Use the attached storyboard sheet only as a style reference: same drawing style, line weight, header bar, tags and caption typography. Draw new content as described below.
```
