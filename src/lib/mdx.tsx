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

const NOMES_BLOCOS = "CartaDoMestre|ObjetivoDaMissao|CaixaDeConceito|PassoAPasso|AvisoImportante|DesafioDoExplorador|MedalhaConquistada";
const BLOCO = new RegExp(`<(${NOMES_BLOCOS})(?:\\s[^>]*)?>[\\s\\S]*?<\\/\\1\\s*>`, "g");

type Blocos = Record<string, string[]>;

/** Separa os componentes do nível superior do MDX por nome; o que sobrar vai em `resto`. */
function separarBlocos(fonte: string): { blocos: Blocos; resto: string } {
  const blocos: Blocos = {};
  const resto = fonte.replace(BLOCO, (bloco, nome: string) => {
    (blocos[nome] ??= []).push(bloco);
    return "";
  });
  return { blocos, resto };
}

export type MissaoRenderizada = {
  carta: ReactNode;
  objetivo: ReactNode;
  conceitos: ReactNode;
  avisos: ReactNode;
  passo: ReactNode;
  desafio: ReactNode;
  medalha: ReactNode;
  extra: ReactNode;
  dica: ReactNode;
};

/**
 * Renderiza a missão no servidor, já separada em blocos para o layout "Aprender | Praticar":
 *  - carta, conceitos e avisos ficam na coluna "Aprender";
 *  - objetivo fica junto do editor;
 *  - passo, desafio e medalha formam o painel que o cliente mostra após erro ou conclusão;
 *  - extra recebe qualquer texto fora dos componentes (por exemplo, placeholders).
 * Cada nome pode aparecer mais de uma vez; os blocos do mesmo nome são compilados juntos.
 */
export async function renderizarMissao(m: Missao): Promise<MissaoRenderizada> {
  const { fonte, dica: miolo } = separarDica(await lerFonte(m.caminhoMdx));
  const { blocos, resto } = separarBlocos(fonte);
  const compilarBlocos = async (nome: string) => (blocos[nome] ? compilar(blocos[nome].join("\n\n")) : null);
  // O título "# ..." e o frontmatter dos placeholders repetiriam o título da página.
  const sobra = resto.replace(/^# .*$/m, "").replace(/---[\s\S]*?---/, "").trim();
  const dica = (miolo ? await compilarDica(miolo) : null) ?? <p>{m.dica}</p>;
  const [carta, objetivo, conceitos, avisos, passo, desafio, medalha, extra] = await Promise.all([
    compilarBlocos("CartaDoMestre"),
    compilarBlocos("ObjetivoDaMissao"),
    compilarBlocos("CaixaDeConceito"),
    compilarBlocos("AvisoImportante"),
    compilarBlocos("PassoAPasso"),
    compilarBlocos("DesafioDoExplorador"),
    compilarBlocos("MedalhaConquistada"),
    sobra ? compilar(sobra) : null,
  ]);
  return { carta, objetivo, conceitos, avisos, passo, desafio, medalha, extra, dica };
}

export const renderizarMundo = (id: string) => renderizarMdx(`@/content/mundos/${id}/index.mdx`);
