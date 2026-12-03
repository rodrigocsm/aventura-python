"use client";
import { Cartao } from "@/components/ui/cartao";
import { todasMissoes } from "@/lib/content";
import { useProgresso } from "@/lib/progress";

export function BarraProgressoGeral({ comXp = false }: { comXp?: boolean }) {
  const { progresso } = useProgresso();
  const total = todasMissoes.length;
  const feitas = progresso.missoesConcluidas.length;
  return (
    <Cartao>
      <p className="font-bold">{feitas} de {total} missões concluídas</p>
      <div role="progressbar" aria-label="Missões concluídas" aria-valuemin={0} aria-valuemax={total} aria-valuenow={feitas} className="my-2 h-5 overflow-hidden rounded-full bg-[#e3e9f5]">
        <div className="h-full min-w-[3%] rounded-full bg-gradient-to-r from-folha to-sol transition-all" style={{ width: `${(feitas / total) * 100}%` }} />
      </div>
      {comXp && <p className="text-3xl font-black">⭐ {progresso.xpTotal} XP</p>}
    </Cartao>
  );
}
