"use client";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { Botao } from "./botao";

type Props = { aberto: boolean; aoFechar: () => void; titulo: string; children: ReactNode };

/** Usa o <dialog> nativo: foco preso, tecla Esc e acessibilidade já vêm de graça. */
export function Modal({ aberto, aoFechar, titulo, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberto && !d.open) d.showModal();
    if (!aberto && d.open) d.close();
  }, [aberto]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onClose={() => aoFechar()}
      onClick={(e) => { if (e.target === ref.current) aoFechar(); }}
      className="w-[90%] max-w-md rounded-3xl border-4 border-ink bg-white p-6 text-ink shadow-[0_10px_0_#0004] backdrop:bg-ink/60"
    >
      <h2 id={id} className="mb-2 text-2xl font-black">{titulo}</h2>
      <div className="mb-4">{children}</div>
      <Botao onClick={aoFechar}>Entendi!</Botao>
    </dialog>
  );
}
