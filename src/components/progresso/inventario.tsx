"use client";
import { Cartao } from "@/components/ui/cartao";
import { useProgresso } from "@/lib/progress";

export function Inventario() {
  const { progresso: p } = useProgresso();
  const itens = [["🪙", p.moedas, "moedas mágicas"], ["🗝️", p.chaves, "chaves"], ["🧪", p.pocoes, "poções"]] as const;
  return (
    <section aria-labelledby="t-inv" className="mb-6">
      <h2 id="t-inv" className="mb-2 text-2xl font-black">Inventário</h2>
      <Cartao>
        <ul className="grid list-none grid-cols-1 gap-4 p-0 text-center sm:grid-cols-3">
          {itens.map(([i, n, nome]) => (
            <li key={nome}><span aria-hidden="true" className="text-3xl">{i}</span><b className="block text-3xl">{n}</b>{nome}</li>
          ))}
        </ul>
      </Cartao>
    </section>
  );
}
