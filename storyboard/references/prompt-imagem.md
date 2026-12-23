# Prompt da folha de um take

Cada take vira **uma folha própria**, que nunca se junta com a dos outros takes. Ela vai junto com o take quando ele for enviado sozinho para a IA de vídeo ou para quem vai filmar. Se o vídeo tem 3 takes de 10 s, saem 3 folhas: 0–10 s, 10–20 s e 20–30 s.

## O estilo da folha

É o storyboard de agência:

- **Desenho de linha limpo**, a lápis ou caneta preta, com sombreado leve só onde ajuda a ler volume e luz. Nada de hachura pesada nem de cara de render. Pessoas, objetos e ambientes têm proporção correta e são desenhados com segurança, em traço solto.
- **Quadros com contorno fino**, na proporção do vídeo: horizontais em 16:9, verticais em 9:16. Eles ficam em grade, com espaço branco entre si.
- **Embaixo de cada quadro, um texto digitado**, em fonte simples e cinza escuro:
  - na primeira linha, o número e o tempo em rosa, `01. [0s–1,5s]`, seguidos de 1 ou 2 frases sobre o que acontece. A frase diz o plano e a câmera do jeito que se fala ("Plano geral, câmera fixa: …") e, quando importa, como a cena passa para a próxima ("…e corta para…");
  - se houver, uma linha com rótulo em rosa e itálico: `SOM:`, `LOCUÇÃO:` ou `TEXTO NA TELA:`.
- **Título discreto no alto:** `TAKE N · início - fim`.

## A realidade manda no desenho

O desenho serve para executar o vídeo depois, filmando ou com IA. Por isso ele mostra a cena como ela é de verdade:

- **medidas e proporções reais:** tamanho das peças, altura do ambiente, quantas peças cabem;
- **o jeito certo de montar ou usar**, na ordem certa: estrutura antes do acabamento, peças apoiadas, presas e alinhadas;
- **nada que não exista no processo real:** peça flutuando, peça do tamanho errado, emenda no lugar errado, etapa pulada.

Tudo isso vem do bloco **Realidade** do `storyboard.md` e entra no prompt numa linha `Real-world facts:`. O `preparar-take.mjs` recusa o prompt sem essa linha quando o storyboard tem Realidade. Se um dado de realidade faltar, pergunte à pessoa antes de escrever o prompt. Não invente medida nem jeito de montar.

## Regras do prompt

- **A saída é uma imagem PNG.** O prompt abre com `Output: one single PNG image, not a PDF or document.` O `preparar-take.mjs` recusa sem essa linha.
- Escreva em inglês, com os textos da imagem entre aspas e em português. O modelo segue melhor o layout em inglês e copia literalmente o que está entre aspas.
- **Uma linha por quadro**, no formato fixo abaixo. O `preparar-take.mjs` compara números e tempos com a tabela do .md e se recusa a liberar o prompt se não baterem.
- **A legenda tem 1 ou 2 frases, com até 35 palavras.** Ela sai do "O que se vê", da "Câmera" e do "Passa para" da tabela.
- **Nada de dado não confirmado.** Placa, tela de contato ou cartela sem o dado ficam em branco.
- Texto de tela, como uma frase de anúncio, pode aparecer no desenho se já estiver confirmado.

## Modelo

```
Output: one single PNG image, not a PDF or document.
Professional advertising storyboard sheet, <portrait sheet | landscape sheet>, clean black line-art sketches with light grey shading, confident loose lines, accurate proportions, white background. Small title at the top: "TAKE <N> · <início>s - <fim>s".
Exactly <Q> frames in a grid of <colunas> columns and <linhas> rows, left to right, top to bottom, with white space between them. Each frame is a <horizontal 16:9 | vertical 9:16> drawing with a thin black border. Under each frame, typed text in a simple dark grey font: the frame number and time in pink, then the description; an optional second line with a pink italic label.
Real-world facts: <medidas, quantidades e ordem de montagem, em inglês, iguais ao bloco Realidade>.
Setting: <o ambiente, a câmera e a luz que se repetem em todos os quadros>.

01 · "0s - 1,5s" · <desenho em uma linha: o que se vê, onde, posição na composição, seta discreta se houver movimento> · caption: "01. [0s–1,5s] <1 ou 2 frases em português>"
02 · "1,5s - 3,5s" · … · caption: "02. [1,5s–3,5s] …" · label: "SOM: <…>"

No other text, logos or watermarks. Spell the Portuguese text exactly as written, with accents.
```

## Grade

| Quadros no take | Vídeo 16:9 (quadros horizontais) | Vídeo 9:16 (quadros verticais) |
|---|---|---|
| 1 a 3 | 1 linha · `landscape sheet` | 1 linha · `landscape sheet` |
| 4 a 6 | 2 linhas de 3 · `landscape sheet` | 2 linhas de 3 · `portrait sheet` |
| 7 a 9 | 3 linhas de 3 · `portrait sheet` | 3 linhas de 3 · `portrait sheet` |

O ChatGPT escolhe o formato da imagem pela orientação escrita no prompt: `landscape sheet` dá uma folha deitada, e `portrait sheet` uma folha em pé. Acima de 9 quadros o take está longo demais e o validador reprova; divida-o em dois takes.

## Consistência entre takes

Cada folha é gerada sozinha, mas o vídeo precisa parecer um só. A partir do take 2:

- anexe a folha do take 1 na conversa do ChatGPT;
- comece o prompt com `Use the attached sheet only as a style reference: same drawing style, layout and caption typography. New content below.`;
- repita o `Setting` e as pessoas exatamente como no take 1: idade, cabelo, roupa.

## Logo

Se a pessoa enviou o logo e ele aparece no vídeo, ela anexa o arquivo no ChatGPT, e o prompt diz em que quadros e em que posição ele fica.
