import type { Metadata } from "next";
import { Botao } from "@/components/ui/botao";
import { ProgressoGeral } from "@/components/progresso/progresso-geral";
import { Medalhas } from "@/components/progresso/medalhas";
import { Inventario } from "@/components/progresso/inventario";

export const metadata: Metadata = { title: "Meu progresso" };

export default function Progresso() {
  return (
    <>
      <h1 className="mb-5 text-4xl font-black">Meu progresso</h1>
      <ProgressoGeral />
      <Medalhas />
      <Inventario />
      <div className="flex flex-wrap gap-3"><Botao href="/mapa" variante="secundario">Voltar ao mapa</Botao><Botao href="/" variante="secundario">Voltar ao início</Botao></div>
    </>
  );
}
