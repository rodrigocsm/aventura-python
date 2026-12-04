import type { ResultadoExecucao } from "@/types/execution";

type PyProxy = {
  destroy?: () => void;
  toJs?: (opcoes?: { depth?: number }) => unknown;
  get?: (nome: string) => unknown;
};
type Pyodide = {
  runPythonAsync: (codigo: string, opcoes?: { globals: unknown }) => Promise<unknown>;
  setStdout: (o: { raw: (codigo: number) => void }) => void;
  setStdin: (o: { stdin: () => string | null }) => void;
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
  else if (/EOFError/.test(detalhe)) erro = "Pista: a pergunta ficou sem resposta. Execute de novo e responda no quadro que aparecer!";
  return { erro, detalhe };
}

/** Converte um valor do Python para um valor simples do JavaScript. */
function converterValor(valor: unknown): unknown {
  if (valor && typeof valor === "object" && "toJs" in valor) {
    const proxy = valor as PyProxy;
    try {
      return proxy.toJs?.({ depth: 2 }) ?? null;
    } catch {
      return null;
    } finally {
      proxy.destroy?.();
    }
  }
  return valor;
}

/** Lê as variáveis públicas criadas pelo código (ignora nomes com "_"). */
async function colherVariaveis(py: Pyodide, escopo: PyProxy): Promise<Record<string, unknown>> {
  const variaveis: Record<string, unknown> = {};
  if (!escopo.get) return variaveis;
  const resultado = (await py.runPythonAsync(
    "[nome for nome in globals() if not nome.startswith('_')]",
    { globals: escopo }
  )) as PyProxy | unknown[];
  const nomes = (Array.isArray(resultado) ? resultado : (resultado.toJs?.() ?? [])) as unknown[];
  if (!Array.isArray(resultado)) resultado.destroy?.();
  for (const nome of nomes) {
    if (typeof nome !== "string") continue;
    variaveis[nome] = converterValor(escopo.get(nome));
  }
  return variaveis;
}

export async function executarPython(codigo: string): Promise<ResultadoExecucao> {
  let py: Pyodide;
  try { py = await carregarPyodide(); }
  catch { return { ok: false, saida: "", erro: "Não consegui acordar o Python. Recarregue a página e tente de novo!" }; }
  // Lê os bytes UTF-8 conforme o Python escreve. Isso permite capturar a
  // pergunta do input() antes de o stdin ser lido.
  const decodificador = new TextDecoder();
  let saida = "";
  py.setStdout({
    raw: (byte) => {
      saida += decodificador.decode(Uint8Array.of(byte), { stream: true });
    },
  });
  // A última linha escrita vira a mensagem do diálogo do navegador.
  py.setStdin({
    stdin: () => {
      const pergunta = saida.slice(saida.lastIndexOf("\n") + 1).trim();
      const resposta = window.prompt(pergunta || "Digite sua resposta:");
      // Mostra a resposta no terminal, como um eco.
      saida += (resposta ?? "") + "\n";
      return resposta;
    },
  });
  const texto = () => saida + decodificador.decode();
  const escopo = py.globals.get("dict")(); // escopo novo a cada execução
  try {
    await py.runPythonAsync(codigo, { globals: escopo });
    let variaveis: Record<string, unknown> = {};
    try {
      variaveis = await colherVariaveis(py, escopo);
    } catch {
      // Se a coleta falhar, a execução continua válida; só não haverá variáveis para conferir.
    }
    return { ok: true, saida: texto(), erro: null, variaveis };
  } catch (e) {
    return { ok: false, saida: texto(), ...traduzirErro(e) };
  } finally {
    escopo.destroy?.();
  }
}
