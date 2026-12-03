"use client";

import { useContext, type ReactNode } from "react";
import { ConclusaoContext } from "@/components/conteudo/medalha-conquistada";

export function DesafioDoExplorador({ children }: { children: ReactNode }) {
  const concluida = useContext(ConclusaoContext);

  if (!concluida) return null;

  return (
    <section className="my-4 rounded-2xl border-[3px] border-dashed border-ink/50 bg-white p-4">
      <h2 className="mb-2 text-xl font-black text-ink">
        🧭 Desafio do Explorador
      </h2>

      {children}
    </section>
  );
}