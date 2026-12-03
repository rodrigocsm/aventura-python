import { Botao } from "@/components/ui/botao";
import { Cartao } from "@/components/ui/cartao";
import { Etiqueta } from "@/components/ui/etiqueta";
import { Pixel } from "@/components/ui/pixel";
import { getMissao } from "@/lib/content";

export function PrimeiraMissao() {
  const m = getMissao("1")!;
  return (
    <Cartao aria-labelledby="titulo-primeira" className="relative mx-auto mb-8 max-w-3xl animate-brilho border-folha bg-[#eafff2] px-6 pb-6 pt-8 shadow-[0_6px_0_#1c8a50] motion-reduce:animate-none">
      <span className="absolute -top-4 left-5 -rotate-3 rounded-full bg-coral px-4 py-1 font-black text-white">Comece aqui</span>
      <Etiqueta>Primeira missão disponível</Etiqueta>
      <h2 id="titulo-primeira" className="my-2 text-3xl font-black">🗣️ {m.titulo}</h2>
      <p className="mb-1">O explorador precisa fazer a ilha falar.</p>
      <p className="mb-4"><b>Conceito:</b> {m.conceito}</p>
      <Botao href={`/missao/${m.id}`} variante="verde" tamanho="grande">Começar missão</Botao>
      <div className="mt-4 flex items-center gap-3 font-bold">
        <Pixel className="h-12 w-12 shrink-0" /> <span>Vamos começar pela primeira missão!</span>
      </div>
    </Cartao>
  );
}
