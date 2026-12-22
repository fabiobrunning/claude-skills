# claude-skills

Skills para agentes de IA, no formato aberto de Agent Skills: uma pasta com `SKILL.md`, mais `references/`, `assets/` e `scripts/`.

| Skill | O que faz |
|---|---|
| [`storyboard`](storyboard/) | Transforma uma ideia de vídeo em storyboard dividido em takes independentes. Cada take tem uma folha desenhada a lápis no ChatGPT, a partir de um prompt pronto para colar, com cartões P01, P02… (número, tempo, tipo de plano, desenho e uma frase escrita à mão), e um `.md` próprio com a tabela dos quadros e um prompt de vídeo com batidas cronometradas, no estilo escolhido (realista, 3D, anime, 2D ou motion graphics). |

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

- Node 18 ou mais novo, para os scripts.
- Nenhuma chave de API. As folhas dos takes são desenhadas no ChatGPT: a skill prepara um prompt conferido para cada take, pronto para colar.
- `validar.mjs` confere o `storyboard.md`. `separar-takes.mjs` grava um `takes/take-NN.md` por take, para enviar cada trecho sozinho.
- `preparar-take.mjs` só libera o prompt de uma folha quando: o storyboard é válido; não há dado não confirmado; quadros, tempos e título batem com o `.md`; e a orientação da folha está certa. Com `--copiar`, o prompt vai para a área de transferência.
- Testes: `node storyboard/scripts/teste-travas.mjs`.
