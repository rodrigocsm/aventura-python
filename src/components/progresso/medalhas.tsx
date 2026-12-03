"use client";
import { Cartao } from "@/components/ui/cartao";
import { medalhas } from "@/lib/content";
import { useProgresso } from "@/lib/progress";

export function Medalhas() {
  const { progresso } = useProgresso();
  return (
    <section aria-labelledby="t-medalhas" className="mb-6">
      <h2 id="t-medalhas" className="mb-2 text-2xl font-black">Medalhas</h2>
      <Cartao>
        <ul className="flex list-none flex-wrap gap-3 p-0">
          {medalhas.map((m) => {
            const tem = progresso.medalhas.includes(m.id);
            return (
              <li key={m.id} className={`rounded-2xl border-[3px] border-ink px-4 py-2 font-bold ${tem ? "bg-white" : "border-dashed opacity-55 grayscale"}`}>
                <span aria-hidden="true">{m.icone}</span> {m.nome} <span className="text-sm">{tem ? "✅" : "🔒 bloqueada"}</span>
              </li>
            );
          })}
        </ul>
      </Cartao>
    </section>
  );
}
