# 7. Histórico de prompts

Registro das **versões dos prompts** usados no projeto e das **alterações** que cada iteração trouxe. Complementa a seção 5 ("Relato do processo e Engenharia de Prompt") da [documentação original](referencias/Documentacao-Reapta.pdf) e o documento [06 — Ferramentas e integrações de IA](06-ferramentas-e-integracoes-de-ia.md).

## Como ler

- **Versão:** `D` = documentação, `B` = briefing visual, `C` = código, `A` = prompt/regras do Assistente Reapta.
- **Fonte do texto:** cada versão diz de onde veio o registro. Quando o texto original do prompt não foi guardado, o pedido foi **reconstruído a partir da mensagem do commit** e está marcado assim. Nada aqui foi inventado: o commit citado mostra o que mudou de fato.
- Para ver o código exato de uma versão: `git show <commit>`.

## Linha do tempo

| Fase                | Período       | Ferramenta                               | Versões                 |
| ------------------- | ------------- | ---------------------------------------- | ----------------------- |
| Documentação        | até 20/09     | IA generativa de chat                    | D1 a D6                 |
| Briefing visual     | 27/08         | Prompt mestre escrito para IA            | B1                      |
| Implementação       | 01/10         | Claude Code (Claude Opus 5.5)            | C1 a C18                |
| Relatório Nuvemshop | 07/10         | Claude Code (Claude Opus 5.5 e Sonnet 5) | C19 a C20               |
| Entrega final       | 03/12         | Claude (Claude Opus 5.5)                 | C21 e C22               |
| Assistente Reapta   | 01/10 a 03/12 | Regras no código                         | A1 a A3 (+ A4 proposto) |

---

## Fase D — Documentação (prompts registrados pelo grupo)

Fonte: seção 5.a da documentação original ("Repositório de Prompts"). O grupo registrou objetivo, contexto, problema e ajuste de cada prompt. A versão 1 é o pedido inicial; a versão 2 é o prompt depois do ajuste.

| Versão | Prompt                                      | v1: o que foi pedido                                                                                  | Problema da v1                                         | v2: alteração feita                                                                                                                     |
| ------ | ------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| D1     | Necessidades e histórias de usuário         | Contexto da reestilização → histórias "Como…, quero…, para…"                                          | Histórias genéricas, longe dos problemas reais do site | Exemplos concretos e os perfis reais: clientes, RH, deficiência visual, mobilidade reduzida, cuidadores, funcionários                   |
| D2     | Critérios de aceitação e tarefas            | Histórias → critérios verificáveis e tarefas                                                          | Tarefas amplas, misturando áreas diferentes            | Separar história, critério e tarefa; tarefas práticas e ligadas à funcionalidade                                                        |
| D3     | Análise de acessibilidade do site           | Problemas observados → análise (leitor de tela, alt, títulos, teclado, formulários, cor, fonte, foco) | Análise genérica, sem os problemas específicos do site | Tabela "Passou / Não passou / Atenção" com evidência, impacto para o usuário e correção sugerida                                        |
| D4     | Entrevista, personas, cenários e edge cases | Roteiro de entrevista + personas + cenários + exceções                                                | Perguntas abertas demais, fora do objetivo             | Roteiro em etapas (apresentação → perguntas gerais → específicas → tarefas no site); personas ligadas aos problemas                     |
| D5     | Planejamento do projeto                     | Cronograma por etapa, atividade e data                                                                | Só cobria os entregáveis até 20/09                     | Planejamento do projeto inteiro, incluindo as etapas depois de 20/09                                                                    |
| D6     | Trello, backlog e sprint                    | Estrutura Scrum no Trello para 7 pessoas                                                              | Divisão de funções genérica                            | 1 PO/SM/Requisitos, 2 UI/UX, 2 Front-end, 1 Integrações, 1 QA/Acessibilidade; fluxo Backlog → Sprint → Fazendo → Revisão → Feito → Bugs |

**Aprendizado registrado pelo grupo:** prompt genérico gera resposta genérica. Os melhores resultados vieram quando o prompt trazia contexto do projeto, perfil dos usuários, formato esperado e restrições.

---

## Fase B — Briefing visual

### B1 — Prompt mestre de redesign (27/08)

- **Fonte:** texto integral em [`prompts/prompt-mestre-redesign-v1.md`](prompts/prompt-mestre-redesign-v1.md), guardado sem alteração.
- **Estrutura:** Parte 1 = diagnóstico e estratégia (personas compradoras, ângulos comerciais, gatilhos, referência Banco Inter). Parte 2 = prompt para copiar e colar (marca, cor, tipografia, layout, acessibilidade, fotografia, estrutura da home, copy, restrições da Nuvemshop). Parte 3 = critérios de aceite.
- **Papel no projeto:** base da linguagem visual do protótipo (laranja da marca em áreas inteiras, títulos grandes, cards arredondados, navegação por necessidade).

**O que mudou na implementação** (o prompt tinha contradições e itens fora do escopo):

