# Prompt da imagem de um take

Cada take vira **uma folha própria**, que nunca se junta com a dos outros takes. Ela vai junto com o take quando ele for enviado sozinho para a IA de vídeo ou para quem vai filmar. Se o vídeo tem 3 takes de 10 s, saem 3 folhas: 0–10 s, 10–20 s e 20–30 s.

## O estilo da folha

- **Desenho detalhado a lápis e nanquim**, preto e branco, com hachura fina, como um storyboard profissional de agência. Pessoas, roupas, objetos e ambientes desenhados com proporção e textura reais. Isso não é rascunho de bonequinho: a IA de vídeo usa a folha como referência de composição.
- **Título no alto:** `TAKE N · início - fim`, em letras pequenas e discretas.
- **Cada quadro é um cartão com três partes:**
  1. **Cabeçalho:** uma faixa com duas caixas. À esquerda, o número (`P01`) e o tempo (`0s - 1,5s`). À direita, o tipo de plano em maiúsculas (`PLANO GERAL`, `PLANO MÉDIO`, `CLOSE`, `DETALHE`, `PLANO ABERTO`, `VISTA AÉREA`, `PONTO DE VISTA`). Use o primeiro item da coluna "Câmera" da tabela.
  2. **Desenho:** o quadro, na proporção do vídeo (vertical em 9:16, horizontal em 16:9). Se houver movimento de câmera ou de objeto, desenhe uma seta discreta.
  3. **Legenda:** uma caixa embaixo com **uma frase curta, escrita à mão**, que diz o que acontece na cena. Tem de 5 a 12 palavras e é tirada do "O que se vê" da tabela. Se a passagem para o próximo quadro importar, ela entra no fim da frase: "…e corta para a fachada".

## Regras do prompt

- Escreva em inglês, com os textos da imagem entre aspas e em português. O modelo segue melhor o layout em inglês e copia literalmente o que está entre aspas.
- **Uma linha por quadro**, no formato fixo abaixo. O `preparar-take.mjs` compara números e tempos com a tabela do .md e se recusa a liberar o prompt se não baterem.
- **Nada de dado não confirmado.** Placa, tela de contato ou cartela sem o dado ficam em branco.
- Texto de tela, como uma frase de anúncio, pode aparecer no desenho se já estiver confirmado. Caso contrário, deixe o espaço vazio.

## Modelo

```
Professional storyboard sheet, <portrait sheet | landscape sheet>, detailed pencil and ink drawing, black and white with fine hatching, realistic proportions and textures, clean white paper. Small title at the top: "TAKE <N> · <início>s - <fim>s".
Exactly <Q> cards in a grid of <colunas> columns and <linhas> rows, left to right, top to bottom. Each card has: a header strip with two boxes, the left box with the panel number and time, the right box with the shot type in bold capitals; a <vertical 9:16 | horizontal 16:9> drawing; and below it a box with one short handwritten caption.

P01 · "0s - 1,5s" · "<PLANO>" · <desenho em uma linha: quem ou o que, onde, posição na composição, seta de movimento se houver> · caption: "<frase de 5 a 12 palavras>"
P02 · "1,5s - 3,5s" · "<PLANO>" · … · caption: "…"

No other text, logos or watermarks. Spell the Portuguese text exactly as written, with accents.
```

## Grade

| Quadros no take | Vídeo 16:9 (quadros horizontais) | Vídeo 9:16 (quadros verticais) |
|---|---|---|
| 1 a 3 | 1 linha · `landscape sheet` | 1 linha · `landscape sheet` |
| 4 a 6 | 2 linhas de 3 · `landscape sheet` | 2 linhas de 3 · `portrait sheet` |
| 7 a 9 | 3 linhas de 3 · `portrait sheet` | 3 linhas de 3 · `portrait sheet` |

O ChatGPT escolhe o formato da imagem pela orientação escrita no prompt: `landscape sheet` dá uma folha deitada, e `portrait sheet` uma folha em pé.

Acima de 9 quadros o take está longo demais e o validador reprova. Divida em dois takes.

## Consistência entre takes

Cada folha é gerada sozinha, mas o vídeo precisa parecer um só. A partir do take 2:

- anexe a folha do take 1 na conversa do ChatGPT;
- comece o prompt com `Use the attached sheet only as a style and character reference: same drawing style, same people, clothes and setting. New content below.`;
- descreva as pessoas sempre do mesmo jeito em todos os takes: idade aproximada, cabelo, roupa.

## Logo

Se a pessoa enviou o logo e ele aparece no vídeo, ela anexa o arquivo no ChatGPT, e o prompt diz em que quadros e em que posição ele fica.
