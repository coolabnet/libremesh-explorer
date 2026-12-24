# LibreMesh Explorer

Explorador interativo e animado para explicar como funciona o **LibreMesh** — o sistema que
transforma roteadores comuns nos nós de uma rede livre, aberta e descentralizada.

Inspirado no [Protocol Explorer](https://protocol-explorer-alpha.vercel.app/), mas focado no
funcionamento de uma rede mesh comunitária: a camada 2 com **batman-adv**, o roteamento com
**Babel**, o conceito de **anycast** e a saída para a internet.

## Como o curso funciona

O site tem duas trilhas (**LibreMesh** e **Fundamentos de Redes**), cada uma com seu certificado:

1. **Lições**: passos animados, com terminal simulado.
2. **Desafios**: ao fim de cada lição, perguntas e tarefas no terminal. Resolver todos conclui a lição.
3. **Prova final**: liberada ao concluir a trilha. Sorteia questões de todas as lições e exige 70% de acertos.
4. **Certificado**: com o nome da pessoa, para baixar em PNG ou salvar em PDF.

O site é estático, sem servidor nem login: o progresso fica no `localStorage` do navegador. Por isso o
certificado é de estudo autodidata e **não é verificável** por terceiros.

## Stack

- Vite + React + TypeScript
- Diagramas em **SVG animado** (sem dependências de animação — `requestAnimationFrame`)
- Conteúdo em **português (pt-BR)**, com dois níveis: **Básico** e **Aprofundar**

## Como rodar

```bash
pnpm install
pnpm dev      # servidor de desenvolvimento
pnpm test     # testes do conteúdo, do firewall e dos diagramas
pnpm build    # build de produção (dist/)
pnpm preview  # serve o build de produção
```

> Dica: se o `pnpm` tentar escrever em diretórios fora do projeto (ambientes com sandbox),
> redirecione o estado para dentro do repo:
>
> ```bash
> export XDG_DATA_HOME="$PWD/.xdg-data" XDG_CACHE_HOME="$PWD/.xdg-cache"
> ```

## Estrutura

```
src/
  courses.ts                 # trilhas, nota mínima e sorteio da prova
  motion.ts                  # preferência do sistema por menos animação
  progress.ts                # progresso salvo no navegador
  diagram-layout.ts          # layout vertical dos diagramas em telas estreitas
  firewall.ts                # regras usadas no simulador de firewall
  glossary.ts                # termos e definições do glossário
  glossary-match.ts          # marca os termos do glossário no texto das lições
  challenges/                # desafios e questões de prova de cada lição
  install/                   # assistente "Instalar no meu roteador": aparelhos, etapas e regras de avanço
  lessons/
    types.ts                 # tipos de lições, passos e diagramas
    registry.ts              # lista de lições
    client-to-internet.ts    # lição 1: "Do cliente à internet"
  components/
    NetworkDiagram.tsx       # motor de diagrama SVG animado
    BasicsScenes.tsx         # cenas de camadas, máscara e CIDR
    CableScenes.tsx          # cenas de cabos, fibra e conectores
    ConnectionScene.tsx      # cenas de portas, conexões e ações do firewall
    RadioScene.tsx           # cenas de ondas de rádio da lição de Wi-Fi
    LessonShell.tsx          # página da lição (stepper + narrativa)
    LessonParagraph.tsx      # parágrafo com termos que abrem a definição
    Home.tsx                 # página inicial (trilhas e progresso)
    Install.tsx              # assistente de instalação (etapas, ajuda e versão para imprimir)
    FlashSimulator.tsx       # treino da gravação do firmware
    RichText.tsx             # código, destaque e links nos textos do assistente
    FirewallSimulator.tsx    # simulador regra por regra (firewall e Pirania)
    Challenges.tsx           # desafios da lição
    Exam.tsx                 # prova final
    Certificate.tsx          # certificado (SVG, PNG e impressão)
  styles/global.css          # tema claro/escuro + layout responsivo
```

## Adicionar uma lição

1. Crie um arquivo em `src/lessons/` exportando um objeto `Lesson`.
2. Registre-o em `src/lessons/registry.ts`.
3. Escreva os desafios em `src/challenges/`, usando o `id` da lição como chave. Sem desafios, a lição
   nunca é concluída e a prova da trilha fica bloqueada.

Depois, rode `pnpm test`. Ao criar desafios, use `pnpm test -u` para registrar os ids novos e, se for um
desafio de terminal, inclua uma resposta certa em `tests/conteudo.test.ts`.

Nos quizzes, a **primeira opção é a correta** (a ordem é embaralhada na tela). Não renomeie o `id` de um
desafio já publicado: o progresso salvo depende dele.

Os termos de `src/glossary.ts` são marcados sozinhos no texto das lições. Use `match` para listar as formas
(plural, sigla) e `notIn` para as lições em que a palavra tem outro sentido.

Cada passo (`LessonStep`) tem texto básico, texto de aprofundamento opcional e um `DiagramSpec`
(nós, enlaces, nuvens e pacotes animados) — veja os tipos em `src/lessons/types.ts`.

## Adicionar um roteador ao assistente

1. Crie a ficha em `src/install/`. Se for um TP-Link que aceita o arquivo factory na própria página, use o molde
   `tpLinkGuide`: como em `archer-c7.ts`, se ele se recupera por TFTP, ou em `archer-c6.ts`, se for de outro jeito.
   Senão, escreva as etapas, como em `ax3000t.ts`. As que servem a qualquer aparelho estão em `common.ts`.
2. Ligue-a ao aparelho em `src/install/devices.ts`, no campo `guide`.
3. Deixe `tested: false` até alguém seguir o passo a passo num aparelho real. Enquanto isso, a ficha mostra um aviso.

O site não hospeda firmware: aponte sempre para os seletores oficiais. O nível de instalação (`difficulty`)
segue os critérios de `LEVELS`, em `devices.ts`. Não renomeie o `id` de etapas e conferências
já publicadas, porque o progresso salvo depende deles.

## Deploy no GitHub Pages

O deploy é feito via GitHub Actions (`.github/workflows/deploy.yml`): a cada `push` na branch
`main`, ele instala as dependências, roda `pnpm test` e `pnpm build` e publica a pasta `dist`.

No repositório, configure uma única vez em **Settings → Pages**:

- **Source**: *GitHub Actions*

Depois de dar push, o site fica disponível em
`https://<org>.github.io/libremesh-explorer/`. O `base` do Vite está como `./`, então os assets
são relativos e funcionam em qualquer subcaminho (ou domínio próprio).

## Fontes

Conteúdo baseado na documentação oficial do [LibreMesh](https://libremesh.org), em especial a
página ["What is LibreMesh?"](https://libremesh.org/what-is-libremesh.html).
