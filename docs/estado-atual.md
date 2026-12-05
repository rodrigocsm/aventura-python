# Estado atual do conteúdo

Atualizado em: 2026-12-04.

## Missões

- 24 missões cadastradas: 8 na Ilha, 8 na Guilda e 8 na Academia.
- Ilha 1–8, Guilda 9–16 e Academia 17–24: MDX completos, sem placeholders.
- Guilda e Academia continuam fora do ar: `mundos.json` e o `status` das missões não foram alterados. A liberação é uma decisão separada.
- Missões sem MDX mostram o aviso de reserva (não há mais nenhuma).

## Dicas

- As 24 missões têm dica real no JSON e `<DicaDoPixel>` coerente no MDX.

## Validação

- `validarMissao()` confere execução, tokens (`deveConter`), `print`, variáveis (`variaveisEsperadas`) e saída (`saidaEsperada`).
- Ilha 1–8 têm validação além de `deveExecutarSemErro`: variáveis, tokens e/ou saída exata.
- Guilda 9–16 e Academia 17–24 têm `deveConter` e `saidaEsperada` (e `variaveisEsperadas` nas missões 10, 15, 22 e 23). Conferido com as soluções de referência e com a função real `validarMissao()` (ver "Verificação").
- Dicionários, classes e objetos não podem ser lidos por `variaveisEsperadas`: nessas missões a validação usa `deveConter` e `saidaEsperada`.
- Missões que exigem usar um parâmetro ou uma etiqueta validam com dois casos: 11 mostra `mapa` e `bússola`, 17 cria `luna` e `teo`, 18 cria `monstro` e `sombra`.
- As mensagens de `validarMissao()` não mencionam mais “a ilha”.
- A missão 4 deixou de usar `input()`; o conceito agora é `if`.

## Frontmatter

- O frontmatter duplicado foi removido dos 10 MDX de missão.
- O JSON é a fonte de verdade; novas missões não devem adicionar frontmatter.
- Os títulos H1 duplicados também foram removidos dos MDX que os tinham.

## Limitações conhecidas

- `input()` usa o `prompt()` do navegador, não um campo dentro do terminal. Muitos diálogos seguidos podem ser bloqueados pelo navegador.
- A validação não prova que a função foi chamada nem que o erro aconteceu (por exemplo, missões 9 e 13): ela confere os tokens e a saída exata.
- `deveConter` usa `\b`: tokens que começam ou terminam com letra acentuada (como `árvore`) nunca casam. Use só tokens seguros.
- Missão 14: o arquivo só existe no sistema de arquivos virtual do Pyodide, enquanto a página está aberta.
- Missão 21: a “API” é um dicionário simulado; não há rede no navegador.
- Missão 22: `pygame` e `turtle` não rodam. O MDX ensina só a lógica em texto, e a `observacao` do JSON também não promete Canvas.
- `ultimaMissaoId` é gravado, mas não participa do desbloqueio.
- `<MedalhaConquistada>` aparece pelo status da missão, não pela medalha real.

## Experiência de execução

- O `<PassoAPasso>` aparece depois de qualquer tentativa reprovada, inclusive quando o Python termina com erro. O erro continua no terminal.
- Missões concluídas não validam o código ao executar: o desafio extra roda livremente, só com o terminal.
- Ilha 2 tem `<MedalhaConquistada>` para “Guardião das Variáveis”.
- A missão 4 exige `if` e `else` na validação.
- A missão 3 pede apenas o número no terminal, com justificativa na narrativa do cofre.
- `input()` abre o `prompt()` do navegador com a última linha escrita como pergunta. A resposta é ecoada no terminal; cancelar gera `EOFError` com uma pista amigável.

## Layout da missão

- Layout "Aprender | Praticar" implementado (ver `docs/decisoes.md`).
- O conteúdo aparece no primeiro render; `pronto` só decide o cartão de missão bloqueada. O estado de loading de página inteira foi removido.
- Sem painel, as duas colunas do desktop começam na mesma linha. Com painel, ele ocupa a primeira linha da esquerda e o grid usa `lg:grid-rows-[auto_1fr]` com gap de 16px, então a altura do editor/terminal não abre espaço antes da Carta.
- Depois de uma tentativa reprovada, o mobile rola até o painel (passo a passo) e o desktop até o terminal. O painel tem `role="status"` para leitores de tela.
- Largura do container: 984px de conteúdo (`max-w-5xl`) e 1112px a partir de 1200px (`-mx-16`).

## Dica do Pixel

- O `<DicaDoPixel>` das missões vira o balão do robô flutuante (canto inferior direito); não aparece mais na coluna "Aprender".
- O campo `dica` do JSON é só fallback. O botão e o modal de dica foram removidos da missão.
- `BotaoDica` e `ModalFeedback` foram apagados; `src/components/ui/modal.tsx` continua em uso no mapa.
- A Ajuda mantém a caixa estática.

## Verificação

- `npm install` executado com sucesso.
- `npm run typecheck` passou.
- `npm run build` passou e gerou as 34 páginas.
- Layout "Aprender | Praticar": medido no Chrome headless em 1440, 1024, 820 e 390px. Sem painel, as colunas do desktop começam na mesma linha; com painel (missão concluída), o painel fica no topo da esquerda e o conceito fecha.
- O HTML de produção já entrega a Carta do Mestre, o conceito e "Sua missão"; não existe mais o estado "Preparando a missão…".
- Depois de uma tentativa reprovada em 390px, a página rolou até o painel e ele ficou visível.
- Robô flutuante da Dica do Pixel: `typecheck` e `build` passaram. Falta o teste manual de layout em 375px, 768px e 1024px e do teclado (`Esc` e clique fora).
- Guilda e Academia: as 16 soluções de referência rodaram em Python 3.15.2 e foram aprovadas pela `validarMissao()` real (código compilado de `missions.ts`); os 16 códigos iniciais reprovam. Os 16 MDX compilam. `npm run typecheck` e `npm run build` passaram depois da alteração (34 páginas). Ainda não foram testadas no Pyodide nem no navegador.
- As 8 soluções da Ilha passaram no Pyodide local. `input()` foi testado com resposta e com cancelamento.

## Próximos passos

1. Testar as 16 missões novas no navegador (Pyodide) e liberar a Guilda e a Academia em `mundos.json`.
2. Revisar o texto das 16 missões com uma criança de 10 anos.
3. Preferir `deveConter` e `variaveisEsperadas` em missões com `input()`; a saída exata depende do que a criança digitar.
4. Decidir se a missão 22 terá uma camada visual (Canvas) em uma versão futura.
