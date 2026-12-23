# Prompt da folha de um take

Cada take vira **uma linha de storyboard própria**, em PNG,, que nunca se junta com a dos outros takes. Ela vai junto com o take quando ele for enviado sozinho para a IA de vídeo ou para quem vai filmar. Se o vídeo tem 3 takes de 10 s, saem 3 linhas: 0–10 s, 10–20 s e 20–30 s.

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

Tudo isso vem do bloco **Realidade** do `take-NN.md` e entra no prompt numa linha `Real-world facts:`. O `validar-take.mjs` recusa o prompt sem essa linha quando o take tem Realidade. Se um dado de realidade faltar, pergunte à pessoa antes de escrever o prompt. Não invente medida nem jeito de montar.

## Regras do prompt

- **A saída é uma imagem PNG.** O prompt abre com `Output: one single PNG image, not a PDF or document.` O `validar-take.mjs` recusa sem essa linha.
- Escreva em inglês, com os textos da imagem entre aspas e em português. O modelo segue melhor o layout em inglês e copia literalmente o que está entre aspas.
- **Uma linha por quadro**, no formato fixo abaixo. Os números e os tempos são os das cenas do mesmo `.md`.
- **A legenda tem 1 ou 2 frases, com até 35 palavras.** Ela sai da cena: a câmera, o que acontece e como passa.
- **Nada de dado não confirmado.** Placa, tela de contato ou cartela sem o dado ficam em branco.
- Texto de tela, como uma frase de anúncio, pode aparecer no desenho se já estiver confirmado.

## Modelo

```
Output: one single PNG image, not a PDF or document.
Professional advertising storyboard strip, landscape sheet, clean black line-art sketches with light grey shading, confident loose pencil lines, accurate proportions, white background. Small title at the top: "TAKE <N> · <início>s - <fim>s".
Exactly <Q> frames in one single row, left to right, with white space between them. Each frame is a <vertical 9:16 | horizontal 16:9 | square 1:1> drawing with a thin black border. Under each frame, typed text in a simple dark grey font: the frame number and time in pink, then the description; an optional second line with a pink italic label.
Real-world facts: <medidas, quantidades e ordem, em inglês, iguais à Realidade do take>.
Setting: <o ambiente, a câmera e a luz que se repetem em todos os quadros>.

01 · "<início>s - <a>s" · <o desenho em uma linha: o que se vê, onde, seta discreta se houver movimento> · caption: "01. [<início>s–<a>s] <1 ou 2 frases em português>"
02 · "<a>s - <b>s" · … · caption: "02. [<a>s–<b>s] …" · label: "SOM: <…>"

No other text, logos or watermarks. Spell the Portuguese text exactly as written, with accents.
```

## Uma linha por take

O take é sempre **uma linha só**, com um quadro por cena, de 1 a 6, numa folha deitada (`landscape sheet`). A linha fica ao lado das outras, take por take, como num storyboard de parede. Acima de 6 cenas os quadros ficam pequenos demais: divida o take em dois.

## Consistência entre takes

Cada folha é gerada sozinha, mas o vídeo precisa parecer um só. A partir do take 2:

- use a imagem do take 1 como referência (na mesma conversa do ChatGPT, ou anexada numa conversa nova);
- comece o prompt com `Use the attached sheet only as a style reference: same drawing style, strip layout and caption typography. New content below.`;
- repita o `Setting` e as pessoas exatamente como no take 1: idade, cabelo, roupa.

## Logo

Se a pessoa enviou o logo e ele aparece no vídeo, ela anexa o arquivo no ChatGPT, e o prompt diz em que quadros e em que posição ele fica.
