"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Botao } from "@/components/ui/botao";
import { Cartao } from "@/components/ui/cartao";
import { BarraMissao } from "@/components/missao/barra-missao";
import { PixelFlutuante } from "@/components/missao/pixel-flutuante";
import { BotaoExecutar } from "@/components/missao/botao-executar";
import { ConteudoMissao } from "@/components/missao/conteudo-missao";
import { EditorCodigo } from "@/components/missao/editor-codigo";
import { ResultadoMissao } from "@/components/missao/resultado-missao";
import { Terminal } from "@/components/missao/terminal";
import { ConclusaoContext } from "@/components/conteudo/medalha-conquistada";
import { AjudaContext } from "@/components/conteudo/ajuda-context";
import { getMedalha, getMundo } from "@/lib/content";
import { statusEfetivo, validarMissao } from "@/lib/missions";
import { useProgresso } from "@/lib/progress";
import { executarPython, carregarPyodide } from "@/lib/python-runner";
import type { EstadoExecucao } from "@/types/execution";
import type { Missao } from "@/types/mission";
import type { Medalha } from "@/types/medal";

type Resultado = { ok: boolean; mensagem: string; xpGanho: number; medalhasConquistadas: Medalha[] };

type Props = { missao: Missao; topo: ReactNode; guia: ReactNode; dica: ReactNode };

export function MissaoClient({ missao, topo, guia, dica }: Props) {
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
  const mostrarGuia = tentativaFalhou && status !== "concluida";

  useEffect(() => { if (pronto && liberada) acessar(missao.id); }, [pronto, liberada, missao.id, acessar]);
  // Começa a baixar o Pyodide em segundo plano para a primeira execução ser mais rápida.
  useEffect(() => { if (liberada) carregarPyodide().catch(() => { }); }, [liberada]);

  async function executar() {
    if (estado !== "ocioso") return; // evita execuções repetidas
    setResultado(null); setSaida(""); setErro(null); setTentativaFalhou(false);
    setEstado("carregando");
    const pyodide = await carregarPyodide().catch(() => null);
    if (!pyodide) {
      setErro("Não consegui acordar o Python. Recarregue a página e tente de novo!");
      setEstado("ocioso");
      return;
    }
    setEstado("executando");
    const r = await executarPython(codigo);
    setSaida(r.saida);
    setErro(r.erro);

    // Missão já concluída: o Desafio do Explorador é exploração livre.
    // Roda o código e mostra o terminal, mas não valida nem reprova.
    if (status === "concluida") {
      setResultado(null);
      setTentativaFalhou(false);
      setEstado("ocioso");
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

  return (
    <ConclusaoContext.Provider value={status === "concluida"}>
      <BarraMissao missao={missao} />

      {topo && <ConteudoMissao variante="topo">{topo}</ConteudoMissao>}

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <EditorCodigo
          valor={codigo}
          aoMudar={setCodigo}
          desabilitado={estado !== "ocioso"}
        />

        <div className="lg:sticky lg:top-24 lg:self-start">
          <Terminal saida={saida} erro={erro} estado={estado} />
          <BotaoExecutar estado={estado} aoClicar={executar} />

          {resultado && (
            <ResultadoMissao
              {...resultado}
              missao={missao}
              proximaId={missao.proximaMissaoId}
            />
          )}
        </div>
      </div>

      <AjudaContext.Provider value={mostrarGuia}>
        {guia && <ConteudoMissao variante="guia">{guia}</ConteudoMissao>}
      </AjudaContext.Provider>

      <div className="mt-6 pb-24">
        <Botao href={`/mundo/${mundo.id}`} variante="secundario">
          Voltar à {mundo.nome}
        </Botao>
      </div>

      <PixelFlutuante>{dica}</PixelFlutuante>
    </ConclusaoContext.Provider>
  );
}
