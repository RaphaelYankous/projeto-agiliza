import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { ScrollView } from 'react-native'
import { listarServicos, type Servico } from '@/services/estabelecimentoService'
import { escolherFoto } from '@/services/fotoAparelho'
import { ProfissionalError, type DadosNovoProfissional } from '@/services/profissionaisService'
import { FormularioProfissional } from './FormularioProfissional'

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default)
jest.mock('@/components/PainelInferior/PainelInferior', () => jest.requireActual('@/testes/PainelInferiorFalso'))
jest.mock('@/services/fotoAparelho', () => ({ escolherFoto: jest.fn() }))
jest.mock('@/services/estabelecimentoService', () => ({ listarServicos: jest.fn() }))

const listarServicosMock = jest.mocked(listarServicos)
const escolherFotoMock = jest.mocked(escolherFoto)
const rolarMock = (ScrollView as unknown as { prototype: { scrollTo: jest.Mock } }).prototype.scrollTo

const SERVICOS: Servico[] = [
  { id: 'srv-1', nome: 'Corte feminino', preco: 8000 },
  { id: 'srv-2', nome: 'Escova', preco: 5000 },
]
const VALIDOS: Record<string, string> = {
  Nome: 'Carla',
  Sobrenome: 'Mendes',
  'E-mail': 'carla.mendes@email.com',
  CPF: '52998224725',
  Telefone: '31988881001',
  'Senha de acesso': 'segredo1',
}
const CAMPOS = Object.keys(VALIDOS)
const ERRO_CARGA = 'Não foi possível carregar os serviços agora. Tente novamente em instantes.'
const DICA =
  'Sem horário, o profissional não aparece para os clientes. Cadastre os horários depois, pela lista de profissionais.'

let aoEnviar: jest.Mock

async function abrir() {
  await render(
    <FormularioProfissional
      modo="cadastro"
      estabelecimentoId="est-1"
      textoEnviar="Cadastrar profissional"
      textoEnviando="Cadastrando…"
      aoEnviar={aoEnviar}
    />,
  )
  await screen.findByText('Serviços')
}

async function preencher(valores: Record<string, string> = VALIDOS) {
  for (const [rotulo, valor] of Object.entries(valores)) {
    await fireEvent.changeText(screen.getByLabelText(rotulo), valor)
  }
}

async function marcarServico(nome = /Corte feminino/) {
  await fireEvent.press(screen.getByRole('checkbox', { name: nome }))
}

async function enviar() {
  await fireEvent.press(screen.getByRole('button', { name: 'Cadastrar profissional' }))
}

async function posicionarCampo(rotulo: string, y: number) {
  const blocoDoCampo = screen.getByLabelText(rotulo).parent!.parent!.parent!
  await fireEvent(blocoDoCampo, 'layout', { nativeEvent: { layout: { x: 0, y, width: 300, height: 70 } } })
}

async function preencherTudo() {
  await preencher()
  await marcarServico()
}

