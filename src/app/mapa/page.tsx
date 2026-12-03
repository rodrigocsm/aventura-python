import type { Metadata } from "next";
import { Botao } from "@/components/ui/botao";
import { Pixel } from "@/components/ui/pixel";
import { BarraProgressoGeral } from "@/components/mapa/barra-progresso-geral";
import { MapaMundos } from "@/components/mapa/mapa-mundos";

export const metadata: Metadata = { title: "Mapa da aventura" };

export default function Mapa() {
  return (
    <>
      <div className="flex items-center gap-3"><Pixel className="h-[75px] w-[70px] shrink-0" /><h1 className="text-4xl font-black">Mapa da aventura</h1></div>
      <p>Pixel diz: escolha um mundo e vamos explorar juntos!</p>
      <MapaMundos />
      <div className="mt-8"><BarraProgressoGeral /></div>
      <div className="mt-5 flex flex-wrap gap-3"><Botao href="/" variante="secundario">Voltar ao início</Botao><Botao href="/progresso" variante="secundario">Ver progresso</Botao></div>
    </>
  );
}
