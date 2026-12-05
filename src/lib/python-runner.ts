import type {
  EstruturaCodigo,
  ProvaExecucao,
  ResultadoExecucao,
  ResultadoProva
} from "@/types/execution";
import { ANALISADOR_PYTHON } from "./analise-python";

type PyProxy = {
  destroy?: () => void;
  toJs?: (opcoes?: { depth?: number }) => unknown;
  get?: (nome: string) => unknown;
  set?: (nome: string, valor: unknown) => void;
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

export type OpcoesExecucao = {
  /** Provas que rodam depois do código, no mesmo escopo. */
  provas?: ProvaExecucao[];
};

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

/** Lê os fatos estruturais do código com o módulo `ast`, sem executá-lo. */
async function analisarEstrutura(py: Pyodide, codigo: string): Promise<EstruturaCodigo | undefined> {
  const escopo = py.globals.get("dict")();
  try {
    escopo.set?.("codigo", codigo);
    const bruto = await py.runPythonAsync(ANALISADOR_PYTHON, { globals: escopo });
    const json = typeof bruto === "string" ? bruto : (bruto as PyProxy).toJs?.();
    if (typeof json !== "string") return undefined;
    return JSON.parse(json) as EstruturaCodigo;
  } catch {
    // A análise é uma ajuda extra: se falhar, a execução continua valendo.
    return undefined;
  } finally {
    escopo.destroy?.();
  }
}

/** Roda cada prova no mesmo escopo, com a saída isolada. */
async function rodarProvas(
  py: Pyodide,
  escopo: PyProxy,
  provas: ProvaExecucao[],
  reiniciarSaida: () => void,
  lerSaida: () => string
): Promise<ResultadoProva[]> {
  const resultados: ResultadoProva[] = [];
  for (const prova of provas) {
    reiniciarSaida();
    try {
      await py.runPythonAsync(prova.codigo, { globals: escopo });
      resultados.push({ ok: true, saida: lerSaida(), erro: null });
    } catch (e) {
      const { detalhe } = traduzirErro(e);
      resultados.push({ ok: false, saida: lerSaida(), erro: detalhe });
    }
  }
  return resultados;
}

export async function executarPython(
  codigo: string,
  opcoes: OpcoesExecucao = {}
): Promise<ResultadoExecucao> {
  let py: Pyodide;
  try { py = await carregarPyodide(); }
  catch { return { ok: false, saida: "", erro: "Não consegui acordar o Python. Recarregue a página e tente de novo!" }; }
  // Lê os bytes UTF-8 conforme o Python escreve. Isso permite capturar a
  // pergunta do input() antes de o stdin ser lido.
  let decodificador = new TextDecoder();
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
  const reiniciarSaida = () => {
    saida = "";
    decodificador = new TextDecoder();
  };
  const escopo = py.globals.get("dict")(); // escopo novo a cada execução
  try {
    await py.runPythonAsync(codigo, { globals: escopo });
    const saidaPrincipal = texto();
    let variaveis: Record<string, unknown> = {};
    try {
      variaveis = await colherVariaveis(py, escopo);
    } catch {
      // Se a coleta falhar, a execução continua válida; só não haverá variáveis para conferir.
    }
    reiniciarSaida();
    const estrutura = await analisarEstrutura(py, codigo);
    const provas = opcoes.provas?.length
      ? await rodarProvas(py, escopo, opcoes.provas, reiniciarSaida, texto)
      : undefined;
    return { ok: true, saida: saidaPrincipal, erro: null, variaveis, estrutura, provas };
  } catch (e) {
    return { ok: false, saida: texto(), ...traduzirErro(e) };
  } finally {
    escopo.destroy?.();
  }
}
