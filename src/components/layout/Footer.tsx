import { Link } from 'react-router-dom'
import { company } from '../../data/company'
import { asset } from '../../lib/format'
import { whatsappLink } from '../../lib/whatsapp'

const YEAR = new Date().getFullYear()

const linkClass = 'inline-flex min-h-11 items-center text-white/85 no-underline hover:text-white hover:underline'

export function Footer() {
  return (
    <footer id="rodape" tabIndex={-1} className="mt-16 bg-ink pb-24 text-white outline-none">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <img src={asset('brand/logo-reapta-branco.png')} alt="Reapta" width={576} height={240} className="h-14 w-auto" />
          <p className="mt-4 max-w-xs text-white/80">
            Roupas e acessórios adaptados para quem cuida e para quem é cuidado. Entregamos em todo o Brasil.
          </p>
        </div>

        <nav aria-labelledby="rodape-institucional">
          <h2 id="rodape-institucional" className="text-base font-semibold text-white">
            Institucional
          </h2>
          <ul className="mt-3">
            <li>
              <Link className={linkClass} to="/quem-somos">
                Quem somos
              </Link>
            </li>
            <li>
              <Link className={linkClass} to="/produtos">
                Todos os produtos
              </Link>
            </li>
            <li>
              <Link className={linkClass} to="/comparar">
                Comparar produtos
              </Link>
            </li>
            <li>
              <Link className={linkClass} to="/conta">
                Minha conta
              </Link>
            </li>
            <li>
              <Link className={linkClass} to="/pedidos">
                Meus pedidos
              </Link>
            </li>
            <li>
              <Link className={linkClass} to="/suporte">
                Atendimento
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-labelledby="rodape-ajuda">
          <h2 id="rodape-ajuda" className="text-base font-semibold text-white">
            Ajuda
          </h2>
          <ul className="mt-3">
            <li>
              <Link className={linkClass} to="/ajuda">
                Perguntas frequentes
              </Link>
            </li>
            <li>
              <Link className={linkClass} to="/acessibilidade">
                Acessibilidade
              </Link>
            </li>
            <li>
              <Link className={linkClass} to="/ajuda/como-comprar">
                Como comprar
              </Link>
            </li>
            <li>
              <Link className={linkClass} to="/ajuda/como-medir">
                Como medir
              </Link>
            </li>
            <li>
              <Link className={linkClass} to="/ajuda/glossario">
                Glossário
              </Link>
            </li>
            <li>
              <Link className={linkClass} to="/ajuda/trocas-e-devolucoes">
                Trocas e devoluções
              </Link>
            </li>
            <li>
              <Link className={linkClass} to="/ajuda/politica-de-venda">
                Política de venda
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="text-base font-semibold text-white">Fale com a Reapta</h2>
          <ul className="mt-3">
            <li>
              <a className={linkClass} href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                WhatsApp {company.whatsappLabel}
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
            </li>
            <li>
              <a className={linkClass} href={company.telefoneHref}>
                Telefone {company.telefone}
              </a>
            </li>
            <li>
              <a className={`${linkClass} break-all`} href={`mailto:${company.email}`}>
                {company.email}
              </a>
            </li>
            <li>
              <a className={linkClass} href={company.instagram} target="_blank" rel="noopener noreferrer">
                Instagram @reaptainclusiva<span className="sr-only"> (abre em nova aba)</span>
              </a>
            </li>
          </ul>
          <address className="mt-3 text-sm text-white/75 not-italic">{company.endereco}</address>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="container-page flex flex-col gap-2 py-5 text-sm text-white/75 sm:flex-row sm:justify-between">
          <p>
            © {YEAR} {company.nome} · CNPJ {company.cnpj} · Pagamento por Pix, boleto ou cartão
          </p>
          <p>
            Protótipo acadêmico de reestilização. Loja oficial:{' '}
            <a href={company.lojaAtual} className="text-white underline" target="_blank" rel="noopener noreferrer">
              reapta.com.br<span className="sr-only"> (abre em nova aba)</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
