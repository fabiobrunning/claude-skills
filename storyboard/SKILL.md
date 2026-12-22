---
name: storyboard
description: Transforma uma ideia de vídeo que está na cabeça de alguém em um storyboard simples, que qualquer pessoa entende e que serve para filmar ou para gerar o vídeo por IA. O storyboard é dividido em takes (blocos de quadros definidos por quem traz a ideia). Cada take vira uma imagem de rascunho em traço de lápis, gerada pelo GPT, com os quadros numerados. Junto vem um storyboard.md curto: uma tabela por take e um prompt de vídeo por quadro, escrito no estilo do resultado final (realista, animação 3D, anime, desenho 2D ou motion graphics), pronto para Kling, Veo, Sora ou Runway. Use sempre que alguém pedir storyboard, roteiro visual, decupagem, shot list, plano de filmagem, "como seria cada cena", "desenha os takes", "monta as cenas do vídeo", roteiro de comercial, institucional, imobiliário, reels, anúncio ou painel de LED, ou quiser preparar prompts para gerar vídeo por IA a partir de uma ideia, mesmo que não use a palavra storyboard.
---

# Storyboard

O storyboard tira a ideia da cabeça de quem a teve e a coloca numa forma que outra pessoa entende: o cinegrafista, o editor, o cliente ou uma IA de vídeo.

**O desenho é rascunho; o resultado é real.** As imagens dos takes são esboços a lápis. Elas só servem para mostrar a ordem, o enquadramento e o movimento de cada quadro. Quem dá realismo ao vídeo, ou o estilo escolhido, são os prompts de vídeo. Por isso o esboço é simples e rápido, e o cuidado vai para o que sai no fim.

São duas entregas, e sempre saem juntas:

1. **Uma imagem por take**: uma folha de rascunho com os quadros daquele take lado a lado, cada um com número, tempo e duas linhas de legenda.
2. **Um `storyboard.md`**: curto, escrito para ser lido em dois minutos. Tem uma tabela por take, para quem vai filmar ou aprovar, e um prompt de vídeo por quadro, para a IA. Se a imagem e o .md divergirem, vale o .md.

`<skill>` nos comandos abaixo é a pasta onde este SKILL.md está (por exemplo `~/.claude/skills/storyboard`). Os scripts só precisam do Node 18 ou mais novo.

## Vocabulário

- **Take**: um bloco do vídeo com um propósito só, como "A sala se monta" ou "Como chegar". Tem um intervalo de tempo e vários quadros. **Quem traz a ideia define os takes.** Você só propõe uma divisão quando a pessoa não fizer isso.
- **Quadro**: um plano dentro do take, até o próximo corte ou a próxima etapa. A numeração é contínua no vídeo inteiro (01, 02, 03…), para que qualquer pessoa possa dizer "o quadro 07" sem ambiguidade.

## Passo 1. Entender a ideia

Pergunte o que falta **em uma única mensagem** e espere a resposta. Pergunte só o que a pessoa ainda não disse:

1. O que é o vídeo, para que serve e onde vai passar (reels, TV, painel de LED, site…)?
2. Duração total e formato: 16:9, 9:16 ou 1:1.
3. **Como o vídeo final deve parecer?**
   - realista: filmado ou fotorrealista por IA;
   - animação 3D;
   - anime;
   - desenho 2D;
   - motion graphics.

   Pode haver uma mistura, por exemplo um take realista e um take em motion graphics, como num anúncio que mostra o produto e depois o mapa.
4. Quem vai executar: IA de vídeo, uma equipe filmando, ou os dois?
5. Os takes: quais blocos, em que ordem e, se ela souber, quanto dura cada um.
6. O que **precisa** aparecer, com os dados reais: nomes, endereços, medidas, preços, textos de tela, logo.
7. Tem pessoas em cena? Tem som ou locução?

Se a pessoa não responder à pergunta 3, assuma **realista** e diga isso no .md.

**Nunca invente dados.** Medidas, preços, endereços, telefones e nomes vêm de quem pediu. Quando faltar um dado, escreva `[CONFIRMAR: o que falta]`. Um dado não confirmado nunca entra na imagem nem no prompt.

Se a pessoa disser "pode criar você", a parte criativa fica com você: quadros, câmera e passagens. Os fatos continuam sendo dela.

## Passo 2. Escrever o storyboard.md

Use o modelo em `assets/modelo-storyboard.md`. Ele é curto de propósito: siga o formato, porque o validador lê esse arquivo. O arquivo `assets/exemplo-storyboard.md` mostra um storyboard pronto, com o tamanho e o tom certos. Leia-o antes de escrever o primeiro.

Leia `references/estilos.md` e use a ficha do estilo escolhido. Ela diz o que o "Visual do vídeo" precisa definir: no realista, luz, hora, lente e materiais; no anime, traço e cores. E diz como montar o **bloco de estilo** que vai no fim de cada prompt. Para escolher câmera e passagens com intenção, consulte `references/linguagem-de-camera.md`.

**Como escrever a tabela** (ela é para gente):

- "O que se vê" é uma frase curta, que um cinegrafista entende de primeira. Se a composição importa, ela entra na própria frase: "A placa entra pela esquerda; a quina fica à direita".
- "Câmera" junta plano, ângulo e movimento em poucas palavras: `Geral · altura dos olhos · fixa`.
- "Texto / som" leva o texto exato da tela ou o som principal, ou `—`.
- "Passa para" diz como o quadro passa para o seguinte: `corte`, `contínuo`, `fusão`, `whip pan`…
- Nada de parágrafos dentro da tabela. Se precisou de mais de 15 palavras numa célula, o quadro está fazendo coisas demais: divida-o.

