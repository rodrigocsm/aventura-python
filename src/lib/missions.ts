import type { Missao, StatusMissao } from "@/types/mission";
import type { Mundo } from "@/types/world";
import type { Progresso } from "@/types/progress";
import type { ResultadoExecucao } from "@/types/execution";
import { getMissoesDoMundo } from "./content";

/** Regra de desbloqueio: sequencial dentro de um mundo já desbloqueado. */
export function statusEfetivo(m: Missao, mundo: Mundo, p: Progresso): StatusMissao {
  if (p.missoesConcluidas.includes(m.id)) return "concluida";
  if (mundo.status === "desbloqueado") {
    if (m.ordem === 1) return "disponivel";
    const missoes = getMissoesDoMundo(m.mundoId);
    const anterior = missoes.find(
      (item) => item.ordem === m.ordem - 1
    );
    if (anterior && p.missoesConcluidas.includes(anterior.id)) return "disponivel";
    return "bloqueada";
  }
  return m.status === "em-breve" ? "em-breve" : "bloqueada";
}

export type ResultadoValidacao = { ok: boolean; mensagem: string };

function escaparRegex(texto: string) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Compara valores simples; listas são comparadas item por item. */
function mesmoValor(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, i) => mesmoValor(item, b[i]));
  }
  return typeof a === typeof b && a === b;
}

export function validarMissao(m: Missao, codigo: string, r: ResultadoExecucao): ResultadoValidacao {
  const v = m.validacao;
  if (v.deveExecutarSemErro && !r.ok) return { ok: false, mensagem: r.erro ?? "Algo deu errado, mas é só uma pista!" };
  const sem = codigo.split("\n").filter((l) => !l.trim().startsWith("#")).join("\n");
  for (const token of v.deveConter ?? []) {
    if (!new RegExp(`\\b${escaparRegex(token)}\\b`).test(sem))
      return { ok: false, mensagem: `Pista: esta missão precisa usar ${token}.` };
  }
  if (v.deveConterPrint && !/\bprint\s*\(/.test(sem))
    return { ok: false, mensagem: "Pista: use print() e coloque a mensagem entre aspas para o terminal mostrar algo." };
  for (const [nome, esperado] of Object.entries(v.variaveisEsperadas ?? {})) {
    if (!r.variaveis || !(nome in r.variaveis))
      return { ok: false, mensagem: `Pista: crie a variável "${nome}" com o valor pedido.` };
    if (!mesmoValor(r.variaveis[nome], esperado))
      return { ok: false, mensagem: `Pista: confira o valor guardado em "${nome}".` };
  }
  if (v.saidaEsperada !== null) {
    if (r.saida.trim() !== v.saidaEsperada.trim()) {
      return { ok: false, mensagem: "Quase! O resultado no terminal é diferente do esperado. Confira com calma." };
    }
  }
  const exigeSaida = v.deveConterPrint === true || v.saidaEsperada !== null;
  if (exigeSaida && !r.saida.trim()) {
    return { ok: false, mensagem: "O terminal ainda está em silêncio. Faça o código mostrar algo!" };
  }
  return { ok: true, mensagem: "Funcionou!" };
}
