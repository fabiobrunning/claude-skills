/**
 * Funções compartilhadas por validar.mjs e gerar-take.mjs.
 *
 *   lerStoryboard(caminho)            → { erros, avisos, duracao, resultado, takes, prompts, pendencias }
 *   checarPromptImagem(texto, take)   → { erros, avisos, quadros }
 *   numeroDoTake(caminho)             → { n, parte } a partir de "take-02.txt" ou "take-03a.png"
 */

import fs from "node:fs";
import path from "node:path";

export const num = (s) => parseFloat(String(s).replace(",", "."));
export const fmt = (n) => String(+(+n).toFixed(2)).replace(".", ",");
export const pad = (n) => String(n).padStart(2, "0");
const words = (s) => s.trim().split(/\s+/).filter(Boolean).length;
const SEP = "\\s*[-–—]\\s*";
const reTake = new RegExp(`^##\\s+Take\\s+(\\d+)\\s*·\\s*(.+?)\\s*·\\s*([\\d.,]+)s?${SEP}([\\d.,]+)s\\s*$`, "i");
const reTempo = new RegExp(`^([\\d.,]+)s?${SEP}([\\d.,]+)s$`, "i");
const rePrompt = /^\*\*(\d+)\*\*\s*·\s*([\d.,]+)\s*s\s*·\s*(.+)$/;
const COLUNAS = ["#", "Tempo", "O que se vê", "Câmera", "Texto / som", "Passa para"];

/** Placeholder de dado não confirmado: [CONFIRMAR…] ou [NOME DA CLÍNICA], [TELEFONE]… */
export const rePlaceholder = /\[(?:CONFIRMAR[^\]]*|[A-ZÀ-Ý0-9][A-ZÀ-Ý0-9 _\/.-]{2,})\]/;

