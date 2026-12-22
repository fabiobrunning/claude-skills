#!/usr/bin/env node
/**
 * Gera a imagem de um take do storyboard pela API de imagens da OpenAI.
 *
 *   node gerar-take.mjs --prompt prompts/take-01.txt --out takes/take-01.png
 *        [--ref takes/take-01.png ...] [--size 1536x1024] [--quality high]
 *        [--model gpt-image-1] [--dry-run]
 *
 * Sem --ref: POST /v1/images/generations
 * Com --ref: POST /v1/images/edits (a imagem de referência mantém o estilo)
 *
 * Chave: OPENAI_API_KEY do ambiente; senão, do primeiro .env encontrado
 * subindo a partir da pasta atual; por último, ~/.env.
 * Modelo: --model, ou STORYBOARD_IMAGE_MODEL, ou gpt-image-1.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const API = "https://api.openai.com/v1";

function parseArgs(argv) {
  const a = { ref: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    const next = () => {
      const v = argv[++i];
      if (v === undefined) fail(`Faltou o valor de ${k}.`);
      return v;
    };
    if (k === "--prompt") a.prompt = next();
    else if (k === "--out") a.out = next();
    else if (k === "--ref") a.ref.push(next());
    else if (k === "--size") a.size = next();
    else if (k === "--quality") a.quality = next();
    else if (k === "--model") a.model = next();
    else if (k === "--dry-run") a.dry = true;
    else if (k === "-h" || k === "--help") { usage(); process.exit(0); }
    else fail(`Argumento desconhecido: ${k}`);
  }
  return a;
}

function usage() {
  console.log("Uso: node gerar-take.mjs --prompt <arquivo.txt> --out <saida.png> [--ref <ref.png>] [--size 1536x1024] [--quality high] [--model gpt-image-1] [--dry-run]");
}

function fail(msg) {
  console.error(`ERRO: ${msg}`);
  process.exit(1);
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
  for (const r of refs) {
    const buf = fs.readFileSync(r);
    form.append("image[]", new Blob([buf], { type: "image/png" }), path.basename(r));
  }
  return call("/images/edits", { method: "POST", headers: auth, body: form });
}

async function main() {
  const a = parseArgs(process.argv.slice(2));
  if (!a.prompt || !a.out) { usage(); fail("--prompt e --out são obrigatórios."); }
  if (!fs.existsSync(a.prompt)) fail(`Prompt não encontrado: ${a.prompt}`);
  for (const r of a.ref) if (!fs.existsSync(r)) fail(`Referência não encontrada: ${r}`);

  const prompt = fs.readFileSync(a.prompt, "utf8").trim();
  if (!prompt) fail("O arquivo de prompt está vazio.");
  const model = a.model || process.env.STORYBOARD_IMAGE_MODEL || "gpt-image-1";
  const size = a.size || "1536x1024";
  const quality = a.quality || "high";

  if (a.dry) {
    console.log(JSON.stringify({ endpoint: a.ref.length ? "edits" : "generations", model, size, quality, refs: a.ref, out: a.out, promptChars: prompt.length }, null, 2));
    return;
  }

  const key = loadKey();
  console.log(`Gerando ${a.out} (${model}, ${size}, ${quality}${a.ref.length ? `, ref: ${a.ref.join(", ")}` : ""})…`);
  const t0 = Date.now();
  let json;
  try {
    json = await generate({ key, model, prompt, size, quality, refs: a.ref });
  } catch (e) {
    fail(`A API recusou o pedido (${e.status ?? "?"}${e.code ? `, ${e.code}` : ""}): ${e.message}`);
  }
  const b64 = json?.data?.[0]?.b64_json;
  if (!b64) fail(`Resposta sem imagem: ${JSON.stringify(json).slice(0, 300)}`);
  fs.mkdirSync(path.dirname(path.resolve(a.out)), { recursive: true });
  fs.writeFileSync(a.out, Buffer.from(b64, "base64"));
  console.log(`OK: ${a.out} em ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

main().catch((e) => fail(e.message));
