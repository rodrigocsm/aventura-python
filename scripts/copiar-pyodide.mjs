// Copia os arquivos de runtime do pacote "pyodide" para public/pyodide/,
// para o Python rodar no navegador sem depender de CDN.
// Roda automaticamente antes de `npm run dev` e `npm run build` (veja package.json).
import { cpSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const origem = join(process.cwd(), "node_modules", "pyodide");
const destino = join(process.cwd(), "public", "pyodide");
const ARQUIVOS = ["pyodide.js", "pyodide.asm.js", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"];

if (!existsSync(origem)) {
  console.error('Pacote "pyodide" não encontrado. Rode `npm install` primeiro.');
  process.exit(1);
}

const faltando = ARQUIVOS.filter((f) => !existsSync(join(origem, f)));
if (faltando.length) {
  console.error(`Arquivos do Pyodide ausentes em node_modules/pyodide: ${faltando.join(", ")}`);
  process.exit(1);
}

mkdirSync(destino, { recursive: true });
for (const f of ARQUIVOS) cpSync(join(origem, f), join(destino, f));

const { version } = JSON.parse(readFileSync(join(origem, "package.json"), "utf8"));
console.log(`Pyodide ${version} copiado para public/pyodide/`);
