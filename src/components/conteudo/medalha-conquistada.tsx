"use client";
import { createContext, useContext, type ReactNode } from "react";

/** O cliente da missão informa se ela foi concluída; a medalha só aparece depois disso. */
export const ConclusaoContext = createContext(false);

export function MedalhaConquistada({ nome, children }: { nome: string; children: ReactNode }) {
  if (!useContext(ConclusaoContext)) return null;
  return (
    <section role="status" className="my-4 rounded-2xl border-[3px] border-folha bg-folha/15 p-4">
      <p className="mb-1 text-xl font-black">🏅 Medalha conquistada: {nome}</p>
      {children}
    </section>
  );
}
