#!/usr/bin/env node
/**
 * Valida um storyboard.md escrito no modelo da skill.
 *
 *   node validar.mjs <storyboard.md>
 *
 * Confere: duração total declarada; takes com intervalo; quadros numerados
 * em sequência contínua (01, 02…); tempos encadeados sem buraco nem
 * sobreposição; quadros dentro do intervalo do take; fim = duração total;
 * campos obrigatórios em cada quadro; até 10 quadros por take.
 * Sai com código 1 se houver erro. Avisos não reprovam.
 */

import fs from "node:fs";

const CAMPOS = [
  "Cena",
  "Enquadramento",
  "Ângulo",
  "Composição",
  "Movimento de câmera",
  "Ação",
  "Texto na tela",
  "Áudio",
  "Transição para o próximo",
  "Prompt de vídeo (IA)",
];

const file = process.argv[2];
if (!file || !fs.existsSync(file)) {
  console.error("Uso: node validar.mjs <storyboard.md>");
  process.exit(1);
}
const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);

const num = (s) => parseFloat(String(s).replace(",", "."));
const SEP = "\\s*[-–—]\\s*";
const reTake = new RegExp(`^##\\s+Take\\s+(\\d+)\\s*·\\s*(.+?)\\s*·\\s*([\\d.,]+)s${SEP}([\\d.,]+)s\\s*$`, "i");
const reQuadro = new RegExp(`^####\\s+Quadro\\s+(\\d+)\\s*·\\s*([\\d.,]+)s${SEP}([\\d.,]+)s\\s*$`, "i");
const reDur = /^\*\*Duração total:\*\*\s*([\d.,]+)\s*s/i;

const erros = [];
const avisos = [];
let duracao = null;
const takes = [];
let take = null;
let quadro = null;

lines.forEach((l, i) => {
  const n = i + 1;
  let m;
  if ((m = l.match(reDur))) duracao = num(m[1]);
  else if ((m = l.match(reTake))) {
    take = { n: +m[1], nome: m[2], ini: num(m[3]), fim: num(m[4]), linha: n, quadros: [] };
    takes.push(take);
    quadro = null;
  } else if ((m = l.match(reQuadro))) {
    if (!take) { erros.push(`linha ${n}: quadro fora de um take`); return; }
    quadro = { n: +m[1], ini: num(m[2]), fim: num(m[3]), linha: n, campos: {} };
    take.quadros.push(quadro);
  } else if (/^#{2,4}\s+(Take|Quadro)\b/i.test(l)) {
    erros.push(`linha ${n}: cabeçalho fora do formato: "${l.trim()}" (esperado "## Take N · Nome · 0s–12s" ou "#### Quadro NN · 0s–3s")`);
  } else if (/^##\s/.test(l)) {
    quadro = null;
  } else if (quadro && (m = l.match(/^\s*-\s+\*\*(.+?):\*\*\s*(.*)$/))) {
    quadro.campos[m[1].trim()] = m[2].trim();
  }
});

if (duracao === null) erros.push('falta "**Duração total:** Ns" no cabeçalho');
if (takes.length === 0) erros.push("nenhum take encontrado");

let esperadoNum = 1;
let tempo = 0;
let totalQuadros = 0;
takes.forEach((t, ti) => {
  if (t.n !== ti + 1) erros.push(`Take ${t.n} (linha ${t.linha}): esperado Take ${ti + 1}`);
  if (t.fim <= t.ini) erros.push(`Take ${t.n}: fim (${t.fim}s) não é maior que início (${t.ini}s)`);
  if (Math.abs(t.ini - tempo) > 0.01) erros.push(`Take ${t.n}: começa em ${t.ini}s, mas o anterior termina em ${tempo}s`);
  if (t.quadros.length === 0) erros.push(`Take ${t.n}: sem quadros`);
  if (t.quadros.length > 10) erros.push(`Take ${t.n}: ${t.quadros.length} quadros; acima de 10 divida o take`);
  else if (t.quadros.length > 6) avisos.push(`Take ${t.n}: ${t.quadros.length} quadros; a imagem precisará de duas linhas`);

  let tq = t.ini;
  for (const q of t.quadros) {
    totalQuadros++;
    const id = `Quadro ${String(q.n).padStart(2, "0")} (linha ${q.linha})`;
    if (q.n !== esperadoNum) erros.push(`${id}: esperado Quadro ${String(esperadoNum).padStart(2, "0")} (numeração contínua no vídeo todo)`);
    esperadoNum = q.n + 1;
    if (q.fim <= q.ini) erros.push(`${id}: fim (${q.fim}s) não é maior que início (${q.ini}s)`);
    if (Math.abs(q.ini - tq) > 0.01) erros.push(`${id}: começa em ${q.ini}s, mas o anterior termina em ${tq}s`);
    if (q.ini < t.ini - 0.01 || q.fim > t.fim + 0.01) erros.push(`${id}: ${q.ini}s–${q.fim}s fora do intervalo do take (${t.ini}s–${t.fim}s)`);
    tq = q.fim;
    const faltam = CAMPOS.filter((c) => !(c in q.campos) || !q.campos[c]);
    if (faltam.length) erros.push(`${id}: campos ausentes ou vazios: ${faltam.join(", ")}`);
    const texto = q.campos["Texto na tela"];
    const dur = q.fim - q.ini;
    if (texto && !/^nenhum/i.test(texto) && dur < 2.5) avisos.push(`${id}: tem texto na tela e só ${dur}s (mínimo recomendado: 2,5s)`);
    const prompt = q.campos["Prompt de vídeo (IA)"] || "";
    if (prompt && prompt.split(/\s+/).length < 15) avisos.push(`${id}: prompt de vídeo curto demais para ser autossuficiente`);
  }
  if (t.quadros.length && Math.abs(tq - t.fim) > 0.01) erros.push(`Take ${t.n}: o último quadro termina em ${tq}s, mas o take termina em ${t.fim}s`);
  tempo = t.fim;
});

if (duracao !== null && takes.length && Math.abs(tempo - duracao) > 0.01) {
  erros.push(`o último take termina em ${tempo}s, mas a duração total é ${duracao}s`);
}

const pend = lines.filter((l) => l.includes("[CONFIRMAR")).length;

console.log(`${takes.length} takes · ${totalQuadros} quadros · ${duracao ?? "?"}s · ${pend} linha(s) com [CONFIRMAR]`);
for (const a of avisos) console.log(`AVISO: ${a}`);
for (const e of erros) console.log(`ERRO: ${e}`);
if (erros.length) { console.log(`Reprovado: ${erros.length} erro(s).`); process.exit(1); }
console.log("Aprovado.");
