import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { createServices } from '../context/ServicesContext'
import { CLIENTE, ENTREGA, item, linhas, TABUA } from './fixtures'
import { renderRoute } from './render'

afterEach(() => localStorage.clear())

const mensagens = () => within(screen.getByRole('list', { name: 'Mensagens' }))

/** Integração: tela de atendimento + serviço de suporte + banco simulado. */
describe('contato com o suporte (integração com banco simulado)', () => {
  it('abre o atendimento, recebe protocolo e conversa com respostas simuladas', async () => {
    const user = userEvent.setup()
    const services = createServices()
    // banco já com um pedido, como se o cliente tivesse comprado antes
    await services.orders.finalize({ lines: linhas(item(TABUA)), cliente: CLIENTE, entrega: ENTREGA, pagamento: 'boleto' })
    renderRoute('/suporte', { services })

    await user.type(await screen.findByLabelText('Seu nome'), 'Maria Teste')
    await user.selectOptions(screen.getByLabelText('Assunto'), 'Meu pedido')
    await user.type(screen.getByLabelText(/sua mensagem/i), 'Olá, preciso de ajuda com meu pedido')
    await user.click(screen.getByRole('button', { name: 'Iniciar atendimento' }))

    expect(await screen.findByRole('heading', { name: 'Protocolo SUP-1001' })).toBeInTheDocument()
    expect(mensagens().getByText(/Olá, Maria! Aqui é o Atendimento Reapta/)).toBeInTheDocument()

    await user.type(screen.getByLabelText('Escreva sua mensagem'), 'qual o status do RPT-1001?')
    await user.click(screen.getByRole('button', { name: 'Enviar' }))
    expect(await mensagens().findByText(/RPT-1001 está "Aguardando pagamento"/)).toBeInTheDocument()

    const salvo = await services.db.tickets.get('SUP-1001')
    expect(salvo?.mensagens).toHaveLength(4)
    expect(salvo?.mensagens[2]).toMatchObject({ autor: 'cliente', texto: 'qual o status do RPT-1001?' })
  })

  it('valida o formulário antes de abrir o atendimento', async () => {
    const user = userEvent.setup()
    renderRoute('/suporte')
    await user.click(await screen.findByRole('button', { name: 'Iniciar atendimento' }))
    expect(screen.getByText('Digite seu nome.')).toBeInTheDocument()
    expect(document.activeElement).toHaveAttribute('name', 'nome')
  })

  it('a conversa continua depois de recarregar a página e pode ser encerrada', async () => {
    const user = userEvent.setup()
    const services = createServices()
    const primeira = renderRoute('/suporte', { services })
    await user.type(await screen.findByLabelText('Seu nome'), 'Maria')
    await user.type(screen.getByLabelText(/sua mensagem/i), 'quero trocar um produto')
    await user.click(screen.getByRole('button', { name: 'Iniciar atendimento' }))
    expect(await screen.findByRole('heading', { name: 'Protocolo SUP-1001' })).toBeInTheDocument()
    primeira.unmount()

    renderRoute('/suporte', { services }) // "recarregou"
    expect(await screen.findByRole('heading', { name: 'Protocolo SUP-1001' })).toBeInTheDocument()
    expect(mensagens().getByText(/7 dias/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Encerrar atendimento' }))
    expect(await screen.findByText(/Encerrado/)).toBeInTheDocument()
    expect(screen.queryByLabelText('Escreva sua mensagem')).not.toBeInTheDocument()
    expect((await services.db.tickets.get('SUP-1001'))?.status).toBe('encerrado')
  })
})
