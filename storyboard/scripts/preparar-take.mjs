#!/usr/bin/env node
/**
 * Confere o prompt da folha de um take e o libera para colar no ChatGPT
 * (ou em qualquer gerador de imagem). Não chama nenhuma API.
 *
 *   node preparar-take.mjs <pasta>/prompts/take-01.txt [--storyboard <pasta>/storyboard.md] [--copiar]
 *
 * TRAVAS (o prompt só é liberado quando todas passam):
 *   1. O storyboard.md precisa passar no validador.
 *   2. O prompt não pode ter dado não confirmado ([CONFIRMAR…], [TELEFONE]…).
 *   3. Os quadros (números e tempos) e o título precisam bater com o take no .md.
 *   4. A orientação da folha precisa bater com a grade (retrato ou paisagem).
 *   5. Se o storyboard tem Realidade (medidas, montagem), o prompt precisa da linha "Real-world facts:".
 *   6. O prompt precisa pedir uma imagem PNG (nunca PDF ou documento).
 * Avisos: legenda com mais de 35 palavras.
 *
 * --copiar põe o prompt na área de transferência (pbcopy no Mac, clip no Windows,
 * xclip ou wl-copy no Linux), pronto para colar.
 */

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { lerStoryboard, checarPromptImagem, numeroDoTake, pad } from "./lib/storyboard.mjs";

function fail(msg) {
  console.error(`RECUSADO: ${msg}`);
  process.exit(1);
}

const args = process.argv.slice(2);
const a = { copiar: false };
for (let i = 0; i < args.length; i++) {
  const k = args[i];
  if (k === "--storyboard") a.storyboard = args[++i];
  else if (k === "--copiar") a.copiar = true;
  else if (k === "-h" || k === "--help") { console.log(fs.readFileSync(new URL(import.meta.url), "utf8").split("*/")[0]); process.exit(0); }
  else if (k.startsWith("--")) fail(`argumento desconhecido: ${k}`);
  else a.prompt = k;
}
if (!a.prompt) fail("uso: node preparar-take.mjs <prompts/take-01.txt> [--storyboard <storyboard.md>] [--copiar]");
if (!fs.existsSync(a.prompt)) fail(`prompt não encontrado: ${a.prompt}`);
const prompt = fs.readFileSync(a.prompt, "utf8").trim();
if (!prompt) fail("o arquivo de prompt está vazio");

// Trava 1
const sbPath = a.storyboard || path.join(path.dirname(path.resolve(a.prompt)), "..", "storyboard.md");
if (!fs.existsSync(sbPath)) fail(`storyboard.md não encontrado em ${sbPath}. Use --storyboard <caminho>.`);
const sb = lerStoryboard(sbPath);
if (sb.erros.length) fail(`o storyboard.md não passa no validador (${sb.erros.length} erro(s)). Rode validar.mjs e corrija antes.\n  - ${sb.erros.join("\n  - ")}`);

// Travas 2 e 3
const id = numeroDoTake(a.prompt);
if (!id) fail('não consegui saber o take pelo nome do arquivo. Use "take-01.txt" (ou take-03a.txt, take-03b.txt).');
const take = sb.takes.find((t) => t.n === id.n);
if (!take) fail(`o Take ${id.n} não existe no storyboard.md`);
const chk = checarPromptImagem(prompt, take, id.parte, { realidadeAplica: sb.realidadeAplica });
for (const w of chk.avisos) console.log(`AVISO: ${w}`);
if (chk.erros.length) fail(`o prompt da folha do Take ${id.n} não bate com o storyboard.md:\n  - ${chk.erros.join("\n  - ")}`);

// Trava 6: a saída é PNG, nunca PDF ou documento
if (!/output:\s*one single png image/i.test(prompt)) fail('o prompt precisa começar com "Output: one single PNG image, not a PDF or document." A folha é sempre uma imagem PNG.');

// Trava 4: orientação da folha pela grade (references/prompt-imagem.md)
const vertical = /9\s*:\s*16/.test(sb.formato || "");
const nq = chk.quadros.length;
const retrato = nq <= 3 ? false : nq <= 6 ? vertical : true;
const esperado = retrato ? "portrait sheet" : "landscape sheet";
const diz = /portrait sheet/i.test(prompt) ? "portrait sheet" : /landscape sheet/i.test(prompt) ? "landscape sheet" : null;
if (!diz) fail(`o prompt não diz a orientação da folha. Para ${nq} quadros em ${sb.formato || "?"}, escreva "${esperado}" na primeira linha.`);
if (diz !== esperado) fail(`o prompt pede "${diz}", mas ${nq} quadros em ${sb.formato || "?"} pedem "${esperado}" (veja a Grade em references/prompt-imagem.md).`);

let copiado = false;
if (a.copiar) {
  const cmds = process.platform === "darwin" ? [["pbcopy", []]] : process.platform === "win32" ? [["clip", []]] : [["wl-copy", []], ["xclip", ["-selection", "clipboard"]]];
  for (const [c, as] of cmds) {
    const r = spawnSync(c, as, { input: prompt });
    if (r.status === 0) { copiado = true; break; }
  }
  if (!copiado) console.log("AVISO: não consegui copiar para a área de transferência; copie o texto do arquivo.");
}

const nome = `take-${pad(id.n)}${id.parte}`;
console.log(`
PRONTO: ${a.prompt}${copiado ? " (copiado para a área de transferência)" : ""}
Take ${id.n} · ${nq} quadros (${chk.quadros.map((q) => pad(q.n)).join(", ")}) · folha em ${retrato ? "retrato" : "paisagem"}

No ChatGPT:
  1. Abra uma conversa nova.${id.n > 1 ? `\n  2. Anexe a folha do take 1 (takes/take-01.png), para manter o traço, as pessoas e o cenário.` : ""}
  ${id.n > 1 ? "3" : "2"}. Cole o prompt e envie.
  ${id.n > 1 ? "4" : "3"}. Baixe a imagem em PNG (se oferecer PDF, peça "só a imagem PNG") e salve como takes/${nome}.png.

Depois confira:
  [ ] ${nq} quadros, cada um com número, tempo e descrição embaixo
  [ ] os tempos iguais aos da tabela do Take ${id.n}${sb.realidadeAplica ? "\n  [ ] a realidade respeitada: medidas, quantidades, ordem de montagem, nada flutuando ou faltando" : ""}
  [ ] as legendas sem erro de português e com acentos
  [ ] nenhum dado inventado: telefone, preço, nome, endereço
  [ ] cada desenho corresponde ao "O que se vê" da tabela
  [ ] as pessoas e o cenário são os mesmos da folha do take 1
Se algo falhar, peça a correção na mesma conversa ("corrija só o quadro 03: …") ou ajuste o prompt e gere de novo.`);
