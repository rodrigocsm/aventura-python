import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Botao } from "@/components/ui/botao";
import { CabecalhoMundo } from "@/components/mundo/cabecalho-mundo";
import { IlustracaoMundo } from "@/components/mundo/ilustracao-mundo";
import { ListaMissoes } from "@/components/mundo/lista-missoes";
import { getMundo, mundos } from "@/lib/content";
import { renderizarMundo } from "@/lib/mdx";

type Props = { params: { mundoId: string } };

export const generateStaticParams = () => mundos.map((m) => ({ mundoId: m.id }));
export const generateMetadata = ({ params }: Props): Metadata => ({ title: getMundo(params.mundoId)?.nome });

export default async function Mundo({ params }: Props) {
  const mundo = getMundo(params.mundoId);
  if (!mundo) notFound();
  const introducao = await renderizarMundo(mundo.id);
  return (
    <>
      <CabecalhoMundo mundo={mundo} />
      <IlustracaoMundo mundoId={mundo.id} />
      <div className="mb-6 text-lg">{introducao}</div>
      <ListaMissoes mundo={mundo} />
      <div className="mt-8 flex flex-wrap gap-3"><Botao href="/mapa" variante="secundario">Voltar ao mapa</Botao><Botao href="/progresso" variante="secundario">Ver progresso</Botao></div>
    </>
  );
}
