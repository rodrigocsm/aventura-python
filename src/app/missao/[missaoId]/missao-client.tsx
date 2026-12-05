"use client";
import { useEffect, useRef, useState } from "react";
import { Botao } from "@/components/ui/botao";
import { Cartao } from "@/components/ui/cartao";
import { BarraMissao } from "@/components/missao/barra-missao";
import { PixelFlutuante } from "@/components/missao/pixel-flutuante";
import { BotaoExecutar } from "@/components/missao/botao-executar";
import { LayoutMissao } from "@/components/missao/conteudo-missao";
import { EditorCodigo } from "@/components/missao/editor-codigo";
import { ResultadoMissao } from "@/components/missao/resultado-missao";
import { Terminal } from "@/components/missao/terminal";
import type { MissaoRenderizada } from "@/lib/mdx";
import { getMedalha, getMundo } from "@/lib/content";
import { statusEfetivo, validarMissao } from "@/lib/missions";
import { useProgresso } from "@/lib/progress";
import { executarPython, carregarPyodide } from "@/lib/python-runner";
import type { EstadoExecucao } from "@/types/execution";
import type { Missao } from "@/types/mission";
import type { Medalha } from "@/types/medal";

type Resultado = { ok: boolean; mensagem: string; xpGanho: number; medalhasConquistadas: Medalha[] };

type Props = { missao: Missao; blocos: MissaoRenderizada };

