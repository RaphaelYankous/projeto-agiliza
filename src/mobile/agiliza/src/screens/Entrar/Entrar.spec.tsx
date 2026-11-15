import { fireEvent, render, screen } from '@testing-library/react-native'
import { TextInput } from 'react-native'
import { LoginError, entrar } from '@/services/authService'
import { Entrar } from './Entrar'

jest.mock('@/services/authService', () => {
  const real = jest.requireActual('@/services/authService')
  return { ...real, entrar: jest.fn() }
})

const entrarMock = jest.mocked(entrar)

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
  })

  it('abre o teclado de e-mail e oculta a senha', async () => {
    await render(<Entrar />)

    expect(screen.getByRole('header', { name: 'Entrar' })).toBeOnTheScreen()
    expect(screen.getByLabelText('E-mail')).toHaveProp('keyboardType', 'email-address')
    expect(screen.getByLabelText('Senha')).toHaveProp('secureTextEntry', true)
  })

  it('mostra "Campo obrigatório." nos campos vazios e não envia', async () => {
    await render(<Entrar />)

    await tocarEmEntrar()

    expect(screen.getAllByText('Campo obrigatório.')).toHaveLength(2)
    expect(entrarMock).not.toHaveBeenCalled()
  })

  it('mostra "Informe um e-mail válido." com o e-mail fora do formato', async () => {
    await render(<Entrar />)

    await preencher('ana@email', 'segredo')
    await tocarEmEntrar()

    expect(screen.getByText('Informe um e-mail válido.')).toBeOnTheScreen()
    expect(entrarMock).not.toHaveBeenCalled()
  })

  it('apaga o erro do campo editado e mantém o do outro', async () => {
    await render(<Entrar />)
    await tocarEmEntrar()

    await fireEvent.changeText(screen.getByLabelText('E-mail'), 'a')

    expect(screen.getAllByText('Campo obrigatório.')).toHaveLength(1)
  })

  it('passa do e-mail para a senha pela tecla de ação e envia pela tecla da senha', async () => {
    entrarMock.mockResolvedValue('token-jwt')
    await render(<Entrar />)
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
    await render(<Entrar />)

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
    await render(<Entrar />)

    await preencher('ana@exemplo.com', 'errada')
    await tocarEmEntrar()

    expect(await screen.findByRole('alert')).toHaveTextContent(mensagem)
    expect(screen.getByLabelText('Senha')).toHaveProp('value', '')
    expect(screen.getByLabelText('E-mail')).toHaveProp('value', 'ana@exemplo.com')
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled()
  })

  it('mostra uma mensagem genérica num erro inesperado', async () => {
    entrarMock.mockRejectedValue(new Error('falhou'))
    await render(<Entrar />)

    await preencher('ana@exemplo.com', 'segredo')
    await tocarEmEntrar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Ocorreu um erro inesperado. Tente novamente.')
  })

  it('volta o botão ao normal depois de um login certo', async () => {
    entrarMock.mockResolvedValue('token-jwt')
    await render(<Entrar />)

    await preencher('ana@exemplo.com', 'segredo')
    await tocarEmEntrar()

    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeEnabled()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  it('mostra "Esqueceu a senha?" desabilitado', async () => {
    await render(<Entrar />)

    const link = screen.getByRole('link', { name: 'Esqueceu a senha?' })
    expect(link).toBeDisabled()
    expect(link).not.toHaveProp('onPress')
  })
})
