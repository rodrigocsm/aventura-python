# Aventura Python

Curso interativo de Python para crianças a partir de 10 anos, com narrativa de aventura, missões, editor, terminal, XP e medalhas.
Next.js (App Router) · React · TypeScript · Tailwind CSS · MDX · Pyodide.

## Como rodar

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de produção
npm run typecheck  # checagem de tipos
```

Requer Node 18.18+. O Python roda no navegador via Pyodide, servido localmente a partir de `public/pyodide/`, então funciona sem internet depois do deploy. Esses arquivos são copiados do pacote `pyodide` (versão fixa) por `scripts/copiar-pyodide.mjs`, que roda sozinho antes de `npm run dev` e `npm run build`; a pasta não vai para o Git. Pacotes extras do Python (como numpy) não estão incluídos.
O progresso fica no `localStorage` (chave `aventura-python:progresso:v1`). Não há login, backend nem banco de dados.

## Documentação

- [Decisões do projeto](docs/decisoes.md)
- [Estado atual do conteúdo](docs/estado-atual.md)

## Onde fica cada coisa

| Pasta | Conteúdo |
|---|---|
| `src/content/` | Textos pedagógicos em **MDX** (missões, mundos, ajuda) |
| `src/content-data/` | **JSON** editável: mundos, missões, medalhas |
| `src/lib/` | `content` (dados), `missions` (desbloqueio e validação), `progress` (localStorage), `python-runner` (Pyodide), `mdx` (leitura/renderização no servidor) |
| `src/components/` | Componentes TSX por área (`ui`, `conteudo`, `layout`, `home`, `mapa`, `mundo`, `missao`, `progresso`) |
| `docs/` | Decisões e estado atual do conteúdo |
| `scripts/` | Scripts de build, como a cópia do Pyodide |

## Como adicionar ou completar uma missão

1. Ajuste a missão em `src/content-data/<mundo>.json` (`status`, `codigoInicial`, `dica`, `validacao`...).
2. Escreva o MDX em `src/content/mundos/<mundo>/missao-NN-slug.mdx`, trocando os `[PLACEHOLDER: ...]`. Se o arquivo não existir, a página mostra um aviso.
3. Para uma nova regra de validação, edite `validarMissao` em `src/lib/missions.ts`.

As missões seguem em sequência: ao concluir uma, a próxima do mesmo mundo é liberada. Guilda e Academia continuam "em breve"/"bloqueada" até o mundo ser mudado para `"desbloqueado"` em `mundos.json`.

## Limites do MVP

- **IDs globais**: missões 1–8 (Ilha), 9–16 (Guilda), 17–24 (Academia).
- **Medalhas** (`medalhas.json`): são concedidas quando todas as missões do critério são concluídas. Os critérios das medalhas além da primeira são sugestões e podem ser ajustados.
- **Recompensas**: apenas XP é concedido hoje. Moedas, chaves e poções existem no progresso e na tela, mas ficam em 0 até haver regra definida.
- **Missão 6 da Academia** (`pygame ou turtle`): não roda no navegador; a nota está no JSON. Será adaptada com Canvas, com a lógica escrita em Python.
- **Execução**: roda na thread principal. Um laço infinito trava a aba; o próximo passo recomendado é mover o Pyodide para um Web Worker com tempo limite.
- **Validação**: uma missão só deve ser publicada quando o objetivo puder ser verificado por `validarMissao`.
- **Frontmatter MDX**: missões não usam frontmatter; o JSON é a fonte de verdade.
