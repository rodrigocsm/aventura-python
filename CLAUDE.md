# CLAUDE.md

## Projeto

**Aventura Python** é um curso interativo de Python para crianças a partir de 10 anos.

O produto usa narrativa de aventura, missões, editor de código, terminal, XP e medalhas. O público é iniciante: priorize linguagem simples, positiva, curta e adequada para uma criança.

> Estado atual do conteúdo e pendências: `docs/estado-atual.md`.
> Decisões de arquitetura e produto: `docs/decisoes.md`.

## Stack

- Next.js 14.2 com App Router
- React 18.3
- TypeScript estrito
- Tailwind CSS
- MDX com `next-mdx-remote`, renderizado no servidor
- Pyodide 0.26.4 para executar Python no navegador
- `localStorage` para progresso local

O Pyodide é servido localmente a partir de `public/pyodide/`. Os arquivos são copiados de `node_modules/pyodide` por `scripts/copiar-pyodide.mjs`, que roda em `predev` e `prebuild`. Não há CDN.

Não há login, backend ou banco de dados no MVP.

## Comandos

```bash
npm install
npm run dev        # desenvolvimento em http://localhost:3000
npm run build      # build de produção; cria .next
npm run start      # serve o build de produção em http://localhost:3000
npm run typecheck  # checagem de tipos
```

`npm run dev` e `npm run build` executam antes o script `node scripts/copiar-pyodide.mjs`, que gera `public/pyodide/`. Essa pasta está no `.gitignore` e não deve ser commitada.

O primeiro uso exige `npm install`. Depois disso, o Pyodide não depende de internet para carregar.

Após alterações relevantes, execute `npm run typecheck`. Para validar o build, execute `npm run build`.

## Estrutura

| Caminho | Função |
|---|---|
| `src/app/` | Páginas, rotas e componentes de página |
| `src/components/` | Componentes React organizados por área |
| `src/components/conteudo/` | Componentes usados dentro dos arquivos MDX |
| `src/content/` | MDX de ajuda, curso, recompensas e mundos |
| `src/content/ajuda/` | Textos usados pela página de Ajuda |
| `src/content/mundos/` | MDX de mundos e missões |
| `src/content-data/` | JSON de mundos, missões e medalhas |
| `src/lib/` | Lógica de conteúdo, progresso, validação, execução e MDX |
| `src/types/` | Tipos TypeScript |
| `scripts/` | Scripts de build, como a cópia do Pyodide |
| `public/pyodide/` | Runtime do Pyodide gerado por script; não versionado |
| `docs/` | Decisões (`decisoes.md`) e estado atual (`estado-atual.md`) |

## Divisão MDX x JSON

A regra central é:

```text
O MDX ensina e convida.
O JSON decide, valida e recompensa.
```

| Informação | Fonte |
|---|---|
| Narrativa, explicações, exemplos e desafio extra | MDX |
| Tarefa mínima da missão | MDX (`<ObjetivoDaMissao>`) |
| Texto do balão do Pixel na missão | MDX (miolo do `<DicaDoPixel>`) |
| Dica curta de reserva (fallback) | JSON (`dica`), usada só se a missão não tiver `<DicaDoPixel>` |
| Código inicial do editor | JSON (`codigoInicial`) |
| XP, ordem, status e próxima missão | JSON |
| Regra de aprovação | JSON (`validacao`) |
| Implementação da validação | `src/lib/missions.ts` |

Não coloque XP, status, regras de desbloqueio ou validação no MDX.
Não coloque narrativa longa no JSON.

O JSON é a fonte de verdade. O frontmatter do MDX é opcional e ignorado pela aplicação: não coloque `status`, `xp`, `medalha` ou `validacao` nele.

## Layout da missão

`renderizarMissao()` separa o MDX por componente (`carta`, `objetivo`, `conceitos`, `avisos`, `passo`, `desafio`, `medalha`, `extra`, `dica`). Não há mais split `topo`/`guia`, nem marcador `{/* guia */}`. O layout é "Aprender | Praticar" (`LayoutMissao`, em `src/components/missao/conteudo-missao.tsx`):