export function MissaoClient({ missao, blocos }: Props) {
  const { carta, objetivo, conceitos, avisos, passo, desafio, medalha, extra, dica } = blocos;
  const mundo = getMundo(missao.mundoId)!;
  const { progresso, pronto, concluir, acessar } = useProgresso();
  const [codigo, setCodigo] = useState(missao.codigoInicial);
  const [estado, setEstado] = useState<EstadoExecucao>("ocioso");
  const [saida, setSaida] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [tentativaFalhou, setTentativaFalhou] = useState(false);

  const status = statusEfetivo(missao, mundo, progresso);
  const liberada = status === "disponivel" || status === "concluida";
  const concluida = status === "concluida";
  const mostrarPasso = tentativaFalhou && !concluida;
  const refTerminal = useRef<HTMLDivElement>(null);
  const refResultado = useRef<HTMLDivElement>(null);
  const refPainel = useRef<HTMLDivElement>(null);

  function rolarPara(el: HTMLElement | null, bloco: ScrollLogicalPosition) {
    requestAnimationFrame(() => {
      const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el?.scrollIntoView({ block: bloco, behavior: reduzir ? "auto" : "smooth" });
    });
  }

  /** Depois de executar, leva o terminal para a tela (só rola se ele estiver fora). */
  function mostrarTerminal() {
    rolarPara(refTerminal.current, "nearest");
  }

  /**
   * No mobile, o passo a passo fica abaixo do resultado. Depois de uma tentativa reprovada,
   * rola até o painel (ou o resultado) para a criança não perder a pista.
   * No desktop as colunas ficam lado a lado; o rolar até o terminal basta.
   */
  function mostrarResultado() {
    requestAnimationFrame(() => {
      if (window.matchMedia("(min-width: 1024px)").matches) {
        mostrarTerminal();
        return;
      }
      // O painel e o resultado só entram no DOM depois deste render.
      requestAnimationFrame(() => rolarPara(refPainel.current ?? refResultado.current ?? refTerminal.current, "start"));
    });
  }

  useEffect(() => { if (pronto && liberada) acessar(missao.id); }, [pronto, liberada, missao.id, acessar]);
  // Começa a baixar o Pyodide em segundo plano para a primeira execução ser mais rápida.
  useEffect(() => { if (liberada) carregarPyodide().catch(() => { }); }, [liberada]);

  async function executar() {
    if (!pronto || estado !== "ocioso") return; // espera o progresso e evita execuções repetidas
    setResultado(null); setSaida(""); setErro(null); setTentativaFalhou(false);
    setEstado("carregando");
    const pyodide = await carregarPyodide().catch(() => null);
    if (!pyodide) {
      setErro("Não consegui acordar o Python. Recarregue a página e tente de novo!");
      setEstado("ocioso");
      mostrarTerminal();
      return;
    }
    setEstado("executando");
    const r = await executarPython(codigo, {
      provas: concluida ? [] : missao.validacao.provas,
    });
    setSaida(r.saida);
    setErro(r.erro);

    // Missão já concluída: o Desafio do Explorador é exploração livre.
    // Roda o código e mostra o terminal, mas não valida nem reprova.
    if (status === "concluida") {
      setResultado(null);
      setTentativaFalhou(false);
      setEstado("ocioso");
      mostrarTerminal();
      return;
    }

    const v = validarMissao(missao, codigo, r);
    setTentativaFalhou(!v.ok);
    let xpGanho = 0, medalhasConquistadas: Medalha[] = [];
    if (v.ok) {
      const c = concluir(missao);
      xpGanho = c.jaConcluida ? 0 : missao.xp;
      medalhasConquistadas = c.novasMedalhas.flatMap((id) => getMedalha(id) ?? []);
    }
    // Erros do Python já aparecem no terminal: não repete a mesma mensagem no cartão.
    setResultado(!v.ok && r.erro ? null : { ok: v.ok, mensagem: v.mensagem, xpGanho, medalhasConquistadas });
    setEstado("ocioso");
    if (v.ok) mostrarTerminal();
    else mostrarResultado();
  }

  if (pronto && !liberada) {
    return (
      <Cartao className="mx-auto max-w-xl text-center">
        <BarraMissao missao={missao} />
        <p className="mb-4 text-lg">{status === "em-breve" ? "⏳ Esta missão chega em breve!" : "🔒 Conclua a missão anterior para abrir esta."}</p>
        <Botao href={`/mundo/${mundo.id}`} variante="secundario">Voltar à {mundo.nome}</Botao>
      </Cartao>
    );
  }

  const aprender = (
    <>
      {carta}
      {conceitos && (
        // Recolhido depois da conclusão; muda de chave para reabrir/fechar quando o status muda.
        <details key={concluida ? "concluida" : "aberta"} open={!concluida} className="group">
          <summary className="mb-2 cursor-pointer text-lg font-black">📖 Conceito da missão</summary>
          <div className="flex flex-col gap-4 [&>*]:!my-0">{conceitos}</div>
        </details>
      )}
      {avisos}
      {extra}
    </>
  );

  const pratica = (
    <>
      <div className="mb-4 [&>*]:!my-0">{objetivo}</div>
      <EditorCodigo valor={codigo} aoMudar={setCodigo} desabilitado={estado !== "ocioso"} />
      <div className="mt-4">
        <BotaoExecutar estado={estado} aoClicar={executar} />
      </div>
      <div ref={refTerminal} className="mt-4 scroll-mt-28">
        <Terminal saida={saida} erro={erro} estado={estado} />
      </div>
      {resultado && (
        <div ref={refResultado} className="scroll-mt-28">
          <ResultadoMissao {...resultado} missao={missao} proximaId={missao.proximaMissaoId} />
        </div>
      )}
    </>
  );

  const painel = mostrarPasso ? passo : concluida && (medalha || desafio) ? <>{medalha}{desafio}</> : null;

  return (
    <div className="min-[1200px]:-mx-16">
      <BarraMissao missao={missao} />
      <LayoutMissao aprender={aprender} pratica={pratica} painel={painel} painelRef={refPainel} />

      <div className="mt-6 pb-24">
        <Botao href={`/mundo/${mundo.id}`} variante="secundario">
          Voltar à {mundo.nome}
        </Botao>
      </div>

      <PixelFlutuante>{dica}</PixelFlutuante>
    </div>
  );
}
