import { AxiosError } from 'axios'
import { respondendo } from '@/testes/api'
import { api } from './api'
import {
  ProfissionalError,
  cadastrarProfissional,
  enviarFotoProfissional,
  listarProfissionais,
  type DadosNovoProfissional,
  type ProfissionalDaLista,
} from './profissionaisService'

const adapterOriginal = api.defaults.adapter

const PROFISSIONAL: ProfissionalDaLista = {
  id: 'prof-1',
  nome: 'Carla',
  sobrenome: 'Mendes',
  email: 'carla.mendes@email.com',
  foto: null,
  servicos: [{ id: 'srv-1', nome: 'Corte feminino' }],
  temHorarios: true,
}

const DADOS: DadosNovoProfissional = {
  nome: '  Carla ',
  sobrenome: ' Mendes  ',
  email: ' carla.mendes@email.com ',
  cpf: '529.982.247-25',
  telefone: '(31) 98888-1001',
  senha: ' segredo ',
  servicoIds: ['srv-1', 'srv-2'],
}

async function erroDoCadastro(): Promise<ProfissionalError> {
  return cadastrarProfissional('est-1', DADOS).catch((erro: ProfissionalError) => erro) as Promise<ProfissionalError>
}

describe('profissionaisService', () => {
  afterEach(() => {
    api.defaults.adapter = adapterOriginal
  })

  describe('listarProfissionais', () => {
    it('lista os profissionais do estabelecimento', async () => {
      const adapter = respondendo(200, [PROFISSIONAL])
      api.defaults.adapter = adapter

      await expect(listarProfissionais('est-1')).resolves.toEqual([PROFISSIONAL])
      expect(adapter.mock.calls[0][0].url).toBe('/estabelecimentos/est-1/profissionais')
    })

    it('repassa os erros', async () => {
      api.defaults.adapter = respondendo(500)

      await expect(listarProfissionais('est-1')).rejects.toThrow()
    })
  })

  describe('cadastrarProfissional', () => {
    it('envia os textos sem espaços nas pontas e os números só com dígitos e devolve o id', async () => {
      const adapter = respondendo(201, { id: 'prof-9' })
      api.defaults.adapter = adapter

      await expect(cadastrarProfissional('est-1', DADOS)).resolves.toBe('prof-9')

      const config = adapter.mock.calls[0][0]
      expect(config.method).toBe('post')
      expect(config.url).toBe('/estabelecimentos/est-1/profissionais')
      expect(JSON.parse(config.data)).toEqual({
        nome: 'Carla',
        sobrenome: 'Mendes',
        email: 'carla.mendes@email.com',
        cpf: '52998224725',
        telefone: '31988881001',
        senha: ' segredo ',
        servicoIds: ['srv-1', 'srv-2'],
      })
    })

    it('marca o e-mail repetido como erro do e-mail', async () => {
      api.defaults.adapter = respondendo(409, { message: 'Email já cadastrado' })

      const erro = await erroDoCadastro()

      expect(erro).toBeInstanceOf(ProfissionalError)
      expect(erro.message).toBe('Este e-mail já está cadastrado.')
      expect(erro.campo).toBe('email')
    })

    it('marca o CPF repetido como erro do CPF', async () => {
      api.defaults.adapter = respondendo(409, { message: 'CPF já cadastrado' })

      const erro = await erroDoCadastro()

      expect(erro.message).toBe('Este CPF já está cadastrado.')
      expect(erro.campo).toBe('cpf')
    })

    it.each([
      [409, { message: 'Conflito' }, 'E-mail ou CPF já cadastrado.'],
      [403, {}, 'Você não tem permissão para cadastrar profissionais neste estabelecimento.'],
      [400, { message: ['nome should not be empty'] }, 'Alguns dados foram recusados pelo servidor. Revise os campos e tente novamente.'],
      [500, {}, 'Não foi possível cadastrar o profissional agora. Tente novamente em instantes.'],
    ])('traduz o status %i sem marcar campo', async (status, dados, mensagem) => {
      api.defaults.adapter = respondendo(status, dados)

      const erro = await erroDoCadastro()

      expect(erro.message).toBe(mensagem)
      expect(erro.campo).toBeUndefined()
    })

    it('avisa da conexão quando não há resposta', async () => {
      api.defaults.adapter = jest.fn(() => Promise.reject(new AxiosError('Network Error', AxiosError.ERR_NETWORK)))

      const erro = await erroDoCadastro()

      expect(erro.message).toBe('Não foi possível cadastrar o profissional. Verifique sua conexão e tente novamente.')
    })
  })

  describe('enviarFotoProfissional', () => {
    it('envia a foto em multipart no formato do aparelho', async () => {
      const acrescentar = jest.spyOn(FormData.prototype, 'append')
      const adapter = respondendo(200)
      api.defaults.adapter = adapter

      await enviarFotoProfissional('est-1', 'prof-9', { uri: 'file:///ajustada.jpg' })

      const config = adapter.mock.calls[0][0]
      expect(config.method).toBe('patch')
      expect(config.url).toBe('/estabelecimentos/est-1/profissionais/prof-9/foto')
      expect(config.headers['Content-Type']).toBe('multipart/form-data')
      expect(acrescentar).toHaveBeenCalledWith('foto', { uri: 'file:///ajustada.jpg', name: 'foto.jpg', type: 'image/jpeg' })
      acrescentar.mockRestore()
    })

    it('rejeita com ProfissionalError quando a foto não é salva', async () => {
      api.defaults.adapter = respondendo(500)

      await expect(enviarFotoProfissional('est-1', 'prof-9', { uri: 'file:///ajustada.jpg' })).rejects.toBeInstanceOf(
        ProfissionalError,
      )
    })
  })
})
