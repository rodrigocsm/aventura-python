export type EstadoExecucao = "ocioso" | "carregando" | "executando";

/** Uma prova roda no mesmo escopo do código, com uma saída isolada. */
export type ProvaExecucao = {
  codigo: string;
  /** Saída esperada; `null` não confere a saída. */
  saidaEsperada: string | null;
};

export type ResultadoProva = {
  ok: boolean;
  saida: string;
  erro: string | null;
};

export type AtribuicaoEstrutural = {
  nome: string;
  /** Valor da atribuição já normalizado, como `moedas - 1`. */
  valor: string;
};

export type ComparacaoEstrutural = {
  esquerda: string;
  operador: string;
  direita: string;
};

export type LacoEstrutural = {
  tipo: "for" | "while";
  /** Número de repetições quando dá para saber, como em `range(3)`. */
  repeticoes?: number;
  /** Condição do `while` ou iterável do `for` quando as repetições não são conhecidas. */
  texto?: string;
};

/** Fatos estruturais lidos do código com o módulo `ast`. */
export type EstruturaCodigo = {
  chamadas: string[];
  acessos: string[];
  atribuicoes: AtribuicaoEstrutural[];
  operacoes: string[];
  comparacoes: ComparacaoEstrutural[];
  lacos: LacoEstrutural[];
  /** Argumentos passados para `print()`, já normalizados. */
  prints: string[];
  /** Argumentos de `print()` que estão dentro de um `if`. */
  printsNoIf: string[];
  /** Argumentos de `print()` que estão dentro de um laço. */
  printsNoLaco: string[];
};

export type ResultadoExecucao = {
  ok: boolean;
  saida: string;
  /** Mensagem amigável quando algo dá errado. */
  erro: string | null;
  /** Última linha técnica do erro, para quem quiser ver. */
  detalhe?: string;
  /** Variáveis públicas criadas pelo código, com o valor final de cada uma. */
  variaveis?: Record<string, unknown>;
  /** Fatos estruturais do código, quando a análise deu certo. */
  estrutura?: EstruturaCodigo;
  /** Resultados das provas comportamentais, na mesma ordem em que foram pedidas. */
  provas?: ResultadoProva[];
};
