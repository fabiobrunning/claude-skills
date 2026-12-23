---
name: storyboard
description: Transforma uma ideia de vídeo que está na cabeça de alguém em um storyboard que qualquer pessoa entende, para gerar o vídeo por IA ou para filmar. O vídeo é dividido em takes, que são trechos definidos por quem traz a ideia (por exemplo, 3 takes de 10 s). Cada take é independente e pode ser enviado sozinho. Para cada take saem uma folha desenhada a lápis no ChatGPT, a partir de um prompt pronto para colar, no estilo de storyboard de agência (quadros numerados em traço limpo, com tempo e descrição embaixo de cada um) e fiel à realidade (medidas, quantidades e ordem real de montagem ou uso, perguntadas quando faltam), e um arquivo .md com a tabela dos quadros e um prompt de vídeo com batidas cronometradas, no estilo do resultado final (realista, animação 3D, anime, desenho 2D ou motion graphics), pronto para Kling, Veo, Sora ou Runway. Use sempre que alguém pedir storyboard, roteiro visual, decupagem, shot list, plano de filmagem, "como seria cada cena", "desenha os takes", "monta as cenas do vídeo", roteiro de comercial, institucional, imobiliário, reels, anúncio ou painel de LED, ou quiser preparar prompts para gerar vídeo por IA a partir de uma ideia, mesmo que não use a palavra storyboard.
---

# Storyboard

O storyboard tira a ideia da cabeça de quem a teve e a coloca numa forma que outra pessoa entende: o cinegrafista, o editor, o cliente ou uma IA de vídeo.

**Cada take é um trecho de vídeo independente.** Se a pessoa define 3 takes de 10 s, saem três storyboards separados: 0–10 s, 10–20 s e 20–30 s. Eles nunca se juntam numa folha só, porque cada take vai ser gerado ou filmado separadamente e enviado sozinho. Por isso cada take carrega tudo o que precisa: a folha desenhada e um texto com todas as informações.

Para cada take saem duas entregas, que se completam. **São só dois formatos: a imagem em `.png` e o texto em `.md`.** Nada de PDF, HTML, Word ou slides: o `.png` vai direto para a IA de vídeo como referência, e o `.md` se cola em qualquer ferramenta.

1. **A folha do take** (`takes/take-NN.png`). É um storyboard de agência, gerado no ChatGPT com o prompt que a skill prepara: quadros em traço limpo de lápis, em grade, com o número e o tempo (`01. [0s–1,5s]`) e 1 ou 2 frases embaixo de cada um, dizendo o plano, o que acontece e como passa para o próximo.

   É o que a IA de vídeo usa como referência de composição, e o que a equipe olha para entender a cena.
2. **O texto do take** (`takes/take-NN.md`). Ele complementa a imagem com tudo que ela não mostra:
   - a tabela dos quadros: o que se vê, câmera, texto ou som, passagem;
   - o **prompt do take**, com o estilo do vídeo e uma batida `[0s–1,5s]` por quadro.

Os takes ficam juntos no `storyboard.md`, que é a fonte da verdade. Um script separa cada um no seu próprio `.md`. Se a imagem e o texto divergirem, vale o texto.

**O desenho mostra a cena; o realismo está no prompt.** A folha é desenho a lápis, mas o vídeo que sai dela precisa parecer real, ou ter o estilo escolhido. Isso é responsabilidade do prompt.

**A realidade manda.** Desenho e prompt mostram as coisas como elas são de verdade: medidas, quantidades, a ordem real de montagem ou de uso, peças apoiadas e presas. Se a folha mostrar uma obra impossível, o vídeo sai impossível e ninguém consegue executá-lo depois. Esses fatos ficam no bloco **Realidade** do `storyboard.md`.

`<skill>` nos comandos abaixo é a pasta onde este SKILL.md está (por exemplo `~/.claude/skills/storyboard`). Os scripts só precisam do Node 18 ou mais novo.

## Vocabulário

- **Take**: um trecho do vídeo com um propósito, como "A sala se monta" ou "Como chegar". Tem um intervalo de tempo e de 1 a 9 quadros. **Quem traz a ideia define os takes e as durações.** Você só propõe uma divisão quando a pessoa não fizer isso.
- **Quadro (01, 02…)**: um plano ou uma etapa dentro do take. A numeração é contínua no vídeo inteiro. Assim o take 2 começa no 06 se o take 1 terminou no 05, e qualquer pessoa pode dizer "o quadro 07" sem ambiguidade.
- **Batida**: a linha do prompt de vídeo que descreve um quadro, com o tempo **contado dentro do clipe**. Todo take começa em `[0s–…]`, porque é gerado como um clipe separado.

## Passo 1. Entender a ideia

Pergunte o que falta **em uma única mensagem** e espere a resposta. Pergunte só o que a pessoa ainda não disse:

