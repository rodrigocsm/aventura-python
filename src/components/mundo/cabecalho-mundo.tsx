import { Etiqueta } from "@/components/ui/etiqueta";
import { CORES } from "@/types/design";
import type { Mundo } from "@/types/world";

export function CabecalhoMundo({ mundo }: { mundo: Mundo }) {
  return (
    <header className="mb-4">
      <h1 className="text-4xl font-black"><span aria-hidden="true">{mundo.icone}</span> {mundo.nome}</h1>
      <Etiqueta className={`${CORES[mundo.cor].fundo} ${CORES[mundo.cor].texto} mt-2`}>Nível {mundo.nivel}</Etiqueta>
    </header>
  );
}
