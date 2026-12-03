import { BarraProgressoGeral } from "@/components/mapa/barra-progresso-geral";

export function ProgressoGeral() {
  return (
    <section aria-labelledby="t-geral" className="mb-6">
      <h2 id="t-geral" className="mb-2 text-2xl font-black">Progresso geral</h2>
      <BarraProgressoGeral comXp />
    </section>
  );
}