- Aprender (esquerda): `<CartaDoMestre>`, `<CaixaDeConceito>` (recolhível, aberto até a missão ser concluída) e `<AvisoImportante>`.
- Praticar (direita; sticky só em telas com altura mínima de 800px): `<ObjetivoDaMissao>` ("Sua missão"), editor, Executar, terminal e resultado.
- Painel dinâmico: `<PassoAPasso>` após tentativa reprovada; `<MedalhaConquistada>` e `<DesafioDoExplorador>` após a conclusão. Fica no topo da esquerda no desktop e abaixo do resultado no mobile. Sem painel, as duas colunas começam na mesma linha; com painel, ele ocupa a primeira linha da esquerda. Nesse caso o grid usa `lg:grid-rows-[auto_1fr]`: a linha do painel tem a altura dos cards e a sobra da coluna direita vai para a segunda linha, sem abrir espaço antes da Carta.
- O cliente decide o que mostrar; os componentes de conteúdo não usam mais contexto para se esconder.
- Texto solto fora dos componentes vai para `extra` (coluna "Aprender"). Use cada componente de nível superior no MDX e não aninhe nenhum componente reconhecido: o extrator é regex, então um componente dentro de outro é absorvido pelo bloco externo e renderiza no lugar errado.

## Componentes MDX

Os componentes disponíveis estão registrados em `src/mdx-components.tsx`:

- `<CartaDoMestre>`
- `<ObjetivoDaMissao>`
- `<CaixaDeConceito titulo="...">`
- `<PassoAPasso>`
- `<AvisoImportante>`
- `<DesafioDoExplorador>`
- `<DicaDoPixel>`
- `<MedalhaConquistada nome="...">`

Use esta ordem quando os elementos existirem:

```mdx
<CartaDoMestre>
Contexto da aventura.
</CartaDoMestre>

<ObjetivoDaMissao>
Tarefa mínima obrigatória.
</ObjetivoDaMissao>

<CaixaDeConceito titulo="Título curto">
Explicação do conceito.
</CaixaDeConceito>

<PassoAPasso>
Orientação em linguagem natural.
</PassoAPasso>

<AvisoImportante>
Um erro comum ou cuidado importante.
</AvisoImportante>

<DesafioDoExplorador>
Extra opcional.
</DesafioDoExplorador>

<DicaDoPixel>
Pista curta.
</DicaDoPixel>

<MedalhaConquistada nome="...">
Mensagem de conquista.
</MedalhaConquistada>
```

Não use títulos Markdown soltos (`#`, `##`, `###`), como `## Como fazer`, dentro do MDX de missão. Todo bloco deve usar um componente visual para manter o layout consistente.

## Papel de cada componente

### `<CartaDoMestre>`

Apresenta o contexto da missão.

- Deve ser curto.
- Deve conectar a história ao conceito.
- Não deve ensinar código nem revelar a solução.

### `<ObjetivoDaMissao>`

Define a tarefa mínima necessária para concluir a missão.

- Deve ser claro, específico e validável.
- Deve corresponder à `validacao` do JSON.
- Deve indicar nomes exatos de variáveis quando houver.
- Não deve incluir desafios extras.

### `<CaixaDeConceito>`

Explica o conceito novo.

- Deve ter um `titulo` curto.
- Deve usar um exemplo parecido, mas não idêntico, à solução do desafio.
- Deve introduzir apenas um conceito novo por missão.

### `<PassoAPasso>`

Aparece quando a última tentativa terminou com validação reprovada.

- Deve conter apenas passos em linguagem natural.
- Não deve entregar o código completo da solução.
- Deve orientar a próxima tentativa sem remover a oportunidade de descoberta.

O passo a passo aparece no topo da coluna "Aprender" (no mobile, abaixo do resultado) depois de qualquer tentativa reprovada, inclusive quando o Python termina com erro. Erros de execução continuam aparecendo no terminal. Ele não aparece depois que a missão já foi concluída.

### `<AvisoImportante>`

Alerta sobre um erro comum.

- Deve tratar apenas um cuidado principal.
- Deve ser amigável e curto.
- Pode contrastar o jeito certo e o jeito errado.

### `<DesafioDoExplorador>`

É um extra opcional exibido somente quando a missão já foi concluída.

