import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { respondendo } from '@/testes/api'
import { api } from './api'
import { CadastroError, cadastrarUsuario, type DadosCadastro } from './cadastroService'

const DADOS: DadosCadastro = {
  nome: '  Ana ',
  sobrenome: ' Souza  ',
  email: ' ana@exemplo.com ',
  cpf: '529.982.247-25',
  telefone: '(31) 98888-1001',
  senha: ' segredo ',
}

const adapterOriginal = api.defaults.adapter

function usarAdapter(adapter: ReturnType<typeof respondendo>) {
  api.defaults.adapter = adapter
  return adapter
}

function requisicao(adapter: ReturnType<typeof respondendo>): InternalAxiosRequestConfig {
  return adapter.mock.calls[0][0]
}

describe('cadastrarUsuario', () => {
  afterEach(() => {
    api.defaults.adapter = adapterOriginal
  })

  it.each([
    ['cliente', '/clientes'],
    ['gestor', '/gestores'],
  ] as const)('envia o perfil %s para %s', async (perfil, endereco) => {
    const adapter = usarAdapter(respondendo(201))

    await cadastrarUsuario(perfil, DADOS)

    expect(requisicao(adapter).method).toBe('post')
    expect(requisicao(adapter).url).toBe(endereco)
  })

  it('envia um formulário multipart com os textos sem espaços nas pontas e os números só com dígitos', async () => {
    const adapter = usarAdapter(respondendo(201))

    await cadastrarUsuario('cliente', DADOS)

    const { data, headers } = requisicao(adapter)
    expect(headers['Content-Type']).toBe('multipart/form-data')
    expect(Object.fromEntries((data as FormData).entries())).toEqual({
      nome: 'Ana',
      sobrenome: 'Souza',
      email: 'ana@exemplo.com',
      cpf: '52998224725',
      telefone: '31988881001',
      senha: ' segredo ',
    })
  })

  it.each([
    ['400 com e-mail em uso', 400, { message: ['email já está em uso'] }, 'Este e-mail já está cadastrado.'],
    ['400 com CPF em uso', 400, { message: ['cpf já está em uso'] }, 'Este CPF já está cadastrado.'],
    ['400 com motivo', 400, { message: ['nome must be a string', 'cpf inválido'] }, 'nome must be a string cpf inválido'],
    [
      '400 sem motivo',
      400,
      {},
      'Alguns dados foram recusados pelo servidor. Revise os campos e tente novamente.',
    ],
    ['409 com motivo', 409, { message: 'Email ou CPF já cadastrado.' }, 'Email ou CPF já cadastrado.'],
    ['500', 500, {}, 'Não foi possível concluir o cadastro agora. Tente novamente em instantes.'],
  ])('com %s avisa "%s"', async (_, status, data, mensagem) => {
    usarAdapter(respondendo(status, data))

    await expect(cadastrarUsuario('cliente', DADOS)).rejects.toEqual(new CadastroError(mensagem))
  })

  it('avisa da falta de conexão quando não há resposta', async () => {
    usarAdapter(jest.fn((config) => Promise.reject(new AxiosError('Network Error', 'ERR_NETWORK', config))))

    await expect(cadastrarUsuario('cliente', DADOS)).rejects.toEqual(
      new CadastroError('Não foi possível concluir o cadastro. Verifique sua conexão e tente novamente.'),
    )
  })
})
