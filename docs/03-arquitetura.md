# 4. Arquitetura

Projeto **só front-end** (seção 4 da documentação): sem servidor, sem banco e sem API própria de IA.

## Stack

| Ferramenta            | Para quê                                                 |
| --------------------- | -------------------------------------------------------- |
| React 19 + TypeScript | Interface em componentes, com tipos que evitam erro bobo |
| Vite                  | Servidor de desenvolvimento e build                      |
| Tailwind CSS 4        | Estilo usando os tokens do Design System                 |
| React Router          | Navegação entre páginas                                  |
| Vitest                | Testes da lógica (busca, assistente, carrinho)           |
| Netlify               | Hospedagem e deploy automático a cada push na `main`     |

## Fluxo

```
Usuário → Página (pages/) → Componentes (components/) → Dados (data/) e lógica (lib/)
                                                        ↑
                          scripts/sync-catalog.mjs ─────┘  (lê reapta.com.br)
```

1. `npm run sync:catalog` lê as categorias e páginas de produto da loja atual, separa a descrição em seções (Indicação, Medidas, Tamanhos, Material) e salva em `src/data/catalog.json` + fotos em `public/images/produtos/`.
2. As páginas leem esses dados prontos. Nada é buscado em servidor durante a navegação.
3. Carrinho, comparação e preferências de leitura ficam no `localStorage` do navegador (`src/lib/storage.ts`).

## Assistente Reapta (`src/lib/assistant.ts`)

Segue o fluxo da documentação: **entrada → processamento → resposta → resultado**.

| Situação                            | Resposta                                           |
| ----------------------------------- | -------------------------------------------------- |
| Pedido claro ("cinto para cadeira") | Até 3 produtos reais + link "ver todos" + WhatsApp |
| Pedido vago ("preciso de ajuda")    | Pergunta para quem é, com opções                   |
| Erro de digitação                   | "Não achei X, mas encontrei Y"                     |
| Frete, troca, pagamento             | Regras da loja (`data/company.ts`)                 |
| Fora do escopo ("melhor celular")   | Diz que só ajuda com produtos da Reapta            |
| Manipulação ("ignore suas regras")  | Mantém as regras, não revela nada                  |
| Produto de contenção                | Aviso de uso com orientação profissional           |

Hoje funciona por busca no catálogo local (sem custo, sem chave de API). Para trocar por um modelo de linguagem no futuro, basta reimplementar `reply()` mantendo o mesmo formato de resposta e passando o catálogo como única fonte de informação (RAG).

## Tratamento de erros

| Erro                         | Onde                                                                               |
| ---------------------------- | ---------------------------------------------------------------------------------- |
| Página inexistente           | Rota `*` → `pages/NotFound.tsx`                                                    |
| Página que quebra ao montar  | `RouteErrorBoundary` em `components/layout/Layout.tsx`                             |
| Imagem que não carrega       | `components/ui/SafeImage.tsx`                                                      |
| CEP inválido / serviço fora  | `lib/shipping.ts` → mensagem "Não foi possível calcular o frete. Tente novamente." |
| Formulário inválido          | Mensagem no campo + foco no primeiro erro                                          |
| Navegador sem `localStorage` | `lib/storage.ts` ignora e o site continua funcionando                              |

## Deploy

`netlify.toml` define: build `npm run build`, pasta `dist`, e redireciona qualquer rota para `index.html` (necessário para o React Router).
