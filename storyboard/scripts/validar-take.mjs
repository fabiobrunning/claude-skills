#!/usr/bin/env node
/**
 * Confere um ou mais take-NN.md no formato de assets/modelo-take.md.
 * É opcional: no ChatGPT, as mesmas regras estão escritas nas instruções.
 *
 *   node validar-take.mjs <take-01.md | pasta com take-*.md>
 *
 * Reprova (código 1) quando:
 *   - falta o título "# Take N · Nome · Xs–Ys", o Formato, o Estilo ou a Realidade;
 *   - as cenas não começam em 01, não são seguidas, ou os tempos não encadeiam
 *     do início ao fim do take;
 *   - há mais de 6 cenas (a linha fica pequena demais: divida o take);
 *   - o prompt da imagem não pede PNG, não pede uma linha só, não tem o título
 *     certo, não tem Real-world facts (quando há Realidade), não tem uma linha
 *     por cena com o mesmo tempo, ou tem dado não confirmado ([CONFIRMAR…], [TELEFONE]…).
 * Avisa quando uma legenda passa de 35 palavras.
 */

import fs from "node:fs";
import path from "node:path";

const num = (s) => parseFloat(String(s).replace(",", "."));
const fmt = (n) => String(n).replace(".", ",");
const rePlaceholder = /\[(?:CONFIRMAR[^\]]*|[A-ZÀ-Ý][A-ZÀ-Ý0-9 _\/.-]{2,})\]/;

