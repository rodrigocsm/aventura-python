"use client";
import { Botao } from "@/components/ui/botao";
import { getMissoesDoMundo } from "@/lib/content";
import { statusEfetivo } from "@/lib/missions";
import { useProgresso } from "@/lib/progress";
import type { Mundo } from "@/types/world";

const ICONES = ["🗣️", "🎒", "🔢", "🚪", "🌀", "📦", "🐉", "🗺️"];

export function ListaMissoes({ mundo }: { mundo: Mundo }) {
  const { progresso } = useProgresso();
  const missoes = getMissoesDoMundo(mundo.id);
  return (
    <ol className="ml-4 flex list-none flex-col gap-4 border-l-[6px] border-dotted border-sol p-0 pl-9">
      {missoes.map((m, i) => {
        const s = statusEfetivo(m, mundo, progresso);
        const aberta = s === "disponivel" || s === "concluida";
        const rotulo = { disponivel: "▶ Começar", concluida: "✅ Concluída", "em-breve": "⏳ Em breve", bloqueada: mundo.status === "desbloqueado" ? "🔒 Conclua a missão anterior" : "🔒 Bloqueada" }[s];
        return (
          <li key={m.id} className={`relative flex flex-wrap items-center gap-3 rounded-2xl border-[3px] px-4 py-3 ${aberta ? "border-folha bg-[#eafff2]" : "border-[#9aa6c4] bg-[#eef1f8] text-[#4a5578]"}`}>
            <span aria-hidden="true" className={`absolute -left-[58px] top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border-[3px] border-creme font-black text-white ${aberta ? "bg-ink" : "bg-[#9aa6c4]"}`}>{m.ordem}</span>
            <span aria-hidden="true" className="text-3xl">{mundo.id === "ilha-dos-comandos" ? ICONES[i] : mundo.icone}</span>
            <div className="min-w-[150px] flex-1">
              <p className="font-black"><span className="sr-only">Missão {m.ordem}: </span>{m.titulo}</p>
              <p className="text-sm">Conceito: {m.conceito}</p>
            </div>
            <span className="text-sm font-extrabold">{rotulo}</span>
            {aberta && <Botao href={`/missao/${m.id}`} tamanho="pequeno">Abrir missão</Botao>}
          </li>
        );
      })}
    </ol>
  );
}
