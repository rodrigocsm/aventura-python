import { Botao } from "@/components/ui/botao";
import { Cartao } from "@/components/ui/cartao";
import type { Missao } from "@/types/mission";
import type { Medalha } from "@/types/medal";

type Props = {
  ok: boolean;
  mensagem: string;
  missao: Missao;
  xpGanho: number;
  medalhasConquistadas: Medalha[];
  proximaId: string | null;
};

export function ResultadoMissao({
  ok,
  mensagem,
  missao,
  xpGanho,
  medalhasConquistadas,
  proximaId
}: Props) {
  if (!ok) {
    return (
      <Cartao role="status" className="mt-4 border-sol bg-sol/20">
        <p className="font-bold">🔍 {mensagem}</p>
        <p className="text-sm">
          Erros são pistas. Tente de novo!
        </p>
      </Cartao>
    );
  }

  return (
    <Cartao role="status" className="mt-4 border-folha bg-[#eafff2]">
      <p className="text-xl font-black">🎉 Missão concluída!</p>

      <p>
        {xpGanho > 0
          ? `Você ganhou ${xpGanho} XP.`
          : "Você já tinha concluído esta missão."}
      </p>

      {medalhasConquistadas.length > 0 && (
        <div className="mt-2">
          <p className="font-bold">
            🏅 Nova medalha conquistada!
          </p>

          <ul className="mt-1 flex flex-wrap gap-2">
            {medalhasConquistadas.map((medalha) => (
              <li
                key={medalha.id}
                className="rounded-full bg-white px-3 py-1 font-bold"
              >
                {medalha.icone} {medalha.nome}
              </li>
            ))}
          </ul>
        </div>
      )}

      {!proximaId && (
        <p className="mt-2 font-bold">
          🏁 Você completou todas as missões deste mundo!
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {proximaId && (
          <Botao href={`/missao/${proximaId}`}>
            Próxima missão
          </Botao>
        )}

        <Botao
          href={`/mundo/${missao.mundoId}`}
          variante="secundario"
        >
          Voltar ao mundo
        </Botao>
      </div>
    </Cartao>
  );
}