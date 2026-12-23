---
name: storyboard
description: Transforma uma ideia de vídeo em storyboard dividido por takes, numa execução só. Para cada take saem dois arquivos independentes, prontos para enviar sozinhos - uma linha de storyboard em PNG (uma cena por quadro, traço limpo de lápis, número, tempo e descrição embaixo de cada quadro, fiel à realidade do que aparece) e um take-NN.md com o comando de composição, que explica o que acontece em cada cena e serve depois para gerar o prompt de vídeo. Só PNG e .md, nunca PDF ou HTML. Use sempre que alguém pedir storyboard, roteiro visual, decupagem, shot list, "como seria cada cena", "desenha os takes", "monta as cenas do vídeo", roteiro de comercial, institucional, imobiliário, reels, anúncio ou painel de LED, mesmo que não use a palavra storyboard.
---

# Storyboard por take

O vídeo é dividido em **takes**, que são trechos definidos por quem traz a ideia (por exemplo, 3 takes de 10 s). **Cada take é independente**: é gerado, filmado e enviado sozinho, por isso nunca se junta com outro numa mesma imagem ou arquivo.

Para cada take saem exatamente dois arquivos:

1. **`take-NN.png`**: a linha de storyboard do take. Uma linha só, com um quadro por cena, quantas cenas o take tiver, de 1 a 6.
2. **`take-NN.md`**: o comando de composição do take. Diz o que acontece em cada cena: plano, câmera, onde está cada coisa e como passa para a próxima. Depois esse comando vira o prompt do vídeo. Ele também guarda o prompt que desenhou a imagem.

São só esses dois formatos. Nada de PDF, HTML, Word ou slides.

**Tudo numa execução só.** Com as informações em mãos, faça todos os takes em sequência, do primeiro ao último, sem parar para pedir aprovação entre um e outro. A pessoa revisa no fim.

## Vocabulário

- **Take**: um trecho do vídeo com um propósito ("Arco na fachada", "A sala se monta"), com início e fim no tempo do vídeo. Se a pessoa não dividiu, proponha a divisão.
- **Cena**: um momento dentro do take, que vira um quadro na linha. A numeração recomeça em 01 a cada take, porque cada take vive sozinho. Os tempos são os do vídeo: o take 2 de um vídeo de 3 × 10 s vai de 10 s a 20 s.

## 1. Antes de executar

Leia a ideia e veja se você tem:

1. os takes, quantos são e quanto dura cada um, e o que acontece em cada;
2. o formato: 16:9, 9:16 ou 1:1;
3. o estilo do resultado: realista, animação 3D, anime, desenho 2D ou motion graphics. Sem resposta, assuma realista;
4. **a realidade do que aparece**: medidas, quantidades, ordem real de montagem ou uso, e o que existe de verdade no lugar. Fotos de referência ajudam muito.

Se algo essencial faltar, pergunte **tudo numa mensagem só**, uma única vez, e espere a resposta. Depois disso, execute sem novas paradas.

**Nunca invente fatos.** Medidas, jeito de montar, nomes, preços, endereços e telefones vêm da pessoa. O que faltar vai para "A confirmar" como `[CONFIRMAR: …]` e nunca entra no desenho. Se a pessoa disser "cria você", a criatividade fica com você (cenas, câmera, passagens); os fatos continuam sendo dela.

## 2. Para cada take, em ordem

### a) Escreva o `take-NN.md`

Siga `assets/modelo-take.md` à risca. O `assets/exemplo-take.md` mostra um take pronto, com o tamanho e o tom certos.

- **O que acontece:** uma frase dizendo como o take começa, o que muda e como termina. É o que permite emendar takes gerados separadamente.
- **Realidade:** os fatos que o desenho e o vídeo precisam respeitar, para que a cena possa ser executada de verdade. Se nada disso se aplica (uma pessoa falando para a câmera, por exemplo), escreva `não se aplica`.
- **Cenas:** uma por quadro, de 1 a 6. Os tempos encadeiam do início ao fim do take. Cada cena tem uma linha de câmera (`Plano geral · drone acima da cobertura · arco para a direita`) e 1 ou 2 frases sobre o que acontece e onde está cada coisa, terminando com `Passa: corte | contínuo | fusão | fim`. Mais de 6 cenas: divida o take.
- **Ritmo:** um corte de ritmo leva de 1 a 1,5 s, um movimento completo de câmera de 3 a 5 s, e texto na tela fica pelo menos 2,5 s.
- Para escolher câmera e passagem, consulte `references/linguagem-de-camera.md`. A ficha do estilo em `references/estilos.md` ajuda a descrever o resultado.

### b) Escreva o prompt da imagem

Vai na seção "Imagem do take" do mesmo `.md`, seguindo `references/prompt-imagem.md`:

- uma linha só, sempre em `landscape sheet`, com `Exactly N frames in one single row`;
- uma linha por cena, com o mesmo tempo da cena;
- a linha `Real-world facts:` com a Realidade;
- nenhum `[CONFIRMAR]`.

### c) Gere o `take-NN.png`

- **No ChatGPT ou em outra ferramenta que gera imagem:** gere a imagem ali mesmo, com o prompt do take, em PNG. Do take 2 em diante, use a imagem do take 1 como referência de traço, pessoas e cenário. Se a pessoa mandou fotos de referência, use-as.
- **Sem gerador de imagem:** o prompt fica no `.md`, pronto para a pessoa colar no ChatGPT.

### d) Confira antes de passar ao próximo take

Confira estes pontos, sem perguntar nada à pessoa:

- a quantidade de quadros é igual à de cenas;
- os tempos e as legendas batem com o `.md`;
- não há erro de português e os acentos estão certos;
- a realidade está respeitada: medida, quantidade, ordem, nada flutuando, nada inventado.

Se algo falhou, corrija e gere de novo.

## 3. Entregar

Liste os arquivos, em pares por take: `take-01.png` + `take-01.md`, `take-02.png` + `take-02.md`… Diga quantos takes e cenas o vídeo tem, e o que ficou em "A confirmar".

**Onde salvar** (quando houver sistema de arquivos): pergunte à pessoa a pasta antes de criar qualquer uma. Se o vídeo é de um cliente com diretório em `~/10-PROJETOS/{NNN.NNN}-{SLUG}/`, sugira `…/storyboard-<slug-do-video>/` dentro dele.

## Conferência opcional por script

Com Node 18 ou mais novo:

```bash
node <skill>/scripts/validar-take.mjs <pasta-ou-take-01.md>
```

O script reprova:

- título, formato, estilo ou Realidade ausentes;
- cenas fora de ordem ou com tempos que não encadeiam até o fim do take;
- mais de 6 cenas;
- prompt de imagem que não pede PNG ou uma linha só;
- título ou quantidade de quadros errados;
- falta de `Real-world facts`;
- tempos diferentes das cenas;
- dado não confirmado no desenho.

Também avisa quando uma legenda passa de 35 palavras. `<skill>` é a pasta deste SKILL.md. Ao mudar o script, rode `node <skill>/scripts/teste-travas.mjs`.

## No ChatGPT

`assets/instrucoes-chatgpt.md` tem este mesmo fluxo num texto só, para colar nas instruções de um GPT personalizado ou de um projeto do ChatGPT. Junto com ele, envie como arquivos de conhecimento `assets/modelo-take.md`, `assets/exemplo-take.md` e `references/prompt-imagem.md`.
