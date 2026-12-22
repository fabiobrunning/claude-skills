#!/usr/bin/env node
/**
 * Valida um storyboard.md escrito no modelo da skill (assets/modelo-storyboard.md).
 *
 *   node validar.mjs <storyboard.md>
 *
 * Erros (reprovam): duração e resultado final ausentes; takes fora de ordem;
 * quadros sem numeração contínua; tempos com buraco ou sobreposição; fim
 * diferente da duração total; células vazias; quadro sem prompt; prompt com
 * [CONFIRMAR]; falta do bloco de estilo; mais de 10 quadros num take.
 * Avisos: células longas, prompts curtos ou longos demais, duração do prompt
 * diferente da do quadro, texto na tela por menos de 2,5 s, take com mais de 6 quadros.
 */

import fs from "node:fs";

const file = process.argv[2];
if (!file || !fs.existsSync(file)) {
  console.error("Uso: node validar.mjs <storyboard.md>");
  process.exit(1);
}
const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);

const num = (s) => parseFloat(String(s).replace(",", "."));
const fmt = (n) => String(n).replace(".", ",");
const pad = (n) => String(n).padStart(2, "0");
const words = (s) => s.trim().split(/\s+/).filter(Boolean).length;
const SEP = "\\s*[-–—]\\s*";
const reTake = new RegExp(`^##\\s+Take\\s+(\\d+)\\s*·\\s*(.+?)\\s*·\\s*([\\d.,]+)s?${SEP}([\\d.,]+)s\\s*$`, "i");
const reTempo = new RegExp(`^([\\d.,]+)s?${SEP}([\\d.,]+)s$`, "i");
const rePrompt = /^\*\*(\d+)\*\*\s*·\s*([\d.,]+)\s*s\s*·\s*(.+)$/;

const erros = [];
const avisos = [];
let duracao = null;
let resultado = null;
let blocoEstilo = false;
let emPrompts = false;
const takes = [];
const prompts = new Map();
let take = null;

