#!/usr/bin/env node
/**
 * Testa o validar-take.mjs com o exemplo da skill e com versões quebradas dele.
 *
 *   node teste-travas.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validarTake } from "./validar-take.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const BOM = fs.readFileSync(path.join(here, "..", "assets", "exemplo-take.md"), "utf8");

let falhas = 0;
function caso(nome, texto, esperaOk, contem) {
  const r = validarTake(texto);
  const saida = [...r.erros, ...r.avisos].join("\n");
  const ok = (r.erros.length === 0) === esperaOk && (!contem || saida.includes(contem));
  console.log(`${ok ? "PASSOU" : "FALHOU"}  ${nome}`);
  if (!ok) { falhas++; console.log(saida.split("\n").map((l) => "        " + l).join("\n")); }
}

caso("o exemplo é aprovado", BOM, true);
caso("recusa sem título", BOM.replace(/^# Take.*$/m, "# Fachada"), false, "falta o título");
caso("recusa sem Realidade", BOM.replace("**Realidade:**", "**Notas:**"), false, "Realidade");
caso("recusa tempo que não encadeia", BOM.replace("**02 · 1,5s–3,5s**", "**02 · 2s–3,5s**"), false, "a anterior terminou em 1,5s");
caso("recusa take que não fecha no fim", BOM.replace("**03 · 3,5s–5s**", "**03 · 3,5s–4,5s**"), false, "o take termina em 5s");
caso("recusa cena fora de ordem", BOM.replace("**03 · 3,5s–5s**", "**04 · 3,5s–5s**"), false, "esperava a cena 03");
caso("recusa prompt que não pede PNG", BOM.replace(/^Output:.*$/m, ""), false, "PNG");
caso("recusa prompt que não pede uma linha", BOM.replace("in one single row", "in a grid"), false, "one single row");
caso("recusa quantidade de quadros errada", BOM.replace("Exactly 3 frames", "Exactly 4 frames"), false, "pede 4 quadros");
caso("recusa título da imagem errado", BOM.replace('"TAKE 1 · 0s - 5s"', '"TAKE 1 · 0s - 6s"'), false, "o título da imagem diz");
caso("recusa tempo da imagem diferente da cena", BOM.replace('02 · "1,5s - 3,5s"', '02 · "1,5s - 3s"'), false, "o prompt da imagem diz 1,5s - 3s");
caso("recusa cena sem linha na imagem", BOM.replace(/^03 · ".*$/m, ""), false, "a cena 03 não tem linha");
caso("recusa prompt sem Real-world facts", BOM.replace(/^Real-world facts:.*$/m, ""), false, "Real-world facts");
caso("aceita sem Real-world facts quando não se aplica", BOM.replace(/\*\*Realidade:\*\*[\s\S]*?\n\n/, "**Realidade:** não se aplica\n\n").replace(/^Real-world facts:.*$/m, ""), true);
caso("recusa [CONFIRMAR] no desenho", BOM.replace("front facade as in the photo", "front facade with [CONFIRMAR: nome do prédio]"), false, "dado não confirmado");
caso("recusa [TELEFONE] no desenho", BOM.replace('desacelera e para."', 'desacelera e para. Ligue [TELEFONE]"'), false, "dado não confirmado");
caso("aceita [CONFIRMAR] fora do desenho", BOM.replace("**A confirmar:** nada", "**A confirmar:** [CONFIRMAR: andar do apartamento]"), true);
caso("avisa legenda longa sem recusar", BOM.replace('desacelera e para."', 'desacelera e para, segurando o quadro parado por um instante para que o espectador veja a fachada lateral inteira, a rua com os carros embaixo e os prédios de tijolo vizinhos ao lado."'), true, "legenda tem");

console.log(falhas ? `\n${falhas} teste(s) falharam.` : "\nTodos os testes passaram.");
process.exit(falhas ? 1 : 0);
