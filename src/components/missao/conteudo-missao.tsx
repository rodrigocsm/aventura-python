import type { ReactNode } from "react";

type Props = { variante: "topo" | "guia"; children: ReactNode };

/** Envolve o MDX da missão (já renderizado no servidor). */
export function ConteudoMissao({ variante, children }: Props) {
  if (variante === "topo") {
    // Faixa compacta: história e objetivo lado a lado em telas médias.
    return <div className="mb-5 grid gap-3 text-base md:grid-cols-[2fr_1fr] [&>*]:!my-0">{children}</div>;
  }
  return (
    <details open className="mt-8 rounded-3xl border-[3px] border-ink bg-white p-5 shadow-[0_6px_0_#1d2b4f]">
      <summary className="cursor-pointer text-xl font-black">📖 Guia da missão</summary>
      <div className="mt-3 grid gap-4 text-lg md:grid-cols-2 [&>*]:!my-0">{children}</div>
    </details>
  );
}
