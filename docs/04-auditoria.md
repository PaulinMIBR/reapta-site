# 4. Auditoria de acessibilidade, erros e melhorias

Revisão do site inteiro feita em 01/10/2026. Prioridade: 🔴 corrigir já · 🟠 próxima sprint · 🟢 quando der.

## Status das correções

| Item                                                                           | Status                                                               |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Erros 1, 2, 3, 5 e 6                                                           | ✅ corrigidos                                                        |
| Erro 4 (pausa da frase do topo)                                                | ⚠️ decisão do grupo: sem botão de pausa                              |
| Texto alternativo das 40 fotos principais                                      | ✅ escrito pela IA (`src/data/alt-text.ts`), **falta revisão do QA** |
| Foto ampliada, VLibras, Comprar agora, Desfazer, Compartilhar                  | ✅                                                                   |
| Glossário e guia Como medir                                                    | ✅ `/ajuda/glossario` e `/ajuda/como-medir`                          |
| Erros de digitação, CAIXA ALTA, frases de pressão, categoria Cadeira de rodas  | ✅ corrigidos no `sync-catalog`                                      |
| Fotos leves (320px) para celular                                               | ✅ `srcset`                                                          |
| JS principal de 467 KB                                                         | ✅ dividido: páginas 72 KB + bibliotecas + catálogo em cache         |
| Sugestões na busca, pedir orçamento, descrição por página                      | ✅                                                                   |
| axe-core no CI + testes do fluxo de compra                                     | ✅ `src/test/`                                                       |
| 21 produtos sem indicação, 2 sem foto, avaliações reais, link quebrado da loja | ⏳ dependem da Reapta                                                |

## Como foi testado

| Teste                                                                         | Resultado                                               |
| ----------------------------------------------------------------------------- | ------------------------------------------------------- |
| **axe-core** (WCAG 2.0/2.1/2.2 A e AA + boas práticas) em 15 páginas          | 2 tipos de problema (itens 2 e 3 abaixo)                |
| Celular de **320px** com texto no tamanho máximo do site (125%)               | Nenhuma rolagem lateral em 8 páginas                    |
| **Teclado**: abrir/fechar assistente, escolher tamanho, adicionar ao carrinho | Funciona; foco entra no chat e volta ao botão ao fechar |
| Título da aba muda a cada página                                              | ✅                                                      |
| Ordem do Tab no topo                                                          | Começa por "Pular para o conteúdo" ✅                   |
| Revisão manual do código com as personas                                      | Itens abaixo                                            |

> Ferramentas automáticas pegam ~30% dos problemas. Antes da entrega, testar com leitor de tela real: **NVDA** (Windows) e **VoiceOver** (iPhone/Mac).

## 🔴 Erros para corrigir já

| #   | Problema                                                                                                                                                       | Quem é afetado                               | Onde                                        | Critério WCAG       |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------- | ------------------- |
| 1   | Na página Ajuda, 3 das 4 seções apontam o rótulo para um ID com espaços ("faq-Escolha do produto"), que não existe. O leitor de tela anuncia a seção sem nome. | Cegos                                        | `pages/Help.tsx`                            | 1.3.1               |
| 2   | Links dentro de texto (ex.: e-mail em Trocas) não são sublinhados: só a cor indica que é link.                                                                 | Daltônicos, baixa visão                      | `index.css` (regra `a`)                     | 1.4.1               |
| 3   | Carrinho vazio, checkout vazio e página 404 não têm título principal (h1).                                                                                     | Leitor de tela (navega por títulos)          | `components/ui/Feedback.tsx` (`EmptyState`) | 1.3.1 / boa prática |
| 4   | A frase do topo troca sozinha e não há botão de pausar (removido a pedido).                                                                                    | Deficiência cognitiva, TDAH, leitores lentos | `pages/Home.tsx`                            | 2.2.2               |
| 5   | Ao tentar adicionar sem escolher tamanho, a mensagem aparece, mas o foco não vai até as opções de tamanho.                                                     | Cegos, teclado                               | `pages/ProductPage.tsx`                     | 3.3.1               |
| 6   | O botão flutuante "Assistente Reapta" cobre conteúdo no canto inferior direito (ex.: card "Tire a dúvida antes").                                              | Todos, baixa visão com zoom                  | `AssistantWidget.tsx`                       | 1.4.10 / 2.4.11     |

