import type { ReactNode } from "react";

export function DesafioDoExplorador({ children }: { children: ReactNode }) {
  return (
    <section className="my-4 rounded-2xl border-[3px] border-coral bg-coral/10 p-4">
      <p className="mb-1 font-black">🧭 Desafio do explorador</p>
      {children}
    </section>
  );
}
