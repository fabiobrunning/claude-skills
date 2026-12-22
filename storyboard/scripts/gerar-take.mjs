#!/usr/bin/env node
/**
 * Gera a imagem de rascunho de um take pela API de imagens da OpenAI.
 *
 *   node gerar-take.mjs --prompt <pasta>/prompts/take-01.txt --out <pasta>/takes/take-01.png --aprovado
 *        [--ref <pasta>/takes/take-01.png ...] [--storyboard <pasta>/storyboard.md]
 *        [--size auto pela grade] [--quality high] [--model gpt-image-1] [--forcar] [--dry-run]
 *
 * TRAVAS (o script se recusa a gerar quando alguma falha):
 *   1. O storyboard.md precisa passar no validador.
 *   2. O prompt de imagem não pode ter dado não confirmado ([CONFIRMAR…], [TELEFONE]…).
 *   3. Os quadros do prompt (números e tempos) precisam bater com a tabela do take no .md.
 *   4. Legenda com mais de 4 palavras gera aviso.
 *   5. Uma imagem que já existe nunca é sobrescrita: vira take-NN.vN.png.
 *   6. No máximo 3 gerações por take; acima disso, só com --forcar.
 *   7. Só gera com --aprovado, que significa: a pessoa viu as tabelas e disse que pode desenhar.
 * --dry-run roda todas as travas e não chama a API.
 *
 * Chave: OPENAI_API_KEY do ambiente; senão, do primeiro .env subindo a partir da pasta
 * atual; por último, ~/.env. Modelo: --model, STORYBOARD_IMAGE_MODEL ou gpt-image-1.
 * Só para os testes: STORYBOARD_FAKE_API=1 grava um PNG de 1 pixel sem chamar a API.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { lerStoryboard, checarPromptImagem, numeroDoTake, pad } from "./lib/storyboard.mjs";

const API = "https://api.openai.com/v1";
const MAX_GERACOES = 3;
const PNG_1PX = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

function fail(msg) {
  console.error(`RECUSADO: ${msg}`);
  process.exit(1);
}

function parseArgs(argv) {
  const a = { ref: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    const next = () => {
      const v = argv[++i];
      if (v === undefined) fail(`faltou o valor de ${k}`);
      return v;
    };
    if (k === "--prompt") a.prompt = next();
    else if (k === "--out") a.out = next();
    else if (k === "--ref") a.ref.push(next());
    else if (k === "--storyboard") a.storyboard = next();
    else if (k === "--size") a.size = next();
    else if (k === "--quality") a.quality = next();
    else if (k === "--model") a.model = next();
    else if (k === "--aprovado") a.aprovado = true;
    else if (k === "--forcar") a.forcar = true;
    else if (k === "--dry-run") a.dry = true;
    else if (k === "-h" || k === "--help") { console.log(fs.readFileSync(new URL(import.meta.url), "utf8").split("*/")[0]); process.exit(0); }
    else fail(`argumento desconhecido: ${k}`);
  }
  return a;
}

function readKeyFrom(file) {
  if (!fs.existsSync(file)) return null;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?OPENAI_API_KEY\s*=\s*(.*?)\s*$/);
    if (m) {
      const v = m[1].replace(/^["']|["']$/g, "");
      if (v) return v;
    }
  }
  return null;
}

function loadKey() {
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY;
  let dir = process.cwd();
  for (let i = 0; i < 10; i++) {
    const k = readKeyFrom(path.join(dir, ".env"));
    if (k) return k;
    const up = path.dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  const k = readKeyFrom(path.join(os.homedir(), ".env"));
  if (k) return k;
  fail("OPENAI_API_KEY não encontrada (ou vazia). Preencha OPENAI_API_KEY no .env do projeto ou em ~/.env. O storyboard.md e os prompts continuam válidos sem a imagem.");
}

/** Versões anteriores de take-01.png: take-01.v1.png, take-01.v2.png… */
function versoes(out) {
  const dir = path.dirname(out);
  const ext = path.extname(out);
  const base = path.basename(out, ext);
  if (!fs.existsSync(dir)) return [];
  const re = new RegExp(`^${base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\.v(\\d+)${ext.replace(".", "\\.")}$`);
  return fs.readdirSync(dir).map((f) => f.match(re)).filter(Boolean).map((m) => +m[1]).sort((x, y) => x - y);
}

async function call(endpoint, init) {
  const res = await fetch(`${API}${endpoint}`, init);
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = null; }
  if (!res.ok) {
    const err = new Error(json?.error?.message || text.slice(0, 500));
    err.code = json?.error?.code;
    err.status = res.status;
    throw err;
  }
  return json;
}

async function generate({ key, model, prompt, size, quality, refs }) {
  const auth = { Authorization: `Bearer ${key}` };
  if (refs.length === 0) {
    return call("/images/generations", {
      method: "POST",
      headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify({ model, prompt, size, quality, n: 1 }),
    });
  }
  const form = new FormData();
  form.append("model", model);
  form.append("prompt", prompt);
  form.append("size", size);
  form.append("quality", quality);
  form.append("n", "1");
  for (const r of refs) form.append("image[]", new Blob([fs.readFileSync(r)], { type: "image/png" }), path.basename(r));
  return call("/images/edits", { method: "POST", headers: auth, body: form });
}

