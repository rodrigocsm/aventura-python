import type { ReactNode } from "react";
import fs from "node:fs/promises";
import path from "node:path";
import { compileMDX } from "next-mdx-remote/rsc";
import { componentesMdx } from "@/mdx-components";
import type { Missao } from "@/types/mission";

const RAIZ = path.join(process.cwd(), "src");
const resolver = (caminho: string) => path.join(RAIZ, caminho.replace(/^@\//, ""));

const RESERVA = "<AvisoImportante>\n\nEste conteúdo ainda está sendo preparado pelo Pixel.\n\n</AvisoImportante>";

async function lerFonte(caminho: string): Promise<string> {
  try {
    return await fs.readFile(resolver(caminho), "utf8");
  } catch {
    return RESERVA; // arquivo ainda não criado
  }
}

async function compilar(fonte: string): Promise<ReactNode> {
  try {
    const { content } = await compileMDX({ source: fonte, components: componentesMdx, options: { parseFrontmatter: true } });
    return content;
  } catch (erro) {
    console.error("Erro ao renderizar MDX", erro);
    const { content } = await compileMDX({ source: RESERVA, components: componentesMdx, options: { parseFrontmatter: true } });
    return content;
  }
}

/** Lê e renderiza (no servidor) um arquivo MDX; usa um aviso se o arquivo ainda não existir. */
export async function renderizarMdx(caminho: string): Promise<ReactNode> {
  return compilar(await lerFonte(caminho));
}

const MARCADOR_GUIA = "{/* guia */}";
const FIM_OBJETIVO = "</ObjetivoDaMissao>";

/**
 * Separa o MDX da missão em duas partes:
 *  - topo: história e objetivo (faixa compacta acima do editor);
 *  - guia: conceito, dica, desafio etc. (abaixo do editor).
 * Regra: o corte é o marcador `{/* guia *\/}`, se existir; senão, logo após `</ObjetivoDaMissao>`.
 * Sem nenhum dos dois, tudo vai para o guia.
 */
export function dividirMissao(fonte: string): { topo: string; guia: string } {
  const m = fonte.indexOf(MARCADOR_GUIA);
  if (m >= 0) return { topo: fonte.slice(0, m), guia: fonte.slice(m + MARCADOR_GUIA.length) };
  const f = fonte.indexOf(FIM_OBJETIVO);
  if (f >= 0) {
    const corte = f + FIM_OBJETIVO.length;
    return { topo: fonte.slice(0, corte), guia: fonte.slice(corte) };
  }
  return { topo: "", guia: fonte };
}

export async function renderizarMissao(m: Missao): Promise<{ topo: ReactNode; guia: ReactNode }> {
  const { topo, guia } = dividirMissao(await lerFonte(m.caminhoMdx));
  // O título "# ..." dos placeholders repetiria o título da página.
  const topoLimpo = topo.replace(/^# .*$/m, "");
  return {
    topo: topoLimpo.replace(/---[\s\S]*?---/, "").trim() ? await compilar(topoLimpo) : null,
    guia: guia.trim() ? await compilar(guia) : null,
  };
}

export const renderizarMundo = (id: string) => renderizarMdx(`@/content/mundos/${id}/index.mdx`);
