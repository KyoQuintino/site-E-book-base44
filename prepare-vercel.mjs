import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, unlinkSync } from "node:fs";

const archive = "digitalquintino-source.tar.gz";
if (!existsSync(archive)) throw new Error("Arquivo " + archive + " não encontrado.");
execFileSync("tar", ["-xzf", archive], { stdio: "inherit" });

const vitePath = "vite.config.js";
let vite = readFileSync(vitePath, "utf8");
vite = vite.replace('import { cloudflare } from "@cloudflare/vite-plugin";\n', "");
if (!vite.includes('from "nitro/vite"')) {
  vite = vite.replace('import react from "@vitejs/plugin-react";',
    'import react from "@vitejs/plugin-react";\nimport { nitro } from "nitro/vite";');
}
const lines = vite.split("\n").filter((line) => !line.includes("cloudflare({"));
const startIndex = lines.findIndex((line) => line.includes("tanstackStart("));
if (startIndex < 0) throw new Error("Plugin TanStack Start não encontrado.");
if (!lines.some((line) => line.includes("nitro()"))) lines.splice(startIndex + 1, 0, "    nitro(),");
vite = lines.join("\n");
if (!vite.includes('from "nitro/vite"') || !vite.includes("nitro()") || vite.includes("@cloudflare/vite-plugin")) {
  throw new Error("Não foi possível adaptar vite.config.js com segurança.");
}
writeFileSync(vitePath, vite);

const errorPath = "src/lib/error-capture.server.js";
if (existsSync(errorPath)) {
  let source = readFileSync(errorPath, "utf8");
  source = source.replace('import { env, waitUntil } from "cloudflare:workers";',
    "const env = process.env;\nconst waitUntil = (promise) => { void Promise.resolve(promise).catch(() => {}); };");
  if (source.includes('from "cloudflare:workers"')) throw new Error("Dependência Cloudflare restante em error-capture.");
  writeFileSync(errorPath, source);
}

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
pkg.devDependencies ??= {};
delete pkg.devDependencies["@cloudflare/vite-plugin"];
delete pkg.devDependencies.wrangler;
pkg.devDependencies.nitro = "npm:nitro-nightly@latest";
writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\n");
if (existsSync("wrangler.jsonc")) unlinkSync("wrangler.jsonc");
console.log("Projeto extraído e adaptado para Nitro/Vercel.");
