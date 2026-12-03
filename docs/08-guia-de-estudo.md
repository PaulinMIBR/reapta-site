# 8. Guia de estudo do código

Material para o grupo estudar antes da apresentação. O mentor avisou que vai fazer perguntas sobre o código. Cada resposta aponta o arquivo onde está a explicação.

## 8.1 Mapa em 1 minuto

```
Tela (src/pages)  →  Estado e serviços (src/context)  →  Regras (src/lib)  →  Banco simulado (src/lib/db.ts)
```

| Camada            | Exemplos                                                        | Tem tela? | Tipo de teste |
| ----------------- | --------------------------------------------------------------- | --------- | ------------- |
| Páginas           | `Cart.tsx`, `Checkout.tsx`, `Orders.tsx`, `Support.tsx`         | Sim       | Integração    |
| Estado global     | `StoreContext.tsx` (carrinho), `ServicesContext.tsx` (serviços) | Não       | Integração    |
| Regras de negócio | `cart.ts`, `pricing.ts`, `orders.ts`, `support.ts`              | Não       | Unidade       |
| Dados             | `db.ts` (pedidos, suporte), `catalog.json` (produtos)           | Não       | Unidade       |

## 8.2 Como demonstrar ao vivo

1. `npm test`: mostra os 119 testes passando. Depois `npm run test:unit` (64) e `npm run test:integration` (55).
2. No site: adicione um produto → no carrinho, use **+**, **−** e **Remover** → **Finalizar compra** → cupom **BEMVINDO10** → **Confirmar pedido** (aparece **RPT-1001**).
3. Rodapé → **Meus pedidos** → **Cancelar pedido**.
4. Rodapé → **Atendimento** → abra um atendimento e pergunte _"qual o status do pedido RPT-1001?"_. A resposta vem do banco.

Dica: no navegador, DevTools → Application → Local Storage mostra `reapta:db:pedidos` e `reapta:db:suporte`, o "banco" por dentro.

## 8.3 Perguntas prováveis e respostas

### Testes

**1. Qual a diferença entre teste de unidade e de integração aqui?**
Unidade testa uma função sozinha, sem tela. Exemplo: `orders.test.ts` chama `orders.finalize()` e confere o pedido. Integração monta o site inteiro numa rota e age como o cliente: clica, digita e confere a tela **e** o banco. Exemplo: `checkout.test.tsx`.

**2. Como vocês simularam o banco de dados?**
`src/lib/db.ts` é um banco de documentos com **cache em memória** e um **driver** de armazenamento. No site o driver é o `localStorage`; nos testes é `memoryDriver()`, que começa vazio a cada teste. A interface é a mesma (`list`, `get`, `insert`, `update`), então o código da venda não sabe qual banco está usando.

**3. Onde entra o mock?**
Em dois lugares: em `db.test.ts`, o driver é um objeto com `vi.fn()` para conferir que o banco grava na chave certa e para simular "disco cheio". Em `checkout.test.tsx` e `orders.test.ts`, `vi.spyOn(db.orders, 'insert').mockRejectedValue(...)` faz o banco falhar e o teste confere que a tela mostra o erro e **não** esvazia o carrinho.

**4. Por que cada teste começa com banco limpo?**
`createServices()` cria um banco novo em memória a cada teste e `afterEach(() => localStorage.clear())` limpa o navegador simulado. Assim um teste não interfere no outro.

**5. Como o teste de integração "monta o site"?**
`src/test/render.tsx` (`renderRoute`) cria um roteador em memória com todas as rotas, o `ServicesProvider` (com o banco simulado) e o `StoreProvider`. Dá para passar `services` prontos, por exemplo um banco que já tem um pedido.

**6. O que o `waitFor` e o `findBy...` fazem?**
Esperam a tela mudar. Gravações e respostas do banco são assíncronas (`Promise`), então o teste espera o texto aparecer em vez de conferir na hora.

### Carrinho

