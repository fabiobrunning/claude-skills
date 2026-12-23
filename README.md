# claude-skills

Skills para agentes de IA, no formato aberto de Agent Skills: uma pasta com `SKILL.md`, mais `references/`, `assets/` e `scripts/`.

| Skill | O que faz |
|---|---|
| [`storyboard`](storyboard/) | Transforma uma ideia de vídeo em storyboard dividido em takes independentes. Cada take tem uma linha de storyboard em PNG e um .md com a composição das cenas, com cartões P01, P02… (número, tempo, tipo de plano, desenho e uma frase escrita à mão), e um `.md` próprio com a tabela dos quadros e um prompt de vídeo com batidas cronometradas, no estilo escolhido (realista, 3D, anime, 2D ou motion graphics). |

## Como instalar

**Claude Code**: copie a pasta para `~/.claude/skills/`. Assim a skill vale em todos os projetos:

```bash
git clone https://github.com/fabiobrunning/claude-skills.git
cp -R claude-skills/storyboard ~/.claude/skills/
```

Para valer só em um projeto, copie para `.claude/skills/` dentro dele.

**Claude.ai e app Claude**: compacte a pasta (`zip -r storyboard.zip storyboard`) e envie em *Configurações → Capacidades → Skills*.

**Outras ferramentas** compatíveis com Agent Skills, como Codex, Cursor e Gemini CLI: coloque a pasta no diretório de skills da ferramenta. Se a ferramenta não tiver suporte a skills, aponte o agente para o `SKILL.md` e peça que ele siga as instruções.

## Requisitos da skill storyboard

- Nenhuma chave de API. A skill roda numa execução só: para cada take entrega `take-NN.png` (uma linha de storyboard, uma cena por quadro) e `take-NN.md` (o comando de composição das cenas, que depois vira o prompt do vídeo). Só PNG e .md.
- **No ChatGPT:** cole `storyboard/assets/instrucoes-chatgpt.md` nas instruções de um GPT personalizado ou de um projeto, e envie como conhecimento `assets/modelo-take.md`, `assets/exemplo-take.md` e `references/prompt-imagem.md`. O ChatGPT gera as imagens e os .md de todos os takes de uma vez.
- **No Claude:** a skill escreve os `take-NN.md`; o prompt da imagem de cada take fica no próprio .md, para colar no ChatGPT.
- Conferência opcional (Node 18+): `node storyboard/scripts/validar-take.mjs <pasta>`. Testes: `node storyboard/scripts/teste-travas.mjs`.
