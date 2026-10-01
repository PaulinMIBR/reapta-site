# Design System — Reapta

Baseado na seção 3c da documentação do grupo e na referência "bem perto do Banco Inter". Os valores vivem em `src/index.css` (bloco `@theme`) e viram classes do Tailwind (`bg-brand`, `text-ink`, `rounded-card`…).

## Mundo visual

Laranja saturado é dono de **áreas inteiras** (hero e uma faixa de chamada), não só de botões. O resto alterna branco e um cinza claro de "aplicativo" (`canvas`). Uma faixa preta (`ink`) quebra o ritmo uma vez por página. Cards brancos com raio grande, sem borda, sombra suave com deslocamento. Fotos de produto têm fundo branco: sobre o cinza usam `mix-blend-multiply` para o fundo sumir.

## Cores

| Token                            | HEX                               | Uso                                 |
| -------------------------------- | --------------------------------- | ----------------------------------- |
| `brand`                          | `#FF7A00`                         | Áreas de destaque, botão principal  |
| `brand-soft`                     | `#FFF0E0`                         | Fundo de chamadas                   |
| `brand-ink`                      | `#A84A00`                         | **Texto** laranja sobre fundo claro |
| `ink`                            | `#1F1F1F`                         | Texto, faixa escura, botão escuro   |
| `muted`                          | `#5F6368`                         | Texto secundário                    |
| `canvas`                         | `#F4F4F6`                         | Seções cinza e fundo das fotos      |
| `line`                           | `#E6E6E6`                         | Bordas de campos e divisores        |
| `success` · `danger` · `warning` | `#16803C` · `#C62828` · `#A15C00` | Mensagens do sistema                |

### Decisão de acessibilidade

A documentação pede WCAG 2.1 AA **e** botão laranja com texto branco. As duas coisas não cabem juntas:

| Combinação                | Contraste | AA                                        |
| ------------------------- | --------- | ----------------------------------------- |
| Branco sobre `#FF7A00`    | 2,6:1     | ❌ (nem para texto grande, que exige 3:1) |
| `#1F1F1F` sobre `#FF7A00` | 6,3:1     | ✅                                        |
| `#CC5F00` sobre branco    | 4,0:1     | ❌                                        |
| `#A84A00` sobre branco    | 5,8:1     | ✅                                        |

Por isso **todo texto sobre laranja é preto** e texto laranja usa `brand-ink`. A cor da marca não muda.

## Tipografia

Inter (variável). Títulos 700–800 com tracking −0,03em. Escala: no hero, "Procuro algo para" 24→30px semibold e a situação 44→68px extrabold em branco num cartão preto levemente inclinado, com a palavra-chave em laranja (16:1 e 6,3:1) · título de seção 28→44px · H1 de página 32→40px · H3 20px · texto 16–18px · auxiliar 14px (nunca menor).

## Forma

| Elemento      | Regra                                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Botão         | 48px de altura (56px no hero), raio 10px. `primary` laranja/texto preto, `dark` preto/texto branco, `secondary` contorno |
| Card          | Raio 24px, branco, sem borda; sombra `0 8px 24px -12px`                                                                  |
| Chip / filtro | Pílula, 44px de altura mínima                                                                                            |
| Campo         | 48px, raio 10px, label sempre visível                                                                                    |
| Mensagem      | Fundo suave + ícone + texto. Sem faixa colorida lateral                                                                  |

## Movimento

- **Momento principal:** a frase do hero ("Procuro algo para ___") troca de situação sozinha a cada 4,2s (`swap`, desfocado → nítido); uma barra de progresso preta embaixo mostra quando vem a próxima e é ela que dispara a troca e os produtos daquela situação entram em leque (`deal`, 640ms, ease-out exponencial). Pausa com o foco do teclado no hero e para de vez com "Pausar animações" no painel de Acessibilidade. Com "reduzir movimento" ligado, a frase troca sem animação. Nada no hero é clicável para trocar a frase.
- **Feedback:** hover dos cards (sobe 4px, foto aumenta 4%), aviso flutuante desliza de baixo, painel do assistente sobe.
- Nada de animação de entrada repetida em toda seção. `prefers-reduced-motion` desliga tudo.

## Estados

Normal · Hover · **Foco: contorno de 2px preto** · Pressionado (escala 0,98) · Desabilitado (com motivo) · Carregando (ícone girando, sem clique duplo) · Vazio (explica + próximo passo) · Erro (diz o problema e como resolver).

## Regras rápidas

- Laranja é cor de área e de ação, nunca de texto longo.
- Estado nunca só por cor.
- Área de clique ≥ 44 × 44px.
- Toda ação mostra resultado.
- Testar em 375px sem rolagem lateral.
