import { fireEvent, render, screen } from '@testing-library/react-native'
import { useLocalSearchParams } from 'expo-router'
import { TextInput } from 'react-native'
import { AuthContext } from '@/contexts/AuthContext'
import { LoginError, entrar } from '@/services/authService'
import { Entrar } from './Entrar'

jest.mock('@/services/authService', () => {
  const real = jest.requireActual('@/services/authService')
  return { ...real, entrar: jest.fn() }
})

jest.mock('expo-router', () => {
  const real = jest.requireActual('expo-router')
  return {
    ...real,
    useLocalSearchParams: jest.fn(),
    useFocusEffect: jest.fn(),
    router: { ...real.router, setParams: jest.fn() },
  }
})

const entrarMock = jest.mocked(entrar)
const parametrosMock = jest.mocked(useLocalSearchParams)
const AVISO_CONTA_CRIADA = 'Conta criada com sucesso! Entre com seu e-mail e senha.'
const iniciarSessaoMock = jest.fn(async (_token: string) => true)

async function renderizar({ sessaoExpirada = false } = {}) {
  await render(
    <AuthContext.Provider
      value={{ usuario: null, carregando: false, sessaoExpirada, entrar: iniciarSessaoMock, sair: jest.fn() }}
    >
      <Entrar />
    </AuthContext.Provider>,
  )
}

async function preencher(email: string, senha: string) {
  await fireEvent.changeText(screen.getByLabelText('E-mail'), email)
  await fireEvent.changeText(screen.getByLabelText('Senha'), senha)
}

async function tocarEmEntrar() {
  await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }))
}