describe('FormularioProfissional', () => {
  beforeEach(() => {
    listarServicosMock.mockReset()
    listarServicosMock.mockResolvedValue(SERVICOS)
    escolherFotoMock.mockReset()
    rolarMock.mockClear()
    aoEnviar = jest.fn().mockResolvedValue(undefined)
  })

  it('mostra só o indicador enquanto os serviços carregam', async () => {
    listarServicosMock.mockReturnValue(new Promise(() => {}))

    await render(
      <FormularioProfissional modo="cadastro" estabelecimentoId="est-1" textoEnviar="Cadastrar profissional" textoEnviando="…" aoEnviar={aoEnviar} />,
    )

    expect(screen.getByLabelText('Carregando serviços')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: 'Cadastrar profissional' })).not.toBeOnTheScreen()
  })

  it('mostra o alerta e desabilita o envio quando os serviços não carregam', async () => {
    listarServicosMock.mockRejectedValue(new Error('falhou'))

    await render(
      <FormularioProfissional modo="cadastro" estabelecimentoId="est-1" textoEnviar="Cadastrar profissional" textoEnviando="…" aoEnviar={aoEnviar} />,
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(ERRO_CARGA)
    expect(screen.getByRole('button', { name: 'Cadastrar profissional' })).toBeDisabled()
    expect(screen.queryByText('Serviços')).not.toBeOnTheScreen()
  })

  it('mostra o botão de enviar fixo na base, fora da rolagem', async () => {
    await abrir()

    expect(screen.getByTestId('rodape-formulario')).toContainElement(
      screen.getByRole('button', { name: 'Cadastrar profissional' }),
    )
  })

  it('mostra a foto opcional e a prévia da foto escolhida', async () => {
    escolherFotoMock.mockResolvedValueOnce({ tipo: 'foto', foto: { uri: 'file:///carla.jpg' } })
    await abrir()

    expect(screen.getByText('Foto (opcional)')).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Escolher foto' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))

    expect(await screen.findByRole('image', { name: 'Prévia da sua foto' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Trocar foto' })).toBeOnTheScreen()
  })

  it('mostra os campos do profissional', async () => {
    await abrir()

    for (const rotulo of CAMPOS) {
      expect(screen.getByLabelText(rotulo)).toBeOnTheScreen()
    }
  })

  it('abre CPF e telefone no teclado numérico e aplica a máscara', async () => {
    await abrir()

    expect(screen.getByLabelText('CPF')).toHaveProp('keyboardType', 'number-pad')
    expect(screen.getByLabelText('Telefone')).toHaveProp('keyboardType', 'number-pad')

    await preencher({ CPF: '52998224725', Telefone: '31988881001' })

    expect(screen.getByLabelText('CPF')).toHaveDisplayValue('529.982.247-25')
    expect(screen.getByLabelText('Telefone')).toHaveDisplayValue('(31) 98888-1001')
  })

  it('mostra a senha oculta e alterna pelo botão do olho', async () => {
    await abrir()

    expect(screen.getByLabelText('Senha de acesso')).toHaveProp('secureTextEntry', true)

    await fireEvent.press(screen.getByRole('button', { name: 'Mostrar senha' }))

    expect(screen.getByLabelText('Senha de acesso')).toHaveProp('secureTextEntry', false)
  })

  it('mostra todos os serviços do estabelecimento com o preço, sem nenhum marcado', async () => {
    await abrir()

    expect(listarServicosMock).toHaveBeenCalledWith('est-1')
    expect(screen.getByRole('checkbox', { name: /^Corte feminino R\$\s80,00$/ })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: /^Escova R\$\s50,00$/ })).not.toBeChecked()
  })

  it('mostra a dica de horários', async () => {
    await abrir()

    expect(screen.getByText(DICA)).toBeOnTheScreen()
  })

  it('pede todos os campos com o formulário vazio e não envia', async () => {
    await abrir()

    await enviar()

    expect(screen.getAllByText('Campo obrigatório.')).toHaveLength(6)
    expect(screen.getByText('Selecione ao menos um serviço.')).toBeOnTheScreen()
    expect(aoEnviar).not.toHaveBeenCalled()
  })

  it.each([
    ['E-mail', 'carla@', 'Informe um e-mail válido.'],
    ['CPF', '12345678900', 'Informe um CPF válido.'],
    ['Telefone', '3198888', 'Informe um telefone completo com DDD.'],
    ['Senha de acesso', '1234567', 'A senha deve ter pelo menos 8 caracteres.'],
  ])('recusa o campo %s com "%s" e não envia', async (rotulo, valor, mensagem) => {
    await abrir()
    await preencherTudo()
    await preencher({ [rotulo]: valor })

    await enviar()

    expect(screen.getByText(mensagem)).toBeOnTheScreen()
    expect(aoEnviar).not.toHaveBeenCalled()
  })

  it('pede ao menos um serviço e não envia', async () => {
    await abrir()
    await preencher()

    await enviar()

    expect(screen.getByText('Selecione ao menos um serviço.')).toBeOnTheScreen()
    expect(aoEnviar).not.toHaveBeenCalled()
  })

  it('rola até o primeiro campo com erro quando o envio é barrado', async () => {
    await abrir()
    await posicionarCampo('E-mail', 260)
    await preencher({ Nome: 'Carla', Sobrenome: 'Mendes', 'E-mail': 'carla@' })

    await enviar()

    expect(rolarMock).toHaveBeenCalledWith({ y: 260 })
  })

  it('tira o erro do campo quando ele é alterado', async () => {
    await abrir()
    await enviar()

    await preencher({ Nome: 'Carla' })
    await marcarServico()

    expect(screen.getAllByText('Campo obrigatório.')).toHaveLength(5)
    expect(screen.queryByText('Selecione ao menos um serviço.')).not.toBeOnTheScreen()
  })

  it('envia os valores com os serviços marcados e a foto', async () => {
    escolherFotoMock.mockResolvedValueOnce({ tipo: 'foto', foto: { uri: 'file:///carla.jpg' } })
    await abrir()
    await fireEvent.press(screen.getByRole('button', { name: 'Escolher foto' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Escolher da galeria' }))
    await preencherTudo()
    await marcarServico(/Escova/)

    await enviar()

    expect(aoEnviar).toHaveBeenCalledWith({
      nome: 'Carla',
      sobrenome: 'Mendes',
      email: 'carla.mendes@email.com',
      cpf: '529.982.247-25',
      telefone: '(31) 98888-1001',
      senha: 'segredo1',
      servicoIds: ['srv-1', 'srv-2'],
      foto: { uri: 'file:///carla.jpg' },
    })
  })

  it('desabilita o botão e mostra que está carregando durante o envio', async () => {
    aoEnviar.mockReturnValue(new Promise(() => {}))
    await abrir()
    await preencherTudo()

    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Cadastrar profissional' }))
    })

    const botao = screen.getByRole('button', { name: 'Cadastrando…' })
    expect(botao).toBeDisabled()
    expect(botao).toBeBusy()
  })

  it.each([
    ['email', 'Este e-mail já está cadastrado.', 'E-mail'],
    ['cpf', 'Este CPF já está cadastrado.', 'CPF'],
  ] as const)('mostra o %s repetido embaixo do campo, sem perder o que foi digitado', async (campo, mensagem, rotulo) => {
    aoEnviar.mockRejectedValue(new ProfissionalError(mensagem, campo))
    await abrir()
    await posicionarCampo(rotulo, 340)
    await preencherTudo()

    await enviar()

    expect(await screen.findByText(mensagem)).toBeOnTheScreen()
    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
    expect(rolarMock).toHaveBeenCalledWith({ y: 340 })
    expect(screen.getByLabelText('Nome')).toHaveDisplayValue('Carla')
    expect(screen.getByLabelText('CPF')).toHaveDisplayValue('529.982.247-25')
    expect(screen.getByRole('checkbox', { name: /Corte feminino/ })).toBeChecked()
  })

  it('mostra os demais erros no alerta do topo, sem perder o que foi digitado', async () => {
    aoEnviar.mockRejectedValue(
      new ProfissionalError('Você não tem permissão para cadastrar profissionais neste estabelecimento.'),
    )
    await abrir()
    await preencherTudo()

    await enviar()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Você não tem permissão para cadastrar profissionais neste estabelecimento.',
    )
    expect(rolarMock).toHaveBeenCalledWith({ y: 0 })
    expect(screen.getByLabelText('E-mail')).toHaveDisplayValue('carla.mendes@email.com')
    expect(screen.getByRole('button', { name: 'Cadastrar profissional' })).toBeEnabled()
  })

  it('mostra a mensagem genérica no alerta para um erro inesperado', async () => {
    aoEnviar.mockRejectedValue(new Error('falhou'))
    await abrir()
    await preencherTudo()

    await enviar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Ocorreu um erro inesperado. Tente novamente.')
  })

  it('tira o alerta do topo numa nova tentativa', async () => {
    aoEnviar.mockRejectedValueOnce(new Error('falhou')).mockReturnValueOnce(new Promise(() => {}))
    await abrir()
    await preencherTudo()
    await enviar()
    await screen.findByRole('alert')

    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Cadastrar profissional' }))
    })

    expect(screen.queryByRole('alert')).not.toBeOnTheScreen()
  })

  describe('no modo edição', () => {
    const PROFISSIONAL: DadosNovoProfissional = {
      nome: 'Carla',
      sobrenome: 'Mendes',
      email: 'carla.mendes@email.com',
      cpf: '52998224725',
      telefone: '31988881001',
      senha: '',
      servicoIds: ['srv-2'],
    }

    async function abrirEdicao(fotoAtual: string | null = null) {
      await render(
        <FormularioProfissional
          modo="edicao"
          estabelecimentoId="est-1"
          valoresIniciais={PROFISSIONAL}
          fotoAtual={fotoAtual}
          textoEnviar="Salvar alterações"
          textoEnviando="Salvando…"
          aoEnviar={aoEnviar}
        />,
      )
      await screen.findByText('Serviços')
    }

    async function salvar() {
      await fireEvent.press(screen.getByRole('button', { name: 'Salvar alterações' }))
    }

    it('vem preenchido com os dados do profissional, com máscara no CPF e no telefone', async () => {
      await abrirEdicao()

      expect(screen.getByLabelText('Nome')).toHaveDisplayValue('Carla')
      expect(screen.getByLabelText('Sobrenome')).toHaveDisplayValue('Mendes')
      expect(screen.getByLabelText('E-mail')).toHaveDisplayValue('carla.mendes@email.com')
      expect(screen.getByLabelText('CPF')).toHaveDisplayValue('529.982.247-25')
      expect(screen.getByLabelText('Telefone')).toHaveDisplayValue('(31) 98888-1001')
    })

    it('vem com os serviços do profissional marcados', async () => {
      await abrirEdicao()

      expect(screen.getByRole('checkbox', { name: /Escova/ })).toBeChecked()
      expect(screen.getByRole('checkbox', { name: /Corte feminino/ })).not.toBeChecked()
    })

    it('deixa o CPF só para leitura', async () => {
      await abrirEdicao()

      expect(screen.getByLabelText('CPF')).toBeDisabled()
    })

    it('não tem o campo de senha nem a dica de horários', async () => {
      await abrirEdicao()

      expect(screen.queryByLabelText('Senha de acesso')).not.toBeOnTheScreen()
      expect(screen.queryByText(DICA)).not.toBeOnTheScreen()
    })

    it('mostra a foto atual com o botão de trocar', async () => {
      await abrirEdicao('https://cdn.agiliza.dev/carla.jpg')

      expect(screen.getByRole('image', { name: 'Foto atual' })).toBeOnTheScreen()
      expect(screen.getByRole('button', { name: 'Trocar foto' })).toBeOnTheScreen()
    })

    it('mostra "Salvar alterações" fixo na base', async () => {
      await abrirEdicao()

      expect(screen.getByTestId('rodape-formulario')).toContainElement(
        screen.getByRole('button', { name: 'Salvar alterações' }),
      )
    })

    it('valida os campos editáveis sem validar CPF e senha, e não envia', async () => {
      await abrirEdicao()
      await preencher({ Nome: '', 'E-mail': 'carla@', Telefone: '3198888' })
      await marcarServico(/Escova/)

      await salvar()

      expect(screen.getAllByText('Campo obrigatório.')).toHaveLength(1)
      expect(screen.getByText('Informe um e-mail válido.')).toBeOnTheScreen()
      expect(screen.getByText('Informe um telefone completo com DDD.')).toBeOnTheScreen()
      expect(screen.getByText('Selecione ao menos um serviço.')).toBeOnTheScreen()
      expect(aoEnviar).not.toHaveBeenCalled()
    })

    it('rola até o primeiro campo com erro quando o envio é barrado', async () => {
      await abrirEdicao()
      await posicionarCampo('Telefone', 420)
      await preencher({ Telefone: '3198888' })

      await salvar()

      expect(rolarMock).toHaveBeenCalledWith({ y: 420 })
    })

    it('envia os valores alterados sem senha', async () => {
      await abrirEdicao()
      await preencher({ 'E-mail': 'carla.nova@email.com' })
      await marcarServico()

      await salvar()

      expect(aoEnviar).toHaveBeenCalledWith({
        nome: 'Carla',
        sobrenome: 'Mendes',
        email: 'carla.nova@email.com',
        cpf: '529.982.247-25',
        telefone: '(31) 98888-1001',
        senha: '',
        servicoIds: ['srv-2', 'srv-1'],
        foto: undefined,
      })
    })

    it('desabilita "Salvar alterações" quando os serviços não carregam', async () => {
      listarServicosMock.mockRejectedValue(new Error('falhou'))

      await render(
        <FormularioProfissional
          modo="edicao"
          estabelecimentoId="est-1"
          valoresIniciais={PROFISSIONAL}
          textoEnviar="Salvar alterações"
          textoEnviando="Salvando…"
          aoEnviar={aoEnviar}
        />,
      )

      expect(await screen.findByRole('alert')).toHaveTextContent(ERRO_CARGA)
      expect(screen.getByRole('button', { name: 'Salvar alterações' })).toBeDisabled()
    })
  })
})
