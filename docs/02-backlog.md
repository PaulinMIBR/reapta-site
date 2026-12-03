# 2. Backlog e status

Histórias da seção 2 da documentação. ✅ feito · 🟡 parcial · ⬜ a fazer · 🚫 fora do escopo front-end

## Épico 1 — Catálogo e apresentação dos produtos

| História                      | Status | Observação                                                         |
| ----------------------------- | ------ | ------------------------------------------------------------------ |
| 1.1 Visualização organizada   | ✅     | Cards padronizados, ordenação, responsivo                          |
| 1.2 Pesquisa por categoria    | ✅     | Menu de categorias, filtros, busca tolerante a erro                |
| 1.3 Produtos de mobilidade    | 🟡     | Medidas e material quando a loja informa; faltam instruções de uso |
| 1.4 Diferentes necessidades   | ✅     | Hero "Procuro algo para…"                                          |
| 1.5 Transporte adaptado       | ⬜     | A Reapta não tem essa categoria hoje                               |
| 1.6 Reabilitação e exercícios | 🟡     | Luvas para atividade física aparecem em "Luvas inclusivas"         |

## Épico 2 — Acessibilidade e inclusão

| História                  | Status | Observação                                                                         |
| ------------------------- | ------ | ---------------------------------------------------------------------------------- |
| 2.1 Leitor de tela        | ✅     | HTML semântico, títulos em ordem, rótulos, foco                                    |
| 2.2 Descrição das imagens | 🟡     | Foto principal com descrição real (`src/data/alt-text.ts`); **QA precisa revisar** |
| 2.3 Deficiência auditiva  | ✅     | Tudo em texto + VLibras (tradução para Libras)                                     |
| 2.4 Mobilidade reduzida   | ✅     | Áreas de toque ≥ 44px, tudo por teclado                                            |

## Épico 3 — Confiança, atendimento e compra

| História                          | Status | Observação                                                                                                       |
| --------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------- |
| 3.1 Avaliações                    | 🟡     | Seção pronta; aguardando avaliações reais da Reapta                                                              |
| 3.2 Contato                       | ✅     | Formulário que abre o WhatsApp, botão por produto e atendimento com protocolo e mensagens simuladas (`/suporte`) |
| 3.3 FAQ                           | ✅     | `/ajuda`, por assunto, com perguntas dos produtos                                                                |
| 3.4 Compra                        | ✅     | Carrinho, cupom de desconto, finalizar e cancelar venda simulados com banco no navegador (sem pagamento real)    |
| 3.5 Informações para cuidadores   | 🟡     | Indicação, glossário e guia Como medir; faltam higienização e contraindicações                                   |
| 3.6 Comparação para profissionais | ✅     | `/comparar` até 4 produtos                                                                                       |

## Épico 4 — Gestão administrativa

| História                                             | Status                                                                                   |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 4.1 Cadastro de produtos · 4.2 Estoque · 4.3 Pedidos | 🚫 Precisam de servidor e banco de dados. Hoje a Reapta faz isso no painel da Nuvemshop. |

## Próximos passos sugeridos

1. QA revisar os textos alternativos das fotos (`src/data/alt-text.ts`).
2. Pedir à Reapta: avaliações autorizadas, horário de atendimento, instruções de higienização, indicação dos 21 produtos sem essa informação e fotos dos 2 kits.
3. Testes com usuários reais (persona Dona Lúcia) e com leitor de tela (NVDA / VoiceOver).
