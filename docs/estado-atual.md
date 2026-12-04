# Estado atual do conteúdo

Atualizado em: 2026-12-03.

## Missões

- 24 missões cadastradas: 8 na Ilha, 8 na Guilda e 8 na Academia.
- Ilha 1–8: conteúdo completo.
- Guilda 1 e Academia 1: placeholders.
- 14 MDX ainda não existem: Guilda 2–8 e Academia 2–8.
- Missões sem MDX mostram o aviso de reserva.

## Dicas

- Ilha 1–8 têm dica real.
- As 16 missões da Guilda e da Academia ainda usam “A dica desta missão será adicionada em breve.”

## Validação

- `validarMissao()` confere execução, tokens (`deveConter`), `print`, variáveis (`variaveisEsperadas`) e saída (`saidaEsperada`).
- Ilha 1–8 têm validação além de `deveExecutarSemErro`: variáveis, tokens e/ou saída exata.
- Guilda e Academia ainda têm validação só de “executa sem erro” e estão fora do ar.
- A missão 4 deixou de usar `input()`; o conceito agora é `if`.

## Frontmatter

- O frontmatter duplicado foi removido dos 10 MDX de missão.
- O JSON é a fonte de verdade; novas missões não devem adicionar frontmatter.
- Os títulos H1 duplicados também foram removidos dos MDX que os tinham.

## Limitações conhecidas

- `input()` usa o `prompt()` do navegador, não um campo dentro do terminal. Muitos diálogos seguidos podem ser bloqueados pelo navegador.
- As mensagens de validação mencionam “a ilha” mesmo em outros mundos.
- `ultimaMissaoId` é gravado, mas não participa do desbloqueio.
- `<MedalhaConquistada>` aparece pelo status da missão, não pela medalha real.

## Experiência de execução

- O `<PassoAPasso>` aparece depois de qualquer tentativa reprovada, inclusive quando o Python termina com erro. O erro continua no terminal.
- Missões concluídas não validam o código ao executar: o desafio extra roda livremente, só com o terminal.
- Ilha 2 tem `<MedalhaConquistada>` para “Guardião das Variáveis”.
- A missão 4 exige `if` e `else` na validação.
- A missão 3 pede apenas o número no terminal, com justificativa na narrativa do cofre.
- `input()` abre o `prompt()` do navegador com a última linha escrita como pergunta. A resposta é ecoada no terminal; cancelar gera `EOFError` com uma pista amigável.

## Dica do Pixel

- O `<DicaDoPixel>` das missões vira o balão do robô flutuante (canto inferior direito); não aparece mais no Guia da missão.
- O campo `dica` do JSON é só fallback. O botão e o modal de dica foram removidos da missão.
- `BotaoDica` e `ModalFeedback` foram apagados; `src/components/ui/modal.tsx` continua em uso no mapa.
- A Ajuda mantém a caixa estática.

## Verificação

- `npm install` executado com sucesso.
- `npm run typecheck` passou.
- `npm run build` passou e gerou as 34 páginas.
- Robô flutuante da Dica do Pixel: `typecheck` e `build` passaram. Falta o teste manual de layout em 375px, 768px e 1024px e do teclado (`Esc` e clique fora).
- As 8 soluções da Ilha passaram no Pyodide local. `input()` foi testado com resposta e com cancelamento.

## Próximos passos

1. Completar os MDX da Guilda e da Academia.
2. Criar dicas e validações reais para Guilda e Academia.
3. Preferir `deveConter` e `variaveisEsperadas` em missões com `input()`; a saída exata depende do que a criança digitar.
4. Revisar as mensagens de validação para não mencionarem “a ilha” fora da Ilha.