1. O que é o vídeo, para que serve e onde vai passar (reels, TV, painel de LED, site…)?
2. Duração total e formato: 16:9, 9:16 ou 1:1.
3. **Como o vídeo final deve parecer?** As opções são realista (filmado ou fotorrealista por IA), animação 3D, anime, desenho 2D ou motion graphics. Pode haver uma mistura, por exemplo um take realista e um em motion graphics.
4. Quem vai executar: IA de vídeo, uma equipe filmando, ou os dois?
5. Os takes: quantos, em que ordem, quanto dura cada um e o que acontece em cada.
6. O que **precisa** aparecer, com os dados reais: nomes, endereços, medidas, preços, textos de tela, logo.
7. Tem pessoas em cena? Como elas são? Tem som ou locução?
8. **A realidade do que aparece.** Se o vídeo mostra um produto sendo montado, usado ou instalado, pergunte o que for preciso para desenhar certo: medidas das peças e do ambiente, quantidades, como monta, em que ordem, o que vem antes. Exemplo de drywall: tamanho da placa, pé-direito, largura das paredes, se a placa vai deitada ou em pé, espaçamento dos montantes, tipo de forro. Faça a conta (quantas placas por parede, onde fica a emenda) e mostre para a pessoa confirmar.

Se a pessoa não responder à pergunta 3, assuma **realista** e diga isso no .md. A pergunta 8 não tem padrão: sem a realidade confirmada, não se prepara o prompt da folha.

**Nunca invente dados.** Medidas, jeito de montar, preços, endereços, telefones e nomes vêm de quem pediu. Quando faltar um dado, escreva `[CONFIRMAR: o que falta]`. Um dado não confirmado nunca entra na imagem nem no prompt.

Se a pessoa disser "pode criar você", a parte criativa fica com você: quadros, câmera e passagens. Os fatos continuam sendo dela.

## Passo 2. Escrever o storyboard.md

Use o modelo em `assets/modelo-storyboard.md`. O arquivo `assets/exemplo-storyboard.md` mostra um storyboard pronto, com o tamanho e o tom certos. Leia-o antes de escrever o primeiro. Siga o formato à risca, porque os scripts leem esse arquivo.

Escreva o bloco **Realidade** com os fatos confirmados no Passo 1: medidas, quantidades e ordem. Se o vídeo não mostra nada que precise disso (por exemplo, uma pessoa falando para a câmera), escreva `**Realidade:** não se aplica`.

Leia `references/estilos.md` e use a ficha do estilo escolhido para escrever o "Visual do vídeo" e o estilo que abre cada prompt. Para escolher câmera e passagens com intenção, consulte `references/linguagem-de-camera.md`.

**Cada take começa com uma frase** dizendo o que o trecho resolve, como começa e como termina. É isso que permite emendar takes que foram gerados separadamente.

**A tabela** é para gente:

- "O que se vê" é uma frase curta, que um cinegrafista entende de primeira. A composição entra na própria frase: "A placa entra pela esquerda; a quina fica à direita".
- "Câmera" junta plano, ângulo e movimento: `Geral · altura dos olhos · fixa`. O primeiro item é o tipo de plano que aparece no cabeçalho do quadro na folha.
- "Texto / som" é o texto exato da tela, o som principal, ou `—`.
- "Passa para" diz como passa para o quadro seguinte: `corte`, `contínuo`, `fusão`… No último quadro do take, diz como emenda com o próximo take.
- Nada de parágrafo dentro da tabela. Se uma célula passou de 15 palavras, o quadro está fazendo coisas demais: divida-o.

**O prompt do take** é para a IA. Fica num bloco de código, para ser copiado de uma vez:

- Está em inglês, porque os modelos de vídeo respondem melhor. O resto fica em português.
- **Primeiro, o estilo**, em 1 a 3 frases: aparência, luz (de onde vem, qualidade, hora), lente e materiais, ou traço e cores nos estilos desenhados. O estilo se repete em todo take, porque cada um é gerado sozinho.
- **Depois, uma batida por quadro**, com o tempo do clipe: `[0s–1.5s] …`, `[1.5s–3.5s] …`. Cada batida diz o que acontece, a câmera e como emenda com a seguinte, em até 45 palavras.
- **Uma linha `Real-world facts:`** com o bloco Realidade em inglês, logo depois do estilo. O validador recusa o prompt sem ela quando o storyboard tem Realidade.
- **Por último, as restrições**, como `No text, no logos.` Texto e logo entram na edição.
- Descreva as pessoas sempre do mesmo jeito em todos os takes: idade, cabelo, roupa. Sem isso, a IA cria uma pessoa diferente em cada clipe.

**Ritmo:**

- Texto na tela fica pelo menos 2,5 s.
- Um corte de ritmo dura de 1 a 1,5 s.
- Um movimento completo de câmera dura de 3 a 5 s.
- Os tempos são encadeados e terminam exatamente na duração total.

