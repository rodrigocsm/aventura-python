export type CriterioMedalha = {
    tipo: "missoes-concluidas";
    ids: string[];
  };
  
  export type Medalha = {
    id: string;
    nome: string;
    icone: string;
    conceito: string;
    criterio: CriterioMedalha;
  };