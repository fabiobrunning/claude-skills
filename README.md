# claude-skills

Skills para agentes de IA, no formato aberto de Agent Skills: uma pasta com `SKILL.md`, mais `references/`, `assets/` e `scripts/`.

| Skill | O que faz |
|---|---|
| [`storyboard`](storyboard/) | Transforma uma ideia de vídeo em storyboard dividido em takes. Gera uma imagem por take, em traço de lápis, pelo GPT, e um `storyboard.md` com enquadramento, ângulo, composição, movimento, transições e um prompt de vídeo para IA em cada quadro. |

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
- `OPENAI_API_KEY` no ambiente ou em um `.env`, para gerar as imagens. Sem a chave, a skill entrega o `storyboard.md` e os prompts, e as imagens podem ser geradas depois.
