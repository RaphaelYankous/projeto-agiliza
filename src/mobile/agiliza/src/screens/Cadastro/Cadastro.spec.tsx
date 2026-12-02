import { fireEvent, render, screen } from '@testing-library/react-native'
import { router } from 'expo-router'
import { Alert, ScrollView, TextInput } from 'react-native'
import { CadastroError, cadastrarUsuario } from '@/services/cadastroService'
import { escolherFoto } from '@/services/fotoAparelho'
import { Cadastro } from './Cadastro'

jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))
jest.mock('@/services/fotoAparelho', () => ({ escolherFoto: jest.fn() }))

jest.mock('@/services/cadastroService', () => {
  const real = jest.requireActual('@/services/cadastroService')
  return { ...real, cadastrarUsuario: jest.fn() }
})

jest.mock('expo-router', () => {
  const real = jest.requireActual('expo-router')
  return { ...real, router: { ...real.router, dismissTo: jest.fn() } }
})

const cadastrarMock = jest.mocked(cadastrarUsuario)
const escolherFotoMock = jest.mocked(escolherFoto)
const dismissToMock = jest.mocked(router.dismissTo)
const rolarMock = (ScrollView as unknown as { prototype: { scrollTo: jest.Mock } }).prototype.scrollTo

const CAMPOS = ['Nome', 'Sobrenome', 'E-mail', 'CPF', 'Telefone', 'Senha', 'Confirmar senha']

const VALIDOS: Record<string, string> = {
  Nome: 'Ana',
  Sobrenome: 'Souza',
  'E-mail': 'ana@exemplo.com',
  CPF: '52998224725',
  Telefone: '31988881001',
  Senha: 'segredo1',
  'Confirmar senha': 'segredo1',
}

async function preencher(valores: Record<string, string>) {
  for (const [rotulo, valor] of Object.entries(valores)) {
    await fireEvent.changeText(screen.getByLabelText(rotulo), valor)
  }
}

async function tocarEmCriarConta() {
  await fireEvent.press(screen.getByRole('button', { name: 'Criar conta' }))
}

async function escolherDaGaleria(uri: string) {
  escolherFotoMock.mockResolvedValueOnce({ tipo: 'foto', foto: { uri } })
  await fireEvent.press(screen.getByRole('button', { name: /^(Escolher|Trocar) foto$/ }))
  await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))
}

async function tocarNoMenu(campo: string, opcao: string) {
  await fireEvent.press(screen.getByRole('button', { name: campo }))
  await fireEvent.press(screen.getByRole('button', { name: opcao }))
}

function previa() {
  return screen.queryByRole('image', { name: 'Prévia da sua foto' })
}

