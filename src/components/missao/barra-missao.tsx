import { Etiqueta } from "@/components/ui/etiqueta";
import type { Missao } from "@/types/mission";

export function BarraMissao({ missao }: { missao: Missao }) {
  return (
    <header className="mb-4">
      <Etiqueta className="bg-[#eafff2]">Missão {missao.ordem} · {missao.conceito}</Etiqueta>
      <h1 className="mt-1 text-4xl font-black">{missao.titulo}</h1>
    </header>
  );
}
