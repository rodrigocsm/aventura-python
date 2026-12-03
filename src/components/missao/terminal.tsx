import type { EstadoExecucao } from "@/types/execution";

type Props = { saida: string; erro: string | null; estado: EstadoExecucao };

export function Terminal({ saida, erro, estado }: Props) {
  return (
    <div className="mb-4 overflow-hidden rounded-2xl border-[3px] border-ink bg-[#0b1a14] font-mono text-[#7dffb0]">
      <div className="bg-[#0f1432] px-3 py-1.5 text-sm text-[#aab]">Terminal do explorador</div>
      <pre role="log" aria-live="polite" className="min-h-[96px] max-h-[320px] overflow-auto whitespace-pre-wrap p-4">
        {estado === "carregando" && "⏳ Acordando o Python… (na primeira vez demora um pouquinho)"}
        {estado === "executando" && "⚙️ Executando…"}
        {estado === "ocioso" && (
          <>
            {saida}
            {erro && <span className="mt-2 block text-[#ffd27d]">{erro}</span>}
            {!saida && !erro && <span className="text-[#7dffb0]/60">A saída do seu código vai aparecer aqui.</span>}
          </>
        )}
      </pre>
    </div>
  );
}
