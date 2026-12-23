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

const BOM = `Output: one single PNG image, not a PDF or document.
Professional advertising storyboard sheet, portrait sheet, clean black line-art sketches with light grey shading, confident loose pencil lines, accurate proportions, white background. Small title at the top: "TAKE 1 · 0s - 10s".
Exactly 7 frames in a grid of 3 columns and 3 rows, left to right, top to bottom (3, 3, then 1 centered), with white space between them. Each frame is a vertical 9:16 drawing with a thin black border. Under each frame, typed text in a simple dark grey font: the frame number and time in pink, then the description.
Real-world facts: ceiling height 2.40 m; back wall 3.00 m wide, right side wall 5.00 m wide; order of work: metal tracks on floor and ceiling, then vertical steel studs every 0.60 m (6 on the back wall, 10 on the side wall), then gypsum boards of 1.20 x 1.80 m screwed on HORIZONTALLY in two rows of 1.20 m height, with one straight horizontal seam at 1.20 m from the floor; each back-wall row is one full board plus a 1.20 m cut piece, each side-wall row is two full boards plus a 1.40 m piece; then a drywall ceiling on a steel grid; then taped seams. Boards are always fixed to studs, never floating.
Setting: the same empty room in every frame, same fixed camera at eye level looking at the corner between the back wall and the right side wall, bare concrete floor, daylight from a window on the left.

01 · "0s - 1s" · metal U-tracks fixed along the floor and ceiling lines of both walls, room otherwise empty · caption: "01. [0s–1s] Plano geral, câmera fixa: as guias metálicas aparecem presas no piso e no teto."
02 · "1s - 2s" · vertical steel studs standing in the tracks every 0.60 m along both walls, open frame visible · caption: "02. [1s–2s] Os montantes encaixam nas guias, a cada 60 cm, nas duas paredes."
03 · "2s - 3,5s" · back wall: bottom row closed with one horizontal board and one cut piece screwed to the studs, top half still open frame · caption: "03. [2s–3,5s] A fileira de baixo do fundo fecha: uma placa deitada e um pedaço."
04 · "3,5s - 4,5s" · back wall fully closed, two horizontal rows, one straight seam at mid-height, side wall still open frame · caption: "04. [3,5s–4,5s] A fileira de cima fecha o fundo; a emenda fica a 1,20 m do chão."
05 · "4,5s - 6s" · side wall closed in two horizontal rows with the same mid-height seam, ceiling still open · caption: "05. [4,5s–6s] A lateral de 5 m fecha nas duas fileiras, com a mesma emenda."
06 · "6s - 7,5s" · steel ceiling grid in place, ceiling boards covering it from the back wall toward the camera, small arrow toward the viewer · caption: "06. [6s–7,5s] A estrutura do forro aparece e as placas fecham o teto, do fundo para a frente."
07 · "7,5s - 10s" · finished room, seams taped and smooth, bold text on the floor area: "TUDO PARA UMA" and below, larger, "OBRA LIMPA" · caption: "07. [7,5s–10s] Sala pronta e parada, com a frase na tela; corte seco para o mapa."

No other text, logos or watermarks. Spell the Portuguese text exactly as written, with accents.`;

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
fs.writeFileSync(sbRuim, fs.readFileSync(sb, "utf8").replace("| 02 | 1s–2s", "| 02 | 1,5s–2s"));
caso("trava 1: recusa storyboard que não valida", node(preparar, [bom, "--storyboard", sbRuim]), false, "não passa no validador");
caso("trava 1: separar-takes recusa storyboard que não valida", node(separar, [sbRuim]), false, "não passa no validador");

caso("trava 2: recusa [TELEFONE]", node(preparar, [prompt("take-01a.txt", BOM.replace('para o mapa."', 'para o mapa. Ligue [TELEFONE]"'))]), false, "dado não confirmado");
caso("trava 2: recusa [CONFIRMAR]", node(preparar, [prompt("take-01b.txt", BOM.replace("the same empty room", "the same [CONFIRMAR: nome da loja] room"))]), false, "dado não confirmado");

