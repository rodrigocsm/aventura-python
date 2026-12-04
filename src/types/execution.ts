export type EstadoExecucao = "ocioso" | "carregando" | "executando";

export type ResultadoExecucao = {
  ok: boolean;
  saida: string;
  /** Mensagem amigável quando algo dá errado. */
  erro: string | null;
  /** Última linha técnica do erro, para quem quiser ver. */
  detalhe?: string;
  /** Variáveis públicas criadas pelo código, com o valor final de cada uma. */
  variaveis?: Record<string, unknown>;
};
