#!/usr/bin/env node
/**
 * Separa cada take do storyboard.md num arquivo próprio, para enviar sozinho
 * (junto com a imagem do take) para a IA de vídeo ou para quem vai filmar.
 *
 *   node separar-takes.mjs <pasta>/storyboard.md
 *
 * Gera <pasta>/takes/take-01.md, take-02.md… Cada um leva o cabeçalho do vídeo
 * (título, duração, formato, resultado, visual, som) e o take completo, com a
 * tabela e o prompt. Só roda se o storyboard.md passar no validador.
 */

import fs from "node:fs";
import path from "node:path";
import { lerStoryboard, pad, fmt } from "./lib/storyboard.mjs";

const file = process.argv[2];
if (!file || !fs.existsSync(file)) {
  console.error("Uso: node separar-takes.mjs <storyboard.md>");
  process.exit(1);
}
const sb = lerStoryboard(file);
if (sb.erros.length) {
  console.error(`RECUSADO: o storyboard.md não passa no validador (${sb.erros.length} erro(s)). Rode validar.mjs e corrija antes.`);
  process.exit(1);
}

const cabecalho = sb.linhas.slice(0, sb.cabecalhoFim).join("\n").replace(/\n-{3,}\s*$/m, "").trimEnd();
const dir = path.join(path.dirname(path.resolve(file)), "takes");
fs.mkdirSync(dir, { recursive: true });

for (const t of sb.takes) {
  const corpo = sb.linhas.slice(t.linhaIdx, t.fimIdx).join("\n").replace(/\n-{3,}\s*$/m, "").trimEnd();
  const conteudo = `${cabecalho}\n\n> Este arquivo é o Take ${t.n} de ${sb.takes.length} (${fmt(t.ini)}s–${fmt(t.fim)}s). Ele vale sozinho: envie com a imagem takes/take-${pad(t.n)}.png.\n\n---\n\n${corpo}\n`;
  const out = path.join(dir, `take-${pad(t.n)}.md`);
  fs.writeFileSync(out, conteudo);
  console.log(`OK: ${out}`);
}
