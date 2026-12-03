import type { ReactNode } from "react";

export function AvisoImportante({
  children,
  titulo = "Aviso"
}: {
  children: ReactNode;
  titulo?: string;
}) {
  return (
    <div
      role="note"
      className="my-4 rounded-2xl border-[3px] border-dashed border-ink/50 bg-white p-4"
    >
      <p className="mb-1 font-black">📌 {titulo}</p>
      {children}
    </div>
  );
}
