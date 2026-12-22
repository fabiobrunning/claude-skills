# Estilos do resultado final

O esboço é sempre o mesmo traço de lápis. O que muda com o estilo é o **prompt de vídeo**. Para cada estilo há três coisas:

- **Definir uma vez**: o que vai no "Visual do vídeo" do .md;
- **Bloco de estilo**: o trecho em inglês que fecha cada prompt;
- **Evitar**: o que entra como restrição.

Monte o bloco de estilo a partir do que você definiu, em vez de copiar o exemplo.

---

## Realista (filmado ou fotorrealista por IA)

O realismo vem da luz, da lente e da física, e não de palavras como "realistic". Uma IA só gera uma cena crível quando sabe de onde vem a luz, como ela é, que lente filma e como os objetos pesam.

**Definir uma vez:**
- **Luz:** de onde vem (janela à esquerda, sol a oeste), qual a qualidade (suave e difusa, ou dura com sombra marcada) e que hora é (manhã, golden hour, noite com luz de tungstênio). Diga a temperatura de cor quando importar: luz quente a 3200 K, luz do dia a 5600 K.
- **Lente e câmera:** a distância focal (24 mm para ambientes, 35 mm para pessoas, 50–85 mm para produto e rosto, macro para detalhe) e o apoio da câmera (tripé, gimbal, drone, na mão).
- **Profundidade de campo:** fundo desfocado ou tudo em foco.
- **Materiais:** os reais e com textura, como madeira com veio, gesso fosco, aço escovado ou casca de pão crocante.
- **Cor:** a paleta e o tratamento, como neutro natural, quente ou frio e limpo.
- **Física:** peso, sombra de contato, reflexo, vapor, poeira no ar. Diga se algo deve **não** acontecer, como "sem poeira" numa obra limpa.

**Bloco de estilo (exemplo):**
`Photorealistic live-action footage, shot on a full-frame cinema camera, 24 mm lens, soft daylight from a window on the left, gentle natural shadows, true-to-life materials and textures, accurate physics and contact shadows, subtle film grain, natural color grade.`

**Evitar:** `no CGI look, no plastic surfaces, no warped geometry, no extra fingers, no morphing objects, no text, no logos`.

**Para quem filma:** a mesma ficha vale como roteiro de luz e lente da equipe.

---

## Animação 3D

**Definir uma vez:** o grau de estilização (personagens com proporções exageradas ou quase reais), os materiais (emborrachado, plástico fosco, tecido), a luz de estúdio (luz principal, de preenchimento e de contorno), a paleta e o ritmo dos movimentos (elástico ou suave).

**Bloco de estilo (exemplo):**
`Stylized 3D animated film look, soft global illumination, warm key light and cool rim light, rounded friendly shapes, subsurface scattering on skin, clean saturated palette, smooth expressive motion with gentle squash and stretch.`

**Evitar:** `no photorealism, no uncanny faces, no flickering textures, no text, no logos`.

---

## Anime

**Definir uma vez:** o traço (contorno fino ou grosso), a sombra (cel shading com uma ou duas camadas), o fundo (pintado e detalhado, ou simples), a paleta, o clima de luz (céu de fim de tarde, néon) e os recursos de linguagem (linhas de velocidade, close dramático).

**Bloco de estilo (exemplo):**
`Japanese 2D anime style, clean ink line art, two-tone cel shading, richly painted background, vivid sky gradients, expressive eyes, cinematic anime camera framing, limited animation feel.`

**Evitar:** `no 3D render look, no photorealism, no inconsistent character design, no text, no logos`.

---

## Desenho 2D

**Definir uma vez:** a técnica (vetor chapado, textura de papel, aquarela, recorte), o contorno (com ou sem), a paleta em hex, se houver uma, e o movimento (quadro a quadro, ou recortes deslizando).

**Bloco de estilo (exemplo):**
`Flat 2D illustrated animation, bold simple shapes, thick clean outlines, limited palette of <cores>, subtle paper texture, playful bouncy motion.`

**Evitar:** `no gradients overload, no 3D shading, no photorealism, no text, no logos`.

---

## Motion graphics

Serve para mapas, trajetos, números, infográficos e marcas. Aqui a IA erra muito. Com frequência, é melhor animar no editor (After Effects, CapCut, Remotion) e usar o prompt só como referência de movimento.

**Definir uma vez:** o fundo, as cores em hex, as formas (linhas grossas, cantos arredondados), a tipografia (que entra na edição), a curva de animação (suave, ou com rebote) e o que fica parado e o que se move.

**Bloco de estilo (exemplo):**
`Minimalist flat motion graphics, solid black background, thick rounded orange (#F28C28) lines, clean geometric shapes, smooth ease-in-out animation, locked camera, high contrast for LED displays.`

**Evitar:** `no camera shake, no 3D perspective, no clutter, no letters, no numbers, no logos`.

---

## Mistura de estilos

Quando os takes têm estilos diferentes, escreva um bloco de estilo para cada take na seção "Prompts para IA" e identifique cada um ("Bloco de estilo do take 1", "Bloco de estilo do take 2"). Na tabela de cabeçalho, ponha os dois estilos, por exemplo `Realista (take 1) · Motion graphics (take 2)`.
