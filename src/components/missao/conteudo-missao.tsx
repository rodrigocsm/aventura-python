import type { ReactNode, Ref } from "react";

type Props = {
  /** Coluna "Aprender": carta, conceito e aviso. */
  aprender: ReactNode;
  /** Coluna "Praticar": objetivo, editor, terminal e resultado. */
  pratica: ReactNode;
  /** Painel após erro (passo a passo) ou conclusão (medalha e desafio). */
  painel?: ReactNode;
  /** Permite rolar até o painel no mobile depois de uma tentativa reprovada. */
  painelRef?: Ref<HTMLDivElement>;
};

/**
 * Layout da missão. A ordem do DOM é a ordem do mobile: aprender, praticar, painel.
 * No desktop, "Praticar" fica à direita (sticky em telas altas) e o painel vai para o topo da esquerda.
 * Sem painel, as duas colunas começam na mesma linha; com painel, ele ocupa a primeira linha da esquerda.
 */
export function LayoutMissao({ aprender, pratica, painel, painelRef }: Props) {
  return (
    <div className={`grid gap-y-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-x-6 ${painel ? "lg:grid-rows-[auto_1fr] lg:gap-y-4" : "lg:gap-y-0"}`}>
      <div className={`flex flex-col gap-4 text-lg lg:col-start-1 [&>*]:!my-0 ${painel ? "lg:row-start-2" : "lg:row-start-1"}`}>
        {aprender}
      </div>
      <div className={`lg:col-start-2 lg:row-start-1 lg:self-start lg:pb-24 lg:top-24 lg:[@media(min-height:800px)]:sticky ${painel ? "lg:row-span-2" : ""}`}>
        {pratica}
      </div>
      {painel && (
        <div ref={painelRef} className="flex flex-col gap-4 text-lg lg:col-start-1 lg:row-start-1 [&>*]:!my-0">
          {painel}
        </div>
      )}
    </div>
  );
}
