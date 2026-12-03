"use client";
import { useState } from "react";
import { Botao } from "@/components/ui/botao";
import { Etiqueta } from "@/components/ui/etiqueta";
import { Modal } from "@/components/ui/modal";
import { CORES } from "@/types/design";
import type { Mundo } from "@/types/world";

const ROTULO_STATUS = { desbloqueado: "🔓 Desbloqueada", "em-breve": "⏳ Em breve", bloqueado: "🔒 Bloqueada" };

export function CartaoMundo({ mundo, voceEstaAqui = false }: { mundo: Mundo; voceEstaAqui?: boolean }) {
  const [aviso, setAviso] = useState(false);
  return (
    <article className={`relative z-10 flex flex-col items-start gap-1 rounded-[26px] p-5 ${CORES[mundo.cor].texto} shadow-[0_6px_0_#0003] transition hover:scale-[1.02] motion-reduce:transition-none ${CORES[mundo.cor].fundo}`}>
      {voceEstaAqui && (
        <span className="absolute -top-4 right-4 animate-flutuar rounded-full border-[3px] border-ink bg-white px-3 py-0.5 font-black text-ink motion-reduce:animate-none">📍 Você está aqui</span>
      )}
      <div aria-hidden="true" className="text-6xl leading-tight">{mundo.icone}</div>
      <h2 className="text-2xl font-black">{mundo.nome}</h2>
      <p>Nível {mundo.nivel}</p>
      <div className="flex flex-wrap gap-2"><Etiqueta>{mundo.totalMissoes} missões</Etiqueta><Etiqueta>{ROTULO_STATUS[mundo.status]}</Etiqueta></div>
      {mundo.status === "desbloqueado" ? (
        <Botao href={`/mundo/${mundo.id}`} className="mt-3">{mundo.rotuloBotao}</Botao>
      ) : (
        <Botao onClick={() => setAviso(true)} className="mt-3">{mundo.rotuloBotao}</Botao>
      )}
      <Modal aberto={aviso} aoFechar={() => setAviso(false)} titulo={mundo.nome}>
        <p>Essa região será desbloqueada quando você concluir as missões anteriores!</p>
      </Modal>
    </article>
  );
}
