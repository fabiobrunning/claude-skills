/**
 * Funções compartilhadas por validar.mjs, preparar-take.mjs e separar-takes.mjs.
 *
 *   lerStoryboard(caminho)            → { erros, avisos, duracao, resultado, formato, takes, pendencias, linhas, cabecalhoFim }
 *   checarPromptImagem(texto, take)   → { erros, avisos, quadros }
 *   numeroDoTake(caminho)             → { n, parte } a partir de "take-02.txt" ou "take-03a.png"
 *
 * Cada take é independente: tabela dos quadros + "Prompt do take (IA)" num bloco de código,
 * com o estilo no começo e uma batida [início–fim] por quadro.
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
const reBatida = new RegExp(`^\\[\\s*([\\d.,]+)s?${SEP}([\\d.,]+)s\\s*\\]\\s*(.+)$`, "i");
const COLUNAS = ["#", "Tempo", "O que se vê", "Câmera", "Texto / som", "Passa para"];

/** Placeholder de dado não confirmado: [CONFIRMAR…] ou [NOME DA CLÍNICA], [TELEFONE]… */
export const rePlaceholder = /\[(?:CONFIRMAR[^\]]*|[A-ZÀ-Ý][A-ZÀ-Ý0-9 _\/.-]{2,})\]/;

