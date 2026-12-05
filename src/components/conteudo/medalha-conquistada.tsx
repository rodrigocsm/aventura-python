import type { ReactNode } from "react";

/** O layout da missão só mostra este bloco depois da conclusão. */
export function MedalhaConquistada({ nome, children }: { nome: string; children: ReactNode }) {
  return (
    <section role="status" className="my-4 rounded-2xl border-[3px] border-folha bg-folha/15 p-4">
      <p className="mb-1 text-xl font-black">🏅 Medalha conquistada: {nome}</p>
      {children}
    </section>
  );
}
