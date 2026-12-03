import { Botao } from "@/components/ui/botao";
import type { EstadoExecucao } from "@/types/execution";

export function BotaoExecutar({ estado, aoClicar }: { estado: EstadoExecucao; aoClicar: () => void }) {
  const ocupado = estado !== "ocioso";
  return (
    <Botao variante="verde" tamanho="grande" type="button" disabled={ocupado} aria-busy={ocupado} onClick={aoClicar}>
      {estado === "carregando" ? "⏳ Carregando Python…" : estado === "executando" ? "⚙️ Executando…" : "▶ Executar"}
    </Botao>
  );
}
