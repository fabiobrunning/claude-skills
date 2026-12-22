#!/usr/bin/env node
/**
 * Testa as 7 travas de gerar-take.mjs e o validador, sem chamar a API
 * (usa STORYBOARD_FAKE_API=1). Roda numa pasta temporária e apaga tudo no fim.
 *
 *   node teste-travas.mjs
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const gerar = path.join(here, "gerar-take.mjs");
const validar = path.join(here, "validar.mjs");
const exemplo = path.join(here, "..", "assets", "exemplo-storyboard.md");

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "storyboard-teste-"));
fs.mkdirSync(path.join(dir, "prompts"));
fs.copyFileSync(exemplo, path.join(dir, "storyboard.md"));

const BOM = `Professional storyboard sheet, detailed pencil and ink drawing, black and white with fine hatching. Small title at the top: "TAKE 1 · 0s - 10s".
Exactly 5 cards in a grid of 3 columns and 2 rows.

P01 · "0s - 1,5s" · "PLANO GERAL" · empty room, one board on the left, small arrow right · caption: "A primeira placa encaixa no fundo"
P02 · "1,5s - 3,5s" · "PLANO GERAL" · back wall closed, arrow right · caption: "As placas fecham a parede do fundo"
P03 · "3,5s - 5s" · "PLANO GERAL" · L corner forming, arrow forward · caption: "A parede da direita forma o L"
P04 · "5s - 7,5s" · "PLANO GERAL" · ceiling boards rising, arrows up · caption: "O forro fecha do fundo para a frente"
P05 · "7,5s - 10s" · "PLANO GERAL" · finished room, empty floor · caption: "A sala pronta, e corta para o mapa"

No other text.`;

const prompt = (nome, txt) => { const p = path.join(dir, "prompts", nome); fs.writeFileSync(p, txt); return p; };
const out = (nome) => path.join(dir, "takes", nome);
const run = (args, env = {}) => spawnSync(process.execPath, [gerar, ...args], { cwd: dir, encoding: "utf8", env: { ...process.env, STORYBOARD_FAKE_API: "1", ...env } });

let falhas = 0;
function caso(nome, r, esperaOk, contem) {
  const saida = (r.stdout || "") + (r.stderr || "");
  const ok = (r.status === 0) === esperaOk && (!contem || saida.includes(contem));
  console.log(`${ok ? "PASSOU" : "FALHOU"}  ${nome}`);
  if (!ok) { falhas++; console.log(saida.split("\n").map((l) => "        " + l).join("\n")); }
}

const bom = prompt("take-01.txt", BOM);

// Validador
caso("validador aprova o exemplo", spawnSync(process.execPath, [validar, path.join(dir, "storyboard.md")], { encoding: "utf8" }), true, "Aprovado");

// Trava 7: sem --aprovado
caso("trava 7: recusa sem --aprovado", run(["--prompt", bom, "--out", out("take-01.png")]), false, "falta --aprovado");

// Trava 1: storyboard inválido
const sbRuim = path.join(dir, "ruim.md");
fs.writeFileSync(sbRuim, fs.readFileSync(path.join(dir, "storyboard.md"), "utf8").replace("| 02 | 1,5s–3,5s", "| 02 | 2s–3,5s"));
caso("trava 1: recusa storyboard que não valida", run(["--prompt", bom, "--out", out("take-01.png"), "--storyboard", sbRuim, "--aprovado"]), false, "não passa no validador");

// Trava 2: dado não confirmado no prompt
const ph = prompt("take-01b.txt", BOM.replace('"A sala pronta, e corta para o mapa"', '"Ligue [TELEFONE]"'));
caso("trava 2: recusa [TELEFONE] no prompt", run(["--prompt", ph, "--out", out("take-01b.png"), "--aprovado"]), false, "dado não confirmado");
const cf = prompt("take-01a.txt", BOM.replace("empty room", "[CONFIRMAR: nome da loja] room"));
caso("trava 2: recusa [CONFIRMAR] no prompt", run(["--prompt", cf, "--out", out("take-01a.png"), "--aprovado"]), false, "dado não confirmado");

// Trava 3: quadros e tempos
const tempoErrado = prompt("take-01.txt", BOM.replace('P03 · "3,5s - 5s"', 'P03 · "3,5s - 6s"'));
caso("trava 3: recusa tempo diferente do .md", run(["--prompt", tempoErrado, "--out", out("take-01.png"), "--aprovado"]), false, "o .md diz");
const semQuadro = prompt("take-01.txt", BOM.replace(/^P05 ·.*$/m, "").replace("Exactly 5", "Exactly 4"));
caso("trava 3: recusa quadro faltando", run(["--prompt", semQuadro, "--out", out("take-01.png"), "--aprovado"]), false, "faltam no prompt os quadros P05");
const faixa = prompt("take-01.txt", BOM.replace("TAKE 1 · 0s - 10s", "TAKE 1 · 0s - 12s"));
caso("trava 3: recusa título com tempo errado", run(["--prompt", faixa, "--out", out("take-01.png"), "--aprovado"]), false, "o título diz");

// Trava 4: legenda longa (aviso, não recusa)
const longa = prompt("take-01.txt", BOM.replace('"O forro fecha do fundo para a frente"', '"O forro fecha devagar, placa por placa, do fundo da sala até chegar perto da câmera"'));
caso("trava 4: avisa legenda longa e gera", run(["--prompt", longa, "--out", out("take-01.png"), "--aprovado"]), true, "AVISO: a legenda");

// Trava 5: não sobrescreve
prompt("take-01.txt", BOM);
caso("trava 5: guarda a versão anterior", run(["--prompt", bom, "--out", out("take-01.png"), "--aprovado"]), true, "take-01.v1.png");
const existe = fs.existsSync(out("take-01.v1.png")) && fs.existsSync(out("take-01.png"));
console.log(`${existe ? "PASSOU" : "FALHOU"}  trava 5: take-01.png e take-01.v1.png existem`);
if (!existe) falhas++;

// Trava 6: limite de 3 gerações
caso("trava 6: terceira geração permitida", run(["--prompt", bom, "--out", out("take-01.png"), "--aprovado"]), true, "geração 3 de 3");
caso("trava 6: quarta geração recusada", run(["--prompt", bom, "--out", out("take-01.png"), "--aprovado"]), false, "limite: 3");
caso("trava 6: --forcar libera", run(["--prompt", bom, "--out", out("take-01.png"), "--aprovado", "--forcar"]), true, "OK:");

// --dry-run passa por todas as travas sem gerar
caso("dry-run não exige --aprovado nem chave", run(["--prompt", bom, "--out", out("take-09.png"), "--dry-run"], { STORYBOARD_FAKE_API: "" }), true, '"ok": true');

fs.rmSync(dir, { recursive: true, force: true });
console.log(falhas ? `\n${falhas} teste(s) falharam.` : "\nTodos os testes passaram.");
process.exit(falhas ? 1 : 0);