Salve em `<pasta>/storyboard.md`. Se o vídeo for de um cliente com diretório em `~/10-PROJETOS/{NNN.NNN}-{SLUG}/`, a pasta é `…/storyboard-<slug-do-video>/` dentro dele. Senão, é `./storyboard-<slug-do-video>/`.

Valide e separe os takes:

```bash
node <skill>/scripts/validar.mjs <pasta>/storyboard.md
node <skill>/scripts/separar-takes.mjs <pasta>/storyboard.md
```

O validador confere:

- a numeração e os tempos;
- as células vazias;
- que existe o bloco Realidade e que cada prompt o carrega;
- que o prompt de cada take abre com o estilo;
- que há uma batida por quadro, com o tempo do clipe;
- que não há dado não confirmado no prompt.

O `separar-takes.mjs` só roda com o storyboard aprovado. Ele grava `takes/take-NN.md`, cada um com o cabeçalho do vídeo e o take completo.

## Passo 3. Mostrar antes de desenhar

Mostre as tabelas dos takes e os `[CONFIRMAR]` em aberto, e pergunte se pode preparar as folhas. Ajustar texto antes custa menos que redesenhar depois. Se a pessoa mandou seguir direto desde o início, isso já conta como ok.

## Passo 4. Preparar o prompt de cada folha

As folhas são desenhadas **no ChatGPT**, e não por uma API. Para cada take, a skill entrega um prompt conferido, pronto para colar.

Escreva o prompt seguindo `references/prompt-imagem.md` e salve em `<pasta>/prompts/take-NN.txt`. É uma linha por quadro, num formato fixo, e a orientação da folha (`portrait sheet` ou `landscape sheet`) depende da quantidade de quadros; está na tabela "Grade" desse arquivo. Depois confira:

```bash
node <skill>/scripts/preparar-take.mjs <pasta>/prompts/take-01.txt --copiar
```

O script só libera o prompt quando:

1. o `storyboard.md` passa no validador;
2. não há dado não confirmado (`[CONFIRMAR…]`, `[TELEFONE]`…);
3. os quadros, os tempos e o título batem com o take no .md, sem faltar nenhum quadro;
4. a orientação da folha bate com a grade;
5. o prompt carrega a linha `Real-world facts:`, quando o storyboard tem Realidade;
6. o prompt pede uma imagem PNG (`Output: one single PNG image`).

Ele avisa quando uma legenda passa de 35 palavras. Quando recusar, corrija o que foi apontado. Não entregue um prompt que o script recusou.

Com `--copiar`, o prompt vai para a área de transferência. O script também imprime o passo a passo para o ChatGPT:

1. Abra uma conversa nova.
2. Do take 2 em diante, anexe a folha do take 1 (`takes/take-01.png`), para manter o traço, as pessoas e o cenário.
3. Cole o prompt e envie.
4. Baixe a imagem **em PNG** e salve como `takes/take-NN.png`. Se o ChatGPT oferecer PDF ou documento, recuse e peça "só a imagem PNG".

Se a pessoa enviou um logo que aparece no vídeo, diga a ela para anexar o arquivo também.

Se você estiver rodando dentro de uma ferramenta que gera imagem, como o próprio ChatGPT, gere a folha ali mesmo com o prompt conferido.

## Passo 5. Conferir cada folha

Quando a pessoa trouxer a folha, salva em `takes/` ou colada na conversa, olhe a imagem e confira com ela:

- os quadros, os números e os tempos;
- **a realidade:** medidas, quantidades, ordem de montagem, nada flutuando, peça do tamanho errado ou etapa pulada;
- a ortografia das legendas, que é o erro mais comum;
- se algum dado inventado apareceu;
- se cada desenho corresponde ao "O que se vê";
- se as pessoas são as mesmas da folha do take 1.

Se algo estiver errado, escreva a correção pronta para ela colar na mesma conversa do ChatGPT. Por exemplo: "Corrija só o quadro 03: a placa de baixo fica deitada, com 1,20 m de altura". Isso costuma resolver mais rápido que gerar tudo de novo.

## Passo 6. Entregar

Diga à pessoa:

- onde está a pasta;
- que cada take tem um par pronto para enviar sozinho: `takes/take-NN.png` e `takes/take-NN.md`;
- que os prompts das folhas estão em `prompts/`, se alguma ainda não tiver sido desenhada;
- quantos takes, quadros e segundos o vídeo tem;
- qual estilo de resultado foi usado;
- o que ainda falta confirmar.

Para mudar um quadro depois, edite o `storyboard.md`, valide, rode o `separar-takes.mjs` de novo e refaça só a folha daquele take.

## Manutenção

Ao mudar os scripts, rode `node <skill>/scripts/teste-travas.mjs`.
