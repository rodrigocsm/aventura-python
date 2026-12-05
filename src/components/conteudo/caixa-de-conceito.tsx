import type { ReactNode } from "react";

export function CaixaDeConceito({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="my-4 rounded-2xl border-[3px] border-uva bg-uva/10 p-4">
      <h2 className="mb-2 text-xl font-black text-uva">✨ {titulo}</h2>
      {children}
    </section>
  );
}