- Não pode ser necessário para concluir a missão.
- Não pode afetar XP, medalhas, moedas, chaves, poções ou progressão.
- Deve usar apenas conceitos já apresentados.
- Deve convidar à exploração, personalização ou um pequeno desafio criativo.
- Não pode repetir o `<ObjetivoDaMissao>`.

### `<DicaDoPixel>`

Oferece uma pista curta.

Na missão, o bloco é extraído do MDX no servidor (`renderizarMissao()` em `src/lib/mdx.tsx`) e **não aparece** na coluna "Aprender". O miolo vira o balão de fala do robô flutuante (`src/components/missao/pixel-flutuante.tsx`), fixo no canto inferior direito. Na página de Ajuda, continua como caixa estática. O extrator aceita atributos na tag. Cada missão deve ter no máximo um bloco: só o primeiro vira balão e os demais são removidos da página. Se a missão não tiver `<DicaDoPixel>`, ou se o miolo for `[PLACEHOLDER]`, o balão usa a `dica` do JSON.

- Deve ser coerente com a `dica` do JSON.
- Não deve entregar a resposta completa.
- Deve lembrar a ideia principal da missão.
- Deve ser escrito para uma criança. Nunca copie JSON, como `"dica": "..."`, para dentro do componente.

### `<MedalhaConquistada>`

Mostra a medalha somente depois que a missão é concluída.

- O `nome` deve existir em `medalhas.json`.
- Não é requisito de progressão nem fonte de XP.
- Quem concede a medalha é `src/lib/progress.ts`.
- Use no máximo uma medalha por missão.

## Missões

Cada missão deve ter:

- Um JSON em `src/content-data/<mundo>.json`.
- Um MDX em `src/content/mundos/<mundo>/missao-NN-slug.mdx`.
- Um `id` global.
- Uma `ordem` dentro do mundo.
- Uma `proximaMissaoId`; na última missão do mundo, use `null`.

Campos obrigatórios no JSON:

- `id`, `mundoId`, `slug`, `titulo`, `conceito`, `ordem`, `status`, `xp`
- `proximaMissaoId`
- `executor: "navegador"`
- `codigoInicial`, `dica` e `caminhoMdx`
- `validacao` com `tipo`, `deveExecutarSemErro` e `saidaEsperada`

Campos fora do tipo `Missao` não devem ser adicionados ao JSON. Hoje o JSON da Academia tem `medalha: null`, que não existe no tipo; isso deve ser removido ou formalizado no tipo.

IDs globais:

- Missões 1–8: Ilha dos Comandos.
- Missões 9–16: Guilda dos Inventores.
- Missões 17–24: Academia dos Criadores.

## Validação

A validação está em `src/lib/missions.ts`, na função `validarMissao()`. O runner fica em `src/lib/python-runner.ts` e o analisador de código fica em `src/lib/analise-python.ts`.

### Regras atuais

- `deveExecutarSemErro`: o código precisa rodar sem erro.
- `deveConterPrint`: o código precisa conter `print(`. A checagem ignora linhas de comentário, mas não verifica a mensagem impressa.
- `deveConter`: lista de tokens que precisam existir no código, fora de comentários (ex.: `["if", "elif", "else"]`). Verifica o uso, não o comportamento.
- `variaveisEsperadas`: mapa de nome para valor. O runner lê as variáveis do escopo do Pyodide depois da execução e confere nome e valor final. Aceita texto, número, booleano e lista de textos.
- `saidaEsperada`: compara a saída do terminal com o valor esperado usando `trim()`. Espaços no início e no fim são ignorados. Quando o valor é `null`, não há checagem de saída. Em várias linhas, cada `print` vira uma linha.
- `estrutura`: fatos lidos do código com o módulo `ast`. Confere `chamadas`, `acessos`, `atribuicoes`, `operacoes`, `comparacoes`, `lacos`, `prints`, `printsNoIf` e `printsNoLaco`. Use para provar que o conceito apareceu no código, não para repetir o que a saída já prova.
- `provas`: lista de `{ codigo, saidaEsperada, mensagem? }`. Cada prova roda no mesmo escopo do código, com a saída isolada, depois da execução principal. Use para provar o comportamento com outro valor, não para repetir a saída principal.
- `tipo`: é metadado descritivo. Hoje não altera o comportamento da validação.

