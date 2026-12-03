import type { Metadata } from "next";
import { Botao } from "@/components/ui/botao";
import { renderizarMdx } from "@/lib/mdx";

export const metadata: Metadata = { title: "Ajuda" };

export default async function Ajuda() {
  const [erros, comecar, faq] = await Promise.all(
    ["erros-sao-pistas", "como-comecar", "perguntas-frequentes"].map((n) => renderizarMdx(`@/content/ajuda/${n}.mdx`)),
  );
  return (
    <>
      <h1 className="mb-4 text-4xl font-black">Ajuda do Pixel</h1>
      {erros}
      {comecar}
      <div className="my-4">{faq}</div>
      <Botao href="/" variante="secundario">Voltar ao início</Botao>
    </>
  );
}
