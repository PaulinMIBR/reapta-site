# Reapta — Reestilização do site

[![CI](https://github.com/PaulinMIBR/reapta-site/actions/workflows/ci.yml/badge.svg)](https://github.com/PaulinMIBR/reapta-site/actions/workflows/ci.yml)
[![Netlify](https://img.shields.io/badge/site-reapta.netlify.app-FF7A00)](https://reapta.netlify.app)

Protótipo do novo site da **Reapta Soluções Inclusivas** (Brasília-DF), loja de roupas e acessórios adaptados para cadeirantes, pessoas acamadas, idosos, crianças e cuidadores.

**Site no ar:** https://reapta.netlify.app · Loja oficial: [reapta.com.br](https://www.reapta.com.br)

> Trabalho acadêmico. Marca, fotos e textos dos produtos pertencem à Reapta.

---

## O problema e a solução

|              |                                                                                                                                                                                                                |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Problema** | O site atual tem textos e fotos desatualizados, informações de uso pouco claras e links quebrados. A dúvida mais comum dos clientes é _"esse produto resolve a minha situação?"_ (entrevista com a Reapta).    |
| **Solução**  | Front-end novo e acessível (WCAG 2.1 AA), com busca por **necessidade**, páginas de produto organizadas (indicação, medidas, material) e um **Assistente Reapta** que responde só com dados reais do catálogo. |

## Destaques

- **Acessibilidade:** painel com tamanho do texto, alto contraste, amarelo no preto, fonte de leitura fácil, espaçamento e pausa de animações; VLibras; botão "Ouvir" nos produtos; atalhos do padrão eMAG (Alt+1 a Alt+4); textos alternativos descritivos; axe-core em todas as páginas no CI. Detalhes em [/acessibilidade](https://reapta.netlify.app/acessibilidade).
- **Busca que entende o cliente:** tolera erro de digitação ("cadera de rodas"), entende sinônimos ("cadeirante", "acamado") e sugere produtos enquanto digita.
- **Assistente Reapta:** recomenda só produtos do catálogo, admite quando não sabe, recusa assunto fora do escopo e passa para o WhatsApp.
- **Catálogo real:** 42 produtos sincronizados de reapta.com.br por script, com descrições separadas em seções e erros de digitação corrigidos.

## Como rodar

Precisa do [Node.js 22](https://nodejs.org) (versão em `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:5173
```

| Comando                | O que faz                                                    |
| ---------------------- | ------------------------------------------------------------ |
| `npm run dev`          | Site em modo desenvolvimento (atualiza sozinho ao salvar)    |
| `npm run build`        | Gera a versão final em `dist/`                               |
| `npm run check`        | Formatação + lint + tipos + testes. **Rode antes de um PR.** |
| `npm run format`       | Arruma a formatação de todos os arquivos (Prettier)          |
| `npm run sync:catalog` | Baixa de novo produtos e fotos de reapta.com.br              |

## Estrutura

```
reapta-site/
├── .github/               CI, Dependabot, modelos de issue e de PR
├── docs/                  Problema e personas, backlog, arquitetura, auditoria
│   └── referencias/       PDFs originais do grupo
├── public/
│   ├── brand/             Logos e foto do topo
│   └── images/produtos/   Fotos dos produtos (640px e 320px)
├── scripts/
│   └── sync-catalog.mjs   Lê a loja atual e gera o catálogo
├── src/
│   ├── components/
│   │   ├── ui/            Peças do Design System (botão, campo, alerta…)
│   │   ├── layout/        Cabeçalho, busca, rodapé, navegação, VLibras
│   │   ├── product/       Card, galeria, preço, tabela de medidas
│   │   └── assistant/     Assistente Reapta (chat)
│   ├── context/           Estado global: carrinho, comparação, avisos
│   ├── data/              Conteúdo: catálogo, contatos, FAQ, textos alternativos
│   ├── lib/               Lógica sem tela: busca, assistente, frete
│   ├── pages/             Uma página por rota
│   ├── test/              Testes de acessibilidade e do fluxo de compra
│   ├── routes.tsx         Mapa de rotas
│   └── index.css          Cores e fontes (tokens do Design System)
├── CONTRIBUTING.md        Como o grupo trabalha (branches, commits, PR)
└── DESIGN.md              Design System: cores, tipografia, forma, movimento
```

**Regra simples:** texto e dados em `data/`, lógica em `lib/`, visual em `components/` e `pages/`.

## Documentação

| Documento                                                         | Conteúdo                                              |
| ----------------------------------------------------------------- | ----------------------------------------------------- |
| [01 — Problema e personas](docs/01-problema-e-personas.md)        | Personas, hipóteses validadas e edge cases            |
| [02 — Backlog](docs/02-backlog.md)                                | Status de cada história de usuário                    |
| [03 — Arquitetura](docs/03-arquitetura.md)                        | Stack, fluxo de dados, assistente, tratamento de erro |
| [04 — Auditoria](docs/04-auditoria.md)                            | Testes de acessibilidade, erros e o que foi corrigido |
| [DESIGN.md](DESIGN.md)                                            | Design System e decisões de contraste                 |
| [Documentação original](docs/referencias/Documentacao-Reapta.pdf) | Entregável completo do grupo, com registro de prompts |

## O que é real e o que é demonstração

- **Real:** produtos, preços, fotos, medidas, textos institucionais e contatos.
- **Demonstração:** carrinho, checkout e cadastro funcionam só na tela. Nenhum pedido é enviado e nenhum pagamento é processado. O escopo do grupo é **só front-end** (seção 4 da documentação).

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

A IA foi usada como apoio (pesquisa, requisitos, código e revisão), sempre com validação humana. O registro dos prompts está na seção 5 da documentação original.
