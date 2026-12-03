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
  
export type Validacao = {
  tipo: TipoValidacao;
  deveExecutarSemErro: boolean;
  deveConterPrint?: boolean;
  deveConterAtribuicao?: boolean;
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
