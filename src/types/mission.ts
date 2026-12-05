import type {
  ComparacaoEstrutural,
  ProvaExecucao
} from "./execution";

export type StatusMissao = "disponivel" | "bloqueada" | "em-breve" | "concluida";

export type TipoValidacao =
  | "print"
  | "variavel"
  | "numero"
  | "condicional"
  | "repeticao"
  | "lista"
  | "funcao"
  | "dicionario"
  | "erro"
  | "arquivo"
  | "classe"
  | "modulo"
  | "api"
  | "projeto";
  
export type ValorEsperado = string | number | boolean | string[];

/** Uma prova ganha uma mensagem própria para quando falhar. */
export type ProvaMissao = ProvaExecucao & {
  mensagem?: string;
};

export type AtribuicaoEsperada = {
  nome: string;
  /** Valor exato, como `3`. */
  valor?: string;
  /** Trecho que precisa aparecer no valor, como `moedas`. */
  valorContem?: string;
};

export type LacoEsperado = {
  tipo: "for" | "while";
  repeticoes?: number;
  /** Trecho que precisa aparecer na condição do `while` ou no iterável do `for`. */
  condicaoContem?: string;
};

/** Fatos que o código precisa apresentar para provar que usou o conceito. */
export type ChecagemEstrutural = {
  chamadas?: string[];
  acessos?: string[];
  atribuicoes?: AtribuicaoEsperada[];
  operacoes?: string[];
  comparacoes?: ComparacaoEstrutural[];
  lacos?: LacoEsperado[];
  prints?: string[];
  printsNoIf?: string[];
  printsNoLaco?: string[];
};

export type Validacao = {
  tipo: TipoValidacao;
  deveExecutarSemErro: boolean;
  deveConterPrint?: boolean;
  /** Tokens que precisam existir no código, fora de comentários (ex.: "if", "for"). */
  deveConter?: string[];
  /** Variáveis que precisam existir no fim da execução, com o valor esperado. */
  variaveisEsperadas?: Record<string, ValorEsperado>;
  /** Fatos estruturais que precisam aparecer no código. */
  estrutura?: ChecagemEstrutural;
  /** Provas que rodam com outro valor, no mesmo escopo do código. */
  provas?: ProvaMissao[];
  saidaEsperada: string | null;
};

export type Missao = {
  id: string;
  mundoId: string;
  slug: string;
  titulo: string;
  conceito: string;
  ordem: number;
  status: Exclude<StatusMissao, "concluida">;
  xp: number;
  proximaMissaoId: string | null;
  executor: "navegador";
  codigoInicial: string;
  dica: string;
  caminhoMdx: string;
  validacao: Validacao;
  observacao?: string;
};