lines.forEach((l, i) => {
  const n = i + 1;
  let m;
  if ((m = l.match(/^\|\s*Duração\s*\|\s*([\d.,]+)\s*s/i))) duracao = num(m[1]);
  else if ((m = l.match(/^\|\s*Resultado final\s*\|\s*(.+?)\s*\|/i))) resultado = m[1];
  if (/bloco de estilo/i.test(l)) blocoEstilo = true;

  if ((m = l.match(reTake))) {
    take = { n: +m[1], nome: m[2], ini: num(m[3]), fim: num(m[4]), linha: n, quadros: [] };
    takes.push(take);
    emPrompts = false;
    return;
  }
  if (/^##\s+Take\b/i.test(l)) {
    erros.push(`linha ${n}: cabeçalho de take fora do formato "## Take N · Nome · 0s–12s"`);
    return;
  }
  if (/^##\s+Prompts para IA/i.test(l)) { emPrompts = true; take = null; return; }
  if (/^##\s/.test(l)) { emPrompts = false; take = null; return; }

  if (take && /^\|/.test(l)) {
    const cells = l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
    if (/^#$/.test(cells[0]) || /^:?-+/.test(cells[0])) return;
    if (!/^\d+$/.test(cells[0])) return;
    if (cells.length !== 6) { erros.push(`linha ${n}: a linha do quadro precisa de 6 colunas (#, Tempo, O que se vê, Câmera, Texto / som, Passa para); tem ${cells.length}`); return; }
    const t = cells[1].match(reTempo);
    if (!t) { erros.push(`linha ${n}: tempo "${cells[1]}" fora do formato 0s–3s`); return; }
    take.quadros.push({ n: +cells[0], ini: num(t[1]), fim: num(t[2]), linha: n, cells });
    return;
  }

  if (emPrompts && (m = l.match(rePrompt))) {
    prompts.set(+m[1], { dur: num(m[2]), texto: m[3], linha: n });
  }
});

if (duracao === null) erros.push('falta a linha "| Duração | Ns |" no cabeçalho');
if (!resultado || /^</.test(resultado)) erros.push('falta a linha "| Resultado final | … |" (realista, animação 3D, anime, desenho 2D ou motion graphics)');
if (takes.length === 0) erros.push("nenhum take encontrado");
if (!blocoEstilo) erros.push('falta o "Bloco de estilo" na seção Prompts para IA');

const colunas = ["#", "Tempo", "O que se vê", "Câmera", "Texto / som", "Passa para"];
let esperado = 1;
let tempo = 0;
let total = 0;
takes.forEach((t, ti) => {
  if (t.n !== ti + 1) erros.push(`Take ${t.n} (linha ${t.linha}): esperado Take ${ti + 1}`);
  if (Math.abs(t.ini - tempo) > 0.01) erros.push(`Take ${t.n}: começa em ${fmt(t.ini)}s, mas o anterior termina em ${fmt(tempo)}s`);
  if (t.quadros.length === 0) erros.push(`Take ${t.n}: sem quadros na tabela`);
  if (t.quadros.length > 10) erros.push(`Take ${t.n}: ${t.quadros.length} quadros; acima de 10, divida o take`);
  else if (t.quadros.length > 6) avisos.push(`Take ${t.n}: ${t.quadros.length} quadros; a imagem vai precisar de duas linhas`);

  let tq = t.ini;
  for (const q of t.quadros) {
    total++;
    const id = `Quadro ${pad(q.n)} (linha ${q.linha})`;
    if (q.n !== esperado) erros.push(`${id}: esperado ${pad(esperado)} (a numeração é contínua no vídeo todo)`);
    esperado = q.n + 1;
    if (q.fim <= q.ini) erros.push(`${id}: o fim não é maior que o início`);
    if (Math.abs(q.ini - tq) > 0.01) erros.push(`${id}: começa em ${fmt(q.ini)}s, mas o anterior termina em ${fmt(tq)}s`);
    if (q.ini < t.ini - 0.01 || q.fim > t.fim + 0.01) erros.push(`${id}: fora do intervalo do take`);
    tq = q.fim;
    q.cells.forEach((c, ci) => {
      if (!c) erros.push(`${id}: coluna "${colunas[ci]}" vazia (use — quando não houver)`);
      else if (ci >= 2 && words(c) > 15) avisos.push(`${id}: a coluna "${colunas[ci]}" tem ${words(c)} palavras; mantenha curto (até 15) ou divida o quadro`);
    });
    const dur = +(q.fim - q.ini).toFixed(2);
    const txt = q.cells[4] || "";
    if (/["“]/.test(txt) && dur < 2.5) avisos.push(`${id}: texto na tela por ${fmt(dur)}s; o mínimo recomendado é 2,5s`);
    const p = prompts.get(q.n);
    if (!p) erros.push(`${id}: falta o prompt "**${pad(q.n)}** · ${fmt(dur)}s · …" em Prompts para IA`);
    else {
      if (/\[CONFIRMAR/i.test(p.texto)) erros.push(`${id}: o prompt contém [CONFIRMAR]; dado não confirmado não entra no prompt`);
      if (Math.abs(p.dur - dur) > 0.01) avisos.push(`${id}: o prompt diz ${fmt(p.dur)}s e o quadro dura ${fmt(dur)}s`);
      const w = words(p.texto);
      if (w < 30) avisos.push(`${id}: prompt com ${w} palavras; curto demais para funcionar sozinho`);
      if (w > 100) avisos.push(`${id}: prompt com ${w} palavras; acima de 100 a IA perde o foco`);
    }
  }
  if (t.quadros.length && Math.abs(tq - t.fim) > 0.01) erros.push(`Take ${t.n}: o último quadro termina em ${fmt(tq)}s, mas o take termina em ${fmt(t.fim)}s`);
  tempo = t.fim;
});

if (duracao !== null && takes.length && Math.abs(tempo - duracao) > 0.01) erros.push(`o último take termina em ${fmt(tempo)}s, mas a duração total é ${fmt(duracao)}s`);
for (const k of prompts.keys()) if (k >= esperado || k < 1) erros.push(`prompt **${pad(k)}** não corresponde a nenhum quadro`);

const pend = lines.filter((l) => l.includes("[CONFIRMAR")).length;
console.log(`${takes.length} takes · ${total} quadros · ${duracao === null ? "?" : fmt(duracao)}s · resultado: ${resultado ?? "?"} · ${pend} linha(s) com [CONFIRMAR]`);
for (const a of avisos) console.log(`AVISO: ${a}`);
for (const e of erros) console.log(`ERRO: ${e}`);
if (erros.length) { console.log(`Reprovado: ${erros.length} erro(s).`); process.exit(1); }
console.log("Aprovado.");