| No B1                                                                                | No site (C2 em diante)                                                   | Por quê                                                  |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ | -------------------------------------------------------- |
| Diz "nada de verde", mas as seções 4 a 7 ainda citam "verde-vivo" e "verde-profundo" | Só laranja da marca + preto/branco                                       | Corrigir a contradição a favor da regra principal        |
| Títulos em Sora                                                                      | Inter (texto) e Atkinson Hyperlegible (modo leitura fácil)               | Legibilidade para baixa visão; uma família a menos       |
| Selo "validado por fisioterapeutas", contador de famílias, depoimentos               | Não usados; seção de avaliações aguarda depoimentos reais (`reviews.ts`) | Regra 5.7: a IA não inventa dados. A Reapta não forneceu |
| Entregar como tema Nuvemshop                                                         | Protótipo React; migração estudada no relatório da Nuvemshop (C19)       | Escopo do grupo é só front-end                           |

---

## Fase C — Implementação com o Claude Code

Fonte: histórico do Git (`git log`). Cada linha é uma iteração: um pedido ao Claude Code, revisado e commitado pelo grupo. **Pedido reconstruído a partir do commit.**

### 01/10 — Construção e redesign

| Versão | Commit    | Pedido (reconstruído do commit)                                               | Alteração realizada                                                                                                                                                                                |
| ------ | --------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C1     | `a3b1566` | Criar o site a partir da documentação, com catálogo real e assistente sem API | Vite + React + TypeScript + Tailwind; catálogo sincronizado de reapta.com.br; busca tolerante a erro; Assistente Reapta; páginas de catálogo, produto, carrinho, checkout visual, FAQ, contato; CI |
| C2     | `ee245b8` | Redesign visual inspirado no Banco Inter (B1)                                 | Laranja em áreas inteiras, títulos grandes, cards de raio 24 px, hero com leque de produtos, mosaico de categorias; `DESIGN.md`                                                                    |
| C3     | `2666534` | Trocar o seletor escondido do topo                                            | Situações viram botões-pílula visíveis                                                                                                                                                             |
| C4     | `7666baf` | Frase do topo trocando sozinha, sem pílulas                                   | Animação suave, botão de pausar (WCAG 2.2.2) e respeito a "reduzir movimento"                                                                                                                      |
| C5     | `c756950` | Tirar o botão de pausar                                                       | Pausa só com mouse/foco. **Gerou o erro 4 da auditoria**, resolvido em C17                                                                                                                         |
| C6     | `e8aca31` | Indicador de "digitando" do assistente sem pulo                               | Animação mais calma                                                                                                                                                                                |
| C7     | `3f66140` | CI em todo PR                                                                 | Lint, tipos, testes e build no GitHub Actions                                                                                                                                                      |
| C8     | `0e6f943` | Hierarquia tipográfica do topo                                                | "Procuro algo para" menor, situação como título; frases cabem em 2 linhas; termos de busca próprios por situação (**A2**)                                                                          |
| C9     | `b3a7007` | Destaque do topo em cartão preto; corrigir contorno vazando no chat           | Contraste 16:1 e 6,3:1; um só contorno de foco no campo do assistente                                                                                                                              |
| C10    | `9071d54` | Mais respiro no topo e foto de fundo                                          | Cartão com largura máxima, leque mais aberto, foto real a 15% atrás do laranja (texto acima de 4,5:1)                                                                                              |

### 01/10 — Auditoria e correções

| Versão | Commit                | Pedido (reconstruído do commit)                               | Alteração realizada                                                                                                                                                                      |
| ------ | --------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C11    | `44ff2be`             | Auditar acessibilidade, erros e melhorias do site inteiro     | [`04-auditoria.md`](04-auditoria.md): axe-core em 15 páginas, celular de 320 px, teclado; 6 erros priorizados                                                                            |
| C12    | `fcb2516`             | Corrigir os erros da auditoria                                | IDs da Ajuda, links sublinhados, h1 nos estados vazios, foco no erro de tamanho, botão do assistente encolhe, Comprar agora e Compartilhar                                               |
| C13    | `b9f031f`             | Revisar textos do catálogo e deixar fotos leves               | Sync corrige 8 erros de digitação da loja, tira CAIXA ALTA e frases de pressão; fotos de 320 px com `srcset`                                                                             |
| C14    | `bb9b6ce`             | Atualizar teste com o nome corrigido                          | Teste acompanha "contenção"                                                                                                                                                              |
| C15    | `7fbd433`             | Texto alternativo de verdade nas fotos (História 2.2)         | 40 descrições escritas pela IA olhando cada foto, com `revisado: false` até o QA conferir                                                                                                |
| C16    | `47b2cdc`             | Aplicar as melhorias da auditoria                             | VLibras, zoom na foto, glossário, Como medir, Desfazer, sugestões na busca, orçamento na comparação, Open Graph, código dividido, axe no CI                                              |
| C17    | `74e20dc` + `7ee21df` | Organizar o repositório; painel de acessibilidade             | Prettier, EditorConfig, Dependabot, README; painel com tamanho, contraste, leitura fácil, espaçamento, links, **pausar animações** (fecha o erro de C5), "Ouvir descrição", atalhos eMAG |
| C18    | `debcc6a`             | Leque com 2 produtos centralizado e alto contraste mais forte | Leque se adapta a 1, 2 ou 3 produtos; alto contraste em preto puro; testes do leque                                                                                                      |

