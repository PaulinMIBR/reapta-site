/**
 * "Comece pela necessidade" (História 1.4): o cliente descreve a situação,
 * não o nome do produto. Cada necessidade aponta para uma categoria real.
 */
export interface Need {
  id: string
  /** completa a frase "Procuro algo para..." no topo da home (curta: cabe em 2 linhas) */
  frase: string
  categoria: string
  /** o que o assistente pesquisa quando a pessoa toca nesta sugestão */
  busca: string
}

export const needs: Need[] = [
  { id: 'cadeira', frase: 'quem usa cadeira de rodas', categoria: 'cadeira-de-rodas', busca: 'cinto para cadeira de rodas' },
  { id: 'acamado', frase: 'cuidar de quem está acamado', categoria: 'home-care', busca: 'luva e cinto para acamados' },
  { id: 'transferencia', frase: 'passar da cama para a cadeira', categoria: 'transferencia-e-apoio', busca: 'tábua e faixa de transferência' },
  { id: 'maos', frase: 'ajudar as mãos a segurar', categoria: 'luvas-inclusivas', busca: 'luva para segurar objetos' },
  { id: 'criancas', frase: 'uma criança', categoria: 'infantil', busca: 'produtos infantis' },
  { id: 'higiene', frase: 'alimentação e higiene', categoria: 'cuidados-pessoais', busca: 'avental impermeável' },
  { id: 'bolsas', frase: 'levar objetos e o coletor', categoria: 'bolsas-inclusivas', busca: 'bolsas' },
  { id: 'clinica', frase: 'clínicas e hospitais', categoria: 'cintos-e-kits', busca: 'kit de contenção para cama hospitalar' },
]
