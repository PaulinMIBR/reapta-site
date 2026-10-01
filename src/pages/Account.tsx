import { useState, type FormEvent } from 'react'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { Button } from '../components/ui/Button'
import { Alert } from '../components/ui/Feedback'
import { TextField } from '../components/ui/Field'
import { useTitle } from '../lib/useTitle'

/**
 * Cadastro (wireframe "4. Cadastro"). Apenas interface: sem servidor, a conta
 * não é criada e a senha não é guardada em lugar nenhum.
 */
type Errors = Partial<Record<'nome' | 'email' | 'senha' | 'confirmar', string>>

export default function Account() {
  useTitle('Criar conta')
  const [errors, setErrors] = useState<Errors>({})
  const [ok, setOk] = useState(false)

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const found: Errors = {}
    if (!String(d.get('nome')).trim()) found.nome = 'Digite seu nome completo.'
    if (!/^\S+@\S+\.\S+$/.test(String(d.get('email')))) found.email = 'Digite um e-mail válido, como nome@email.com.'
    if (String(d.get('senha')).length < 8) found.senha = 'A senha precisa ter pelo menos 8 caracteres.'
    if (d.get('senha') !== d.get('confirmar')) found.confirmar = 'As senhas não são iguais.'
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    e.currentTarget.reset()
    setOk(true)
  }

  return (
    <div className="container-page max-w-xl py-6 lg:py-10">
      <Breadcrumbs items={[{ label: 'Início', to: '/' }, { label: 'Minha conta' }]} />
      <h1 className="mt-2">Criar uma conta</h1>
      <p className="mt-2 text-lg text-muted">Compre mais rápido e acompanhe seus pedidos.</p>

      <form noValidate onSubmit={submit} className="card mt-6 space-y-4 p-5 sm:p-6">
        <TextField name="nome" label="Nome completo" placeholder="Ex.: Maria Souza" autoComplete="name" error={errors.nome} />
        <TextField name="email" type="email" label="E-mail" placeholder="seuemail@email.com" autoComplete="email" error={errors.email} />
        <TextField name="telefone" type="tel" label="Telefone" placeholder="(61) 90000-0000" autoComplete="tel" optional />
        <TextField
          name="senha"
          type="password"
          label="Senha"
          hint="Pelo menos 8 caracteres."
          autoComplete="new-password"
          error={errors.senha}
        />
        <TextField name="confirmar" type="password" label="Confirmar senha" autoComplete="new-password" error={errors.confirmar} />
        <Button type="submit" className="w-full">
          Criar conta
        </Button>
        {ok && (
          <Alert tone="success" title="Tudo certo com os dados!">
            Nesta demonstração a conta não é criada de verdade.
          </Alert>
        )}
      </form>
    </div>
  )
}