export function lerStoryboard(file) {
  const linhas = fs.readFileSync(file, "utf8").split(/\r?\n/);
  const erros = [];
  const avisos = [];
  let duracao = null;
  let resultado = null;
  let formato = null;
  let realidade = null;
  const takes = [];
  let take = null;
  let estado = "fora"; // fora | esperaBloco | bloco
  let cabecalhoFim = linhas.length;

  linhas.forEach((l, i) => {
    const n = i + 1;
    let m;
    if ((m = l.match(/^\|\s*Duração\s*\|\s*([\d.,]+)\s*s/i))) duracao = num(m[1]);
    else if ((m = l.match(/^\|\s*Resultado final\s*\|\s*(.+?)\s*\|/i))) resultado = m[1];
    else if ((m = l.match(/^\|\s*Formato\s*\|\s*(.+?)\s*\|/i))) formato = m[1];
    if (!takes.length && (m = l.match(/^\*\*Realidade:\*\*\s*(.*)$/i))) realidade = m[1].trim() || "lista";

    if ((m = l.match(reTake))) {
      if (!take) cabecalhoFim = i;
      take = { n: +m[1], nome: m[2], ini: num(m[3]), fim: num(m[4]), linha: n, linhaIdx: i, fimIdx: linhas.length, quadros: [], prompt: null };
      if (takes.length) takes[takes.length - 1].fimIdx = i;
      takes.push(take);
      estado = "fora";
      return;
    }
    if (/^##\s+Take\b/i.test(l)) { erros.push(`linha ${n}: cabeçalho de take fora do formato "## Take N · Nome · 0s–10s"`); return; }
    if (/^##\s/.test(l)) {
      if (take) take.fimIdx = i;
      take = null;
      estado = "fora";
      return;
    }
    if (!take) return;

    if (estado === "bloco") {
      if (/^```/.test(l)) { estado = "fora"; return; }
      const b = l.trim().match(reBatida);
      if (b) take.prompt.batidas.push({ ini: num(b[1]), fim: num(b[2]), texto: b[3], linha: n });
      else if (l.trim()) {
        if (take.prompt.batidas.length) take.prompt.fecho.push(l.trim());
        else take.prompt.estilo.push(l.trim());
      }
      return;
    }
    if (/^\*\*Prompt do take/i.test(l)) {
      if (take.prompt) erros.push(`linha ${n}: o Take ${take.n} tem mais de um "Prompt do take"`);
      take.prompt = { linha: n, estilo: [], batidas: [], fecho: [] };
      estado = "esperaBloco";
      return;
    }
    if (estado === "esperaBloco" && /^```/.test(l)) { estado = "bloco"; return; }

    if (/^\|/.test(l)) {
      const cells = l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      if (!/^\d+$/.test(cells[0])) return;
      if (cells.length !== 6) { erros.push(`linha ${n}: a linha do quadro precisa de 6 colunas (${COLUNAS.join(", ")}); tem ${cells.length}`); return; }
      const t = cells[1].match(reTempo);
      if (!t) { erros.push(`linha ${n}: tempo "${cells[1]}" fora do formato 0s–3s`); return; }
      take.quadros.push({ n: +cells[0], ini: num(t[1]), fim: num(t[2]), linha: n, cells });
    }
  });

  if (duracao === null) erros.push('falta a linha "| Duração | Ns |" no cabeçalho');
  if (!resultado || /^</.test(resultado)) erros.push('falta a linha "| Resultado final | … |" (realista, animação 3D, anime, desenho 2D ou motion graphics)');
  if (takes.length === 0) erros.push("nenhum take encontrado");
  if (realidade === null) erros.push('falta "**Realidade:**" no cabeçalho: medidas, quantidades e ordem de montagem do que aparece, ou "não se aplica"');
  const realidadeAplica = realidade !== null && !/^não se aplica/i.test(realidade);

  let esperado = 1;
  let tempo = 0;
  takes.forEach((t, ti) => {
    const T = `Take ${t.n}`;
    if (t.n !== ti + 1) erros.push(`${T} (linha ${t.linha}): esperado Take ${ti + 1}`);
    if (Math.abs(t.ini - tempo) > 0.01) erros.push(`${T}: começa em ${fmt(t.ini)}s, mas o anterior termina em ${fmt(tempo)}s`);
    if (t.quadros.length === 0) erros.push(`${T}: sem quadros na tabela`);
    if (t.quadros.length > 9) erros.push(`${T}: ${t.quadros.length} quadros; acima de 9, divida o take`);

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
      const dur = q.fim - q.ini;
      if (/["“]/.test(q.cells[4] || "") && dur < 2.5) avisos.push(`${id}: texto na tela por ${fmt(dur)}s; o mínimo recomendado é 2,5s`);
    }
    if (t.quadros.length && Math.abs(tq - t.fim) > 0.01) erros.push(`${T}: o último quadro termina em ${fmt(tq)}s, mas o take termina em ${fmt(t.fim)}s`);
    tempo = t.fim;

    // Prompt do take
    const p = t.prompt;
    if (!p) { erros.push(`${T}: falta o "**Prompt do take (IA)**" com o bloco de código`); return; }
    const estilo = p.estilo.join(" ");
    if (words(estilo) < 12) erros.push(`${T}: o prompt precisa começar com o estilo do vídeo (luz, lente, materiais ou traço), em pelo menos 12 palavras, antes das batidas`);
    if (p.batidas.length !== t.quadros.length) erros.push(`${T}: o prompt tem ${p.batidas.length} batida(s) [início–fim] e a tabela tem ${t.quadros.length} quadro(s); precisa ser uma por quadro`);
    p.batidas.forEach((b, bi) => {
      const q = t.quadros[bi];
      // As batidas contam o tempo do clipe: começam em 0 em todo take.
      const ri = q ? q.ini - t.ini : 0;
      const rf = q ? q.fim - t.ini : 0;
      if (q && (Math.abs(b.ini - ri) > 0.01 || Math.abs(b.fim - rf) > 0.01)) {
        erros.push(`${T}: a batida ${bi + 1} diz [${fmt(b.ini)}s–${fmt(b.fim)}s], mas o quadro ${pad(q.n)} ocupa [${fmt(ri)}s–${fmt(rf)}s] do clipe (as batidas contam a partir de 0 em cada take)`);
      }
      if (words(b.texto) > 45) avisos.push(`${T}: a batida [${fmt(b.ini)}s–${fmt(b.fim)}s] tem ${words(b.texto)} palavras; até 45 mantém o foco`);
    });
    const tudo = [estilo, ...p.batidas.map((b) => b.texto), ...p.fecho].join(" ");
    const ph = tudo.match(rePlaceholder);
    if (ph) erros.push(`${T}: o prompt contém um dado não confirmado (${ph[0]}); dado não confirmado não entra no prompt`);
    if (realidadeAplica && !/real-world facts:/i.test(tudo)) erros.push(`${T}: o prompt precisa de uma linha "Real-world facts: …" com as medidas e a ordem de montagem do bloco Realidade`);
    if (words(tudo) > 300) avisos.push(`${T}: o prompt tem ${words(tudo)} palavras; acima de 300 a IA perde o foco`);
  });
  if (duracao !== null && takes.length && Math.abs(tempo - duracao) > 0.01) erros.push(`o último take termina em ${fmt(tempo)}s, mas a duração total é ${fmt(duracao)}s`);

  const pendencias = linhas.filter((l) => l.includes("[CONFIRMAR")).length;
  return { erros, avisos, duracao, resultado, formato, realidade, realidadeAplica, takes, pendencias, linhas, cabecalhoFim };
}

/**
 * Confere o prompt de imagem de um take contra a tabela do .md.
 * parte = "a" | "b" | "" (take dividido em duas imagens).
 */
export function checarPromptImagem(texto, take, parte = "", opcoes = {}) {
  const erros = [];
  const avisos = [];

  const ph = texto.match(rePlaceholder);
  if (ph) erros.push(`o prompt de imagem contém um dado não confirmado: ${ph[0]}. Dado não confirmado não entra na imagem; deixe a área vazia`);

  if (opcoes.realidadeAplica && !/real-world facts:/i.test(texto)) {
    erros.push('falta a linha "Real-world facts: …" com as medidas e a ordem de montagem do bloco Realidade; sem ela o desenho inventa a obra');
  }

  const quadros = [];
  const reQ = /^\s*P?(\d{1,2})\s*·\s*"([\d.,]+)s?\s*[-–—]\s*([\d.,]+)s"\s*·\s*(.*)$/gim;
  let m;
  while ((m = reQ.exec(texto))) quadros.push({ n: +m[1], ini: num(m[2]), fim: num(m[3]), resto: m[4] });

  if (quadros.length === 0) {
    erros.push('nenhum quadro no formato do modelo: 01 · "0s - 3s" · desenho · caption: "…"');
    return { erros, avisos, quadros };
  }

  const porN = new Map(take.quadros.map((q) => [q.n, q]));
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
    const faltam = take.quadros.filter((e) => !nums.includes(e.n)).map((e) => pad(e.n));
    if (faltam.length) erros.push(`faltam no prompt os quadros ${faltam.join(", ")} do Take ${take.n}`);
  }

  const reExactly = /exactly\s+(\d+)\s/i.exec(texto);
  if (reExactly && +reExactly[1] !== quadros.length) erros.push(`o layout pede exactly ${reExactly[1]} panels, mas o prompt descreve ${quadros.length}`);

  const reTitulo = new RegExp(`"\\s*TAKE\\s+${take.n}\\b[^"]*?([\\d.,]+)s?\\s*[-–—]\\s*([\\d.,]+)s\\s*\\)?\\s*"`, "i");
  const h = texto.match(reTitulo);
  if (!h) avisos.push(`não achei o título no formato "TAKE ${take.n} · ${fmt(take.ini)}s - ${fmt(take.fim)}s"`);
  else if (Math.abs(num(h[1]) - take.ini) > 0.01 || Math.abs(num(h[2]) - take.fim) > 0.01) {
    erros.push(`o título diz ${h[1]}s - ${h[2]}s e o Take ${take.n} vai de ${fmt(take.ini)}s a ${fmt(take.fim)}s`);
  }

  const reLegenda = /caption:\s*"([^"]*)"/gi;
  let c;
  let legendas = 0;
  while ((c = reLegenda.exec(texto))) {
    legendas++;
    const w = words(c[1]);
    if (w > 35) avisos.push(`a legenda do quadro tem ${w} palavras; até 35 (1 ou 2 frases) cabe sem erro de grafia`);
  }
  if (legendas && legendas !== quadros.length) avisos.push(`${quadros.length} quadros e ${legendas} legendas; cada quadro precisa de uma`);
  return { erros, avisos, quadros };
}

export function numeroDoTake(file) {
  const m = path.basename(file).match(/take-(\d+)([ab]?)/i);
  return m ? { n: +m[1], parte: m[2].toLowerCase() } : null;
}