O item 4 é uma escolha consciente do grupo. Se mantido, registrar na apresentação como desvio conhecido.

## 🟠 Acessibilidade por tipo de deficiência

### Deficiência visual (cegos e baixa visão)

- **Texto alternativo real nas fotos.** As 152 fotos estão com alt provisório ("Tábua de transferência — foto 1"). A história 2.2 pede descrição de verdade. Começar pela 1ª foto de cada produto (42). Fluxo da documentação: IA sugere, QA revisa, marca `revisado: true` no catálogo.
- **Zoom na foto do produto** (abrir em tela cheia, ampliar com pinça) para quem tem baixa visão.
- **Testar o modo alto contraste** com usuário real; hoje ele escurece só textos e bordas.

### Deficiência auditiva

- **VLibras** (widget gratuito do governo, tradução para Libras). Atende a história 2.3.
- Se a Reapta tiver vídeos (há um no YouTube), publicar com **legenda e transcrição**.

### Deficiência motora

- Áreas de toque ≥ 44px já atendidas ✅.
- **Menos passos para comprar:** botão "Comprar agora" que vai direto ao checkout.
- **Desfazer em vez de confirmar:** ao remover item do carrinho, o aviso ganha "Desfazer".

### Deficiência cognitiva e pouca familiaridade digital (Dona Lúcia)

- **Linguagem simples nas descrições** que vieram da loja: tirar CAIXA ALTA ("O CINTO CONTENSOR PÉLVICO POSSUI…"), frases de pressão ("Os estoques são limitados!") e jargão.
- **Glossário curto** para termos técnicos: "contenção mecânica", "preensão palmar", "sonda vesical".
- **Guia "Como medir"** com ilustração por tipo de produto (a troca por tamanho errado foi o problema validado na entrevista).

## 🟠 Erros de conteúdo (vêm da loja atual)

- **8 erros de digitação:** "defiência", "dezenho", "obejtos", "tranferências", "mecância", "imperveavel", "impermeravel", "contensão" (o certo é "contenção").
- **21 de 42 produtos** sem "para quem é indicado"; 2 sem medidas. O site avisa, mas é preciso pedir à Reapta.
- **2 produtos sem foto:** os kits de contenção para cama hospitalar.
- **Categoria "Cadeira de rodas"** mostra Tábua, Capa de tábua e Bolsa (herdado da categoria "colete" da loja). Revisar o mapeamento em `scripts/sync-catalog.mjs`.
- **Link quebrado na loja oficial:** "Bolsa para cadeira de rodas com velcro" (erro 404). Avisar a Reapta.

## 🟢 Melhorias do site

### Desempenho (conexão lenta, edge case 12)

- O JavaScript principal tem **467 KB** porque o catálogo inteiro vai junto. Carregar `catalog.json` à parte deixa a primeira tela mais rápida no 3G.
- Fotos sempre em 640px (9 MB no total). Usar `srcset` com 320px para celular.

### Funcionalidades

- **Sugestões enquanto digita** na busca.
- **Filtro "Para quem é"** no catálogo (cadeirante, acamado, criança…).
- **Pedir orçamento** a partir da tela Comparar, com a lista pronta no WhatsApp (persona Fernanda, compradora de clínica).
- **Compartilhar produto** pelo WhatsApp (o familiar manda para quem decide).
- **Avaliações reais:** pedir à Reapta depoimentos autorizados (`src/data/reviews.ts` já está pronto).

### Qualidade do código

- **Rodar o axe no CI** para nenhum PR piorar a acessibilidade.
- **Testes de tela** (Testing Library) para carrinho e checkout; hoje os testes cobrem só a lógica.
- **SEO:** descrição e imagem de compartilhamento por página.
