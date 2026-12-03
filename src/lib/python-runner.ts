import type { ResultadoExecucao } from "@/types/execution";

type PyProxy = { destroy?: () => void };
type Pyodide = {
  runPythonAsync: (codigo: string, opcoes?: { globals: unknown }) => Promise<unknown>;
  setStdout: (o: { batched: (s: string) => void }) => void;
  globals: { get: (nome: string) => () => PyProxy };
};
declare global {
  interface Window { loadPyodide?: (o: { indexURL: string }) => Promise<Pyodide>; }
}

// Arquivos copiados de node_modules/pyodide por scripts/copiar-pyodide.mjs.
const BASE = "/pyodide/";
let promessa: Promise<Pyodide> | null = null;

/** Carrega o Pyodide uma única vez (só no navegador). */
export function carregarPyodide(): Promise<Pyodide> {
  if (!promessa) {
    promessa = new Promise<Pyodide>((resolver, rejeitar) => {
      const s = document.createElement("script");
      s.src = BASE + "pyodide.js";
      s.onload = () => {
        if (!window.loadPyodide) {
          rejeitar(new Error("Pyodide não foi carregado."));
          return;
        }
      
        window
          .loadPyodide({ indexURL: BASE })
          .then(resolver, rejeitar);
      };
      s.onerror = () => rejeitar(new Error("carregamento"));
    document.head.appendChild(s);
    }).catch((e) => { promessa = null; throw e; });
  }
  return promessa;
}

function traduzirErro(e: unknown): { erro: string; detalhe: string } {
  const texto = e instanceof Error ? e.message : String(e);
  const detalhe = texto.trim().split("\n").filter(Boolean).pop() ?? texto;
  let erro = `O Python deixou uma pista: ${detalhe}`;
  if (/SyntaxError/.test(detalhe)) erro = "Pista: parece que falta algo no código, como aspas ou parênteses. Confira com calma!";
  else if (/NameError/.test(detalhe)) erro = "Pista: o Python não conhece uma dessas palavras. Será que falta aspas ou tem um errinho de digitação?";
  else if (/IndentationError/.test(detalhe)) erro = "Pista: as linhas começam com espaços a mais ou a menos. Tente alinhar à esquerda!";
  return { erro, detalhe };
}

export async function executarPython(codigo: string): Promise<ResultadoExecucao> {
  let py: Pyodide;
  try { py = await carregarPyodide(); }
  catch { return { ok: false, saida: "", erro: "Não consegui acordar o Python. Confira a internet e tente de novo!" }; }
  const linhas: string[] = [];
  py.setStdout({ batched: (s) => linhas.push(s) });
  const escopo = py.globals.get("dict")(); // escopo novo a cada execução
  try {
    await py.runPythonAsync(codigo, { globals: escopo });
    return { ok: true, saida: linhas.join("\n"), erro: null };
  } catch (e) {
    return { ok: false, saida: linhas.join("\n"), ...traduzirErro(e) };
  } finally {
    escopo.destroy?.();
  }
}