describe('Cadastro', () => {
  beforeEach(() => {
    cadastrarMock.mockReset()
    cadastrarMock.mockResolvedValue()
    dismissToMock.mockClear()
    rolarMock.mockClear()
    escolherFotoMock.mockReset()
  })

  it('abre com o título, o perfil "Cliente" e os campos em ordem', async () => {
    await render(<Cadastro />)

    expect(screen.getByRole('header', { name: 'Criar conta' })).toBeOnTheScreen()
    expect(screen.getByRole('radio', { name: 'Cliente' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Gestor de estabelecimento' })).not.toBeChecked()
    expect(screen.getByText('Foto (opcional)')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Escolher foto' })).toBeOnTheScreen()
    CAMPOS.forEach((rotulo) => expect(screen.getByLabelText(rotulo)).toHaveProp('value', ''))
  })

  it('troca para "Gestor de estabelecimento" sem perder os dados digitados', async () => {
    await render(<Cadastro />)
    await preencher(VALIDOS)

    await fireEvent.press(screen.getByRole('radio', { name: 'Gestor de estabelecimento' }))

    expect(screen.getByRole('radio', { name: 'Gestor de estabelecimento' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Cliente' })).not.toBeChecked()
    expect(screen.getByLabelText('Nome')).toHaveProp('value', 'Ana')
    expect(screen.getByLabelText('CPF')).toHaveProp('value', '529.982.247-25')
    expect(screen.getByLabelText('Senha')).toHaveProp('value', 'segredo1')
  })

  it('abre o teclado de e-mail e o numérico no CPF e no telefone', async () => {
    await render(<Cadastro />)

    expect(screen.getByLabelText('E-mail')).toHaveProp('keyboardType', 'email-address')
    expect(screen.getByLabelText('CPF')).toHaveProp('keyboardType', 'number-pad')
    expect(screen.getByLabelText('Telefone')).toHaveProp('keyboardType', 'number-pad')
  })

  it('aplica a máscara do CPF e para em 11 dígitos', async () => {
    await render(<Cadastro />)

    await fireEvent.changeText(screen.getByLabelText('CPF'), '529982247251')

    expect(screen.getByLabelText('CPF')).toHaveProp('value', '529.982.247-25')
  })

  it.each([
    ['3133334444', '(31) 3333-4444'],
    ['31988881001', '(31) 98888-1001'],
  ])('aplica a máscara do telefone em %s', async (digitado, esperado) => {
    await render(<Cadastro />)

    await fireEvent.changeText(screen.getByLabelText('Telefone'), digitado)

    expect(screen.getByLabelText('Telefone')).toHaveProp('value', esperado)
  })

  it('oculta as duas senhas e cada olho mostra só o próprio campo', async () => {
    await render(<Cadastro />)

    expect(screen.getByLabelText('Senha')).toHaveProp('secureTextEntry', true)
    expect(screen.getByLabelText('Confirmar senha')).toHaveProp('secureTextEntry', true)

    const [olhoSenha] = screen.getAllByRole('button', { name: 'Mostrar senha' })
    await fireEvent.press(olhoSenha)

    expect(screen.getByLabelText('Senha')).toHaveProp('secureTextEntry', false)
    expect(screen.getByLabelText('Confirmar senha')).toHaveProp('secureTextEntry', true)
  })

  it('leva de um campo ao seguinte pela tecla de ação e valida na confirmação', async () => {
    await render(<Cadastro />)
    const focar = (TextInput as unknown as { prototype: { focus: jest.Mock } }).prototype.focus

    for (const rotulo of CAMPOS.slice(0, -1)) {
      expect(screen.getByLabelText(rotulo)).toHaveProp('returnKeyType', 'next')
      focar.mockClear()
      await fireEvent(screen.getByLabelText(rotulo), 'submitEditing')
      expect(focar).toHaveBeenCalledTimes(1)
    }

    expect(screen.getByLabelText('Confirmar senha')).toHaveProp('returnKeyType', 'go')
    await fireEvent(screen.getByLabelText('Confirmar senha'), 'submitEditing')
    expect(screen.getAllByText('Campo obrigatório.')).toHaveLength(7)
  })

  it('mostra "Campo obrigatório." nos sete campos vazios', async () => {
    await render(<Cadastro />)

    await tocarEmCriarConta()

    expect(screen.getAllByText('Campo obrigatório.')).toHaveLength(7)
  })

  it.each([
    ['E-mail', 'ana@email', 'Informe um e-mail válido.'],
    ['CPF', '52998224724', 'Informe um CPF válido.'],
    ['CPF', '11111111111', 'Informe um CPF válido.'],
    ['Telefone', '319888810', 'Informe um telefone completo com DDD.'],
    ['Senha', '1234567', 'A senha deve ter pelo menos 8 caracteres.'],
    ['Confirmar senha', 'outra-senha', 'As senhas não coincidem.'],
  ])('com %s "%s" mostra só "%s"', async (rotulo, valor, mensagem) => {
    await render(<Cadastro />)
    await preencher({ ...VALIDOS, [rotulo]: valor })

    await tocarEmCriarConta()

    expect(screen.getByText(mensagem)).toBeOnTheScreen()
    expect(screen.queryByText('Campo obrigatório.')).not.toBeOnTheScreen()
  })

  it('não mostra erro com todos os campos válidos', async () => {
    await render(<Cadastro />)
    await preencher(VALIDOS)

    await tocarEmCriarConta()

    expect(screen.queryByText(/obrigatório|válido|completo|pelo menos|coincidem/)).not.toBeOnTheScreen()
  })

  it('apaga só o erro do campo editado', async () => {
    await render(<Cadastro />)
    await tocarEmCriarConta()

    await fireEvent.changeText(screen.getByLabelText('Nome'), 'A')

    expect(screen.getAllByText('Campo obrigatório.')).toHaveLength(6)
  })

  it('mostra "Criando conta…" e não envia de novo enquanto espera a resposta', async () => {
    cadastrarMock.mockReturnValue(new Promise(() => {}))
    await render(<Cadastro />)
    await preencher(VALIDOS)

    void fireEvent.press(screen.getByRole('button', { name: 'Criar conta' }))

    const botao = await screen.findByRole('button', { name: 'Criando conta…' })
    expect(botao).toBeDisabled()
    void fireEvent.press(botao)
    void fireEvent(screen.getByLabelText('Confirmar senha'), 'submitEditing')
    expect(cadastrarMock).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['Cliente', 'cliente'],
    ['Gestor de estabelecimento', 'gestor'],
  ])('envia como "%s" os campos digitados', async (rotulo, perfil) => {
    await render(<Cadastro />)
    await preencher(VALIDOS)
    await fireEvent.press(screen.getByRole('radio', { name: rotulo }))

    await tocarEmCriarConta()

    expect(cadastrarMock).toHaveBeenCalledWith(perfil, {
      nome: 'Ana',
      sobrenome: 'Souza',
      email: 'ana@exemplo.com',
      cpf: '529.982.247-25',
      telefone: '(31) 98888-1001',
      senha: 'segredo1',
      confirmacaoSenha: 'segredo1',
    })
  })

  it('volta para a tela "Entrar" com o aviso de conta criada', async () => {
    await render(<Cadastro />)
    await preencher(VALIDOS)

    await tocarEmCriarConta()

    expect(dismissToMock).toHaveBeenCalledWith({ pathname: '/', params: { contaCriada: '1' } })
  })

  it.each(['Este e-mail já está cadastrado.', 'Este CPF já está cadastrado.'])(
    'mostra "%s" no alerta e rola até o topo',
    async (mensagem) => {
      cadastrarMock.mockRejectedValue(new CadastroError(mensagem))
      await render(<Cadastro />)
      await preencher(VALIDOS)

      await tocarEmCriarConta()

      expect(await screen.findByRole('alert')).toHaveTextContent(mensagem)
      expect(rolarMock).toHaveBeenCalledWith({ y: 0 })
      expect(dismissToMock).not.toHaveBeenCalled()
      expect(screen.getByRole('button', { name: 'Criar conta' })).toBeEnabled()
    },
  )

  it('mostra uma mensagem genérica num erro inesperado', async () => {
    cadastrarMock.mockRejectedValue(new Error('falhou'))
    await render(<Cadastro />)
    await preencher(VALIDOS)

    await tocarEmCriarConta()

    expect(await screen.findByRole('alert')).toHaveTextContent('Ocorreu um erro inesperado. Tente novamente.')
  })

  it('não envia com o formulário inválido', async () => {
    await render(<Cadastro />)
    await preencher({ ...VALIDOS, CPF: '52998224724' })

    await tocarEmCriarConta()

    expect(cadastrarMock).not.toHaveBeenCalled()
  })

  it('mostra o link "Realizar login" depois do botão', async () => {
    await render(<Cadastro />)

    expect(screen.getByText(/Já tem uma conta\?/)).toBeOnTheScreen()
    expect(screen.getByRole('link', { name: 'Realizar login' })).toBeEnabled()
  })

  describe('foto', () => {
    afterEach(() => {
      jest.restoreAllMocks()
    })

    it('mostra a prévia da foto escolhida e a envia com o cadastro', async () => {
      await render(<Cadastro />)
      await preencher(VALIDOS)

      await escolherDaGaleria('file:///primeira.jpg')

      expect(previa()).toHaveProp('source', [{ uri: 'file:///primeira.jpg' }])
      expect(screen.getByRole('button', { name: 'Trocar foto' })).toBeOnTheScreen()

      await tocarEmCriarConta()

      expect(cadastrarMock).toHaveBeenCalledWith('cliente', expect.objectContaining({ foto: { uri: 'file:///primeira.jpg' } }))
    })

    it('troca a prévia ao escolher outra foto', async () => {
      await render(<Cadastro />)

      await escolherDaGaleria('file:///primeira.jpg')
      await escolherDaGaleria('file:///segunda.jpg')

      expect(previa()).toHaveProp('source', [{ uri: 'file:///segunda.jpg' }])
    })

    it('"Remover foto" tira a prévia e o cadastro segue sem foto', async () => {
      await render(<Cadastro />)
      await preencher(VALIDOS)
      await escolherDaGaleria('file:///primeira.jpg')

      await tocarNoMenu('Trocar foto', 'Remover foto')

      expect(previa()).not.toBeOnTheScreen()
      expect(screen.getByRole('button', { name: 'Escolher foto' })).toBeOnTheScreen()
      await tocarEmCriarConta()
      expect(cadastrarMock).toHaveBeenCalledWith('cliente', expect.objectContaining({ foto: undefined }))
    })

    it('mantém a foto ao trocar de perfil', async () => {
      await render(<Cadastro />)
      await escolherDaGaleria('file:///primeira.jpg')

      await fireEvent.press(screen.getByRole('radio', { name: 'Gestor de estabelecimento' }))

      expect(previa()).toHaveProp('source', [{ uri: 'file:///primeira.jpg' }])
    })

    it('mostra o erro embaixo do campo, sem prévia, quando não consegue usar a foto', async () => {
      await render(<Cadastro />)
      await escolherDaGaleria('file:///primeira.jpg')
      escolherFotoMock.mockResolvedValueOnce({ tipo: 'erro' })

      await tocarNoMenu('Trocar foto', 'Escolher da galeria')

      expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível usar esta foto. Escolha outra.')
      expect(previa()).not.toBeOnTheScreen()
    })

    it('envia o cadastro sem foto, sem bloquear, depois do erro da foto', async () => {
      escolherFotoMock.mockResolvedValueOnce({ tipo: 'erro' })
      await render(<Cadastro />)
      await preencher(VALIDOS)
      await tocarNoMenu('Escolher foto', 'Escolher da galeria')

      await tocarEmCriarConta()

      expect(cadastrarMock).toHaveBeenCalledWith('cliente', expect.objectContaining({ foto: undefined }))
    })

    it('envia o cadastro sem foto com a câmera negada', async () => {
      jest.spyOn(Alert, 'alert').mockImplementation(() => {})
      escolherFotoMock.mockResolvedValueOnce({ tipo: 'sem-permissao' })
      await render(<Cadastro />)
      await preencher(VALIDOS)
      await tocarNoMenu('Escolher foto', 'Tirar foto')

      await tocarEmCriarConta()

      expect(Alert.alert).toHaveBeenCalledTimes(1)
      expect(cadastrarMock).toHaveBeenCalledWith('cliente', expect.objectContaining({ foto: undefined }))
    })

    it('mostra a recusa da foto pelo servidor embaixo do campo, tira a prévia e mantém os dados', async () => {
      cadastrarMock.mockRejectedValue(new CadastroError('A foto deve ter no máximo 2 MB.', 'foto'))
      await render(<Cadastro />)
      await preencher(VALIDOS)
      await escolherDaGaleria('file:///primeira.jpg')

      await tocarEmCriarConta()

      const alertas = screen.getAllByRole('alert')
      expect(alertas).toHaveLength(1)
      expect(alertas[0]).toHaveTextContent('A foto deve ter no máximo 2 MB.')
      expect(previa()).not.toBeOnTheScreen()
      expect(screen.getByLabelText('Nome')).toHaveProp('value', 'Ana')
      expect(screen.getByLabelText('CPF')).toHaveProp('value', '529.982.247-25')
      expect(dismissToMock).not.toHaveBeenCalled()
    })

    it('escolher uma nova foto apaga o erro da foto', async () => {
      escolherFotoMock.mockResolvedValueOnce({ tipo: 'erro' })
      await render(<Cadastro />)
      await tocarNoMenu('Escolher foto', 'Escolher da galeria')

      await escolherDaGaleria('file:///primeira.jpg')

      expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
    })
  })
})
