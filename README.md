# Reapta — Reestilização do site

[![CI](https://github.com/PaulinMIBR/reapta-site/actions/workflows/ci.yml/badge.svg)](https://github.com/PaulinMIBR/reapta-site/actions/workflows/ci.yml)
[![Netlify](https://img.shields.io/badge/site-reapta.netlify.app-FF7A00)](https://reapta.netlify.app)

Protótipo do novo site da **Reapta Soluções Inclusivas** (Brasília-DF), loja de roupas e acessórios adaptados para cadeirantes, pessoas acamadas, idosos, crianças e cuidadores.

**Site no ar:** https://reapta.netlify.app · Loja oficial: [reapta.com.br](https://www.reapta.com.br)

> Trabalho acadêmico do Squad 1 (UCB). Marca, fotos e textos dos produtos pertencem à Reapta.

---

## Sumário

1. [O problema e a solução](#o-problema-e-a-solução)
2. [Instalação](#instalação)
3. [Execução](#execução)
4. [Instruções de uso](#instruções-de-uso)
5. [Testes](#testes)
6. [Inteligência Artificial no projeto](#inteligência-artificial-no-projeto)
7. [Estrutura do repositório](#estrutura-do-repositório)
8. [Documentação](#documentação)
9. [O que é real e o que é demonstração](#o-que-é-real-e-o-que-é-demonstração)
10. [Stack e equipe](#stack)

---

## O problema e a solução

|              |                                                                                                                                                                                                                |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Problema** | O site atual tem textos e fotos desatualizados, informações de uso pouco claras e links quebrados. A dúvida mais comum dos clientes é _"esse produto resolve a minha situação?"_ (entrevista com a Reapta).    |
| **Solução**  | Front-end novo e acessível (WCAG 2.1 AA), com busca por **necessidade**, páginas de produto organizadas (indicação, medidas, material) e um **Assistente Reapta** que responde só com dados reais do catálogo. |

## Instalação

### Pré-requisitos

| Ferramenta                    | Versão                       | Como conferir    |
| ----------------------------- | ---------------------------- | ---------------- |
| [Node.js](https://nodejs.org) | 22 (mínimo 20, ver `.nvmrc`) | `node --version` |
| npm                           | vem junto com o Node         | `npm --version`  |
| Git                           | qualquer versão recente      | `git --version`  |

### Passo a passo

```bash
git clone https://github.com/PaulinMIBR/reapta-site.git
cd reapta-site
npm install          # baixa as dependências (só na primeira vez ou quando o package.json mudar)
```

Quem usa [nvm](https://github.com/nvm-sh/nvm) pode rodar `nvm use` dentro da pasta para pegar a versão certa do Node.

Não há banco de dados, servidor nem chave de API para configurar: o catálogo já vem pronto em `src/data/catalog.json`.

## Execução

```bash
npm run dev          # abre em http://localhost:5173 e atualiza sozinho ao salvar
```

| Comando                    | O que faz                                                          |
| -------------------------- | ------------------------------------------------------------------ |
| `npm run dev`              | Site em modo desenvolvimento                                       |
| `npm run build`            | Gera a versão final em `dist/`                                     |
| `npm run preview`          | Serve a pasta `dist/` para conferir a versão final no navegador    |
| `npm test`                 | Roda todos os testes automatizados uma vez                         |
| `npm run test:unit`        | Só os testes de unidade                                            |
| `npm run test:integration` | Só os testes de integração                                         |
| `npm run test:watch`       | Roda os testes de novo a cada arquivo salvo                        |
| `npm run check`            | Formatação + lint + tipos + testes. **Rode antes de abrir um PR.** |
| `npm run format`           | Arruma a formatação de todos os arquivos (Prettier)                |
| `npm run sync:catalog`     | Baixa de novo produtos e fotos de reapta.com.br                    |

### Deploy

O site é publicado no **Netlify**. Cada push na `main` dispara `npm run build` e publica a pasta `dist/` (configuração em `netlify.toml`). O GitHub Actions (`.github/workflows/ci.yml`) roda `npm run check` e `npm run build` em todo Pull Request: se ficar vermelho, não junte na `main`.

## Instruções de uso

O que um visitante consegue fazer no site, e onde:

| Quero...                                  | Como fazer                                                                                                                                                                                             |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Achar um produto pela situação            | Na página inicial, em **"Procuro algo para…"**, escolha a situação (ex.: _cuidar de quem está acamado_) e toque em **Ver produtos**                                                                    |
| Buscar pelo nome                          | Use a busca do topo. Ela aceita erro de digitação (_"cadera de rodas"_) e sugere produtos enquanto você digita                                                                                         |
| Descrever o que precisa, sem saber o nome | Toque em **Assistente** (canto inferior direito) e escreva, por exemplo, _"cinto para não escorregar da cadeira"_                                                                                      |
| Filtrar e ordenar                         | Em **Produtos**, filtre por tamanho, lado e faixa de preço e ordene por relevância, preço ou nome                                                                                                      |
| Comparar produtos                         | Toque em **Comparar** em até 4 produtos e abra **Comparar agora**. Dá para pedir orçamento pelo WhatsApp com a lista pronta                                                                            |
| Saber o tamanho certo                     | Cada produto tem tabela de medidas. O guia **Ajuda → Como medir** explica como tirar as medidas                                                                                                        |
| Mexer no carrinho                         | Em **Carrinho**: **+** e **−** mudam a quantidade (até 20); **Remover** tira o item e o aviso traz **Desfazer**                                                                                        |
| Comprar                                   | Escolha o tamanho → **Adicionar ao carrinho** → informe o CEP para ver o frete → **Finalizar compra** → **Confirmar pedido**. O site mostra o número do pedido (ex.: RPT-1001)                         |
| Usar cupom de desconto                    | No resumo do checkout, digite o cupom e toque em **Aplicar**. Cupons de demonstração: **BEMVINDO10** (10%), **CUIDADO15** (15% a partir de R$ 300) e **FRETEGRATIS**                                   |
| Cancelar uma compra                       | Rodapé → **Meus pedidos** → **Cancelar pedido** → escolha o motivo → **Confirmar cancelamento** (só antes do envio)                                                                                    |
| Falar com o suporte                       | Rodapé → **Atendimento** (ou Contato → "Abra um atendimento"). Você recebe um protocolo (ex.: SUP-1001) e o atendimento responde na hora. Pergunte, por exemplo, _"qual o status do pedido RPT-1001?"_ |
| Ouvir a descrição                         | Na página do produto, toque em **Ouvir descrição** (usa a voz do próprio aparelho)                                                                                                                     |
| Ajustar a leitura                         | Botão **Acessibilidade** no topo: tamanho do texto, alto contraste, amarelo no preto, fonte de leitura fácil, mais espaço, destacar links e pausar animações. Fica salvo no navegador                  |
| Ver em Libras                             | Botão azul do **VLibras** na lateral direita                                                                                                                                                           |
| Navegar só pelo teclado                   | Atalhos do padrão eMAG: **Alt+1** conteúdo, **Alt+2** menu, **Alt+3** ou **/** busca, **Alt+4** rodapé                                                                                                 |
| Falar com a equipe                        | **Contato** (o formulário abre o WhatsApp com a mensagem pronta), botão de WhatsApp em cada produto ou pedir "atendente" ao Assistente                                                                 |

## Testes

São **119 testes automatizados** (Vitest + Testing Library + axe-core): **64 de unidade** e **55 de integração**. O banco de dados é **simulado**: nos testes ele roda **em cache na memória** e, quando é preciso testar falha, entra um **mock** do Vitest (`vi.fn` / `vi.spyOn`). Também houve uma rodada de **testes de usuário** no site publicado. O relatório completo está em [docs/05-testes.md](docs/05-testes.md).

**Testes de unidade** (uma função ou módulo isolado, sem tela):

| Arquivo                     | O que garante                                                                    |
| --------------------------- | -------------------------------------------------------------------------------- |
| `src/context/cart.test.ts`  | Carrinho: adicionar soma, limite de 20, atualizar e remover, subtotal            |
| `src/lib/pricing.test.ts`   | Cupom: válido, inexistente, valor mínimo; total com desconto e frete             |
| `src/lib/orders.test.ts`    | Finalizar venda (número, preços congelados, cupom, boleto) e cancelar venda      |
| `src/lib/support.test.ts`   | Suporte: protocolo, respostas simuladas, status do pedido, atendimento encerrado |
| `src/lib/db.test.ts`        | Banco em cache: gravar, ler, atualizar, persistir, latência e falha (mock)       |
| `src/lib/search.test.ts`    | Busca: acentos, erro de digitação, sinônimos, produto inexistente                |
| `src/lib/assistant.test.ts` | Assistente: só produto real, pedido vago, fora do escopo, manipulação            |
| `src/data/needs.test.ts`    | Cada situação da página inicial leva à categoria certa                           |

**Testes de integração** (tela + estado + serviços + banco simulado, como o cliente usa):

| Arquivo                                 | O que garante                                                                           |
| --------------------------------------- | --------------------------------------------------------------------------------------- |
| `src/test/cart.test.tsx`                | Carrinho pela tela: adicionar, atualizar quantidade, remover e desfazer                 |
| `src/test/checkout.test.tsx`            | Cupom de desconto, finalizar venda (confere no banco), cancelar venda, banco fora do ar |
| `src/test/support.test.tsx`             | Abrir atendimento, trocar mensagens, retomar após recarregar, encerrar                  |
| `src/test/purchase.test.tsx`            | Fluxo de compra só com teclado e leitor de tela                                         |
| `src/test/routes.test.tsx`              | Cada rota abre a página certa, com h1 e título da aba coerentes                         |
| `src/test/a11y.test.tsx`                | axe-core (WCAG A/AA) sem violações em 18 páginas                                        |
| `src/test/accessibility-tools.test.tsx` | Painel de acessibilidade e atalhos eMAG                                                 |
| `src/test/hero.test.tsx`                | Leque de produtos do topo nunca fica vazio                                              |

```bash
npm test                   # todos os testes
npm run test:unit          # só os de unidade
npm run test:integration   # só os de integração
npx vitest run src/lib/orders.test.ts   # só um arquivo
```

## Inteligência Artificial no projeto

A IA entrou de duas formas, documentadas em detalhe:

- **No produto:** o **Assistente Reapta** recomenda produtos a partir de frases do dia a dia. Ele roda inteiro no navegador, sobre o catálogo real, **sem API de IA externa** (o escopo do grupo é só front-end). Há também textos alternativos das fotos sugeridos por IA e revisados pela equipe. Veja [docs/06-ferramentas-e-integracoes-de-ia.md](docs/06-ferramentas-e-integracoes-de-ia.md).
- **No desenvolvimento:** IA generativa (assistentes de chat na fase de requisitos e o Claude Code na fase de código) como apoio, sempre com validação humana. Os prompts, as versões e o que mudou a cada iteração estão em [docs/07-historico-de-prompts.md](docs/07-historico-de-prompts.md).

## Estrutura do repositório

```
reapta-site/
├── .github/               CI, Dependabot, modelos de issue e de PR
├── docs/                  Documentação do projeto (ver tabela abaixo)
│   ├── prompts/           Prompts originais, guardados como foram escritos
│   ├── entregas/          Relatórios entregues (PDF)
│   └── referencias/       PDFs originais do grupo
├── public/
│   ├── brand/             Logos e foto do topo
│   └── images/produtos/   Fotos dos produtos (640px e 320px)
├── scripts/
│   └── sync-catalog.mjs   Lê a loja atual e gera o catálogo
├── src/
│   ├── components/
│   │   ├── ui/            Peças do Design System (botão, campo, alerta…)
│   │   ├── layout/        Cabeçalho, busca, rodapé, painel de acessibilidade, VLibras
│   │   ├── product/       Card, galeria, preço, tamanhos, botão Ouvir
│   │   └── assistant/     Assistente Reapta (janela de chat)
│   ├── context/           Estado global (carrinho, comparação, avisos) e serviços (pedidos, suporte)
│   ├── data/              Conteúdo: catálogo, contatos, FAQ, textos alternativos
│   ├── lib/               Lógica sem tela: banco simulado, pedidos, cupons, suporte, busca, assistente, frete
│   ├── pages/             Uma página por rota
│   ├── test/              Testes de tela: acessibilidade, rotas, compra
│   ├── routes.tsx         Mapa de rotas
│   └── index.css          Cores e fontes (tokens do Design System)
├── CONTRIBUTING.md        Como o grupo trabalha (branches, commits, PR)
└── DESIGN.md              Design System: cores, tipografia, forma, movimento
```

**Regra simples:** texto e dados em `data/`, lógica em `lib/`, visual em `components/` e `pages/`. Os testes de lógica ficam ao lado do arquivo testado (`search.ts` → `search.test.ts`); os testes de tela ficam em `src/test/`.

## Documentação

| Documento                                                                          | Conteúdo                                                   |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| [01 — Problema e personas](docs/01-problema-e-personas.md)                         | Personas, hipóteses validadas e edge cases                 |
| [02 — Backlog](docs/02-backlog.md)                                                 | Status de cada história de usuário                         |
| [03 — Arquitetura](docs/03-arquitetura.md)                                         | Stack, fluxo de dados, assistente, tratamento de erro      |
| [04 — Auditoria](docs/04-auditoria.md)                                             | Auditoria de acessibilidade, erros e o que foi corrigido   |
| [05 — Testes](docs/05-testes.md)                                                   | Testes automatizados e testes de usuário no site publicado |
| [06 — Ferramentas e integrações de IA](docs/06-ferramentas-e-integracoes-de-ia.md) | APIs, contexto de uso, regras e prompts do assistente      |
| [07 — Histórico de prompts](docs/07-historico-de-prompts.md)                       | Versões dos prompts e alterações em cada iteração          |
| [08 — Guia de estudo do código](docs/08-guia-de-estudo.md)                         | Como o código funciona e perguntas prováveis do mentor     |
| [DESIGN.md](DESIGN.md)                                                             | Design System e decisões de contraste                      |
| [CONTRIBUTING.md](CONTRIBUTING.md)                                                 | Fluxo de branches, commits e checklist de PR               |
| [Documentação original](docs/referencias/Documentacao-Reapta.pdf)                  | Entregável completo do grupo                               |
| [Implementação na Nuvemshop](docs/entregas/Squad1-Implementacao-Nuvemshop.pdf)     | Como levar o protótipo à loja oficial (ABNT)               |

## O que é real e o que é demonstração

- **Real:** produtos, preços, fotos, medidas, textos institucionais e contatos. A consulta de CEP também é real (ViaCEP).
- **Simulado como em produção:** pedidos, cancelamentos e atendimentos são gravados num **banco de dados simulado** (`src/lib/db.ts`) que fica no navegador, com número de pedido, protocolo e atraso de resposta parecido com o de um servidor. Os cupons são de demonstração e as respostas do suporte são automáticas.
- **Não acontece de verdade:** nenhum pagamento é processado, nenhum dado sai do navegador e o cadastro não cria conta. O frete abaixo de R$ 100 tem valor fixo de demonstração (R$ 19,90 para qualquer CEP). O escopo do grupo é **só front-end** (seção 4 da documentação).

## Stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · React Router · Vitest + Testing Library + axe-core · Prettier · oxlint · Netlify

## Equipe

| Papel                                     | Pessoas |
| ----------------------------------------- | ------- |
| Product Owner / Scrum Master / Requisitos | 1       |
| UI/UX                                     | 2       |
| Front-end                                 | 2       |
| Integrações                               | 1       |
| QA e Acessibilidade                       | 1       |
