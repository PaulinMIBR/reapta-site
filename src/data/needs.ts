/**
 * "Comece pela necessidade" (História 1.4): o cliente descreve a situação,
 * não o nome do produto. Cada necessidade aponta para uma categoria real.
 */
export interface Need {
  id: string
  /** completa a frase "Procuro algo para..." */
  frase: string
  categoria: string
}

export const needs: Need[] = [
  { id: 'cadeira', frase: 'quem usa cadeira de rodas', categoria: 'cadeira-de-rodas' },
  { id: 'acamado', frase: 'cuidar de alguém acamado', categoria: 'home-care' },
  { id: 'transferencia', frase: 'transferir alguém da cama ou da cadeira', categoria: 'transferencia-e-apoio' },
  { id: 'maos', frase: 'quem tem dificuldade para segurar objetos', categoria: 'luvas-inclusivas' },
  { id: 'criancas', frase: 'uma criança', categoria: 'infantil' },
  { id: 'higiene', frase: 'alimentação e higiene', categoria: 'cuidados-pessoais' },
  { id: 'bolsas', frase: 'levar objetos ou o coletor de urina', categoria: 'bolsas-inclusivas' },
  { id: 'clinica', frase: 'contenção em clínica ou hospital', categoria: 'cintos-e-kits' },
]
