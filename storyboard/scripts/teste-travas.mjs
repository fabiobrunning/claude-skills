#!/usr/bin/env node
/**
 * Testa o validador, o separar-takes.mjs e as travas do preparar-take.mjs.
 * Não chama nenhuma API. Roda numa pasta temporária e apaga tudo no fim.
 *
 *   node teste-travas.mjs
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const preparar = path.join(here, "preparar-take.mjs");
const validar = path.join(here, "validar.mjs");
const separar = path.join(here, "separar-takes.mjs");
const exemplo = path.join(here, "..", "assets", "exemplo-storyboard.md");

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "storyboard-teste-"));
fs.mkdirSync(path.join(dir, "prompts"));
const sb = path.join(dir, "storyboard.md");
fs.copyFileSync(exemplo, sb);

const BOM = `Professional storyboard sheet, portrait sheet, detailed pencil and ink drawing, black and white with fine hatching. Small title at the top: "TAKE 1 · 0s - 10s".
Exactly 5 cards in a grid of 3 columns and 2 rows.

P01 · "0s - 1,5s" · "PLANO GERAL" · empty room, one board on the left, small arrow right · caption: "A primeira placa encaixa no fundo"
P02 · "1,5s - 3,5s" · "PLANO GERAL" · back wall closed, arrow right · caption: "As placas fecham a parede do fundo"
P03 · "3,5s - 5s" · "PLANO GERAL" · L corner forming, arrow forward · caption: "A parede da direita forma o L"
P04 · "5s - 7,5s" · "PLANO GERAL" · ceiling boards rising, arrows up · caption: "O forro fecha do fundo para a frente"
P05 · "7,5s - 10s" · "PLANO GERAL" · finished room, empty floor · caption: "A sala pronta, e corta para o mapa"

No other text.`;

const prompt = (nome, txt) => { const p = path.join(dir, "prompts", nome); fs.writeFileSync(p, txt); return p; };
const node = (script, args) => spawnSync(process.execPath, [script, ...args], { cwd: dir, encoding: "utf8" });

let falhas = 0;
function caso(nome, r, esperaOk, contem) {
  const saida = (r.stdout || "") + (r.stderr || "");
  const ok = (r.status === 0) === esperaOk && (!contem || saida.includes(contem));
  console.log(`${ok ? "PASSOU" : "FALHOU"}  ${nome}`);
  if (!ok) { falhas++; console.log(saida.split("\n").map((l) => "        " + l).join("\n")); }
}

caso("validador aprova o exemplo", node(validar, [sb]), true, "Aprovado");
caso("separar-takes grava um .md por take", node(separar, [sb]), true, "take-02.md");
const t2 = fs.existsSync(path.join(dir, "takes", "take-02.md")) ? fs.readFileSync(path.join(dir, "takes", "take-02.md"), "utf8") : "";
const sozinho = t2.includes("| Duração |") && t2.includes("## Take 2") && t2.includes("**Prompt do take") && !t2.includes("## Take 1");
console.log(`${sozinho ? "PASSOU" : "FALHOU"}  take-02.md tem o cabeçalho e só o take 2`);
if (!sozinho) falhas++;

const bom = prompt("take-01.txt", BOM);
caso("prompt certo é liberado", node(preparar, [bom]), true, "PRONTO");

const sbRuim = path.join(dir, "ruim.md");
fs.writeFileSync(sbRuim, fs.readFileSync(sb, "utf8").replace("| 02 | 1,5s–3,5s", "| 02 | 2s–3,5s"));
caso("trava 1: recusa storyboard que não valida", node(preparar, [bom, "--storyboard", sbRuim]), false, "não passa no validador");
caso("trava 1: separar-takes recusa storyboard que não valida", node(separar, [sbRuim]), false, "não passa no validador");

caso("trava 2: recusa [TELEFONE]", node(preparar, [prompt("take-01a.txt", BOM.replace('"A sala pronta, e corta para o mapa"', '"Ligue [TELEFONE]"'))]), false, "dado não confirmado");
caso("trava 2: recusa [CONFIRMAR]", node(preparar, [prompt("take-01b.txt", BOM.replace("empty room", "[CONFIRMAR: nome da loja] room"))]), false, "dado não confirmado");

caso("trava 3: recusa tempo diferente do .md", node(preparar, [prompt("take-01.txt", BOM.replace('P03 · "3,5s - 5s"', 'P03 · "3,5s - 6s"'))]), false, "o .md diz");
caso("trava 3: recusa quadro faltando", node(preparar, [prompt("take-01.txt", BOM.replace(/^P05 ·.*$/m, "").replace("Exactly 5", "Exactly 4"))]), false, "faltam no prompt os quadros P05");
caso("trava 3: recusa título com tempo errado", node(preparar, [prompt("take-01.txt", BOM.replace("TAKE 1 · 0s - 10s", "TAKE 1 · 0s - 12s"))]), false, "o título diz");

caso("trava 4: recusa orientação errada", node(preparar, [prompt("take-01.txt", BOM.replace("portrait sheet", "landscape sheet"))]), false, 'pedem "portrait sheet"');
caso("trava 4: recusa orientação ausente", node(preparar, [prompt("take-01.txt", BOM.replace("portrait sheet, ", ""))]), false, "não diz a orientação");

caso("aviso: legenda longa não recusa", node(preparar, [prompt("take-01.txt", BOM.replace('"O forro fecha do fundo para a frente"', '"O forro fecha devagar, placa por placa, do fundo da sala até chegar perto da câmera"'))]), true, "AVISO: a legenda");

const t2prompt = `Use the attached sheet only as a style reference. Professional storyboard sheet, landscape sheet, detailed pencil and ink drawing. Small title at the top: "TAKE 2 · 10s - 15s".
Exactly 2 cards in one row.

P06 · "10s - 12,5s" · "VISTA AÉREA" · overhead map, arrow up the right road · caption: "A seta sobe até o viaduto"
P07 · "12,5s - 15s" · "VISTA AÉREA" · arrow turns and goes down to the store · caption: "A seta faz o retorno e chega na loja"`;
caso("take 2 pede para anexar a folha do take 1", node(preparar, [prompt("take-02.txt", t2prompt)]), true, "Anexe a folha do take 1");

fs.rmSync(dir, { recursive: true, force: true });
console.log(falhas ? `\n${falhas} teste(s) falharam.` : "\nTodos os testes passaram.");
process.exit(falhas ? 1 : 0);
