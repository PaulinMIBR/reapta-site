import { MessageCircle } from 'lucide-react'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { ExternalButton } from '../components/ui/Button'
import { company } from '../data/company'
import { useTitle } from '../lib/useTitle'
import { whatsappLink } from '../lib/whatsapp'

const SHORTCUTS = [
  ['Alt + 1', 'Ir para o conteúdo da página'],
  ['Alt + 2', 'Ir para o menu'],
  ['Alt + 3 ou /', 'Ir para a busca'],
  ['Alt + 4', 'Ir para o rodapé'],
  ['Tab / Shift + Tab', 'Avançar / voltar entre links e botões'],
  ['Esc', 'Fechar janelas (menu, assistente, foto ampliada)'],
]

const FEATURES = [
  [
    'Painel de Acessibilidade',
    'Botão "Acessibilidade" no topo: tamanho do texto, alto contraste, amarelo no preto, fonte de leitura fácil, mais espaço no texto, destacar links e pausar animações.',
  ],
  ['Libras', 'Botão azul do VLibras na lateral: traduz o texto do site para Libras.'],
  ['Ouvir descrição', 'Na página de cada produto, o aparelho lê em voz alta o essencial: preço, para quem é, tamanhos e material.'],
  [
    'Leitor de tela',
    'Títulos em ordem, rótulos em todos os campos e botões, descrição nas fotos dos produtos e avisos anunciados automaticamente.',
  ],
  ['Teclado', 'Todo o site funciona sem mouse, com foco sempre visível.'],
  ['Foto ampliada', 'Em cada produto, "Ampliar foto" abre a imagem em tela cheia, com zoom por pinça no celular.'],
  ['Linguagem simples', 'Glossário de termos técnicos e guia Como medir, na Ajuda.'],
]

/**
 * Declaração de acessibilidade: o que o site oferece, como usar,
 * limitações conhecidas e como relatar uma barreira.
 */
export default function AccessibilityStatement() {
  useTitle('Acessibilidade', 'Recursos de acessibilidade do site da Reapta: atalhos, Libras, leitura em voz alta e ajustes de leitura.')

  return (
    <div className="container-page max-w-3xl py-6 lg:py-10">
      <Breadcrumbs items={[{ label: 'Início', to: '/' }, { label: 'Acessibilidade' }]} />
      <h1 className="mt-2">Acessibilidade</h1>
      <p className="mt-4 text-lg">
        A Reapta faz produtos para pessoas com deficiência e para quem cuida delas. O site precisa ser usado por essas mesmas pessoas, sem
        depender de ajuda.
      </p>

      <h2 className="mt-12 text-2xl font-bold">Nosso compromisso</h2>
      <ul className="mt-3 list-disc space-y-2 pl-6 text-lg">
        <li>
          Seguir as diretrizes internacionais <strong>WCAG 2.1, nível AA</strong>.
        </li>
        <li>
          Seguir o <strong>eMAG</strong> (Modelo de Acessibilidade em Governo Eletrônico), padrão brasileiro, incluindo os atalhos de
          teclado.
        </li>
        <li>
          Cumprir a <strong>Lei Brasileira de Inclusão (Lei nº 13.146/2015, art. 63)</strong>, que exige sites acessíveis.
        </li>
      </ul>

      <h2 className="mt-12 text-2xl font-bold">Recursos do site</h2>
      <dl className="mt-3 divide-y divide-line">
        {FEATURES.map(([nome, texto]) => (
          <div key={nome} className="py-4">
            <dt className="font-bold">{nome}</dt>
            <dd className="mt-1 text-muted">{texto}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-12 text-2xl font-bold">Atalhos de teclado</h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Atalhos de teclado do site</caption>
          <thead>
            <tr className="border-b-2 border-ink">
              <th scope="col" className="py-2 pr-4">
                Tecla
              </th>
              <th scope="col" className="py-2">
                O que faz
              </th>
            </tr>
          </thead>
          <tbody>
            {SHORTCUTS.map(([tecla, acao]) => (
              <tr key={tecla} className="border-b border-line">
                <th scope="row" className="py-3 pr-4 font-semibold whitespace-nowrap">
                  <kbd>{tecla}</kbd>
                </th>
                <td className="py-3">{acao}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-muted">No Mac, use Option no lugar de Alt.</p>

      <h2 className="mt-12 text-2xl font-bold">Como testamos</h2>
      <ul className="mt-3 list-disc space-y-2 pl-6">
        <li>Ferramenta axe-core em todas as páginas, a cada mudança no código.</li>
        <li>Navegação completa só com teclado.</li>
        <li>Celular de 320px com o texto no tamanho máximo, sem rolagem para os lados.</li>
        <li>Contraste de cores medido em todos os textos (mínimo 4,5:1).</li>
      </ul>

      <h2 className="mt-12 text-2xl font-bold">Limitações conhecidas</h2>
      <ul className="mt-3 list-disc space-y-2 pl-6">
        <li>A foto principal de cada produto tem descrição detalhada; as fotos adicionais ainda têm descrição simples.</li>
        <li>Alguns produtos ainda não informam para quem são indicados. Nesses casos o site avisa e oferece contato com a equipe.</li>
        <li>A frase do topo da página inicial troca sozinha. Para parar, use "Pausar animações" no painel de Acessibilidade.</li>
        <li>Os testes com leitores de tela (NVDA e VoiceOver) e com usuários reais estão em andamento.</li>
      </ul>

      <h2 className="mt-12 text-2xl font-bold">Encontrou uma barreira?</h2>
      <p className="mt-3">
        Conte para a gente o que aconteceu e em qual página. Atendemos por mensagem de texto no WhatsApp {company.whatsappLabel} ou pelo
        e-mail <a href={`mailto:${company.email}`}>{company.email}</a>.
      </p>
      <div className="mt-5">
        <ExternalButton
          href={whatsappLink('Olá, Reapta! Encontrei um problema de acessibilidade no site: ')}
          icon={<MessageCircle aria-hidden className="size-5" />}
        >
          Relatar pelo WhatsApp
        </ExternalButton>
      </div>

      <p className="mt-12 text-sm text-muted">Última revisão: 1º de outubro de 2026.</p>
    </div>
  )
}