export function lerStoryboard(file) {
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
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
    if (/^##\s+Take\b/i.test(l)) { erros.push(`linha ${n}: cabeçalho de take fora do formato "## Take N · Nome · 0s–12s"`); return; }
    if (/^##\s+Prompts para IA/i.test(l)) { emPrompts = true; take = null; return; }
    if (/^##\s/.test(l)) { emPrompts = false; take = null; return; }

    if (take && /^\|/.test(l)) {
      const cells = l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      if (!/^\d+$/.test(cells[0])) return;
      if (cells.length !== 6) { erros.push(`linha ${n}: a linha do quadro precisa de 6 colunas (${COLUNAS.join(", ")}); tem ${cells.length}`); return; }
      const t = cells[1].match(reTempo);
      if (!t) { erros.push(`linha ${n}: tempo "${cells[1]}" fora do formato 0s–3s`); return; }
      take.quadros.push({ n: +cells[0], ini: num(t[1]), fim: num(t[2]), linha: n, cells });
      return;
    }
    if (emPrompts && (m = l.match(rePrompt))) prompts.set(+m[1], { dur: num(m[2]), texto: m[3], linha: n });
  });

  if (duracao === null) erros.push('falta a linha "| Duração | Ns |" no cabeçalho');
  if (!resultado || /^</.test(resultado)) erros.push('falta a linha "| Resultado final | … |" (realista, animação 3D, anime, desenho 2D ou motion graphics)');
  if (takes.length === 0) erros.push("nenhum take encontrado");
  if (!blocoEstilo) erros.push('falta o "Bloco de estilo" na seção Prompts para IA');

  let esperado = 1;
  let tempo = 0;
  takes.forEach((t, ti) => {
    if (t.n !== ti + 1) erros.push(`Take ${t.n} (linha ${t.linha}): esperado Take ${ti + 1}`);
    if (Math.abs(t.ini - tempo) > 0.01) erros.push(`Take ${t.n}: começa em ${fmt(t.ini)}s, mas o anterior termina em ${fmt(tempo)}s`);
    if (t.quadros.length === 0) erros.push(`Take ${t.n}: sem quadros na tabela`);
    if (t.quadros.length > 10) erros.push(`Take ${t.n}: ${t.quadros.length} quadros; acima de 10, divida o take`);
    else if (t.quadros.length > 6) avisos.push(`Take ${t.n}: ${t.quadros.length} quadros; a imagem vai precisar de duas linhas`);

    let tq = t.ini;
    for (const q of t.quadros) {
      const id = `Quadro ${pad(q.n)} (linha ${q.linha})`;
      if (q.n !== esperado) erros.push(`${id}: esperado ${pad(esperado)} (a numeração é contínua no vídeo todo)`);
      esperado = q.n + 1;
      if (q.fim <= q.ini) erros.push(`${id}: o fim não é maior que o início`);
      if (Math.abs(q.ini - tq) > 0.01) erros.push(`${id}: começa em ${fmt(q.ini)}s, mas o anterior termina em ${fmt(tq)}s`);
      if (q.ini < t.ini - 0.01 || q.fim > t.fim + 0.01) erros.push(`${id}: fora do intervalo do take`);
      tq = q.fim;
      q.cells.forEach((c, ci) => {
        if (!c) erros.push(`${id}: coluna "${COLUNAS[ci]}" vazia (use — quando não houver)`);
        else if (ci >= 2 && words(c) > 15) avisos.push(`${id}: a coluna "${COLUNAS[ci]}" tem ${words(c)} palavras; mantenha até 15 ou divida o quadro`);
      });
      const dur = +(q.fim - q.ini).toFixed(2);
      if (/["“]/.test(q.cells[4] || "") && dur < 2.5) avisos.push(`${id}: texto na tela por ${fmt(dur)}s; o mínimo recomendado é 2,5s`);
      const p = prompts.get(q.n);
      if (!p) erros.push(`${id}: falta o prompt "**${pad(q.n)}** · ${fmt(dur)}s · …" em Prompts para IA`);
      else {
        if (rePlaceholder.test(p.texto)) erros.push(`${id}: o prompt de vídeo contém um dado não confirmado (${p.texto.match(rePlaceholder)[0]})`);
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

  const pendencias = lines.filter((l) => l.includes("[CONFIRMAR")).length;
  return { erros, avisos, duracao, resultado, takes, prompts, pendencias };
}

/**
 * Confere o prompt de imagem de um take contra a tabela do .md.
 * parte = "a" | "b" | "" (take dividido em duas imagens).
 */
export function checarPromptImagem(texto, take, parte = "") {
  const erros = [];
  const avisos = [];

  const ph = texto.match(rePlaceholder);
  if (ph) erros.push(`o prompt de imagem contém um dado não confirmado: ${ph[0]}. Dado não confirmado não entra na imagem; deixe a área vazia`);

  const quadros = [];
  const reQ = /^\s*(\d{1,2})\s*·\s*"([\d.,]+)s?\s*[-–—]\s*([\d.,]+)s"\s*·\s*(.*)$/gm;
  let m;
  while ((m = reQ.exec(texto))) quadros.push({ n: +m[1], ini: num(m[2]), fim: num(m[3]), resto: m[4] });

  if (quadros.length === 0) {
    erros.push('nenhum quadro no formato do modelo: 01 · "0s - 3s" · desenho · "Cena: …" / "Mov.: …"');
    return { erros, avisos, quadros };
  }

  const esperados = take.quadros;
  const porN = new Map(esperados.map((q) => [q.n, q]));
  for (const q of quadros) {
    const e = porN.get(q.n);
    if (!e) { erros.push(`quadro ${pad(q.n)} do prompt não existe no Take ${take.n} do .md`); continue; }
    if (Math.abs(e.ini - q.ini) > 0.01 || Math.abs(e.fim - q.fim) > 0.01) {
      erros.push(`quadro ${pad(q.n)}: o prompt diz ${fmt(q.ini)}s - ${fmt(q.fim)}s e o .md diz ${fmt(e.ini)}s - ${fmt(e.fim)}s`);
    }
  }
  const nums = quadros.map((q) => q.n);
  if (new Set(nums).size !== nums.length) erros.push("o prompt repete número de quadro");
  if (!parte) {
    const faltam = esperados.filter((e) => !nums.includes(e.n)).map((e) => pad(e.n));
    if (faltam.length) erros.push(`faltam no prompt os quadros ${faltam.join(", ")} do Take ${take.n}`);
  }

  const reExactly = /exactly\s+(\d+)\s/i.exec(texto);
  if (reExactly && +reExactly[1] !== quadros.length) erros.push(`o layout pede exactly ${reExactly[1]} panels, mas o prompt descreve ${quadros.length}`);

  const reHeader = new RegExp(`"\\s*${take.n}\\.\\s*[^"]*\\(\\s*([\\d.,]+)s?\\s*[-–—]\\s*([\\d.,]+)s\\s*\\)`);
  const h = texto.match(reHeader);
  if (!h) avisos.push(`não achei a faixa do topo no formato "${take.n}. NOME (${fmt(take.ini)}s - ${fmt(take.fim)}s)"`);
  else if (Math.abs(num(h[1]) - take.ini) > 0.01 || Math.abs(num(h[2]) - take.fim) > 0.01) {
    erros.push(`a faixa do topo diz ${h[1]}s - ${h[2]}s e o Take ${take.n} vai de ${fmt(take.ini)}s a ${fmt(take.fim)}s`);
  }

  const reLegenda = /"(Cena|Mov\.|Câmera|Transição):\s*([^"]*)"/g;
  let c;
  while ((c = reLegenda.exec(texto))) {
    const w = words(c[2]);
    if (w > 4) avisos.push(`legenda "${c[1]}: ${c[2]}" tem ${w} palavras; use de 2 a 4 para evitar erro de grafia na imagem`);
  }
  return { erros, avisos, quadros };
}

export function numeroDoTake(file) {
  const m = path.basename(file).match(/take-(\d+)([ab]?)/i);
  return m ? { n: +m[1], parte: m[2].toLowerCase() } : null;
}
