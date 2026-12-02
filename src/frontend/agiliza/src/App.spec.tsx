import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { lerToken } from './services/sessao'
import { API, meuEstabelecimento, servidor } from './test/servidor'
import { simularTela } from './test/tela'
import { criarToken } from './test/token'

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }))
vi.mock('sonner', () => ({ toast, Toaster: () => null }))

vi.mock('react-leaflet', () => ({ MapContainer: () => null, TileLayer: () => null, Marker: () => null, Popup: () => null }))

function abrir(
  rota: string,
  perfil?: string,
  { foto = null as string | null, notificacoes = [] as object[] } = {},
) {
  if (perfil) localStorage.setItem('agiliza.token', criarToken({ perfil, email: `${perfil}@email.com` }))
  servidor.use(
    http.get(`${API}/usuarios/me/foto`, () => HttpResponse.json({ foto })),
    meuEstabelecimento(null),
    http.get(`${API}/estabelecimentos/busca`, () => HttpResponse.json([])),
    http.get(`${API}/notificacoes`, () => HttpResponse.json(notificacoes)),
    http.get(`${API}/minha-agenda`, () => HttpResponse.json({ data: '', disponibilidades: [], bloqueios: [], agendamentos: [] })),
  )
  window.history.pushState({}, '', rota)
  return render(<App />)
}

const menuPrincipal = () => within(screen.getByRole('navigation', { name: 'Menu principal' }))

