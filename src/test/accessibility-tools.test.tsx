import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { renderRoute } from './render'

afterEach(() => localStorage.clear())

describe('painel de acessibilidade e atalhos', () => {
  it('cada ajuste do painel vale na hora e fica salvo', async () => {
    const user = userEvent.setup()
    renderRoute('/')
    await user.click(await screen.findByRole('button', { name: /acessibilidade/i }))
    await user.click(screen.getByRole('radio', { name: /amarelo no preto/i }))
    await user.click(screen.getByRole('switch', { name: /fonte de leitura fácil/i }))
    await user.click(screen.getByRole('switch', { name: /pausar animações/i }))

    const html = document.documentElement
    expect(html.dataset.contraste).toBe('amarelo')
    expect(html.dataset.leitura).toBe('facil')
    expect(html.dataset.animacoes).toBe('pausadas')
    expect(screen.getByRole('switch', { name: /pausar animações/i })).toHaveAttribute('aria-checked', 'true')
    expect(JSON.parse(localStorage.getItem('reapta:acessibilidade')!)).toMatchObject({ contraste: 'amarelo', leituraFacil: true })

    expect(screen.getAllByRole('button', { name: /^acessibilidade/i, hidden: true })[0]).toHaveTextContent(/3 ajustes ativos$/)

    await user.click(screen.getByRole('button', { name: /voltar ao padrão/i }))
    expect(html.dataset.contraste).toBe('normal')
  })

  it('contador no singular com 1 ajuste (T-AC-05)', async () => {
    const user = userEvent.setup()
    renderRoute('/')
    await user.click(await screen.findByRole('button', { name: /acessibilidade/i }))
    await user.click(screen.getByRole('switch', { name: /pausar animações/i }))
    expect(screen.getAllByRole('button', { name: /^acessibilidade/i, hidden: true })[0]).toHaveTextContent(/1 ajuste ativo$/)
  })

  it('Alt+3 e "/" levam à busca; Alt+4 ao rodapé (padrão eMAG)', async () => {
    renderRoute('/')
    await screen.findByRole('heading', { level: 1 })
    fireEvent.keyDown(window, { code: 'Digit3', altKey: true })
    expect(document.activeElement).toHaveAttribute('id', 'busca')
    fireEvent.keyDown(window, { code: 'Digit4', altKey: true })
    expect(document.activeElement).toHaveAttribute('id', 'rodape')
    ;(document.activeElement as HTMLElement).blur()
    fireEvent.keyDown(window, { key: '/' })
    expect(document.activeElement).toHaveAttribute('id', 'busca')
  })
})
