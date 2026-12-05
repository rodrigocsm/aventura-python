# Decisões do projeto

## Produto

- Curso interativo de Python para crianças a partir de 10 anos.
- Narrativa de aventura, missões, editor, terminal, XP e medalhas.
- Linguagem simples, curta, positiva e adequada para a idade.
- Erros são pistas, nunca falhas.

## Stack

- Next.js 14.2 com App Router.
- React 18.3.
- TypeScript estrito.
- Tailwind CSS.
- MDX com `next-mdx-remote`, renderizado no servidor.
- Pyodide 0.26.4 para executar Python no navegador.
- `localStorage` para progresso local.

## Python

- O Pyodide é servido localmente a partir de `public/pyodide/`.
- Os arquivos são copiados de `node_modules/pyodide` por `scripts/copiar-pyodide.mjs`.
- Não há CDN.
- A execução ocorre na thread principal, sem timeout.
- `input()` é suportado pelo `prompt()` do navegador; a última linha escrita vira a pergunta. A resposta é ecoada no terminal e cancelar gera `EOFError` com uma pista amigável. Não há campo de entrada integrado ao terminal.
- `pygame` e `turtle` não funcionam no navegador.
- A evolução recomendada é mover a execução para um Web Worker com tempo limite e interrupção.

## Fontes de verdade

- O MDX ensina e convida.
- O JSON decide, valida e recompensa.
- Metadados, XP, status, progressão e validação pertencem ao JSON.
- O frontmatter do MDX não é usado; não duplique dados do JSON nele.

## Validação

- A implementação fica em `src/lib/missions.ts`.
- A validação atual é baseada no código e na saída do terminal.
- Uma missão só pode ser publicada quando o `<ObjetivoDaMissao>` descreve algo que `validarMissao()` consegue verificar.
- Missão com validação apenas de “executa sem erro” não deve ser publicada.
- Mensagens de validação são pistas amigáveis, nunca a resposta completa.
- Em missões com `input()`, prefira `deveConter` e `variaveisEsperadas`; a saída exata depende do que a criança digitar.

## Layout da missão

- Layout "Aprender | Praticar": conceito ao lado do editor no desktop; no mobile, a ordem é carta, conceito, aviso, objetivo, editor, Executar, terminal, resultado e painel.
- O split `topo`/`guia` e o `<details>` "Guia da missão" acabaram. O MDX é separado por componente no servidor.
- Passo a passo (após erro) e medalha com desafio (após conclusão) formam um painel no topo da coluna esquerda. O editor não muda de lugar.
- Com painel, o grid usa `lg:grid-rows-[auto_1fr]` e `gap` de 16px: a linha do painel fica na altura dos cards e a altura extra do editor/terminal vai para a segunda linha. Assim, um terminal longo não abre espaço entre o painel e a Carta.
- `AjudaContext` e `ConclusaoContext` foram removidos; o cliente da missão decide o que mostrar.
- O conteúdo da missão aparece no primeiro render (sem gate de página inteira). `pronto` só decide o cartão de missão bloqueada.
- O painel dinâmico é anunciado com `role="status"`. No mobile, depois de uma tentativa reprovada, a página rola até o painel (passo a passo); no desktop, até o terminal.
- O container da missão é mais largo que o resto do site: `max-w-5xl` (984px de conteúdo) com `min-[1200px]:-mx-16`, chegando a 1112px. O header é opaco.

## Dica do Pixel

- O `<DicaDoPixel>` da missão é extraído do MDX no servidor e vira o balão do robô flutuante (`PixelFlutuante`), fixo no canto inferior direito. Ele não aparece na coluna "Aprender".
- O campo `dica` do JSON é fallback, usado quando a missão não tem `<DicaDoPixel>` ou quando o miolo é `[PLACEHOLDER]`. O modal de dica foi removido.
- Na Ajuda, o `<DicaDoPixel>` continua como caixa estática.

## Progressão

- IDs globais: 1–8 Ilha, 9–16 Guilda, 17–24 Academia.
- Desbloqueio sequencial dentro de cada mundo.
- XP não é concedido duas vezes pela mesma missão.
- Medalhas são concedidas quando todos os IDs do critério estão concluídos.
- Moedas, chaves e poções existem no estado, mas ainda não têm regras de ganho ou gasto.
- O progresso é local ao navegador; não há sincronização entre dispositivos.

## Escopo do MVP

- Sem login, backend, banco de dados ou Supabase sem pedido explícito.
- Sem bibliotecas novas sem necessidade clara.
- Sem comandos destrutivos sem confirmação.
