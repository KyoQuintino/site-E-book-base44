import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, unlinkSync } from "node:fs";

const archive = "digitalquintino-source.tar.gz";
if (!existsSync(archive)) throw new Error(`Arquivo ${archive} não encontrado.`);
execFileSync("tar", ["-xzf", archive], { stdio: "inherit" });

const vitePath = "vite.config.js";
let vite = readFileSync(vitePath, "utf8");
vite = vite.replace(/^import \\{ cloudflare \} from "@cloudflare\\/vite-plugin";\\r?\\n/m, "");
if (!vite.includes('from "nitro/vite"')) {
  vite = vite.replace('import react from "@vitejs/plugin-react";', 'import react from "@vitejs/plugin-react";\\nimport { nitro } from "nitro/vite";');
}
vite = vite.replace(/^\\s*cloudflare\\(\\{[^\\n]*\\}\\),?\\r?\\n/m, "");
if (!/\\bnitro\\(\\)/.test(vite)) {
  vite = vite.replace(/(tanstackStart\\(\\{[^\\n]*\\}\\),?\\r?\\n)/, "$1    nitro(),\\n");
}
if (!vite.includes('from "nitro/vite"') || !vite.includes("nitro()") || vite.includes("@cloudflare/vite-plugin")) {
  throw new Error("Não foi possível adaptar vite.config.js com segurança.");
}
writeFileSync(vitePath, vite);

const errorPath = "src/lib/error-capture.server.js";
if (existsSync(errorPath)) {
  let source = readFileSync(errorPath, "utf8");
  source = source.replace('import { env, waitUntil } from "cloudflare:workers";',
    'const env = process.env;\\nconst waitUntil = (promise) => { void Promise.resolve(promise).catch(() => {}); };');
  if (source.includes('from "cloudflare:workers"')) throw new Error("Dependência Cloudflare restante em error-capture.");
  writeFileSync(errorPath, source);
}

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
pkg.devDependencies ??= {};
delete pkg.devDependencies["@cloudflare/vite-plugin"];
delete pkg.devDependencies.wrangler;
pkg.devDependencies.nitro = "latest";
writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\\n");
if (existsSync("wrangler.jsonc")) unlinkSync("wrangler.jsonc");
console.log("Projeto extraído e adaptado para Nitro/Vercel.");
