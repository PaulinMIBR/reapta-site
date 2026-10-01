# Reapta — Reestilização do site

Protótipo do novo site da **Reapta Soluções Inclusivas** (Brasília-DF), loja de roupas e acessórios adaptados para cadeirantes, pessoas acamadas, idosos, crianças e cuidadores.

Trabalho acadêmico. A loja oficial continua em [reapta.com.br](https://www.reapta.com.br).

> **Site no ar:** _link do Netlify aqui depois do primeiro deploy_

---

## O problema e a solução (resumo)

| | |
|---|---|
| **Problema** | O site atual tem textos e fotos desatualizados, informações de uso pouco claras e links quebrados. A dúvida mais comum dos clientes é *"esse produto resolve a minha situação?"* (entrevista com a Reapta). |
| **Solução** | Front-end novo, acessível (WCAG 2.1 AA), com busca por **necessidade**, páginas de produto organizadas (indicação, medidas, material) e um **Assistente Reapta** que só responde com dados reais do catálogo. |

Detalhes em [`docs/`](docs/).

## Como rodar

Precisa do [Node.js 20+](https://nodejs.org).

```bash
npm install      # instala as dependências (só na primeira vez)
npm run dev      # abre o site em http://localhost:5173
```

| Comando | O que faz |
|---|---|
| `npm run dev` | Site em modo desenvolvimento (atualiza sozinho ao salvar) |
| `npm run build` | Gera a versão final em `dist/` (é o que vai pro Netlify) |
| `npm run check` | Lint + tipos + testes. **Rode antes de abrir um PR.** |
| `npm run sync:catalog` | Baixa de novo produtos e fotos de reapta.com.br |

## Estrutura de pastas

```
reapta-site/
├── PRODUCT.md               Quem usa, para quê, o que não pode ser inventado
├── DESIGN.md                Design System: cores, tipografia, forma, movimento
├── docs/                    Problema/personas, backlog, arquitetura e auditoria
│   └── referencias/         PDFs originais entregues pelo grupo
├── public/
│   ├── brand/               Logos da Reapta
│   └── images/produtos/     Fotos dos produtos (geradas pelo sync)
├── scripts/
│   └── sync-catalog.mjs     Lê a loja atual e gera o catálogo
└── src/
    ├── data/                Conteúdo: catálogo, contatos, FAQ, necessidades
    ├── lib/                 Lógica sem tela: busca, assistente, frete
    ├── context/             Estado global: carrinho, comparação, avisos
    ├── components/
    │   ├── ui/              Peças do Design System (botão, campo, alerta…)
    │   ├── layout/          Cabeçalho, rodapé, navegação
    │   ├── product/         Card, galeria, preço, tabela de medidas
    │   └── assistant/       Assistente Reapta (chat)
    ├── pages/               Uma página por rota
    ├── App.tsx              Rotas do site
    └── index.css            Cores e fontes (tokens do Design System)
```

**Regra simples:** texto e dados ficam em `data/`, lógica em `lib/`, visual em `components/` e `pages/`.

## Onde cada requisito da documentação foi atendido

| Documentação | No código |
|---|---|
| Personas e cenários de uso | Hero "Procuro algo para…" (`pages/Home.tsx`), filtros por tamanho/lado/preço (`pages/Catalog.tsx`) |
| Edge cases: busca com erro, produto inexistente | `lib/search.ts` (tolera erro de digitação e sugere "Você quis dizer…") |
| Edge cases: categoria vazia, link quebrado, imagem que não carrega | `EmptyState`, `pages/NotFound.tsx`, `components/ui/SafeImage.tsx` |
| IA não inventa, admite quando não sabe, recusa fora do escopo e manipulação | `lib/assistant.ts` + testes em `lib/assistant.test.ts` |
| Épico 1 — Catálogo | `pages/Catalog.tsx`, `pages/ProductPage.tsx`, `pages/Compare.tsx` |
| Épico 2 — Acessibilidade | Foco visível, leitor de tela, ajuste de fonte e alto contraste (barra do topo) |
| Épico 3 — Confiança e compra | FAQ, contato via WhatsApp, avaliações, carrinho e checkout (visual) |
| Épico 4 — Gestão interna | Fora do escopo do front-end (ver `docs/02-backlog.md`) |
| Design System (cores, tipografia, componentes, feedback) | `src/index.css` e `components/ui/` — regras em [`DESIGN.md`](DESIGN.md) |
| Stack React + TypeScript + Git | Vite + React 19 + TypeScript + Tailwind CSS |

## O que é real e o que é demonstração

- **Real:** produtos, preços, fotos, medidas, textos institucionais e contatos (copiados da loja atual pelo `sync-catalog`).
- **Demonstração:** carrinho, checkout e cadastro funcionam só na tela. Nenhum pedido é enviado e nenhum pagamento é processado. O escopo do grupo é **só front-end** (seção 4 da documentação).

## Equipe e fluxo de trabalho

Como contribuir, padrão de branches e de commits: [`CONTRIBUTING.md`](CONTRIBUTING.md).

| Papel | Pessoas |
|---|---|
| Product Owner / Scrum Master / Requisitos | 1 |
| UI/UX | 2 |
| Front-end | 2 |
| Integrações | 1 |
| QA e Acessibilidade | 1 |

## Uso de IA no projeto

A IA foi usada como apoio (pesquisa, requisitos, código e revisão), sempre com validação humana. Registro completo dos prompts na seção 5 da [documentação original](docs/referencias/Documentacao-Reapta.pdf).
