"use client";

import { useRef } from "react";

type Props = {
  valor: string;
  aoMudar: (valor: string) => void;
  desabilitado?: boolean;
};

export function EditorCodigo({
  valor,
  aoMudar,
  desabilitado
}: Props) {
  const gutter = useRef<HTMLDivElement>(null);
  const linhas = Math.max(valor.split("\n").length, 8);

  function aoPressionarTecla(
    evento: React.KeyboardEvent<HTMLTextAreaElement>
  ) {
    if (evento.key !== "Tab") return;

    evento.preventDefault();

    const alvo = evento.currentTarget;
    const inicio = alvo.selectionStart;
    const fim = alvo.selectionEnd;

    const novoValor =
      valor.slice(0, inicio) + "    " + valor.slice(fim);

    aoMudar(novoValor);

    requestAnimationFrame(() => {
      alvo.selectionStart = inicio + 4;
      alvo.selectionEnd = inicio + 4;
    });
  }
  return (
    <div className="overflow-hidden rounded-2xl border-4 border-ink bg-[#1e2447] font-mono text-lg text-[#e8ecff] shadow-[0_6px_0_#1d2b4f]">
      <div className="bg-[#0f1432] px-3 py-1.5 text-sm text-[#aab]">
        Editor do explorador
      </div>
      <div className="flex">
        <div ref={gutter} aria-hidden="true" className="h-[clamp(220px,32vh,320px)] select-none overflow-hidden whitespace-pre px-3 py-3 text-right leading-8 text-[#6c76b0]">
          {Array.from({ length: linhas }, (_, indice) => indice + 1).join("\n")}
        </div>
        <textarea
          aria-label="Editor de código Python"
          value={valor}
          disabled={desabilitado}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          wrap="off"
          onChange={(evento) => aoMudar(evento.target.value)}
          onKeyDown={aoPressionarTecla}
          onScroll={(evento) => {
            if (gutter.current) {
              gutter.current.scrollTop = evento.currentTarget.scrollTop;
            }
          }}
          className="h-[clamp(220px,32vh,320px)] w-full resize-none bg-transparent py-3 pr-3 leading-8 outline-none focus-visible:bg-white/5"
        />
      </div>
    </div>
  );
}