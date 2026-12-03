"use client";
import { useCallback, useEffect, useState } from "react";
import type { Progresso } from "@/types/progress";
import type { Missao } from "@/types/mission";
import { medalhas } from "./content";

export const CHAVE = "aventura-python:progresso:v1";

export const PROGRESSO_INICIAL: Progresso = {
  missoesConcluidas: [], xpTotal: 0, medalhas: [], moedas: 0, chaves: 0, pocoes: 0, ultimaMissaoId: null, atualizadoEm: "",
};

export function lerProgresso(): Progresso {
  try {
    const bruto = window.localStorage.getItem(CHAVE);
    return bruto ? { ...PROGRESSO_INICIAL, ...JSON.parse(bruto) } : PROGRESSO_INICIAL;
  } catch {
    return PROGRESSO_INICIAL;
  }
}

export function gravarProgresso(p: Progresso) {
  try { window.localStorage.setItem(CHAVE, JSON.stringify(p)); } catch { /* armazenamento indisponível: segue sem salvar */ }
}

/** Função pura: não concede XP duas vezes pela mesma missão. */
export function concluirMissao(p: Progresso, m: Missao) {
  if (p.missoesConcluidas.includes(m.id)) return { progresso: p, novasMedalhas: [] as string[], jaConcluida: true };
  const concluidas = [...p.missoesConcluidas, m.id];
  const novas = medalhas.filter((md) => !p.medalhas.includes(md.id) && md.criterio.ids.every((id) => concluidas.includes(id))).map((md) => md.id);
  return {
    progresso: { ...p, missoesConcluidas: concluidas, xpTotal: p.xpTotal + m.xp, medalhas: [...p.medalhas, ...novas], ultimaMissaoId: m.id, atualizadoEm: new Date().toISOString() },
    novasMedalhas: novas,
    jaConcluida: false,
  };
}

export function useProgresso() {
  const [progresso, setProgresso] = useState<Progresso>(PROGRESSO_INICIAL);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    setProgresso(lerProgresso());
    setPronto(true);
    const aoMudar = (e: StorageEvent) => { if (e.key === CHAVE) setProgresso(lerProgresso()); };
    window.addEventListener("storage", aoMudar);
    return () => window.removeEventListener("storage", aoMudar);
  }, []);

  const concluir = useCallback((m: Missao) => {
    const r = concluirMissao(lerProgresso(), m);
    gravarProgresso(r.progresso);
    setProgresso(r.progresso);
    return r;
  }, []);

  const acessar = useCallback((id: string) => {
    const atual = lerProgresso();
  
    if (atual.ultimaMissaoId === id) {
      return;
    }
  
    const novo = {
      ...atual,
      ultimaMissaoId: id,
      atualizadoEm: new Date().toISOString()
    };
  
    gravarProgresso(novo);
    setProgresso(novo);
  }, []);

  return { progresso, pronto, concluir, acessar };
}
