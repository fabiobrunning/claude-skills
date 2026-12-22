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

const BOM = `Simple hand-drawn storyboard sheet, landscape, pencil sketch, black and white.

Top: a black rounded header bar with white bold text "1. A SALA SE MONTA (0s - 10s)".
Below: exactly 5 vertical 9:16 panels in one row, left to right.

01 · "0s - 1,5s" · empty room, one board on the left, arrow right · "Cena: Primeira placa" / "Mov.: Fixa"
02 · "1,5s - 3,5s" · back wall closed, arrow right · "Cena: Parede do fundo" / "Mov.: Para a direita"
03 · "3,5s - 5s" · L corner forming, arrow forward · "Cena: Parede em L" / "Mov.: Para a frente"
04 · "5s - 7,5s" · ceiling boards rising, arrows up · "Cena: Forro" / "Mov.: De trás para frente"
05 · "7,5s - 10s" · finished room, empty floor · "Cena: Sala pronta" / "Transição: Corte seco"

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
const ph = prompt("take-01b.txt", BOM.replace('"Cena: Sala pronta"', '"Cena: [TELEFONE]"'));
caso("trava 2: recusa [TELEFONE] no prompt", run(["--prompt", ph, "--out", out("take-01b.png"), "--aprovado"]), false, "dado não confirmado");
const cf = prompt("take-01a.txt", BOM.replace("empty room", "[CONFIRMAR: nome da loja] room"));
caso("trava 2: recusa [CONFIRMAR] no prompt", run(["--prompt", cf, "--out", out("take-01a.png"), "--aprovado"]), false, "dado não confirmado");

// Trava 3: quadros e tempos
const tempoErrado = prompt("take-01.txt", BOM.replace('03 · "3,5s - 5s"', '03 · "3,5s - 6s"'));
caso("trava 3: recusa tempo diferente do .md", run(["--prompt", tempoErrado, "--out", out("take-01.png"), "--aprovado"]), false, "o .md diz");
const semQuadro = prompt("take-01.txt", BOM.replace(/^05 ·.*$/m, "").replace("exactly 5", "exactly 4"));
caso("trava 3: recusa quadro faltando", run(["--prompt", semQuadro, "--out", out("take-01.png"), "--aprovado"]), false, "faltam no prompt os quadros 05");
const faixa = prompt("take-01.txt", BOM.replace("(0s - 10s)", "(0s - 12s)"));
caso("trava 3: recusa faixa do topo com tempo errado", run(["--prompt", faixa, "--out", out("take-01.png"), "--aprovado"]), false, "faixa do topo");

// Trava 4: legenda longa (aviso, não recusa)
const longa = prompt("take-01.txt", BOM.replace('"Cena: Forro"', '"Cena: O forro fecha do fundo para a frente"'));
caso("trava 4: avisa legenda longa e gera", run(["--prompt", longa, "--out", out("take-01.png"), "--aprovado"]), true, "AVISO: legenda");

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