O `deveConter` usa palavra inteira (`\b`): tokens que começam ou terminam com letra acentuada (como `árvore`) nunca casam. Dicionários, classes e objetos não são lidos por `variaveisEsperadas`; use `estrutura`, `provas` e `saidaEsperada`.

Quando o objetivo exige usar um parâmetro ou uma etiqueta, valide com pelo menos dois usos (duas chamadas, dois `print()` ou uma prova com outro valor). Um valor fixo no código não deve passar.

Em missões com `input()`, prefira `deveConter` e `variaveisEsperadas`. A `saidaEsperada` inclui a pergunta e o eco da resposta, então depende do que a criança digitar.

Uma prova deve usar um valor diferente do exemplo da missão e uma mensagem amigável para a falha. Ela não deve depender de `input()`, de rede ou de arquivos criados fora da execução.

A análise é estática: `printsNoIf` e `printsNoLaco` não seguem chamadas de função. Se o `print()` estiver dentro de uma função chamada pelo `if` ou pelo laço, use `chamadas` ou uma prova em vez desses campos.

### Regra de publicação

Uma missão só pode ser publicada quando o `<ObjetivoDaMissao>` descreve algo que `validarMissao()` realmente consegue verificar.

Se o objetivo exige conferir nome de variável, valor específico, uso de `if`, `for`, função ou saída exata, e a regra ainda não existe, implemente a regra antes de publicar a missão.

Não publique missão cuja única regra seja `deveExecutarSemErro`.

As mensagens de `validarMissao()` não devem citar um mundo específico, como “a ilha”. Ao usar a mesma validação em outro contexto, ajuste o texto.

Ao criar uma nova regra de validação, atualize:

1. O campo `validacao` no JSON da missão.
2. A função `validarMissao()` em `src/lib/missions.ts`.
3. O `<ObjetivoDaMissao>` no MDX correspondente.

A mensagem de validação deve ser uma pista amigável, nunca uma resposta completa.

## Progresso

O progresso é salvo no `localStorage`, na chave:

```text
aventura-python:progresso:v1
```

A lógica está em `src/lib/progress.ts`.

Regras importantes:

- Uma missão não pode conceder XP duas vezes.
- Missões já concluídas não passam pela validação ao executar: o `<DesafioDoExplorador>` é exploração livre, então o terminal mostra o resultado sem reprovar.
- Medalhas são concedidas quando todos os IDs do critério estão concluídos.
- Moedas, chaves e poções existem no estado, mas ainda não têm regras de ganho ou gasto.
- O progresso é local ao navegador; não há sincronização entre dispositivos.
- O desbloqueio é sequencial: a missão 1 de um mundo desbloqueado fica disponível; as seguintes dependem da conclusão da anterior via `missoesConcluidas`.
- `ultimaMissaoId` registra a última missão acessada, mas não é usado para desbloquear nada.
- O progresso é sincronizado entre abas pelo evento `storage`. Dentro da mesma aba, cada componente lê o `localStorage` ao montar.

Para zerar o progresso durante o desenvolvimento:

```js
localStorage.removeItem("aventura-python:progresso:v1");
location.reload();
```

## Execução de Python

O Python é executado no navegador com Pyodide, servido localmente a partir de `/pyodide/`. Os arquivos vêm de `node_modules/pyodide` e são copiados por `scripts/copiar-pyodide.mjs`.

Limitações atuais:

- A execução ocorre na thread principal.
- Um laço infinito pode travar a aba.
- Não há timeout nem mecanismo de interrupção.
- `input()` usa o diálogo `prompt()` do navegador: a última linha escrita no terminal vira a pergunta. Cancelar o diálogo gera `EOFError`, tratado com uma pista amigável. Não é um campo integrado ao terminal, e muitos diálogos seguidos podem ser bloqueados pelo navegador.
- `pygame` e `turtle` não funcionam no navegador.
- Pacotes extras do Python, como `numpy`, não são copiados.

A evolução recomendada é mover a execução para um Web Worker, com tempo limite e mecanismo de interrupção.

## Padrões de código

