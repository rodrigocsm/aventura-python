import mundosJson from "@/content-data/mundos.json";
import ilha from "@/content-data/ilha-dos-comandos.json";
import guilda from "@/content-data/guilda-dos-inventores.json";
import academia from "@/content-data/academia-dos-criadores.json";
import medalhasJson from "@/content-data/medalhas.json";

import type { Mundo } from "@/types/world";
import type { Missao } from "@/types/mission";
import type { Medalha } from "@/types/medal";

export const mundos = mundosJson as Mundo[];

const missoesPorMundo: Record<string, Missao[]> = {
  "ilha-dos-comandos": ilha as Missao[],
  "guilda-dos-inventores": guilda as Missao[],
  "academia-dos-criadores": academia as Missao[]
};

export const todasMissoes: Missao[] = mundos.flatMap(
  (mundo) => missoesPorMundo[mundo.id] ?? []
);

export const medalhas = medalhasJson as Medalha[];

export function getMundo(id: string): Mundo | undefined {
  return mundos.find((mundo) => mundo.id === id);
}

export function getMissoesDoMundo(
  mundoId: string
): Missao[] {
  return missoesPorMundo[mundoId] ?? [];
}

export function getMissao(id: string): Missao | undefined {
  return todasMissoes.find((missao) => missao.id === id);
}

export function getMedalha(
  id: string
): Medalha | undefined {
  return medalhas.find((medalha) => medalha.id === id);
}
