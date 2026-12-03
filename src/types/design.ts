// src/types/design.ts
export const CORES = {
    mar: {
      fundo: "bg-[#0e9aaa]",
      texto: "text-white",
      borda: "border-[#0e9aaa]"
    },
    terra: {
      fundo: "bg-[#c2570c]",
      texto: "text-white",
      borda: "border-[#c2570c]"
    },
    uva: {
      fundo: "bg-[#5a3fd6]",
      texto: "text-white",
      borda: "border-[#5a3fd6]"
    },
    folha: {
      fundo: "bg-[#2fbf71]",
      texto: "text-white",
      borda: "border-[#2fbf71]"
    },
    sol: {
      fundo: "bg-[#ffc83d]",
      texto: "text-[#1d2b4f]",
      borda: "border-[#ffc83d]"
    }
  } as const;
  
  export type CorTema = keyof typeof CORES;