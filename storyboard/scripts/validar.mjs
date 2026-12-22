#!/usr/bin/env node
/**
 * Valida um storyboard.md escrito no modelo da skill (assets/modelo-storyboard.md).
 *
 *   node validar.mjs <storyboard.md>
 *
 * Erros reprovam (código de saída 1). Avisos não reprovam.
 * As regras estão em lib/storyboard.mjs, que preparar-take.mjs e separar-takes.mjs também usam.
 */

import fs from "node:fs";
import { lerStoryboard, fmt } from "./lib/storyboard.mjs";

const file = process.argv[2];
if (!file || !fs.existsSync(file)) {
  console.error("Uso: node validar.mjs <storyboard.md>");
  process.exit(1);
}

const r = lerStoryboard(file);
const total = r.takes.reduce((s, t) => s + t.quadros.length, 0);
console.log(`${r.takes.length} takes · ${total} quadros · ${r.duracao === null ? "?" : fmt(r.duracao)}s · resultado: ${r.resultado ?? "?"} · ${r.pendencias} linha(s) com [CONFIRMAR]`);
for (const a of r.avisos) console.log(`AVISO: ${a}`);
for (const e of r.erros) console.log(`ERRO: ${e}`);
if (r.erros.length) { console.log(`Reprovado: ${r.erros.length} erro(s).`); process.exit(1); }
console.log("Aprovado.");
