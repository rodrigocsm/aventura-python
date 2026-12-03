export type EstadoExecucao = "ocioso" | "carregando" | "executando";

export type ResultadoExecucao = {
  ok: boolean;
  saida: string;
  /** Mensagem amigável quando algo dá errado. */
  erro: string | null;
  /** Última linha técnica do erro, para quem quiser ver. */
  detalhe?: string;
};