describe('Entrar', () => {
  beforeEach(() => {
    entrarMock.mockReset()
    iniciarSessaoMock.mockClear()
    iniciarSessaoMock.mockResolvedValue(true)
    parametrosMock.mockReset()
    parametrosMock.mockReturnValue({})
  })

  it('abre o teclado de e-mail e oculta a senha', async () => {
    await renderizar()

    expect(screen.getByRole('header', { name: 'Entrar' })).toBeOnTheScreen()
    expect(screen.getByLabelText('E-mail')).toHaveProp('keyboardType', 'email-address')
    expect(screen.getByLabelText('Senha')).toHaveProp('secureTextEntry', true)
  })

  it('mostra "Campo obrigatório." nos campos vazios e não envia', async () => {
    await renderizar()

    await tocarEmEntrar()

    expect(screen.getAllByText('Campo obrigatório.')).toHaveLength(2)
    expect(entrarMock).not.toHaveBeenCalled()
  })

  it('mostra "Informe um e-mail válido." com o e-mail fora do formato', async () => {
    await renderizar()

    await preencher('ana@email', 'segredo')
    await tocarEmEntrar()

    expect(screen.getByText('Informe um e-mail válido.')).toBeOnTheScreen()
    expect(entrarMock).not.toHaveBeenCalled()
  })

  it('apaga o erro do campo editado e mantém o do outro', async () => {
    await renderizar()
    await tocarEmEntrar()

    await fireEvent.changeText(screen.getByLabelText('E-mail'), 'a')

    expect(screen.getAllByText('Campo obrigatório.')).toHaveLength(1)
  })

  it('passa do e-mail para a senha pela tecla de ação e envia pela tecla da senha', async () => {
    entrarMock.mockResolvedValue('token-jwt')
    await renderizar()
    const campoSenha = screen.getByLabelText('Senha')
    const focar = (TextInput as unknown as { prototype: { focus: jest.Mock } }).prototype.focus
    focar.mockClear()

    expect(screen.getByLabelText('E-mail')).toHaveProp('returnKeyType', 'next')
    expect(campoSenha).toHaveProp('returnKeyType', 'go')

    await preencher('ana@exemplo.com', 'segredo')
    await fireEvent(screen.getByLabelText('E-mail'), 'submitEditing')
    expect(focar).toHaveBeenCalled()

    await fireEvent(screen.getByLabelText('Senha'), 'submitEditing')
    expect(entrarMock).toHaveBeenCalledWith('ana@exemplo.com', 'segredo')
  })

  it('mostra "Entrando…" e não envia de novo enquanto espera a resposta', async () => {
    entrarMock.mockReturnValue(new Promise(() => {}))
    await renderizar()

    await preencher('ana@exemplo.com', 'segredo')
    void fireEvent.press(screen.getByRole('button', { name: 'Entrar' }))

    const botao = await screen.findByRole('button', { name: 'Entrando…' })
    expect(botao).toBeDisabled()
    void fireEvent.press(botao)
    void fireEvent(screen.getByLabelText('Senha'), 'submitEditing')
    expect(entrarMock).toHaveBeenCalledTimes(1)
  })

  it.each([
    'E-mail ou senha inválidos.',
    'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
    'Não foi possível entrar agora. Tente novamente em instantes.',
  ])('mostra "%s" num alerta e limpa a senha', async (mensagem) => {
    entrarMock.mockRejectedValue(new LoginError(mensagem))
    await renderizar()

    await preencher('ana@exemplo.com', 'errada')
    await tocarEmEntrar()

    expect(await screen.findByRole('alert')).toHaveTextContent(mensagem)
    expect(screen.getByLabelText('Senha')).toHaveProp('value', '')
    expect(screen.getByLabelText('E-mail')).toHaveProp('value', 'ana@exemplo.com')
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled()
  })

  it('mostra uma mensagem genérica num erro inesperado', async () => {
    entrarMock.mockRejectedValue(new Error('falhou'))
    await renderizar()

    await preencher('ana@exemplo.com', 'segredo')
    await tocarEmEntrar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Ocorreu um erro inesperado. Tente novamente.')
  })

  it('entra com o token recebido', async () => {
    entrarMock.mockResolvedValue('token-jwt')
    await renderizar()

    await preencher('ana@exemplo.com', 'segredo')
    await tocarEmEntrar()

    expect(iniciarSessaoMock).toHaveBeenCalledWith('token-jwt')
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('mostra uma mensagem genérica quando o token recebido não pode ser lido', async () => {
    entrarMock.mockResolvedValue('token-quebrado')
    iniciarSessaoMock.mockResolvedValue(false)
    await renderizar()

    await preencher('ana@exemplo.com', 'segredo')
    await tocarEmEntrar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Ocorreu um erro inesperado. Tente novamente.')
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled()
  })

  it('mostra uma mensagem genérica quando o token não pode ser guardado', async () => {
    entrarMock.mockResolvedValue('token-jwt')
    iniciarSessaoMock.mockRejectedValue(new Error('falhou'))
    await renderizar()

    await preencher('ana@exemplo.com', 'segredo')
    await tocarEmEntrar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Ocorreu um erro inesperado. Tente novamente.')
  })

  it('não mostra o aviso de sessão expirada sem sessão expirada', async () => {
    await renderizar()

    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('mostra o aviso de sessão expirada e o mantém depois de um erro de validação', async () => {
    await renderizar({ sessaoExpirada: true })

    expect(screen.getByRole('alert')).toHaveTextContent('Sua sessão expirou. Entre novamente.')

    await tocarEmEntrar()

    expect(screen.getAllByText('Campo obrigatório.')).toHaveLength(2)
    expect(screen.getByRole('alert')).toHaveTextContent('Sua sessão expirou. Entre novamente.')
  })

  it('troca o aviso de sessão expirada pelo erro do login, sem dois alertas', async () => {
    entrarMock.mockRejectedValue(new LoginError('E-mail ou senha inválidos.'))
    await renderizar({ sessaoExpirada: true })

    await preencher('ana@exemplo.com', 'errada')
    await tocarEmEntrar()

    const alertas = await screen.findAllByRole('alert')
    expect(alertas).toHaveLength(1)
    expect(alertas[0]).toHaveTextContent('E-mail ou senha inválidos.')
    expect(screen.queryByText('Sua sessão expirou. Entre novamente.')).not.toBeOnTheScreen()
  })

  it('não traz o aviso de volta numa nova tentativa depois de um erro', async () => {
    entrarMock.mockRejectedValue(new LoginError('E-mail ou senha inválidos.'))
    await renderizar({ sessaoExpirada: true })
    await preencher('ana@exemplo.com', 'errada')
    await tocarEmEntrar()

    entrarMock.mockReturnValue(new Promise(() => {}))
    await preencher('ana@exemplo.com', 'segredo')
    void fireEvent.press(screen.getByRole('button', { name: 'Entrar' }))

    await screen.findByRole('button', { name: 'Entrando…' })
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('mostra "Esqueceu a senha?" desabilitado', async () => {
    await renderizar()

    const link = screen.getByRole('link', { name: 'Esqueceu a senha?' })
    expect(link).toBeDisabled()
    expect(link).not.toHaveProp('onPress')
  })

  it('mostra o link "Criar conta" depois do separador "ou"', async () => {
    await renderizar()

    expect(screen.getByText('ou')).toBeOnTheScreen()
    expect(screen.getByText(/Novo por aqui\?/)).toBeOnTheScreen()
    expect(screen.getByRole('link', { name: 'Criar conta' })).toBeEnabled()
  })

  it('mostra o aviso de conta criada quando chega da tela de cadastro', async () => {
    parametrosMock.mockReturnValue({ contaCriada: '1' })
    await renderizar()

    expect(screen.getByRole('summary')).toHaveTextContent(AVISO_CONTA_CRIADA)
  })

  it('tira o aviso de conta criada quando a tentativa de entrar mostra erro do servidor', async () => {
    parametrosMock.mockReturnValue({ contaCriada: '1' })
    entrarMock.mockRejectedValue(new LoginError('E-mail ou senha inválidos.'))
    await renderizar()

    await preencher('ana@exemplo.com', 'errada')
    await tocarEmEntrar()

    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha inválidos.')
    expect(screen.queryByText(AVISO_CONTA_CRIADA)).not.toBeOnTheScreen()
  })
})
