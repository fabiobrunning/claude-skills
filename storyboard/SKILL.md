---
name: storyboard
description: Transforma uma ideia de vídeo que está na cabeça de alguém em um storyboard que outra pessoa entende e consegue filmar ou gerar por IA. O storyboard é dividido em takes (blocos de quadros definidos por quem traz a ideia). Cada take vira uma imagem desenhada em traço de lápis pelo GPT, com quadros numerados, tempo, cena, movimento e transição. Junto vem um storyboard.md com enquadramento, ângulo, composição, movimento de câmera, transições, texto na tela, áudio e um prompt de vídeo por quadro, pronto para Kling, Veo, Sora ou Runway. Use sempre que alguém pedir storyboard, roteiro visual, decupagem, shot list, plano de filmagem, "como seria cada cena", "desenha os takes", "monta as cenas do vídeo", roteiro de vídeo comercial, institucional, imobiliário, reels ou anúncio, ou quiser preparar prompts para gerar vídeo por IA a partir de uma ideia, mesmo que não use a palavra storyboard.
---

# Storyboard

A ideia de um vídeo costuma existir só na cabeça de quem a teve. O storyboard serve para que outra pessoa veja o mesmo filme: o cinegrafista, o editor, o cliente, ou uma IA de vídeo. Por isso cada decisão visual precisa estar escrita: o que aparece, de onde a câmera olha, como se move, quanto dura e como passa para o próximo plano.

São duas entregas, e as duas sempre saem juntas:

1. **Uma imagem por take.** É uma folha de storyboard em traço de lápis, preto e branco, gerada pelo GPT. Mostra a faixa do take e os quadros lado a lado, cada um com número, tempo e legenda. É para quem precisa **ver**.
2. **Um `storyboard.md`.** É a fonte da verdade. Tem tudo o que a imagem mostra e mais o que ela não comporta: composição, ângulo, áudio e o prompt de vídeo de cada quadro. É para quem precisa **executar**, seja gente ou IA.

Se a imagem e o .md divergirem, o .md vale. A imagem é uma ilustração dele.

`<skill>` nos comandos abaixo é a pasta onde este SKILL.md está (por exemplo `~/.claude/skills/storyboard`). Os scripts só precisam do Node 18 ou mais novo.

## Vocabulário

- **Take**: um bloco do vídeo com um propósito só, como "Localização e aproximação" ou "Visita ao apartamento". Tem um intervalo de tempo e reúne vários quadros. **Quem traz a ideia define os takes.** Você só propõe uma divisão quando a pessoa não fizer isso, e pede a confirmação dela.
- **Quadro**: um plano dentro do take, ou seja, uma posição ou movimento de câmera até o próximo corte. A numeração é contínua no vídeo inteiro (01, 02, 03…) e não recomeça a cada take, para que qualquer pessoa possa dizer "o quadro 07" sem ambiguidade.

## Passo 1. Entender a ideia

Pergunte tudo o que falta em **uma única mensagem** e espere a resposta. Pergunte só o que a pessoa ainda não disse:

1. O que é o vídeo e para que serve (vender um apartamento, lançar um produto, institucional…)?
2. Duração total e formato: 16:9 horizontal, 9:16 para reels e stories, ou 1:1.
3. Os takes: quais blocos o vídeo tem, em que ordem e, se ela souber, quanto tempo cada um dura.
4. O que **precisa** aparecer, com os dados reais: nomes, endereços, metragens, preços, textos de tela, logo.
5. Há pessoas em cena? Narração, música, legenda?
6. Alguma referência de estilo ou algo que nunca deve aparecer?

**Nunca invente dados.** Metragem, preço, andar, número de suítes, endereço e nome de empreendimento vêm de quem pediu. Quando faltar um dado, escreva `[CONFIRMAR: o que falta]` no lugar, para que a lacuna fique visível em vez de virar um erro bonito. Na imagem, um dado não confirmado não aparece.

Se a pessoa disser "pode criar você", você decide a parte criativa: planos, ângulos, movimentos e transições. Os fatos continuam sendo dela.

## Passo 2. Decupar: escrever o storyboard.md

Siga **exatamente** o modelo em `assets/modelo-storyboard.md`. O formato é rígido porque o validador e as ferramentas de IA leem esse arquivo. Leia `references/linguagem-de-camera.md` para escolher enquadramentos, ângulos, movimentos e transições com intenção, e não por hábito.

Princípios de uma boa decupagem:

