# 1. Problema, personas e validação

Resumo da seção 1 da [documentação original](referencias/Documentacao-Reapta.pdf).

## Problema

O site atual ([reapta.com.br](https://www.reapta.com.br), plataforma Nuvemshop) tem problemas de organização, acessibilidade e conteúdo. Clientes têm dificuldade para entender se um produto serve para a sua situação.

**Encontrado na prática** (script `sync-catalog`): o site atual tem link para um produto que não existe mais (`bolsa-para-cadeira-de-rodas-com-velcro`, erro 404) e categorias vazias no menu (Outlet feminino, Outlet masculino, Contenção de paciente em surto).

## Personas

| Persona            | Quem é                                  | O que precisa                          | Onde o site atende                              |
| ------------------ | --------------------------------------- | -------------------------------------- | ----------------------------------------------- |
| **Mariana**, 32    | Professora, compra para um familiar     | Achar rápido, fotos claras, FAQ        | Busca por necessidade, galeria, `/ajuda`        |
| **Carlos**, 41     | Fisioterapeuta, indica para pacientes   | Informação técnica, medidas, filtros   | Tabela de medidas, filtros, `/comparar`         |
| **Dona Lúcia**, 58 | Aposentada, pouca familiaridade digital | Letra grande, contraste, botões claros | Botões de 48px, ajuste de fonte, alto contraste |
| **Fernanda**, 36   | Compradora de clínica                   | Disponibilidade, orçamento, confiança  | Estoque na página, contato por produto          |

## Hipóteses depois da entrevista com a Reapta

| Hipótese          | Resultado      | Impacto no site                                    |
| ----------------- | -------------- | -------------------------------------------------- |
| H1 Navegação      | Não confirmada | Mantida simples, sem reinventar o menu             |
| H2 Organização    | Parcial        | 8 categorias claras + "comece pela necessidade"    |
| H3 Informações    | **Validada**   | Descrição separada em Indicação, Medidas, Material |
| H4 Confiança      | Não confirmada | Avaliações com estado vazio honesto (sem inventar) |
| H5 Acessibilidade | A validar      | WCAG AA + checklist de QA no PR                    |
| H6 Contato        | Não confirmada | WhatsApp mantido como canal principal              |
| H7 Visual         | **Validada**   | Novo Design System laranja                         |

Aprendizado-chave: clientes erram tamanho (ex.: luvas de contenção) → tabela de medidas em destaque e bloco "Na dúvida sobre o tamanho?" na home.

## Edge cases tratados

| Caso                                       | Comportamento                                          |
| ------------------------------------------ | ------------------------------------------------------ |
| Produto inexistente / erro de digitação    | "Não encontramos" + "Você quis dizer…" + categorias    |
| Categoria vazia ou link quebrado           | Mensagem clara + caminhos alternativos                 |
| Imagem não carrega                         | Quadro com o texto alternativo visível                 |
| Produto sem medida/indicação               | Aviso "a Reapta ainda não publicou…"                   |
| IA não sabe / fora do escopo / manipulação | Admite, recusa ou mantém as regras, e oferece WhatsApp |
| Conexão lenta                              | Esqueleto de carregamento por página                   |
