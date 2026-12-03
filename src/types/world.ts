import type { CorTema } from "@/types/design";

export type StatusMundo = "desbloqueado" | "em-breve" | "bloqueado";

export type Mundo = {
  id: string;
  nome: string;
  nivel: "Básico" | "Intermediário" | "Avançado";
  icone: string;
  status: StatusMundo;
  totalMissoes: number;
  rotuloBotao: string;
  descricao: string;
 /** Tema visual do mundo. */
  cor: CorTema;
};
