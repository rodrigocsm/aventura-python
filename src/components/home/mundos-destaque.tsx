import { Cartao } from "@/components/ui/cartao";
import { mundos } from "@/lib/content";

export function MundosDestaque() {
  return (
    <ul className="mx-auto grid max-w-3xl list-none grid-cols-1 gap-3 p-0 sm:grid-cols-3">
      {mundos.map((m) => (
        <li key={m.id}>
          <Cartao className="h-full border-2 p-3 text-center shadow-[0_3px_0_#1d2b4f]">
            <div aria-hidden="true" className="text-3xl">{m.icone}</div>
            <h3 className="font-black">{m.nome}</h3>
            <p className="text-sm">{m.descricao}</p>
          </Cartao>
        </li>
      ))}
    </ul>
  );
}
