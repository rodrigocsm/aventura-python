import type {
  Missao,
  ProvaMissao,
  StatusMissao,
  Validacao
} from "@/types/mission";
import type { Mundo } from "@/types/world";
import type { Progresso } from "@/types/progress";
import type { EstruturaCodigo, ResultadoExecucao, ResultadoProva } from "@/types/execution";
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

function mensagemAcesso(acesso: string): string {
  if (acesso.includes("[")) return "Pista: use os colchetes para buscar o valor certo dentro da lista ou do dicionário.";
  if (acesso.includes(".")) return "Pista: use o ponto para acessar o que está guardado dentro do objeto.";
  return "Pista: busque o valor certo dentro da estrutura.";
}

function conferirEstrutura(v: Validacao, estrutura: EstruturaCodigo | undefined): ResultadoValidacao | null {
  const esperado = v.estrutura;
  if (!esperado) return null;
  if (!estrutura) {
    return { ok: false, mensagem: "Pista: não consegui analisar a estrutura do código. Tente executar de novo." };
  }
  for (const nome of esperado.chamadas ?? []) {
    if (!estrutura.chamadas.includes(nome)) {
      return { ok: false, mensagem: `Pista: esta missão precisa chamar ${nome}().` };
    }
  }
  for (const acesso of esperado.acessos ?? []) {
    if (!estrutura.acessos.includes(acesso)) {
      return { ok: false, mensagem: mensagemAcesso(acesso) };
    }
  }
  for (const operacao of esperado.operacoes ?? []) {
    if (!estrutura.operacoes.includes(operacao)) {
      return { ok: false, mensagem: `Pista: esta missão precisa fazer a conta ${operacao} dentro do código.` };
    }
  }
  for (const comparacao of esperado.comparacoes ?? []) {
    const achou = estrutura.comparacoes.some(
      (c) =>
        c.esquerda === comparacao.esquerda &&
        c.operador === comparacao.operador &&
        c.direita === comparacao.direita
    );
    if (!achou) {
      return {
        ok: false,
        mensagem: `Pista: compare ${comparacao.esquerda} com ${comparacao.direita} usando ${comparacao.operador}.`,
      };
    }
  }
  for (const laco of esperado.lacos ?? []) {
    const achou = estrutura.lacos.some((l) => {
      if (l.tipo !== laco.tipo) return false;
      if (laco.repeticoes !== undefined && l.repeticoes !== laco.repeticoes) return false;
      if (laco.condicaoContem && !(l.texto ?? "").includes(laco.condicaoContem)) return false;
      return true;
    });
    if (!achou) {
      if (laco.repeticoes !== undefined) {
        return { ok: false, mensagem: `Pista: use um laço ${laco.tipo} que repita ${laco.repeticoes} vezes.` };
      }
      if (laco.condicaoContem) {
        return { ok: false, mensagem: `Pista: use um laço ${laco.tipo} que olhe ${laco.condicaoContem} na condição.` };
      }
      return { ok: false, mensagem: `Pista: use um laço ${laco.tipo} para repetir o que precisa.` };
    }
  }
  for (const atribuicao of esperado.atribuicoes ?? []) {
    const achou = estrutura.atribuicoes.some((a) => {
      if (a.nome !== atribuicao.nome) return false;
      if (atribuicao.valor !== undefined && a.valor !== atribuicao.valor) return false;
      if (atribuicao.valorContem && !a.valor.includes(atribuicao.valorContem)) return false;
      return true;
    });
    if (!achou) {
      if (atribuicao.valorContem) {
        return { ok: false, mensagem: `Pista: dentro do laço, mude ${atribuicao.nome} usando o próprio valor dela.` };
      }
      return { ok: false, mensagem: `Pista: confira o valor guardado em "${atribuicao.nome}".` };
    }
  }
  for (const impresso of esperado.prints ?? []) {
    if (!estrutura.prints.includes(impresso)) {
      return { ok: false, mensagem: "Pista: coloque o valor pedido dentro do print()." };
    }
  }
  for (const impresso of esperado.printsNoIf ?? []) {
    if (!estrutura.printsNoIf.includes(impresso)) {
      return { ok: false, mensagem: "Pista: coloque o print() dentro do if para ele só aparecer quando a condição for verdadeira." };
    }
  }
  for (const impresso of esperado.printsNoLaco ?? []) {
    if (!estrutura.printsNoLaco.includes(impresso)) {
      return { ok: false, mensagem: "Pista: coloque o print() dentro do laço para a mensagem se repetir." };
    }
  }
  return null;
}

function conferirProvas(provas: ProvaMissao[] | undefined, resultados: ResultadoProva[] | undefined): ResultadoValidacao | null {
  if (!provas?.length) return null;
  if (!resultados || resultados.length !== provas.length) {
    return { ok: false, mensagem: "Pista: não consegui testar seu código agora. Tente executar de novo." };
  }
  for (let i = 0; i < provas.length; i++) {
    const prova = provas[i];
    const resultado = resultados[i];
    const saidaOk =
      prova.saidaEsperada === null ||
      resultado.saida.trim() === prova.saidaEsperada.trim();
    if (!resultado.ok || !saidaOk) {
      return {
        ok: false,
        mensagem: prova.mensagem ?? "Quase! Testei seu código com outro valor e algo não funcionou como esperado.",
      };
    }
  }
  return null;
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
  const problemaEstrutura = conferirEstrutura(v, r.estrutura);
  if (problemaEstrutura) return problemaEstrutura;
  const problemaProva = conferirProvas(v.provas, r.provas);
  if (problemaProva) return problemaProva;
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
