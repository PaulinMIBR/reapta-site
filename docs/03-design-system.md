# 3. Design System

Baseado na seção 3c da documentação. Os valores vivem em `src/index.css` (bloco `@theme`) e viram classes do Tailwind (`bg-brand`, `text-ink`…).

## Cores

| Token | HEX | Uso |
|---|---|---|
| `brand` | `#FF7A00` | Botão principal, destaques, faixa do hero |
| `brand-soft` | `#FFF0E0` | Fundos de destaque |
| `brand-strong` | `#CC5F00` | Detalhes de hover |
| `brand-ink` | `#A84A00` | **Texto** laranja sobre fundo claro (links) |
| `ink` | `#1F1F1F` | Títulos e texto |
| `muted` | `#5F6368` | Texto secundário |
| `line` | `#E6E6E6` | Bordas |
| `success` / `danger` / `warning` | `#16803C` / `#C62828` / `#A15C00` | Mensagens do sistema |

### Decisão de acessibilidade (importante)

A documentação pede **WCAG 2.1 AA** e também botão laranja com texto branco. As duas coisas não cabem juntas:

| Combinação | Contraste | AA (mín. 4,5:1) |
|---|---|---|
| Branco sobre `#FF7A00` | 2,6:1 | ❌ |
| Preto `#1F1F1F` sobre `#FF7A00` | 6,3:1 | ✅ |
| `#CC5F00` sobre branco (texto) | 4,0:1 | ❌ |
| `#A84A00` sobre branco (texto) | 5,8:1 | ✅ |

Por isso: **botão laranja usa texto preto** e **texto laranja usa `brand-ink`**. A cor da marca continua a mesma.

## Tipografia

Inter. H1 32px · H2 24px · H3 20px (semibold). Texto 16px, auxiliar 14px, nunca menor. O título do hero é maior (até 60px) por ser o elemento principal da página.

## Componentes (`src/components/ui/`)

| Componente | Arquivo | Regra |
|---|---|---|
| Botão | `Button.tsx` | 48px de altura, raio 10px; `primary`, `secondary`, `quiet`, `dark` |
| Campo | `Field.tsx` | Label sempre visível; erro com ícone + texto |
| Mensagem | `Feedback.tsx` → `Alert` | Ícone + texto + cor (nunca só cor) |
| Estado vazio | `Feedback.tsx` → `EmptyState` | Explica o que houve + próximo passo |
| Aviso flutuante | `Toaster.tsx` | "Produto adicionado ao carrinho!" com atalho |
| Pergunta/resposta | `Accordion.tsx` | `<details>` nativo |
| Imagem | `SafeImage.tsx` | Mostra o `alt` se a foto falhar |

## Estados

Normal · Hover (fundo/borda) · **Foco: contorno de 2px** · Pressionado (`scale 0.98`) · Desabilitado (opaco, com motivo) · Carregando (ícone girando, botão bloqueado contra clique duplo).

## Regras rápidas

- Laranja é a cor de ação. Não usar para texto longo.
- Não comunicar estado só por cor.
- Área de clique mínima de 44 × 44px.
- Sempre mostrar o resultado de uma ação.
- Testar em 375px de largura sem rolagem lateral.