describe('Aplicação: rotas e layout', () => {
  beforeEach(() => {
    simularTela({ celular: false })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('manda quem não está logado para o login', () => {
    abrir('/cliente/agendamentos')

    expect(window.location.pathname).toBe('/login')
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  })

  it('mostra a landing em "/" para quem não está logado', () => {
    abrir('/')

    expect(window.location.pathname).toBe('/')
    expect(screen.getByRole('radiogroup', { name: 'Para quem é o Agiliza' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Seu próximo horário, sem ligar para ninguém' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Menu principal' })).not.toBeInTheDocument()
  })

  it('manda para o login com aviso quando a sessão venceu, mesmo em "/"', () => {
    localStorage.setItem('agiliza.token', criarToken({ perfil: 'cliente', expiraEmSegundos: -60 }))
    abrir('/')

    expect(window.location.pathname).toBe('/login')
    expect(screen.getByRole('alert')).toHaveTextContent('Sua sessão expirou. Entre novamente.')
  })

  it('avisa quando o token salvo já venceu', () => {
    localStorage.setItem('agiliza.token', criarToken({ perfil: 'cliente', expiraEmSegundos: -60 }))
    abrir('/buscar')

    expect(window.location.pathname).toBe('/login')
    expect(screen.getByRole('alert')).toHaveTextContent('Sua sessão expirou. Entre novamente.')
    expect(lerToken()).toBeNull()
  })

  it('mostra o menu de cada perfil e marca a página atual', async () => {
    const { unmount } = abrir('/buscar', 'cliente')
    expect(menuPrincipal().getAllByRole('link').map((link) => link.textContent)).toEqual(['Início', 'Buscar', 'Agenda', 'Fidelidade'])
    expect(menuPrincipal().getByRole('link', { name: 'Buscar' })).toHaveAttribute('aria-current', 'page')
    await screen.findByText('0 estabelecimento(s) encontrado(s)')
    unmount()
    localStorage.clear()

    const segundo = abrir('/', 'profissional')
    expect(menuPrincipal().getAllByRole('link').map((link) => link.textContent)).toEqual(['Início', 'Agenda', 'Disponibilidade', 'Bloqueios'])
    segundo.unmount()
    localStorage.clear()

    abrir('/gestor', 'gestor')
    expect(menuPrincipal().getAllByRole('link').map((link) => link.textContent)).toEqual(['Painel', 'Agenda da equipe', 'Profissionais', 'Serviços', 'Fidelidade', 'Avaliações'])
    expect(await screen.findByRole('heading', { name: 'Nenhum estabelecimento vinculado' })).toBeInTheDocument()
  })

  it('impede o cliente de abrir telas do gestor e avisa no início', async () => {
    servidor.use(http.get(`${API}/estabelecimentos`, () => HttpResponse.json([])))
    abrir('/gestor/servicos', 'cliente')

    expect(window.location.pathname).toBe('/')
    expect(toast.error).toHaveBeenCalledWith('Você não tem permissão para acessar essa página.', expect.anything())
    await screen.findByText('Nenhum estabelecimento cadastrado ainda.')
  })

  it('abre os horários de um profissional só para o gestor', async () => {
    servidor.use(
      meuEstabelecimento(null),
      http.get(`${API}/estabelecimentos`, () => HttpResponse.json([])),
    )
    const { unmount } = abrir('/gestor/profissionais/p1/horarios', 'gestor')
    expect(await screen.findByRole('heading', { name: 'Horários do profissional' })).toBeInTheDocument()
    unmount()

    abrir('/gestor/profissionais/p1/horarios', 'cliente')
    expect(window.location.pathname).toBe('/')
    await screen.findByText('Nenhum estabelecimento cadastrado ainda.')
  })

  it.each(['cliente', 'gestor', 'profissional'])('abre o Fale Conosco para o %s', (perfil) => {
    abrir('/fale-conosco', perfil)

    expect(window.location.pathname).toBe('/fale-conosco')
    expect(screen.getByRole('heading', { level: 1, name: 'Fale Conosco' })).toBeInTheDocument()
  })

  it('manda quem não está logado para o login ao abrir o Fale Conosco', () => {
    abrir('/fale-conosco')

    expect(window.location.pathname).toBe('/login')
  })

  it('impede quem não é profissional de abrir a agenda do profissional', async () => {
    abrir('/agenda', 'gestor')

    expect(window.location.pathname).toBe('/gestor')
    await screen.findByRole('heading', { name: 'Nenhum estabelecimento vinculado' })
  })

  it('protege as telas de fidelidade do cliente por perfil e mantém o item ativo nos prêmios', async () => {
    servidor.use(
      http.get(`${API}/fidelidade/meus-pontos`, () =>
        HttpResponse.json([{ id: 'est-1', nome: 'Barbearia 1', foto: null, fidelidade: true, pontos: 50 }]),
      ),
      http.get(`${API}/estabelecimentos/est-1/premios`, () => HttpResponse.json([])),
    )

    const { unmount } = abrir('/cliente/fidelidade/est-1', 'cliente')
    expect(await screen.findByRole('heading', { name: 'Barbearia 1' })).toBeInTheDocument()
    expect(menuPrincipal().getByRole('link', { name: 'Fidelidade' })).toHaveAttribute('aria-current', 'page')
    unmount()
    localStorage.clear()

    abrir('/cliente/fidelidade', 'profissional')
    expect(window.location.pathname).toBe('/')
    expect(toast.error).toHaveBeenCalledWith('Você não tem permissão para acessar essa página.', expect.anything())
  })

  it('manda quem já está logado do login para o início', () => {
    abrir('/login', 'profissional')

    expect(window.location.pathname).toBe('/')
    expect(screen.getByRole('heading', { name: 'Início' })).toBeInTheDocument()
  })

  it('volta para o login com aviso quando a API responde 401 durante o uso', async () => {
    abrir('/', 'profissional')
    await screen.findByRole('heading', { name: 'Nenhum atendimento hoje' })
    servidor.use(http.get(`${API}/minha-agenda`, () => HttpResponse.json({}, { status: 401 })))

    await userEvent.click(menuPrincipal().getByRole('link', { name: 'Agenda' }))

    expect(await screen.findByText('Sua sessão expirou. Entre novamente.')).toBeInTheDocument()
    expect(window.location.pathname).toBe('/login')
    expect(lerToken()).toBeNull()
  })

  it('abre o menu do usuário com o perfil e a opção de sair, sem mostrar o e-mail', async () => {
    abrir('/', 'profissional')

    await userEvent.click(screen.getByRole('button', { name: 'Menu do usuário' }))
    const menu = screen.getByRole('menu', { name: 'Menu do usuário' })
    expect(menu).not.toHaveTextContent('profissional@email.com')
    expect(within(menu).getByRole('menuitem', { name: 'Perfil' })).toHaveAttribute('href', '/perfil')

    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Menu do usuário' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sair' }))
    expect(window.location.pathname).toBe('/login')
    expect(lerToken()).toBeNull()
  })

  it('mostra a foto do usuário no menu e direciona para o perfil do gestor', async () => {
    abrir('/gestor', 'gestor', { foto: 'data:image/png;base64,AAA' })

    const gatilho = screen.getByRole('button', { name: 'Menu do usuário' })
    await vi.waitFor(() => expect(gatilho.querySelector('img')).toHaveAttribute('src', 'data:image/png;base64,AAA'))
    await userEvent.click(gatilho)

    const menu = screen.getByRole('menu', { name: 'Menu do usuário' })
    const itemPerfil = within(menu).getByRole('menuitem', { name: 'Perfil' })
    expect(itemPerfil).toHaveAttribute('href', '/gestor/perfil')
    expect(itemPerfil).not.toHaveAttribute('aria-disabled')

    await userEvent.click(screen.getByRole('heading', { name: 'Painel do Gestor' }))
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('no celular, o menu lateral começa fechado e fecha ao escolher um item', async () => {
    simularTela({ celular: true })
    abrir('/', 'profissional')

    const botao = screen.getByRole('button', { name: 'Abrir menu' })
    expect(botao).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(botao)
    expect(screen.getByRole('button', { name: 'Fechar menu' })).toHaveAttribute('aria-expanded', 'true')

    servidor.use(http.get(`${API}/minha-agenda/bloqueios`, () => HttpResponse.json([])))
    await userEvent.click(menuPrincipal().getByRole('link', { name: 'Bloqueios' }))
    expect(window.location.pathname).toBe('/bloqueios')
    expect(screen.getByRole('button', { name: 'Abrir menu' })).toBeInTheDocument()
    await screen.findByText('Nenhum bloqueio registrado.')
  })

  describe('notificações', () => {
    const NOVA = {
      id: 'n1',
      tipo: 'agendamento_criado',
      titulo: 'Novo agendamento',
      mensagem: 'Corte em 21/10/2030 10:00 foi criado.',
      lida: false,
      criadaEm: '2030-10-20T08:00:00.000Z',
    }
    const LIDA = { ...NOVA, id: 'n2', titulo: 'Agendamento cancelado', mensagem: 'Barba foi cancelado.', lida: true }

    it('mostra o ponto de não lida e lista as notificações ao abrir o sino', async () => {
      abrir('/buscar', 'cliente', { notificacoes: [NOVA, LIDA] })

      const sino = screen.getByRole('button', { name: 'Notificações' })
      await vi.waitFor(() => expect(sino.querySelector('.pontoNotificacao')).toBeInTheDocument())
      expect(sino).toHaveAttribute('aria-expanded', 'false')

      await userEvent.click(sino)

      expect(sino).toHaveAttribute('aria-expanded', 'true')
      expect(screen.getByRole('button', { name: /Novo agendamento/ })).toHaveTextContent(NOVA.mensagem)
      expect(screen.getByRole('button', { name: /Agendamento cancelado/ }).closest('li')).toHaveClass('notificacaoLida')
    })

    it('marca como lida ao clicar e tira o ponto quando não sobra nenhuma não lida', async () => {
      const marcadas: string[] = []
      servidor.use(
        http.patch(`${API}/notificacoes/:id/lida`, ({ params }) => {
          marcadas.push(String(params.id))
          return new HttpResponse(null, { status: 204 })
        }),
      )
      abrir('/buscar', 'cliente', { notificacoes: [NOVA, LIDA] })
      const sino = screen.getByRole('button', { name: 'Notificações' })
      await vi.waitFor(() => expect(sino.querySelector('.pontoNotificacao')).toBeInTheDocument())

      await userEvent.click(sino)
      await userEvent.click(screen.getByRole('button', { name: /Agendamento cancelado/ }))
      await userEvent.click(screen.getByRole('button', { name: /Novo agendamento/ }))

      await vi.waitFor(() => expect(marcadas).toEqual(['n1']))
      await vi.waitFor(() => expect(sino.querySelector('.pontoNotificacao')).not.toBeInTheDocument())
      expect(screen.getByRole('button', { name: /Novo agendamento/ }).closest('li')).toHaveClass('notificacaoLida')
    })

    it('mostra quantas não lidas há e marca todas de uma vez', async () => {
      let marcouTodas = false
      servidor.use(
        http.patch(`${API}/notificacoes/lidas`, () => {
          marcouTodas = true
          return new HttpResponse(null, { status: 204 })
        }),
      )
      abrir('/buscar', 'cliente', { notificacoes: [NOVA, { ...NOVA, id: 'n3' }, LIDA] })
      const sino = screen.getByRole('button', { name: 'Notificações' })
      await vi.waitFor(() => expect(sino.querySelector('.pontoNotificacao')).toHaveTextContent('2'))

      await userEvent.click(sino)
      await userEvent.click(screen.getByRole('button', { name: 'Marcar todas como lidas' }))

      await vi.waitFor(() => expect(marcouTodas).toBe(true))
      await vi.waitFor(() => expect(sino.querySelector('.pontoNotificacao')).not.toBeInTheDocument())
    })

    it('avisa quando não há notificações', async () => {
      abrir('/buscar', 'cliente')

      await userEvent.click(screen.getByRole('button', { name: 'Notificações' }))

      expect(await screen.findByText('Você não tem notificações novas.')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Notificações' }).querySelector('.pontoNotificacao')).not.toBeInTheDocument()
    })
  })
})
