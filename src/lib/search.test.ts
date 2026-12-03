import { describe, expect, it } from 'vitest'
import { didYouMean, isOnTopic, normalize, search } from './search'

const names = (q: string) => search(q).map((r) => r.product.name)

describe('busca do catálogo', () => {
  it('ignora acentos e maiúsculas', () => {
    expect(names('TABUA')[0]).toMatch(/Tábua de transferência/)
  })

  it('tolera erro de digitação (edge case 2)', () => {
    expect(names('tabua de tranferencia')[0]).toMatch(/Tábua de transferência/)
    expect(names('cadera de rodas').length).toBeGreaterThan(0)
  })

  it('entende "contensão" e "contenção" como a mesma palavra', () => {
    expect(normalize('contensão')).toBe(normalize('contenção'))
    expect(names('luva contencao').some((n) => /Luva para contenção/.test(n))).toBe(true)
  })

  it('entende termos do dia a dia', () => {
    expect(names('cadeirante').length).toBeGreaterThan(3)
    expect(names('tetraplégico').every((n) => /luva/i.test(n))).toBe(true)
    expect(names('acamado').length).toBeGreaterThan(0)
  })

  it('não devolve nada para produto inexistente (edge case 1)', () => {
    expect(search('geladeira')).toHaveLength(0)
    expect(search('televisão')).toHaveLength(0)
  })

  it('procura também na descrição', () => {
    expect(names('alzheimer').some((n) => /Cinto pélvico/.test(n))).toBe(true)
  })

  it('sugere o termo correto', () => {
    expect(didYouMean('tabuaa')).toBe('tabua')
    expect(didYouMean('cinto')).toBeNull()
  })

  it('não "corrige" palavras curtas para outra palavra (teste de usuário T-AS-07)', () => {
    // antes: "presente pra minha avo" virava "presente pra minha ao"
    expect(didYouMean('presente pra minha avo')).toBeNull()
  })

  it('separa assunto da Reapta de assunto externo', () => {
    expect(isOnTopic('cinto para cadeira')).toBe(true)
    expect(isOnTopic('qual o melhor celular para comprar')).toBe(false)
  })
})
