import type { ReactNode } from "react";

export function ObjetivoDaMissao({ children }: { children: ReactNode }) {
  return (
    <section aria-label="Objetivo da missão" className="my-4 rounded-2xl border-[3px] border-ink bg-sol/30 p-4">
      <p className="mb-1 font-black">🎯 Sua missão</p>
      {children}
    </section>
  );
}
