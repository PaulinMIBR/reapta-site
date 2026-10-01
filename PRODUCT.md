# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Famílias e cuidadores (comprador principal, quase nunca o usuário final), pessoas com deficiência ou mobilidade reduzida, idosos com pouca familiaridade digital e profissionais de saúde/compradores de clínica. Personas: Mariana, Carlos, Dona Lúcia, Fernanda (`docs/01-problema-e-personas.md`).

## Product Purpose

Protótipo acadêmico do novo site da Reapta Soluções Inclusivas (Brasília-DF). Sucesso: o visitante entende em segundos se um produto resolve a sua situação e chega à compra ou ao WhatsApp sem ajuda.

## Positioning

Produtos idealizados por uma técnica em enfermagem e cuidadora de idosos (Silvia Alencar), feitos e acompanhados pela própria Reapta; alguns sob encomenda. Atendimento humano pelo WhatsApp antes da compra.

## Capabilities and Constraints

- Escopo só front-end: sem servidor, sem pagamento real, sem API de IA. Carrinho, checkout e cadastro são demonstração.
- Catálogo real (42 produtos) gerado de reapta.com.br por `scripts/sync-catalog.mjs`.
- Assistente Reapta responde apenas com dados do catálogo.

## Brand Commitments

- Nome Reapta, logo laranja "Roupas e acessórios adaptados".
- Documentação do grupo fixa: fonte Inter, laranja #FF7A00 como cor de ação, neutros, WCAG 2.1 AA, botões de 48px.
- Referência visual escolhida pelo usuário: **bem perto do Banco Inter** (laranja em grandes áreas, títulos grandes, cantos arredondados, seções alternando cor e branco, movimento suave), sem copiar a identidade do banco.

## Evidence on Hand

Fotos, preços, medidas e textos dos produtos (`src/data/catalog.json`, `public/images/produtos/`); textos institucionais e contatos (`src/data/company.ts`). **Não existem** avaliações de clientes, depoimentos ou números de vendas: nunca inventar.

## Product Principles

1. Responder "isso serve para a minha situação?" antes de vender.
2. Nada de informação de produto inventada; o que falta é dito.
3. Toda ação tem saída humana (WhatsApp).
4. Acessível por padrão: quem tem pouca familiaridade digital navega sozinho.

## Accessibility & Inclusion

WCAG 2.1 AA. Fonte mínima 16px em informação importante, foco visível de 2px, áreas de toque ≥ 44px, estado nunca só por cor, navegação completa por teclado e leitor de tela, ajuste de tamanho de texto e alto contraste.