**7. Como o carrinho adiciona, remove e atualiza a quantidade?**
Por um **reducer** puro em `src/context/cart.ts`: ações `add`, `set`, `remove` e `clear`. `add` do mesmo produto e tamanho soma a quantidade em vez de duplicar a linha. `set` com 0 remove. Tudo é limitado a 20 (`MAX_QTD`).

**8. Por que reducer?**
É uma função pura (mesma entrada, mesma saída), fácil de testar sem tela (`cart.test.ts`). O React usa ela com `useReducer` no `StoreContext.tsx`, e um `useEffect` salva o carrinho no `localStorage`.

**9. O preço do carrinho vem de onde?**
O carrinho guarda só `productId`, `variantId` e quantidade. O preço é buscado no catálogo em `resolveLines()`. Se um produto sair do catálogo, a linha some em vez de quebrar a página.

### Checkout

**10. Como o desconto é calculado?**
`src/lib/pricing.ts`. `validateCoupon()` confere se o cupom existe e se o subtotal atinge o mínimo. `computeTotals()` calcula desconto percentual sobre o subtotal, frete (grátis a partir de R$ 100 ou com FRETEGRATIS) e total, arredondando em centavos.

**11. O que acontece quando clico em "Confirmar pedido"?**
`Checkout.tsx` valida o formulário. Se estiver certo, chama `orders.finalize()` (`src/lib/orders.ts`), que valida o cupom de novo, gera o número `RPT-1001…`, **copia o preço de cada item para o pedido** e grava no banco. Se der certo, o carrinho é esvaziado e aparece o número. Se der erro, o carrinho fica como estava.

**12. Por que copiar o preço para dentro do pedido?**
Se o preço do catálogo mudar amanhã, o pedido de hoje continua com o valor que o cliente pagou. É o que um sistema real faz.

**13. Quais pedidos podem ser cancelados?**
`canCancel()` em `orders.ts`: só "Confirmado" e "Aguardando pagamento". Pedido "Enviado" vira troca/devolução, e cancelar duas vezes dá erro. O motivo e a data ficam gravados.

**14. Por que boleto fica "Aguardando pagamento"?**
Na simulação, Pix e cartão aprovam na hora; boleto só confirma depois de compensado.

### Suporte

**15. Como funcionam as mensagens simuladas?**
`src/lib/support.ts`. `open()` cria o atendimento com protocolo `SUP-1001…`, grava a mensagem do cliente e uma resposta. `send()` grava a mensagem e a resposta de `agentAnswer()`, que segue regras: número de pedido → consulta o **status real** no banco; troca → regra de 7 dias; produto → usa o Assistente Reapta (só catálogo real); sem regra → encaminha para uma pessoa no WhatsApp.

**16. A conversa some ao recarregar?**
Não. O protocolo do atendimento aberto fica salvo e a página busca o atendimento no banco ao abrir (teste "a conversa continua depois de recarregar").

### Geral

**17. Usaram alguma API de IA?**
Não. O escopo é só front-end, sem chave de API nem servidor. O Assistente e o suporte funcionam por regras e busca no catálogo, no navegador. O documento 06 traz o prompt que seria usado se um dia trocassem por um modelo de linguagem.

**18. Como trocariam o banco simulado por um real?**
Reescrevendo só `db.ts` para chamar uma API (por exemplo, `fetch` para um servidor). Serviços, telas e a maioria dos testes continuam iguais, porque dependem só da interface `list/get/insert/update`.

**19. O que garante que um erro não chegue ao site no ar?**
O GitHub Actions (`.github/workflows/ci.yml`) roda formatação, lint, tipos, os 119 testes e o build em todo Pull Request. O Netlify só publica o que entra na `main`.

**20. Onde a IA ajudou e como vocês garantiram a qualidade?**
Ver docs 06 e 07. Todo código gerado foi revisado, cada pedido virou um commit pequeno, e os testes automatizados mais os testes de usuário conferem o comportamento.