**Como escrever os prompts** (eles são para a IA):

- Escreva em inglês, porque os modelos de vídeo respondem melhor. O resto do .md fica em português.
- Siga a ordem: **duração e formato → o que acontece → câmera → luz e ambiente**. O bloco de estilo vai no fim.
- Cada prompt funciona sozinho: a IA não lê o quadro anterior.
- O realismo, ou o estilo escolhido, está no prompt e não no desenho. No realista, descreva luz (direção, qualidade, hora), lente, materiais e física (peso, sombra de contato).
- Tenha de 40 a 80 palavras. Prompt longo demais faz a IA perder o foco.
- Texto e logo não entram no prompt. Escreva `no text, no logos` e coloque esses elementos na edição.

**Ritmo:**

- Texto na tela fica pelo menos 2,5 s.
- Um corte de ritmo dura de 1 a 1,5 s.
- Um movimento completo de câmera dura de 3 a 5 s.
- Os tempos são encadeados e terminam exatamente na duração total.

Salve em `<pasta>/storyboard.md`. Se o vídeo for de um cliente com diretório em `~/10-PROJETOS/{NNN.NNN}-{SLUG}/`, a pasta é `…/storyboard-<slug-do-video>/` dentro dele. Senão, é `./storyboard-<slug-do-video>/`.

Valide:

```bash
node <skill>/scripts/validar.mjs <pasta>/storyboard.md
```

O validador confere a numeração, os tempos, as células vazias, um prompt para cada quadro e o tamanho dos prompts. Corrija até ele aprovar.

## Passo 3. Mostrar antes de desenhar

Mostre as tabelas dos takes e os `[CONFIRMAR]` em aberto, e pergunte se pode gerar as imagens. Ajustar texto é barato; regerar imagem não é. O script de imagem só roda com `--aprovado`, e essa flag significa que a pessoa viu as tabelas e deu o ok. Se ela mandou seguir direto desde o início, isso já conta como ok.

## Passo 4. Gerar uma imagem por take

Escreva o prompt de cada take seguindo `references/prompt-imagem.md` e salve em `<pasta>/prompts/take-NN.txt`. O prompt é curto: a faixa do take, os quadros e uma linha de desenho por quadro. O formato das linhas dos quadros é fixo, porque o script o compara com o .md. Antes de gerar, teste com `--dry-run`, que roda todas as travas sem gastar nada:

```bash
node <skill>/scripts/gerar-take.mjs --prompt <pasta>/prompts/take-01.txt --out <pasta>/takes/take-01.png --dry-run
node <skill>/scripts/gerar-take.mjs --prompt <pasta>/prompts/take-01.txt --out <pasta>/takes/take-01.png --aprovado
node <skill>/scripts/gerar-take.mjs --prompt <pasta>/prompts/take-02.txt --out <pasta>/takes/take-02.png --ref <pasta>/takes/take-01.png --aprovado
```

O script se recusa a gerar quando:

1. falta `--aprovado`;
2. o `storyboard.md` não passa no validador;
3. o prompt tem um dado não confirmado, como `[CONFIRMAR…]` ou `[TELEFONE]`;
4. os números ou os tempos dos quadros não batem com a tabela do take, ou falta algum quadro;
5. o take já foi gerado 3 vezes. Acima disso, só com `--forcar`.

Ele também avisa quando uma legenda passa de 4 palavras. E nunca sobrescreve uma imagem: a anterior vira `take-01.v1.png`. Quando o script recusar, corrija o que ele apontou. Não tente contornar a trava.

O `--ref` com o take 1 mantém o mesmo traço nos takes seguintes. O script lê a `OPENAI_API_KEY` do ambiente, do primeiro `.env` que achar subindo de pasta ou de `~/.env`. Se a chave faltar, diga à pessoa para preenchê-la no `.env`. Nunca peça a chave no chat. Mesmo sem as imagens, o .md fica pronto e completo.

Se a pessoa forneceu um logo e ele deve aparecer no vídeo, passe o arquivo também como `--ref`. Assim o esboço reserva o lugar do logo.

## Passo 5. Conferir cada imagem

Depois de gerar, o script imprime uma lista de conferência. Abra a imagem, olhe e confira item por item:

- a quantidade de quadros, os números e os tempos;
- a ortografia das legendas, que é o erro mais comum;
- se algum dado inventado apareceu;
- se cada desenho corresponde ao "O que se vê".

Se algo estiver errado, encurte o prompt e gere de novo. Se o mesmo texto continuar saindo errado, tire-o da imagem: ele já está no .md.

## Passo 6. Entregar

Diga à pessoa onde está a pasta (`storyboard.md`, `takes/`, `prompts/`), quantos takes, quadros e segundos o vídeo tem, qual estilo de resultado foi usado e o que ainda falta confirmar.

Para mudar um quadro depois, edite a linha da tabela e o prompt dele, valide e regere só a imagem daquele take.

## Manutenção

Ao mudar os scripts, rode `node <skill>/scripts/teste-travas.mjs`. Ele testa as travas sem chamar a API.
