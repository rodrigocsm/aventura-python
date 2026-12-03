import type { ReactNode } from "react";

export function CartaDoMestre({ children }: { children: ReactNode }) {
  return (
    <aside className="my-4 rounded-2xl border-l-8 border-sol bg-white p-4 text-lg shadow-[0_3px_0_#1d2b4f33]">
      <p className="mb-1 text-sm font-black uppercase tracking-wide text-ink/60">✉️ Carta do Mestre</p>
      {children}
    </aside>
  );
}