export function validarTake(texto) {
  const erros = [];
  const avisos = [];

  const t = texto.match(/^#\s*Take\s+(\d+)\s*·\s*(.+?)\s*·\s*([\d.,]+)s?\s*[–-]\s*([\d.,]+)s\s*$/m);
  if (!t) {
    erros.push('falta o título "# Take N · Nome · 0s–5s"');
    return { erros, avisos };
  }
  const n = +t[1], ini = num(t[3]), fim = num(t[4]);
  if (!(fim > ini)) erros.push(`o take termina (${fmt(fim)}s) antes de começar (${fmt(ini)}s)`);

  const formato = (texto.match(/^\|\s*Formato\s*\|\s*(.+?)\s*\|/m) || [])[1];
  if (!formato) erros.push('falta a linha "| Formato | … |"');
  if (!/^\|\s*Estilo do resultado\s*\|\s*\S/m.test(texto)) erros.push('falta a linha "| Estilo do resultado | … |"');

  const real = texto.match(/^\*\*Realidade:\*\*\s*(.*)$/m);
  if (!real) erros.push('falta "**Realidade:**": medidas, quantidades e ordem real do que aparece, ou "não se aplica"');
  const realAplica = real && !/^não se aplica/i.test(real[1].trim());

  // Cenas
  const cenas = [...texto.matchAll(/^\*\*(\d{2})\s*·\s*([\d.,]+)s?\s*[–-]\s*([\d.,]+)s\*\*/gm)].map((m) => ({ n: +m[1], a: num(m[2]), b: num(m[3]) }));
  if (!cenas.length) erros.push('nenhuma cena no formato "**01 · 0s–1,5s** · Plano…"');
  if (cenas.length > 6) erros.push(`${cenas.length} cenas: o máximo numa linha é 6. Divida o take em dois.`);
  let esperado = 1, t0 = ini;
  for (const c of cenas) {
    if (c.n !== esperado) erros.push(`cena ${String(c.n).padStart(2, "0")}: esperava a cena ${String(esperado).padStart(2, "0")}`);
    if (Math.abs(c.a - t0) > 1e-6) erros.push(`cena ${String(c.n).padStart(2, "0")}: começa em ${fmt(c.a)}s, mas a anterior terminou em ${fmt(t0)}s`);
    if (!(c.b > c.a)) erros.push(`cena ${String(c.n).padStart(2, "0")}: termina antes de começar`);
    esperado = c.n + 1; t0 = c.b;
  }
  if (cenas.length && Math.abs(t0 - fim) > 1e-6) erros.push(`a última cena termina em ${fmt(t0)}s, mas o take termina em ${fmt(fim)}s`);

  // Prompt da imagem
  const bloco = texto.split(/^##\s*Imagem do take\s*$/m)[1];
  const prompt = bloco && (bloco.match(/```[^\n]*\n([\s\S]*?)```/) || [])[1];
  if (!prompt) {
    erros.push('falta a seção "## Imagem do take" com o prompt num bloco de código');
  } else {
    if (!/output:\s*one single png image/i.test(prompt)) erros.push('o prompt da imagem precisa começar com "Output: one single PNG image, not a PDF or document."');
    if (!/one single row/i.test(prompt)) erros.push('o prompt da imagem precisa pedir "in one single row": o take é sempre uma linha');
    if (!/landscape sheet/i.test(prompt)) erros.push('o prompt da imagem precisa pedir "landscape sheet": uma linha só é sempre uma folha deitada');
    const tit = prompt.match(/"TAKE\s+(\d+)\s*·\s*([\d.,]+)s?\s*-\s*([\d.,]+)s"/i);
    if (!tit) erros.push(`falta o título da imagem: "TAKE ${n} · ${fmt(ini)}s - ${fmt(fim)}s"`);
    else if (+tit[1] !== n || num(tit[2]) !== ini || num(tit[3]) !== fim) erros.push(`o título da imagem diz TAKE ${tit[1]} · ${tit[2]}s - ${tit[3]}s, e o take é TAKE ${n} · ${fmt(ini)}s - ${fmt(fim)}s`);
    const ex = prompt.match(/exactly\s+(\d+)\s+frames/i);
    if (!ex) erros.push(`o prompt da imagem precisa dizer "Exactly ${cenas.length} frames"`);
    else if (+ex[1] !== cenas.length) erros.push(`o prompt da imagem pede ${ex[1]} quadros, e o take tem ${cenas.length} cenas`);
    if (realAplica && !/real-world facts:/i.test(prompt)) erros.push('o prompt da imagem precisa da linha "Real-world facts: …" com a Realidade; sem ela o desenho inventa');
    const ph = prompt.match(rePlaceholder);
    if (ph) erros.push(`o prompt da imagem tem dado não confirmado: ${ph[0]}. Dado que falta nunca entra no desenho.`);

    const linhas = [...prompt.matchAll(/^\s*(\d{2})\s*·\s*"([\d.,]+)s?\s*[-–]\s*([\d.,]+)s"\s*·\s*(.*)$/gm)].map((m) => ({ n: +m[1], a: num(m[2]), b: num(m[3]), resto: m[4] }));
    for (const c of cenas) {
      const l = linhas.find((x) => x.n === c.n);
      const id = String(c.n).padStart(2, "0");
      if (!l) { erros.push(`a cena ${id} não tem linha no prompt da imagem`); continue; }
      if (l.a !== c.a || l.b !== c.b) erros.push(`cena ${id}: o prompt da imagem diz ${fmt(l.a)}s - ${fmt(l.b)}s e a cena diz ${fmt(c.a)}s–${fmt(c.b)}s`);
      const cap = l.resto.match(/caption:\s*"([^"]*)"/);
      if (!cap) erros.push(`cena ${id}: falta caption: "…" no prompt da imagem`);
      else if (cap[1].split(/\s+/).length > 35) avisos.push(`cena ${id}: a legenda tem ${cap[1].split(/\s+/).length} palavras; até 35 cabe sem erro de grafia`);
    }
    for (const l of linhas) if (!cenas.find((c) => c.n === l.n)) erros.push(`o prompt da imagem tem o quadro ${String(l.n).padStart(2, "0")}, que não existe nas cenas`);
  }
  return { erros, avisos, n, cenas: cenas.length, ini, fim };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const alvo = process.argv[2];
  if (!alvo || !fs.existsSync(alvo)) {
    console.error("Uso: node validar-take.mjs <take-01.md | pasta com take-*.md>");
    process.exit(1);
  }
  const arquivos = fs.statSync(alvo).isDirectory()
    ? fs.readdirSync(alvo).filter((f) => /^take-\d+.*\.md$/.test(f)).sort().map((f) => path.join(alvo, f))
    : [alvo];
  if (!arquivos.length) { console.error("Nenhum take-*.md encontrado."); process.exit(1); }
  let falhou = false;
  for (const f of arquivos) {
    const r = validarTake(fs.readFileSync(f, "utf8"));
    const nome = path.basename(f);
    for (const w of r.avisos) console.log(`${nome} · AVISO: ${w}`);
    for (const e of r.erros) console.log(`${nome} · ERRO: ${e}`);
    if (r.erros.length) falhou = true;
    else console.log(`${nome} · Take ${r.n} · ${r.cenas} cena(s) · ${fmt(r.ini)}s–${fmt(r.fim)}s · Aprovado.`);
  }
  process.exit(falhou ? 1 : 0);
}