async function main() {
  const a = parseArgs(process.argv.slice(2));
  if (!a.prompt || !a.out) fail("--prompt e --out são obrigatórios");
  if (!fs.existsSync(a.prompt)) fail(`prompt não encontrado: ${a.prompt}`);
  for (const r of a.ref) if (!fs.existsSync(r)) fail(`referência não encontrada: ${r}`);
  const prompt = fs.readFileSync(a.prompt, "utf8").trim();
  if (!prompt) fail("o arquivo de prompt está vazio");

  // Trava 7: aprovação explícita
  if (!a.aprovado && !a.dry) {
    fail("falta --aprovado. Antes de gastar com imagem, mostre as tabelas dos takes e os [CONFIRMAR] à pessoa e só rode com --aprovado depois do ok dela.");
  }

  // Trava 1: storyboard válido
  const sbPath = a.storyboard || path.join(path.dirname(path.resolve(a.prompt)), "..", "storyboard.md");
  if (!fs.existsSync(sbPath)) fail(`storyboard.md não encontrado em ${sbPath}. Use --storyboard <caminho>.`);
  const sb = lerStoryboard(sbPath);
  if (sb.erros.length) fail(`o storyboard.md não passa no validador (${sb.erros.length} erro(s)). Rode validar.mjs e corrija antes de gerar.\n  - ${sb.erros.join("\n  - ")}`);

  // Travas 2, 3 e 4: prompt de imagem
  const id = numeroDoTake(a.prompt) || numeroDoTake(a.out);
  if (!id) fail('não consegui saber o take pelo nome do arquivo. Use "take-01.txt" e "take-01.png" (ou take-03a, take-03b).');
  const take = sb.takes.find((t) => t.n === id.n);
  if (!take) fail(`o Take ${id.n} não existe no storyboard.md`);
  const chk = checarPromptImagem(prompt, take, id.parte);
  for (const w of chk.avisos) console.log(`AVISO: ${w}`);
  if (chk.erros.length) fail(`o prompt de imagem do Take ${id.n} não bate com o storyboard.md:\n  - ${chk.erros.join("\n  - ")}`);

  // Trava 6: limite de gerações
  const vs = versoes(a.out);
  const feitas = vs.length + (fs.existsSync(a.out) ? 1 : 0);
  if (feitas >= MAX_GERACOES && !a.forcar) {
    fail(`o Take ${pad(id.n)}${id.parte} já foi gerado ${feitas} vezes (limite: ${MAX_GERACOES}). Se continua errando, encurte o prompt ou tire o texto problemático da imagem. Para gerar mesmo assim, use --forcar.`);
  }

  const model = a.model || process.env.STORYBOARD_IMAGE_MODEL || "gpt-image-1";
  // Tamanho da folha pela grade (references/prompt-imagem.md): até 3 cartões numa linha;
  // de 4 a 6 em 2 linhas (folha em pé se os quadros forem verticais); de 7 a 9 em 3 linhas.
  const vertical = /9\s*:\s*16/.test(sb.formato || "");
  const nq = chk.quadros.length;
  const size = a.size || (nq <= 3 ? "1536x1024" : nq <= 6 ? (vertical ? "1024x1536" : "1536x1024") : "1024x1536");
  const quality = a.quality || "high";

  if (a.dry) {
    console.log(JSON.stringify({ ok: true, take: id.n, parte: id.parte || null, quadros: chk.quadros.map((q) => pad(q.n)), endpoint: a.ref.length ? "edits" : "generations", model, size, quality, refs: a.ref, out: a.out, geracoesAnteriores: feitas }, null, 2));
    return;
  }

  const fake = process.env.STORYBOARD_FAKE_API === "1";
  const key = fake ? null : loadKey();
  console.log(`Gerando ${a.out} (${fake ? "API FALSA" : model}, ${size}, ${quality}${a.ref.length ? `, ref: ${a.ref.join(", ")}` : ""})…`);
  const t0 = Date.now();
  let b64;
  if (fake) b64 = PNG_1PX;
  else {
    let json;
    try { json = await generate({ key, model, prompt, size, quality, refs: a.ref }); }
    catch (e) { fail(`a API recusou o pedido (${e.status ?? "?"}${e.code ? `, ${e.code}` : ""}): ${e.message}`); }
    b64 = json?.data?.[0]?.b64_json;
    if (!b64) fail(`resposta sem imagem: ${JSON.stringify(json).slice(0, 300)}`);
  }

  // Trava 5: nunca sobrescrever
  fs.mkdirSync(path.dirname(path.resolve(a.out)), { recursive: true });
  if (fs.existsSync(a.out)) {
    const ext = path.extname(a.out);
    const v = (vs.length ? vs[vs.length - 1] : 0) + 1;
    const antigo = path.join(path.dirname(a.out), `${path.basename(a.out, ext)}.v${v}${ext}`);
    fs.renameSync(a.out, antigo);
    console.log(`A versão anterior foi guardada em ${antigo}`);
  }
  fs.writeFileSync(a.out, Buffer.from(b64, "base64"));
  console.log(`OK: ${a.out} em ${((Date.now() - t0) / 1000).toFixed(1)}s (geração ${feitas + 1} de ${MAX_GERACOES})`);

  console.log(`
CONFIRA AGORA, abrindo a imagem e olhando:
  [ ] ${chk.quadros.length} cartões: ${chk.quadros.map((q) => `P${pad(q.n)}`).join(", ")}, cada um com número, tempo e tipo de plano
  [ ] os tempos estão iguais aos da tabela do Take ${id.n}
  [ ] as legendas estão sem erro de português e com acentos
  [ ] nenhum dado inventado: telefone, preço, nome, endereço
  [ ] cada desenho corresponde ao "O que se vê" da tabela
  [ ] as pessoas e o cenário são os mesmos da folha do take 1
Se algo falhar, ajuste o prompt e rode de novo.`);
}

main().catch((e) => fail(e.message));
