"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Pixel } from "@/components/ui/pixel";

/** Robô fixo no canto da tela; ao clicar, mostra a dica do Pixel em um balão de fala. */
export function PixelFlutuante({ children }: { children: ReactNode }) {
  const [montado, setMontado] = useState(false);
  const [aberto, setAberto] = useState(false);
  const id = useId();
  const raiz = useRef<HTMLDivElement>(null);
  const botaoRobo = useRef<HTMLButtonElement>(null);
  const balao = useRef<HTMLDivElement>(null);

  useEffect(() => setMontado(true), []); // o portal só existe no navegador

  function fechar(devolverFoco = true) {
    setAberto(false);
    if (devolverFoco) botaoRobo.current?.focus();
  }

  useEffect(() => {
    if (!aberto) return;
    balao.current?.focus(); // o leitor de tela anuncia o título e o conteúdo
    const aoTeclar = (e: KeyboardEvent) => { if (e.key === "Escape") fechar(); };
    const aoClicar = (e: PointerEvent) => {
      if (raiz.current && !raiz.current.contains(e.target as Node)) setAberto(false); // clique fora: não rouba o foco
    };
    document.addEventListener("keydown", aoTeclar);
    document.addEventListener("pointerdown", aoClicar);
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.removeEventListener("pointerdown", aoClicar);
    };
  }, [aberto]);

  if (!montado) return null;

  return createPortal(
    <div ref={raiz} className="fixed bottom-3 right-3 z-40 sm:bottom-4 sm:right-4 flex flex-col items-end gap-3">
      {aberto && (
        <div className="relative w-[min(20rem,calc(100vw-2rem))] animate-entrar motion-reduce:animate-none">
          <div
            ref={balao}
            id={id}
            role="dialog"
            tabIndex={-1}
            aria-labelledby={`${id}-titulo`}
            aria-describedby={`${id}-texto`}
            className="max-h-[60vh] overflow-auto rounded-2xl border-[3px] border-mar bg-white p-4 pr-12 text-base shadow-[0_6px_0_#1d2b4f] focus:outline-none"
          >
            <p id={`${id}-titulo`} className="mb-2 font-black">Dica do Pixel</p>
            <div id={`${id}-texto`} className="[&>*:last-child]:mb-0">{children}</div>
          </div>
          <button
            type="button"
            onClick={() => fechar()}
            aria-label="Fechar dica"
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full font-black text-ink hover:bg-ink/10 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-mar"
          >
            <span aria-hidden="true">✕</span>
          </button>
          {/* A setinha fica fora do wrapper com overflow, para não ser cortada. */}
          <div aria-hidden="true" className="absolute -bottom-2 right-8 h-4 w-4 rotate-45 border-b-[3px] border-r-[3px] border-mar bg-white" />
        </div>
      )}
      <button
        ref={botaoRobo}
        type="button"
        onClick={() => (aberto ? fechar() : setAberto(true))}
        aria-expanded={aberto}
        aria-controls={aberto ? id : undefined}
        aria-label={aberto ? "Fechar a dica do Pixel" : "Abrir a dica do Pixel"}
        className="rounded-full transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-mar"
      >
        <span aria-hidden="true" className="block">
          <Pixel animado className="h-16 w-16 drop-shadow-lg sm:h-20 sm:w-20" />
        </span>
      </button>
    </div>,
    document.body,
  );
}
