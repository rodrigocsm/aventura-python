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

const BLOCO_DICA = /<DicaDoPixel(?:\s[^>]*)?>([\s\S]*?)<\/DicaDoPixel\s*>/;
const BLOCO_DICA_GLOBAL = /<DicaDoPixel(?:\s[^>]*)?>[\s\S]*?<\/DicaDoPixel\s*>/g;

/** Remove recuo comum das linhas, para o Markdown não virar bloco de código. */
function removerRecuo(texto: string): string {
  const linhas = texto.split("\n");
  const recuos = linhas.filter((l) => l.trim()).map((l) => l.match(/^[ \t]*/)![0].length);
  const comum = recuos.length ? Math.min(...recuos) : 0;
  return linhas.map((l) => l.slice(comum)).join("\n");
}

/**
 * Tira da fonte todos os blocos `<DicaDoPixel>` (a tag pode ter atributos).
 * Só o miolo do primeiro vira o balão do robô; os demais são removidos da página.
 * Miolo vazio ou começando com `[PLACEHOLDER` vira null (cai no fallback `dica` do JSON).
 */
function separarDica(fonte: string): { fonte: string; dica: string | null } {
  const achado = fonte.match(BLOCO_DICA);
  if (!achado) return { fonte, dica: null };
  const miolo = removerRecuo(achado[1]).trim();
  return {
    fonte: fonte.replace(BLOCO_DICA_GLOBAL, ""),
    dica: miolo.startsWith("[PLACEHOLDER") ? null : miolo || null,
  };
}

/** Compila só o miolo da dica; devolve null se falhar. */
async function compilarDica(miolo: string): Promise<ReactNode | null> {
  try {
    const { content } = await compileMDX({ source: miolo, components: componentesMdx, options: { parseFrontmatter: false } });
    return content;
  } catch (erro) {
    console.error("Erro ao renderizar a dica do Pixel", erro);
    return null;
  }
}

export async function renderizarMissao(m: Missao): Promise<{ topo: ReactNode; guia: ReactNode; dica: ReactNode }> {
  const { fonte, dica: miolo } = separarDica(await lerFonte(m.caminhoMdx));
  // O bloco sai da fonte antes da divisão: não cai em `topo` nem em `guia`.
  const { topo, guia } = dividirMissao(fonte);
  const dica = (miolo ? await compilarDica(miolo) : null) ?? <p>{m.dica}</p>;
  // O título "# ..." dos placeholders repetiria o título da página.
  const topoLimpo = topo.replace(/^# .*$/m, "");
  return {
    topo: topoLimpo.replace(/---[\s\S]*?---/, "").trim() ? await compilar(topoLimpo) : null,
    guia: guia.trim() ? await compilar(guia) : null,
    dica,
  };
}

export const renderizarMundo = (id: string) => renderizarMdx(`@/content/mundos/${id}/index.mdx`);
