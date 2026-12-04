import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMissao, todasMissoes } from "@/lib/content";
import { renderizarMissao } from "@/lib/mdx";
import { MissaoClient } from "./missao-client";

type Props = { params: { missaoId: string } };

export const generateStaticParams = () => todasMissoes.map((m) => ({ missaoId: m.id }));
export const generateMetadata = ({ params }: Props): Metadata => {
  const m = getMissao(params.missaoId);
  return { title: m ? `Missão ${m.ordem} — ${m.titulo}` : "Missão não encontrada" };
};

export default async function Missao({ params }: Props) {
  const missao = getMissao(params.missaoId);
  if (!missao) notFound();
  const { topo, guia, dica } = await renderizarMissao(missao); // MDX renderizado no servidor
  return <MissaoClient missao={missao} topo={topo} guia={guia} dica={dica} />;
}
