# Como contribuir

Guia curto para os 7 integrantes trabalharem sem um atrapalhar o outro.

## 1. Primeira vez

```bash
git clone <url-do-repositorio>
cd reapta-site
npm install
npm run dev
```

## 2. Fluxo de cada tarefa

A `main` é sempre a versão que está no ar. **Ninguém commita direto nela.**

```bash
git checkout main
git pull                                  # pega o que os colegas já subiram
git checkout -b feat/filtro-por-material  # cria sua branch
# ... trabalha ...
npm run format                            # arruma a formatação
npm run check                             # formatação + lint + tipos + testes precisam passar
git add .
git commit -m "feat: filtro por material no catálogo"
git push -u origin feat/filtro-por-material
```

Depois abra um **Pull Request** no GitHub. Pelo menos 1 colega revisa antes de juntar na `main`. Ao juntar, o Netlify publica sozinho.

### Nome da branch

| Prefixo  | Quando usar                     | Exemplo                   |
| -------- | ------------------------------- | ------------------------- |
| `feat/`  | funcionalidade nova             | `feat/avaliacoes`         |
| `fix/`   | correção de erro                | `fix/foco-menu-mobile`    |
| `docs/`  | só documentação                 | `docs/atualiza-backlog`   |
| `style/` | ajuste visual, sem mudar lógica | `style/espacamento-cards` |

### Mensagem de commit

Mesmo prefixo + o que mudou, no presente: `fix: botão comprar sem nome acessível`.

## 3. Onde mexer

| Quero...                                      | Arquivo                                                 |
| --------------------------------------------- | ------------------------------------------------------- |
| Mudar um texto institucional, telefone, prazo | `src/data/company.ts`                                   |
| Adicionar pergunta no FAQ                     | `src/data/faq.ts`                                       |
| Adicionar avaliação real de cliente           | `src/data/reviews.ts`                                   |
| Mudar cor ou fonte                            | `src/index.css` (bloco `@theme`)                        |
| Criar componente reutilizável                 | `src/components/ui/`                                    |
| Criar página nova                             | `src/pages/` + rota em `src/routes.tsx`                 |
| Atualizar produtos                            | `npm run sync:catalog` (não edite `catalog.json` à mão) |

## 4. Checklist antes do PR

- [ ] `npm run check` passou
- [ ] Testei no celular (ou no DevTools com 375px de largura) sem rolagem para os lados
- [ ] Naveguei só com o teclado (Tab, Enter, Esc) e o foco ficou visível
- [ ] Imagens novas têm `alt` descritivo (ou `alt=""` se forem decorativas)
- [ ] Nenhuma informação de produto foi inventada (preço, medida, indicação)

## 5. Regra de ouro da IA

Pode usar IA para gerar código e texto, mas **você precisa entender e revisar o que entrega** (documentação, seção 5.3). Informação de produto só vale se vier da Reapta.
