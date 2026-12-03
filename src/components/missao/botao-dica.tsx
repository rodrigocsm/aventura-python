import { Botao } from "@/components/ui/botao";

export function BotaoDica({ aoClicar }: { aoClicar: () => void }) {
  return <Botao variante="secundario" tamanho="pequeno" onClick={aoClicar}>💡 Ver dica</Botao>;
}
