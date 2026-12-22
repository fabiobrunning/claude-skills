# Prompt da imagem de um take

A imagem é um **rascunho**. Ela só mostra a ordem dos quadros e, em cada um, o que aparece e para onde a câmera ou o objeto se move. Por isso o prompt é curto. O realismo do vídeo fica nos prompts de vídeo, não aqui.

Regras do prompt:

- **Escreva em inglês**, com os textos da imagem entre aspas e em português. O modelo segue melhor o layout em inglês e copia literalmente o que está entre aspas.
- **Um desenho por quadro, em uma linha**: o que aparece e uma seta de movimento, quando houver.
- **Legenda de duas linhas, com 2 a 4 palavras em cada.** Por exemplo: "Cena: Parede em L" e "Mov.: Para a frente". Cada palavra a mais é uma chance de erro de grafia.
- **Nada de dado não confirmado.**

## Modelo

```
Simple hand-drawn storyboard sheet, landscape, pencil sketch, black and white with light grey shading, white paper. Quick, clear rough sketches, not finished illustrations.

Top: a black rounded header bar with white bold text "<N>. <NOME DO TAKE> (<início>s - <fim>s)".
Below: exactly <Q> <vertical 9:16 | horizontal 16:9> panels in one row, left to right. Above each panel, a black tag with the number and a white tag with the time. Under each panel, a two-line caption, label in bold.

01 · "0s - 3s" · <desenho em uma linha, com seta se houver movimento> · "Cena: <2–4 palavras>" / "Mov.: <2–4 palavras>"
02 · "3s - 6s" · … · "Cena: …" / "Mov.: …"

No other text. Spell the Portuguese text exactly as written, with accents.
```

As linhas dos quadros seguem **exatamente** o formato `NN · "início - fim" · desenho · legendas`, com os mesmos números e tempos da tabela do .md, porque o `gerar-take.mjs` compara as duas coisas e se recusa a gerar se não baterem. O mesmo vale para a faixa do topo: `"N. NOME (início - fim)"`.

Para o último quadro do take, ou quando a passagem importar, troque a segunda linha da legenda por `"Transição: <corte seco | fusão | …>"`.

## Takes com mais de 6 quadros

Troque a linha dos quadros por `exactly <Q> panels in two rows (<a> on top, <b> below)`. Com mais de 10 quadros, divida o take em duas imagens, `take-03a` e `take-03b`.

## Logo

Se o vídeo tem um logo fixo e a pessoa enviou o arquivo, passe esse arquivo com `--ref` e acrescente ao prompt: `In every panel, a black band at the top with the attached logo, small and centered.`

## Do take 2 em diante

Passe `--ref takes/take-01.png` e comece o prompt com: `Use the attached sheet only as a style reference (same pencil style, header bar, tags and captions). New content below.`

## Tamanho

Use sempre `1536x1024`, a folha horizontal. Em vídeo 9:16, os quadros são verticais dentro dessa folha.
