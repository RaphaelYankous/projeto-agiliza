import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import { renderizarComRotas } from '../../test/renderizar'
import { Landing } from '.'

function EnderecoAtual() {
  const { pathname, search } = useLocation()
  return <output aria-label="Endereço atual">{pathname + search}</output>
}

const rotas = (
  <Route
    path="/"
    element={
      <>
        <Landing />
        <EnderecoAtual />
      </>
    }
  />
)

const TITULO_CLIENTE = 'Seu próximo horário, sem ligar para ninguém'
const TITULO_GESTOR = 'Sua agenda organizada, sem caderno nem WhatsApp'

const abrir = (rota = '/') => renderizarComRotas(rotas, { rota })
const seletor = () => within(screen.getByRole('radiogroup', { name: 'Para quem é o Agiliza' }))
const linksCadastroDoPerfil = () => [
  screen.getByRole('link', { name: 'Criar conta grátis' }),
  ...screen.getAllByRole('link', { name: 'Criar conta' }),
]

describe('Landing page', () => {
  it('abre em "Sou cliente" com o conteúdo e a prévia do cliente', () => {
    abrir()

    expect(seletor().getByRole('radio', { name: 'Sou cliente' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('heading', { level: 1, name: TITULO_CLIENTE })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Prévia do app para clientes' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Só horários realmente livres' })).toBeInTheDocument()
    expect(screen.getByText('Como cancelo um agendamento?')).toBeInTheDocument()
    expect(screen.queryByRole('article', { name: 'Plano Gratuito' })).not.toBeInTheDocument()
  })

  it('leva "Criar conta" ao cadastro com o perfil escolhido e "Entrar" ao login', () => {
    abrir()

    linksCadastroDoPerfil().forEach((link) => expect(link).toHaveAttribute('href', '/cadastro?perfil=cliente'))
    expect(screen.getAllByRole('link', { name: 'Entrar' })[0]).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Entrar como profissional' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Ver como funciona' })).toHaveAttribute('href', '#como-funciona')
  })

  it('mostra o conteúdo do gestor, a prévia do painel, o plano gratuito e o FAQ do gestor com ?perfil=gestor', () => {
    abrir('/?perfil=gestor')

    expect(seletor().getByRole('radio', { name: 'Tenho um estabelecimento' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('heading', { level: 1, name: TITULO_GESTOR })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Prévia do painel do gestor' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Prévia do app para clientes' })).not.toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'Plano Gratuito' })).toHaveTextContent('R$ 0')
    expect(screen.getByText('Quanto custa usar o Agiliza?')).toBeInTheDocument()
    expect(screen.queryByText('Como cancelo um agendamento?')).not.toBeInTheDocument()
    linksCadastroDoPerfil().forEach((link) => expect(link).toHaveAttribute('href', '/cadastro?perfil=gestor'))
  })

  it('troca o conteúdo pelo seletor sem recarregar e grava o perfil na URL', async () => {
    abrir()

    await userEvent.click(seletor().getByRole('radio', { name: 'Tenho um estabelecimento' }))

    expect(screen.getByRole('heading', { level: 1, name: TITULO_GESTOR })).toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Endereço atual' })).toHaveTextContent('/?perfil=gestor')

    await userEvent.click(seletor().getByRole('radio', { name: 'Sou cliente' }))

    expect(screen.getByRole('heading', { level: 1, name: TITULO_CLIENTE })).toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Endereço atual' })).toHaveTextContent('/?perfil=cliente')
  })

  it('abre em "Sou cliente" quando o perfil da URL é inválido', () => {
    abrir('/?perfil=admin')

    expect(seletor().getByRole('radio', { name: 'Sou cliente' })).toHaveAttribute('aria-checked', 'true')
    linksCadastroDoPerfil().forEach((link) => expect(link).toHaveAttribute('href', '/cadastro?perfil=cliente'))
  })

  it('mostra o "Sobre nós" nos dois perfis e os números do setor, com a fonte, só para o gestor', async () => {
    abrir()

    const sobre = () => within(screen.getByRole('region', { name: /Tecnologia simples/ }))
    expect(sobre().getByText('Fazer o horário certo encontrar o cliente certo, sem ligação, sem espera e sem confusão.')).toBeInTheDocument()
    expect(sobre().queryByText('Fonte: Sebrae, 2025.')).not.toBeInTheDocument()

    await userEvent.click(seletor().getByRole('radio', { name: 'Tenho um estabelecimento' }))

    expect(sobre().getByText('Fazer o horário certo encontrar o cliente certo, sem ligação, sem espera e sem confusão.')).toBeInTheDocument()
    expect(sobre().getByText('Fonte: Sebrae, 2025.')).toBeInTheDocument()
  })

  it('liga a navegação do topo às seções e o rodapé ao cadastro de cada perfil', () => {
    abrir()

    const secoes = within(screen.getByRole('navigation', { name: 'Seções da página' }))
    expect(secoes.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '#recursos',
      '#como-funciona',
      '#sobre',
      '#perguntas',
    ])
    const acesso = within(screen.getByRole('navigation', { name: 'Acesso ao Agiliza' }))
    expect(acesso.getByRole('link', { name: 'Conta de cliente' })).toHaveAttribute('href', '/cadastro?perfil=cliente')
    expect(acesso.getByRole('link', { name: 'Conta de estabelecimento' })).toHaveAttribute('href', '/cadastro?perfil=gestor')
  })

  it('abre a resposta de uma pergunta frequente ao clicar nela', async () => {
    abrir()

    const pergunta = screen.getByText('Como cancelo um agendamento?').closest('details')!
    expect(pergunta).not.toHaveAttribute('open')

    await userEvent.click(screen.getByText('Como cancelo um agendamento?'))

    expect(pergunta).toHaveAttribute('open')
  })
})
