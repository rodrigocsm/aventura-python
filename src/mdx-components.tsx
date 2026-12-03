import type { MDXComponents } from "mdx/types";
import { CartaDoMestre } from "@/components/conteudo/carta-do-mestre";
import { ObjetivoDaMissao } from "@/components/conteudo/objetivo-da-missao";
import { CaixaDeConceito } from "@/components/conteudo/caixa-de-conceito";
import { DicaDoPixel } from "@/components/conteudo/dica-do-pixel";
import { DesafioDoExplorador } from "@/components/conteudo/desafio-do-explorador";
import { AvisoImportante } from "@/components/conteudo/aviso-importante";
import { MedalhaConquistada } from "@/components/conteudo/medalha-conquistada";
import { PassoAPasso } from "@/components/conteudo/passo-a-passo";

export const componentesMdx: MDXComponents = {
  CartaDoMestre,
  ObjetivoDaMissao,
  CaixaDeConceito,
  PassoAPasso,
  DicaDoPixel,
  DesafioDoExplorador,
  AvisoImportante,
  MedalhaConquistada,
  h1: (p) => <h1 className="mb-3 text-3xl font-black text-ink" {...p} />,
  h2: (p) => <h2 className="mb-2 mt-4 text-2xl font-black text-ink" {...p} />,
  p: (p) => <p className="mb-3" {...p} />,
  ul: (p) => <ul className="mb-3 list-disc pl-6" {...p} />,
  code: (p) => <code className="rounded bg-ink/10 px-1 font-mono text-[0.95em]" {...p} />,
  pre: (p) => <pre className="my-3 overflow-x-auto rounded-2xl border-[3px] border-ink bg-[#1e2447] p-4 font-mono text-[#e8ecff] [&_code]:bg-transparent [&_code]:p-0" {...p} />,
};

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return { ...componentesMdx, ...components };
}