caso("trava 3: recusa tempo diferente do .md", node(preparar, [prompt("take-01.txt", BOM.replace('03 · "2s - 3,5s"', '03 · "2s - 4s"'))]), false, "o .md diz");
caso("trava 3: recusa quadro faltando", node(preparar, [prompt("take-01.txt", BOM.replace(/^07 ·.*$/m, "").replace("Exactly 7", "Exactly 6"))]), false, "faltam no prompt os quadros 07");
caso("trava 3: recusa título com tempo errado", node(preparar, [prompt("take-01.txt", BOM.replace("TAKE 1 · 0s - 10s", "TAKE 1 · 0s - 12s"))]), false, "o título diz");

caso("trava 5: recusa prompt sem a realidade", node(preparar, [prompt("take-01.txt", BOM.replace(/^Real-world facts:.*$/m, ""))]), false, "Real-world facts");
caso("trava 6: recusa prompt que não pede PNG", node(preparar, [prompt("take-01.txt", BOM.replace(/^Output:.*$/m, ""))]), false, "PNG");
caso("trava 4: recusa orientação errada", node(preparar, [prompt("take-01.txt", BOM.replace("portrait sheet", "landscape sheet"))]), false, 'pedem "portrait sheet"');
caso("trava 4: recusa orientação ausente", node(preparar, [prompt("take-01.txt", BOM.replace("portrait sheet, ", ""))]), false, "não diz a orientação");

caso("aviso: legenda longa não recusa", node(preparar, [prompt("take-01.txt", BOM.replace("do fundo para a frente.", "do fundo para a frente, placa por placa, devagar, com a estrutura metálica aparecendo antes e cada placa parafusada no lugar, até chegar bem perto da câmera, que continua parada o tempo todo."))]), true, "AVISO: a legenda");

const t2prompt = `Output: one single PNG image, not a PDF or document.
Use the attached sheet only as a style reference: same drawing style, layout and caption typography. New content below.
Professional advertising storyboard sheet, landscape sheet, clean black line-art sketches with light grey shading, confident loose pencil lines, white background. Small title at the top: "TAKE 2 · 10s - 15s".
Exactly 2 frames in one row, left to right, with white space between them. Each frame is a vertical 9:16 drawing with a thin black border. Under each frame, typed text in a simple dark grey font: the frame number and time in pink, then the description; a second line with a pink italic label.
Real-world facts: the route goes 600 m up the right road to the overpass, makes a U-turn, then 1 km down the opposite frontage road to the store; the diagram is not to scale.
Setting: the same simple overhead road diagram in both frames: two broad parallel roads and a horizontal overpass near the top, no cars, no buildings.

08 · "10s - 12,5s" · a thick arrow rising along the right road and starting to turn left at the overpass · caption: "08. [10s–12,5s] Vista de cima, fixa: a seta sobe pela pista da direita até o viaduto." · label: "TEXTO NA TELA: 600 m ↑ · RETORNO NO VIADUTO"
09 · "12,5s - 15s" · the arrow completes the U-turn and runs down the left road to a round destination marker at the bottom left · caption: "09. [12,5s–15s] A seta faz o retorno e desce pela marginal até a loja; volta ao take 1." · label: "TEXTO NA TELA: 1 km ↓ · MARGINAL OPOSTA"

No other text, logos or watermarks. Spell the Portuguese text exactly as written, with accents.`;
caso("take 2 pede para anexar a folha do take 1", node(preparar, [prompt("take-02.txt", t2prompt)]), true, "Anexe a folha do take 1");

fs.rmSync(dir, { recursive: true, force: true });
console.log(falhas ? `\n${falhas} teste(s) falharam.` : "\nTodos os testes passaram.");
process.exit(falhas ? 1 : 0);
