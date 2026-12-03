"use client";

import { useContext, type ReactNode } from "react";
import { AjudaContext } from "@/components/conteudo/ajuda-context";

export function PassoAPasso({ children }: { children: ReactNode }) {
  const mostrar = useContext(AjudaContext);

  if (!mostrar) return null;

  return (
    <section className="my-4 rounded-2xl border-[3px] border-ink bg-white p-4">
      <h2 className="mb-3 text-xl font-black text-ink">
        🧭 Vamos tentar juntos
      </h2>

      {children}
    </section>
  );
}