- Use TypeScript estrito.
- Prefira componentes pequenos e coesos.
- Use `"use client"` apenas quando o componente usar estado, efeitos, eventos ou APIs do navegador.
- Mantenha tipos de domínio em `src/types/`.
- Tipos locais de props podem ficar no próprio componente.
- Não duplique tipos já existentes.
- Use `@/` para importar de outra área do projeto.
- Imports relativos são aceitos dentro da mesma pasta.
- Mantenha o Tailwind como sistema de estilização.
- Preserve a acessibilidade: use HTML semântico, rótulos claros e contraste adequado.

## Padrões de conteúdo

- Escreva para uma criança de 10 anos.
- Use frases curtas e vocabulário acessível.
- Introduza no máximo um conceito novo por missão.
- Prefira “tente”, “experimente” e “descubra” a “você deve”.
- Trate erros como pistas, nunca como falhas.
- Não entregue a resposta completa antes da primeira tentativa.
- O exemplo do `<CaixaDeConceito>` deve ser parecido, mas não idêntico, ao desafio.
- O `<PassoAPasso>` deve usar linguagem natural, não código pronto.
- O `<DesafioDoExplorador>` deve ser opcional e aparecer apenas após a conclusão.
- Não use títulos Markdown soltos (`#`, `##`, `###`) no MDX de missão.
- O `<DesafioDoExplorador>` não pode repetir o objetivo obrigatório.
- O `<DicaDoPixel>` é texto humano; nunca copie JSON para dentro dele.
- Não use `[PLACEHOLDER]` em missão publicada.

## Checklist para nova missão

- [ ] O JSON tem `id`, `mundoId`, `slug`, `titulo`, `conceito`, `ordem`, `status`, `xp`, `proximaMissaoId`, `executor`, `codigoInicial`, `dica`, `caminhoMdx` e `validacao`.
- [ ] `proximaMissaoId` é `null` apenas na última missão do mundo.
- [ ] `validacao` tem `tipo`, `deveExecutarSemErro` e `saidaEsperada`.
- [ ] Se o objetivo exige um conceito que a saída não prova, `validacao.estrutura` ou `validacao.provas` cobre essa exigência.
- [ ] O MDX existe em `caminhoMdx` e não contém `[PLACEHOLDER]`.
- [ ] O MDX usa apenas componentes registrados.
- [ ] O MDX não usa `#` nem `##` soltos.
- [ ] O `<ObjetivoDaMissao>` descreve exatamente o que `validarMissao()` checa.
- [ ] A `dica` do JSON é real, curta e não é placeholder.
- [ ] O `<DicaDoPixel>` reflete a `dica` do JSON, sem copiar JSON.
- [ ] A missão tem no máximo um `<DicaDoPixel>`.
- [ ] O `codigoInicial` não entrega a resposta.
- [ ] O `<PassoAPasso>` usa linguagem natural e não entrega o código completo.
- [ ] O exemplo do `<CaixaDeConceito>` é parecido com o desafio, mas não idêntico.
- [ ] O `<DesafioDoExplorador>` é opcional e não repete o objetivo.
- [ ] O `<MedalhaConquistada>`, se existir, usa um nome de `medalhas.json`.
- [ ] `npm install` foi executado.
- [ ] `npm run typecheck` passa.
- [ ] `npm run build` passa.

## Limites do MVP

- Não implemente login, backend ou banco de dados sem solicitação explícita.
- Não adicione Supabase sem solicitação explícita.
- Não altere a estrutura de IDs das missões sem verificar dependências.
- Não transforme o `<DesafioDoExplorador>` em requisito de progressão.
- Não coloque regras de validação no MDX.
- Não use bibliotecas novas sem necessidade clara.
- Não execute comandos destrutivos, como apagar pastas ou limpar caches, sem confirmação.
- Use `input()` com moderação: a entrada abre o `prompt()` do navegador, não um campo do terminal. Prefira validar com `deveConter` e `variaveisEsperadas`, não com uma `saidaEsperada` que dependa do que a criança digitou.
- Não publique missão cuja validação só verifique “executou sem erro”.
- Não carregue o Pyodide por CDN; use os arquivos locais de `public/pyodide/`.
- Não duplique `status`, `xp` ou `validacao` no frontmatter do MDX.
- Não adicione campos fora do tipo `Missao` no JSON.