### 07/10 — Relatório para o professor

| Versão | Commit    | Pedido (reconstruído do commit)                           | Alteração realizada                                |
| ------ | --------- | --------------------------------------------------------- | -------------------------------------------------- |
| C19    | `2174c62` | Relatório ABNT: como implementar o novo site na Nuvemshop | `docs/entregas/Squad1-Implementacao-Nuvemshop.pdf` |
| C20    | `263fe56` | Tirar a folha de rosto duplicada                          | PDF corrigido                                      |

### 03/12 — Entrega final

**C21** · Claude (Claude Opus 5.5) · **Fonte: texto original do pedido.** O pedido veio junto com a lista de requisitos da entrega (organizar código e testes no GitHub, README, documentar ferramentas e integrações de IA, histórico de prompts):

> "preciso que faca esses requerimentos para mim porfavor, acho q o código já está no meu git, preciso que leia, estude tudo e organize. faca os testes de usuário, ferramentas e funcoes do site https://reapta.netlify.app"

**Alterações realizadas:**

- Testes de usuário, ferramentas e funções no site publicado: 60 verificações em 9 blocos ([05-testes.md](05-testes.md)).
- 4 problemas corrigidos no código, cada um com teste novo (assistente com palavra curta, aviso de contenção, contador no singular, título de categoria inexistente).
- Novo `src/test/routes.test.tsx` (17 rotas). Total: 73 testes.
- README com instalação, execução, instruções de uso e testes; documentos 05, 06 e 07; prompt mestre B1 guardado em `docs/prompts/`.

**C22** · Claude (Claude Opus 5.5) · **Fonte: texto original do pedido**, junto com a mensagem do mentor (testes de unidade e integração com banco em cache ou mock; carrinho, checkout com desconto e cancelamento, suporte com mensagens simuladas):

> "o mentor tambem pediu tudo isso aqui, se puder conferir e fazer"

**Conferência:** o carrinho (adicionar, remover, atualizar quantidade) já existia. Faltavam cupom de desconto, finalizar venda gravando o pedido, cancelar venda, suporte com mensagens e um banco simulado.

**Alterações realizadas:**

- Banco simulado `src/lib/db.ts` (cache em memória + localStorage no site, memória ou mock nos testes).
- Serviços `pricing.ts` (cupons e totais), `orders.ts` (finalizar e cancelar venda) e `support.ts` (atendimento com protocolo e respostas simuladas).
- Telas: cupom no checkout, número do pedido na confirmação, `/pedidos` (Meus pedidos, com cancelamento) e `/suporte` (Atendimento).
- 46 testes novos (unidade e integração); scripts `test:unit` e `test:integration`. Total: 119.
- [08 — Guia de estudo do código](08-guia-de-estudo.md) para as perguntas do mentor.

---

## Fase A — Prompt e regras do Assistente Reapta

O assistente não usa modelo de linguagem: o "prompt" dele são as regras em `src/lib/assistant.ts` (ver [06, seção 6.2.4](06-ferramentas-e-integracoes-de-ia.md#624-regras-o-prompt-de-sistema-do-assistente)). Elas também têm versões.

| Versão | Commit        | Regras / alteração                                                                                                                                                                                                |
| ------ | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A1     | `a3b1566`     | Regras vindas dos edge cases "IA-Augmented" da documentação: só catálogo, pergunta se vago, fora do escopo, anti-manipulação, admite e passa para humano, aviso de contenção                                      |
| A2     | `0e6f943`     | Cada situação da página inicial ganha um termo de busca próprio para o assistente (ex.: "Cuidar de quem está acamado" → "luva e cinto para acamados"), com teste                                                  |
| A3     | entrega final | "Você quis dizer" não corrige palavras com menos de 4 letras; "avó/vovó" = idoso; aviso de contenção também pelo nome do produto (achados T-AS-07 e T-AS-02)                                                      |
| A4     | **proposta**  | Prompt para uma futura versão com modelo de linguagem e RAG (texto em [06, seção 6.2.5](06-ferramentas-e-integracoes-de-ia.md#625-prompt-proposto-para-uma-versão-com-modelo-de-linguagem)). **Não está em uso.** |

---

## Lições aprendidas

1. **Contexto é tudo.** Os prompts melhoraram quando passaram a trazer o projeto, os usuários, o formato da resposta e as restrições (D1 a D6).
2. **Prompt grande tem contradição.** O B1 dizia "nada de verde" e depois pedia verde. Ler o prompt inteiro antes de executar evitou levar o erro para o site.
3. **A IA não pode inventar dados.** Selos, números e depoimentos do B1 ficaram de fora porque a Reapta não os forneceu.
4. **Cada pedido vira um commit pequeno.** Fica fácil revisar, voltar atrás (C5 → C17) e rastrear o que a IA fez.
5. **Teste de usuário acha o que o teste automatizado não acha.** Os 4 erros corrigidos na entrega final passaram por 52 testes automatizados. Agora cada um tem o seu teste.