- **Cada quadro tem uma razão para existir.** Se dois quadros seguidos mostram a mesma coisa do mesmo jeito, junte os dois.
- **O tempo é finito.** Um quadro com texto na tela precisa de pelo menos 2,5 s para ser lido. Um corte de ritmo pode ter 1 a 1,5 s. Um movimento de câmera completo, como um drone se aproximando ou uma panorâmica de 180°, precisa de 3 a 5 s.
- **Os tempos fecham.** Cada quadro começa onde o anterior terminou, e o último termina na duração total. Dois quadros nunca dividem o mesmo intervalo.
- **A transição pertence ao quadro que sai.** Ela descreve como esse quadro passa para o seguinte.
- **Varie a escala.** Alternar plano geral, médio e detalhe dá ritmo. Três planos gerais seguidos cansam.
- **Composição concreta.** Não basta escrever "bonito": diga o que fica em primeiro plano e no fundo, onde está o ponto de atenção (terço esquerdo, centro) e para onde o olhar é conduzido.
- **O prompt de vídeo é autossuficiente.** Uma IA de vídeo não lê o quadro anterior. Cada prompt descreve, sozinho, o sujeito, o ambiente, a luz, a câmera e o movimento, e repete o estilo visual do vídeo. Escreva em inglês, porque os modelos de vídeo respondem melhor. Todo o resto do .md fica em português.

Salve em `<pasta>/storyboard.md`. Para a pasta:

- Se o vídeo for de um cliente com diretório em `~/10-PROJETOS/{NNN.NNN}-{SLUG}/`, use `…/storyboard-<slug-do-video>/` dentro dele.
- Senão, use `./storyboard-<slug-do-video>/` no diretório atual.

Depois valide:

```bash
node <skill>/scripts/validar.mjs <pasta>/storyboard.md
```

O validador confere a numeração contínua, os tempos encadeados, o fim na duração total, os campos obrigatórios e a quantidade de quadros por take. Corrija até passar.

## Passo 3. Mostrar antes de desenhar

Gerar imagem custa dinheiro e tempo. Antes disso, mostre à pessoa um **resumo dos takes**: o nome de cada take, o intervalo e uma linha por quadro. Mostre também os `[CONFIRMAR]` em aberto, e pergunte se pode gerar as imagens. Ajustar texto é barato; regerar imagem não é.

Pule esta pausa só se a pessoa já tiver dito para seguir direto.

## Passo 4. Gerar uma imagem por take

Para cada take, escreva o prompt da imagem seguindo `references/prompt-imagem.md` e salve em `<pasta>/prompts/take-NN.txt`. Depois gere:

```bash
# take 1: define o estilo
node <skill>/scripts/gerar-take.mjs \
  --prompt <pasta>/prompts/take-01.txt --out <pasta>/takes/take-01.png

# takes seguintes: usam o take 1 como referência, para manter o mesmo traço
node <skill>/scripts/gerar-take.mjs \
  --prompt <pasta>/prompts/take-02.txt --out <pasta>/takes/take-02.png \
  --ref <pasta>/takes/take-01.png
```

O script usa a API de imagens da OpenAI. Ele lê `OPENAI_API_KEY` do ambiente ou do primeiro `.env` que encontrar subindo de pasta, e por último de `~/.env`. Se a chave faltar, o script avisa: diga à pessoa para preencher `OPENAI_API_KEY` no `.env`. Nunca peça para ela colar a chave no chat. O .md e os prompts já ficam prontos mesmo sem a imagem.

Um take com mais de 6 quadros não cabe legível em uma linha. Nesse caso, gere a imagem em duas linhas de quadros (o prompt explica como) ou divida o take em `take-03a.png` e `take-03b.png`.

## Passo 5. Conferir cada imagem

Abra cada PNG gerado com a ferramenta Read e compare com o .md:

- a quantidade de quadros e a numeração estão certas?
- os tempos de cada quadro estão corretos?
- os textos estão escritos sem erro de português? (é o erro mais comum: "3 oalheiros" em vez de "3 banheiros")
- algum dado inventado apareceu?
- a composição corresponde ao descrito?

Se algo estiver errado, ajuste o prompt (encurte o texto, reforce o trecho que falhou) e gere de novo. Duas tentativas por take costumam bastar. Se o texto continuar saindo com erro, tire esse texto da imagem: ele já está no .md.

## Passo 6. Entregar

Diga à pessoa:

- onde está a pasta, com `storyboard.md`, `takes/` e `prompts/`;
- quantos takes, quantos quadros e a duração total;
- os `[CONFIRMAR]` que continuam em aberto;
- como usar o .md com IA de vídeo: a seção "Como gerar com IA" no fim do próprio arquivo explica.

Para mudar um quadro depois, edite o .md, valide, reescreva o prompt **só daquele take** e regere só a imagem dele.
