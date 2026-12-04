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

export type Validacao = {
  tipo: TipoValidacao;
  deveExecutarSemErro: boolean;
  deveConterPrint?: boolean;
  /** Tokens que precisam existir no código, fora de comentários (ex.: "if", "for"). */
  deveConter?: string[];
  /** Variáveis que precisam existir no fim da execução, com o valor esperado. */
  variaveisEsperadas?: Record<string, ValorEsperado>;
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
